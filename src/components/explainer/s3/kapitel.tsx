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
    <section
      className="s7-ch"
      id={t.id}
      data-kapitel={nr}
      data-sub-section
      aria-labelledby={`s7-h-${nr}`}
    >
      {/* SC-036: Kopf im Raster der Website — Kennzeile, große dünne Frage, Antwort rechts. */}
      <div className="sc025-inner s7-ch-kopf">
        <div className="sc025-head">
          <span className="sc025-kicker">
            {fill(ui.kapitelK, { n: String(nr).padStart(2, '0') })} · {t.kurz}
          </span>
          <h2 id={`s7-h-${nr}`} className="sc025-h2">
            {t.frage}
          </h2>
          <div className="s7-ch-lead">
            <p>
              <Text>{t.antwort}</Text>
            </p>
            {t.faden.length ? (
              <div className="s6-ort">
                <Faden t={faden} aktiv={t.faden} />
                <span>
                  <b>{faden.hier}:</b> {leuchtet.join(' · ')}
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {children ? (
        <div className="sc025-dark xp-lab s6-lab" role="group" aria-label={ui.labK}>
          <div className="sc025-inner">{children}</div>
        </div>
      ) : null}
      <div className="sc025-inner s7-ch-fuss">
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
        <a className="s6-up" href="#inhalt-liste">
          <span aria-hidden="true">↑</span> {ui.toToc}
        </a>
      </div>
    </section>
  )
}
