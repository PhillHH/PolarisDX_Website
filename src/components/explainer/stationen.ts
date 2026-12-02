/** Die sechs Stationen des roten Fadens und ihre Bildzeichen (faden.tsx, Labor). */
import type { IconName } from './frame'

export const STATIONEN = [
  'lebensstil',
  'signal',
  'epigenetik',
  'genaktivitaet',
  'funktion',
  'ergebnis',
] as const
export type Station = (typeof STATIONEN)[number]
export const STATION_BILD: Record<Station, IconName> = {
  lebensstil: 'person',
  signal: 'signal',
  epigenetik: 'zettel',
  genaktivitaet: 'dna',
  funktion: 'zelle',
  ergebnis: 'herz',
}
