import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { CONSENT_CHANGED_EVENT, CONSENT_STORAGE_KEY, CONSENT_VERSION } from './consentState'
import {
  NEWSLETTER_ENDPOINT,
  readNewsletterParams,
  startNewsletterVisit,
  withoutToken,
} from './newsletterVisit'

// 2026-12-08 Mailing-Statistik: Besuche aus dem Praxis-Newsletter, nur mit Einwilligung in „Analyse“.

const beacons: Array<{ url: string; body: Record<string, unknown> }> = []
let stop: () => void = () => {}

function einwilligung(analytics: boolean) {
  const d = {
    version: CONSENT_VERSION,
    decidedAt: '2026-12-08T12:00:00Z',
    analytics,
    marketing: false,
  }
  window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(d))
  return d
}

function geheZu(pfadUndQuery: string) {
  window.history.replaceState(null, '', pfadUndQuery)
}

beforeEach(() => {
  vi.useFakeTimers()
  beacons.length = 0
  window.localStorage.clear()
  Object.defineProperty(window.navigator, 'sendBeacon', {
    configurable: true,
    value: (url: string, data: Blob) => {
      void data.text().then((t) => beacons.push({ url, body: JSON.parse(t) }))
      return true
    },
  })
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' })
})

afterEach(() => {
  stop()
  vi.useRealTimers()
  geheZu('/')
})

const flush = async () => {
  await vi.advanceTimersByTimeAsync(0)
  await Promise.resolve()
}

describe('readNewsletterParams / withoutToken', () => {
  it('erkennt Newsletter-Links und gueltige Kennzeichen', () => {
    const p = readNewsletterParams(
      new URL(
        'https://polarisdx.net/de/vitamin-d3-spray?utm_source=newsletter&utm_content=hero-cta&pdx=Ab12Cd34Ef56',
      ),
    )
    expect(p).toEqual({
      newsletter: true,
      token: 'Ab12Cd34Ef56',
      inhalt: 'hero-cta',
      kampagne: null,
    })
  })
  it('verwirft ungueltige Kennzeichen und ignoriert normale Besuche', () => {
    expect(readNewsletterParams(new URL('https://polarisdx.net/de?pdx=<script>')).token).toBeNull()
    expect(readNewsletterParams(new URL('https://polarisdx.net/de')).newsletter).toBe(false)
  })
  it('entfernt nur pdx und behaelt Rest und Anker', () => {
    expect(
      withoutToken(
        new URL(
          'https://polarisdx.net/de/x?utm_source=newsletter&pdx=Ab12Cd34Ef56#bestellformular',
        ),
      ),
    ).toBe('/de/x?utm_source=newsletter#bestellformular')
    expect(withoutToken(new URL('https://polarisdx.net/de/x?utm_source=newsletter'))).toBeNull()
  })
})

describe('startNewsletterVisit', () => {
  it('sendet bei normalen Besuchen nichts', async () => {
    einwilligung(true)
    geheZu('/de/vitamin-d3-spray')
    stop = startNewsletterVisit()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(beacons).toEqual([])
  })

  it('entfernt das Kennzeichen sofort aus der Adresszeile, auch ohne Einwilligung', () => {
    geheZu('/de/vitamin-d3-spray?utm_source=newsletter&pdx=Ab12Cd34Ef56#bestellformular')
    stop = startNewsletterVisit()
    expect(window.location.search).toBe('?utm_source=newsletter')
    expect(window.location.hash).toBe('#bestellformular')
  })

  it('sendet ohne Einwilligung nichts', async () => {
    geheZu('/de/vitamin-d3-spray?utm_source=newsletter&pdx=Ab12Cd34Ef56')
    stop = startNewsletterVisit()
    await vi.advanceTimersByTimeAsync(30_000)
    await flush()
    expect(beacons).toEqual([])
  })

  it('beginnt erst mit der Einwilligung und misst aktive Zeit', async () => {
    geheZu('/de/vitamin-d3-spray?utm_source=newsletter&utm_content=hero-cta&pdx=Ab12Cd34Ef56')
    stop = startNewsletterVisit()
    await vi.advanceTimersByTimeAsync(5_000)
    expect(beacons).toEqual([])
    const d = einwilligung(true)
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: d }))
    await flush()
    expect(beacons[0].url).toBe(NEWSLETTER_ENDPOINT)
    expect(beacons[0].body).toMatchObject({
      art: 'start',
      token: 'Ab12Cd34Ef56',
      inhalt: 'hero-cta',
      pfad: '/de/vitamin-d3-spray',
    })
    await vi.advanceTimersByTimeAsync(15_000)
    await flush()
    const ping = beacons.find((b) => b.body.art === 'ping')
    expect(ping?.body.aktivMs).toBe(15_000)
    expect(ping?.body.seiten).toEqual({ '/de/vitamin-d3-spray': 15_000 })
  })

  it('zaehlt ohne Interaktion nach einer Minute keine aktive Zeit mehr', async () => {
    einwilligung(true)
    geheZu('/de?utm_source=newsletter')
    stop = startNewsletterVisit()
    await vi.advanceTimersByTimeAsync(180_000)
    await flush()
    const letzte = beacons.filter((b) => b.body.art === 'ping').pop()
    expect(letzte?.body.aktivMs).toBe(60_000)
  })

  it('hoert beim Widerruf sofort auf', async () => {
    einwilligung(true)
    geheZu('/de?utm_source=newsletter')
    stop = startNewsletterVisit()
    await flush()
    const vorher = beacons.length
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: null }))
    await vi.advanceTimersByTimeAsync(60_000)
    await flush()
    expect(beacons.length).toBe(vorher)
  })
})

describe('Datenschutzerklaerung x10', () => {
  it.each(['de', 'en', 'cs', 'da', 'es', 'fr', 'it', 'nl', 'pl', 'pt'])(
    '%s beschreibt die Newsletter-Messung',
    (lng) => {
      const s6 = JSON.parse(readFileSync(`public/locales/${lng}/legal.json`, 'utf8')).privacy
        .section6
      expect(s6.newsletter_title).toBeTruthy()
      expect(s6.newsletter_content).toMatch(/TDDDG/)
    },
  )
})
