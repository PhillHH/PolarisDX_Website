/**
 * Newsletter-Besuchsmessung (2026-12-08, Mailing-Statistik).
 *
 * Wer ueber einen Link aus dem PolarisDX-Praxis-Newsletter kommt (`utm_source=newsletter`,
 * optional mit persoenlichem Kennzeichen `pdx`), dessen Besuch wird gemessen: aktive Verweildauer,
 * besuchte Seiten, Scrolltiefe. Ziel ist der eigene Dienst unter `/mailing-statistik/v` (gleiche
 * Origin, kein Drittanbieter), der die Zahlen im passwortgeschuetzten Mailing-Dashboard zeigt.
 *
 * Regeln:
 *  - **Nur mit Einwilligung in „Analyse“.** Ohne Einwilligung verlaesst nichts den Browser. Wird
 *    die Einwilligung waehrend des Besuchs erteilt, beginnt die Messung ab diesem Moment
 *    (`CONSENT_CHANGED_EVENT`); ein Widerruf beendet sie sofort.
 *  - **Kein Speicher auf dem Geraet.** Kein Cookie, kein local-/sessionStorage. Das Kennzeichen lebt
 *    nur im Arbeitsspeicher dieser Seite und wird vor der Hydration aus der Adresszeile entfernt
 *    (es soll nicht in Lesezeichen, geteilten Links oder Referrern landen).
 *  - Unabhaengig von `lib/tracking.ts`: kein dataLayer, kein gtag, kein Google.
 */
import { CONSENT_CHANGED_EVENT, readConsentDecision, type ConsentDecision } from './consentState'

export const NEWSLETTER_ENDPOINT = '/mailing-statistik/v'
const TOKEN_RE = /^[A-Za-z0-9]{8,16}$/
const PING_MS = 15_000
const IDLE_MS = 60_000
const MAX_DAUER_MS = 2 * 60 * 60 * 1000
const MAX_SEITEN = 30

export interface NewsletterParameter {
  newsletter: boolean
  token: string | null
  inhalt: string | null
  kampagne: string | null
}

const kurz = (v: string | null, max = 80) => (v ? v.slice(0, max) : null)

export function readNewsletterParams(url: URL): NewsletterParameter {
  const roh = url.searchParams.get('pdx')
  const token = roh && TOKEN_RE.test(roh) ? roh : null
  const quelle = url.searchParams.get('utm_source')
  return {
    newsletter: quelle === 'newsletter' || token !== null,
    token,
    inhalt: kurz(url.searchParams.get('utm_content')),
    kampagne: kurz(url.searchParams.get('utm_campaign')),
  }
}

/** Adresse ohne `pdx` (oder null, wenn es nichts zu entfernen gibt). */
export function withoutToken(url: URL): string | null {
  if (!url.searchParams.has('pdx')) return null
  const sauber = new URL(url.href)
  sauber.searchParams.delete('pdx')
  return sauber.pathname + sauber.search + sauber.hash
}

function zufallsId(win: Window): string {
  const c = win.crypto
  if (c && typeof c.randomUUID === 'function') return c.randomUUID()
  const bytes = new Uint8Array(16)
  c.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Startet die Messung fuer diesen Seitenaufruf. Muss vor der Hydration laufen (entfernt `pdx`).
 * Liefert eine Stopp-Funktion; ohne Newsletter-Parameter passiert nichts.
 */
export function startNewsletterVisit(win: Window = window): () => void {
  const url = new URL(win.location.href)
  const param = readNewsletterParams(url)
  const sauber = withoutToken(url)
  if (sauber !== null) {
    try {
      win.history.replaceState(win.history.state, '', sauber)
    } catch {
      /* Adresszeile bleibt, Messung laeuft trotzdem */
    }
  }
  if (!param.newsletter) return () => {}

  const doc = win.document
  const sid = zufallsId(win)
  const beginn = Date.now()
  let aktiv = false
  let beendet = false
  let aktivMs = 0
  let letzteInteraktion = Date.now()
  let tiefe = 0
  let geaendert = false
  const seiten: Record<string, number> = {}
  let pfad = win.location.pathname
  let takt: ReturnType<typeof setInterval> | undefined
  let ping: ReturnType<typeof setInterval> | undefined

  const senden = (art: 'start' | 'ping' | 'ende') => {
    const body = JSON.stringify({
      v: 1,
      art,
      sid,
      token: param.token,
      inhalt: param.inhalt,
      kampagne: param.kampagne,
      pfad,
      aktivMs,
      seiten,
      tiefe: Math.round(tiefe * 100),
    })
    try {
      const blob = new Blob([body], { type: 'text/plain' })
      if (
        typeof win.navigator.sendBeacon === 'function' &&
        win.navigator.sendBeacon(NEWSLETTER_ENDPOINT, blob)
      )
        return
      void win
        .fetch(NEWSLETTER_ENDPOINT, {
          method: 'POST',
          body,
          keepalive: true,
          headers: { 'Content-Type': 'text/plain' },
        })
        .catch(() => {})
    } catch {
      /* Messung darf die Seite nie stoeren */
    }
  }

  const merkeTiefe = () => {
    const hoehe = doc.documentElement.scrollHeight || 1
    tiefe = Math.max(tiefe, Math.min(1, (win.scrollY + win.innerHeight) / hoehe))
  }
  const interaktion = () => {
    letzteInteraktion = Date.now()
  }
  const sichtbarkeit = () => {
    if (doc.visibilityState === 'hidden' && aktiv) senden('ping')
  }
  const verlassen = () => {
    if (aktiv) senden('ende')
  }
  const EREIGNISSE = [
    'pointerdown',
    'pointermove',
    'keydown',
    'scroll',
    'touchstart',
    'wheel',
  ] as const

  const stopp = () => {
    if (beendet) return
    beendet = true
    if (takt) clearInterval(takt)
    if (ping) clearInterval(ping)
    for (const e of EREIGNISSE) win.removeEventListener(e, interaktion)
    win.removeEventListener('scroll', merkeTiefe)
    doc.removeEventListener('visibilitychange', sichtbarkeit)
    win.removeEventListener('pagehide', verlassen)
    win.removeEventListener(CONSENT_CHANGED_EVENT, aufEinwilligung)
  }

  const starten = () => {
    if (aktiv || beendet) return
    aktiv = true
    letzteInteraktion = Date.now()
    merkeTiefe()
    for (const e of EREIGNISSE) win.addEventListener(e, interaktion, { passive: true })
    win.addEventListener('scroll', merkeTiefe, { passive: true })
    doc.addEventListener('visibilitychange', sichtbarkeit)
    win.addEventListener('pagehide', verlassen)
    // Sekundentakt: aktive Zeit = Tab sichtbar und Interaktion in der letzten Minute.
    takt = setInterval(() => {
      const jetzt = Date.now()
      if (win.location.pathname !== pfad) {
        pfad = win.location.pathname
        geaendert = true
        merkeTiefe()
      }
      if (doc.visibilityState === 'visible' && jetzt - letzteInteraktion <= IDLE_MS) {
        aktivMs += 1000
        if (pfad in seiten || Object.keys(seiten).length < MAX_SEITEN)
          seiten[pfad] = (seiten[pfad] || 0) + 1000
        geaendert = true
      }
      if (jetzt - beginn > MAX_DAUER_MS) {
        senden('ende')
        stopp()
      }
    }, 1000)
    ping = setInterval(() => {
      if (geaendert) {
        geaendert = false
        senden('ping')
      }
    }, PING_MS)
    senden('start')
  }

  function aufEinwilligung(ev: Event) {
    const entscheidung = (ev as CustomEvent<ConsentDecision | null>).detail
    if (entscheidung?.analytics) starten()
    else if (aktiv) stopp() // Widerruf: sofort aufhoeren, nichts mehr senden
  }

  win.addEventListener(CONSENT_CHANGED_EVENT, aufEinwilligung)
  if (readConsentDecision()?.analytics) starten()
  return stopp
}
