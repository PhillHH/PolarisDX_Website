// @vitest-environment node
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

/**
 * SC-037 (Owner 2026-12-07) — `polaris_one_preorder` ohne Datenbank.
 *
 * Geprueft wird, was der Slice selbst entscheidet: die eingefrorenen Stufen und
 * ihr Gleichlauf mit dem Frontend (Drift-Waechter), die Validierung, die
 * Vorbestellnummer, der Bestellschluss, der ehrliche Mailzustand, beide Mails
 * mit Fake-Versand und der Nachweisblock der Foundation. Persistenz, Replay und
 * Zustellung stehen in `polaris-one-preorder.service.test.js`, die HTTP-Schicht
 * in `polaris-one-preorder.endpoint.test.js`. Alle Identitaeten sind synthetisch.
 */

const require = createRequire(import.meta.url)
const here = path.dirname(fileURLToPath(import.meta.url))
const FRONTEND_ORDER = path.join(here, '..', 'src', 'components', 'home', 'polarisOneOrder.ts')

const {
  BINDING_TEXT_VERSION,
  CONFIRMATION_MAIL_STATES,
  CONSENT_VERSION,
  CRM_TARGET,
  JOURNEY,
  LIST_PRICE_EUR,
  MAIL_FOOTER,
  POLARIS_ONE_PREORDER_RECIPIENTS,
  PREORDER_CLOSES_AT,
  PREORDER_SECTIONS,
  PREORDER_TIERS,
  PRICE_LIST_VERSION,
  PreorderValidationError,
  QUANTITY_MAX,
  QUANTITY_MIN,
  SendGridPolarisOnePreorderAdapter,
  isPreorderOpen,
  normalizeConsentEvidence,
  normalizeRequest,
  preorderReference,
  publicLeadState,
} = require('./polaris-one-preorder.js')
const {
  MAIL_COPY,
  MAIL_INTL_LOCALES,
  formatMailCurrency,
  formatMailDateTime,
} = require('./system-i18n.js')
const {
  DEDUP_POLICIES,
  ERROR_CATALOG,
  JOURNEY_REGISTRY,
  RETENTION_POLICY_DAYS,
  errorEnvelope,
  normalizeContext,
  requestHash,
} = require('./lead-foundation')

const SENDER = 'web@polarisdx.example'
const CREATED_AT = '2026-12-07T14:02:11.123Z'

const body = (overrides = {}) => ({
  tier: 3,
  quantity: 2,
  organization: 'Zahnarztpraxis Nord',
  name: 'Dr. Ada Beispiel',
  email: 'Ada@Praxis.example',
  phone: '+49 40 1234',
  street: 'Musterweg 1',
  postcode: '20095',
  city: 'Hamburg',
  country: 'Deutschland',
  message: 'Bitte mit Rechnung.',
  locale: 'de',
  section: 'prices',
  priceListVersion: PRICE_LIST_VERSION,
  bindingTextVersion: BINDING_TEXT_VERSION,
  bindingConfirmation: true,
  bindingAcceptedAt: '2026-12-07T14:01:58.000Z',
  processingConsent: true,
  consentAcceptedAt: '2026-12-07T14:01:40.000Z',
  ...overrides,
})

/** Ein gespeicherter Vorgang, wie ihn der Worker an den Adapter gibt. */
function storedLead(overrides = {}) {
  const request = normalizeRequest(body(overrides))
  return {
    id: 'lead-sc037',
    journey: JOURNEY,
    status: 'PROCESSING',
    createdAt: CREATED_AT,
    subject: request.subject,
    context: {
      locale: request.locale,
      source: 'homepage',
      section: request.section,
      reference: preorderReference('sc037-unit'),
      productId: 'polaris-one',
      variant: `tier-${request.tier.id}`,
      quantity: request.quantity,
      preorder: request.preorder,
    },
    consent: normalizeConsentEvidence(body(overrides)),
  }
}

function mailer({ fail } = {}) {
  const sent = []
  const adapter = new SendGridPolarisOnePreorderAdapter({
    send: async (message) => {
      sent.push(message)
      if (fail) await fail(sent.length)
    },
    sender: SENDER,
  })
  return { sent, adapter }
}

/** Ganze Zahl oder Zeichenkette aus `export const NAME = …` im Frontend-Modul. */
function frontendConstant(source, name) {
  const match = source.match(new RegExp(`export const ${name}\\b[^=]*=\\s*(?:'([^']*)'|(\\d+))`))
  if (!match) throw new Error(`${name} fehlt in polarisOneOrder.ts`)
  return match[1] ?? Number(match[2])
}

function parseTier(literal) {
  const tier = {}
  for (const [, key, word, number] of literal.matchAll(/(\w+)\s*:\s*(?:'([^']*)'|(\d+))/g)) {
    tier[key] = word ?? Number(number)
  }
  return tier
}

/** Die Stufen aus `PREORDER_TIERS` — feldweise, unabhaengig von Reihenfolge und Umbruechen. */
function frontendTiers(source) {
  const block = source.match(/export const PREORDER_TIERS\b[^=]*=\s*\[([\s\S]*?)\]/)
  if (!block) throw new Error('PREORDER_TIERS fehlt in polarisOneOrder.ts')
  return [...block[1].matchAll(/\{([^}]*)\}/g)].map(([, literal]) => parseTier(literal))
}

const placeholders = (value) =>
  [...String(value).matchAll(/\{\{(\w+)\}\}/g)].map(([, key]) => key).sort()

describe('SC-037 · Stufen und Drift-Waechter', () => {
  it('rechnet in jeder Stufe Anzahlung + bei Lieferung = Endpreis', () => {
    expect(PREORDER_TIERS.map((tier) => tier.id)).toEqual([0, 1, 2, 3, 4, 5, 6])
    for (const tier of PREORDER_TIERS) {
      expect(tier.deposit + tier.onDelivery, `Stufe ${tier.id}`).toBe(tier.total)
      expect(Object.isFrozen(tier), `Stufe ${tier.id} eingefroren`).toBe(true)
    }
    expect(Object.isFrozen(PREORDER_TIERS)).toBe(true)
  })

  it('beginnt beim Listenpreis ohne Anzahlung und endet bei voller Vorauszahlung', () => {
    const [list, ...rest] = PREORDER_TIERS
    expect(list).toMatchObject({ deposit: 0, total: LIST_PRICE_EUR, mark: 'list' })
    expect(rest.at(-1)).toMatchObject({ onDelivery: 0, total: 790, mark: 'prepay' })
    // Je mehr angezahlt wird, desto guenstiger das Geraet.
    for (let i = 1; i < PREORDER_TIERS.length; i += 1) {
      expect(PREORDER_TIERS[i].total).toBeLessThan(PREORDER_TIERS[i - 1].total)
      expect(PREORDER_TIERS[i].deposit).toBeGreaterThan(PREORDER_TIERS[i - 1].deposit)
    }
  })

  it('haelt Stufen, Grenzen und Fassungen gleich mit src/components/home/polarisOneOrder.ts', () => {
    const source = fs.readFileSync(FRONTEND_ORDER, 'utf8')
    expect(frontendTiers(source)).toEqual(PREORDER_TIERS.map((tier) => ({ ...tier })))
    expect(frontendConstant(source, 'LIST_PRICE')).toBe(LIST_PRICE_EUR)
    expect(frontendConstant(source, 'PREORDER_MAX_QUANTITY')).toBe(QUANTITY_MAX)
    expect(frontendConstant(source, 'PRICE_LIST_VERSION')).toBe(PRICE_LIST_VERSION)
    expect(frontendConstant(source, 'BINDING_TEXT_VERSION')).toBe(BINDING_TEXT_VERSION)
    // Die Vorbestell-Postfaecher stehen nur noch im Server (Bauplan §1.4).
    expect(source).not.toContain('@polarisdx.net')
    expect(source).not.toContain('mailto:')
  })

  it('fuehrt die Journey in der Registry mit eigenem Ziel, Dedup und offener Frist', () => {
    const entry = JOURNEY_REGISTRY.find((journey) => journey.id === JOURNEY)
    expect(entry).toMatchObject({
      endpoint: '/api/polaris-one-preorder',
      crmTarget: CRM_TARGET,
      state: 'ON_FOUNDATION',
      slice: 'server/polaris-one-preorder.js',
    })
    expect(DEDUP_POLICIES[JOURNEY]).toEqual({
      windowMs: 30 * 60_000,
      fields: ['email', 'organization', 'variant', 'quantity'],
    })
    // `null` heisst: die Frist ist nicht entschieden (LD-29) — nicht "unbegrenzt".
    expect(JOURNEY in RETENTION_POLICY_DAYS).toBe(true)
    expect(RETENTION_POLICY_DAYS[JOURNEY]).toBeNull()
    // Drei feste Firmenpostfaecher, nur im Slice. Reale Adressen stehen hier bewusst nicht
    // ausgeschrieben: Server-Testdaten sind synthetisch (PT22.8, `privacy-operations.test.js`).
    expect(POLARIS_ONE_PREORDER_RECIPIENTS).toHaveLength(3)
    expect(new Set(POLARIS_ONE_PREORDER_RECIPIENTS).size).toBe(3)
    expect(Object.isFrozen(POLARIS_ONE_PREORDER_RECIPIENTS)).toBe(true)
    for (const address of POLARIS_ONE_PREORDER_RECIPIENTS) {
      expect(address.endsWith('@polarisdx.net'), 'Firmenpostfach').toBe(true)
    }
  })
})

describe('SC-037 · Validierung', () => {
  it('nimmt jede Stufe und jede Anzahl in den Grenzen an — als Zahl oder Ziffernfolge', () => {
    for (const tier of [0, 1, 2, 3, 4, 5, 6, '0', '6']) {
      expect(normalizeRequest(body({ tier })).tier.id).toBe(Number(tier))
    }
    for (const quantity of [QUANTITY_MIN, 7, QUANTITY_MAX, '20']) {
      expect(normalizeRequest(body({ quantity })).quantity).toBe(Number(quantity))
    }
  })

  it('lehnt fremde Stufen und Mengen ab, statt sie zu deuten', () => {
    const tiers = [-1, 7, 1.5, '3 Stufe', '03', '', null, undefined, true, [3], {}]
    for (const tier of tiers) {
      expect(() => normalizeRequest(body({ tier })), JSON.stringify(tier)).toThrow(
        PreorderValidationError,
      )
    }
    const quantities = [0, 21, -1, 2.5, '2 Geraete', '02', '', null, false, [2]]
    for (const quantity of quantities) {
      expect(() => normalizeRequest(body({ quantity })), JSON.stringify(quantity)).toThrow(
        PreorderValidationError,
      )
    }
  })

  it('meldet alle Feldfehler in EINER Antwort', () => {
    const invalid = body({
      tier: 9,
      quantity: 0,
      organization: 'A',
      name: '',
      email: 'keine-mail',
      street: ' ',
      postcode: '',
      city: '',
      country: '',
      locale: 'ru',
      bindingConfirmation: false,
    })
    expect(() => normalizeRequest(invalid)).toThrow(
      expect.objectContaining({
        code: 'VALIDATION_FAILED',
        fields: [
          'tier',
          'quantity',
          'organization',
          'name',
          'email',
          'street',
          'postcode',
          'city',
          'country',
          'locale',
          'bindingConfirmation',
        ],
      }),
    )
  })

  it('verlangt die Verbindlichkeitserklaerung samt Zeitpunkt als eigenes Haekchen', () => {
    for (const bindingConfirmation of [false, 'true', 1, undefined]) {
      expect(() => normalizeRequest(body({ bindingConfirmation }))).toThrow(
        expect.objectContaining({ code: 'VALIDATION_FAILED', fields: ['bindingConfirmation'] }),
      )
    }
    for (const bindingAcceptedAt of ['irgendwann', '', 1733580000000]) {
      expect(() => normalizeRequest(body({ bindingAcceptedAt }))).toThrow(
        expect.objectContaining({ code: 'VALIDATION_FAILED', fields: ['bindingAcceptedAt'] }),
      )
    }
  })

  it('rechnet selbst und ignoriert jeden Betrag und jeden Empfaenger aus dem Browser', () => {
    const request = normalizeRequest(
      body({
        tier: 6,
        quantity: 3,
        deposit: 1,
        total: 1,
        totalEur: 1,
        unitPriceEur: 1,
        preorder: { totalEur: 1 },
        to: 'relay@angreifer.example',
        recipients: ['relay@angreifer.example'],
      }),
    )
    expect(request.preorder).toEqual({
      priceListVersion: PRICE_LIST_VERSION,
      tier: 6,
      listPriceEur: 1490,
      depositEur: 790,
      atDeliveryEur: 0,
      unitPriceEur: 790,
      depositTotalEur: 2370,
      atDeliveryTotalEur: 0,
      totalEur: 2370,
      bindingTextVersion: BINDING_TEXT_VERSION,
      bindingAcceptedAt: '2026-12-07T14:01:58.000Z',
    })
    expect(Object.keys(request.subject).sort()).toEqual([
      'city',
      'country',
      'email',
      'message',
      'name',
      'organization',
      'phone',
      'postcode',
      'street',
    ])
    expect(JSON.stringify(request)).not.toContain('angreifer')
    expect(request.subject.email).toBe('ada@praxis.example')
  })

  it('nimmt nur die vier Abschnitte der Startseite als Zuordnung an', () => {
    expect(PREORDER_SECTIONS).toEqual(['hero', 'prices', 'film', 'endcard'])
    for (const section of PREORDER_SECTIONS) {
      expect(normalizeRequest(body({ section })).section).toBe(section)
    }
    // Eine unbekannte Zuordnung kostet keine verbindliche Bestellung — sie faellt weg.
    expect(normalizeRequest(body({ section: '<script>' })).section).toBe('')
    expect(normalizeRequest(body({ section: undefined })).section).toBe('')
  })

  it('verlangt die Datenschutzbestaetigung mit Zeitpunkt und fragt kein Marketing ab', () => {
    expect(() => normalizeConsentEvidence(body({ processingConsent: false }))).toThrow(
      expect.objectContaining({ code: 'PROCESSING_CONSENT_REQUIRED' }),
    )
    // Kein Alias: nur das ausdrueckliche Feld zaehlt.
    expect(() =>
      normalizeConsentEvidence(body({ processingConsent: undefined, consent: true })),
    ).toThrow(expect.objectContaining({ code: 'PROCESSING_CONSENT_REQUIRED' }))
    expect(() => normalizeConsentEvidence(body({ consentAcceptedAt: 'gestern' }))).toThrow(
      expect.objectContaining({ code: 'INVALID_CONSENT_EVIDENCE' }),
    )
    expect(normalizeConsentEvidence(body({ marketingConsent: true }))).toEqual({
      processingAccepted: true,
      acceptedAt: '2026-12-07T14:01:40.000Z',
      version: CONSENT_VERSION,
      marketing: 'DENIED',
    })
    expect(CONSENT_VERSION).toMatch(/^[a-z-]+-\d{4}-\d{2}$/)
  })
})

describe('SC-037 · Vorbestellnummer, Bestellschluss, Status', () => {
  it('leitet PO1- plus 10 Hex-Zeichen deterministisch aus dem Idempotency-Key ab', () => {
    const reference = preorderReference('key-1')
    expect(reference).toMatch(/^PO1-[0-9A-F]{10}$/)
    expect(preorderReference('key-1')).toBe(reference)
    expect(preorderReference('key-2')).not.toBe(reference)
  })

  it('schliesst mit dem Ende des 31.03.2027 in Berlin — keine Sekunde frueher', () => {
    expect(PREORDER_CLOSES_AT).toBe('2027-03-31T22:00:00.000Z')
    expect(isPreorderOpen(new Date('2026-12-07T09:00:00.000Z'))).toBe(true)
    expect(isPreorderOpen(new Date('2027-03-31T21:59:59.999Z'))).toBe(true)
    expect(isPreorderOpen(new Date('2027-03-31T22:00:00.000Z'))).toBe(false)
    expect(isPreorderOpen(new Date('2027-04-01T08:00:00.000Z'))).toBe(false)
    // Der Zeitpunkt ist in Berlin Mitternacht zum 1. April (Sommerzeit).
    expect(formatMailDateTime(PREORDER_CLOSES_AT, 'de')).toEqual({
      date: '1. April 2027',
      time: '00:00',
    })
  })

  it('sagt ehrlich, was mit der Eingangsbestaetigung ist', () => {
    const cases = [
      ['DELIVERED', CONFIRMATION_MAIL_STATES.SENT],
      ['QUEUED', CONFIRMATION_MAIL_STATES.PENDING],
      ['PROCESSING', CONFIRMATION_MAIL_STATES.PENDING],
      ['RETRY_PENDING', CONFIRMATION_MAIL_STATES.PENDING],
      ['FAILED_TERMINAL', CONFIRMATION_MAIL_STATES.NOT_SENT],
      ['RECONCILIATION_REQUIRED', CONFIRMATION_MAIL_STATES.UNKNOWN],
    ]
    for (const [status, expected] of cases) {
      const state = publicLeadState({ id: 'l', status, createdAt: CREATED_AT, context: {} })
      expect(state.confirmationMail, status).toBe(expected)
      expect(state.receivedAt).toBe(CREATED_AT)
    }
    expect(Object.values(CONFIRMATION_MAIL_STATES).sort()).toEqual([
      'NOT_SENT',
      'PENDING',
      'SENT',
      'UNKNOWN',
    ])
  })

  it('fuehrt PREORDER_CLOSED (410) und OFFER_CHANGED (409) als endgueltige Codes', () => {
    expect(ERROR_CATALOG.PREORDER_CLOSED).toEqual({ status: 410, retryable: false })
    expect(ERROR_CATALOG.OFFER_CHANGED).toEqual({ status: 409, retryable: false })
    const closed = errorEnvelope({ journey: JOURNEY, code: 'PREORDER_CLOSED' })
    expect(closed.status).toBe(410)
    expect(closed.body).toMatchObject({
      success: false,
      journey: JOURNEY,
      state: 'REJECTED',
      code: 'PREORDER_CLOSED',
      retryable: false,
      messageKey: 'lead.error.preorder_closed',
    })
    const stale = errorEnvelope({
      journey: JOURNEY,
      code: 'OFFER_CHANGED',
      fieldErrors: ['priceListVersion'],
    })
    expect(stale.status).toBe(409)
    expect(stale.body.fieldErrors.map((entry) => entry.field)).toEqual(['priceListVersion'])
  })
})

describe('SC-037 · Nachweisblock der Foundation', () => {
  it('aendert den Kontext anderer Journeys nicht — ihr request_hash bleibt gleich', () => {
    const plain = normalizeContext({ locale: 'de', reference: 'PDX-AAAA1111', quantity: 1 })
    expect(Object.keys(plain)).toEqual([
      'locale',
      'source',
      'campaign',
      'journey',
      'section',
      'panel',
      'focus',
      'originRoute',
      'assetId',
      'requestedLanguage',
      'deliveredLanguage',
      'caseDir',
      'attachments',
      'retention',
      'reference',
      'productId',
      'variant',
      'quantity',
      'reportArea',
      'orgType',
    ])
    const baseline = requestHash({ context: normalizeContext({ locale: 'de' }) })
    for (const preorder of [undefined, null]) {
      const context = normalizeContext({ locale: 'de', preorder })
      expect(context).toEqual(normalizeContext({ locale: 'de' }))
      expect(requestHash({ context })).toBe(baseline)
    }
  })

  it('haelt den Nachweis einer Vorbestellung vollstaendig fest — und nur ihn', () => {
    const snapshot = normalizeRequest(body()).preorder
    const context = normalizeContext({
      locale: 'de',
      preorder: { ...snapshot, bindingAcceptedAt: '2026-12-07T15:01:58+01:00', ip: '203.0.113.9' },
    })
    expect(context.preorder).toEqual({
      ...snapshot,
      bindingAcceptedAt: '2026-12-07T14:01:58.000Z',
    })
    expect(JSON.stringify(context)).not.toContain('203.0.113.9')
  })

  it('verwirft einen Nachweis in falscher Form, statt ihn halb zu speichern', () => {
    const snapshot = normalizeRequest(body()).preorder
    const broken = [
      'stufe-3',
      [],
      { ...snapshot, tier: 1.5 },
      { ...snapshot, totalEur: -1 },
      { ...snapshot, depositEur: '700' },
      { ...snapshot, bindingTextVersion: '' },
      { ...snapshot, priceListVersion: undefined },
      { ...snapshot, bindingAcceptedAt: 'gestern' },
    ]
    for (const preorder of broken) {
      expect(() => normalizeContext({ locale: 'de', preorder }), JSON.stringify(preorder)).toThrow(
        TypeError,
      )
    }
  })
})

describe('SC-037 · Mails', () => {
  it('schickt Team-Mail und Eingangsbestaetigung mit fest verdrahteten Empfaengern', async () => {
    const { sent, adapter } = mailer()
    expect(await adapter.deliver({ lead: storedLead() })).toEqual({ status: 'DELIVERED' })
    expect(sent).toHaveLength(2)
    const [team, confirmation] = sent
    expect(team.to).toEqual(POLARIS_ONE_PREORDER_RECIPIENTS)
    expect(team.from).toBe(SENDER)
    expect(team.replyTo).toBe('ada@praxis.example')
    expect(confirmation.to).toBe('ada@praxis.example')
    expect(confirmation.from).toBe(SENDER)
    // „Bei Fragen antworten Sie einfach auf diese E-Mail" erreicht das Vorbestell-Team.
    expect(confirmation.replyToList).toEqual(
      POLARIS_ONE_PREORDER_RECIPIENTS.map((email) => ({ email })),
    )
    expect(team.subject).toMatch(/PO1-[0-9A-F]{10}/)
    expect(confirmation.subject).toMatch(/PO1-[0-9A-F]{10}/)
  })

  it('schreibt die deutsche Eingangsbestaetigung nach Bauplan — Eingang, keine Annahme', async () => {
    const { sent, adapter } = mailer()
    await adapter.deliver({ lead: storedLead() })
    const confirmation = sent[1]
    const reference = preorderReference('sc037-unit')
    const eur = (value) => formatMailCurrency(value, 'de')
    expect(confirmation.subject).toBe(`Eingang Ihrer Vorbestellung Polaris One – ${reference}`)
    for (const expected of [
      'Guten Tag Dr. Ada Beispiel,',
      'Sie ist am 7. Dezember 2026 um 15:02 Uhr bei uns eingegangen.',
      `Vorbestellnummer: ${reference}`,
      'Polaris One, Anzahl: 2',
      `Gewählte Stufe: ${eur(700)} Anzahlung · ${eur(390)} bei Lieferung · Endpreis ${eur(1090)}`,
      `Anzahlung gesamt: ${eur(1400)}`,
      `Bei Lieferung gesamt: ${eur(780)}`,
      `Endpreis gesamt: ${eur(2180)}`,
      'Alle Beträge zzgl. USt.',
      'Anschrift: Musterweg 1, 20095 Hamburg, Deutschland',
      `verbindliche Vorbestellung (Fassung ${BINDING_TEXT_VERSION})`,
      `Datenschutzhinweise gelesen (Fassung ${CONSENT_VERSION})`,
      'sie ist noch keine Annahme. Der Vertrag kommt mit unserer Auftragsbestätigung zustande.',
      'voraussichtlich ab Anfang Q2 2027; dieser Termin ist unverbindlich.',
      'Datenschutzhinweise: https://polarisdx.net/de/privacy#vorbestellung-polaris-one.',
      'Bei Fragen antworten Sie einfach auf diese E-Mail.',
      MAIL_FOOTER,
    ]) {
      expect(confirmation.text).toContain(expected)
    }
    // Keine Behauptung von Kauf, Zahlung oder Vertragsschluss (Bauplan §1.2).
    for (const mail of sent) {
      expect(mail.text).not.toMatch(/bezahlt|gekauft|Kaufvertrag|Vertrag (ist )?geschlossen/i)
    }
  })

  it('schreibt die Bestaetigung in der Sprache der Bestellung, mit Berliner Zeit', async () => {
    const { sent, adapter } = mailer()
    await adapter.deliver({ lead: storedLead({ locale: 'fr', tier: 6, quantity: 1 }) })
    const confirmation = sent[1]
    const { date, time } = formatMailDateTime(CREATED_AT, 'fr')
    expect(time).toBe('15:02')
    expect(confirmation.subject).toContain('précommande Polaris One')
    expect(confirmation.html).toContain('lang="fr"')
    expect(confirmation.text).toContain(`le ${date} à ${time}`)
    expect(confirmation.text).toContain(formatMailCurrency(790, 'fr'))
    expect(confirmation.text).toContain(
      'https://polarisdx.net/fr/privacy#vorbestellung-polaris-one',
    )
    expect(confirmation.text).not.toContain('Guten Tag')
    // Die Team-Mail bleibt deutsch und nennt die Sprache der Bestellung.
    expect(sent[0].subject).toMatch(/^\[FR\] Vorbestellung Polaris One/)
    expect(sent[0].text).toContain('Sprache: FR')
  })

  it('beschreibt Listenpreis- und Vorauszahlungsstufe mit ihrem eigenen Wortlaut', async () => {
    const { sent, adapter } = mailer()
    await adapter.deliver({ lead: storedLead({ tier: 0 }) })
    await adapter.deliver({ lead: storedLead({ tier: 6 }) })
    const eur = (value) => formatMailCurrency(value, 'de')
    expect(sent[1].text).toContain(`Ohne Anzahlung · ${eur(1490)} bei Lieferung (je Gerät)`)
    expect(sent[3].text).toContain(`${eur(790)} Vorauszahlung · Endpreis ${eur(790)} (je Gerät)`)
  })

  it('fuehrt in der Team-Mail den Nachweis: Serverzeit, Fassungen, Browserzeiten, Abschnitt', async () => {
    const { sent, adapter } = mailer()
    await adapter.deliver({ lead: storedLead() })
    const team = sent[0]
    for (const expected of [
      `Eingang (Server): 7. Dezember 2026, 15:02 Uhr (Europe/Berlin) · ${CREATED_AT}`,
      `Fassung ${BINDING_TEXT_VERSION}, Browserzeit 2026-12-07T14:01:58.000Z`,
      `Fassung ${CONSENT_VERSION}, Browserzeit 2026-12-07T14:01:40.000Z`,
      `Preisliste: ${PRICE_LIST_VERSION}`,
      'Sprache: DE',
      'Abschnitt: prices',
      'Praxis / Firma: Zahnarztpraxis Nord',
      'E-Mail: ada@praxis.example',
      'Bitte mit Rechnung.',
    ]) {
      expect(team.text).toContain(expected)
    }
  })

  it('escaped jede Kundenangabe in den HTML-Mails', async () => {
    const { sent, adapter } = mailer()
    await adapter.deliver({
      lead: storedLead({ name: 'Dr. <b>Ada</b> & Co', message: '<img src=x onerror=alert(1)>' }),
    })
    for (const mail of sent) {
      expect(mail.html).not.toContain('<b>Ada</b>')
      expect(mail.html).not.toContain('<img src=x')
    }
    expect(sent[1].html).toContain('Dr. &lt;b&gt;Ada&lt;/b&gt; &amp; Co')
  })

  it('klassifiziert 5xx als wiederholbar, 4xx als endgueltig und Teilzustellung als offen', async () => {
    const providerError = (statusCode) =>
      Object.assign(new Error('sendgrid'), { response: { statusCode } })
    const failing = (statusCode) =>
      mailer({
        fail: async () => {
          throw providerError(statusCode)
        },
      }).adapter.deliver({ lead: storedLead() })
    await expect(failing(503)).rejects.toMatchObject({ code: 'SENDGRID_TEMPORARY' })
    await expect(failing(503)).rejects.toMatchObject({ retryable: true })
    await expect(failing(400)).rejects.not.toMatchObject({ retryable: true })

    // Die Teammail ist angenommen, die Bestaetigung nicht: kein zweiter Versand,
    // sondern ein offener Ausgang (Klaerung).
    const partial = mailer({
      fail: async (count) => {
        if (count === 2) throw providerError(503)
      },
    })
    await expect(partial.adapter.deliver({ lead: storedLead() })).rejects.toMatchObject({
      code: 'PROVIDER_PARTIAL_DELIVERY',
    })
  })

  it('verschickt ohne gespeicherten Nachweis nichts', async () => {
    const { sent, adapter } = mailer()
    const lead = storedLead()
    await expect(
      adapter.deliver({ lead: { ...lead, context: { ...lead.context, preorder: undefined } } }),
    ).rejects.toMatchObject({ code: 'PREORDER_EVIDENCE_MISSING' })
    expect(sent).toHaveLength(0)
  })
})

describe('SC-037 · Mailtexte in zehn Sprachen', () => {
  it('fuehrt in allen zehn Sprachen dieselben Schluessel und Platzhalter', () => {
    const de = MAIL_COPY.de.polarisOnePreorder
    expect(Object.keys(MAIL_INTL_LOCALES)).toEqual(Object.keys(MAIL_COPY))
    for (const [locale, copy] of Object.entries(MAIL_COPY)) {
      expect(Object.keys(copy.polarisOnePreorder), locale).toEqual(Object.keys(de))
      for (const key of Object.keys(de)) {
        const actual = placeholders(copy.polarisOnePreorder[key])
        expect(actual, `${locale}.${key}`).toEqual(placeholders(de[key]))
      }
      if (locale !== 'de') {
        expect(copy.polarisOnePreorder.notAcceptance, locale).not.toBe(de.notAcceptance)
      }
    }
  })

  it('formatiert den Eingang in jeder Sprache in Berliner Zeit mit 24-Stunden-Uhr', () => {
    for (const locale of Object.keys(MAIL_COPY)) {
      const { date, time } = formatMailDateTime(CREATED_AT, locale)
      expect(time, locale).toMatch(/^15[:.]02$/)
      expect(date, locale).toContain('2026')
    }
    // Sommerzeit: 21:59 UTC am 31.03.2027 ist 23:59 in Berlin.
    expect(formatMailDateTime('2027-03-31T21:59:00.000Z', 'de')).toEqual({
      date: '31. März 2027',
      time: '23:59',
    })
    expect(formatMailDateTime('kein Datum', 'de')).toEqual({ date: '', time: '' })
  })

  it('verspricht im englischen Text weder Kauf noch Zahlung', () => {
    const copy = Object.values(MAIL_COPY.en.polarisOnePreorder).join('\n')
    expect(copy).not.toMatch(/\b(paid|purchased|bought)\b/i)
    expect(copy).toContain('it is not yet an acceptance')
  })
})

describe('SC-037 · Grenzen des Slice', () => {
  it('liest keine IP und haengt an keiner Analytics-Einwilligung', () => {
    const source = fs.readFileSync(path.join(here, 'polaris-one-preorder.js'), 'utf8')
    expect(source).not.toMatch(/req\.ip|x-forwarded-for|remoteAddress/i)
    for (const forbidden of ['analytics_storage', 'dataLayer', 'gtag(', 'hasAnalyticsConsent']) {
      expect(source, forbidden).not.toContain(forbidden)
    }
  })
})
