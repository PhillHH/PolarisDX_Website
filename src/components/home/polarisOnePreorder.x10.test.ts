// @vitest-environment node
/**
 * SC-037 (Owner 2026-12-07) — Vorverkaufspreise und Vorbestellung Polaris One, x10.
 *
 * Beweist:
 *  - Die Stufen rechnen: Anzahlung + bei Lieferung = Endpreis, Minimum 790, Liste 1490.
 *  - Alle neuen Schlüssel (home `polaris_one.*`, products `polaris_one_preorder.*`) stehen in allen
 *    zehn Sprachen und sind nicht leer; Platzhalter und Trans-Tags sind überall dieselben.
 *    Dieser Teil wird erst grün, wenn die neun Übersetzungen da sind – so gewollt.
 *  - Die Ziffern der Bühnentexte (feste Übersetzungen im SSR) passen zum Datenmodul.
 *  - In keiner home.json stehen noch 495, „Early Bird" oder mailto.
 */
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { SUPPORTED_LANGUAGES } from '../../i18n'
import {
  BINDING_TEXT_VERSION,
  CHAPTER_STARTS,
  LIST_PRICE,
  PREORDER_MAX_QUANTITY,
  PREORDER_TIERS,
  PRICE_LIST_VERSION,
} from './polarisOneOrder'

type Json = null | boolean | number | string | Json[] | { [key: string]: Json }
type Leaves = Record<string, string>

const LOCALES = SUPPORTED_LANGUAGES as readonly string[]

const read = (locale: string, namespace: string) =>
  readFileSync(`public/locales/${locale}/${namespace}.json`, 'utf8')

const flatten = (value: Json | undefined, prefix = '', out: Leaves = {}): Leaves => {
  if (typeof value === 'string') out[prefix] = value
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix ? `${prefix}.${key}` : key, out)
    }
  }
  return out
}

const subtree = (locale: string, namespace: string, key: string): Json | undefined =>
  (JSON.parse(read(locale, namespace)) as Record<string, Json>)[key]

const home = Object.fromEntries(
  LOCALES.map((locale) => [locale, flatten(subtree(locale, 'home', 'polaris_one'))]),
)
const products = Object.fromEntries(
  LOCALES.map((locale) => [locale, flatten(subtree(locale, 'products', 'polaris_one_preorder'))]),
)

/** Texte im SSR und im Overlay (home `polaris_one.*`), die SC-037 neu setzt oder behält. */
const HOME_KEYS = [
  'eyebrow',
  'preorder',
  'dev_note',
  'price.badge',
  'price.delivery',
  'price.from',
  'price.amount',
  'price.list',
  'price.vat',
  'price.toggle',
  'price.short',
  'end.eyebrow',
  'end.title',
  'end.note',
  'end.again',
  'bridge.note',
  'bridge.today',
] as const
const REMOVED_HOME_KEYS = [
  'price.label',
  'price.deposit',
  'price.deposit_note',
  'end.deposit_note',
  'mail.subject',
  'mail.body',
]
/** Schema der Nachlade-Texte: die deutsche Quelle. */
const PRODUCT_KEYS = Object.keys(products.de)

const placeholders = (value: string) =>
  [...value.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)].map((match) => match[1]).sort()
const tags = (value: string) => [...value.matchAll(/<\/?[a-z]+>/g)].map((match) => match[0])
const digits = (value: string) => value.replace(/\D/g, '')

describe('SC-037 pre-order price tiers', () => {
  it('adds up: deposit + on delivery = final price for every tier', () => {
    expect(PREORDER_TIERS).toHaveLength(7)
    PREORDER_TIERS.forEach((tier, index) => {
      expect(tier.id).toBe(index)
      expect(tier.deposit + tier.onDelivery, `Stufe ${tier.id}`).toBe(tier.total)
    })
  })

  it('runs from the list price 1490 down to 790 with full prepayment', () => {
    const totals = PREORDER_TIERS.map((tier) => tier.total)
    expect(Math.min(...totals)).toBe(790)
    expect(Math.max(...totals)).toBe(1490)
    expect(LIST_PRICE).toBe(1490)
    totals.slice(1).forEach((total, index) => expect(total).toBeLessThan(totals[index]))
    const [list, ...rest] = PREORDER_TIERS
    expect(list).toMatchObject({ deposit: 0, onDelivery: LIST_PRICE, total: LIST_PRICE })
    expect(list.mark).toBe('list')
    const prepay = rest.at(-1)
    expect(prepay).toMatchObject({ deposit: 790, onDelivery: 0, total: 790, mark: 'prepay' })
    expect(rest.slice(0, -1).every((tier) => tier.mark === undefined)).toBe(true)
  })

  it('keeps the versions the server compares and 1 to 20 devices', () => {
    expect(PREORDER_MAX_QUANTITY).toBe(20)
    expect(PRICE_LIST_VERSION).toBe('polaris-one-presale-2026-12')
    expect(BINDING_TEXT_VERSION).toBe('polaris-one-preorder-binding-2026-12')
    expect(CHAPTER_STARTS).toEqual([0, 4, 14, 19.5, 25])
  })
})

describe('SC-037 pre-order texts x10', () => {
  it('has the German source for every text the stage and the lazy parts use', () => {
    for (const key of HOME_KEYS) expect(home.de[key], `de/home polaris_one.${key}`).toBeTruthy()
    expect(PRODUCT_KEYS.length).toBeGreaterThan(70)
    expect(PRODUCT_KEYS).toContain('dialog.binding')
    expect(PRODUCT_KEYS).toContain('prices.caption')
  })

  it('provides every new key in all ten languages, not empty', () => {
    for (const locale of LOCALES) {
      for (const key of HOME_KEYS) {
        expect(home[locale][key]?.trim(), `${locale}/home polaris_one.${key}`).toBeTruthy()
      }
      for (const key of PRODUCT_KEYS) {
        expect(
          products[locale][key]?.trim(),
          `${locale}/products polaris_one_preorder.${key}`,
        ).toBeTruthy()
      }
    }
  })

  it('keeps placeholders and Trans tags identical in all languages', () => {
    for (const locale of LOCALES) {
      for (const key of PRODUCT_KEYS) {
        const source = products.de[key]
        const value = products[locale][key] ?? ''
        expect(placeholders(value), `${locale}: ${key}`).toEqual(placeholders(source))
        expect(tags(value), `${locale}: ${key}`).toEqual(tags(source))
      }
    }
    expect(tags(products.de['dialog.consent'])).toEqual(['<privacy>', '</privacy>'])
    expect(tags(products.de['dialog.binding'])).toEqual(['<terms>', '</terms>'])
  })

  it('drops the removed keys everywhere', () => {
    for (const locale of LOCALES) {
      for (const key of REMOVED_HOME_KEYS) {
        expect(home[locale][key], `${locale}/home polaris_one.${key}`).toBeUndefined()
      }
    }
  })

  it('matches the figures on the stage with the price list', () => {
    const lowest = String(Math.min(...PREORDER_TIERS.map((tier) => tier.total)))
    for (const locale of LOCALES) {
      const copy = home[locale]
      expect(digits(copy['price.amount'] ?? ''), `${locale}: price.amount`).toBe(lowest)
      expect(digits(copy['end.title'] ?? ''), `${locale}: end.title`).toBe(lowest)
      expect(digits(copy['price.list'] ?? ''), `${locale}: price.list`).toContain(
        String(LIST_PRICE),
      )
      expect(digits(copy['end.note'] ?? ''), `${locale}: end.note`).toContain(String(LIST_PRICE))
      expect(digits(copy['price.short'] ?? ''), `${locale}: price.short`).toContain(lowest)
    }
  })

  it('leaves no 495, Early Bird or mailto in any home.json', () => {
    for (const locale of LOCALES) {
      const raw = read(locale, 'home')
      expect(raw, `${locale}/home.json`).not.toContain('495')
      expect(raw, `${locale}/home.json`).not.toMatch(/early bird/i)
      expect(raw, `${locale}/home.json`).not.toContain('mailto')
    }
  })
})
