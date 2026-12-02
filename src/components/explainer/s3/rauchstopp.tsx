/**
 * Runde 6, Fassung 3 – Exponat „Was nach dem Rauchstopp geschieht" (Kapitel 4, direkt unter dem
 * Lebensstil-Labor, immer sichtbar; Kapitel 6 verweist darauf). Drehbuch: drehbuch2/04b, Abschnitt
 * „Exponat: Was nach dem Rauchstopp geschieht".
 *
 * Bild: drei Reihen untereinander (Beim Rauchen · Einige Jahre danach · Jahrzehnte danach). Jede Reihe
 * zeigt denselben Abschnitt DNA mit zehn Stellen. Grauer Ring = Durchschnitt bei Nie-Rauchern, gelber
 * Punkt = Klebezettel an dieser Stelle, Pfeil neben der Schiene = weniger (orange, nach unten) oder mehr
 * (blau, nach oben). Darunter, deutlich abgesetzt und OHNE Verbindung zu den Punkten, das Band „Nutzen des
 * Rauchstopps". Schema, keine Messwerte: Die Lage der Punkte ist frei gewählt (Vorgabe 10 → 6 → 3
 * veränderte Stellen; AHRR an Stelle 4 am weitesten unten, nach Jahrzehnten knapp unter dem Ring).
 *
 * Bewegung (Canvas über useCanvas, dekorativ): Ein heller Zeitstreifen gleitet zur Reihe des Schritts,
 * die Punkte wandern in etwa 0,8 s weich zum Ring und rasten mit einem einmaligen leisen Aufglimmen ein.
 * Eine ruhige Lichtwelle läuft die DNA-Linien entlang. Steht die Zeit (Bewegung angehalten oder
 * reduziert), springt alles auf den Zielzustand. Ohne Vorführung steht das Bild im Zustand nach Schritt 4.
 *
 * Bedienung: Nichts schaltet. Sechs Teile erklären sich beim Zeigen oder Antippen (Frame-`explain`): die
 * drei Reihen-Schilder (die Reihe hebt sich hervor, der Zeitstreifen gleitet hin), „AHRR", „Nie-Raucher"
 * und das Band. Tastatur: ein Tab-Halt, Pfeiltasten wechseln das Teil (Fokus = Zeigen), Enter hält fest,
 * Esc löst. Jede Tippfläche ist mindestens 44 × 44 px groß und bewegt sich nicht.
 *
 * Gekürzt (Auftrag 01.12.: Wortbudget): Die Leserfrage steht jetzt als Satz unter dem Titel, Legende und
 * Hinweis sind knapp, Quellen und Einzelheiten stehen in „Die Studien dazu“. Das Satzfeld wiederholt den
 * Schritt ohne Quellen-Marken (die Marken stehen einmal in der Schrittliste).
 */
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { Frame, Icon, type FrameUi, type Scene, type Term } from '../frame'
import { isMotionOn, useCanvas, useFrame, useMotion } from '../werkzeug'
import { StufeMarke } from '../belege'
import { ohneMarken } from '../marken'
import { teil } from '../inhalt'

type RauchstoppTexte = {
  title: string
  /** Ein Satz unter dem Titel: die Frage der Leser. */
  shows: string
  /** Schilder der drei Reihen (Index = Reihe). */
  reihen: string[]
  ahrr: string
  nieRaucher: string
  lange: string
  weniger: string
  mehr: string
  band: { titel: string; schild: string }
  /** Vier Einträge: Ring, Punkt, Pfeil nach unten, Pfeil nach oben. */
  legende: string[]
  hinweis: string
  /** Vier Schritte der Vorführung; `text` mit Quellen-Marken. */
  schritte: Array<{ label: string; text: string }>
  learn: string
  /** Kurze Einladung zum Zeigen oder Antippen. */
  explainHint: string
  /** Kennungen: reihe0, reihe1, reihe2, ahrr, ring, band. */
  terms: Term[]
  cap: string
  sources: string[]
  deep: { title: string; body: string[] }
  aria: { bild: string; legende: string }
}
const T = teil<RauchstoppTexte>('rauchstopp')

// ---- Schema (frei gewählt, siehe Hinweis im Bild) ----
const STELLEN = 10
/**
 * Lage der Punkte je Reihe als Anteil des größten Abstands: + = unter dem Ring (weniger), − = darüber
 * (mehr), 0 = im Ring. Reihe 1: alle außerhalb (7 darunter, 3 darüber). Reihe 2: 6 außerhalb, alle näher
 * am Ring, 4 im Ring. Reihe 3: 7 im Ring (AHRR knapp unter der Mitte), 3 knapp außerhalb.
 */
const LAGE: number[][] = [
  [0.8, 0.9, 0.75, 1, -0.8, -0.75, 0.85, 0.8, 0.85, -0.8],
  [0, 0.7, 0, 0.62, 0, -0.62, 0.62, 0, 0.7, -0.66],
  [0, 0.55, 0, 0.18, 0, 0, 0.5, 0, 0.55, 0],
]
/** Stelle 4 (Index 3) trägt das Schild „AHRR". */
const AHRR = 3
/** Über dieser Stelle steht das Schild „Nie-Raucher" (rechts in der Schild-Zeile von Reihe 1). */
const NIE = 9
/** Die drei Stellen, die nach Jahrzehnten noch verändert sind (gemeinsames Schild). */
const LANGE = [1, 6, 8]
/** Je Reihe ein Beispiel mit Wort am Pfeil: Stelle, Seite des Worts, Höhe der Wortmitte zur DNA-Linie (px). */
const BEISPIEL: Array<{ stelle: number; seite: 'l' | 'r'; y: number; wort: 'weniger' | 'mehr' }> = [
  { stelle: 3, seite: 'r', y: 17, wort: 'weniger' },
  { stelle: 5, seite: 'r', y: -14, wort: 'mehr' },
  { stelle: 6, seite: 'l', y: 14, wort: 'weniger' },
]
const LEGENDE = ['ring', 'punkt', 'weniger', 'mehr']
/** Erklärbare Teile in der Reihenfolge der Pfeiltasten. */
const TEILE = ['reihe0', 'ahrr', 'ring', 'reihe1', 'reihe2', 'band']

// ---- Maße (px; gleich am Handy und am Desktop, nur die Breite wächst) ----
const OBEN = 4
const SCHILD = 20
const SCHIENE = 48
const ZEILE = 76
/** Größter Abstand eines Punkts von der Ringmitte. */
const WEG = 18
const RING = 5
const PUNKT = 4
const HOEHE = OBEN + 2 * ZEILE + SCHILD + SCHIENE + 26
const reiheOben = (reihe: number) => OBEN + reihe * ZEILE
const linieY = (reihe: number) => reiheOben(reihe) + SCHILD + SCHIENE / 2
const spalte = (stelle: number) => (stelle + 0.5) / STELLEN
/** Dieselbe Lage in Prozent der Bildbreite (für die Beschriftungen in HTML). */
const prozent = (stelle: number) => (stelle + 0.5) * (100 / STELLEN)

const TAU = Math.PI * 2
const WEISS = '255,255,255'
const GRAU = '176,196,214'
const GELB = '255,217,138'
const BLAU = '143,216,251'
const ORANGE = '255,179,138'

/** Alles, was nur das Bild braucht (lebt in einem useRef, löst kein Rendern aus). */
type Sim = {
  zeit: number | null
  lauf: number
  lage: number[][]
  sicht: number[]
  dimm: number[]
  glimm: number[][]
  streifen: number
  streifenSicht: number
  ahrr: number
  ring: number
  klammer: number
}
const neueSim = (): Sim => ({
  zeit: null,
  lauf: -1,
  lage: LAGE.map((reihe) => [...reihe]),
  sicht: [1, 1, 1],
  dimm: [1, 1, 1],
  glimm: LAGE.map((reihe) => reihe.map(() => 0)),
  streifen: 0,
  streifenSicht: 0,
  ahrr: 0,
  ring: 0,
  klammer: 1,
})

const linie = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}
const rund = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  breite: number,
  hoehe: number,
  radius: number,
) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + breite, y, x + breite, y + hoehe, radius)
  ctx.arcTo(x + breite, y + hoehe, x, y + hoehe, radius)
  ctx.arcTo(x, y + hoehe, x, y, radius)
  ctx.arcTo(x, y, x + breite, y, radius)
  ctx.closePath()
}
const klassen = (...namen: Array<string | false>) => namen.filter(Boolean).join(' ')

const Buehne = ({ schritt, lauf }: { schritt: number; lauf: number }) => {
  const { explain, explained } = useFrame()
  const [bewegung] = useMotion()
  const ruhig = useRef(false)
  useEffect(() => {
    ruhig.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])
  const sim = useRef<Sim>(neueSim())
  const felder = useRef<Array<HTMLElement | null>>([])
  const [fokus, setFokus] = useState(0)

  const gezeigt =
    explained === 'reihe0' ? 0 : explained === 'reihe1' ? 1 : explained === 'reihe2' ? 2 : -1
  /** Hervorgehobene Reihe: die gezeigte, sonst die des Schritts (nach Schritt 4 keine). */
  const aktiv = gezeigt >= 0 ? gezeigt : schritt < 3 ? schritt : -1
  /** Eine Reihe ist zu sehen, wenn die Vorführung sie erreicht hat oder jemand auf ihr Schild zeigt. */
  const sichtbar = (reihe: number) => schritt >= 3 || reihe <= schritt || reihe === gezeigt
  const blass = (reihe: number) => aktiv !== -1 && aktiv !== reihe

  const canvas = useCanvas((ctx, breite, _hoehe, zeit) => {
    const s = sim.current
    const stand = s.zeit === null || ruhig.current || !isMotionOn()
    const dt = stand ? 0 : Math.max(0, zeit - (s.zeit ?? zeit))
    s.zeit = zeit
    const nah = (wert: number, ziel: number, tempo: number) =>
      stand ? ziel : wert + (ziel - wert) * (1 - Math.exp(-dt * tempo))
    // Neuer Anfang der Vorführung: alle Punkte starten im Ring und gleiten von dort weg.
    if (s.lauf !== lauf) {
      s.lauf = lauf
      if (!stand) for (const reihe of s.lage) reihe.fill(0)
    }
    if (aktiv >= 0) s.streifen = s.streifenSicht < 0.02 ? aktiv : nah(s.streifen, aktiv, 6)
    s.streifenSicht = nah(s.streifenSicht, aktiv >= 0 ? 1 : 0, 6)
    s.ahrr = nah(s.ahrr, explained === 'ahrr' ? 1 : 0, 10)
    s.ring = nah(s.ring, explained === 'ring' ? 1 : 0, 10)
    s.klammer = nah(s.klammer, sichtbar(2) ? 1 : 0, 2.6)

    // Zeitstreifen: ruhiges helles Feld hinter der hervorgehobenen Reihe, ein Schimmer wandert langsam darüber.
    if (s.streifenSicht > 0.01) {
      const oben = OBEN + s.streifen * ZEILE - 2
      ctx.save()
      ctx.globalAlpha = s.streifenSicht
      rund(ctx, 2, oben, breite - 4, SCHILD + SCHIENE + 4, 8)
      const grund = ctx.createLinearGradient(0, 0, breite, 0)
      grund.addColorStop(0, `rgba(${WEISS},0.11)`)
      grund.addColorStop(1, `rgba(${WEISS},0.03)`)
      ctx.fillStyle = grund
      ctx.fill()
      const mitte = (((zeit * 0.16) % 1.5) - 0.25) * breite
      const glanz = ctx.createLinearGradient(mitte - 80, 0, mitte + 80, 0)
      glanz.addColorStop(0, `rgba(${WEISS},0)`)
      glanz.addColorStop(0.5, `rgba(${WEISS},0.07)`)
      glanz.addColorStop(1, `rgba(${WEISS},0)`)
      ctx.fillStyle = glanz
      ctx.fill()
      ctx.strokeStyle = `rgba(${WEISS},0.24)`
      ctx.lineWidth = 1
      ctx.stroke()
      ctx.restore()
    }

    for (let reihe = 0; reihe < 3; reihe++) {
      const da = sichtbar(reihe)
      s.sicht[reihe] = nah(s.sicht[reihe], da ? 1 : 0, 7)
      s.dimm[reihe] = nah(s.dimm[reihe], blass(reihe) ? 0.55 : 1, 8)
      const y = linieY(reihe)
      const hell = s.dimm[reihe] * (da ? 1 : 0.7)

      // DNA-Linie mit einer ruhigen Lichtwelle, die langsam entlangläuft
      ctx.strokeStyle = `rgba(${WEISS},${0.3 * hell})`
      ctx.lineWidth = 2
      linie(ctx, 6, y, breite - 6, y)
      const welle = ((zeit * 0.08 + reihe * 0.31) % 1) * (breite + 160) - 80
      const licht = ctx.createLinearGradient(welle - 60, 0, welle + 60, 0)
      licht.addColorStop(0, `rgba(${WEISS},0)`)
      licht.addColorStop(0.5, `rgba(${WEISS},${0.5 * hell})`)
      licht.addColorStop(1, `rgba(${WEISS},0)`)
      ctx.strokeStyle = licht
      linie(ctx, Math.max(6, welle - 60), y, Math.min(breite - 6, welle + 60), y)

      const a = s.sicht[reihe] * s.dimm[reihe]
      for (let stelle = 0; stelle < STELLEN; stelle++) {
        const x = spalte(stelle) * breite
        // Schiene
        const schiene = stelle === AHRR ? 0.16 + 0.34 * s.ahrr : 0.16
        ctx.strokeStyle = `rgba(${WEISS},${schiene * hell})`
        ctx.lineWidth = 1.5
        linie(ctx, x, y - SCHIENE / 2 + 3, x, y + SCHIENE / 2 - 3)

        // Lage des Punkts: weich zum Ziel; nicht erreichte Reihen warten unsichtbar in der Lage beim Rauchen.
        const ziel = da ? LAGE[reihe][stelle] : LAGE[0][stelle]
        const vorher = s.lage[reihe][stelle]
        const jetzt = nah(vorher, ziel, 5.2)
        s.lage[reihe][stelle] = jetzt
        s.glimm[reihe][stelle] = stand ? 0 : Math.max(0, s.glimm[reihe][stelle] - dt * 1.3)
        if (!stand && da && ziel === 0 && Math.abs(vorher) > 0.06 && Math.abs(jetzt) <= 0.06)
          s.glimm[reihe][stelle] = 1

        // Grauer Ring (Durchschnitt bei Nie-Rauchern)
        ctx.beginPath()
        ctx.arc(x, y, RING, 0, TAU)
        ctx.strokeStyle = `rgba(${GRAU},${0.9 * hell})`
        ctx.lineWidth = 1.8
        ctx.stroke()
        // Einmaliges Aufglimmen beim Einrasten; Hervorheben beim Zeigen auf „Nie-Raucher"
        const leuchten = Math.max(
          s.glimm[reihe][stelle] * s.sicht[reihe],
          s.ring * (reihe === 0 && stelle === NIE ? 1 : 0.5) * hell,
        )
        if (leuchten > 0.01) {
          ctx.save()
          ctx.shadowColor = `rgba(${WEISS},0.9)`
          ctx.shadowBlur = 10 * leuchten
          ctx.beginPath()
          ctx.arc(x, y, RING + 2.5, 0, TAU)
          ctx.strokeStyle = `rgba(${WEISS},${0.8 * leuchten})`
          ctx.lineWidth = 1.5
          ctx.stroke()
          ctx.restore()
        }
        if (a < 0.01) continue

        // Pfeil neben der Schiene: von der Höhe des Rings bis zur Höhe des Punkts
        const dy = jetzt * WEG
        if (Math.abs(dy) >= 6.5) {
          const richtung = Math.sign(dy)
          const farbe = dy > 0 ? ORANGE : BLAU
          const ax = x + 8
          const spitze = y + dy
          ctx.strokeStyle = `rgba(${farbe},${a})`
          ctx.fillStyle = `rgba(${farbe},${a})`
          ctx.lineWidth = 2
          linie(ctx, ax, y, ax, spitze - richtung * 3.5)
          ctx.beginPath()
          ctx.moveTo(ax, spitze)
          ctx.lineTo(ax - 3.5, spitze - richtung * 4.5)
          ctx.lineTo(ax + 3.5, spitze - richtung * 4.5)
          ctx.closePath()
          ctx.fill()
        }
        // Gelber Punkt (Klebezettel), mit ruhigem Lichtschein
        ctx.save()
        ctx.shadowColor = `rgba(${GELB},0.9)`
        ctx.shadowBlur = 6 + 2 * Math.sin(zeit * 1.4 + stelle * 0.7 + reihe)
        ctx.beginPath()
        ctx.arc(x, y + dy, PUNKT, 0, TAU)
        ctx.fillStyle = `rgba(${GELB},${a})`
        ctx.fill()
        ctx.restore()
        // Zeigen auf „AHRR": die Stelle leuchtet in allen sichtbaren Reihen
        if (stelle === AHRR && s.ahrr > 0.01) {
          ctx.beginPath()
          ctx.arc(x, y + dy, PUNKT + 4, 0, TAU)
          ctx.strokeStyle = `rgba(${WEISS},${0.85 * s.ahrr * s.sicht[reihe]})`
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
      }
    }

    // Reihe 3: Klammer unter den drei Stellen, die lange verändert bleiben (Schild darunter als HTML)
    const k = s.klammer * s.sicht[2] * s.dimm[2]
    if (k > 0.01) {
      const unten = reiheOben(2) + SCHILD + SCHIENE + 3
      ctx.strokeStyle = `rgba(${WEISS},${0.6 * k})`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      for (const stelle of LANGE) {
        const x = spalte(stelle) * breite
        ctx.moveTo(x, linieY(2) + s.lage[2][stelle] * WEG + PUNKT + 2)
        ctx.lineTo(x, unten)
      }
      ctx.moveTo(spalte(LANGE[0]) * breite, unten)
      ctx.lineTo(spalte(LANGE[LANGE.length - 1]) * breite, unten)
      ctx.stroke()
    }
  })

  /** Eigenschaften eines erklärbaren Teils: Zeigen/Antippen (Frame), ein Tab-Halt, Pfeiltasten, Enter hält fest. */
  const teil = (index: number) => {
    const zeigen = explain(TEILE[index])
    return {
      ...zeigen,
      ref: (element: HTMLElement | null) => {
        felder.current[index] = element
      },
      tabIndex: index === fokus ? 0 : -1,
      onFocus: (event: FocusEvent) => {
        setFokus(index)
        zeigen.onFocus(event)
      },
      onKeyDown: (event: KeyboardEvent) => {
        zeigen.onKeyDown(event)
        const weiter =
          event.key === 'ArrowRight' || event.key === 'ArrowDown'
            ? 1
            : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
              ? -1
              : 0
        const ziel =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? TEILE.length - 1
              : weiter
                ? (index + weiter + TEILE.length) % TEILE.length
                : -1
        if (ziel >= 0) {
          event.preventDefault()
          felder.current[ziel]?.focus()
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          zeigen.onClick(event as unknown as MouseEvent)
        }
      },
    }
  }
  const titel = (reihe: number, index: number) => (
    <span
      className={klassen(
        'b7-rauchstopp-titel b7-rauchstopp-ziel',
        aktiv === reihe && 'is-an',
        blass(reihe) && 'is-blass',
        !sichtbar(reihe) && 'is-offen',
        explained === TEILE[index] && 'is-gezeigt',
      )}
      style={{ top: reiheOben(reihe) }}
      {...teil(index)}
    >
      {T.reihen[reihe]}
    </span>
  )

  return (
    <div className={klassen('b7-rauchstopp-buehne', !bewegung && 'is-still')}>
      <div className="b6-viz b7-rauchstopp-viz">
        <div
          className="b7-rauchstopp-fig"
          role="group"
          aria-label={T.aria.bild}
          style={{ height: HOEHE }}
        >
          <canvas ref={canvas} aria-hidden="true" />
          {titel(0, 0)}
          <span
            className={klassen(
              'b7-rauchstopp-marke b7-rauchstopp-ziel',
              schritt === 0 && 'is-neu',
              blass(0) && 'is-blass',
              explained === 'ahrr' && 'is-gezeigt',
            )}
            style={{ top: reiheOben(0), left: `max(calc(${prozent(AHRR)}% - 6px), 100px)` }}
            {...teil(1)}
          >
            {T.ahrr}
          </span>
          <span
            className={klassen(
              'b7-rauchstopp-marke b7-rauchstopp-ziel is-nie',
              blass(0) && 'is-blass',
              explained === 'ring' && 'is-gezeigt',
            )}
            style={{ top: reiheOben(0) }}
            {...teil(2)}
          >
            {T.nieRaucher}
          </span>
          {titel(1, 3)}
          {titel(2, 4)}
          {BEISPIEL.map((beispiel, reihe) => (
            <span
              key={reihe}
              aria-hidden="true"
              className={klassen(
                'b7-rauchstopp-wort',
                `is-${beispiel.wort}`,
                sichtbar(reihe) && 'is-da',
                blass(reihe) && 'is-blass',
              )}
              style={{
                top: linieY(reihe) + beispiel.y - 8,
                left: `calc(${prozent(beispiel.stelle)}% ${beispiel.seite === 'r' ? '+ 14px' : '- 6px'})`,
                transform: beispiel.seite === 'l' ? 'translateX(-100%)' : undefined,
              }}
            >
              {T[beispiel.wort]}
            </span>
          ))}
          <span
            className={klassen(
              'b7-rauchstopp-lange',
              sichtbar(2) && 'is-da',
              blass(2) && 'is-blass',
            )}
            style={{ top: reiheOben(2) + SCHILD + SCHIENE + 6 }}
          >
            {T.lange}
          </span>
        </div>

        <div className="b7-rauchstopp-unten">
          <div
            className={klassen(
              'b7-rauchstopp-band',
              schritt >= 3 && 'is-voll',
              explained === 'band' && 'is-gezeigt',
            )}
            {...teil(5)}
          >
            <i className="b7-rauchstopp-fuellung" aria-hidden="true" />
            <p className="b7-rauchstopp-band-text">
              <span className="b7-rauchstopp-band-k">
                <Icon name="herz" />
                <b>{T.band.titel}</b>
              </span>{' '}
              <StufeMarke stufe="belegt" />{' '}
              <span className="b7-rauchstopp-band-z">{T.band.schild}</span>
            </p>
          </div>
          <ul className="b7-rauchstopp-legende" aria-label={T.aria.legende}>
            {T.legende.map((eintrag, index) => (
              <li key={eintrag}>
                <i className={`is-${LEGENDE[index]}`} aria-hidden="true" />
                <span>{eintrag}</span>
              </li>
            ))}
          </ul>
          <p className="b7-rauchstopp-hinweis">{T.hinweis}</p>
        </div>
      </div>
    </div>
  )
}

export const Rauchstopp = ({ ui }: { ui: FrameUi }) => {
  // Ohne Vorführung (Bewegung reduziert, vor dem Start, Druck) steht das Bild im Zustand nach Schritt 4.
  const [stand, setStand] = useState({ schritt: 3, lauf: 0 })
  /** Stellt Schritt `schritt` vollständig her; Schritt 1 beginnt jedes Mal neu (Punkte starten im Ring). */
  const zeige = (schritt: number) =>
    setStand((jetzt) => ({ schritt, lauf: schritt === 0 ? jetzt.lauf + 1 : jetzt.lauf }))
  const scenes: Scene[] = T.schritte.map((eintrag, index) => ({
    label: eintrag.label,
    text: eintrag.text,
    run: () => zeige(index),
  }))

  return (
    <Frame
      name="rauchstopp"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={ohneMarken(T.schritte[stand.schritt].text)}
      sayKey={stand.schritt}
      learn={T.learn}
      terms={T.terms}
      explainHint={T.explainHint}
      cap={T.cap}
      level="belegt"
      sources={T.sources}
      deep={T.deep}
      animated
      onReset={() => setStand((jetzt) => ({ ...jetzt, schritt: 0 }))}
    >
      <Buehne schritt={stand.schritt} lauf={stand.lauf} />
    </Frame>
  )
}
