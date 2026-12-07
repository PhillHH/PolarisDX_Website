import { useRef, useState } from 'react'

import {
  sendPolarisOnePreorder,
  type PolarisOnePreorderPayload,
  type PreorderConfirmationMail,
  type PreorderSection,
} from '../api/polarisOnePreorder'
import {
  BINDING_TEXT_VERSION,
  PREORDER_MAX_QUANTITY,
  PREORDER_TIERS,
  PRICE_LIST_VERSION,
} from '../components/home/polarisOneOrder'
import type { SupportedLanguage } from '../i18n'

/**
 * SC-037 (Owner 2026-12-07): Statusmaschine der Vorbestellung Polaris One (Muster
 * `useConsumerOrderForm`).
 *
 * Erfolg erst bei 202 – dann ist die Vorbestellung dauerhaft gespeichert, auch wenn die
 * Eingangsbestätigung noch unterwegs ist. Ein Idempotency-Key je Formular: Doppelklick,
 * Browser-Wiederholung und ein zweiter Versuch nach einem wiederholbaren Fehler (Netz, 5xx,
 * 429) treffen denselben Vorgang. Einen neuen Schlüssel gibt es nur nach einer endgültigen
 * Ablehnung (dann ist nichts angenommen) oder nach `IDEMPOTENCY_CONFLICT`, wenn der Inhalt
 * geändert wurde. Die In-Flight-Sperre liegt in einem Ref, damit ein synchroner Doppelaufruf
 * nicht zwei Anfragen absetzt.
 */
export type PreorderStatus =
  | 'idle'
  | 'submitting'
  | 'success'
  | 'validation-error'
  | 'retryable-error'
  | 'terminal-error'

export type PreorderField =
  | 'tier'
  | 'quantity'
  | 'organization'
  | 'name'
  | 'email'
  | 'phone'
  | 'street'
  | 'postcode'
  | 'city'
  | 'country'
  | 'message'
  | 'processingConsent'
  | 'bindingConfirmation'

/** Lesereihenfolge des Formulars: sie bestimmt, welches Feld nach dem Absenden den Fokus bekommt. */
export const PREORDER_FIELDS: readonly PreorderField[] = [
  'tier',
  'quantity',
  'organization',
  'name',
  'email',
  'phone',
  'street',
  'postcode',
  'city',
  'country',
  'message',
  'processingConsent',
  'bindingConfirmation',
]

export type PreorderFieldError =
  | 'required'
  | 'email'
  | 'tier'
  | 'quantity'
  | 'consent'
  | 'binding'
  | 'invalid'

export type PreorderErrors = Partial<Record<PreorderField, PreorderFieldError>>

export interface PreorderSubmission {
  /** Gewählte Stufe; `null` = noch keine Wahl (keine Vorauswahl). */
  tier: number | null
  quantity: number
  organization: string
  name: string
  email: string
  phone: string
  street: string
  postcode: string
  city: string
  country: string
  message: string
  /** Zeitpunkt des Häkchens „Datenschutzhinweise gelesen"; `null` = nicht gesetzt. */
  consentAcceptedAt: string | null
  /** Zeitpunkt des Häkchens „verbindlich vorbestellen"; `null` = nicht gesetzt. */
  bindingAcceptedAt: string | null
  locale: SupportedLanguage
  section: PreorderSection
  /** Honeypot. */
  _hp: string
}

/** Was nach dem Eingang angezeigt wird: Nummer und Zeit vom Server, Auswahl aus dem Formular. */
export interface PreorderReceipt {
  reference: string | null
  receivedAt: string | null
  confirmationMail: PreorderConfirmationMail | null
  tier: number
  quantity: number
  email: string
}

export interface PreorderOutcome {
  ok: boolean
  retryable: boolean
  errors: PreorderErrors
  /** Ein Versand lief noch; dieser Aufruf wurde verworfen. */
  busy?: boolean
}

interface UsePolarisOnePreorderReturn {
  status: PreorderStatus
  isSubmitting: boolean
  /** Code der letzten Ablehnung, z. B. `RATE_LIMITED` oder `PREORDER_CLOSED`. */
  code: string | null
  receipt: PreorderReceipt | null
  submit: (submission: PreorderSubmission) => Promise<PreorderOutcome>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PREORDER_MESSAGE_MAX = 4000

const filled = (value: string, min = 1) => value.trim().length >= min

/** Client-Prüfung; maßgeblich bleibt die Prüfung des Servers. */
export function validatePreorder(s: PreorderSubmission): PreorderErrors {
  const errors: PreorderErrors = {}
  if (s.tier === null || !PREORDER_TIERS.some((tier) => tier.id === s.tier)) errors.tier = 'tier'
  if (!Number.isInteger(s.quantity) || s.quantity < 1 || s.quantity > PREORDER_MAX_QUANTITY) {
    errors.quantity = 'quantity'
  }
  if (!filled(s.organization, 2)) errors.organization = 'required'
  if (!filled(s.name, 2)) errors.name = 'required'
  if (!filled(s.email)) errors.email = 'required'
  else if (!EMAIL_RE.test(s.email.trim())) errors.email = 'email'
  if (!filled(s.street)) errors.street = 'required'
  if (!filled(s.postcode)) errors.postcode = 'required'
  if (!filled(s.city)) errors.city = 'required'
  if (!filled(s.country)) errors.country = 'required'
  if (s.message.length > PREORDER_MESSAGE_MAX) errors.message = 'invalid'
  if (!s.consentAcceptedAt) errors.processingConsent = 'consent'
  if (!s.bindingAcceptedAt) errors.bindingConfirmation = 'binding'
  return errors
}

const SERVER_FIELD_ALIASES: Record<string, PreorderField> = {
  consentAcceptedAt: 'processingConsent',
  bindingAcceptedAt: 'bindingConfirmation',
}

const SERVER_FIELD_ERROR: Partial<Record<PreorderField, PreorderFieldError>> = {
  tier: 'tier',
  quantity: 'quantity',
  email: 'email',
  phone: 'invalid',
  message: 'invalid',
  processingConsent: 'consent',
  bindingConfirmation: 'binding',
}

/** Feldfehler des Servers auf sichtbare Felder; Fassungen, Sprache usw. bleiben außen vor. */
function serverErrors(fields: string[]): PreorderErrors {
  const errors: PreorderErrors = {}
  for (const raw of fields) {
    const field = SERVER_FIELD_ALIASES[raw] ?? raw
    if (!(PREORDER_FIELDS as readonly string[]).includes(field)) continue
    const known = field as PreorderField
    errors[known] = SERVER_FIELD_ERROR[known] ?? 'required'
  }
  return errors
}

const newIdempotencyKey = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `polaris-one-preorder-${Date.now()}-${Math.random().toString(36).slice(2)}`

export const usePolarisOnePreorder = (): UsePolarisOnePreorderReturn => {
  const [status, setStatus] = useState<PreorderStatus>('idle')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [code, setCode] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<PreorderReceipt | null>(null)
  const idempotencyKeyRef = useRef(newIdempotencyKey())
  const inFlightRef = useRef(false)

  const submit = async (s: PreorderSubmission): Promise<PreorderOutcome> => {
    if (inFlightRef.current) return { ok: false, retryable: false, errors: {}, busy: true }

    const errors = validatePreorder(s)
    const tier = PREORDER_TIERS.find((entry) => entry.id === s.tier)
    if (Object.keys(errors).length > 0 || !tier || !s.consentAcceptedAt || !s.bindingAcceptedAt) {
      setCode(null)
      setStatus('validation-error')
      return { ok: false, retryable: false, errors }
    }

    inFlightRef.current = true
    setIsSubmitting(true)
    setStatus('submitting')
    setCode(null)
    try {
      const payload: PolarisOnePreorderPayload = {
        tier: tier.id,
        quantity: s.quantity,
        organization: s.organization.trim(),
        name: s.name.trim(),
        email: s.email.trim(),
        phone: s.phone.trim(),
        street: s.street.trim(),
        postcode: s.postcode.trim(),
        city: s.city.trim(),
        country: s.country.trim(),
        message: s.message.trim(),
        locale: s.locale,
        section: s.section,
        priceListVersion: PRICE_LIST_VERSION,
        bindingTextVersion: BINDING_TEXT_VERSION,
        bindingConfirmation: true,
        bindingAcceptedAt: s.bindingAcceptedAt,
        processingConsent: true,
        consentAcceptedAt: s.consentAcceptedAt,
        _hp: s._hp,
      }

      const result = await sendPolarisOnePreorder(payload, idempotencyKeyRef.current)
      if (result.ok) {
        // 202 = dauerhaft gespeichert. Angezeigt wird der Eingang – keine Annahme, kein Kauf.
        setReceipt({
          reference: result.reference ?? null,
          receivedAt: result.receivedAt ?? null,
          confirmationMail: result.confirmationMail ?? null,
          tier: tier.id,
          quantity: s.quantity,
          email: payload.email,
        })
        setStatus('success')
        return { ok: true, retryable: false, errors: {} }
      }

      setCode(result.code)
      if (result.retryable) {
        // Der Vorgang kann schon gespeichert sein: derselbe Schlüssel, sonst entstünde ein zweiter.
        setStatus('retryable-error')
        return { ok: false, retryable: true, errors: {} }
      }

      // Endgültig abgelehnt (oder IDEMPOTENCY_CONFLICT): der nächste Versuch ist ein neuer Vorgang.
      idempotencyKeyRef.current = newIdempotencyKey()
      const fieldErrors = serverErrors(result.fields)
      // Nur Fehler an sichtbaren Feldern kann die Besucherin selbst beheben; alles andere
      // (Bestellschluss, geänderte Preisliste, Konflikt) endet in der Meldung oben.
      setStatus(Object.keys(fieldErrors).length > 0 ? 'validation-error' : 'terminal-error')
      return { ok: false, retryable: false, errors: fieldErrors }
    } finally {
      inFlightRef.current = false
      setIsSubmitting(false)
    }
  }

  return { status, isSubmitting, code, receipt, submit }
}
