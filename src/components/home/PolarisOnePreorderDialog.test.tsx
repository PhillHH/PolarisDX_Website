import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sendPolarisOnePreorder, type PolarisOnePreorderResult } from '../../api/polarisOnePreorder'
import PolarisOnePreorderDialog from './PolarisOnePreorderDialog'
import { BINDING_TEXT_VERSION, PRICE_LIST_VERSION } from './polarisOneOrder'

vi.mock('../../api/polarisOnePreorder', () => ({ sendPolarisOnePreorder: vi.fn() }))

/**
 * SC-037 (Owner 2026-12-07): Vorbestell-Popup. react-i18next ist global gemockt – `t` liefert den
 * Schlüssel, `Trans` rendert nichts; Felder werden deshalb über ihren `name` gefunden.
 */
const REQUIRED_TEXT = ['organization', 'name', 'email', 'street', 'postcode', 'city', 'country']

/** Das letzte per `aria-describedby` verknüpfte Element – dort steht die Fehlermeldung. */
const errorOf = (element: Element) =>
  document.getElementById(element.getAttribute('aria-describedby')?.split(' ').at(-1) ?? '')

const renderDialog = () => {
  const onClose = vi.fn()
  render(
    <MemoryRouter>
      <PolarisOnePreorderDialog section="hero" onClose={onClose} />
    </MemoryRouter>,
  )
  const dialog = screen.getByRole('dialog')
  const field = (name: string) => dialog.querySelector<HTMLInputElement>(`[name="${name}"]`)!
  const submit = () =>
    fireEvent.click(within(dialog).getByRole('button', { name: /dialog\.(submit|sending)$/ }))
  return { onClose, dialog, field, submit }
}

const fillValid = ({ dialog, field }: ReturnType<typeof renderDialog>) => {
  fireEvent.click(within(dialog).getAllByRole('radio')[3])
  fireEvent.change(field('quantity'), { target: { value: '2' } })
  fireEvent.change(field('organization'), { target: { value: 'Praxis Dr. Probe' } })
  fireEvent.change(field('name'), { target: { value: 'Dr. Ada Probe' } })
  fireEvent.change(field('email'), { target: { value: 'ada@praxis.example' } })
  fireEvent.change(field('street'), { target: { value: 'Musterweg 1' } })
  fireEvent.change(field('postcode'), { target: { value: '20457' } })
  fireEvent.change(field('city'), { target: { value: 'Hamburg' } })
  fireEvent.change(field('country'), { target: { value: 'Deutschland' } })
  fireEvent.click(field('processingConsent'))
  fireEvent.click(field('bindingConfirmation'))
}

beforeEach(() => vi.mocked(sendPolarisOnePreorder).mockReset())

describe('SC-037 PolarisOnePreorderDialog', () => {
  it('is a labelled dialog with seven tiers, no preselection and both marks', () => {
    const { dialog, field } = renderDialog()
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAccessibleName('polaris_one_preorder.dialog.title')
    const radios = within(dialog).getAllByRole('radio')
    expect(radios).toHaveLength(7)
    radios.forEach((radio) => expect(radio).not.toBeChecked())
    expect(within(dialog).getByText('polaris_one_preorder.prices.mark_list')).toBeInTheDocument()
    expect(within(dialog).getByText('polaris_one_preorder.prices.mark_prepay')).toBeInTheDocument()
    expect(field('processingConsent')).not.toBeChecked()
    expect(field('bindingConfirmation')).not.toBeChecked()
    // Ohne Stufe gibt es nichts verbindlich zu bestätigen.
    expect(field('bindingConfirmation')).toBeDisabled()
    expect(field('quantity')).toHaveValue(1)
    expect(field('email')).toHaveAttribute('autocomplete', 'email')
    expect(field('email')).toHaveAttribute('inputmode', 'email')
    expect(field('postcode')).toHaveAttribute('autocomplete', 'postal-code')
    expect(field('_hp').closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('marks every required field, describes the errors and focuses the first one', async () => {
    const { dialog, field, submit } = renderDialog()
    submit()

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'polaris_one_preorder.dialog.err_summary',
    )
    expect(sendPolarisOnePreorder).not.toHaveBeenCalled()
    const group = within(dialog).getByRole('radiogroup')
    expect(group).toHaveAttribute('aria-invalid', 'true')
    expect(errorOf(group)).toHaveTextContent('polaris_one_preorder.dialog.err_tier')
    for (const name of REQUIRED_TEXT) {
      expect(field(name), name).toHaveAttribute('aria-invalid', 'true')
      expect(errorOf(field(name)), name).toHaveTextContent(
        'polaris_one_preorder.dialog.err_required',
      )
    }
    expect(field('phone')).toHaveAttribute('aria-invalid', 'false')
    expect(field('processingConsent')).toHaveAttribute('aria-invalid', 'true')
    expect(errorOf(field('processingConsent'))).toHaveTextContent(
      'polaris_one_preorder.dialog.err_consent',
    )
    expect(field('bindingConfirmation')).toHaveAttribute('aria-invalid', 'true')
    expect(errorOf(field('bindingConfirmation'))).toHaveTextContent(
      'polaris_one_preorder.dialog.err_binding',
    )
    await waitFor(() => expect(within(dialog).getAllByRole('radio')[0]).toHaveFocus())
  })

  it('moves the focus to the first remaining error and clears fixed fields', async () => {
    const { dialog, field, submit } = renderDialog()
    fireEvent.click(within(dialog).getAllByRole('radio')[1])
    submit()
    await waitFor(() => expect(field('organization')).toHaveFocus())
    expect(within(dialog).getByRole('radiogroup')).not.toHaveAttribute('aria-invalid')

    fireEvent.change(field('organization'), { target: { value: 'Praxis Dr. Probe' } })
    expect(field('organization')).toHaveAttribute('aria-invalid', 'false')
  })

  it('takes the binding confirmation back when tier or quantity change', () => {
    const { dialog, field } = renderDialog()
    fireEvent.click(within(dialog).getAllByRole('radio')[2])
    fireEvent.click(field('bindingConfirmation'))
    expect(field('bindingConfirmation')).toBeChecked()

    fireEvent.click(within(dialog).getByRole('button', { name: /quantity_more$/ }))
    expect(field('quantity')).toHaveValue(2)
    expect(field('bindingConfirmation')).not.toBeChecked()

    fireEvent.click(field('bindingConfirmation'))
    fireEvent.click(within(dialog).getAllByRole('radio')[5])
    expect(field('bindingConfirmation')).not.toBeChecked()
  })

  it('shows the reference, the server time and the summary after a successful pre-order', async () => {
    vi.mocked(sendPolarisOnePreorder).mockResolvedValue({
      ok: true,
      ignored: false,
      reference: 'PO1-0123456789',
      state: 'DELIVERED',
      deliveryPending: false,
      providerConfigured: true,
      receivedAt: '2026-12-07T15:00:00.000Z',
      confirmationMail: 'SENT',
    })
    const view = renderDialog()
    fillValid(view)
    view.submit()

    const status = await within(view.dialog).findByRole('status')
    expect(status).toHaveTextContent('PO1-0123456789')
    expect(status).toHaveTextContent('polaris_one_preorder.dialog.ok_received')
    expect(status).toHaveTextContent('polaris_one_preorder.dialog.ok_line')
    expect(status).toHaveTextContent('polaris_one_preorder.dialog.ok_mail_sent')
    expect(status).toHaveTextContent('polaris_one_preorder.dialog.ok_note')
    await waitFor(() =>
      expect(
        within(view.dialog).getByRole('heading', { name: 'polaris_one_preorder.dialog.ok_title' }),
      ).toHaveFocus(),
    )

    expect(sendPolarisOnePreorder).toHaveBeenCalledTimes(1)
    const [payload, key] = vi.mocked(sendPolarisOnePreorder).mock.calls[0]
    expect(payload).toMatchObject({
      tier: 3,
      quantity: 2,
      organization: 'Praxis Dr. Probe',
      name: 'Dr. Ada Probe',
      email: 'ada@praxis.example',
      phone: '',
      street: 'Musterweg 1',
      postcode: '20457',
      city: 'Hamburg',
      country: 'Deutschland',
      message: '',
      locale: 'de',
      section: 'hero',
      priceListVersion: PRICE_LIST_VERSION,
      bindingTextVersion: BINDING_TEXT_VERSION,
      bindingConfirmation: true,
      processingConsent: true,
      _hp: '',
    })
    expect(Number.isNaN(Date.parse(payload.bindingAcceptedAt))).toBe(false)
    expect(Number.isNaN(Date.parse(payload.consentAcceptedAt))).toBe(false)
    expect(typeof key).toBe('string')
    expect(key.length).toBeGreaterThan(0)

    fireEvent.click(
      within(view.dialog).getByRole('button', { name: 'polaris_one_preorder.dialog.ok_close' }),
    )
    expect(view.onClose).toHaveBeenCalledTimes(1)
  })

  it('locks closing and Escape while sending', async () => {
    let finish: (value: PolarisOnePreorderResult) => void = () => undefined
    const pending = new Promise<PolarisOnePreorderResult>((resolve) => {
      finish = resolve
    })
    vi.mocked(sendPolarisOnePreorder).mockReturnValueOnce(pending)
    const view = renderDialog()
    fillValid(view)
    view.submit()

    const sending = await within(view.dialog).findByRole('button', {
      name: 'polaris_one_preorder.dialog.sending',
    })
    expect(sending).toHaveAttribute('aria-disabled', 'true')
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(
      within(view.dialog).getByRole('button', { name: 'polaris_one_preorder.dialog.close' }),
    )
    expect(view.onClose).not.toHaveBeenCalled()

    await act(async () => {
      finish({ ok: false, status: 503, retryable: true, code: 'JOURNEY_UNAVAILABLE', fields: [] })
    })
    expect(await within(view.dialog).findByRole('alert')).toHaveTextContent(
      'polaris_one_preorder.dialog.err_retry',
    )
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(view.onClose).toHaveBeenCalledTimes(1)
  })

  it('shows server field errors at the field and the closed sale in the alert', async () => {
    vi.mocked(sendPolarisOnePreorder)
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        retryable: false,
        code: 'VALIDATION_FAILED',
        fields: ['email'],
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 410,
        retryable: false,
        code: 'PREORDER_CLOSED',
        fields: [],
      })
    const view = renderDialog()
    fillValid(view)
    view.submit()

    await waitFor(() => expect(view.field('email')).toHaveFocus())
    expect(view.field('email')).toHaveAttribute('aria-invalid', 'true')
    expect(errorOf(view.field('email'))).toHaveTextContent('polaris_one_preorder.dialog.err_email')

    fireEvent.change(view.field('email'), { target: { value: 'ada.probe@praxis.example' } })
    view.submit()
    const alert = await within(view.dialog).findByRole('alert')
    await waitFor(() => expect(alert).toHaveTextContent('polaris_one_preorder.dialog.err_closed'))
    await waitFor(() => expect(within(view.dialog).getByRole('alert')).toHaveFocus())
  })

  it('names the rate limit separately', async () => {
    vi.mocked(sendPolarisOnePreorder).mockResolvedValue({
      ok: false,
      status: 429,
      retryable: true,
      code: 'RATE_LIMITED',
      fields: [],
    })
    const view = renderDialog()
    fillValid(view)
    view.submit()
    expect(await within(view.dialog).findByRole('alert')).toHaveTextContent(
      'polaris_one_preorder.dialog.err_rate',
    )
  })
})
