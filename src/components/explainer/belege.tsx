/**
 * Runde 6 — Belege: drei Stufen der Sicherheit und Quellen direkt am Inhalt.
 *
 * Stufen (immer als Wort, nie nur als Farbe):
 *   belegt    – „Wissenschaftlich gut belegt"
 *   hinweise  – „Erste wissenschaftliche Hinweise"
 *   forschung – „Noch Gegenstand der Forschung"
 *
 * Quellen stehen in `content/r6/quellen.json` (Reihenfolge = Nummer auf der Seite, sprachneutral) und
 * `quellen.<sprache>.json` (wer untersucht wurde, was gefunden wurde, was die Studie nicht zeigt).
 * `<Quellen ids={…}>` setzt kleine nummerierte Marken, die direkt zur Studie führen; Zeigen oder
 * Tastatur-Fokus zeigt die Angaben zur Studie in einer Karte. `<Quellenliste>` listet am Seitenende
 * alle Quellen, die auf der Seite vorkommen.
 */
import type { ReactNode } from 'react'
import { Karte } from './karte'
import {
  BelegContext,
  LISTE,
  quelleNr,
  quelleVon,
  useBeleg,
  type BelegUi,
  type Quelle,
  type QuellenTexte,
  type Stufe,
  type Wort,
} from './quellen'

export type { BelegUi, Quelle, QuellenArt, QuellenTexte, Stufe, Wort } from './quellen'

const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/{{(\w+)}}/g, (match, key: string) => (key in values ? String(values[key]) : match))

/** Einmal um die ganze Seite legen: Beschriftungen, Quellentexte und Wörterliste der Sprache. */
export const BelegProvider = ({
  ui,
  texte,
  woerter,
  children,
}: {
  ui: BelegUi
  texte: QuellenTexte
  woerter: Record<string, Wort>
  children: ReactNode
}) => <BelegContext.Provider value={{ ui, texte, woerter }}>{children}</BelegContext.Provider>

/** Die Stufe als Wort mit drei Punkten (1, 2 oder 3 gefüllt). */
export const StufeMarke = ({ stufe }: { stufe: Stufe }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className={`s6-stufe is-${stufe}`}>
      <span className="s6-stufe-p" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= voll ? 'is-on' : undefined} />
        ))}
      </span>
      {ui.stufen[stufe]}
    </span>
  )
}

/** Nummerierte Marken, die direkt zur Studie führen. Unbekannte Kennungen werden ausgelassen. */
export const Quellen = ({ ids }: { ids?: string[] }) => {
  const { ui, texte } = useBeleg()
  const liste = (ids ?? []).map(quelleVon).filter((quelle): quelle is Quelle => Boolean(quelle))
  if (!liste.length) return null
  return (
    <span className="s6-qs">
      {liste.map((quelle) => {
        const nr = quelleNr(quelle.id)
        const text = texte[quelle.id]
        const name = `${fill(ui.quelle, { n: nr })}: ${quelle.authors} ${quelle.year}, ${quelle.journal} – ${ui.arten[quelle.art]}`
        return (
          <Karte
            key={quelle.id}
            art="quelle"
            trigger={
              <a
                className="s6-q"
                href={quelle.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} (${ui.neuesFenster})`}
              >
                {nr}
              </a>
            }
          >
            <b>
              {quelle.authors} {quelle.year}
            </b>
            <span className="s6-kt-art">
              {ui.arten[quelle.art]} · {quelle.journal}
            </span>
            {text?.fund ? <span>{text.fund}</span> : null}
            {text?.grenze ? <span className="s6-kt-fach">{text.grenze}</span> : null}
          </Karte>
        )
      })}
    </span>
  )
}

/**
 * Alle Quellen der Seite in der Reihenfolge ihrer Nummern – kompakt: Autoren, Titel, Zeitschrift, Jahr,
 * Studienart, Link. Was die Studie fand und was sie nicht zeigt, steht in der Karte an der Quellen-Marke
 * im Text (und mit `ausfuehrlich` auch hier).
 */
export const Quellenliste = ({
  benutzt,
  ausfuehrlich,
}: {
  benutzt?: string[]
  ausfuehrlich?: boolean
}) => {
  const { ui, texte } = useBeleg()
  const zeigen = benutzt ? LISTE.filter((quelle) => benutzt.includes(quelle.id)) : LISTE
  return (
    <ol className={ausfuehrlich ? 's6-ql' : 's6-ql is-kompakt'}>
      {zeigen.map((quelle) => {
        const text = texte[quelle.id]
        return (
          <li key={quelle.id} id={`quelle-${quelle.id}`} value={quelleNr(quelle.id)}>
            <span lang="en">
              {quelle.authors} {quelle.title}. <i>{quelle.journal}</i> {quelle.year}.
            </span>{' '}
            <span className="s6-ql-art">{ui.arten[quelle.art]}</span>{' '}
            {ausfuehrlich && text?.fund ? (
              <span className="s6-ql-t">
                <b>{ui.fund}</b> {text.fund}
              </span>
            ) : null}
            {ausfuehrlich && text?.grenze ? (
              <span className="s6-ql-t">
                <b>{ui.grenze}</b> {text.grenze}
              </span>
            ) : null}
            <a href={quelle.url} target="_blank" rel="noopener noreferrer">
              {ui.zurStudie} <span aria-hidden="true">↗</span>
              <span className="b6-sr"> ({ui.neuesFenster})</span>
            </a>
          </li>
        )
      })}
    </ol>
  )
}
