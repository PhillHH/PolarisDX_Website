/**
 * Runde 6, Fassung 3 — Vertiefung „Botenstoffe: Organe sprechen miteinander" (Kapitel 4, Regal unter dem
 * Lebensstil-Labor). Kopie von bausteine/exer.tsx, geändert nach Drehbuch 04a („Vertiefungs-Exponate"):
 *   – Drei Organe als echte Knöpfe: Muskel (Bild muskel), Leber (Bild leber), Fettgewebe. „Andere Organe"
 *     ist entfallen (das Herz steht in Zeile 2 beim Muskel). Die Wörter „Absender" und „Empfänger" stehen
 *     nirgends mehr auf der Seite; die Gruppen heißen „Organe", „Blut", „Wohin sie gelangen".
 *   – Vier Ziele als Anzeigen (zeigbar, keine Knöpfe): Stoffwechsel, Gefäße, Abwehr, Gehirn. Die Wege zur
 *     Abwehr sind dünn durchgezogen (●●○), zu Stoffwechsel, Gefäßen und Gehirn gestrichelt (●○○), die Lampe
 *     trägt dort eine Fragezeichen-Marke.
 *   – Unten fest das zeigbare Schild „Vier untersuchte Botenstoffe".
 *   – Eine Vorschau ist ein Zustand, kein Feuerwerk: kein Schwall mehr. Wechselt das Zeigen, blendet die alte
 *     Wirkung in 0,15 s aus; die neue wächst vom Knopf her (die Punkte fließen rund 1,8 s bis ans Ziel).
 *   – Vorführung über die Szenen des Rahmens: Muskel (Punkte fließen ins Blut) → Leber (weitere Punkte) →
 *     Ganzer Körper (die Punkte erreichen alle vier Ziele, die Abwehr leuchtet, die Fragezeichen pulsieren).
 *   – Zeigen auf ein Organ = Vorschau, Klick oder Tipp hält fest. Dann steht im Satzfeld der Satz zum Organ
 *     mit Zeile 2 und Stufe.
 * Das Canvas liegt hinter allem und zeichnet Wege, Blut und wandernde Punkte (reine Zier). Die Lage der
 * Knöpfe und Lampen wird am Aufbau gemessen. Steht die Bewegung, gilt sofort der Endzustand.
 * Das Bild zeigt bewusst NICHT, welches Organ welchen Botenstoff bildet.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ZeigerEreignis,
} from 'react'
import { Frame, Icon, type FrameUi, type IconName, type Scene, type Term } from '../frame'
import { isMotionOn, useCanvas, useFrame, useMotion, usePreview, useTarget } from '../werkzeug'
import { StufeMarke, type Stufe } from '../belege'
import { useBeleg } from '../quellen'
import { Text } from '../text'
import { teil } from '../inhalt'

type Organ = { id: string; name: string; satz: string; stufe: Stufe; zeile2: string }
type Ziel = { id: string; name: string; stufe: Stufe }
export type Botenstoffe3Texte = {
  title: string
  shows: string
  /** Drei Szenen: Name und ganzer Satz mit Quellen-Marken. */
  schritte: Array<{ name: string; satz: string; stufe: Stufe }>
  organeK: string
  blutK: string
  zieleK: string
  /** Drei Organe (Knöpfe); Satz, Stufe und Zeile 2 stehen im Satzfeld, solange das Organ gezeigt oder gewählt ist. */
  organe: Organ[]
  /** Vier Ziele; `id` verbindet die Lampe mit ihrer Erklärung in `terms`. */
  ziele: Ziel[]
  /** Für Vorleseprogramme: Zustand einer Lampe, sobald Botenstoffe ankommen. */
  erreicht: string
  schild: string
  learn: string
  explainHint: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: { title: string; body: string[] }
}
const T = teil<Botenstoffe3Texte>('regal', 'botenstoffe3')

const ORGAN_BILD: IconName[] = ['muskel', 'leber', 'tropfen']
const ZIEL_BILD: IconName[] = ['energie', 'kreislauf', 'abwehr', 'gehirn']
/** Ziele mit offener Wirkung (●○○): Weg gestrichelt, Lampe mit Fragezeichen. Die Abwehr (●●○) ist dünn durchgezogen. */
const OFFEN = [true, true, false, true]

/** Was gezeigt wird: ein Schritt der Vorführung oder ein Organ, das jemand gewählt hat. */
type Wahl = { art: 'schritt' | 'organ'; n: number }
/** Was das Bild daraus macht: welche Organe senden, und ob die Punkte bis zu den Zielen fließen. */
type Zustand = { organe: number[]; weiter: boolean }
const SZENEN: Zustand[] = [
  { organe: [0], weiter: false },
  { organe: [0, 1], weiter: false },
  { organe: [0, 1], weiter: true },
]
const zustandVon = (wahl: Wahl): Zustand =>
  wahl.art === 'schritt' ? SZENEN[wahl.n] : { organe: [wahl.n], weiter: true }

type Zeigen = (wert: Wahl) => {
  onPointerEnter: (event: ZeigerEreignis) => void
  onPointerLeave: (event: ZeigerEreignis) => void
}

/** Anteil des Weges je Sekunde: Ein Punkt braucht vom Organ bis zum Ziel knapp zwei Sekunden. */
const SPEED = 0.55
/** Punkte je Weg im ruhigen Strom. */
const PER_WAY = 7
/** Ausblenden beim Wechsel (Sekunden). */
const FADE = 0.15
/** Wie eng die Wege in der Mitte zusammenlaufen (0 = ein einziger Strang, 1 = gar nicht). */
const SPREAD = 0.3
/** Länge der Bogen-Griffe als Anteil des halben Weges. */
const HANDLE = 0.56
/** Abstand der Wege vom Rand der Knöpfe und Lampen. */
const GAP = 3
/** Strichelung für „offen" und Farbe des Lichtscheins (weiß – Blau bleibt für „lauter" frei). */
const DASH = [4, 6]
const GLOW = 'rgba(255,255,255,0.9)'

type Pt = [number, number]
type Box = { x: number; y: number; w: number; h: number }
/** Gemessene Lage, in CSS-Pixeln ab der oberen linken Ecke des Canvas. */
type Geo = {
  /** true: Organe links, Ziele rechts. false: Organe oben, Ziele unten. */
  across: boolean
  ports: Pt[]
  /** ways[Organ][Ziel]: zwei Bögen hintereinander, als 14 Zahlen (7 Punkte). */
  ways: number[][][]
  /** Mitte und Radius des Lichtscheins dort, wo alle Wege zusammenlaufen (das Blut). */
  waist: [number, number, number]
}
/** Geglättete Werte des Bildes; steht die Bewegung, gilt sofort das Ziel. */
type Anim = {
  time: number
  reduced: boolean | null
  /** Je Organ: seit wann es sendet (Uhr des Bildes); Infinity = sendet nicht, −Infinity = schon immer. */
  on: number[]
  /** Je Organ: Helligkeit seiner Wege und Punkte, 0 … 1. */
  line: number[]
  /** Seit wann die Punkte über das Blut hinaus zu den Zielen fließen. */
  weiterAb: number
  /** 0 … 1: wie stark die zweite Hälfte der Wege zu sehen ist. */
  weiter: number
}
const freshAnim = (): Anim => ({
  time: -1,
  reduced: null,
  on: ORGAN_BILD.map(() => Infinity),
  line: ORGAN_BILD.map(() => 0),
  weiterAb: Infinity,
  weiter: 0,
})

const clamp = (value: number) => Math.max(0, Math.min(1, value))
const fract = (value: number) => value - Math.floor(value)
/** Zügig los, sanft ankommen. */
const ease = (value: number) => 1 - Math.pow(1 - clamp(value), 1.7)
const toward = (value: number, goal: number, step: number) =>
  value < goal ? Math.min(goal, value + step) : Math.max(goal, value - step)
/** Fester „Zufall" je Punkt (0 … 1): gleiche Eingabe, gleiche Zahl. So stimmt auch das Standbild. */
const rand = (n: number) => fract(Math.sin(n * 12.9898 + 4.1) * 43758.5453)
const white = (alpha: number) => `rgba(255,255,255,${clamp(alpha).toFixed(3)})`

/** Legt aus der gemessenen Lage die Wege fest: vom Organ in die Mitte (das Blut) und von dort zum Ziel. */
const plan = (from: Box[], to: Box[]): Geo | null => {
  if (!from.length || !to.length) return null
  const across = to[0].x >= from[0].x + from[0].w
  const ports = from.map(
    (b): Pt => (across ? [b.x + b.w + GAP, b.y + b.h / 2] : [b.x + b.w / 2, b.y + b.h + GAP]),
  )
  const doors = to.map((b): Pt => {
    const r = Math.min(b.w, b.h) / 2
    return across
      ? [b.x + b.w / 2 - r - GAP, b.y + b.h / 2]
      : [b.x + b.w / 2, b.y + b.h / 2 - r - GAP]
  })
  const main = across ? 0 : 1
  const side = 1 - main
  const start = Math.max(...ports.map((p) => p[main]))
  const end = Math.min(...doors.map((p) => p[main]))
  if (end - start < 24) return null
  const mid = (start + end) / 2
  const sides = [...ports, ...doors].map((p) => p[side])
  const low = Math.min(...sides)
  const high = Math.max(...sides)
  const centre = (low + high) / 2
  const ways = ports.map((s) =>
    doors.map((e) => {
      const lane = centre + ((s[side] + e[side]) / 2 - centre) * SPREAD
      const a = (mid - s[main]) * HANDLE
      const b = (e[main] - mid) * HANDLE
      const stations: Pt[] = [
        [s[main], s[side]],
        [s[main] + a, s[side]],
        [mid - a, lane],
        [mid, lane],
        [mid + b, lane],
        [e[main] - b, e[side]],
        [e[main], e[side]],
      ]
      const way: number[] = []
      for (const [m, c] of stations) way.push(across ? m : c, across ? c : m)
      return way
    }),
  )
  const radius = (high - low) * SPREAD * 0.5 + (end - start) * 0.22 + 14
  return { across, ports, ways, waist: [across ? mid : centre, across ? centre : mid, radius] }
}

/** Punkt auf einem Weg, `u` von 0 (Organ) über 0,5 (Blut) bis 1 (Ziel). */
const pointOn = (way: number[], u: number): Pt => {
  const second = u >= 0.5
  const t = second ? u * 2 - 1 : u * 2
  const o = second ? 6 : 0
  const s = 1 - t
  const a = s * s * s
  const b = 3 * s * s * t
  const c = 3 * s * t * t
  const d = t * t * t
  return [
    a * way[o] + b * way[o + 2] + c * way[o + 4] + d * way[o + 6],
    a * way[o + 1] + b * way[o + 3] + c * way[o + 5] + d * way[o + 7],
  ]
}

/** Fügt das Stück eines Weges von `from` bis `to` (0 … 1) in den laufenden Pfad ein. */
const traceRange = (ctx: CanvasRenderingContext2D, way: number[], from: number, to: number) => {
  if (to <= from) return
  const steps = Math.max(2, Math.ceil((to - from) * 40))
  const [x0, y0] = pointOn(way, from)
  ctx.moveTo(x0, y0)
  for (let n = 1; n <= steps; n++) {
    const [x, y] = pointOn(way, from + ((to - from) * n) / steps)
    ctx.lineTo(x, y)
  }
}

const drawFlow = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  a: Anim,
  geo: Geo | null,
  z: Zustand,
) => {
  if (a.reduced === null) a.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  /** Steht die Bewegung (oder ist es das erste Bild), gilt sofort der Endzustand. */
  const still = a.time < 0 || a.reduced || !isMotionOn()
  const dt = still ? 0 : Math.max(0, time - a.time)
  a.time = time

  // Zustand → geglättete Werte. Ein neues Organ wächst vom Knopf her; ein altes blendet in 0,15 s aus.
  for (let i = 0; i < a.line.length; i++) {
    const sendet = z.organe.includes(i)
    if (still) {
      a.line[i] = sendet ? 1 : 0
      a.on[i] = sendet ? -Infinity : Infinity
      continue
    }
    if (sendet && a.on[i] === Infinity) a.on[i] = time
    a.line[i] = toward(a.line[i], sendet ? 1 : 0, dt / (sendet ? 0.35 : FADE))
    if (!sendet && a.line[i] <= 0) a.on[i] = Infinity
  }
  if (still) {
    a.weiter = z.weiter ? 1 : 0
    a.weiterAb = z.weiter ? -Infinity : Infinity
  } else {
    if (z.weiter && a.weiterAb === Infinity) a.weiterAb = time
    a.weiter = toward(a.weiter, z.weiter ? 1 : 0, dt / (z.weiter ? 0.35 : FADE))
    if (!z.weiter && a.weiter <= 0) a.weiterAb = Infinity
  }
  if (!geo || width < 40 || height < 40) return

  const g = geo
  /** Gerätepixel je CSS-Pixel: Der Lichtschein (shadowBlur) rechnet in Gerätepixeln. */
  const k = ctx.canvas.width / width
  const size = g.across ? 1 : 0.85
  const active = Math.max(0, ...a.line)
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
  ctx.setLineDash([])
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Das Blut: weicher Lichtschein dort, wo alle Wege zusammenlaufen. Er wird heller, sobald ein Organ sendet.
  const breathe = still ? 0 : Math.sin(time * 0.9)
  const [wx, wy, wr] = g.waist
  const pool = ctx.createRadialGradient(wx, wy, 0, wx, wy, wr)
  pool.addColorStop(0, white(0.06 + 0.1 * active + 0.02 * breathe))
  pool.addColorStop(1, white(0))
  ctx.fillStyle = pool
  ctx.beginPath()
  ctx.arc(wx, wy, wr, 0, Math.PI * 2)
  ctx.fill()

  // Ruhende Wege: bis ins Blut durchgezogen; vom Blut zum Ziel gestrichelt (offen) oder dünn durchgezogen (Abwehr).
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (const row of g.ways) for (const way of row) traceRange(ctx, way, 0, 0.5)
  ctx.strokeStyle = white(0.15)
  ctx.stroke()
  for (const offen of [false, true]) {
    ctx.beginPath()
    for (const row of g.ways) {
      row.forEach((way, j) => {
        if (OFFEN[j] === offen) traceRange(ctx, way, 0.5, 1)
      })
    }
    ctx.setLineDash(offen ? DASH : [])
    ctx.strokeStyle = white(offen ? 0.13 : 0.16)
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Wege der sendenden Organe: Sie zeichnen sich vom Knopf her und leuchten dann.
  ctx.shadowColor = GLOW
  g.ways.forEach((row, i) => {
    const level = a.line[i]
    if (level <= 0.01) return
    const head = ease((time - a.on[i]) / 0.7)
    ctx.beginPath()
    for (const way of row) traceRange(ctx, way, 0, 0.5 * head)
    ctx.lineWidth = 1.8
    ctx.strokeStyle = white(0.6 * level)
    ctx.shadowBlur = 7 * k
    ctx.stroke()
    if (a.weiter <= 0.01) return
    const head2 = ease((time - Math.max(a.weiterAb, a.on[i] + 0.35)) / 0.7)
    if (head2 <= 0) return
    row.forEach((way, j) => {
      const offen = OFFEN[j]
      ctx.beginPath()
      traceRange(ctx, way, 0.5, 0.5 + 0.5 * head2)
      ctx.setLineDash(offen ? DASH : [])
      ctx.lineWidth = offen ? 1.4 : 1.3
      ctx.strokeStyle = white((offen ? 0.42 : 0.7) * level * a.weiter)
      ctx.shadowBlur = (offen ? 0 : 6) * k
      ctx.stroke()
    })
    ctx.setLineDash([])
  })
  ctx.shadowBlur = 0

  // Am sendenden Knopf: Lichtschein und ruhige Ringe, die sich vom Knopf lösen.
  g.ports.forEach(([x, y], i) => {
    const level = a.line[i]
    if (level <= 0.01) return
    const halo = ctx.createRadialGradient(x, y, 0, x, y, 34)
    halo.addColorStop(0, white(0.3 * level))
    halo.addColorStop(1, white(0))
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(x, y, 34, 0, Math.PI * 2)
    ctx.fill()
    if (still) return
    ctx.lineWidth = 1.5
    for (let ring = 0; ring < 2; ring++) {
      const age = fract(time * 0.5 + ring / 2)
      ctx.beginPath()
      ctx.arc(x, y, 5 + 24 * age, 0, Math.PI * 2)
      ctx.strokeStyle = white(0.45 * (1 - age) * level)
      ctx.stroke()
    }
  })

  /** Ein Botenstoff-Punkt mit Schweif. Quer zur Laufrichtung schwingt er leicht; an den Enden blendet er weich. */
  const dot = (
    way: number[],
    u: number,
    radius: number,
    alpha: number,
    glow: number,
    tail: number,
    sway: number,
  ) => {
    const fade = clamp(u / 0.05) * clamp((1 - u) / 0.04)
    for (let n = tail; n >= 0; n--) {
      const at = u - n * 0.013
      if (at <= 0) continue
      const [x, y] = pointOn(way, at)
      const swing = Math.sin(time * 2.2 + sway) * 2.4 * Math.sin(Math.PI * at)
      ctx.globalAlpha = alpha * fade * Math.pow(1 - n / (tail + 1), 2)
      ctx.shadowBlur = n === 0 ? glow * k : 0
      ctx.beginPath()
      ctx.arc(
        g.across ? x : x + swing,
        g.across ? y + swing : y,
        radius * (1 - (0.55 * n) / (tail + 1)),
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }
  ctx.fillStyle = '#fff'

  // Ruhiger Strom. Ein Punkt ist zu sehen, wenn er losging, während sein Organ sendete. Ohne „weiter" verblassen
  // die Punkte im Blut; mit „weiter" fließen sie zu den Zielen (zu den offenen blasser).
  g.ways.forEach((row, i) => {
    const level = a.line[i]
    if (level <= 0.01 || a.on[i] === Infinity) return
    row.forEach((way, j) => {
      const offen = OFFEN[j]
      for (let p = 0; p < PER_WAY; p++) {
        const id = i * 100 + j * 10 + p
        const u = fract(time * SPEED + (p + 0.7 * rand(id)) / PER_WAY + rand(i * 7 + j + 0.5))
        if (time - u / SPEED < a.on[i]) continue
        let alpha = 0.95 * level
        const late = u > 0.5
        if (late) {
          if (a.weiter <= 0.01 || time - (u - 0.5) / SPEED < a.weiterAb) continue
          alpha *= a.weiter * (offen ? 0.55 : 1)
        } else {
          alpha *= a.weiter + (1 - a.weiter) * clamp((0.5 - u) / 0.14)
        }
        dot(
          way,
          u,
          2.3 * size * (0.8 + 0.45 * rand(id + 0.25)),
          alpha,
          late && offen ? 5 : 9,
          late && offen ? 1 : 3,
          id,
        )
      }
    })
  })
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
}

/** Stufe als drei Punkte (Zier) mit dem Wort für Vorleseprogramme. */
const Punkte = ({ stufe }: { stufe: Stufe }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className="b7-botenstoffe3-punkte">
      <span aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= voll ? 'is-on' : undefined} />
        ))}
      </span>
      <span className="b6-sr">{ui.stufen[stufe]}</span>
    </span>
  )
}

/** Satz im Satzfeld: ganzer Satz mit Quellen-Marken, Stufe als Wort, darunter klein die Zeile 2 (falls vorhanden). */
const Satz = ({ satz, stufe, zeile2 }: { satz: string; stufe: Stufe; zeile2?: string }) => (
  <>
    <Text>{satz}</Text> <StufeMarke stufe={stufe} />
    {zeile2 ? (
      <span className="b7-botenstoffe3-z2">
        <Text>{zeile2}</Text>
      </span>
    ) : null}
  </>
)

type BuehneProps = {
  gezeigt: Wahl
  fest: Wahl
  zeigen: Zeigen
  waehle: (organ: number) => void
}

/** Die Bühne. Eigene Komponente, weil sie Werkzeuge des Rahmens braucht (Erklären, Markierung der Szene). */
const Buehne = ({ gezeigt, fest, zeigen, waehle }: BuehneProps) => {
  const { explain, explained } = useFrame()
  const mark = useTarget()
  const [moving] = useMotion()
  const organRefs = useRef<Array<HTMLButtonElement | null>>([])
  const lampRefs = useRef<Array<HTMLSpanElement | null>>([])
  const geo = useRef<Geo | null>(null)
  const lastKey = useRef('')
  const anim = useRef<Anim>(freshAnim())
  const z = zustandVon(gezeigt)
  const canvas = useCanvas((ctx, width, height, time) =>
    drawFlow(ctx, width, height, time, anim.current, geo.current, z),
  )

  /**
   * Lage der Knöpfe und Lampen messen: beim Aufbau und bei jeder Größenänderung (andere Breite, Schrift lädt
   * nach, Text bricht anders um). Hat sich etwas verschoben, wird neu gezeichnet (wichtig für das Standbild).
   */
  const [, setMeasured] = useState(0)
  useEffect(() => {
    const measure = (): boolean => {
      const area = canvas.current
      if (!area) return false
      const origin = area.getBoundingClientRect()
      const boxes = (parts: Array<Element | null>): Box[] | null => {
        const list: Box[] = []
        for (const part of parts) {
          if (!part) return null
          const r = part.getBoundingClientRect()
          list.push({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height })
        }
        return list
      }
      const from = boxes(organRefs.current)
      const to = boxes(lampRefs.current)
      if (!from || !to) return false
      const key = [...from, ...to].map((b) => [b.x, b.y, b.w, b.h].map(Math.round).join()).join(';')
      if (key === lastKey.current) return false
      lastKey.current = key
      geo.current = plan(from, to)
      return true
    }
    // Der Beobachter meldet sich gleich nach `observe` einmal: das ist die erste Messung.
    if (typeof ResizeObserver === 'undefined') {
      const frame = requestAnimationFrame(() => {
        if (measure()) setMeasured((value) => value + 1)
      })
      return () => cancelAnimationFrame(frame)
    }
    const watch = new ResizeObserver(() => {
      if (measure()) setMeasured((value) => value + 1)
    })
    const sheet = canvas.current
    if (sheet) watch.observe(sheet)
    sheet?.parentElement
      ?.querySelectorAll('.b7-botenstoffe3-k, .b7-botenstoffe3-organ, .b7-botenstoffe3-ziel')
      .forEach((part) => watch.observe(part))
    return () => watch.disconnect()
  }, [canvas])

  const an = z.weiter && z.organe.length > 0
  /** Wann die Lampen hell werden: wenn die ersten Punkte ankommen (vom Organ aus länger als vom Blut aus). */
  const warte = gezeigt.art === 'organ' ? 1 / SPEED : 0.5 / SPEED

  return (
    <div className="b6-viz b7-botenstoffe3" data-still={moving ? undefined : ''}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="b7-botenstoffe3-von" role="group" aria-label={T.organeK}>
        <p className="b7-botenstoffe3-k" aria-hidden="true">
          {T.organeK}
        </p>
        <div className="b7-botenstoffe3-organe">
          {T.organe.map((organ, index) => (
            <button
              key={organ.id}
              ref={(element) => {
                organRefs.current[index] = element
              }}
              type="button"
              className={[
                'b6-btn is-quiet b7-botenstoffe3-organ',
                z.organe.includes(index) ? 'is-sendet' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={fest.art === 'organ' && fest.n === index}
              {...zeigen({ art: 'organ', n: index })}
              {...(index < 2 ? mark(index) : {})}
              onClick={() => waehle(index)}
            >
              <Icon name={ORGAN_BILD[index]} />
              <span>{organ.name}</span>
            </button>
          ))}
        </div>
      </div>
      {/* Die freie Mitte: Hier zeichnet das Canvas. Der Name steht dort, wo keine Wege laufen. */}
      <div className="b7-botenstoffe3-blut" aria-hidden="true">
        <p className="b7-botenstoffe3-k">{T.blutK}</p>
      </div>
      <div className="b7-botenstoffe3-zu" role="group" aria-label={T.zieleK}>
        <p className="b7-botenstoffe3-k" aria-hidden="true">
          {T.zieleK}
        </p>
        <ul>
          {T.ziele.map((ziel, index) => (
            <li
              key={ziel.id}
              className={[
                'b7-botenstoffe3-ziel',
                an ? 'is-on' : '',
                OFFEN[index] ? 'is-offen' : '',
                explained === ziel.id ? 'is-explained' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={
                {
                  '--b7-botenstoffe3-warte': `${(warte + index * 0.07).toFixed(2)}s`,
                } as CSSProperties
              }
              {...explain(ziel.id)}
            >
              <span
                className="b7-botenstoffe3-lampe"
                ref={(element) => {
                  lampRefs.current[index] = element
                }}
              >
                <Icon name={ZIEL_BILD[index]} />
              </span>
              <span className="b7-botenstoffe3-text">
                <span className="b7-botenstoffe3-name">
                  {ziel.name}
                  {an ? <span className="b6-sr"> ({T.erreicht})</span> : null}
                </span>
                <Punkte stufe={ziel.stufe} />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="b7-botenstoffe3-unten">
        <span
          {...explain('schild')}
          className={['b7-botenstoffe3-schild', explained === 'schild' ? 'is-explained' : '']
            .filter(Boolean)
            .join(' ')}
        >
          <Icon name="lupe" />
          <span>{T.schild}</span>
        </span>
      </p>
    </div>
  )
}

export const Botenstoffe3 = ({ ui }: { ui: FrameUi }) => {
  /** Festgehalten: ein Schritt der Vorführung (Anfang: Schritt 1) oder ein selbst gewähltes Organ. */
  const [fest, setFest] = useState<Wahl>({ art: 'schritt', n: 0 })
  const [gezeigt, zeigen] = usePreview<Wahl>(fest)
  const scenes: Scene[] = T.schritte.map((schritt, n) => ({
    label: schritt.name,
    text: schritt.satz,
    run: () => setFest({ art: 'schritt', n }),
  }))
  const schritt = T.schritte[gezeigt.n]
  const organ = T.organe[gezeigt.n]
  const say =
    gezeigt.art === 'schritt' ? (
      <Satz satz={schritt.satz} stufe={schritt.stufe} />
    ) : (
      <Satz satz={organ.satz} stufe={organ.stufe} zeile2={organ.zeile2} />
    )

  return (
    <Frame
      name="botenstoffe3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={say}
      sayKey={`${gezeigt.art}-${gezeigt.n}`}
      learn={T.learn}
      terms={T.terms}
      explainHint={T.explainHint}
      level={T.level}
      cap={T.cap}
      deep={T.deep}
      animated
      onReset={() => setFest({ art: 'schritt', n: 0 })}
    >
      <Buehne
        gezeigt={gezeigt}
        fest={fest}
        zeigen={zeigen}
        waehle={(n) => setFest({ art: 'organ', n })}
      />
    </Frame>
  )
}
