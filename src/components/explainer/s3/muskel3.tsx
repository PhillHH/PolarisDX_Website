/**
 * Runde 6, Fassung 3 — Vertiefung „Erinnert sich der Muskel?" (Kapitel 4, Regal unter dem Lebensstil-Labor).
 * Kopie von bausteine/muscle.tsx, geändert nach Drehbuch 04a („Vertiefungs-Exponate"):
 *   – Die Achse heißt „Muskelmasse" (nicht mehr „Kraft des Muskels"). Das zweite Training steigt GLEICH steil
 *     wie das erste; darüber öffnet sich im vierten Schritt ein gestrichelter Fächer „schneller?" mit
 *     Fragezeichen-Marke (offen). Die bisherige, steilere zweite Kurve ist entfallen.
 *   – Bedienung: Halte-Leiste mit vier Abschnitten (Vorher · Erstes Training · Pause · Zweites Training).
 *     Zeigen (Maus) = Vorschau in Faser und Kurve, Klick, Tipp oder Enter hält fest. Die Vorführung läuft
 *     über die Szenen des Rahmens. Keine Aufgaben, kein wechselnder Hauptknopf mehr.
 *   – Zeigbar (Erklärung legt sich über den Satz): Legende „Klebezettel", Legende „freie Stelle",
 *     Kurve „Muskelmasse", Fragezeichen-Marke, Schild „Und die Kraft?". Die kleinen Zettel in der Faser
 *     sind reine Zier.
 *   – In der Pause sitzen zwei der vier gelösten Zettel wieder; zwei Stellen bleiben frei und sind hell umrandet.
 *   – „Muskelgedächtnis" steht nur noch klein als Fachwort mit dem Zusatz „umstritten".
 *
 * Bild in zwei Ebenen (zwei Canvas, reine Zier). Beide folgen g (0 … 3: wie weit die Kurve gezeichnet ist),
 * das dem gezeigten Abschnitt weich hinterherläuft. Steht die Zeit (Bewegung angehalten oder reduziert),
 * springt g aufs Ziel: Das Standbild zeigt immer den Endzustand. Schema ohne Messwerte.
 */
import { useRef, useState, type PointerEvent as ZeigerEreignis } from 'react'
import { Frame, type FrameUi, type Scene, type Term } from '../frame'
import { useCanvas, useFrame, usePreview, useTarget } from '../werkzeug'
import { StufeMarke, type Stufe } from '../belege'
import { useBeleg } from '../quellen'
import { Text } from '../text'
import { teil } from '../inhalt'

type Abschnitt = { name: string; satz: string; stufe?: Stufe }
export type Muskel3Texte = {
  title: string
  shows: string
  /** Name der Halte-Leiste (für Vorleseprogramme). */
  abschnitteK: string
  /** Vier Abschnitte = vier Szenen: Name (Knopf, Filmleiste) und ganzer Satz mit Quellen-Marken. */
  abschnitte: Abschnitt[]
  keyNote: string
  keyFree: string
  achseMasse: string
  achseZeit: string
  /** Wort am gestrichelten Fächer. */
  faecher: string
  kraft: { name: string; stufe: Stufe }
  schema: string
  fachwort: string
  learn: string
  explainHint: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: { title: string; body: string[] }
}
const T = teil<Muskel3Texte>('regal', 'muskel3')

type Zeigen = (wert: number) => {
  onPointerEnter: (event: ZeigerEreignis) => void
  onPointerLeave: (event: ZeigerEreignis) => void
}

const BLUE = '#8fd8fb'
const ORANGE = '#f59e0b'
const YELLOW = '#fffbeb'

/** Muskelmasse im Schema (0 … 1): am Anfang, nach dem ersten Training, nach der Pause. */
const START = 0.12
const PEAK = 0.72
const REST = 0.18
/** Ende des zweiten Trainings: gleicher Anstieg wie beim ersten Mal, nur von REST aus. */
const END = REST + (PEAK - START)
/** Abschnitte je Sekunde beim Zeichnen (mindestens); zurück geht es schneller. */
const DRAW = 0.7
const REWIND = 5
/** Letzter Abschnitt: zweites Training. */
const LAST = 3
/** Richtung je Abschnitt (Pfeil und Farbe am Knopf): mehr Muskelmasse, weniger Muskelmasse. */
const RICHTUNG: Array<'more' | 'less' | null> = [null, 'more', 'less', 'more']

/** Zahl der Linien im Bündel der Faser. */
const FIBERS = 9
/** Lage der sieben Klebezettel entlang der Faser (0 … 1). */
const NOTES = [0.17, 0.28, 0.39, 0.5, 0.61, 0.72, 0.83]
/** Ab welcher Stelle g sich der Zettel löst; 9 heißt: Dieser Zettel bleibt sitzen. */
const LOOSE_AT = [9, 0.42, 9, 0.24, 0.78, 9, 0.6]
/** Diese zwei Zettel sitzen in der Pause wieder und lösen sich im zweiten Training erneut. */
const BACK = [1, 4]
const BACK_FROM = 1.45
const BACK_UNTIL = 2.35
/** Rand der Kurve links und rechts; oben Platz für die Fragezeichen-Marke über dem Fächer. */
const PAD = 12
const TOP = 34

const clamp01 = (u: number) => Math.max(0, Math.min(1, u))
const smooth = (u: number) => u * u * (3 - 2 * u)
/** Form eines Trainings-Anstiegs (für beide Trainings gleich). */
const shape = (u: number) => 0.6 * clamp01(u) + 0.4 * smooth(clamp01(u))

/** Muskelmasse an der Stelle g. Erstes und zweites Training steigen gleich steil; die Pause fällt fast bis zum Anfang. */
const masse = (g: number): number => {
  if (g <= 1) return START + (PEAK - START) * shape(g)
  if (g <= 2) return PEAK - (PEAK - REST) * smooth(g - 1)
  return REST + (PEAK - START) * shape(g - 2)
}
const isLoose = (index: number, g: number) =>
  BACK.includes(index)
    ? (g >= LOOSE_AT[index] && g < BACK_FROM) || g >= BACK_UNTIL
    : g >= LOOSE_AT[index]

type Clock = { t: number; g: number }
type FiberAnim = Clock & { live: number; off: number[] }

/**
 * Führt g weich zum Ziel und gibt den Zeitschritt zurück. Steht die Zeit (erstes Bild, Bewegung aus,
 * Neuzeichnen ohne laufende Uhr), springt g aufs Ziel. Weite Sprünge (Vorschau) laufen schneller.
 */
const follow = (clock: Clock, target: number, time: number): number => {
  const dt = clock.t < 0 ? 0 : time - clock.t
  clock.t = time
  if (dt <= 0) clock.g = target
  else if (clock.g < target)
    clock.g = Math.min(target, clock.g + dt * Math.max(DRAW, (target - clock.g) * 1.4))
  else clock.g = Math.max(target, clock.g - dt * REWIND)
  return dt
}

/** Ebene 1: die Muskelfaser mit ihren Klebezetteln. */
const drawFiber = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  a: FiberAnim,
  phase: number,
) => {
  const dt = follow(a, phase, time)
  const still = dt <= 0
  // In den Trainings hell und bewegt, sonst ruhig.
  const liveTarget = phase === 1 || phase === LAST ? 1 : 0.15
  a.live = still ? liveTarget : a.live + (liveTarget - a.live) * Math.min(1, dt * 2.5)
  for (let index = 0; index < NOTES.length; index++) {
    const target = isLoose(index, a.g) ? 1 : 0
    if (still) a.off[index] = target
    else if (a.off[index] < target) a.off[index] = Math.min(1, a.off[index] + dt / 1.1)
    else a.off[index] = Math.max(0, a.off[index] - dt / 0.7)
  }

  const dpr = ctx.getTransform().a || 1
  const strength = clamp01((masse(a.g) - START) / (END - START))
  const left = Math.max(10, width * 0.04)
  const span = width - 2 * left
  const middle = height * 0.6
  // Halbe Dicke in der Mitte: wächst mit der Muskelmasse; im Training pumpt die Faser ganz leicht.
  const half =
    Math.min(height * 0.25, 44) *
    (0.36 + 0.64 * strength) *
    (1 + 0.05 * a.live * Math.sin(time * 2.4))
  const steps = Math.max(24, Math.round(span / 8))
  /** Bauch der Faser: in der Mitte dick, an den Enden schmal. */
  const belly = (u: number) => 0.12 + 0.88 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 1.3)
  /** Mittellinie, leicht geschwungen. */
  const axis = (u: number) => middle + Math.sin(u * Math.PI * 2 + 0.4) * height * 0.035
  const lineY = (u: number, j: number) => {
    const k = -1 + (2 * j) / (FIBERS - 1)
    return (
      axis(u) +
      k * half * belly(u) +
      Math.sin(u * 9 + time * 1.4 + j * 1.3) * (0.4 + 0.9 * a.live) * belly(u)
    )
  }

  ctx.globalAlpha = 1
  ctx.setLineDash([])
  ctx.shadowBlur = 0
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Sehnen: Die Faser läuft an beiden Enden aus dem Bild.
  ctx.beginPath()
  ctx.moveTo(0, axis(0))
  ctx.lineTo(left, axis(0))
  ctx.moveTo(left + span, axis(1))
  ctx.lineTo(width, axis(1))
  ctx.strokeStyle = 'rgba(255,255,255,0.3)'
  ctx.lineWidth = 2
  ctx.stroke()

  // Körper der Faser: Fläche zwischen der obersten und der untersten Linie.
  ctx.beginPath()
  ctx.moveTo(left, lineY(0, 0))
  for (let i = 1; i <= steps; i++) ctx.lineTo(left + (i / steps) * span, lineY(i / steps, 0))
  for (let i = steps; i >= 0; i--)
    ctx.lineTo(left + (i / steps) * span, lineY(i / steps, FIBERS - 1))
  ctx.closePath()
  ctx.fillStyle = `rgba(143,216,251,${0.05 + 0.13 * strength})`
  ctx.fill()

  // Feine Querstreifen, wie sie ein Muskel unter dem Mikroskop zeigt.
  const bands = Math.max(8, Math.round(span / 14))
  ctx.beginPath()
  for (let i = 1; i < bands; i++) {
    const u = i / bands
    const reach = half * belly(u)
    ctx.moveTo(left + u * span, axis(u) - reach)
    ctx.lineTo(left + u * span, axis(u) + reach)
  }
  ctx.strokeStyle = `rgba(255,255,255,${0.05 + 0.08 * strength})`
  ctx.lineWidth = 1
  ctx.stroke()

  // Das Bündel: mit der Muskelmasse weiter auseinander, heller und mit mehr Lichtschein.
  ctx.shadowColor = 'rgba(143,216,251,0.9)'
  ctx.shadowBlur = (2 + 12 * strength) * dpr
  ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.5 * strength})`
  ctx.lineWidth = 1.2 + 0.9 * strength
  ctx.beginPath()
  for (let j = 0; j < FIBERS; j++) {
    ctx.moveTo(left, lineY(0, j))
    for (let i = 1; i <= steps; i++) ctx.lineTo(left + (i / steps) * span, lineY(i / steps, j))
  }
  ctx.stroke()

  // Lichtpunkte, die im Training durch die Faser wandern.
  ctx.shadowColor = BLUE
  ctx.shadowBlur = 10 * dpr
  for (let j = 0; j < FIBERS; j += 2) {
    const u = (time * (0.11 + 0.03 * (j % 3)) + j * 0.37) % 1
    const shine = a.live * Math.sin(Math.PI * u)
    if (shine < 0.03) continue
    ctx.beginPath()
    ctx.arc(left + u * span, lineY(u, j), 1.6 + strength, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255,255,255,${0.85 * shine})`
    ctx.fill()
  }
  ctx.shadowBlur = 0

  // Klebezettel: sitzen auf der Faser, lösen sich, schweben weg. Wo einer saß, bleibt ein Umriss (freie Stelle).
  // In der Pause sind die freien Stellen zusätzlich hell umrandet.
  const pauseLight = smooth(clamp01(1 - Math.abs(a.g - 2) / 0.7))
  const size = Math.max(11, Math.min(18, width * 0.05, height * 0.085))
  const h = size / 2
  const fold = size * 0.3
  NOTES.forEach((u, index) => {
    const x = left + u * span
    const seat = axis(u) - half * belly(u) - h - 3
    const off = a.off[index]
    if (off > 0.02) {
      const show = smooth(clamp01(off / 0.6))
      ctx.save()
      ctx.globalAlpha = 0.85 * show
      ctx.setLineDash([3, 3])
      ctx.strokeStyle = YELLOW
      ctx.lineWidth = 1.3
      ctx.strokeRect(x - h, seat - h, size, size)
      if (pauseLight > 0.02) {
        ctx.setLineDash([])
        ctx.globalAlpha = pauseLight * show
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.5
        ctx.shadowColor = '#ffffff'
        ctx.shadowBlur = 10 * dpr
        ctx.strokeRect(x - h - 3, seat - h - 3, size + 6, size + 6)
      }
      ctx.restore()
    }
    if (off < 0.98) {
      const lift = 1 - (1 - off) * (1 - off)
      const rise = Math.max(8, Math.min(size * 3.2, seat - size))
      const side = index % 2 === 0 ? 1 : -1
      ctx.save()
      ctx.translate(x + side * lift * size * 0.9, seat - lift * rise)
      // Jeder Zettel sitzt ein wenig schief (feste Folge, kein Zufall) und dreht sich beim Wegschweben.
      ctx.rotate((((index * 5 + 3) % 7) - 3) * 0.045 + side * lift * 0.5)
      ctx.scale(1 - 0.3 * lift, 1 - 0.3 * lift)
      ctx.globalAlpha = 1 - smooth(clamp01((off - 0.25) / 0.65))
      ctx.shadowColor = YELLOW
      ctx.shadowBlur = (7 + 14 * Math.sin(Math.PI * off)) * dpr
      ctx.fillStyle = YELLOW
      ctx.beginPath()
      ctx.moveTo(-h, -h)
      ctx.lineTo(h, -h)
      ctx.lineTo(h, h - fold)
      ctx.lineTo(h - fold, h)
      ctx.lineTo(-h, h)
      ctx.closePath()
      ctx.fill()
      // umgeknickte Ecke
      ctx.shadowBlur = 0
      ctx.fillStyle = 'rgba(4,26,46,0.3)'
      ctx.beginPath()
      ctx.moveTo(h, h - fold)
      ctx.lineTo(h - fold, h - fold)
      ctx.lineTo(h - fold, h)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  })
}

/** Ebene 2: die Kurve „Muskelmasse" mit laufendem Leuchtpunkt und dem offenen Fächer über dem zweiten Training. */
const drawCurve = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  a: Clock,
  phase: number,
) => {
  follow(a, phase, time)
  const g = a.g
  const dpr = ctx.getTransform().a || 1
  const bottom = height - 10
  const plot = width - 2 * PAD
  const x = (at: number) => PAD + (at / 3) * plot
  const y = (value: number) => bottom - value * (bottom - TOP)

  ctx.globalAlpha = 1
  ctx.setLineDash([])
  ctx.shadowBlur = 0
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Der mittlere Abschnitt (Pause) ist leicht abgesetzt; dazu die zwei Trennlinien der Abschnitte.
  ctx.fillStyle = 'rgba(255,255,255,0.05)'
  ctx.fillRect(x(1), TOP - 10, plot / 3, bottom - TOP + 10)
  ctx.save()
  ctx.setLineDash([3, 4])
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(x(1), TOP - 10)
  ctx.lineTo(x(1), bottom)
  ctx.moveTo(x(2), TOP - 10)
  ctx.lineTo(x(2), bottom)
  ctx.stroke()
  ctx.restore()

  // Achsen mit Pfeilspitzen: nach oben die Muskelmasse, nach rechts die Zeit.
  ctx.beginPath()
  ctx.moveTo(PAD, TOP - 12)
  ctx.lineTo(PAD, bottom)
  ctx.lineTo(width - 3, bottom)
  ctx.moveTo(PAD - 4, TOP - 6)
  ctx.lineTo(PAD, TOP - 12)
  ctx.lineTo(PAD + 4, TOP - 6)
  ctx.moveTo(width - 9, bottom - 4)
  ctx.lineTo(width - 3, bottom)
  ctx.lineTo(width - 9, bottom + 4)
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // Der offene Fächer „schneller?": gestrichelte, steilere Wege über dem tatsächlichen Anstieg.
  const fan = smooth(clamp01((g - 2.2) / 0.7))
  if (fan > 0.01) {
    const px = x(2)
    const py = y(REST)
    const tips = [2.5, 2.7, 2.88].map((at): [number, number] => [x(at), y(1)])
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(px, py)
    ctx.lineTo(tips[0][0], tips[0][1])
    ctx.lineTo(x(3), y(1))
    ctx.lineTo(x(3), y(masse(3)))
    for (let at = 3; at > 2; at -= 0.04) ctx.lineTo(x(at), y(masse(at)))
    ctx.closePath()
    ctx.fillStyle = `rgba(255,255,255,${(0.07 * fan).toFixed(3)})`
    ctx.fill()
    ctx.setLineDash([4, 5])
    ctx.lineWidth = 1.4
    ctx.strokeStyle = `rgba(255,255,255,${(0.6 * fan).toFixed(3)})`
    ctx.beginPath()
    for (const [tx, ty] of tips) {
      ctx.moveTo(px, py)
      ctx.lineTo(px + (tx - px) * fan, py + (ty - py) * fan)
    }
    ctx.stroke()
    ctx.restore()
  }

  if (g > 0.001) {
    // Fläche unter der Kurve, soweit sie schon gezeichnet ist.
    ctx.beginPath()
    ctx.moveTo(x(0), bottom)
    for (let at = 0; at < g; at += 0.03) ctx.lineTo(x(at), y(masse(at)))
    ctx.lineTo(x(g), y(masse(g)))
    ctx.lineTo(x(g), bottom)
    ctx.closePath()
    const shade = ctx.createLinearGradient(0, TOP, 0, bottom)
    shade.addColorStop(0, 'rgba(255,255,255,0.14)')
    shade.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = shade
    ctx.fill()

    // Die Kurve, Abschnitt für Abschnitt: steigend blau (mehr Muskelmasse), fallend orange (weniger).
    ctx.lineWidth = 2.6
    ctx.shadowBlur = 10 * dpr
    for (let section = 0; section < 3 && g > section; section++) {
      const end = Math.min(g, section + 1)
      const color = section === 1 ? ORANGE : BLUE
      ctx.beginPath()
      ctx.moveTo(x(section), y(masse(section)))
      for (let at = section + 0.025; at < end; at += 0.025) ctx.lineTo(x(at), y(masse(at)))
      ctx.lineTo(x(end), y(masse(end)))
      ctx.strokeStyle = color
      ctx.shadowColor = color
      ctx.stroke()
    }
    ctx.shadowBlur = 0
  }

  // Laufender Leuchtpunkt an der Spitze der Kurve (weiches Licht, kein Griff zum Ziehen).
  const headX = x(g)
  const headY = y(masse(g))
  const halo = ctx.createRadialGradient(
    headX,
    headY,
    0,
    headX,
    headY,
    13 + 2 * Math.sin(time * 2.4),
  )
  halo.addColorStop(0, 'rgba(255,255,255,0.38)')
  halo.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(headX, headY, 15, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(headX, headY, 4.2, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.shadowColor = g > 1 && g <= 2 ? ORANGE : BLUE
  ctx.shadowBlur = 14 * dpr
  ctx.fill()
  ctx.shadowBlur = 0
}

/** Stufe als drei Punkte (Zier) mit dem Wort für Vorleseprogramme. */
const Punkte = ({ stufe }: { stufe: Stufe }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className="b7-muskel3-punkte">
      <span aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= voll ? 'is-on' : undefined} />
        ))}
      </span>
      <span className="b6-sr">{ui.stufen[stufe]}</span>
    </span>
  )
}

/** Satz zum gezeigten Abschnitt: ganzer Satz mit Quellen-Marken, dahinter die Stufe als Wort. */
const Satz = ({ abschnitt }: { abschnitt: Abschnitt }) => (
  <>
    <Text>{abschnitt.satz}</Text>
    {abschnitt.stufe ? (
      <>
        {' '}
        <StufeMarke stufe={abschnitt.stufe} />
      </>
    ) : null}
  </>
)

type BuehneProps = {
  /** Abschnitt, den das Bild zeigt (Vorschau beim Zeigen, sonst der festgehaltene). */
  gezeigt: number
  fest: number
  zeigen: Zeigen
  waehle: (index: number) => void
}

/** Die Bühne. Eigene Komponente, weil sie Werkzeuge des Rahmens braucht (Erklären, Markierung der Szene). */
const Buehne = ({ gezeigt, fest, zeigen, waehle }: BuehneProps) => {
  const { explain, explained } = useFrame()
  const mark = useTarget()
  const fiberAnim = useRef<FiberAnim>({ t: -1, g: 0, live: 0, off: NOTES.map(() => 0) })
  const curveAnim = useRef<Clock>({ t: -1, g: 0 })
  const fiber = useCanvas((ctx, width, height, time) =>
    drawFiber(ctx, width, height, time, fiberAnim.current, gezeigt),
  )
  const curve = useCanvas((ctx, width, height, time) =>
    drawCurve(ctx, width, height, time, curveAnim.current, gezeigt),
  )
  /** Zeigbares Bildteil: Erklärung beim Zeigen oder Antippen, heller Rahmen, solange es erklärt wird. */
  const zeig = (id: string, klasse: string) => ({
    ...explain(id),
    className: [klasse, explained === id ? 'is-explained' : ''].filter(Boolean).join(' '),
  })

  return (
    <div className="b7-muskel3">
      <div className="b6-viz b7-muskel3-pic">
        <div className="b7-muskel3-faser">
          <p className="b7-muskel3-zeile">
            <span {...zeig('klebezettel', 'b7-muskel3-key is-note')}>{T.keyNote}</span>
            <span {...zeig('frei', 'b7-muskel3-key is-free')}>{T.keyFree}</span>
          </p>
          <canvas ref={fiber} aria-hidden="true" />
        </div>
        <div className="b7-muskel3-kurve">
          <p className="b7-muskel3-zeile">
            <span {...zeig('kurve', 'b7-muskel3-key is-up')}>{T.achseMasse}</span>
            <span {...zeig('kraft', 'b7-muskel3-key is-kraft')}>
              {T.kraft.name}
              <Punkte stufe={T.kraft.stufe} />
            </span>
          </p>
          <div className="b7-muskel3-plot">
            <canvas ref={curve} aria-hidden="true" />
            <span className="b7-muskel3-schema">{T.schema}</span>
            <span className="b7-muskel3-zeit">{T.achseZeit}</span>
            {/* Fächer und Marke gibt es erst im zweiten Training; die Marke liegt frei über der Kurve (nichts rückt). */}
            {gezeigt === LAST ? (
              <span {...zeig('frage', 'b7-muskel3-frage')}>
                <i aria-hidden="true">?</i>
                <span>{T.faecher}</span>
              </span>
            ) : null}
          </div>
          <div className="b7-muskel3-leiste" role="group" aria-label={T.abschnitteK}>
            {T.abschnitte.map((abschnitt, index) => {
              const richtung = RICHTUNG[index]
              return (
                <button
                  key={abschnitt.name}
                  type="button"
                  className={[
                    'b6-btn is-quiet b7-muskel3-ab',
                    gezeigt === index ? 'is-gezeigt' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-pressed={fest === index}
                  {...zeigen(index)}
                  {...mark(index)}
                  onClick={() => waehle(index)}
                >
                  {/* Pfeil und Name in EINER Zeile Text: So bricht der Name am Telefon sauber um. */}
                  <span>
                    {richtung ? (
                      <span className={`b7-muskel3-pfeil is-${richtung}`} aria-hidden="true">
                        {richtung === 'more' ? '↑' : '↓'}{' '}
                      </span>
                    ) : null}
                    {abschnitt.name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <p className="b7-muskel3-fach">{T.fachwort}</p>
      </div>
    </div>
  )
}

export const Muskel3 = ({ ui }: { ui: FrameUi }) => {
  /** Festgehaltener Abschnitt: 0 Vorher · 1 Erstes Training · 2 Pause · 3 Zweites Training. */
  const [fest, setFest] = useState(0)
  const [gezeigt, zeigen] = usePreview(fest)
  const scenes: Scene[] = T.abschnitte.map((abschnitt, index) => ({
    label: abschnitt.name,
    text: abschnitt.satz,
    run: () => setFest(index),
  }))

  return (
    <Frame
      name="muskel3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={<Satz abschnitt={T.abschnitte[gezeigt]} />}
      sayKey={gezeigt}
      learn={T.learn}
      terms={T.terms}
      explainHint={T.explainHint}
      level={T.level}
      cap={T.cap}
      deep={T.deep}
      animated
      onReset={() => setFest(0)}
    >
      <Buehne gezeigt={gezeigt} fest={fest} zeigen={zeigen} waehle={setFest} />
    </Frame>
  )
}
