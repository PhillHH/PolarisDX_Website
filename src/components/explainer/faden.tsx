/**
 * Runde 6 — Der rote Faden der Seite als wiederkehrendes Bild:
 *   Lebensstil → Signal im Körper → Epigenetische Veränderung → Genaktivität → Körperfunktion → Gesundheit
 * `gross`: Überblick am Seitenanfang (ein Licht läuft einmal durch, wenn er in den Blick kommt).
 * Sonst: kleine Marke am Kapitel – die Stationen in `aktiv` leuchten („darum geht es hier").
 * Reine Anzeige (kein Bedienelement); die Namen stehen immer als Text da.
 */
import { useEffect, useRef, useState } from 'react'
import { Icon } from './frame'
import { STATIONEN, STATION_BILD, type Station } from './stationen'

export type { Station } from './stationen'

export type FadenTexte = {
  label: string
  hier: string
  stationen: Record<Station, string>
  kurz?: Record<Station, string>
}

export const Faden = ({
  t,
  aktiv,
  gross,
}: {
  t: FadenTexte
  aktiv?: Station[]
  gross?: boolean
}) => {
  const ref = useRef<HTMLOListElement>(null)
  const [gesehen, setGesehen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!gross || !el) return undefined
    const blick = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setGesehen(true)
          blick.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    blick.observe(el)
    return () => blick.disconnect()
  }, [gross])
  const leuchtet = (station: Station) => (gross ? true : aktiv ? aktiv.includes(station) : false)
  return (
    <ol
      ref={ref}
      className={['s6-faden', gross ? 'is-gross' : 'is-klein', gesehen ? 'is-gesehen' : '']
        .filter(Boolean)
        .join(' ')}
      aria-label={t.label}
    >
      {STATIONEN.map((station, index) => (
        <li
          key={station}
          className={leuchtet(station) ? 'is-on' : undefined}
          style={{ ['--i' as string]: index }}
        >
          <span className="s6-faden-b" aria-hidden="true">
            <Icon name={STATION_BILD[station]} />
          </span>
          <span className="s6-faden-n">
            {t.stationen[station]}
            {!gross && leuchtet(station) ? <span className="b6-sr"> ({t.hier})</span> : null}
          </span>
          {gross && t.kurz ? <span className="s6-faden-k">{t.kurz[station]}</span> : null}
        </li>
      ))}
    </ol>
  )
}
