/**
 * Runde 6 — Fließtext mit unterstrichenen Wörtern und Quellen-Marken.
 * In den Textdateien:  [[w:klebezettel|Klebezettel]]  → unterstrichenes Wort, Karte mit einfacher
 *                      Erklärung und Fachwort (aus woerter.<sprache>.json)
 *                      [[q:barres2012,seaborne2018]]  → nummerierte Quellen-Marken
 * Alles andere bleibt Text. So stehen keine Bausteine im Code der Sätze, und Übersetzer sehen ganze Sätze.
 */
import type { ReactNode } from 'react'
import { Karte } from './karte'
import { Quellen } from './belege'
import { useBeleg } from './quellen'
import { MUSTER } from './marken'

/** Ein erklärtes Wort: Zeigen, Fokus oder Antippen öffnet die Karte mit zwei Tiefen. */
export const Begriff = ({ id, children }: { id: string; children: ReactNode }) => {
  const { woerter, ui } = useBeleg()
  const wort = woerter[id]
  if (!wort) return <>{children}</>
  return (
    <Karte art="wort" trigger={children}>
      <b>{wort.word}</b>
      <span>{wort.text}</span>
      {wort.pro ? (
        <span className="s6-kt-fach">
          {ui.fachwort}: {wort.pro}
        </span>
      ) : null}
    </Karte>
  )
}

/** Setzt die Marken eines Textes in Bausteine um. */
export const Text = ({ children }: { children: string }) => {
  const teile: ReactNode[] = []
  let ende = 0
  let nr = 0
  for (const treffer of children.matchAll(MUSTER)) {
    const start = treffer.index ?? 0
    if (start > ende) teile.push(children.slice(ende, start))
    const [, art, wert, label] = treffer
    if (art === 'w')
      teile.push(
        <Begriff key={nr++} id={wert.trim()}>
          {label ?? wert}
        </Begriff>,
      )
    else teile.push(<Quellen key={nr++} ids={wert.split(',').map((id) => id.trim())} />)
    ende = start + treffer[0].length
  }
  if (ende < children.length) teile.push(children.slice(ende))
  return <>{teile}</>
}
