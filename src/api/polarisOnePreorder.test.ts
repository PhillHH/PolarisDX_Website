// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  POLARIS_ONE_PREORDER_ENDPOINT,
  sendPolarisOnePreorder,
  type PolarisOnePreorderPayload,
} from './polarisOnePreorder'

/**
 * SC-037 (Owner 2026-12-07): Client der Journey `polaris_one_preorder`. Die Antworten sind in der
 * Form von `server/lead-foundation/api-contract.js` aufgebaut; 429 (Rate-Limit), 403
 * (Herkunftsprüfung) und 413 (Parsergrenze) kommen ohne Envelope.
 */

const payload: PolarisOnePreorderPayload = {
  tier: 0,
  quantity: 1,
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
  priceListVersion: 'polaris-one-presale-2026-12',
  bindingTextVersion: 'polaris-one-preorder-binding-2026-12',
  bindingConfirmation: true,
  bindingAcceptedAt: '2026-12-07T15:00:00.000Z',
  processingConsent: true,
  consentAcceptedAt: '2026-12-07T15:00:00.000Z',
  _hp: '',
}

const respond = (status: number, body: unknown) => {
  const fetchMock = vi.fn<typeof fetch>(
    async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('sendPolarisOnePreorder', () => {
  it('posts JSON with the idempotency key and reads the 202 envelope', async () => {
    const fetchMock = respond(202, {
      success: true,
      requestId: 'req_1',
      journey: 'polaris_one_preorder',
      state: 'DELIVERED',
      leadId: 'lead-1',
      reference: 'PO1-0123456789',
      deliveryPending: false,
      providerConfigured: true,
      data: { receivedAt: '2026-12-07T15:00:01.000Z', confirmationMail: 'SENT' },
    })

    expect(await sendPolarisOnePreorder(payload, 'key-1')).toEqual({
      ok: true,
      ignored: false,
      reference: 'PO1-0123456789',
      state: 'DELIVERED',
      deliveryPending: false,
      providerConfigured: true,
      receivedAt: '2026-12-07T15:00:01.000Z',
      confirmationMail: 'SENT',
    })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(POLARIS_ONE_PREORDER_ENDPOINT)
    expect(POLARIS_ONE_PREORDER_ENDPOINT).toBe('/api/polaris-one-preorder')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toEqual({
      'Content-Type': 'application/json',
      'Idempotency-Key': 'key-1',
    })
    expect(JSON.parse(String(init?.body))).toEqual(payload)
  })

  it('accepts the honeypot 200 and drops unknown mail states', async () => {
    respond(200, { success: true, journey: 'polaris_one_preorder', state: 'IGNORED' })
    expect(await sendPolarisOnePreorder(payload, 'key-2')).toMatchObject({
      ok: true,
      ignored: true,
      reference: undefined,
    })

    respond(202, {
      success: true,
      state: 'FAILED_TERMINAL',
      reference: 'PO1-00000000aa',
      data: { receivedAt: 42, confirmationMail: 'MAYBE' },
    })
    expect(await sendPolarisOnePreorder(payload, 'key-3')).toMatchObject({
      ok: true,
      receivedAt: undefined,
      confirmationMail: undefined,
    })

    respond(202, { success: true, data: { receivedAt: 'gestern', confirmationMail: 'NOT_SENT' } })
    expect(await sendPolarisOnePreorder(payload, 'key-3b')).toMatchObject({
      ok: true,
      receivedAt: undefined,
      confirmationMail: 'NOT_SENT',
    })
  })

  it('maps fieldErrors and retryable from the error envelope', async () => {
    respond(400, {
      success: false,
      requestId: 'req_2',
      journey: 'polaris_one_preorder',
      state: 'REJECTED',
      code: 'VALIDATION_FAILED',
      retryable: false,
      messageKey: 'lead.error.validation_failed',
      fieldErrors: [
        { field: 'email', code: 'VALIDATION_FAILED', messageKey: 'x' },
        { field: 'tier', code: 'VALIDATION_FAILED', messageKey: 'x' },
      ],
    })
    expect(await sendPolarisOnePreorder(payload, 'key-4')).toEqual({
      ok: false,
      status: 400,
      retryable: false,
      code: 'VALIDATION_FAILED',
      fields: ['email', 'tier'],
    })

    respond(409, { success: false, code: 'IDEMPOTENCY_CONFLICT', retryable: false })
    expect(await sendPolarisOnePreorder(payload, 'key-5')).toMatchObject({
      ok: false,
      retryable: false,
      code: 'IDEMPOTENCY_CONFLICT',
    })
  })

  it('never retries after the pre-order deadline, whatever the status', async () => {
    respond(410, { success: false, code: 'PREORDER_CLOSED' })
    expect(await sendPolarisOnePreorder(payload, 'key-6')).toMatchObject({
      ok: false,
      status: 410,
      retryable: false,
      code: 'PREORDER_CLOSED',
    })
    respond(409, { success: false, code: 'PREORDER_CLOSED', retryable: true })
    expect(await sendPolarisOnePreorder(payload, 'key-7')).toMatchObject({
      ok: false,
      retryable: false,
    })
  })

  it('treats 429 from the rate limiter as retryable without a body flag', async () => {
    respond(429, { success: false, code: 'RATE_LIMITED' })
    expect(await sendPolarisOnePreorder(payload, 'key-8')).toEqual({
      ok: false,
      status: 429,
      retryable: true,
      code: 'RATE_LIMITED',
      fields: [],
    })
    respond(429, 'Too many requests')
    expect(await sendPolarisOnePreorder(payload, 'key-9')).toMatchObject({
      retryable: true,
      code: 'RATE_LIMITED',
    })
  })

  it('treats 403 (cross-site) and 413 (too large) as final', async () => {
    respond(403, { accepted: false, code: 'CROSS_SITE_REQUEST' })
    expect(await sendPolarisOnePreorder(payload, 'key-10')).toMatchObject({
      ok: false,
      status: 403,
      retryable: false,
      code: 'CROSS_SITE_REQUEST',
    })
    respond(413, { accepted: false, code: 'PAYLOAD_TOO_LARGE' })
    expect(await sendPolarisOnePreorder(payload, 'key-11')).toMatchObject({
      ok: false,
      status: 413,
      retryable: false,
      code: 'PAYLOAD_TOO_LARGE',
    })
    respond(413, '<html>413</html>')
    expect(await sendPolarisOnePreorder(payload, 'key-12')).toMatchObject({
      retryable: false,
      code: 'PAYLOAD_TOO_LARGE',
    })
  })

  it('retries after 5xx without JSON and after a network error', async () => {
    respond(502, '<html>502</html>')
    expect(await sendPolarisOnePreorder(payload, 'key-13')).toMatchObject({
      ok: false,
      status: 502,
      retryable: true,
      code: 'JOURNEY_UNAVAILABLE',
    })
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    expect(await sendPolarisOnePreorder(payload, 'key-14')).toEqual({
      ok: false,
      status: 0,
      retryable: true,
      code: 'NETWORK_ERROR',
      fields: [],
    })
  })
})
