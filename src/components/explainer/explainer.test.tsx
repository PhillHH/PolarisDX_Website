import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import {
  EXPLAINER_PARTS,
  fill,
  loadExplainerContent,
  type ExplainerContent,
} from '../../content/articles/was-ist-epigenetik'
import quellen from '../../content/articles/was-ist-epigenetik/quellen.json'
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../../i18n'
import { BelegProvider, type BelegUi, type QuellenTexte, type Wort } from './belege'
import type { FrameUi } from './frame'
import { jeInhalt, setzeInhalt, teil } from './inhalt'
import { EXPONATE } from './s3/exponate'

/** Alle Sprachfassungen, so wie sie im Ordner liegen: Dateiname = Sprache (ohne quellen.json). */
const explainerContent = Object.fromEntries(
  Object.entries(
    import.meta.glob<ExplainerContent>('../../content/articles/was-ist-epigenetik/*.json', {
      eager: true,
      import: 'default',
    }),
  )
    .map(([path, document]) => [path.slice(path.lastIndexOf('/') + 1, -'.json'.length), document])
    .filter(([name]) => name !== 'quellen'),
) as Record<SupportedLanguage, ExplainerContent>
const de = explainerContent.de

/** Werte dieser Schlüssel sind Kennungen fürs Programm und in jeder Sprache gleich. */
const IDENTIFIER_KEYS = new Set([
  'id',
  'anker',
  'bild',
  'bildzeichen',
  'faktor',
  'faktoren',
  'funktionBild',
  'href',
  'level',
  'stufe',
  'schildQuellen',
  'sources',
  'regal',
  'ziel',
  'woerterArten',
  'bereich',
  'anzeige',
  'dir',
  'low',
  'high',
])

/** Form eines Dokuments: Schlüssel, Reihenfolge und Listenlängen, ohne die Texte selbst. */
const shape = (value: unknown): string =>
  Array.isArray(value)
    ? `[${value.map(shape).join(',')}]`
    : value && typeof value === 'object'
      ? `{${Object.entries(value)
          .map(([key, inner]) => `${key}:${shape(inner)}`)
          .join(',')}}`
      : typeof value
/** Alle Texte mit Pfad und dem Schlüssel, unter dem sie stehen. */
const texts = (value: unknown, path = '', key = ''): Array<[string, string, string]> =>
  typeof value === 'string'
    ? [[path, value, key]]
    : Array.isArray(value)
      ? value.flatMap((inner, index) => texts(inner, `${path}[${index}]`, key))
      : value && typeof value === 'object'
        ? Object.entries(value).flatMap(([childKey, inner]) =>
            texts(inner, `${path}.${childKey}`, childKey),
          )
        : []
const placeholders = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort().join()
const sourceMarks = (text: string) => [...text.matchAll(/\[\[q:([^\]]+)\]\]/g)].map((m) => m[1])
const wordMarks = (text: string) => [...text.matchAll(/\[\[w:([^|\]]+)\|/g)].map((m) => m[1])
const isIdentifier = (path: string, key: string) =>
  // `aria.bild` ist ein vorgelesener Text (Beschreibung eines Bildes), keine Kennung.
  (IDENTIFIER_KEYS.has(key) && !path.endsWith('aria.bild')) ||
  /kapitel\[\d+\]\.faden\[\d+\]$/.test(path) ||
  /extra\.stufen\[\d+\]$/.test(path)

describe('SC-035 explainer content x10', () => {
  it('has all ten locales with every part of the page', () => {
    expect(Object.keys(explainerContent).sort()).toEqual([...SUPPORTED_LANGUAGES].sort())
    for (const locale of SUPPORTED_LANGUAGES) {
      expect(Object.keys(explainerContent[locale]).sort(), locale).toEqual(
        [...EXPLAINER_PARTS].sort(),
      )
    }
  })

  it('keeps structure, identifiers, placeholders and marks identical in all locales', () => {
    const source = new Map(texts(de).map(([path, text]) => [path, text]))
    for (const locale of SUPPORTED_LANGUAGES) {
      const document = explainerContent[locale]
      expect(shape(document), `${locale}: structure`).toBe(shape(de))
      for (const [path, text, key] of texts(document)) {
        const german = source.get(path) ?? ''
        if (isIdentifier(path, key)) {
          expect(text, `${locale}${path}: identifier`).toBe(german)
          continue
        }
        if (german.trim()) expect(text.trim(), `${locale}${path}: empty`).not.toBe('')
        expect(placeholders(text), `${locale}${path}: placeholders`).toBe(placeholders(german))
        expect(sourceMarks(text), `${locale}${path}: source marks`).toEqual(sourceMarks(german))
        expect(wordMarks(text), `${locale}${path}: word marks`).toEqual(wordMarks(german))
      }
    }
  })

  it('resolves every source and word mark', () => {
    const ids = new Set((quellen as Array<{ id: string }>).map((quelle) => quelle.id))
    const woerter = de.woerter as Record<string, Wort>
    for (const [path, text] of texts(de)) {
      for (const mark of sourceMarks(text))
        for (const id of mark.split(','))
          expect(ids.has(id.trim()), `${path}: unknown source ${id}`).toBe(true)
      for (const id of wordMarks(text))
        expect(woerter[id], `${path}: unknown word ${id}`).toBeTruthy()
    }
    for (const locale of SUPPORTED_LANGUAGES)
      expect(Object.keys(explainerContent[locale].quellen as QuellenTexte).sort(), locale).toEqual(
        [...ids].sort(),
      )
  })

  it('is translated: no locale repeats the German running text', () => {
    const german = (de.seite as { kurz: string; leitgedanke: string }).kurz
    const source = new Map(texts(de).map(([path, text]) => [path, text]))
    for (const locale of SUPPORTED_LANGUAGES.filter((code) => code !== 'de')) {
      const seite = explainerContent[locale].seite as { kurz: string; leitgedanke: string }
      expect(seite.kurz, locale).not.toBe(german)
      const same = texts(explainerContent[locale]).filter(
        ([path, text, key]) =>
          !isIdentifier(path, key) && text.split(/\s+/).length >= 6 && text === source.get(path),
      )
      expect(
        same.map(([path]) => path).slice(0, 5),
        `${locale}: unchanged German sentences`,
      ).toEqual([])
    }
  })

  it('has no open placeholders or editorial notes left', () => {
    for (const locale of SUPPORTED_LANGUAGES)
      for (const [path, text] of texts(explainerContent[locale]))
        expect(text, `${locale}${path}`).not.toMatch(
          /\[(Vorname|Name|Datum|Qualifikation)|noch zu bestätigen|TODO|XXX/,
        )
  })

  it('loads only the language of the URL in the browser', async () => {
    window.history.pushState({}, '', '/fr/articles/was-ist-epigenetik')
    const loaders = Object.fromEntries(
      SUPPORTED_LANGUAGES.map((locale) => [
        locale,
        vi.fn(async () => ({ default: explainerContent[locale] })),
      ]),
    ) as unknown as Record<SupportedLanguage, () => Promise<{ default: unknown }>>
    const loaded = await loadExplainerContent(loaders)
    expect(Object.keys(loaded)).toEqual(['fr'])
    expect(loaders.fr).toHaveBeenCalledTimes(1)
    expect(loaders.de).not.toHaveBeenCalled()
    expect(fill('{{n}} von {{total}}', { n: 2, total: 4 })).toBe('2 von 4')
  })
})

describe('SC-035 explainer texts per language', () => {
  it('reads the texts of the language that is set, and derives values per language', () => {
    const t = teil<{ h1: string }>('seite')
    const laenge = jeInhalt(() => t.h1.length)
    setzeInhalt(explainerContent.en)
    expect(t.h1).toBe((explainerContent.en.seite as { h1: string }).h1)
    expect(laenge()).toBe((explainerContent.en.seite as { h1: string }).h1.length)
    setzeInhalt(de)
    expect(t.h1).toBe((de.seite as { h1: string }).h1)
    expect(Object.keys(t)).toEqual(Object.keys(de.seite as object))
  })
})

describe('SC-035 exhibits render in every language', () => {
  beforeAll(() => {
    // jsdom kennt weder Zeichenfläche noch Beobachter; die Exponate zeichnen dann nicht.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    }
    vi.stubGlobal('IntersectionObserver', Observer)
    vi.stubGlobal('ResizeObserver', Observer)
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
      })),
    )
  })

  for (const locale of ['de', 'en', 'cs'] as const) {
    it(`renders all exhibits of chapters 2–8 (${locale})`, () => {
      const content = explainerContent[locale]
      setzeInhalt(content)
      const exponate = Object.values(EXPONATE).flat()
      for (const Exponat of exponate) {
        const { container, unmount } = render(
          <MemoryRouter>
            <BelegProvider
              ui={content.ui as BelegUi}
              texte={content.quellen as QuellenTexte}
              woerter={content.woerter as Record<string, Wort>}
            >
              <Exponat ui={content.ui as FrameUi} />
            </BelegProvider>
          </MemoryRouter>,
        )
        expect(container.textContent?.trim().length, Exponat.name).toBeGreaterThan(40)
        expect(container.textContent, Exponat.name).not.toMatch(/\[\[|\]\]|{{/)
        unmount()
      }
    })
  }
})
