/**
 * Fassung 3 (Drehbuch 2, Kapitel 7) — Exponat „Einzelwert oder Verlauf?". Kopie von bausteine/trend.tsx,
 * geändert nach Drehbuch und Fachprüferin:
 *   – Jeder Messpunkt trägt seinen eigenen senkrechten Spielraum (weicher Strich mit Kappen). Das Band nur um
 *     den ersten Wert ist entfallen.
 *   – Zwei gleichberechtigte Verläufe in derselben Farbe, nur durch die Punktform unterschieden: Verlauf A
 *     (volle Punkte, spätere Spielräume lösen sich von dem des ersten Werts) und Verlauf B (offene Ringe, alle
 *     Spielräume überlappen). Der nicht gewählte bleibt blass im Hintergrund. Verlauf B beschließt die Vorführung.
 *   – Überlappen sich der Spielraum eines Werts und der des ersten Werts, leuchtet die Überlappung beim Aufkommen
 *     kurz auf und bleibt danach als feiner Schein stehen (auch im Standbild sichtbar).
 *   – Kriterium im Satz: „größer als die übliche Schwankung". Je Stellung (Verlauf × Zahl der Messungen) ein
 *     ganzer Satz; bei einer und zwei Messungen teilen sich A und B denselben Satz (gleiche Werte).
 *   – Bedienung: Schiene „Messungen: 1 bis 5" (Range mit Ansage in Worten). Maus über der Schiene = Vorschau,
 *     Klick setzt; am Handy Tipp, mit der Tastatur Pfeiltasten. Knöpfe „Verlauf A" und „Verlauf B".
 *     Erklärbar beim Zeigen: Messwert, Spielraum, Zeitachse. Die Aufgaben „Wählen Sie …" sind entfallen.
 * Übergänge über geglättete Werte; steht die Zeit (Bewegung angehalten oder reduziert), springen sie aufs Ziel.
 * Ruhebild: Schritt 4 (beide Verläufe, B kräftig). Erfundene Beispielwerte, keine Messdaten.
 * Fachwörter (kritische Differenz) stehen beim Zeigen und in der Vertiefung „Die Studien dazu", nicht im Bild.
 * Fachliche Freigabe steht aus (siehe Drehbuch „Fachperson muss prüfen").
 */
import { useRef, useState } from 'react'
import type React from 'react'
import { teil } from '../inhalt'
import { Frame, Range, type FrameUi, type Scene, type Term } from '../frame'
import { useCanvas, useFrame, useTarget } from '../werkzeug'
import type { Stufe } from './typen'

export type Verlauf3Texte = {
  title: string
  /** Ein Satz unter dem Titel, mit dem Bild der Waage. */
  shows: string
  schritte: Array<{ label: string; text: string }>
  achse: string
  spielraum: string
  zeitachse: string
  /** Fünf Zeitpunkte, einer je Messung. */
  when: string[]
  /** Schiene: Name, Zahlen an den Enden und je Stellung die Ansage für Vorleseprogramme. */
  schiene: { k: string; low: string; high: string; werte: string[] }
  verlaufK: string
  verlaeufe: [string, string]
  /** Sätze je Stellung: gemeinsam für 1 und 2 Messungen, dann je Verlauf für 3, 4 und 5 Messungen. */
  saetze: { gemeinsam: [string, string]; a: [string, string, string]; b: [string, string, string] }
  schema: string
  learn: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: { title: string; body: string[] }
}
const T = teil<Verlauf3Texte>('verlauf3')

/**
 * Erfundene Beispielwerte ohne Einheit, Spielraum je Wert ± SPIEL. Die ersten zwei Werte sind in beiden
 * Verläufen gleich. Verlauf A: Wert 2 liegt im Spielraum des ersten; ab Wert 3 lösen sich die Spielräume ganz
 * von dem des ersten (Wert 3: knapp). Verlauf B: Alle Spielräume überlappen den des ersten.
 */
const WERTE: [number[], number[]] = [
  [50, 54, 64, 67, 75],
  [50, 54, 47, 53, 49],
]
const SPIEL = 6
/** Unteres und oberes Ende der senkrechten Achse. */
const LOW = 34
const HIGH = 86
/** Ab so vielen Messungen verbindet eine feine Linie die Punkte des gewählten Verlaufs. */
const LINE_FROM = 3
/** Deckkraft des nicht gewählten Verlaufs. */
const BLASS = 0.26
/** Schritte der Vorführung: Verlauf (0 = A, 1 = B) und Zahl der Messungen. */
const SCHRITTE = [
  { v: 0, n: 1 },
  { v: 0, n: 2 },
  { v: 0, n: 5 },
  { v: 1, n: 5 },
]
/** Ruhebild: der letzte Schritt (Verlauf B, fünf Messungen). */
const RUHE = { v: 1, n: 5 }
const ANZAHL = WERTE[0].length

const clamp01 = (u: number) => Math.max(0, Math.min(1, u))
const cls = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(' ')

type Anim = {
  t: number
  drop: number[][]
  land: number[][]
  kraft: number[]
  line: number
  lineV: number
  beam: number
}

const drawChart = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  a: Anim,
  count: number,
  verlauf: number,
  hellSpiel: boolean,
) => {
  const dt = a.t < 0 ? 0 : time - a.t
  a.t = time
  const still = dt <= 0
  const n = ANZAHL

  // Punkte beider Verläufe landen nacheinander; der nächste beginnt, wenn der vorige fast liegt.
  for (let s = 0; s < 2; s++) {
    for (let i = 0; i < n; i++) {
      const shown = i < count
      if (still) a.drop[s][i] = shown ? 1 : 0
      else if (!shown) a.drop[s][i] = Math.max(0, a.drop[s][i] - dt / 0.2)
      else if (i === 0 || a.drop[s][i - 1] > 0.45)
        a.drop[s][i] = Math.min(1, a.drop[s][i] + dt / 0.8)
      // Zeitpunkt des Aufkommens (für das kurze Aufleuchten der Überlappung); im Standbild ohne Aufleuchten.
      if (a.drop[s][i] < 1) a.land[s][i] = -1
      else if (a.land[s][i] === -1) a.land[s][i] = still ? -1e9 : time
    }
    const ziel = s === verlauf ? 1 : BLASS
    a.kraft[s] = still ? ziel : a.kraft[s] + (ziel - a.kraft[s]) * Math.min(1, dt * 4)
  }
  // Linie des gewählten Verlaufs: erst ab drei Messungen, bis zum letzten Punkt, der schon liegt.
  const fest = a.drop[verlauf]
  let reach = 0
  if (count >= LINE_FROM) for (let i = 1; i < count && fest[i] > 0.6; i++) reach = i
  if (a.lineV !== verlauf) {
    a.lineV = verlauf
    a.line = 0
  }
  if (still) a.line = reach
  else if (a.line < reach) a.line = Math.min(reach, a.line + dt * 2.4)
  else a.line = Math.max(reach, a.line - dt * 14)
  // Lichtsäule: gleitet zur Spalte der neuesten Messung (darunter steht etwa der Griff der Schiene).
  const beamTarget = (count - 0.5) / n
  a.beam = still ? beamTarget : a.beam + (beamTarget - a.beam) * Math.min(1, dt * 9)

  const dpr = ctx.getTransform().a || 1
  const column = width / n
  const top = 12
  const bottom = height - 12
  const x = (i: number) => (i + 0.5) * column
  const y = (value: number) => bottom - ((value - LOW) / (HIGH - LOW)) * (bottom - top)
  const radius = width < 480 ? 6 : 7

  ctx.globalAlpha = 1
  ctx.setLineDash([])
  ctx.shadowBlur = 0
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Lichtsäule über der Spalte der neuesten Messung.
  const beamX = a.beam * width
  const beam = ctx.createLinearGradient(beamX - column / 2, 0, beamX + column / 2, 0)
  beam.addColorStop(0, 'rgba(255,255,255,0)')
  beam.addColorStop(0.5, 'rgba(255,255,255,0.07)')
  beam.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = beam
  ctx.fillRect(beamX - column / 2, 0, column, bottom)

  // Achsen: links der Messwert (Pfeil nach oben), unten die Zeit mit einem Strich je Messung.
  ctx.beginPath()
  ctx.moveTo(6, 5)
  ctx.lineTo(6, bottom)
  ctx.lineTo(width, bottom)
  ctx.moveTo(2, 11)
  ctx.lineTo(6, 5)
  ctx.lineTo(10, 11)
  for (let i = 0; i < n; i++) {
    ctx.moveTo(x(i), bottom)
    ctx.lineTo(x(i), bottom + 5)
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Überlappung mit dem Spielraum des ersten Werts (nur gewählter Verlauf): kurzes Aufleuchten, danach feiner Schein.
  const werte = WERTE[verlauf]
  for (let i = 1; i < n; i++) {
    if (fest[i] < 1 || fest[0] < 1) continue
    const oben = Math.min(werte[0], werte[i]) + SPIEL
    const unten = Math.max(werte[0], werte[i]) - SPIEL
    if (oben <= unten) continue
    const land = a.land[verlauf][i]
    const flash = land >= 0 ? Math.exp(-(time - land) / 0.7) : 0
    const k = a.kraft[verlauf]
    const schein = ctx.createLinearGradient(x(0), 0, x(i), 0)
    schein.addColorStop(0, `rgba(255,255,255,${(0.07 + 0.3 * flash) * k})`)
    schein.addColorStop(1, `rgba(255,255,255,${(0.04 + 0.3 * flash) * k})`)
    ctx.fillStyle = schein
    ctx.fillRect(x(0), y(oben), x(i) - x(0), y(unten) - y(oben))
    if (flash > 0.02) {
      ctx.beginPath()
      ctx.moveTo(x(0), y(oben))
      ctx.lineTo(x(0), y(unten))
      ctx.moveTo(x(i), y(oben))
      ctx.lineTo(x(i), y(unten))
      ctx.strokeStyle = `rgba(255,255,255,${0.8 * flash * k})`
      ctx.lineWidth = 5
      ctx.shadowColor = '#fff'
      ctx.shadowBlur = 14 * dpr
      ctx.stroke()
      ctx.shadowBlur = 0
    }
  }

  // Erst der blasse, dann der gewählte Verlauf: Spielräume, Linie, Punkte.
  const order = verlauf === 0 ? [1, 0] : [0, 1]
  for (const s of order) {
    const k = a.kraft[s]
    const stark = s === verlauf
    const reihe = WERTE[s]
    const lage = (i: number) => {
      const p = a.drop[s][i]
      const spring = 1 - Math.exp(-6 * p) * Math.cos(11 * p)
      return -(1 - spring) * 44
    }
    // Spielraum je Punkt: weicher senkrechter Strich mit Kappen.
    for (let i = 0; i < n; i++) {
      const p = a.drop[s][i]
      if (p <= 0) continue
      const off = lage(i)
      const yo = y(reihe[i] + SPIEL) + off
      const yu = y(reihe[i] - SPIEL) + off
      ctx.save()
      ctx.globalAlpha = Math.min(1, p * 3) * k
      ctx.beginPath()
      ctx.moveTo(x(i), yo)
      ctx.lineTo(x(i), yu)
      ctx.moveTo(x(i) - 5, yo)
      ctx.lineTo(x(i) + 5, yo)
      ctx.moveTo(x(i) - 5, yu)
      ctx.lineTo(x(i) + 5, yu)
      ctx.strokeStyle = hellSpiel && stark ? '#fff' : 'rgba(255,255,255,0.62)'
      ctx.lineWidth = hellSpiel && stark ? 2.6 : 2
      ctx.shadowColor = 'rgba(143,216,251,0.7)'
      ctx.shadowBlur = (hellSpiel && stark ? 12 : 5) * dpr
      ctx.stroke()
      ctx.restore()
    }
    // Feine Linie des gewählten Verlaufs, von links nach rechts.
    if (stark && a.line > 0.001) {
      const whole = Math.min(n - 1, Math.floor(a.line))
      const part = a.line - whole
      let tipX = x(whole)
      let tipY = y(reihe[whole])
      ctx.beginPath()
      ctx.moveTo(x(0), y(reihe[0]))
      for (let i = 1; i <= whole; i++) ctx.lineTo(x(i), y(reihe[i]))
      if (part > 0 && whole < n - 1) {
        tipX += (x(whole + 1) - tipX) * part
        tipY += (y(reihe[whole + 1]) - tipY) * part
        ctx.lineTo(tipX, tipY)
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'
      ctx.lineWidth = 1.4
      ctx.stroke()
    }
    // Punkte: Verlauf A voll, Verlauf B als offener Ring. Sie fallen von oben, federn kurz und leuchten auf.
    for (let i = 0; i < n; i++) {
      const p = a.drop[s][i]
      if (p <= 0) continue
      const px = x(i)
      const py = y(reihe[i]) + lage(i)
      const coming = i < count
      const flash = !coming || !stark ? 0 : p < 0.25 ? p / 0.25 : (1 - p) / 0.75
      ctx.save()
      ctx.globalAlpha = Math.min(1, p * 4) * k
      if (stark && coming && p > 0.2 && p < 1) {
        ctx.beginPath()
        ctx.arc(px, py, radius + 4 + 18 * ((p - 0.2) / 0.8), 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(255,255,255,${0.6 * ((1 - p) / 0.8)})`
        ctx.lineWidth = 2
        ctx.stroke()
      }
      const newest = stark && i === count - 1 && p >= 1 ? 5 + 4 * Math.sin(time * 2.2) : 0
      ctx.beginPath()
      ctx.arc(px, py, radius, 0, Math.PI * 2)
      ctx.shadowColor = 'rgba(143,216,251,0.95)'
      ctx.shadowBlur = (stark ? 8 + newest + 22 * flash : 0) * dpr
      if (s === 0) {
        ctx.fillStyle = '#fff'
        ctx.fill()
      } else {
        ctx.fillStyle = '#041a2e'
        ctx.fill()
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 2.4
        ctx.stroke()
      }
      ctx.restore()
    }
  }
}

type BuehneProps = {
  anzahl: number
  probe: number | null
  verlauf: number
  setProbe: (anzahl: number | null) => void
  waehleAnzahl: (anzahl: number) => void
  waehleVerlauf: (verlauf: number) => void
}

/** Die Bühne. Eigene Komponente, weil sie Werkzeuge des Rahmens braucht (Erklären, Markierung der Szene). */
const Buehne = ({ anzahl, probe, verlauf, setProbe, waehleAnzahl, waehleVerlauf }: BuehneProps) => {
  const { explain, explained, taskIndex } = useFrame()
  const mark = useTarget()
  const count = probe ?? anzahl
  const anim = useRef<Anim>({
    t: -1,
    drop: [WERTE[0].map(() => 0), WERTE[1].map(() => 0)],
    land: [WERTE[0].map(() => -1), WERTE[1].map(() => -1)],
    kraft: [BLASS, 1],
    line: 0,
    lineV: -1,
    beam: 0,
  })
  const hellSpiel = explained === 'spielraum'
  const chart = useCanvas((ctx, width, height, time) =>
    drawChart(ctx, width, height, time, anim.current, count, verlauf, hellSpiel),
  )
  const zeig = (id: string, klasse: string) => ({
    ...explain(id),
    className: cls(klasse, explained === id && 'is-explained'),
  })

  /** Maus über der Schiene: Der Griff folgt, die Messungen erscheinen bis zum Griff (Vorschau). */
  const zeigeSchiene = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return
    const input = event.currentTarget.querySelector('input')
    if (!input) return
    const box = input.getBoundingClientRect()
    if (box.width <= 0) return
    setProbe(Math.round(1 + clamp01((event.clientX - box.left) / box.width) * (ANZAHL - 1)))
  }

  return (
    <div className="b7-verlauf3">
      <div className="b6-viz b7-verlauf3-pic">
        <p className="b7-verlauf3-key">
          <span {...zeig('messwert', 'b7-verlauf3-teil is-axis')}>{T.achse}</span>
          <span {...zeig('spielraum', 'b7-verlauf3-teil is-spiel')}>{T.spielraum}</span>
        </p>
        <canvas ref={chart} aria-hidden="true" />
        <p {...zeig('zeitachse', 'b7-verlauf3-when')}>
          <span className="b6-sr">{T.zeitachse}</span>
          {T.when.map((label, index) => (
            <span key={label} className={index < count ? 'is-on' : undefined}>
              {label}
            </span>
          ))}
        </p>
        <p className="b7-verlauf3-schema">{T.schema}</p>
      </div>
      <div className="b7-verlauf3-bedienung">
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Zeigen/Klicken auf die Schiene ist die Abkürzung; bedient wird der Regler darin (input type=range, Tastatur) */}
        <div
          className="b7-verlauf3-schiene"
          onPointerMove={zeigeSchiene}
          onPointerLeave={() => setProbe(null)}
          onClick={() => {
            if (probe !== null) waehleAnzahl(probe)
          }}
        >
          <Range
            label={T.schiene.k}
            min={1}
            max={ANZAHL}
            value={count}
            onChange={waehleAnzahl}
            low={T.schiene.low}
            high={T.schiene.high}
            valueText={T.schiene.werte[count - 1]}
            target={taskIndex === 0 || taskIndex === 1 ? taskIndex : undefined}
          />
        </div>
        <div className="b7-verlauf3-wahl" role="group" aria-label={T.verlaufK}>
          {T.verlaeufe.map((name, index) => (
            <button
              key={name}
              type="button"
              className={cls('b6-btn is-quiet b7-verlauf3-knopf', index === 1 && 'is-ring')}
              aria-pressed={verlauf === index}
              {...mark(index === 0 ? 2 : 3)}
              onClick={() => waehleVerlauf(index)}
            >
              <i aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Satz zur Stellung (Verlauf × Zahl der Messungen). */
const stellung = (verlauf: number, anzahl: number): string =>
  anzahl <= 2
    ? T.saetze.gemeinsam[anzahl - 1]
    : (verlauf === 0 ? T.saetze.a : T.saetze.b)[anzahl - 3]

export const Verlauf3 = ({ ui }: { ui: FrameUi }) => {
  const [verlauf, setVerlauf] = useState(RUHE.v)
  const [anzahl, setAnzahl] = useState(RUHE.n)
  /** Vorschau beim Zeigen auf die Schiene (nur Maus). */
  const [probe, setProbe] = useState<number | null>(null)
  /** Von Hand gestellt? Dann steht im Satzfeld der Satz zur Stellung, sonst der Satz des Schritts. */
  const [hand, setHand] = useState(false)

  const zeige = (index: number) => {
    setVerlauf(SCHRITTE[index].v)
    setAnzahl(SCHRITTE[index].n)
    setHand(false)
  }
  const waehleAnzahl = (wert: number) => {
    setAnzahl(Math.max(1, Math.min(ANZAHL, wert)))
    setHand(true)
  }
  const waehleVerlauf = (wert: number) => {
    setVerlauf(wert)
    setHand(true)
  }
  const scenes: Scene[] = T.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: schritt.text,
    run: () => zeige(index),
  }))

  const schritt = SCHRITTE.findIndex((s) => s.v === verlauf && s.n === anzahl)
  const say =
    probe !== null
      ? stellung(verlauf, probe)
      : !hand && schritt >= 0
        ? T.schritte[schritt].text
        : stellung(verlauf, anzahl)
  const sayKey =
    probe !== null
      ? `p${verlauf}-${probe}`
      : !hand && schritt >= 0
        ? `s${schritt}`
        : `h${verlauf}-${anzahl}`

  return (
    <Frame
      name="verlauf3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={say}
      sayKey={sayKey}
      learn={T.learn}
      terms={T.terms}
      level={T.level}
      cap={T.cap}
      deep={T.deep}
      animated
      onReset={() => {
        setProbe(null)
        zeige(0)
      }}
    >
      <Buehne
        anzahl={anzahl}
        probe={probe}
        verlauf={verlauf}
        setProbe={setProbe}
        waehleAnzahl={waehleAnzahl}
        waehleVerlauf={waehleVerlauf}
      />
    </Frame>
  )
}
