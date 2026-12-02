/**
 * Runde 6, Fassung 3 — „Mehr zu Bewegung" unter dem Lebensstil-Labor (Kapitel 4, Drehbuch 04a).
 *
 * `regalJe()`: die zwei Einträge (Kennung, Bildzeichen, Titel, „gehört zu: …", ein Satz, Exponat). Auf die
 * Kennungen verweist `LaborFaktor.regal` (Bewegung: muskel, botenstoffe). Das frühere dritte Exponat
 * (Stress-Modell) steht nicht mehr im Regal; sein Inhalt steht in „Die Studien dazu" des Faktors Stress.
 *
 * `Regal` (fertige Anzeige, wahlweise): zwei geschlossene Karten nebeneinander (am Handy gestapelt) mit
 * Bildzeichen und Titel; „gehört zu" und der Satz stehen nur für Vorleseprogramme da. Die Karten in
 * `passend` (die Kennungen des gewählten Faktors) tragen einen hellen Rand. Klick, Tipp oder Enter öffnet
 * das Exponat an Ort und Stelle, immer nur eines (breit: unter der Kartenreihe, schmal: direkt unter seiner
 * Karte). Geöffnet führt es sich einmal vor, wenn es ruhig im Blick steht (das macht der Rahmen).
 * Die Seite scrollt dabei nie von selbst.
 */
import { Fragment, useId, useState } from 'react'
import { Icon, type FrameUi } from '../frame'
import { regalJe, teilRegal as T } from './regalDaten'

export type { RegalTexte } from './regalDaten'

export const Regal = ({ ui, passend = [] }: { ui: FrameUi; passend?: string[] }) => {
  const [offen, setOffen] = useState('')
  const uid = useId()
  return (
    <div className="b7-regal" role="group" aria-label={T.regalK}>
      {regalJe().map((eintrag) => {
        const auf = offen === eintrag.id
        const passt = passend.includes(eintrag.id)
        const panel = `${uid}-${eintrag.id}`
        return (
          <Fragment key={eintrag.id}>
            <button
              type="button"
              className={['b7-regal-karte', passt ? 'is-passend' : '', auf ? 'is-auf' : '']
                .filter(Boolean)
                .join(' ')}
              aria-expanded={auf}
              aria-controls={auf ? panel : undefined}
              aria-describedby={`${panel}-d`}
              onClick={() => setOffen(auf ? '' : eintrag.id)}
            >
              <span className="b7-regal-bild" aria-hidden="true">
                <Icon name={eintrag.bild} />
              </span>
              <span className="b7-regal-text">
                <span className="b7-regal-titel">{eintrag.titel}</span>
                {/* Beide Wörter liegen übereinander (die Karte ändert ihre Größe nicht); den Zustand meldet aria-expanded. */}
                <span className="b7-regal-tun" aria-hidden="true">
                  <span className={auf ? undefined : 'is-an'}>{T.oeffnen}</span>
                  <span className={auf ? 'is-an' : undefined}>{T.schliessen}</span>
                </span>
              </span>
            </button>
            <span id={`${panel}-d`} className="b6-sr">
              {eintrag.gehoert}. {eintrag.satz}
            </span>
            {auf ? (
              <div id={panel} className="b7-regal-panel">
                <eintrag.Exponat ui={ui} />
              </div>
            ) : null}
          </Fragment>
        )
      })}
    </div>
  )
}
