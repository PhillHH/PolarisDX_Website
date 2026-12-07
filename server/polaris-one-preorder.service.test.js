// @vitest-environment node
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'

/**
 * SC-037 (Owner 2026-12-07) — `polaris_one_preorder` auf der geteilten
 * Lead-Foundation.
 *
 * Gemessen wird gegen eine echte SQLite-Datenbank im Speicher: Speichern vor
 * jeder Zustellung, Replay und Konflikt, Honeypot, ehrlicher Status ohne
 * Provider und im Trockenlauf der Preview, Wiederholung nach 5xx, Klaerung bei
 * unbekanntem Ausgang und der Bestellschluss mit injizierter Uhr. Repository und
 * Service laufen auf DERSELBEN Uhr, damit `receivedAt` pruefbar ist. Zuletzt der
 * Produktionsweg durch die Runtime-Fabrik (temporaere Datenbankdatei).
 */

const require = createRequire(import.meta.url)
const {
  BINDING_TEXT_VERSION,
  CONSENT_VERSION,
  JOURNEY,
  POLARIS_ONE_PREORDER_RECIPIENTS,
  PRICE_LIST_VERSION,
  PreorderValidationError,
  SendGridPolarisOnePreorderAdapter,
  createPolarisOnePreorderService,
  getRuntimePolarisOnePreorderService,
  preorderReference,
} = require('./polaris-one-preorder.js')
const {
  CrmRouter,
  IdempotencyConflictError,
  LeadHandoffWorker,
  LeadRepository,
  openLeadDatabase,
} = require('./lead-foundation')

const OPEN = '2027-01-15T10:00:00.000Z'

const body = (overrides = {}) => ({
  tier: 3,
  quantity: 2,
  organization: 'Zahnarztpraxis Nord',
  name: 'Dr. Ada Beispiel',
  email: 'Ada@Praxis.example',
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

/**
 * Ein vollstaendiger Journey-Stack. `deliver` ist der Provider, `now` die Uhr
 * von Repository UND Service, `dryRun` der Trockenlauf der Preview.
 */
function harness({ deliver, now = OPEN, dryRun = false, maxAttempts = 3 } = {}) {
  const time = { now }
  const clock = () => new Date(time.now)
  const db = openLeadDatabase({ filename: ':memory:' })
  const repository = new LeadRepository(db, { clock })
  const worker = new LeadHandoffWorker({
    repository,
    router: new CrmRouter({ adapters: deliver ? { preorder: { deliver } } : {}, dryRun }),
    workerId: 'test-polaris-one-preorder',
    journeys: [JOURNEY],
    maxAttempts,
    retryDelayMs: 0,
  })
  const service = createPolarisOnePreorderService({ repository, worker, clock })
  return { time, db, repository, worker, service }
}

const submit = (service, payload, key = 'key-1') =>
  service.submit({ body: payload, idempotencyKey: key })

const leadCount = (db) => db.prepare('SELECT COUNT(*) AS n FROM leads').get().n

describe('SC-037 · Speichern vor Zustellen', () => {
  it('committet Vorgang, Outbox und Nachweis, BEVOR der Provider laeuft', async () => {
    let atProviderCall = null
    let db
    const harnessed = harness({
      deliver: async () => {
        atProviderCall ??= {
          leads: db.prepare('SELECT id, status, context_json FROM leads').all(),
          outbox: db.prepare('SELECT lead_id, channel FROM lead_outbox').all(),
        }
        return { status: 'DELIVERED' }
      },
    })
    db = harnessed.db
    const result = await submit(harnessed.service, body(), 'persist-first')

    expect(atProviderCall, 'Provider wurde aufgerufen').not.toBeNull()
    expect(atProviderCall.leads.map((row) => row.id)).toEqual([result.leadId])
    expect(JSON.parse(atProviderCall.leads[0].context_json).preorder.totalEur).toBe(2180)
    expect(atProviderCall.outbox).toEqual([{ lead_id: result.leadId, channel: 'CRM' }])
    const events = harnessed.repository.getEvents(result.leadId).map((event) => event.eventType)
    expect(events.slice(0, 4)).toEqual([
      'LEAD_RECEIVED',
      'LEAD_VALIDATED',
      'LEAD_PERSISTED',
      'HANDOFF_PENDING',
    ])
  })

  it('haelt den vollstaendigen Nachweis fest und meldet Serverzeit und Mailzustand', async () => {
    const sent = []
    const adapter = new SendGridPolarisOnePreorderAdapter({
      send: async (message) => {
        sent.push(message)
      },
      sender: 'web@polarisdx.example',
    })
    const { service, repository, db } = harness({
      deliver: (delivery) => adapter.deliver(delivery),
    })
    const result = await submit(service, body(), 'evidence')

    expect(result).toMatchObject({
      accepted: true,
      journey: JOURNEY,
      status: 'DELIVERED',
      deliveryPending: false,
      providerConfigured: true,
      receivedAt: OPEN,
      confirmationMail: 'SENT',
      orderReference: preorderReference('evidence'),
    })
    const lead = repository.getLead(result.leadId)
    expect(lead.reference).toBe(preorderReference('evidence'))
    expect(lead.createdAt).toBe(OPEN)
    expect(lead.context).toMatchObject({
      locale: 'de',
      source: 'homepage',
      section: 'hero',
      originRoute: '/de',
      productId: 'polaris-one',
      variant: 'tier-3',
      quantity: 2,
    })
    expect(lead.context.preorder).toEqual({
      priceListVersion: PRICE_LIST_VERSION,
      tier: 3,
      listPriceEur: 1490,
      depositEur: 700,
      atDeliveryEur: 390,
      unitPriceEur: 1090,
      depositTotalEur: 1400,
      atDeliveryTotalEur: 780,
      totalEur: 2180,
      bindingTextVersion: BINDING_TEXT_VERSION,
      bindingAcceptedAt: '2027-01-15T09:59:30.000Z',
    })
    expect(lead.consent).toEqual({
      processingAccepted: true,
      acceptedAt: '2027-01-15T09:59:10.000Z',
      version: CONSENT_VERSION,
      marketing: 'DENIED',
    })
    // Personendaten nur im Subject, der Kontext bleibt kategorial.
    expect(lead.subject.email).toBe('ada@praxis.example')
    expect(JSON.stringify(lead.context)).not.toMatch(/praxis\.example|Beispiel|Musterweg/)
    // Aufbewahrung nicht entschieden (LD-29): kein Loeschdatum erfunden.
    expect(lead.retentionDeleteAfter).toBeNull()
    // Fachliches Dedup-Merkmal ist gesetzt — nur als Hash.
    const row = db.prepare('SELECT dedup_key FROM leads WHERE id = ?').get(result.leadId)
    expect(row.dedup_key).toMatch(/^[0-9a-f]{64}$/)
    expect(sent).toHaveLength(2)
  })
})

describe('SC-037 · Idempotenz, Honeypot, Validierung', () => {
  it('dedupliziert Doppelklick und Browser-Retry auf denselben Vorgang — ohne zweite Mail', async () => {
    let delivered = 0
    const { service, db } = harness({
      deliver: async () => {
        delivered += 1
        return { status: 'DELIVERED' }
      },
    })
    const first = await submit(service, body(), 'replay')
    const second = await submit(service, body(), 'replay')
    expect(second.leadId).toBe(first.leadId)
    expect(second.orderReference).toBe(first.orderReference)
    expect(leadCount(db)).toBe(1)
    expect(delivered).toBe(1)
  })

  it('meldet einen Konflikt, wenn derselbe Key eine andere Vorbestellung traegt', async () => {
    const { service } = harness()
    await submit(service, body(), 'conflict')
    await expect(submit(service, body({ quantity: 3 }), 'conflict')).rejects.toBeInstanceOf(
      IdempotencyConflictError,
    )
    await expect(submit(service, body({ tier: 4 }), 'conflict')).rejects.toBeInstanceOf(
      IdempotencyConflictError,
    )
  })

  it('verlangt einen Idempotency-Key und verwirft den Honeypot still', async () => {
    const { service, db } = harness()
    await expect(service.submit({ body: body(), idempotencyKey: '' })).rejects.toMatchObject({
      code: 'IDEMPOTENCY_KEY_REQUIRED',
    })
    expect(await submit(service, body({ _hp: 'bot' }), 'honeypot')).toEqual({ ignored: true })
    expect(leadCount(db)).toBe(0)
  })

  it('speichert bei einem Feldfehler, fehlender Bestaetigung oder alter Fassung nichts', async () => {
    const { service, db } = harness()
    const rejected = [
      [body({ email: 'keine-mail', quantity: 99 }), 'VALIDATION_FAILED'],
      [body({ bindingConfirmation: false }), 'VALIDATION_FAILED'],
      [body({ processingConsent: false }), 'PROCESSING_CONSENT_REQUIRED'],
      [body({ consentAcceptedAt: 'gestern' }), 'INVALID_CONSENT_EVIDENCE'],
      [body({ priceListVersion: 'polaris-one-presale-2026-11' }), 'OFFER_CHANGED'],
      [body({ bindingTextVersion: undefined }), 'OFFER_CHANGED'],
    ]
    let index = 0
    for (const [payload, code] of rejected) {
      const error = await submit(service, payload, `rejected-${(index += 1)}`).catch((e) => e)
      expect(error, code).toBeInstanceOf(PreorderValidationError)
      expect(error.code).toBe(code)
    }
    expect(leadCount(db)).toBe(0)
  })

  it('rechnet selbst: Betraege aus dem Browser erreichen den Nachweis nicht', async () => {
    const { service, repository } = harness()
    const result = await submit(
      service,
      body({ tier: 0, quantity: 1, depositEur: 1, totalEur: 1, preorder: { totalEur: 1 } }),
      'server-prices',
    )
    expect(repository.getLead(result.leadId).context.preorder).toMatchObject({
      tier: 0,
      depositEur: 0,
      atDeliveryEur: 1490,
      unitPriceEur: 1490,
      totalEur: 1490,
    })
  })
})

describe('SC-037 · ehrlicher Status', () => {
  it('behauptet ohne Provider keinen Versand — gespeichert ist die Vorbestellung trotzdem', async () => {
    const { service, repository } = harness()
    const result = await submit(service, body(), 'no-provider')
    expect(result).toMatchObject({
      accepted: true,
      status: 'FAILED_TERMINAL',
      providerConfigured: false,
      deliveryPending: false,
      confirmationMail: 'NOT_SENT',
    })
    expect(repository.getLead(result.leadId).lastErrorClass).toBe('NO_PROVIDER_CONFIGURED')
  })

  it('stellt im Trockenlauf der Preview nichts zu und sagt das', async () => {
    let called = 0
    const { service, repository } = harness({
      dryRun: true,
      deliver: async () => {
        called += 1
        return { status: 'DELIVERED' }
      },
    })
    const result = await submit(service, body(), 'dry-run')
    expect(called).toBe(0)
    expect(result.status).toBe('FAILED_TERMINAL')
    expect(result.confirmationMail).toBe('NOT_SENT')
    expect(result.providerConfigured).toBeUndefined()
    const lead = repository.getLead(result.leadId)
    expect(lead.lastErrorClass).toBe('DRY_RUN')
    expect(lead.deliveredAt).toBeNull()
  })

  it('verliert die Vorbestellung bei 5xx nicht und stellt beim naechsten Lauf zu', async () => {
    let attempts = 0
    const { service, worker, repository } = harness({
      deliver: async () => {
        attempts += 1
        if (attempts === 1) {
          throw Object.assign(new Error('temporary'), {
            code: 'SENDGRID_TEMPORARY',
            retryable: true,
          })
        }
        return { status: 'DELIVERED' }
      },
    })
    const result = await submit(service, body(), 'retry')
    expect(result).toMatchObject({
      status: 'RETRY_PENDING',
      deliveryPending: true,
      confirmationMail: 'PENDING',
    })
    await worker.processNext()
    expect(repository.getLead(result.leadId).status).toBe('DELIVERED')
    expect(attempts).toBe(2)
  })

  it('legt einen unbekannten Ausgang zur Klaerung ab, statt blind nachzusenden', async () => {
    let attempts = 0
    const { service, worker, repository } = harness({
      deliver: async () => {
        attempts += 1
        throw Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })
      },
    })
    const result = await submit(service, body(), 'unknown')
    expect(result.status).toBe('RECONCILIATION_REQUIRED')
    expect(result.confirmationMail).toBe('UNKNOWN')
    await worker.processNext()
    expect(attempts).toBe(1)
    expect(repository.getLead(result.leadId).lastErrorClass).toBe('PROVIDER_RESULT_UNKNOWN')
  })

  it('fuehrt eine Teilzustellung (Teammail ja, Bestaetigung nein) in die Klaerung', async () => {
    let calls = 0
    const adapter = new SendGridPolarisOnePreorderAdapter({
      send: async () => {
        calls += 1
        if (calls === 2) {
          throw Object.assign(new Error('sendgrid'), { response: { statusCode: 503 } })
        }
      },
      sender: 'web@polarisdx.example',
    })
    const { service } = harness({ deliver: (delivery) => adapter.deliver(delivery) })
    const result = await submit(service, body(), 'partial')
    expect(result.status).toBe('RECONCILIATION_REQUIRED')
    expect(result.confirmationMail).toBe('UNKNOWN')
    expect(calls).toBe(2)
  })
})

describe('SC-037 · Bestellschluss', () => {
  it('nimmt bis zur letzten Millisekunde des 31.03.2027 (Berlin) an, danach nicht mehr', async () => {
    const { service, time, db } = harness({ now: '2027-03-31T21:59:59.999Z' })
    const last = await submit(service, body(), 'last-minute')
    expect(last.accepted).toBe(true)

    time.now = '2027-03-31T22:00:00.000Z'
    const error = await submit(service, body(), 'too-late').catch((e) => e)
    expect(error).toBeInstanceOf(PreorderValidationError)
    expect(error.code).toBe('PREORDER_CLOSED')
    expect(error.fields).toEqual([])
    expect(leadCount(db)).toBe(1)
  })

  it('beantwortet nach dem Schluss ein Replay mit dem echten Zustand statt mit "beendet"', async () => {
    const { service, time, db } = harness({ now: '2027-03-31T21:59:58.000Z' })
    const accepted = await submit(service, body(), 'boundary-replay')

    time.now = '2027-04-01T00:00:05.000Z'
    const replay = await submit(service, body(), 'boundary-replay')
    expect(replay.leadId).toBe(accepted.leadId)
    expect(replay.receivedAt).toBe('2027-03-31T21:59:58.000Z')
    expect(leadCount(db)).toBe(1)
    // Ein anderer Inhalt unter demselben Schluessel bleibt ein Konflikt.
    await expect(submit(service, body({ quantity: 5 }), 'boundary-replay')).rejects.toBeInstanceOf(
      IdempotencyConflictError,
    )
  })

  it('laesst sich nach dem Schluss nicht ueber den Schluessel einer fremden Journey umgehen', async () => {
    const { service, repository, time } = harness()
    repository.createLead({
      journey: 'contact',
      idempotencyKey: 'foreign-key',
      subject: { name: 'Ada', email: 'ada@praxis.example', message: 'Hallo' },
      context: { locale: 'de' },
      consent: { processingAccepted: true, acceptedAt: OPEN, version: 'contact-2026-09' },
    })
    time.now = '2027-04-02T08:00:00.000Z'
    await expect(submit(service, body(), 'foreign-key')).rejects.toMatchObject({
      code: 'PREORDER_CLOSED',
    })
  })
})

describe('SC-037 · Runtime-Fabrik', () => {
  it('reicht den Adapter wirklich an den Router — mit Provider wird zugestellt', async () => {
    // SC-037 (Owner 2026-12-07): wie PT22.6 in `new-journeys.test.js` — eine
    // Quelltextpruefung faengt einen gebauten, aber nicht uebergebenen Adapter nicht.
    // Hier laeuft der Produktionsweg durch die Fabrik: Fake-Mailer statt SendGrid,
    // eigene Datenbank, Live-Zustellmodus. Kein anderer Test dieser Datei ruft die
    // Fabrik auf, der Singleton entsteht also hier.
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'sc037-runtime-'))
    const names = ['LEAD_DB_PATH', 'APP_ENV', 'DEPLOY_ENV', 'DRY_RUN']
    const saved = Object.fromEntries(names.map((name) => [name, process.env[name]]))
    for (const name of names) delete process.env[name]
    // `openLeadDatabase()` liest den Pfad aus `process.env`, nicht aus `env`.
    process.env.LEAD_DB_PATH = path.join(directory, 'leads.sqlite3')
    try {
      const sent = []
      const service = getRuntimePolarisOnePreorderService({
        mailer: {
          send: async (message) => {
            sent.push(message)
          },
        },
        env: { SENDGRID_API_KEY: 'sg-test', SENDER_EMAIL: 'web@polarisdx.example' },
        clock: () => new Date(OPEN),
      })
      const result = await submit(service, body(), 'runtime')
      expect(result).toMatchObject({
        status: 'DELIVERED',
        deliveryPending: false,
        providerConfigured: true,
        confirmationMail: 'SENT',
      })
      // Team-Mail an die festen Postfaecher, Eingangsbestaetigung an die Kundin.
      expect(sent.map((message) => message.to)).toEqual([
        [...POLARIS_ONE_PREORDER_RECIPIENTS],
        'ada@praxis.example',
      ])
      expect(sent.every((message) => message.from === 'web@polarisdx.example')).toBe(true)
    } finally {
      for (const name of names) {
        if (saved[name] === undefined) delete process.env[name]
        else process.env[name] = saved[name]
      }
      fs.rmSync(directory, { recursive: true, force: true })
    }
  })
})
