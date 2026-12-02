/**
 * Runde 6, Fassung 3 — ein Kapitel der Seite: Kennung · Frage (H2) · Faden-Marke · Antwort ·
 * Exponate (dunkle Bühne) · weitere Absätze · „Auf einen Blick" (fünf Ebenen) · Überleitung · „Zurück zum Inhalt".
 * Alles ist sichtbar; nichts ist aufgeklappt oder versteckt.
 */
import type { ReactNode } from 'react'
import { Faden, type FadenTexte } from '../faden'
import { Fuenf, EBENEN, type Ebene } from '../fuenf'
import { Text } from '../text'
import { fill } from '../werkzeug'
import type { KapitelTexte } from './typen'

type Props = {
  nr: number
  t: KapitelTexte
  faden: FadenTexte
  fuenfLabels: Record<Ebene, string>
  ui: { kapitelK: string; toToc: string; fuenfK: string; labK: string }
  children?: ReactNode
}

export const Kapitel = ({ nr, t, faden, fuenfLabels, ui, children }: Props) => {
  const labels = t.fuenfLabel3 ? { ...fuenfLabels, [EBENEN[2]]: t.fuenfLabel3 } : fuenfLabels
  const leuchtet = t.faden.map((station) => faden.stationen[station])
  return (
    <section className="s6-ch s7-ch" id={t.id} data-kapitel={nr} aria-labelledby={`s7-h-${nr}`}>
      <div className="s6-inner">
        <p className="s6-k">{fill(ui.kapitelK, { n: nr })}</p>
        <h2 id={`s7-h-${nr}`}>{t.frage}</h2>
        {t.faden.length ? (
          <div className="s6-ort">
            <Faden t={faden} aktiv={t.faden} />
            <span>
              <b>{faden.hier}:</b> {leuchtet.join(' · ')}
            </span>
          </div>
        ) : null}
        <p className="s6-answer">
          <Text>{t.antwort}</Text>
        </p>
      </div>
      {children ? (
        <div className="sc025-dark xp-lab s6-lab" role="group" aria-label={ui.labK}>
          <div className="s6-inner">{children}</div>
        </div>
      ) : null}
      <div className="s6-inner">
        {t.nachher?.map((absatz) => (
          <p key={absatz} className="s7-nachher">
            <Text>{absatz}</Text>
          </p>
        ))}
        {t.fuenf ? (
          <>
            <h3 className="s7-fuenf-k">{ui.fuenfK}</h3>
            <Fuenf t={t.fuenf} labels={labels} label={ui.fuenfK} />
          </>
        ) : null}
        {t.ueberleitung ? <p className="s7-weiter">{t.ueberleitung}</p> : null}
        <a className="s6-up" href="#inhalt">
          <span aria-hidden="true">↑</span> {ui.toToc}
        </a>
      </div>
    </section>
  )
}
