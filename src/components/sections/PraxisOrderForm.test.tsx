import { fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import PraxisOrderForm from './PraxisOrderForm'
import { quotePraxisOrder, type PraxisOrderPricing } from './praxisOrderPricing'

// 07.12.2026: Das Bestellformular der Spray-Seite zeigt zur gewaehlten Menge
// den Staffelpreis. Staffel = Konditionen-Tabelle und Zahnarzt-Mailing.
const tiers = [
  { minQuantity: 12, unitPrice: 12.9 },
  { minQuantity: 24, unitPrice: 11.9 },
  { minQuantity: 36, unitPrice: 10.9 },
]

const pricing: PraxisOrderPricing = {
  tiers,
  onRequestFrom: 100,
  locale: 'de',
  texts: {
    unitPriceLabel: 'Preis je Flasche (netto)',
    totalLabel: 'Gesamt (netto)',
    taxNote: 'zzgl. MwSt. und Versand',
    savings: (amount) => `Sie sparen ${amount}`,
    onRequest: (price) => `Großbestellung: ab ${price} je Flasche`,
  },
}

const texts = new Proxy({}, { get: (_t, key) => String(key) }) as never

const options = [
  { value: '12', label: '12 Sprays' },
  { value: '24', label: '24 Sprays' },
  { value: '36', label: '36 Sprays' },
  { value: '48', label: '48 Sprays' },
  { value: '100', label: '100+ Sprays' },
]

const norm = (s: string | null | undefined) => (s ?? '').replace(/\s/g, ' ')

describe('quotePraxisOrder', () => {
  it.each([
    [12, 12.9, 154.8, 0],
    [24, 11.9, 285.6, 24],
    [36, 10.9, 392.4, 72],
    [48, 10.9, 523.2, 96],
  ])('%i Flaschen: %f je Flasche, %f gesamt, %f gespart', (qty, unit, total, savings) => {
    expect(quotePraxisOrder(qty, { tiers })).toEqual({
      kind: 'price',
      unitPrice: unit,
      total,
      savings,
    })
  })

  it('Großbestellung ab 100 bekommt ein Angebot statt eines Gesamtpreises', () => {
    expect(quotePraxisOrder(100, { tiers, onRequestFrom: 100 })).toEqual({
      kind: 'onRequest',
      unitPrice: 10.9,
    })
  })

  it('unter der kleinsten Staffel gibt es keinen Preis', () => {
    expect(quotePraxisOrder(5, { tiers })).toEqual({ kind: 'none' })
  })
})

describe('PraxisOrderForm Preisanzeige', () => {
  it('zeigt den Preis zur Auswahl und aktualisiert ihn beim Wechsel', () => {
    render(
      <PraxisOrderForm
        texts={texts}
        quantityOptions={options}
        defaultQuantity="12"
        product="vitamin-d3-k2-spray"
        messageNoneLabel="-"
        pricing={pricing}
      />,
    )
    const summary = () => norm(document.getElementById('quantity-price')?.textContent)
    expect(screen.getByLabelText(/quantityLabel/)).toHaveAttribute(
      'aria-describedby',
      'quantity-price',
    )
    expect(summary()).toContain('12,90 €')
    expect(summary()).toContain('154,80 €')
    expect(summary()).not.toContain('Sie sparen')

    fireEvent.change(screen.getByLabelText(/quantityLabel/), { target: { value: '36' } })
    expect(summary()).toContain('10,90 €')
    expect(summary()).toContain('392,40 €')
    expect(summary()).toContain('Sie sparen 72,00 €')

    fireEvent.change(screen.getByLabelText(/quantityLabel/), { target: { value: '100' } })
    expect(summary()).toContain('Großbestellung: ab 10,90 € je Flasche')
    expect(summary()).not.toContain('Gesamt')
  })

  it('ohne Staffel bleibt das Formular ohne Preisfeld (Implantologie-Seite)', () => {
    render(
      <PraxisOrderForm
        texts={texts}
        quantityOptions={options}
        defaultQuantity="12"
        product="vitamin-d3-k2-spray"
        messageNoneLabel="-"
      />,
    )
    expect(document.getElementById('quantity-price')).toBeNull()
  })
})

describe('Preistexte x10', () => {
  const locales = ['de', 'en', 'pl', 'fr', 'it', 'es', 'pt', 'da', 'nl', 'cs'] as const
  it.each(locales)('%s hat alle Preistexte mit Platzhaltern', (lng) => {
    const order = JSON.parse(readFileSync(`public/locales/${lng}/vitd3spray.json`, 'utf8'))
      .order as Record<string, string>
    for (const key of ['price_unit_label', 'price_total_label', 'price_tax_note']) {
      expect(order[key], key).toBeTruthy()
    }
    expect(order.price_savings).toContain('{{amount}}')
    expect(order.price_on_request).toContain('{{price}}')
  })

  // 07.12.2026 Owner: 1.000 IE (25 µg) D3 + 15 µg K2 pro Sprühstoß (Datenblatt), nicht 2.000 IE.
  it.each(locales)('%s nennt 1.000 IE (25 µg) pro Sprühstoß, nirgends 2.000 IE', (lng) => {
    const raw = readFileSync(`public/locales/${lng}/vitd3spray.json`, 'utf8')
    const d = JSON.parse(raw) as {
      product: { composition_value: string }
      stats: Array<{ value: string }>
    }
    expect(d.product.composition_value).toMatch(/(^|\D)25 ?µg/)
    expect(d.product.composition_value).toMatch(/(^|\D)15 ?µg/)
    expect(d.stats[0].value).toMatch(/^1[.,\u00a0\u202f ]?000 /)
    expect(raw).not.toMatch(/(^|[^\d.,])2[.,\u00a0\u202f ]?000 ?(IE|IU|UI)/)
    expect(raw).not.toMatch(/(^|\D)50 ?µg/)
  })
})
