import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sendPolarisOnePreorder, type PolarisOnePreorderResult } from '../api/polarisOnePreorder'
import { BINDING_TEXT_VERSION, PRICE_LIST_VERSION } from '../components/home/polarisOneOrder'
import {
  usePolarisOnePreorder,
  validatePreorder,
  type PreorderOutcome,
  type PreorderSubmission,
} from './usePolarisOnePreorder'

vi.mock('../api/polarisOnePreorder', () => ({ sendPolarisOnePreorder: vi.fn() }))

/** SC-037 (Owner 2026-12-07): Statusmaschine der Vorbestellung Polaris One. */
const valid: PreorderSubmission = {
  tier: 3,
  quantity: 2,
  organization: ' Praxis Dr. Probe ',
  name: 'Dr. Ada Probe',
  email: 'ada@praxis.example',
  phone: '',
  street: 'Musterweg 1',
  postcode: '20457',
  city: 'Hamburg',
  country: 'Deutschland',
  message: '',
  consentAcceptedAt: '2026-12-07T15:00:00.000Z',
  bindingAcceptedAt: '2026-12-07T15:00:05.000Z',
  locale: 'de',
  section: 'prices',
  _hp: '',
}

const keyOf = (call: number) => vi.mocked(sendPolarisOnePreorder).mock.calls[call][1]

const run = async (hook: { current: ReturnType<typeof usePolarisOnePreorder> }, s = valid) => {
  let outcome: PreorderOutcome = { ok: false, retryable: false, errors: {} }
  await act(async () => {
    outcome = await hook.current.submit(s)
  })
  return outcome
}

beforeEach(() => vi.mocked(sendPolarisOnePreorder).mockReset())

describe('usePolarisOnePreorder (SC-037)', () => {
  it('sends tier, quantity, versions and both confirmations – never an amount', async () => {
    vi.mocked(sendPolarisOnePreorder).mockResolvedValue({
      ok: true,
      ignored: false,
      reference: 'PO1-0123456789',
      state: 'RETRY_PENDING',
      deliveryPending: true,
      receivedAt: '2026-12-07T15:00:06.000Z',
      confirmationMail: 'PENDING',
    })
    const { result } = renderHook(() => usePolarisOnePreorder())

    expect((await run(result)).ok).toBe(true)
    expect(result.current.status).toBe('success')
    expect(result.current.receipt).toEqual({
      reference: 'PO1-0123456789',
      receivedAt: '2026-12-07T15:00:06.000Z',
      confirmationMail: 'PENDING',
      tier: 3,
      quantity: 2,
      email: 'ada@praxis.example',
    })
    const [payload, key] = vi.mocked(sendPolarisOnePreorder).mock.calls[0]
    expect(payload).toEqual({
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
      section: 'prices',
      priceListVersion: PRICE_LIST_VERSION,
      bindingTextVersion: BINDING_TEXT_VERSION,
      bindingConfirmation: true,
      bindingAcceptedAt: '2026-12-07T15:00:05.000Z',
      processingConsent: true,
      consentAcceptedAt: '2026-12-07T15:00:00.000Z',
      _hp: '',
    })
    expect(typeof key).toBe('string')
    expect(key.length).toBeGreaterThan(0)
  })

  it('keeps the idempotency key across retryable errors – no second pre-order', async () => {
    vi.mocked(sendPolarisOnePreorder)
      .mockResolvedValueOnce({
        ok: false,
        status: 0,
        retryable: true,
        code: 'NETWORK_ERROR',
        fields: [],
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        retryable: true,
        code: 'RATE_LIMITED',
        fields: [],
      })
      .mockResolvedValueOnce({ ok: true, ignored: false, reference: 'PO1-00000000aa' })
    const { result } = renderHook(() => usePolarisOnePreorder())

    expect(await run(result)).toMatchObject({ ok: false, retryable: true })
    expect(result.current.status).toBe('retryable-error')
    expect(result.current.code).toBe('NETWORK_ERROR')
    await run(result)
    expect(result.current.code).toBe('RATE_LIMITED')
    await run(result)
    expect(result.current.status).toBe('success')
    expect(keyOf(1)).toBe(keyOf(0))
    expect(keyOf(2)).toBe(keyOf(0))
  })

  it('uses a new key only after a final rejection and maps server fields', async () => {
    vi.mocked(sendPolarisOnePreorder)
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        retryable: false,
        code: 'VALIDATION_FAILED',
        fields: ['email', 'consentAcceptedAt', 'priceListVersion'],
      })
      .mockResolvedValueOnce({ ok: true, ignored: false, reference: 'PO1-00000000bb' })
    const { result } = renderHook(() => usePolarisOnePreorder())

    const rejected = await run(result)
    expect(rejected.errors).toEqual({ email: 'email', processingConsent: 'consent' })
    expect(result.current.status).toBe('validation-error')
    await run(result)
    expect(keyOf(1)).not.toBe(keyOf(0))
  })

  it('treats a conflict and the closed sale as terminal and rotates the key', async () => {
    vi.mocked(sendPolarisOnePreorder)
      .mockResolvedValueOnce({
        ok: false,
        status: 409,
        retryable: false,
        code: 'IDEMPOTENCY_CONFLICT',
        fields: [],
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 410,
        retryable: false,
        code: 'PREORDER_CLOSED',
        fields: [],
      })
    const { result } = renderHook(() => usePolarisOnePreorder())

    await run(result)
    expect(result.current.status).toBe('terminal-error')
    expect(result.current.code).toBe('IDEMPOTENCY_CONFLICT')
    await run(result)
    expect(result.current.status).toBe('terminal-error')
    expect(result.current.code).toBe('PREORDER_CLOSED')
    expect(keyOf(1)).not.toBe(keyOf(0))
  })

  it('does not send when the client check fails', async () => {
    const { result } = renderHook(() => usePolarisOnePreorder())
    const outcome = await run(result, {
      ...valid,
      tier: null,
      quantity: 21,
      email: 'keine-adresse',
      bindingAcceptedAt: null,
    })
    expect(sendPolarisOnePreorder).not.toHaveBeenCalled()
    expect(result.current.status).toBe('validation-error')
    expect(outcome.errors).toEqual({
      tier: 'tier',
      quantity: 'quantity',
      email: 'email',
      bindingConfirmation: 'binding',
    })
  })

  it('blocks a second submit while one is in flight', async () => {
    let finish: () => void = () => undefined
    const pending = new Promise<PolarisOnePreorderResult>((resolve) => {
      finish = () => resolve({ ok: true, ignored: false, reference: 'PO1-00000000cc' })
    })
    vi.mocked(sendPolarisOnePreorder).mockReturnValueOnce(pending)
    const { result } = renderHook(() => usePolarisOnePreorder())

    await act(async () => {
      const first = result.current.submit(valid)
      const second = await result.current.submit(valid)
      expect(second.busy).toBe(true)
      finish()
      await first
    })
    expect(sendPolarisOnePreorder).toHaveBeenCalledTimes(1)
    expect(result.current.status).toBe('success')
  })
})

describe('validatePreorder', () => {
  it('requires every field except phone and message', () => {
    expect(validatePreorder(valid)).toEqual({})
    expect(
      validatePreorder({
        ...valid,
        organization: 'P',
        name: ' ',
        email: '',
        street: '',
        postcode: '',
        city: '',
        country: '',
        consentAcceptedAt: null,
      }),
    ).toEqual({
      organization: 'required',
      name: 'required',
      email: 'required',
      street: 'required',
      postcode: 'required',
      city: 'required',
      country: 'required',
      processingConsent: 'consent',
    })
  })

  it('accepts 1 to 20 devices only', () => {
    expect(validatePreorder({ ...valid, quantity: 1 }).quantity).toBeUndefined()
    expect(validatePreorder({ ...valid, quantity: 20 }).quantity).toBeUndefined()
    expect(validatePreorder({ ...valid, quantity: 0 }).quantity).toBe('quantity')
    expect(validatePreorder({ ...valid, quantity: 1.5 }).quantity).toBe('quantity')
    expect(validatePreorder({ ...valid, quantity: Number.NaN }).quantity).toBe('quantity')
  })
})
