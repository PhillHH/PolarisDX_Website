/**
 * Staffelpreise fuer die Preisanzeige unter der Mengenauswahl (07.12.2026).
 * Preise netto in EUR; die Seite reicht Staffel und Texte herein, das Formular
 * rechnet nur. Ohne `pricing` bleibt das Formular wie bisher (Implantologie).
 */
export type PraxisOrderPricing = {
  /** Aufsteigend: ab `minQuantity` Flaschen gilt `unitPrice` je Flasche. */
  tiers: Array<{ minQuantity: number; unitPrice: number }>
  /** Ab dieser Menge gibt es ein individuelles Angebot statt eines Gesamtpreises. */
  onRequestFrom?: number
  /** BCP-47-Sprache fuer die Waehrungsformatierung, z. B. "de". */
  locale: string
  texts: {
    unitPriceLabel: string
    totalLabel: string
    taxNote: string
    savings: (amount: string) => string
    onRequest: (unitPrice: string) => string
  }
}

export type PraxisOrderQuote =
  | { kind: 'none' }
  | { kind: 'onRequest'; unitPrice: number }
  | { kind: 'price'; unitPrice: number; total: number; savings: number }

const toCents = (value: number) => Math.round(value * 100)

/** Preis zur gewaehlten Menge. Rechnet in Cent, damit 12 × 12,90 genau 154,80 ergibt. */
export function quotePraxisOrder(
  quantity: number,
  pricing: Pick<PraxisOrderPricing, 'tiers' | 'onRequestFrom'>,
): PraxisOrderQuote {
  const tiers = [...pricing.tiers].sort((a, b) => a.minQuantity - b.minQuantity)
  if (!Number.isFinite(quantity) || tiers.length === 0 || quantity < tiers[0].minQuantity) {
    return { kind: 'none' }
  }
  const tier = tiers.filter((t) => quantity >= t.minQuantity).pop() ?? tiers[0]
  if (pricing.onRequestFrom !== undefined && quantity >= pricing.onRequestFrom) {
    return { kind: 'onRequest', unitPrice: tier.unitPrice }
  }
  const totalCents = toCents(tier.unitPrice) * quantity
  const baseCents = toCents(tiers[0].unitPrice) * quantity
  return {
    kind: 'price',
    unitPrice: tier.unitPrice,
    total: totalCents / 100,
    savings: Math.max(0, baseCents - totalCents) / 100,
  }
}
