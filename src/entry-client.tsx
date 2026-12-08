/**
 * Client Entry Point
 *
 * Dieser Entry Point wird im Browser ausgeführt und hydratisiert
 * das vom Server vorgerenderte HTML.
 *
 * WICHTIG:
 * - Wartet auf i18n.init() bevor hydrateRoot() aufgerufen wird
 * - BrowserRouter bekommt basename=/${lang} für Sprach-Prefixe
 * - Sprache wird aus URL extrahiert (Source of Truth)
 */

import { StrictMode, Suspense } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'

import { extractLanguageFromPathname } from './i18n'

// Side-effect imports
// Self-hosted Inter (variable, SIL OFL) — kein Google-Fonts-CDN (DSGVO).
// Einzige Webfont-Einbindung der App; font-display: swap ist im Paket gesetzt.
import '@fontsource-variable/inter'
import './index.css'

// i18n init — exportiert ein Promise das resolvet wenn Translations geladen sind
import { i18nReady, loadRemainingNamespaces } from './i18n.client'

// App - Client-Version mit lazy loading für Code-Splitting
import App from './App'

// Fehlergrenze der Client-Laufzeit (AP01 PT01.3, aus redesign/preview@5673b61).
// BEWUSST NUR HIER und nicht in App.tsx: entry-server.tsx bleibt ohne Grenze,
// damit ein Renderfehler beim SSR weiterhin als echter HTTP 500 aus server.ts
// herauskommt statt als HTTP 200 mit Fehlerseite. Die 404-Semantik ist davon
// unberührt — sie läuft über SEOHead notFound und NOT_FOUND_MARKER.
import { RootErrorBoundary } from './routing'
import { startNewsletterVisit } from './lib/newsletterVisit'

// SC-028: Sobald die Skripte laufen, rechnet der Browser auch, was sub.css für das erste Bild
// unter dem Falz auslässt (`content-visibility`). Das passiert hier und nicht erst nach der
// Hydration: Modul-Skripte laufen vor `load`, Prüfungen und Textabfragen nach dem Laden sehen
// also immer die ganze Seite (ausgelassener Inhalt hat keine Geometrie und fehlt in `innerText`).
document.documentElement.setAttribute('data-sub-ready', '')

// Mailing-Statistik (2026-12-08): Besuche aus dem Praxis-Newsletter messen — nur mit Einwilligung in
// „Analyse“, ohne Cookies. Muss vor der Hydration laufen, weil es das persoenliche Kennzeichen `pdx`
// aus der Adresszeile entfernt, bevor der Router die URL liest.
startNewsletterVisit()

// =============================================================================
// LANGUAGE FROM URL
// =============================================================================

// Sprache aus URL-Prefix extrahieren: /en/about → 'en'
const lang = extractLanguageFromPathname(window.location.pathname)

// =============================================================================
// HYDRATION (nach i18n init)
// =============================================================================

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found. Make sure there is a <div id="root"> in your HTML.')
}

// Warten bis Translations geladen sind BEVOR hydratisiert wird.
// Ohne dieses await würde useTranslation() bei Suspense eine
// Fallback-Komponente rendern wo der Server echten Content hat → Mismatch.
i18nReady.then(() => {
  hydrateRoot(
    rootElement,
    <StrictMode>
      <HelmetProvider>
        <BrowserRouter basename={`/${lang}`}>
          <RootErrorBoundary>
            <Suspense fallback={<div className="min-h-screen bg-paper" />}>
              <App />
            </Suspense>
          </RootErrorBoundary>
        </BrowserRouter>
      </HelmetProvider>
    </StrictMode>,
  )

  // AP25 PT25.2 (PERF-B01): restliche Namespaces erst nach dem Laden der Seite
  // und im Leerlauf holen — sie werden erst bei clientseitiger Navigation gebraucht.
  const scheduleRemaining = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(loadRemainingNamespaces, { timeout: 5000 })
    } else {
      setTimeout(loadRemainingNamespaces, 2000)
    }
  }
  if (document.readyState === 'complete') scheduleRemaining()
  else window.addEventListener('load', scheduleRemaining, { once: true })
})
