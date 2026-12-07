/**
 * SC-037 (Owner 2026-12-07): Vorverkaufspreise des Polaris One je Gerät, zzgl. USt. – Quelle:
 * Preisliste „01 Vorverkaufspreise" des Owners. Nur Nachlade-Teile importieren dieses Modul.
 *
 * Die Stufen sind die einzige Zahlenquelle im Browser (Bauplan §1.7). Der Server hält in
 * `server/polaris-one-preorder.js` eine eingefrorene Kopie; ein Drift-Test vergleicht beide.
 * Beträge, die der Browser schickt, wertet der Server nicht aus – er rechnet selbst.
 * Die Vorbestell-Postfächer stehen nur noch im Server (SC-037; vorher ein E-Mail-Link hier).
 */
export type PreorderTier = {
  id: number
  deposit: number
  onDelivery: number
  total: number
  mark?: 'list' | 'prepay'
}
export const PREORDER_TIERS: readonly PreorderTier[] = [
  { id: 0, deposit: 0, onDelivery: 1490, total: 1490, mark: 'list' },
  { id: 1, deposit: 650, onDelivery: 640, total: 1290 },
  { id: 2, deposit: 675, onDelivery: 515, total: 1190 },
  { id: 3, deposit: 700, onDelivery: 390, total: 1090 },
  { id: 4, deposit: 725, onDelivery: 265, total: 990 },
  { id: 5, deposit: 750, onDelivery: 140, total: 890 },
  { id: 6, deposit: 790, onDelivery: 0, total: 790, mark: 'prepay' },
]
export const LIST_PRICE = 1490
export const PREORDER_MAX_QUANTITY = 20
export const PRICE_LIST_VERSION = 'polaris-one-presale-2026-12'
export const BINDING_TEXT_VERSION = 'polaris-one-preorder-binding-2026-12'

/** Beginn der fünf Filmkapitel in Sekunden. */
export const CHAPTER_STARTS = [0, 4, 14, 19.5, 25]
