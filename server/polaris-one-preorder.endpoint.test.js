// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { fork } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

/**
 * SC-037 (Owner 2026-12-07) — die HTTP-Schicht von `polaris_one_preorder`.
 *
 * Der Server laeuft als echter Prozess gegen eine temporaere Datenbank.
 * SENDGRID_API_KEY ist LEER: ohne Adapter muss die Vorbestellung gespeichert
 * und ehrlich als NO_PROVIDER_CONFIGURED gemeldet werden — kein Fake-SENT, kein
 * Netzwerk.
 *
 * Die Uhr des Bestellschlusses steht fest (Preload ueber dieselbe Naht wie
 * `pt15.7-e2e-server.js`): einmal vor, einmal nach dem 31.03.2027. Der Test misst
 * damit den Endpunkt und nicht den Kalender. Alle Identitaeten sind synthetisch.
 */

const require = createRequire(import.meta.url)
const Database = require('better-sqlite3')
const here = path.dirname(fileURLToPath(import.meta.url))
const { BINDING_TEXT_VERSION, PRICE_LIST_VERSION } = require('./polaris-one-preorder.js')

const OPEN_NOW = '2027-01-15T10:00:00.000Z'
const CLOSED_NOW = '2027-04-01T08:00:00.000Z'

const body = (overrides = {}) => ({
  tier: 3,
  quantity: 2,
  organization: 'Zahnarztpraxis Nord',
  name: 'Dr. Ada Beispiel',
  email: 'ada@praxis.example',
  phone: '',
  street: 'Musterweg 1',
  postcode: '20095',
  city: 'Hamburg',
  country: 'Deutschland',
  message: '',
  locale: 'de',
  section: 'hero',
  priceListVersion: PRICE_LIST_VERSION,
  bindingTextVersion: BINDING_TEXT_VERSION,
  bindingConfirmation: true,
  bindingAcceptedAt: '2027-01-15T09:59:30.000Z',
  processingConsent: true,
  consentAcceptedAt: '2027-01-15T09:59:10.000Z',
  ...overrides,
})

/** Preload fuer den Kindprozess: ersetzt den Export, bevor `server.js` ihn liest. */
function writeClockPreload(directory, now) {
  const file = path.join(directory, 'preorder-clock.cjs')
  const slice = JSON.stringify(path.join(here, 'polaris-one-preorder.js'))
  fs.writeFileSync(
    file,
    [
      `const preorder = require(${slice})`,
      'const runtime = preorder.getRuntimePolarisOnePreorderService',
      `const clock = () => new Date(${JSON.stringify(now)})`,
      'preorder.getRuntimePolarisOnePreorderService = (options) => runtime({ ...options, clock })',
      '',
    ].join('\n'),
  )
  return file
}

const freePort = () =>
  new Promise((resolve) => {
    const server = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })

/** Startet den echten Server mit eigener Datenbank und fester Bestellschluss-Uhr. */
async function startServer(now) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'polaris-sc037-http-'))
  const dbPath = path.join(directory, 'leads.sqlite3')
  const port = await freePort()
  const child = fork(path.join(here, 'server.js'), {
    execArgv: [...process.execArgv, '--require', writeClockPreload(directory, now)],
    env: {
      ...process.env,
      PORT: String(port),
      NODE_ENV: 'test',
      // Leer statt geerbt: weder Trockenlauf noch Provider aus einer lokalen Shell.
      APP_ENV: '',
      DEPLOY_ENV: '',
      DRY_RUN: '',
      SENDGRID_API_KEY: '',
      CONTACT_RECEIVER: 'team@polarisdx.example',
      SENDER_EMAIL: 'web@polarisdx.example',
      LEAD_DB_PATH: dbPath,
      LEAD_DISPATCHER_DISABLED: '1',
    },
    stdio: 'pipe',
  })
  const baseUrl = `http://127.0.0.1:${port}`
  const deadline = Date.now() + 20_000
  for (;;) {
    try {
      await fetch(`${baseUrl}/api/polaris-one-preorder`, { method: 'POST' })
      break
    } catch {
      if (Date.now() > deadline) throw new Error('server did not start')
      await new Promise((resolve) => setTimeout(resolve, 150))
    }
  }

  let key = 0
  return {
    post: (payload, { ip = '198.51.100.1', idempotencyKey } = {}) =>
      fetch(`${baseUrl}/api/polaris-one-preorder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey ?? `sc037-http-${(key += 1)}`,
          'X-Forwarded-For': ip,
        },
        body: JSON.stringify(payload),
      }),
    query(sql, ...params) {
      const db = new Database(dbPath, { readonly: true })
      try {
        return db.prepare(sql).all(...params)
      } finally {
        db.close()
      }
    },
    stop() {
      child.kill()
      fs.rmSync(directory, { recursive: true, force: true })
    },
  }
}

describe('SC-037 polaris-one-preorder HTTP — vor dem Bestellschluss', () => {
  let server
  const leadCount = () => server.query('SELECT COUNT(*) AS n FROM leads')[0].n

  beforeAll(async () => {
    server = await startServer(OPEN_NOW)
  }, 40_000)

  afterAll(() => server?.stop())

  it('nimmt eine gueltige Vorbestellung mit 202 an — Nummer, Eingang, Mailzustand', async () => {
    const response = await server.post(body(), {
      ip: '198.51.100.10',
      idempotencyKey: 'sc037-golden',
    })
    expect(response.status).toBe(202)
    const json = await response.json()
    expect(json).toMatchObject({
      success: true,
      journey: 'polaris_one_preorder',
      state: 'FAILED_TERMINAL',
      deliveryPending: false,
      providerConfigured: false,
    })
    expect(json.reference).toMatch(/^PO1-[0-9A-F]{10}$/)
    // Nur die zwei vereinbarten Felder unter `data`, nichts Internes.
    expect(Object.keys(json.data).sort()).toEqual(['confirmationMail', 'receivedAt'])
    expect(json.data.confirmationMail).toBe('NOT_SENT')
    expect(new Date(json.data.receivedAt).toISOString()).toBe(json.data.receivedAt)

    const [row] = server.query('SELECT * FROM leads WHERE id = ?', json.leadId)
    expect(row.journey).toBe('polaris_one_preorder')
    expect(row.reference).toBe(json.reference)
    expect(row.created_at).toBe(json.data.receivedAt)
    expect(row.status).toBe('FAILED_TERMINAL')
    expect(row.last_error_class).toBe('NO_PROVIDER_CONFIGURED')
    expect(row.delivered_at).toBeNull()
    expect(JSON.parse(row.context_json)).toMatchObject({
      locale: 'de',
      source: 'homepage',
      section: 'hero',
      productId: 'polaris-one',
      variant: 'tier-3',
      quantity: 2,
      preorder: {
        priceListVersion: PRICE_LIST_VERSION,
        tier: 3,
        depositTotalEur: 1400,
        atDeliveryTotalEur: 780,
        totalEur: 2180,
        bindingTextVersion: BINDING_TEXT_VERSION,
        bindingAcceptedAt: '2027-01-15T09:59:30.000Z',
      },
    })
    expect(JSON.parse(row.consent_json)).toEqual({
      processingAccepted: true,
      acceptedAt: '2027-01-15T09:59:10.000Z',
      version: 'polaris-one-preorder-2026-12',
      marketing: 'DENIED',
    })
    // Keine IP im Vorgang (SECURITY-CONTRACT) — auch nicht die des Proxys.
    expect(JSON.stringify(row)).not.toContain('198.51.100.10')
  })

  it('rechnet selbst: Betraege und Empfaenger aus dem Browser werden nicht gelesen', async () => {
    const response = await server.post(
      body({
        tier: 6,
        quantity: 3,
        deposit: 1,
        total: 1,
        totalEur: 1,
        preorder: { totalEur: 1 },
        to: 'relay@angreifer.example',
        recipients: ['relay@angreifer.example'],
      }),
      { ip: '198.51.100.11' },
    )
    expect(response.status).toBe(202)
    const text = await response.text()
    expect(text).not.toContain('angreifer')
    const [row] = server.query('SELECT * FROM leads WHERE id = ?', JSON.parse(text).leadId)
    expect(JSON.parse(row.context_json).preorder).toMatchObject({
      tier: 6,
      depositEur: 790,
      atDeliveryEur: 0,
      unitPriceEur: 790,
      depositTotalEur: 2370,
      totalEur: 2370,
    })
    expect(JSON.stringify(row)).not.toContain('angreifer')
  })

  it('meldet Feldfehler gesammelt mit 400 und speichert nichts', async () => {
    const before = leadCount()
    const response = await server.post(
      body({ tier: 7, quantity: 21, email: 'keine-mail', street: '', country: '' }),
      { ip: '198.51.100.12' },
    )
    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json).toMatchObject({
      success: false,
      code: 'VALIDATION_FAILED',
      retryable: false,
      state: 'REJECTED',
    })
    expect(json.fieldErrors.map((entry) => entry.field)).toEqual([
      'tier',
      'quantity',
      'email',
      'street',
      'country',
    ])
    expect(JSON.stringify(json)).not.toContain('keine-mail')
    expect(leadCount()).toBe(before)
  })

  it('verlangt Datenschutzbestaetigung und Verbindlichkeitserklaerung', async () => {
    const before = leadCount()
    const noConsent = await server.post(body({ processingConsent: false }), {
      ip: '198.51.100.13',
    })
    expect(noConsent.status).toBe(400)
    expect((await noConsent.json()).code).toBe('PROCESSING_CONSENT_REQUIRED')

    const noBinding = await server.post(body({ bindingConfirmation: false }), {
      ip: '198.51.100.14',
    })
    expect(noBinding.status).toBe(400)
    const json = await noBinding.json()
    expect(json.code).toBe('VALIDATION_FAILED')
    expect(json.fieldErrors.map((entry) => entry.field)).toEqual(['bindingConfirmation'])
    expect(leadCount()).toBe(before)
  })

  it('lehnt eine veraltete Preisliste oder Erklaerungsfassung mit 409 OFFER_CHANGED ab', async () => {
    const before = leadCount()
    const lastMonth = body({ priceListVersion: 'polaris-one-presale-2026-11' })
    const stalePrices = await server.post(lastMonth, { ip: '198.51.100.15' })
    expect(stalePrices.status).toBe(409)
    const json = await stalePrices.json()
    expect(json).toMatchObject({ code: 'OFFER_CHANGED', retryable: false, state: 'REJECTED' })
    expect(json.fieldErrors.map((entry) => entry.field)).toEqual(['priceListVersion'])

    const noBindingVersion = await server.post(body({ bindingTextVersion: undefined }), {
      ip: '198.51.100.16',
    })
    expect(noBindingVersion.status).toBe(409)
    expect((await noBindingVersion.json()).code).toBe('OFFER_CHANGED')
    expect(leadCount()).toBe(before)
  })

  it('liefert beim Replay denselben Vorgang und meldet anderen Inhalt mit 409', async () => {
    const shared = { ip: '198.51.100.17', idempotencyKey: 'sc037-replay' }
    const first = await server.post(body(), shared)
    const replay = await server.post(body(), shared)
    expect(first.status).toBe(202)
    expect(replay.status).toBe(202)
    const a = await first.json()
    const b = await replay.json()
    expect(b.leadId).toBe(a.leadId)
    expect(b.reference).toBe(a.reference)

    const conflict = await server.post(body({ quantity: 5 }), shared)
    expect(conflict.status).toBe(409)
    expect((await conflict.json()).code).toBe('IDEMPOTENCY_CONFLICT')
    const rows = server.query('SELECT id FROM leads WHERE idempotency_key = ?', 'sc037-replay')
    expect(rows).toHaveLength(1)
  })

  it('verwirft den Honeypot still mit 200, ohne etwas zu speichern', async () => {
    const before = leadCount()
    const response = await server.post(body({ _hp: 'https://spam.example' }), {
      ip: '198.51.100.18',
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ success: true, state: 'IGNORED' })
    expect(leadCount()).toBe(before)
  })

  it('ist rate-limitet wie jede Formularroute', async () => {
    const codes = []
    for (let i = 0; i < 8; i += 1) {
      codes.push((await server.post(body(), { ip: '198.51.100.99' })).status)
    }
    expect(codes).toContain(429)
    // Eine andere IP bleibt davon unberuehrt.
    expect((await server.post(body(), { ip: '198.51.100.77' })).status).toBe(202)
  })
})

describe('SC-037 polaris-one-preorder HTTP — nach dem Bestellschluss', () => {
  let server

  beforeAll(async () => {
    server = await startServer(CLOSED_NOW)
  }, 40_000)

  afterAll(() => server?.stop())

  it('lehnt mit 410 PREORDER_CLOSED ab und speichert nichts', async () => {
    const response = await server.post(body(), { ip: '198.51.100.20' })
    expect(response.status).toBe(410)
    expect(await response.json()).toMatchObject({
      success: false,
      journey: 'polaris_one_preorder',
      state: 'REJECTED',
      code: 'PREORDER_CLOSED',
      retryable: false,
      messageKey: 'lead.error.preorder_closed',
    })
    expect(server.query('SELECT COUNT(*) AS n FROM leads')[0].n).toBe(0)
  })
})
