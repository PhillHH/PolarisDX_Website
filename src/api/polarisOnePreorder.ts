import type { SupportedLanguage } from '../i18n'

/**
 * SC-037 (Owner 2026-12-07): Vorbestellung des Polaris One als eigene Journey
 * `polaris_one_preorder` auf der Lead-Foundation (Bauplan §3).
 *
 * Muster ist `practiceOrder.ts`: der Client liest das Envelope aus
 * `server/lead-foundation/api-contract.js` mit `retryable` und `fieldErrors`
 * (nicht `consumerOrder.ts`, das `fields` liest). Beträge schickt der Browser
 * nicht – der Server rechnet aus Stufe und Anzahl selbst und speichert den
 * Nachweis (Serverzeit, Fassungen, beide Bestätigungen).
 *
 * Drei Antworten kommen nicht aus dem Envelope und werden einzeln behandelt:
 * 429 vom Rate-Limit (`{ success, code }`, ohne `retryable`), 403 aus der
 * Herkunftsprüfung und 413 aus der Größengrenze des Parsers.
 */

export const POLARIS_ONE_PREORDER_ENDPOINT = '/api/polaris-one-preorder'

/** Wo die Vorbestellung geöffnet wurde: Bühne, Klappbereich, Film oder Schlusskarte. */
export type PreorderSection = 'hero' | 'prices' | 'film' | 'endcard'

/** Zustand der Eingangsbestätigung an den Kunden (`data.confirmationMail`). */
export type PreorderConfirmationMail = 'SENT' | 'PENDING' | 'NOT_SENT' | 'UNKNOWN'

const CONFIRMATION_MAIL: readonly PreorderConfirmationMail[] = [
  'SENT',
  'PENDING',
  'NOT_SENT',
  'UNKNOWN',
]

export interface PolarisOnePreorderPayload {
  /** Stufe 0–6 aus `PREORDER_TIERS`; der Server prüft und rechnet selbst. */
  tier: number
  /** 1–20 Geräte. */
  quantity: number
  organization: string
  name: string
  email: string
  /** Optional – leer als `''`. */
  phone: string
  street: string
  postcode: string
  city: string
  country: string
  /** Optional – leer als `''`. */
  message: string
  locale: SupportedLanguage
  section: PreorderSection
  priceListVersion: string
  bindingTextVersion: string
  bindingConfirmation: true
  /** Browserzeitpunkt des Häkchens „verbindlich vorbestellen" (ISO). */
  bindingAcceptedAt: string
  processingConsent: true
  /** Browserzeitpunkt des Häkchens „Datenschutzhinweise gelesen" (ISO). */
  consentAcceptedAt: string
  /** Honeypot – unverändert weitergereicht, damit der Server still verwerfen kann. */
  _hp: string
}

export type PolarisOnePreorderResult =
  | {
      ok: true
      /** Honeypot: still angenommen, nichts gespeichert (200 `IGNORED`). */
      ignored: boolean
      /** Vorbestellnummer `PO1-…`, erst nach dauerhafter Speicherung gesetzt. */
      reference?: string
      state?: string
      deliveryPending?: boolean
      providerConfigured?: boolean
      /** Eingangszeitpunkt nach der Server-Uhr (ISO). */
      receivedAt?: string
      confirmationMail?: PreorderConfirmationMail
    }
  | {
      ok: false
      status: number
      /** Darf DIESELBE Anfrage mit DEMSELBEN Idempotency-Key erneut gesendet werden? */
      retryable: boolean
      code: string
      fields: string[]
    }

type Envelope = {
  success?: boolean
  state?: string
  reference?: string
  deliveryPending?: boolean
  providerConfigured?: boolean
  data?: { receivedAt?: unknown; confirmationMail?: unknown }
  code?: string
  retryable?: boolean
  fieldErrors?: Array<{ field?: unknown }>
}

const fallbackCode = (status: number): string => {
  if (status === 429) return 'RATE_LIMITED'
  if (status === 403) return 'CROSS_SITE_REQUEST'
  if (status === 413) return 'PAYLOAD_TOO_LARGE'
  return status >= 500 ? 'JOURNEY_UNAVAILABLE' : 'REQUEST_FAILED'
}

export async function sendPolarisOnePreorder(
  payload: PolarisOnePreorderPayload,
  idempotencyKey: string,
): Promise<PolarisOnePreorderResult> {
  try {
    const response = await fetch(POLARIS_ONE_PREORDER_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(payload),
    })

    let body: Envelope = {}
    try {
      body = ((await response.json()) as Envelope | null) ?? {}
    } catch {
      // Keine JSON-Antwort (z. B. Proxy) – der Statuscode bleibt maßgeblich.
    }

    const { status } = response
    if ((status === 202 || status === 200) && body.success !== false) {
      const data = body.data ?? {}
      // Nur ein lesbarer Zeitpunkt wird angezeigt; ein ungültiger brächte die Formatierung zu Fall.
      const receivedAt =
        typeof data.receivedAt === 'string' && !Number.isNaN(Date.parse(data.receivedAt))
          ? data.receivedAt
          : undefined
      return {
        ok: true,
        ignored: body.state === 'IGNORED',
        reference: typeof body.reference === 'string' ? body.reference : undefined,
        state: body.state,
        deliveryPending: body.deliveryPending,
        providerConfigured: body.providerConfigured,
        receivedAt,
        confirmationMail: CONFIRMATION_MAIL.find((value) => value === data.confirmationMail),
      }
    }

    const code = typeof body.code === 'string' && body.code ? body.code : fallbackCode(status)
    let retryable = body.retryable ?? status >= 500
    // 429 ist immer wiederholbar (ERROR_CATALOG), auch wenn das Rate-Limit kein `retryable`
    // mitschickt; 403, 413 und der Bestellschluss sind es nie.
    if (status === 429) retryable = true
    else if (status === 403 || status === 413 || code === 'PREORDER_CLOSED') retryable = false
    const fields: string[] = []
    for (const entry of body.fieldErrors ?? []) {
      if (typeof entry?.field === 'string' && entry.field) fields.push(entry.field)
    }
    return { ok: false, status, retryable, code, fields }
  } catch {
    return { ok: false, status: 0, retryable: true, code: 'NETWORK_ERROR', fields: [] }
  }
}
