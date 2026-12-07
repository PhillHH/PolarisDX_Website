const { createHash } = require('node:crypto')

const {
  CrmAdapter,
  CrmRouter,
  IdempotencyConflictError,
  LEAD_STATUSES,
  LeadHandoffWorker,
  LeadRepository,
  PENDING_DELIVERY_STATUSES,
  openLeadDatabase,
} = require('./lead-foundation')
const { sendEach } = require('./lead-foundation/crm-delivery')
const {
  formatMailCurrency,
  formatMailDateTime,
  getMailCopy,
  resolveMailLocale,
} = require('./system-i18n')

/**
 * `polaris_one_preorder` — die Vorbestellung des Polaris One als eigene Journey.
 *
 * SC-037 (Owner 2026-12-07), ausdrueckliche Vertragsaenderung an AP22: die
 * achte Journey. VORHER (SC-030) war die Vorbestellung ein mailto-Link an drei
 * Postfaecher: nichts wurde gespeichert, es gab weder Nachweis noch
 * Eingangsbestaetigung, und die Adressen standen im Frontend.
 *
 * REIHENFOLGE (Persistenz vor jedem externen Handoff):
 *
 *   Bestellschluss → gueltiges Angebot (Preisliste, Erklaerungsfassung)
 *   → validieren → Bestaetigungen → PERSISTIEREN (Lead + Outbox + Nachweis)
 *   → Team-Mail und Eingangsbestaetigung → ehrlicher Status
 *
 * - Das Formular gibt ein verbindliches ANGEBOT des Kunden ab (AGB § 2.2). Der
 *   Vertrag entsteht erst mit der Auftragsbestaetigung (AGB § 2.3). Kein Text
 *   und kein Status behauptet "gekauft", "bezahlt" oder "Vertrag geschlossen";
 *   ueber die Website wird nichts bezahlt (DEC-RL-015).
 * - Die Stufen sind eingefroren. Der Server rechnet selbst, Betraege aus dem
 *   Browser werden nie gelesen. Preisliste und Fassung der
 *   Verbindlichkeitserklaerung muessen den Konstanten entsprechen.
 * - Nachweis: Serverzeit (`created_at`), Vorbestellnummer, Stufe, Betraege,
 *   Anzahl, Summen, Fassungen, Sprache und die Browserzeitpunkte beider
 *   Haekchen. KEINE IP-Adresse (SECURITY-CONTRACT): sie erreicht diesen Slice
 *   gar nicht.
 * - Aufbewahrung `null` (LD-29, Owner-Entscheidung offen).
 */

const JOURNEY = 'polaris_one_preorder'
const CONSENT_VERSION = 'polaris-one-preorder-2026-12'
const CRM_TARGET = 'preorder'
const PRODUCT_ID = 'polaris-one'
const SUPPORTED_LOCALES = new Set(['de', 'en', 'pl', 'fr', 'it', 'es', 'pt', 'da', 'nl', 'cs'])
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Preisliste und Fassung der Verbindlichkeitserklaerung, die der Browser zeigt.
 * Beide stehen gleich in `src/components/home/polarisOneOrder.ts`. Eine neue
 * Preisliste ist eine neue Kennung, nie eine stille Aenderung der Zahlen unter
 * derselben.
 */
const PRICE_LIST_VERSION = 'polaris-one-presale-2026-12'
const BINDING_TEXT_VERSION = 'polaris-one-preorder-binding-2026-12'

/**
 * SC-037 (Owner 2026-12-07): Vorverkaufspreise des Polaris One je Geraet in
 * Euro, zzgl. USt. — Quelle: Preisliste „01 Vorverkaufspreise" des Owners.
 * Eingefrorene Kopie von `PREORDER_TIERS` aus
 * `src/components/home/polarisOneOrder.ts`; der Drift-Test haelt beide gleich.
 * Je Stufe gilt: Anzahlung + bei Lieferung = Endpreis.
 */
const PREORDER_TIERS = Object.freeze([
  Object.freeze({ id: 0, deposit: 0, onDelivery: 1490, total: 1490, mark: 'list' }),
  Object.freeze({ id: 1, deposit: 650, onDelivery: 640, total: 1290 }),
  Object.freeze({ id: 2, deposit: 675, onDelivery: 515, total: 1190 }),
  Object.freeze({ id: 3, deposit: 700, onDelivery: 390, total: 1090 }),
  Object.freeze({ id: 4, deposit: 725, onDelivery: 265, total: 990 }),
  Object.freeze({ id: 5, deposit: 750, onDelivery: 140, total: 890 }),
  Object.freeze({ id: 6, deposit: 790, onDelivery: 0, total: 790, mark: 'prepay' }),
])
const LIST_PRICE_EUR = 1490

/** Anzahl Geraete je Vorbestellung. */
const QUANTITY_MIN = 1
const QUANTITY_MAX = 20

/**
 * Bestellschluss: Ende des 31.03.2027 in Berlin (Sommerzeit, UTC+2). Ab hier
 * nimmt der Server keine neue Vorbestellung mehr an (`PREORDER_CLOSED`). Die Uhr
 * ist injizierbar, der Zeitpunkt nicht.
 */
const PREORDER_CLOSES_AT = '2027-03-31T22:00:00.000Z'

/** Wo auf der Startseite das Popup geoeffnet wurde — reine Zuordnung. */
const PREORDER_SECTIONS = Object.freeze(['hero', 'prices', 'film', 'endcard'])

/**
 * Die drei Vorbestell-Postfaecher (Owner 2026-11-18). Bis SC-037 standen sie als
 * mailto im Frontend (`src/components/home/polarisOneOrder.ts`); jetzt bestimmt
 * sie ausschliesslich der Server (API-18, LDV-20) — nie der Request.
 */
const POLARIS_ONE_PREORDER_RECIPIENTS = Object.freeze([
  'ulrikes@polarisdx.net',
  'adrianoz@polarisdx.net',
  'danielaj@polarisdx.net',
])

/**
 * Zustand der Eingangsbestaetigung, wie ihn der Browser erfaehrt:
 * SENT zugestellt · PENDING Zustellung laeuft oder wird wiederholt ·
 * NOT_SENT endgueltig nicht verschickt (kein Provider, Trockenlauf, Ablehnung) ·
 * UNKNOWN Ergebnis offen, der Vorgang braucht Klaerung.
 */
const CONFIRMATION_MAIL_STATES = Object.freeze({
  SENT: 'SENT',
  PENDING: 'PENDING',
  NOT_SENT: 'NOT_SENT',
  UNKNOWN: 'UNKNOWN',
})

/** Oeffentliche Herkunft fuer den Link auf die Datenschutzerklaerung. */
const PUBLIC_ORIGIN = 'https://polarisdx.net'
/** Anker des Absatzes „Vorbestellung Polaris One" in der Datenschutzerklaerung. */
const PRIVACY_ANCHOR = 'vorbestellung-polaris-one'

/**
 * Angaben zur Gesellschaft unter jeder Eingangsbestaetigung (Bauplan §7). In
 * allen Sprachen gleich: sie nennen die rechtliche Identitaet.
 */
const MAIL_FOOTER =
  'Polaris Diagnostics Europe GmbH · Willy-Brandt-Straße 49 · 20457 Hamburg · Amtsgericht Hamburg HRB 193415'

const HTML_CELL = 'padding:6px 8px;border-bottom:1px solid #e2e8f0;vertical-align:top;'
const HTML_LABEL = `${HTML_CELL}font-weight:bold;`

class PreorderValidationError extends Error {
  constructor(code, fields = []) {
    super(code)
    this.name = 'PreorderValidationError'
    this.code = code
    this.fields = fields
  }
}

function text(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** `{{name}}` → Wert. Ein Platzhalter ohne Wert bleibt sichtbar stehen. */
function fill(template, values) {
  return String(template).replace(/\{\{(\w+)\}\}/g, (match, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  )
}

/**
 * Die Vorbestellnummer: `PO1-` plus 10 Hex-Zeichen, deterministisch aus dem
 * Idempotency-Key. Ein Replay (Doppelklick, Browser-Retry) nennt dieselbe
 * Nummer, ohne Zaehler und ohne zweiten Schreibvorgang.
 */
function preorderReference(idempotencyKey) {
  const digest = createHash('sha256').update(`${JOURNEY}:${idempotencyKey}`).digest('hex')
  return `PO1-${digest.slice(0, 10).toUpperCase()}`
}

/**
 * Ganze Zahl aus einer Zahl oder einer reinen Ziffernfolge. '2 Geraete', 1.5,
 * '02', true oder [2] fallen durch — die Eingabe muss die Zahl SEIN.
 */
function strictInteger(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : null
  if (typeof value === 'string' && /^(0|[1-9]\d{0,2})$/.test(value.trim())) {
    return Number(value.trim())
  }
  return null
}

/** Stufe aus der eingefrorenen Liste, sonst `null`. */
function resolveTier(value) {
  const id = strictInteger(value)
  return PREORDER_TIERS.find((tier) => tier.id === id) ?? null
}

/** Anzahl in den Grenzen, sonst `null`. */
function resolveQuantity(value) {
  const quantity = strictInteger(value)
  if (quantity === null || quantity < QUANTITY_MIN || quantity > QUANTITY_MAX) return null
  return quantity
}

/** Bestellschluss gegen die (injizierbare) Uhr: offen bis ausschliesslich PREORDER_CLOSES_AT. */
function isPreorderOpen(now) {
  return new Date(now).getTime() < Date.parse(PREORDER_CLOSES_AT)
}

/**
 * Preisliste und Erklaerungsfassung muessen exakt den Konstanten entsprechen.
 * Nennt der Browser eine andere Fassung, hat die Kundin andere Zahlen oder einen
 * anderen Text gesehen als den, den der Server festhalten wuerde. Die Anfrage
 * wird dann abgelehnt (`OFFER_CHANGED`), statt still umgedeutet zu werden.
 */
function assertCurrentOffer(body = {}) {
  const stale = []
  if (body.priceListVersion !== PRICE_LIST_VERSION) stale.push('priceListVersion')
  if (body.bindingTextVersion !== BINDING_TEXT_VERSION) stale.push('bindingTextVersion')
  if (stale.length) throw new PreorderValidationError('OFFER_CHANGED', stale)
}

/** Preisbaustein des Nachweises — ausschliesslich aus der eingefrorenen Stufe gerechnet. */
function priceSnapshot(tier, quantity) {
  return {
    priceListVersion: PRICE_LIST_VERSION,
    tier: tier.id,
    listPriceEur: LIST_PRICE_EUR,
    depositEur: tier.deposit,
    atDeliveryEur: tier.onDelivery,
    unitPriceEur: tier.total,
    depositTotalEur: tier.deposit * quantity,
    atDeliveryTotalEur: tier.onDelivery * quantity,
    totalEur: tier.total * quantity,
  }
}

/**
 * Datenminimierung: genau die Felder, die eine Vorbestellung braucht. Alles
 * Uebrige aus dem Request faellt weg — insbesondere jeder Betrag und jeder
 * Empfaenger. Alle Feldfehler kommen in EINER Antwort, damit das Formular sie
 * gemeinsam markieren kann.
 */
function normalizeRequest(body = {}) {
  const tier = resolveTier(body.tier)
  const quantity = resolveQuantity(body.quantity)
  const organization = text(body.organization, 200)
  const name = text(body.name, 160)
  const email = text(body.email, 254).toLowerCase()
  const phone = text(body.phone, 64)
  const street = text(body.street, 200)
  const postcode = text(body.postcode, 32)
  const city = text(body.city, 120)
  const country = text(body.country, 120)
  const message = text(body.message, 4000)
  const locale = SUPPORTED_LOCALES.has(text(body.locale, 8)) ? text(body.locale, 8) : ''
  const sectionRaw = text(body.section, 32)
  const section = PREORDER_SECTIONS.includes(sectionRaw) ? sectionRaw : ''
  // Die Verbindlichkeitserklaerung ist ein eigenes Pflicht-Haekchen, getrennt von
  // der Datenschutzbestaetigung (LD-12, M-04). Ihr Zeitpunkt ist die Angabe des
  // Browsers; massgeblich ist die Serverzeit des Eingangs.
  const binding = body.bindingConfirmation === true
  const bindingAt = text(body.bindingAcceptedAt, 64)

  const invalid = []
  if (!tier) invalid.push('tier')
  if (quantity === null) invalid.push('quantity')
  if (organization.length < 2) invalid.push('organization')
  if (name.length < 2) invalid.push('name')
  if (!EMAIL_RE.test(email)) invalid.push('email')
  if (!street) invalid.push('street')
  if (!postcode) invalid.push('postcode')
  if (!city) invalid.push('city')
  if (!country) invalid.push('country')
  if (!locale) invalid.push('locale')
  if (!binding) invalid.push('bindingConfirmation')
  if (binding && Number.isNaN(Date.parse(bindingAt))) invalid.push('bindingAcceptedAt')
  if (invalid.length) throw new PreorderValidationError('VALIDATION_FAILED', invalid)

  return {
    tier,
    quantity,
    locale,
    section,
    subject: {
      organization,
      name,
      email,
      phone,
      street,
      postcode,
      city,
      country,
      message,
    },
    preorder: {
      ...priceSnapshot(tier, quantity),
      bindingTextVersion: BINDING_TEXT_VERSION,
      bindingAcceptedAt: bindingAt,
    },
  }
}

/**
 * Datenschutzbestaetigung: Pflicht, mit Browserzeitpunkt als Nachweis und der
 * Fassung dieser Journey. Bewusst KEINE Marketing-Einwilligung — aus einer
 * Bestellung entsteht keine (CONSENT-CONTRACT C-14) —, und eine
 * Analytics-Einwilligung ist an keiner Stelle Voraussetzung.
 */
function normalizeConsentEvidence(body = {}) {
  if (body.processingConsent !== true) {
    throw new PreorderValidationError('PROCESSING_CONSENT_REQUIRED', ['processingConsent'])
  }
  const acceptedAt = text(body.consentAcceptedAt, 64)
  if (!acceptedAt || Number.isNaN(Date.parse(acceptedAt))) {
    throw new PreorderValidationError('INVALID_CONSENT_EVIDENCE', ['consentAcceptedAt'])
  }
  return { processingAccepted: true, acceptedAt, version: CONSENT_VERSION, marketing: 'DENIED' }
}

function confirmationMailState(status) {
  if (status === LEAD_STATUSES.DELIVERED) return CONFIRMATION_MAIL_STATES.SENT
  if (status === LEAD_STATUSES.RECONCILIATION_REQUIRED) return CONFIRMATION_MAIL_STATES.UNKNOWN
  if (status === LEAD_STATUSES.FAILED_TERMINAL) return CONFIRMATION_MAIL_STATES.NOT_SENT
  return CONFIRMATION_MAIL_STATES.PENDING
}

/**
 * Was der Browser erfahren darf, aus dem GESPEICHERTEN Vorgang. `accepted` heisst
 * "dauerhaft gespeichert" — keine Annahme im Sinne des Vertrags, keine Zahlung.
 * `receivedAt` ist die Serverzeit des Eingangs; `confirmationMail` sagt ehrlich,
 * was mit der Eingangsbestaetigung ist.
 */
function publicLeadState(lead) {
  return {
    accepted: Boolean(lead?.id),
    leadId: lead?.id,
    orderReference: lead?.context?.reference,
    journey: lead?.journey,
    status: lead?.status,
    deliveryPending: PENDING_DELIVERY_STATUSES.includes(lead?.status),
    providerConfigured:
      lead?.lastErrorClass === 'NO_PROVIDER_CONFIGURED'
        ? false
        : lead?.status === 'DELIVERED'
          ? true
          : undefined,
    receivedAt: lead?.createdAt,
    confirmationMail: confirmationMailState(lead?.status),
  }
}

/** Anschrift in einer Zeile: Strasse, PLZ Ort, Land. */
function postalAddress(subject) {
  const place = [subject.postcode, subject.city].filter(Boolean).join(' ')
  return [subject.street, place, subject.country].filter(Boolean).join(', ')
}

function tierTemplate(copy, preorder) {
  if (preorder.depositEur === 0) return copy.tierList
  if (preorder.atDeliveryEur === 0) return copy.tierPrepay
  return copy.tierStandard
}

/** Die Stufe in Worten, wie sie das Popup zeigt — aus den gespeicherten Betraegen. */
function tierLabel(copy, preorder, locale) {
  return fill(tierTemplate(copy, preorder), {
    deposit: formatMailCurrency(preorder.depositEur, locale),
    onDelivery: formatMailCurrency(preorder.atDeliveryEur, locale),
    total: formatMailCurrency(preorder.unitPriceEur, locale),
  })
}

const textLine = ([label, value]) => `${label}: ${value}`

/** Eine Tabellenzeile der HTML-Mail; jeder Wert wird escaped, Umbrueche bleiben sichtbar. */
function htmlRow([label, value]) {
  const cell = esc(value).replace(/\n/g, '<br>')
  return `<tr><td style="${HTML_LABEL}">${esc(label)}</td><td style="${HTML_CELL}">${cell}</td></tr>`
}

/**
 * Team-Mail (deutsch) an die drei Vorbestell-Postfaecher: alle Angaben plus
 * Nachweis — Serverzeit, Fassungen mit Browserzeitpunkten, Preisliste, Sprache
 * und Abschnitt. Antworten gehen an die Kundin.
 */
function buildTeamMail({ lead, recipients, sender }) {
  const subject = lead.subject || {}
  const context = lead.context || {}
  const consent = lead.consent || {}
  const preorder = context.preorder
  const eur = (value) => formatMailCurrency(value, 'de')
  const received = formatMailDateTime(lead.createdAt, 'de')
  const tier = tierLabel(getMailCopy('de').polarisOnePreorder, preorder, 'de')
  const language = String(context.locale || '-').toUpperCase()
  const receivedAt = `${received.date}, ${received.time} Uhr (Europe/Berlin) · ${lead.createdAt}`
  const bindingEvidence = `bestätigt, Fassung ${preorder.bindingTextVersion}, Browserzeit ${preorder.bindingAcceptedAt}`
  const consentEvidence = `gelesen, Fassung ${consent.version}, Browserzeit ${consent.acceptedAt}`

  const order = [
    ['Vorbestellnummer', context.reference],
    ['Eingang (Server)', receivedAt],
    ['Anzahl', context.quantity],
    ['Stufe', `${preorder.tier} · ${tier}`],
    ['Anzahlung gesamt', eur(preorder.depositTotalEur)],
    ['Bei Lieferung gesamt', eur(preorder.atDeliveryTotalEur)],
    ['Endpreis gesamt', eur(preorder.totalEur)],
  ]
  const contact = [
    ['Praxis / Firma', subject.organization],
    ['Ansprechperson', subject.name],
    ['E-Mail', subject.email],
    ['Telefon', subject.phone || '-'],
    ['Anschrift', postalAddress(subject)],
  ]
  const evidence = [
    ['Verbindliche Vorbestellung', bindingEvidence],
    ['Datenschutzhinweise', consentEvidence],
    ['Preisliste', preorder.priceListVersion],
    ['Sprache', language],
    ['Abschnitt', context.section || '-'],
  ]
  const notice =
    'Verbindliches Angebot des Kunden (AGB § 2.2), noch keine Annahme. Der Vertrag entsteht erst mit der Auftragsbestätigung (AGB § 2.3). Keine Zahlung über die Website.'
  const message = esc(subject.message || '-').replace(/\n/g, '<br>')

  return {
    to: recipients,
    from: sender,
    replyTo: subject.email,
    subject: `[${language}] Vorbestellung Polaris One ${context.reference} — ${context.quantity} × Stufe ${preorder.tier}`,
    text: [
      'Neue verbindliche Vorbestellung Polaris One über die Startseite.',
      '',
      ...order.map(textLine),
      'Alle Beträge zzgl. USt.',
      '',
      ...contact.map(textLine),
      '',
      'Nachricht:',
      subject.message || '-',
      '',
      'Nachweis:',
      ...evidence.map((entry) => `- ${textLine(entry)}`),
      '',
      `Hinweis: ${notice}`,
    ].join('\n'),
    html: `<h3>Neue verbindliche Vorbestellung Polaris One</h3>
<table style="border-collapse:collapse;width:100%;max-width:640px;">${order.map(htmlRow).join('')}</table>
<p>Alle Beträge zzgl. USt.</p>
<table style="border-collapse:collapse;width:100%;max-width:640px;">${contact.map(htmlRow).join('')}</table>
<p><strong>Nachricht:</strong></p>
<p>${message}</p>
<p><strong>Nachweis:</strong></p>
<table style="border-collapse:collapse;width:100%;max-width:640px;">${evidence.map(htmlRow).join('')}</table>
<p style="color:#5e6a78;font-size:12px;">${esc(notice)}</p>`,
  }
}

/**
 * Eingangsbestaetigung an die Kundin in ihrer Sprache (Bauplan §7). Sie bestaetigt
 * den Eingang und ist ausdruecklich noch keine Annahme. Antworten erreichen das
 * Vorbestell-Team — sonst waere „Bei Fragen antworten Sie einfach auf diese
 * E-Mail" nicht wahr.
 */
function buildConfirmationMail({ lead, recipients, sender }) {
  const subject = lead.subject || {}
  const context = lead.context || {}
  const preorder = context.preorder
  const locale = resolveMailLocale(context.locale).locale
  const copy = getMailCopy(locale).polarisOnePreorder
  const eur = (value) => formatMailCurrency(value, locale)
  const { date, time } = formatMailDateTime(lead.createdAt, locale)
  const privacyUrl = `${PUBLIC_ORIGIN}/${locale}/privacy#${PRIVACY_ANCHOR}`
  const privacyLink = `<a href="${esc(privacyUrl)}">${esc(privacyUrl)}</a>`

  const greeting = fill(copy.greeting, { name: subject.name })
  const received = fill(copy.received, { date, time })
  const confirmations = fill(copy.confirmations, {
    bindingVersion: preorder.bindingTextVersion,
    consentVersion: lead.consent?.version ?? CONSENT_VERSION,
  })
  const facts = [
    [copy.reference, context.reference],
    [copy.quantity, context.quantity],
    [copy.tier, tierLabel(copy, preorder, locale)],
    [copy.depositTotal, eur(preorder.depositTotalEur)],
    [copy.deliveryTotal, eur(preorder.atDeliveryTotalEur)],
    [copy.grandTotal, eur(preorder.totalEur)],
  ]
  const contact = [
    [copy.organization, subject.organization],
    [copy.name, subject.name],
    [copy.address, postalAddress(subject)],
    [copy.phone, subject.phone || '-'],
    [copy.message, subject.message || '-'],
  ]
  const termsHtml = fill(esc(copy.terms), { privacyUrl: privacyLink })

  return {
    to: subject.email,
    from: sender,
    replyToList: recipients.map((email) => ({ email })),
    subject: fill(copy.subject, { reference: context.reference }),
    text: [
      greeting,
      '',
      received,
      '',
      ...facts.map(textLine),
      copy.vat,
      '',
      ...contact.map(textLine),
      '',
      confirmations,
      '',
      copy.notAcceptance,
      copy.delivery,
      fill(copy.terms, { privacyUrl }),
      '',
      copy.questions,
      '',
      copy.regards,
      copy.team,
      MAIL_FOOTER,
    ].join('\n'),
    html: `<div lang="${locale}" style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
<h2 style="color:#083358;">${esc(copy.title)}</h2>
<p>${esc(greeting)}</p>
<p>${esc(received)}</p>
<h3 style="color:#083358;margin-top:24px;">${esc(copy.details)}</h3>
<table style="border-collapse:collapse;width:100%;max-width:520px;">${facts.map(htmlRow).join('')}</table>
<p style="color:#5e6a78;font-size:13px;">${esc(copy.vat)}</p>
<h3 style="color:#083358;margin-top:24px;">${esc(copy.contact)}</h3>
<table style="border-collapse:collapse;width:100%;max-width:520px;">${contact.map(htmlRow).join('')}</table>
<p style="margin-top:20px;">${esc(confirmations)}</p>
<p>${esc(copy.notAcceptance)}<br>${esc(copy.delivery)}<br>${termsHtml}</p>
<p>${esc(copy.questions)}</p>
<p style="margin-top:24px;">${esc(copy.regards)}<br><strong>${esc(copy.team)}</strong></p>
<p style="color:#5e6a78;font-size:12px;">${esc(MAIL_FOOTER)}</p>
</div>`,
  }
}

/**
 * CRM-Adapter der `preorder`-Route: Team-Mail und Eingangsbestaetigung in EINEM
 * Versuch (`sendEach`). Wird nur eine angenommen, geht der Vorgang in die
 * Klaerung, statt beim naechsten Lauf doppelt zu senden. Nur ein eindeutiger 5xx
 * ist wiederholbar; Empfaenger kommen nie aus dem Request.
 */
class SendGridPolarisOnePreorderAdapter extends CrmAdapter {
  constructor({ send, recipients = POLARIS_ONE_PREORDER_RECIPIENTS, sender }) {
    super()
    if (typeof send !== 'function') throw new TypeError('send is required')
    if (!sender) throw new TypeError('sender is required')
    this.send = send
    this.recipients = [...recipients]
    this.sender = sender
  }

  async deliver({ lead }) {
    // Ohne Nachweis keine Mail: sie muesste Stufe und Betraege erfinden.
    if (!lead?.context?.preorder) {
      throw Object.assign(new Error('PREORDER_EVIDENCE_MISSING'), {
        code: 'PREORDER_EVIDENCE_MISSING',
      })
    }
    const parts = { lead, recipients: this.recipients, sender: this.sender }
    try {
      await sendEach(this.send, [buildTeamMail(parts), buildConfirmationMail(parts)])
      return { status: 'DELIVERED' }
    } catch (error) {
      const statusCode = Number(error?.response?.statusCode ?? 0)
      // AP26 PT26.4: nur ein eindeutiger 5xx ist wiederholbar. Transportabbrueche
      // und eine Teilzustellung stuft die Zustellgrenze als UNBEKANNT ein.
      if (statusCode >= 500) {
        throw Object.assign(new Error('SENDGRID_TEMPORARY'), {
          code: 'SENDGRID_TEMPORARY',
          retryable: true,
        })
      }
      throw error
    }
  }
}

function createPolarisOnePreorderService({ repository, worker, clock = () => new Date() }) {
  if (!repository || !worker) throw new TypeError('repository and worker are required')

  return {
    async submit({ body, idempotencyKey }) {
      const key = text(idempotencyKey, 200)
      if (!key) {
        throw new PreorderValidationError('IDEMPOTENCY_KEY_REQUIRED', ['idempotencyKey'])
      }
      const input = body ?? {}
      // Honeypot: still annehmen, nichts persistieren, nichts zustellen.
      if (input._hp) return { ignored: true }

      // Nach dem Bestellschluss keine neue Vorbestellung. Ein Replay einer vorher
      // gespeicherten (gleicher Schluessel) bekommt dagegen ihren echten Zustand —
      // sonst hiesse eine gespeicherte Vorbestellung im Browser "beendet".
      if (!isPreorderOpen(clock())) {
        const existing = repository.getLeadByIdempotencyKey(key)
        if (existing?.journey !== JOURNEY) throw new PreorderValidationError('PREORDER_CLOSED')
      }
      assertCurrentOffer(input)
      const request = normalizeRequest(input)
      const consent = normalizeConsentEvidence(input)

      const lead = repository.createLead({
        journey: JOURNEY,
        idempotencyKey: key,
        subject: request.subject,
        context: {
          locale: request.locale,
          source: 'homepage',
          section: request.section,
          originRoute: `/${request.locale}`,
          reference: preorderReference(key),
          productId: PRODUCT_ID,
          variant: `tier-${request.tier.id}`,
          quantity: request.quantity,
          preorder: request.preorder,
        },
        consent,
        channels: ['CRM'],
      })

      // Erst jetzt darf zugestellt werden: die Vorbestellung samt Nachweis ist
      // committet, ein Provider-Fehler verliert sie nicht mehr.
      await worker.processNext()

      return publicLeadState(repository.getLead(lead.id))
    },

    async processNext() {
      return worker.processNext()
    },
  }
}

let runtime
/**
 * `clock` nur fuer Tests (Bestellschluss); im Betrieb gilt die Serveruhr. Ohne
 * Provider bewusst KEIN Adapter: der CrmRouter meldet dann ehrlich
 * NO_PROVIDER_CONFIGURED. In der Preview greift vor jedem Adapter der
 * Trockenlauf (APP_ENV=preview, `withDeliveryGuards`).
 */
function getRuntimePolarisOnePreorderService({ mailer, env = process.env, clock } = {}) {
  if (runtime) return runtime
  const db = openLeadDatabase()
  const repository = new LeadRepository(db)

  const adapters = {}
  if (env.SENDGRID_API_KEY && env.SENDER_EMAIL) {
    adapters[CRM_TARGET] = new SendGridPolarisOnePreorderAdapter({
      send: (msg) => mailer.send(msg),
      sender: env.SENDER_EMAIL,
    })
  }
  const worker = new LeadHandoffWorker({
    repository,
    router: new CrmRouter({ adapters }),
    workerId: `polaris-one-preorder-${process.pid}`,
    // Nur die eigene Journey: sonst uebernaehme dieser Worker fremde Auftraege.
    journeys: [JOURNEY],
  })
  runtime = createPolarisOnePreorderService({ repository, worker, clock })
  return runtime
}

module.exports = {
  BINDING_TEXT_VERSION,
  CONFIRMATION_MAIL_STATES,
  CONSENT_VERSION,
  CRM_TARGET,
  IdempotencyConflictError,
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
  createPolarisOnePreorderService,
  getRuntimePolarisOnePreorderService,
  isPreorderOpen,
  normalizeConsentEvidence,
  normalizeRequest,
  preorderReference,
  publicLeadState,
}
