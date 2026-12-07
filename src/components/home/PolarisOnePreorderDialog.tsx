import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, InputHTMLAttributes, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { Trans, useTranslation } from 'react-i18next'
import type { PreorderSection } from '../../api/polarisOnePreorder'
import {
  PREORDER_FIELDS,
  PREORDER_MESSAGE_MAX,
  usePolarisOnePreorder,
  type PreorderErrors,
  type PreorderField,
  type PreorderFieldError,
  type PreorderReceipt,
  type PreorderStatus,
} from '../../hooks/usePolarisOnePreorder'
import { normalizeLanguage } from '../../i18n'
import { formatCurrency, formatDate } from '../../lib/localeFormat'
import { Alert } from '../ui/Alert'
import { Dialog } from '../ui/Dialog'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { PREORDER_MAX_QUANTITY, PREORDER_TIERS, type PreorderTier } from './polarisOneOrder'
// Das Blatt gehört zum nachgeladenen Popup und kommt als eigene Datei mit ihm.
import './polarisOnePreorder.css'

type Props = {
  section: PreorderSection
  onClose: () => void
}

type ContactField =
  | 'organization'
  | 'name'
  | 'email'
  | 'phone'
  | 'street'
  | 'postcode'
  | 'city'
  | 'country'
  | 'message'
type FocusTarget = PreorderField | 'alert' | 'success'

const EMPTY_CONTACT: Record<ContactField, string> = {
  organization: '',
  name: '',
  email: '',
  phone: '',
  street: '',
  postcode: '',
  city: '',
  country: '',
  message: '',
}

const ERROR_KEYS: Record<PreorderFieldError, string> = {
  required: 'polaris_one_preorder.dialog.err_required',
  email: 'polaris_one_preorder.dialog.err_email',
  tier: 'polaris_one_preorder.dialog.err_tier',
  quantity: 'polaris_one_preorder.dialog.err_quantity',
  consent: 'polaris_one_preorder.dialog.err_consent',
  binding: 'polaris_one_preorder.dialog.err_binding',
  invalid: 'polaris_one_preorder.dialog.err_summary',
}

const tierById = (id: number | null) => PREORDER_TIERS.find((tier) => tier.id === id)

/** Meldung oben im Formular je Zustand (Bauplan §5.7). */
function alertKey(status: PreorderStatus, code: string | null): string | null {
  if (status === 'validation-error') return 'polaris_one_preorder.dialog.err_summary'
  if (status === 'retryable-error') {
    return code === 'RATE_LIMITED'
      ? 'polaris_one_preorder.dialog.err_rate'
      : 'polaris_one_preorder.dialog.err_retry'
  }
  if (status === 'terminal-error') {
    return code === 'PREORDER_CLOSED'
      ? 'polaris_one_preorder.dialog.err_closed'
      : 'polaris_one_preorder.dialog.err_terminal'
  }
  return null
}

/** Text zur Eingangsbestätigung je Server-Zustand – nie „verschickt", wenn nur gespeichert. */
function mailKey(receipt: PreorderReceipt): string {
  if (receipt.confirmationMail === 'SENT') return 'polaris_one_preorder.dialog.ok_mail_sent'
  if (receipt.confirmationMail === 'PENDING') return 'polaris_one_preorder.dialog.ok_mail_pending'
  return 'polaris_one_preorder.dialog.ok_mail_later'
}

type FieldProps = {
  id: string
  label: string
  required?: boolean
  error?: string
  span: 2 | 3 | 6
  children: ReactNode
}

/** Beschriftung mit sichtbarem, nicht vorgelesenem Sternchen und Fehlertext unter dem Feld. */
const Field = ({ id, label, required, error, span, children }: FieldProps) => (
  <div className={`p1o-field p1o-span-${span}`}>
    <label htmlFor={id} className="t-label">
      {label}
      {required && <span aria-hidden="true"> *</span>}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="t-error">
        {error}
      </p>
    )}
  </div>
)

/**
 * SC-037 (Owner 2026-12-07): Vorbestellung Polaris One im Popup statt per E-Mail-Programm –
 * ein Formular auf einer Seite (Korrektur vor dem Absenden möglich), mit Datenschutz-Häkchen und
 * Verbindlichkeitsnachweis. Der Kunde gibt ein verbindliches Angebot ab (AGB § 2.2); der Vertrag
 * entsteht erst mit der Auftragsbestätigung (§ 2.3). Keine Zahlung online.
 *
 * Nachgeladen vom Overlay der Bühne, erst beim Öffnen. Schale ist `ui/Dialog` (Fokusfalle, Esc,
 * Scroll-Sperre, Rückfokus), per Portal an `body`, weil #hero einen eigenen Stapelkontext bildet
 * und im Vollbild stehen kann. Während des Sendens sind Schließen und Esc gesperrt.
 */
const PolarisOnePreorderDialog = ({ section, onClose }: Props) => {
  const { t, i18n } = useTranslation('products')
  const language = normalizeLanguage(i18n.resolvedLanguage ?? i18n.language)
  const eur = (value: number) => formatCurrency(value, language)
  const { status, isSubmitting, code, receipt, submit } = usePolarisOnePreorder()
  const id = useId()

  const [tier, setTier] = useState<number | null>(null)
  const [quantity, setQuantity] = useState('1')
  const [contact, setContact] = useState(EMPTY_CONTACT)
  const [consentAt, setConsentAt] = useState<string | null>(null)
  const [bindingAt, setBindingAt] = useState<string | null>(null)
  const [hp, setHp] = useState('')
  const [errors, setErrors] = useState<PreorderErrors>({})
  const [focusRequest, setFocusRequest] = useState<{ target: FocusTarget } | null>(null)

  const formRef = useRef<HTMLFormElement>(null)
  const alertRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLHeadingElement>(null)

  // Fokus erst nach dem Rendern: Fehlertexte und Erfolg stehen dann schon im DOM.
  useEffect(() => {
    if (!focusRequest) return
    const { target } = focusRequest
    if (target === 'success') successRef.current?.focus()
    else if (target === 'alert') alertRef.current?.focus()
    else formRef.current?.querySelector<HTMLElement>(`[name="${target}"]`)?.focus()
  }, [focusRequest])

  const selected = tierById(tier)
  const count = Number(quantity)
  const countValid = Number.isInteger(count) && count >= 1 && count <= PREORDER_MAX_QUANTITY

  const tierLabel = (entry: PreorderTier) => {
    const values = {
      deposit: eur(entry.deposit),
      onDelivery: eur(entry.onDelivery),
      total: eur(entry.total),
    }
    if (entry.mark === 'list') return t('polaris_one_preorder.dialog.tier_label_list', values)
    if (entry.mark === 'prepay') return t('polaris_one_preorder.dialog.tier_label_prepay', values)
    return t('polaris_one_preorder.dialog.tier_label', values)
  }
  const markLabel = (entry: PreorderTier) =>
    entry.mark === 'list'
      ? t('polaris_one_preorder.prices.mark_list')
      : t('polaris_one_preorder.prices.mark_prepay')
  const errorText = (field: PreorderField) => {
    const kind = errors[field]
    return kind ? t(ERROR_KEYS[kind]) : undefined
  }
  const describedBy = (field: PreorderField, own: string) =>
    errors[field] ? `${own}-error` : undefined

  const clearError = (field: PreorderField) =>
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
  // Die Verbindlichkeit gilt für genau diese Stufe und Anzahl: ändert sich eine davon, muss sie
  // neu bestätigt werden (Nachweis mit Zeitpunkt).
  const resetBinding = () => setBindingAt(null)

  const chooseTier = (next: number) => {
    if (next === tier) return
    setTier(next)
    resetBinding()
    clearError('tier')
  }
  const changeQuantity = (next: string) => {
    if (next === quantity) return
    setQuantity(next)
    resetBinding()
    clearError('quantity')
  }
  // −/+ und Verlassen des Feldes halten die Anzahl in 1–20 (leer oder ungültig wird 1).
  const clamp = (value: number) =>
    Math.min(PREORDER_MAX_QUANTITY, Math.max(1, Number.isFinite(value) ? Math.round(value) : 1))
  const step = (delta: number) => changeQuantity(String(clamp(count + delta)))
  const update =
    (field: ContactField) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target
      setContact((previous) => ({ ...previous, [field]: value }))
      clearError(field)
    }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    const outcome = await submit({
      tier,
      quantity: count,
      ...contact,
      consentAcceptedAt: consentAt,
      bindingAcceptedAt: bindingAt,
      locale: language,
      section,
      _hp: hp,
    })
    if (outcome.busy) return
    if (outcome.ok) {
      setFocusRequest({ target: 'success' })
      return
    }
    setErrors(outcome.errors)
    const first = PREORDER_FIELDS.find((field) => outcome.errors[field])
    setFocusRequest({ target: first ?? 'alert' })
  }

  // Schließen und Esc sind gesperrt, solange die Vorbestellung unterwegs ist.
  const close = () => {
    if (!isSubmitting) onClose()
  }

  const alert = alertKey(status, code)
  const done = status === 'success' ? receipt : null
  const doneTier = done ? tierById(done.tier) : undefined
  const tierDescription = errors.tier ? `${id}-tier-hint ${id}-tier-error` : `${id}-tier-hint`

  const sums = (entry: PreorderTier, amount: number | null) => (
    <dl className="p1o-sums">
      <div>
        <dt>{t('polaris_one_preorder.dialog.sum_deposit')}</dt>
        <dd>{amount === null ? '–' : eur(entry.deposit * amount)}</dd>
      </div>
      <div>
        <dt>{t('polaris_one_preorder.dialog.sum_delivery')}</dt>
        <dd>{amount === null ? '–' : eur(entry.onDelivery * amount)}</dd>
      </div>
      <div className="p1o-sum-total">
        <dt>{t('polaris_one_preorder.dialog.sum_total')}</dt>
        <dd>{amount === null ? '–' : eur(entry.total * amount)}</dd>
      </div>
    </dl>
  )

  // Beschriftung = gleichnamiger Schlüssel aus §7; nur Telefon und Nachricht sind freiwillig.
  // Ohne `size`: ui/Input belegt den Namen mit seiner Größenvariante ('default' | 'sm' | 'lg').
  const contactField = (
    field: ContactField,
    span: 2 | 3 | 6,
    input: Omit<InputHTMLAttributes<HTMLInputElement>, 'size'>,
  ) => {
    const own = `${id}-${field}`
    const required = field !== 'phone'
    return (
      <Field
        id={own}
        label={t(`polaris_one_preorder.dialog.${field}`)}
        required={required}
        error={errorText(field)}
        span={span}
      >
        <Input
          id={own}
          name={field}
          required={required}
          value={contact[field]}
          onChange={update(field)}
          error={Boolean(errors[field])}
          {...input}
        />
      </Field>
    )
  }

  return createPortal(
    <Dialog
      open
      onClose={close}
      title={t('polaris_one_preorder.dialog.title')}
      description={t('polaris_one_preorder.dialog.intro')}
      closeLabel={t('polaris_one_preorder.dialog.close')}
      closeOnBackdrop={false}
      className="max-w-2xl"
    >
      {done ? (
        <div className="p1o-done" role="status">
          <h3 ref={successRef} tabIndex={-1} className="p1o-done-title">
            {t('polaris_one_preorder.dialog.ok_title')}
          </h3>
          {done.reference && (
            <dl className="p1o-receipt">
              <div>
                <dt>{t('polaris_one_preorder.dialog.ok_reference')}</dt>
                <dd className="p1o-ref">{done.reference}</dd>
              </div>
              {done.receivedAt && (
                <div>
                  <dt>{t('polaris_one_preorder.dialog.ok_received')}</dt>
                  <dd>
                    {formatDate(done.receivedAt, language, {
                      dateStyle: 'long',
                      timeStyle: 'short',
                    })}
                  </dd>
                </div>
              )}
            </dl>
          )}
          {doneTier && (
            <div className="p1o-summary">
              <h4 className="p1o-step-title">{t('polaris_one_preorder.dialog.ok_summary')}</h4>
              <p>
                {t('polaris_one_preorder.dialog.ok_line', {
                  quantity: done.quantity,
                  tier: tierLabel(doneTier),
                })}
              </p>
              {sums(doneTier, done.quantity)}
              <p className="p1o-hint">{t('polaris_one_preorder.dialog.sum_note')}</p>
            </div>
          )}
          <p>{t(mailKey(done), { email: done.email })}</p>
          <p className="p1o-note">{t('polaris_one_preorder.dialog.ok_note')}</p>
          <div className="p1o-actions">
            <button type="button" className="sc025-button p1o-submit" onClick={onClose}>
              {t('polaris_one_preorder.dialog.ok_close')}
            </button>
          </div>
        </div>
      ) : (
        <form
          ref={formRef}
          className="p1o-form"
          noValidate
          aria-busy={isSubmitting || undefined}
          onSubmit={handleSubmit}
        >
          <div className="p1o-lead">
            <p>{t('polaris_one_preorder.dialog.b2b')}</p>
            <p>{t('polaris_one_preorder.dialog.required_note')}</p>
          </div>

          {alert && (
            <Alert ref={alertRef} variant="error" role="alert" tabIndex={-1} className="p1o-alert">
              {t(alert)}
            </Alert>
          )}

          <fieldset
            className="p1o-step"
            role="radiogroup"
            aria-labelledby={`${id}-tier-title`}
            aria-describedby={tierDescription}
            aria-invalid={errors.tier ? true : undefined}
          >
            <legend id={`${id}-tier-title`} className="p1o-step-title">
              {t('polaris_one_preorder.dialog.step_tier')}
              <span aria-hidden="true"> *</span>
            </legend>
            <p id={`${id}-tier-hint`} className="p1o-hint">
              {t('polaris_one_preorder.dialog.tier_hint')}
            </p>
            <div className="p1o-tiers">
              {PREORDER_TIERS.map((entry) => (
                <label key={entry.id} className={entry.id === tier ? 'p1o-tier is-on' : 'p1o-tier'}>
                  <input
                    type="radio"
                    name="tier"
                    value={entry.id}
                    required
                    checked={entry.id === tier}
                    onChange={() => chooseTier(entry.id)}
                  />
                  <span className="p1o-tier-text">{tierLabel(entry)}</span>
                  {entry.mark && (
                    <span className={`p1o-mark is-${entry.mark}`}>{markLabel(entry)}</span>
                  )}
                </label>
              ))}
            </div>
            {errors.tier && (
              <p id={`${id}-tier-error`} className="t-error">
                {errorText('tier')}
              </p>
            )}
          </fieldset>

          <fieldset className="p1o-step">
            <legend className="p1o-step-title">
              {t('polaris_one_preorder.dialog.step_quantity')}
            </legend>
            <div className="p1o-field">
              <label htmlFor={`${id}-quantity`} className="t-label">
                {t('polaris_one_preorder.dialog.quantity')}
                <span aria-hidden="true"> *</span>
              </label>
              <div className="p1o-stepper">
                <button
                  type="button"
                  aria-label={t('polaris_one_preorder.dialog.quantity_less')}
                  aria-controls={`${id}-quantity`}
                  onClick={() => step(-1)}
                >
                  <span aria-hidden="true">−</span>
                </button>
                <input
                  id={`${id}-quantity`}
                  name="quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={PREORDER_MAX_QUANTITY}
                  step={1}
                  required
                  value={quantity}
                  onChange={(event) => changeQuantity(event.target.value)}
                  onBlur={() => {
                    if (!countValid) changeQuantity(String(clamp(count)))
                  }}
                  aria-invalid={errors.quantity ? true : undefined}
                  aria-describedby={describedBy('quantity', `${id}-quantity`)}
                />
                <button
                  type="button"
                  aria-label={t('polaris_one_preorder.dialog.quantity_more')}
                  aria-controls={`${id}-quantity`}
                  onClick={() => step(1)}
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              {errors.quantity && (
                <p id={`${id}-quantity-error`} className="t-error">
                  {errorText('quantity')}
                </p>
              )}
            </div>
            <div className="p1o-live" aria-live="polite" aria-atomic="true">
              {selected ? (
                sums(selected, countValid ? count : null)
              ) : (
                <p className="p1o-hint">{t('polaris_one_preorder.dialog.sum_pick')}</p>
              )}
              <p className="p1o-hint">{t('polaris_one_preorder.dialog.sum_note')}</p>
            </div>
          </fieldset>

          <fieldset className="p1o-step">
            <legend className="p1o-step-title">
              {t('polaris_one_preorder.dialog.step_contact')}
            </legend>
            <div className="p1o-grid">
              {contactField('organization', 3, { autoComplete: 'organization', maxLength: 200 })}
              {contactField('name', 3, { autoComplete: 'name', maxLength: 160 })}
              {contactField('email', 3, {
                type: 'email',
                inputMode: 'email',
                autoComplete: 'email',
                spellCheck: false,
                maxLength: 254,
              })}
              {contactField('phone', 3, {
                type: 'tel',
                inputMode: 'tel',
                autoComplete: 'tel',
                maxLength: 64,
              })}
              {contactField('street', 6, { autoComplete: 'street-address', maxLength: 200 })}
              {contactField('postcode', 2, {
                autoComplete: 'postal-code',
                inputMode: 'text',
                maxLength: 32,
              })}
              {contactField('city', 2, { autoComplete: 'address-level2', maxLength: 120 })}
              {contactField('country', 2, { autoComplete: 'country-name', maxLength: 120 })}
              <Field
                id={`${id}-message`}
                label={t('polaris_one_preorder.dialog.message')}
                error={errorText('message')}
                span={6}
              >
                <Textarea
                  id={`${id}-message`}
                  name="message"
                  rows={3}
                  maxLength={PREORDER_MESSAGE_MAX}
                  value={contact.message}
                  onChange={update('message')}
                  error={Boolean(errors.message)}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset className="p1o-step">
            <legend className="p1o-step-title">
              {t('polaris_one_preorder.dialog.step_confirm')}
            </legend>
            <div className="p1o-check">
              <input
                id={`${id}-consent`}
                name="processingConsent"
                type="checkbox"
                required
                checked={consentAt !== null}
                onChange={(event) => {
                  setConsentAt(event.target.checked ? new Date().toISOString() : null)
                  clearError('processingConsent')
                }}
                aria-invalid={errors.processingConsent ? true : undefined}
                aria-describedby={describedBy('processingConsent', `${id}-consent`)}
              />
              <label htmlFor={`${id}-consent`}>
                <Trans
                  t={t}
                  i18nKey="polaris_one_preorder.dialog.consent"
                  components={{
                    privacy: (
                      <Link
                        to="/privacy#vorbestellung-polaris-one"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p1o-link"
                      />
                    ),
                  }}
                />
                <span aria-hidden="true"> *</span>
              </label>
            </div>
            {errors.processingConsent && (
              <p id={`${id}-consent-error`} className="t-error">
                {errorText('processingConsent')}
              </p>
            )}
            <div className="p1o-check">
              <input
                id={`${id}-binding`}
                name="bindingConfirmation"
                type="checkbox"
                required
                disabled={!selected}
                checked={bindingAt !== null}
                onChange={(event) => {
                  setBindingAt(event.target.checked ? new Date().toISOString() : null)
                  clearError('bindingConfirmation')
                }}
                aria-invalid={errors.bindingConfirmation ? true : undefined}
                aria-describedby={describedBy('bindingConfirmation', `${id}-binding`)}
              />
              <label htmlFor={`${id}-binding`}>
                {selected ? (
                  <Trans
                    t={t}
                    i18nKey="polaris_one_preorder.dialog.binding"
                    values={{ quantity: countValid ? count : '–', tier: tierLabel(selected) }}
                    components={{
                      terms: (
                        <Link
                          to="/terms"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p1o-link"
                        />
                      ),
                    }}
                  />
                ) : (
                  t('polaris_one_preorder.dialog.binding_pick')
                )}
                <span aria-hidden="true"> *</span>
              </label>
            </div>
            {errors.bindingConfirmation && (
              <p id={`${id}-binding-error`} className="t-error">
                {errorText('bindingConfirmation')}
              </p>
            )}
            <p className="p1o-note">{t('polaris_one_preorder.dialog.contract_note')}</p>
          </fieldset>

          <div className="p1o-hp" aria-hidden="true">
            <label htmlFor={`${id}-hp`}>{t('polaris_one_preorder.dialog.honeypot')}</label>
            <input
              id={`${id}-hp`}
              name="_hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={hp}
              onChange={(event) => setHp(event.target.value)}
            />
          </div>

          <div className="p1o-actions">
            <button
              type="submit"
              className="sc025-button p1o-submit"
              aria-disabled={isSubmitting || undefined}
            >
              {isSubmitting
                ? t('polaris_one_preorder.dialog.sending')
                : t('polaris_one_preorder.dialog.submit')}
            </button>
          </div>
        </form>
      )}
    </Dialog>,
    document.body,
  )
}

export default PolarisOnePreorderDialog
