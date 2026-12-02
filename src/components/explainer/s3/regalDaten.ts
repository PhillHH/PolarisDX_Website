/** Die zwei Einträge von „Mehr zu Bewegung" (regal.tsx, Labor) in der Sprache, die gerade gerendert wird. */
import type { RegalEintrag } from './typen'
import { Muskel3 } from './muskel3'
import { Botenstoffe3 } from './botenstoffe3'
import { jeInhalt, teil } from '../inhalt'

type KarteTexte = { titel: string; gehoert: string; satz: string }
export type RegalTexte = {
  /** Überschrift bzw. Name der Kartengruppe: „Mehr zu Bewegung". */
  regalK: string
  oeffnen: string
  schliessen: string
  karten: { muskel: KarteTexte; botenstoffe: KarteTexte }
}
/** Texte von „Mehr zu Bewegung" (Stellvertreter, siehe inhalt.ts). */
export const teilRegal = teil<RegalTexte>('regal')
const T = teilRegal

/** Die zwei Einträge in der Sprache, die gerade gerendert wird (einmal je Sprache berechnet). */
export const regalJe = jeInhalt((): RegalEintrag[] => [
  {
    id: 'muskel',
    bild: 'muskel',
    titel: T.karten.muskel.titel,
    gehoert: T.karten.muskel.gehoert,
    satz: T.karten.muskel.satz,
    Exponat: Muskel3,
  },
  {
    id: 'botenstoffe',
    bild: 'signal',
    titel: T.karten.botenstoffe.titel,
    gehoert: T.karten.botenstoffe.gehoert,
    satz: T.karten.botenstoffe.satz,
    Exponat: Botenstoffe3,
  },
])
