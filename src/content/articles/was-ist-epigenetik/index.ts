import {
  SUPPORTED_LANGUAGES,
  extractLanguageFromPathname,
  type SupportedLanguage,
} from '../../../i18n'

/**
 * SC-035: Texte des Artikels „Was ist Epigenetik?" (Fassung 3 „Lernerlebnis", Owner 2026-12-02).
 * Je Sprache eine Datei mit allen Teilen der Seite; die deutsche ist die Quelle. Jede Sprache hat
 * dieselbe Form (Schlüssel, Listenlängen, Kennungen, Quellen- und Wortmarken) — geprüft in
 * `components/explainer/explainer.test.tsx`. Jede Komponente kennt die Form ihres Teils selbst
 * (Typen in `components/explainer/s3/typen.ts` und in der jeweiligen Datei).
 *
 * Marken im Text: `[[w:kennung|Wort]]` (unterstrichenes Wort mit Erklärung aus `woerter`),
 * `[[q:kennung1,kennung2]]` (nummerierte Quellen aus `quellen.json`), `{{name}}` (Platzhalter).
 */
export const EXPLAINER_PARTS = [
  'canvas',
  'seite',
  'haken',
  'ui',
  'woerter',
  'quellen',
  'faden3',
  'methyl3',
  'histone3',
  'rna3',
  'labor',
  'laborTeil2',
  'regal',
  'rauchstopp',
  'gesundheit',
  'ursache3',
  'bauplan',
  'alter',
  'verlauf3',
  'fragen',
  'steckbrief',
] as const
export type ExplainerPart = (typeof EXPLAINER_PARTS)[number]
export type ExplainerContent = Record<ExplainerPart, unknown>
export type ExplainerContentByLocale = Partial<Record<SupportedLanguage, ExplainerContent>>
type ExplainerLoader = () => Promise<{ default: unknown }>

/**
 * Lädt die Texte mit einem Loader je Sprache — wie bei den Musterbefunden (AP25 PT25.2, PERF-B03):
 * Der Server lädt alle zehn Fassungen (er rendert jede Sprache aus demselben Modul), der Browser
 * nur die Sprache aus der URL. Ein Sprachwechsel ist immer ein voller Seitenaufruf.
 */
export const loadExplainerContent = async (
  loaders: Record<SupportedLanguage, ExplainerLoader>,
): Promise<ExplainerContentByLocale> => {
  const locales: readonly SupportedLanguage[] =
    typeof window === 'undefined'
      ? SUPPORTED_LANGUAGES
      : [extractLanguageFromPathname(window.location.pathname)]
  const entries = await Promise.all(
    locales.map(
      async (locale) => [locale, (await loaders[locale]()).default as ExplainerContent] as const,
    ),
  )
  return Object.fromEntries(entries)
}

/** Setzt `{{name}}`-Platzhalter ein. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/{{(\w+)}}/g, (match, key: string) => (key in values ? String(values[key]) : match))

/**
 * Lesezeit des Hauptwegs in Minuten: sichtbare Wörter ohne Vertiefungen, Karten, Wörter- und
 * Quellenliste, gemessen im Test-Browser (deutsche Fassung, 2026-12-02: 4 675 Wörter bei 200
 * Wörtern je Minute). Gilt für alle Sprachen; die Übersetzungen sind gleich lang aufgebaut.
 */
export const EXPLAINER_READ_MINUTES = 24
