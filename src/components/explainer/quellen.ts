/**
 * Daten und Kontext der Belege (belege.tsx): Typen, Quellenliste (sprachneutral, Reihenfolge =
 * Nummer auf der Seite) und der Kontext mit Beschriftungen, Quellentexten und Wörtern der Sprache.
 */
import { createContext, useContext } from 'react'
import quellen from '../../content/articles/was-ist-epigenetik/quellen.json'

export type Stufe = 'belegt' | 'hinweise' | 'forschung'
export type QuellenArt =
  | 'meta'
  | 'uebersicht_sys'
  | 'uebersicht'
  | 'rct'
  | 'intervention'
  | 'beobachtung'
  | 'ewas'
  | 'zwillinge'
  | 'tier'
  | 'zelle'
  | 'leitlinie'
export type Quelle = {
  id: string
  authors: string
  title: string
  journal: string
  year: number
  url: string
  art: QuellenArt
}
export type QuellenTexte = Record<string, { wer?: string; fund: string; grenze?: string }>
export type Wort = { word: string; text: string; pro?: string }
export type BelegUi = {
  /** „Fachwort" */
  fachwort: string
  stufen: Record<Stufe, string>
  /** „Quelle {{n}}" */
  quelle: string
  quellen: string
  neuesFenster: string
  arten: Record<QuellenArt, string>
  wer: string
  fund: string
  grenze: string
  zurStudie: string
}

export const LISTE = quellen as Quelle[]
const NUMMER = new Map(LISTE.map((quelle, index) => [quelle.id, index + 1]))
export const quelleNr = (id: string): number => NUMMER.get(id) ?? 0
export const quelleVon = (id: string): Quelle | undefined =>
  LISTE.find((quelle) => quelle.id === id)

export type BelegContextValue = { ui: BelegUi; texte: QuellenTexte; woerter: Record<string, Wort> }
export const BelegContext = createContext<BelegContextValue | null>(null)
export const useBeleg = (): BelegContextValue => {
  const value = useContext(BelegContext)
  if (!value) throw new Error('Belege nur innerhalb von <BelegProvider>')
  return value
}
