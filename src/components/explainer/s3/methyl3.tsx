/**
 * Fassung 3 (Drehbuch 2, Kapitel 2, Werkzeug 1) — „Klebezettel: Der Ort entscheidet".
 * Ausgangspunkt: bausteine/methyl.tsx (Bild des Gens, heller Punkt, Abschriften, fünf Stellen).
 *
 * Neu nach Drehbuch:
 * - Zeigen auf eine Stelle = Klebezettel zur Probe (schwebt wippend über einer freien Stelle; an einer
 *   besetzten Stelle hebt er eine Ecke). Die Vorschau bleibt, solange der Zeiger im Exponat ist, auch auf
 *   dem Weg zur Erklärung; erst eine andere Stelle ändert sie. Verlässt der Zeiger das Exponat, gilt nach
 *   1,5 Sekunden wieder der feste Stand. Klick/Tipp = festkleben bzw. abnehmen (mit gelbem Blitz).
 * - Tastatur: Die fünf Stellen sind EIN Tab-Halt; Pfeiltasten wandern, Fokus = Vorschau,
 *   Eingabe/Leertaste = setzen oder abnehmen, Esc = Vorschau verwerfen.
 * - Vorführung in vier Schritten (Hauptteil vor Anfang). In Schritt 3 fliegen die zwei Klebezettel im
 *   Bogen vom Hauptteil an den Anfang; in Schritt 4 erscheinen zwei Namensschilder („sinnvoll",
 *   „ungünstig", ohne Wertungsfarbe), und ein Lichtring legt sich nacheinander um zwei Zeilen der
 *   Erklärung und um „Das Wichtigste" (nur, wenn sie im Bild stehen).
 * - Unter dem Bild (`below`) die dynamische Erklärung: Der Fall folgt allein dem ORT der Klebezettel
 *   (ohne · Anfang · Hauptteil · beide), nie ihrer Zahl. Im Dokument steht NUR der gültige Fall: vier
 *   kurze Zeilen und eine Stufe. Das Feld merkt sich seine größte Höhe (wie das Ergebnisfeld des
 *   Rahmens), damit darunter nichts auf und ab rückt. Darunter steht immer „Das Wichtigste".
 *   Für Vorleseprogramme steht eine knappe Fassung aller vier Fälle unsichtbar dabei.
 * - Einzelbefunde, Herkunft und weitere Quellen stehen in der einen Vertiefung des Rahmens (`deep`).
 * - Anzeige nur „normal" oder „leiser" (ein „lauter" gibt es in diesem Bild nicht).
 *
 * Kein Zeitablauf im Baustein: Der Zustand ändert sich nur durch `run()` (Vorführung des Rahmens) oder
 * durch die Hand. Bewegung im Bild läuft über `useCanvas`; das Standbild folgt allein aus dem Zustand.
 * Fachliche Freigabe steht aus (siehe Drehbuch „Fachperson muss prüfen").
 */
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type {
  CSSProperties,
  Dispatch,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  RefObject,
  SetStateAction,
} from 'react'
import { Frame, Icon, Meter, type FrameUi, type Scene, type Term } from '../frame'
import { fill, isMotionOn, useCanvas, useFrame } from '../werkzeug'
import { StufeMarke, type Stufe } from '../belege'
import { Text } from '../text'
import { ohneMarken } from '../marken'
import { teil } from '../inhalt'

type Fall = 'ohne' | 'anfang' | 'hauptteil' | 'beide'
type ZeilenName = 'was' | 'zelle' | 'sinnvoll' | 'unguenstig'
/** Ein Fall: Name, vier kurze Zeilen (je höchstens 14 Wörter) und EINE Stufe mit kurzem Zusatz (höchstens eine Quellen-Marke). */
type FallTexte = Record<ZeilenName, string> & { kopf: string; stufe: Stufe; sicher: string }

export type Methyl3Texte = {
  title: string
  shows: string
  /** Die vier Schritte der Vorführung: Name (≤ 3 Wörter) und ganzer Satz. */
  scenes: Array<{ label: string; text: string }>
  /** Zwei Bereiche: Anfang des Gens, Hauptteil des Gens. `id` = Eintrag in `terms`. */
  areas: Array<{ id: string; label: string }>
  /** Name der Gruppe der fünf Stellen (Vorleseprogramm). */
  sitesK: string
  /** Name einer Stelle; `{{n}}` = Nummer von links (1–5), `{{area}}` = Name des Bereichs. */
  site: { frei: string; besetzt: string }
  spot: { id: string; label: string }
  copies: { id: string; label: string }
  meter: { id: string; label: string }
  schema: string
  /** Namensschilder in Schritt 4 (und im Standbild). */
  schilder: Array<{ gen: string; wort: string }>
  learn: string
  terms: Term[]
  /** `k`: Name der Erklärung (nur für Vorleseprogramme); `probe`: Marke bei Vorschau; `zeilen`: Namen der vier Zeilen. */
  erk: { k: string; probe: string; zeilen: Record<ZeilenName, string> }
  faelle: Record<Fall, FallTexte>
  /** „Das Wichtigste": die zentrale Botschaft, steht immer direkt unter der Erklärung. */
  wichtig: { k: string; text: string }
  level: Stufe
  /** Schild: folgt im Rahmen direkt auf die Stufe; Quellen als Marken. */
  cap: string
  /** Die eine Vertiefung („Die Studien dazu"), zu Beginn geschlossen. */
  deep: { title: string; body: string[] }
}
const T = teil<Methyl3Texte>('methyl3')

const FAELLE: Fall[] = ['ohne', 'anfang', 'hauptteil', 'beide']
const ZEILEN: ZeilenName[] = ['was', 'zelle', 'sinnvoll', 'unguenstig']

/** Fünf Stellen im Fünftel-Raster: Mitte jeder Tippfläche als Anteil der Bildbreite. */
const SITE_U = [0.1, 0.3, 0.5, 0.7, 0.9]
const SITES = SITE_U.map((_, index) => index)
/** Stellen je Bereich: 0 und 1 am Anfang des Gens, 2 bis 4 im Hauptteil. */
const AREA_SITES: number[][] = [
  [0, 1],
  [2, 3, 4],
]
/** Die Klebezettel als Bitfeld; diese Bits gehören zum Anfang des Gens. */
const START_BITS = AREA_SITES[0].reduce((bits, index) => bits | (1 << index), 0)
const BODY_BITS = AREA_SITES[1].reduce((bits, index) => bits | (1 << index), 0)
const bit = (bits: number, index: number) => ((bits >> index) & 1) === 1

/** Fester Stand je Schritt: ohne · erste und dritte Stelle im Hauptteil · beide Stellen am Anfang · wie Schritt 3. */
const SZENEN = [0, (1 << 2) | (1 << 4), (1 << 0) | (1 << 1), (1 << 0) | (1 << 1)]
/** Standbild (vor dem Start, nach dem Ende, bei „Bewegung reduzieren"): Schritt 4. */
const STANDBILD = 3
/** Schritt 4 braucht etwas länger: zwei Namensschilder und der Lichtring über drei Zeilen. */
const HOLD_LAST = 9000

const fallVon = (bits: number): Fall => {
  const anfang = (bits & START_BITS) !== 0
  const haupt = (bits & BODY_BITS) !== 0
  return anfang ? (haupt ? 'beide' : 'anfang') : haupt ? 'hauptteil' : 'ohne'
}

// ---------------------------------------------------------------------------------------------
// Vorschau, die stehen bleibt (Drehbuch: „Vorschau bleibt, solange der Zeiger im Exponat ist").

type Probe<W> = { wert: W; by: 'maus' | 'taste' } | null
const useProbe = <W,>(
  ref: RefObject<HTMLElement | null>,
): [Probe<W>, Dispatch<SetStateAction<Probe<W>>>] => {
  const [probe, setProbe] = useState<Probe<W>>(null)
  useEffect(() => {
    const el = ref.current?.closest('.b6')
    if (!el) return undefined
    let timer = 0
    const enter = (event: Event) => {
      if ((event as PointerEvent).pointerType === 'mouse') window.clearTimeout(timer)
    }
    const leave = (event: Event) => {
      if ((event as PointerEvent).pointerType !== 'mouse') return
      window.clearTimeout(timer)
      timer = window.setTimeout(
        () => setProbe((current) => (current && current.by === 'maus' ? null : current)),
        1500,
      )
    }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    return () => {
      window.clearTimeout(timer)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
    }
  }, [ref])
  return [probe, setProbe]
}

/** Steht ein Element (zu einem guten Teil) im Bildschirm? Für den Lichtring in Schritt 4. */
const useSeen = (ref: RefObject<HTMLElement | null>): boolean => {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const watch = new IntersectionObserver(
      (entries) => setSeen(entries[0]?.isIntersecting ?? false),
      { threshold: 0.3 },
    )
    watch.observe(el)
    return () => watch.disconnect()
  }, [ref])
  return seen
}

// ---------------------------------------------------------------------------------------------
// Das Bild (Canvas). Übernommen aus bausteine/methyl.tsx; neu: Probe-Zettel, Flug, Blitz beim Festkleben.

// Der Weg des hellen Punkts, als Anteil der Bildbreite: aufsetzen, Grenze Anfang | Hauptteil, Ende des Gens.
const U_IN = 0.04
const U_GO = 0.4
const U_END = 0.972
/** Tempo am Anfang (suchend) und im Hauptteil (ablesend), Bildbreiten je Sekunde. */
const V_SEEK = 0.4
const V_RUN = 0.42
// Dauer der kurzen Abschnitte in Sekunden: aufsetzen, hängen bleiben, umkehren, am Ende verblassen.
const T_IN = 0.5
const T_STUCK = 0.75
const T_BACK = 0.55
const T_OUT = 0.35
/** Sekunden zwischen zwei Anläufen. */
const GAP = 2.3
/** Mit Klebezettel am Anfang kommt nur jeder vierte Anlauf durch (frei gewählt, siehe Schild). */
const PASS_EVERY = 4
/** So lange schwebt eine fertige Abschrift, bis sie verblasst ist. */
const LIFE = 5
/** Winkel, in dem die entstehende Abschrift hinter dem Punkt nach oben zieht. */
const TRAIL = 0.62
/** Dauer eines Flugs (Schritt 3: dieselben Zettel, ein anderer Ort). */
const FLY = 1.05

const TAU = Math.PI * 2
const WHITE = '255,255,255'
const BLUE = '143,216,251'
const ORANGE = '255,179,138'
const YELLOW = '255,217,138'

type Phase = 'in' | 'seek' | 'stuck' | 'back' | 'run' | 'out'
/** Ein heller Punkt. `free`: Er lässt sich von Klebezetteln am Anfang nicht (mehr) aufhalten. `at`: Stelle, an der er hängt. */
type Head = { id: number; u: number; phase: Phase; t: number; free: boolean; at: number }
type Flight = { from: number; to: number; t: number }
/** Was das Bild zeigen soll: wirksame Klebezettel (mit Vorschau), fester Stand, Stelle der Vorschau (−1 = keine), Namensschilder. */
type View = { bits: number; fest: number; probe: number; schild: boolean }
/** Alles, was nur das Bild braucht (lebt in einem `useRef`, löst kein Rendern aus). */
type Sim = {
  time: number | null
  reduced: boolean | null
  bits: number
  fest: number
  /** Je Stelle 0…1: wie weit der Klebezettel zu sehen bzw. aufgeklebt ist (geglättet). */
  stick: number[]
  /** Je Stelle 0…1: Zettel zur Probe, schwebt über einer freien Stelle. */
  float: number[]
  /** Je Stelle 0…1: Zettel zur Probe abgenommen, hebt eine Ecke. */
  lift: number[]
  /** Je Stelle 1…0: gelber Blitz beim Festkleben. */
  flash: number[]
  /** Je Stelle 0…1: kurzes Aufleuchten, wenn der Punkt anstößt oder darüberläuft. */
  glow: number[]
  /** 0…1: Klebezettel am Anfang (geglättet) – färbt den Anfang und macht das Gen matter. */
  block: number
  /** 0…1: Namensschilder stehen da – das Gen rückt etwas nach unten. */
  shift: number
  flights: Flight[]
  heads: Head[]
  copies: Array<{ age: number; seed: number }>
  wait: number
  tries: number
  made: number
}
const zielStick = (view: View, s: number) => (bit(view.fest, s) || view.probe === s ? 1 : 0)
const newSim = (view: View): Sim => ({
  time: null,
  reduced: null,
  bits: view.bits,
  fest: view.fest,
  stick: SITES.map((s) => zielStick(view, s)),
  float: SITES.map((s) => (view.probe === s && !bit(view.fest, s) ? 1 : 0)),
  lift: SITES.map((s) => (view.probe === s && bit(view.fest, s) ? 1 : 0)),
  flash: SITES.map(() => 0),
  glow: SITES.map(() => 0),
  block: Number((view.bits & START_BITS) !== 0),
  shift: Number(view.schild),
  flights: [],
  // Schon beim ersten Blick ist etwas los: ein Punkt mitten im Hauptteil, eine Abschrift unterwegs.
  heads: [{ id: 0, u: 0.58, phase: 'run', t: 1, free: false, at: -1 }],
  copies: [{ age: 1.8, seed: 5 }],
  wait: 0.9,
  tries: 0,
  made: 1,
})

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const toward = (value: number, target: number, step: number) =>
  value < target ? Math.min(target, value + step) : Math.max(target, value - step)
const ease = (k: number) => k * k * (3 - 2 * k)
const enter = (head: Head, phase: Phase) => {
  head.phase = phase
  head.t = 0
}
/** Erste Stelle am Anfang des Gens mit Klebezettel, die noch vor dem Punkt liegt – oder -1. */
const blockAhead = (bits: number, u: number) =>
  AREA_SITES[0].find((index) => bit(bits, index) && SITE_U[index] > u) ?? -1

const ring = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: string,
  alpha: number,
  line = 2,
) => {
  if (alpha <= 0.01) return
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.strokeStyle = `rgba(${rgb},${alpha})`
  ctx.lineWidth = line
  ctx.stroke()
}

/** Der helle Punkt. `hot`: Er liest gerade ab (größer, mit Lichtschein). `ratio` gleicht den Lichtschein an die Pixeldichte an. */
const dot = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  alpha: number,
  hot: boolean,
  ratio: number,
) => {
  if (alpha <= 0.01) return
  const radius = hot ? 5 : 3.8
  ctx.save()
  ctx.globalAlpha = alpha
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 3.6)
  halo.addColorStop(0, `rgba(${hot ? BLUE : WHITE},${hot ? 0.7 : 0.3})`)
  halo.addColorStop(1, `rgba(${BLUE},0)`)
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(x, y, radius * 3.6, 0, TAU)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, TAU)
  ctx.fillStyle = '#fff'
  ctx.shadowColor = '#fff'
  ctx.shadowBlur = (hot ? 14 : 6) * ratio
  ctx.fill()
  ctx.restore()
}

/** Lichtschweif hinter dem Punkt, solange er abliest. */
const tail = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  const fade = ctx.createLinearGradient(x - 38, 0, x, 0)
  fade.addColorStop(0, `rgba(${WHITE},0)`)
  fade.addColorStop(1, `rgba(${WHITE},0.85)`)
  ctx.beginPath()
  ctx.moveTo(x - 38, y)
  ctx.lineTo(x, y)
  ctx.strokeStyle = fade
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.lineCap = 'butt'
}

/** Eine Abschrift als kurze Welle. Sie beginnt bei (x, y) und zieht im Winkel `angle` nach hinten oben. */
const wave = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  phase: number,
  alpha: number,
  ratio: number,
) => {
  if (length < 3 || alpha <= 0.01) return
  const dx = -Math.cos(angle)
  const dy = -Math.sin(angle)
  ctx.beginPath()
  for (let s = 0; s <= length; s += 2.5) {
    const swing = Math.sin(s * 0.42 - phase) * 4.2 * Math.min(1, s / 9)
    const px = x + dx * s - dy * swing
    const py = y + dy * s + dx * swing
    if (s === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.strokeStyle = `rgba(${WHITE},${alpha})`
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.shadowColor = `rgba(${BLUE},0.9)`
  ctx.shadowBlur = 9 * ratio
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'
}

/** Eine fertige Abschrift schwebt nach oben weg und verblasst. Ort und Aussehen folgen allein aus ihrem Alter. */
const floatCopy = (
  ctx: CanvasRenderingContext2D,
  width: number,
  band: number,
  span: number,
  age: number,
  seed: number,
  time: number,
  ratio: number,
) => {
  const k = clamp(age / LIFE, 0, 1)
  const rise = 1 - (1 - k) * (1 - k)
  const sway = Math.sin(age * 1.4 + seed * 2.1) * 5 * Math.min(1, age)
  const angle = TRAIL + (0.1 - TRAIL) * ease(Math.min(1, age / 1.6))
  const alpha = 0.95 * (1 - ease(clamp((k - 0.5) / 0.5, 0, 1)))
  wave(
    ctx,
    width * (U_END - 0.05 * k) + sway,
    band - 4 - (band - 30) * rise,
    span,
    angle,
    time * 5 + seed * 1.7,
    alpha,
    ratio,
  )
}

/**
 * Ein Klebezettel: gelbes Blatt mit Knick-Ecke. `stuck` 0…1 = wie weit er aufgeklebt ist, `pulse` =
 * kurzes Aufleuchten, `lift` = hebt zur Probe eine Ecke (wird abgenommen), `hover` = schwebt zur Probe.
 */
const note = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  stuck: number,
  pulse: number,
  ratio: number,
  lift = 0,
  hover = 0,
) => {
  if (stuck <= 0.01) return
  const back = stuck - 1
  // Setzt sich mit leichtem Überschwingen auf (von oben, wachsend) – und löst sich auf demselben Weg.
  const scale = (1 + 2.6 * back * back * back + 1.6 * back * back) * (1 + 0.16 * pulse)
  const half = size / 2
  const fold = size * 0.34
  ctx.save()
  ctx.translate(x, y - (1 - stuck) * size * 0.9)
  ctx.rotate(-0.14 + 0.12 * hover)
  ctx.scale(scale, scale)
  ctx.globalAlpha = Math.min(1, stuck * 1.8) * (1 - 0.18 * hover) * (1 - 0.32 * lift)
  if (lift > 0.01) {
    // Die Ecke hebt sich: Drehung um die linke untere Ecke.
    ctx.translate(-half, half)
    ctx.rotate(-0.55 * lift)
    ctx.translate(half, -half)
  }
  ctx.beginPath()
  ctx.moveTo(-half, -half)
  ctx.lineTo(half, -half)
  ctx.lineTo(half, half - fold)
  ctx.lineTo(half - fold, half)
  ctx.lineTo(-half, half)
  ctx.closePath()
  ctx.fillStyle = '#fffbeb'
  ctx.shadowColor = '#fffbeb'
  ctx.shadowBlur = (12 + 16 * pulse) * ratio
  ctx.fill()
  ctx.shadowBlur = 0
  if (hover > 0.01) {
    // Zur Probe: gestrichelter Rand (gestrichelt = noch offen).
    ctx.setLineDash([3, 3])
    ctx.strokeStyle = `rgba(4,26,46,${0.55 * hover})`
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.beginPath()
  ctx.moveTo(half, half - fold)
  ctx.lineTo(half - fold, half - fold)
  ctx.lineTo(half - fold, half)
  ctx.closePath()
  ctx.fillStyle = 'rgba(4,26,46,0.3)'
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-half * 0.55, -half * 0.38)
  ctx.lineTo(half * 0.55, -half * 0.38)
  ctx.moveTo(-half * 0.55, half * 0.08)
  ctx.lineTo(half * 0.12, half * 0.08)
  ctx.strokeStyle = 'rgba(4,26,46,0.5)'
  ctx.lineWidth = 1.5
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.restore()
}

/** Nur im Standbild: kleiner Bogenpfeil „kehrt um" über dem Punkt, der am Klebezettel hängen bleibt. */
const turnBack = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  const cx = Math.max(16, x)
  ctx.beginPath()
  ctx.moveTo(cx - 10, y)
  ctx.lineTo(cx - 2, y)
  ctx.arc(cx - 2, y - 8, 8, Math.PI / 2, -Math.PI / 2, true)
  ctx.lineTo(cx - 12, y - 16)
  ctx.moveTo(cx - 7, y - 21)
  ctx.lineTo(cx - 12, y - 16)
  ctx.lineTo(cx - 7, y - 11)
  ctx.strokeStyle = `rgba(${ORANGE},0.95)`
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'
}

/**
 * Zeichnet ein Bild des Gens. `view` ist der Zustand; alles andere in `sim` ist nur der weiche Weg
 * dorthin. Wird nur über `useCanvas` aufgerufen, also nie auf dem Server.
 */
const paint = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  sim: Sim,
  view: View,
) => {
  if (width < 80 || height < 80) return
  if (sim.reduced === null)
    sim.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Steht das Bild (Bewegung angehalten oder reduziert), folgt es allein aus dem Zustand.
  const still = sim.reduced || !isMotionOn()
  const dt = still || sim.time === null ? 0 : clamp(time - sim.time, 0, 0.05)
  sim.time = time
  const { bits, fest, probe, schild } = view
  const blocked = (bits & START_BITS) !== 0

  const ratio = ctx.canvas.width / width
  sim.shift = still ? Number(schild) : toward(sim.shift, Number(schild), dt / 0.5)
  const band = Math.round(height * (0.66 + 0.05 * sim.shift))
  const amp = Math.min(20, height * 0.1)
  const size = clamp(height * 0.125, 18, 26)
  /** So nah kommt der Punkt an einen Klebezettel heran (Anteil der Bildbreite). */
  const reach = (size / 2 + 7) / width
  const span = clamp(width * 0.17, 46, 92)

  // Die Wirkung soll sofort zu sehen sein – gleich ein neuer Anlauf, wenn gerade kein Punkt am Anfang unterwegs ist.
  if (sim.bits !== bits) {
    if (((sim.bits & START_BITS) !== 0) !== blocked) sim.tries = 0
    sim.bits = bits
    const busy = sim.heads.some(
      (head) => head.phase === 'in' || head.phase === 'seek' || head.phase === 'stuck',
    )
    if (!busy) sim.wait = Math.min(sim.wait, 0.12)
  }
  // Fester Stand geändert. Gleichzeitig abgenommene und gesetzte Klebezettel fliegen im Bogen um (Schritt 3);
  // ein einzeln gesetzter Klebezettel blitzt beim Aufkleben gelb auf.
  if (sim.fest !== fest) {
    const weg = SITES.filter((s) => bit(sim.fest, s) && !bit(fest, s))
    const neu = SITES.filter((s) => bit(fest, s) && !bit(sim.fest, s))
    sim.flights = sim.flights.filter((flight) => bit(fest, flight.to))
    if (!still) {
      const paare = Math.min(weg.length, neu.length)
      for (let i = 0; i < paare; i++) {
        sim.flights.push({ from: weg[i], to: neu[i], t: 0 })
        sim.stick[weg[i]] = 0
      }
      for (let i = paare; i < neu.length; i++) sim.flash[neu[i]] = 1
    }
    sim.fest = fest
  }
  if (still) sim.flights = []

  if (!still) {
    sim.wait -= dt
    if (sim.wait <= 0 && sim.heads.length < 3) {
      sim.heads.push({ id: sim.made, u: U_IN, phase: 'in', t: 0, free: false, at: -1 })
      sim.made += 1
      sim.wait = GAP
    }
    for (let i = sim.heads.length - 1; i >= 0; i--) {
      const head = sim.heads[i]
      const from = head.u
      head.t += dt
      if (head.phase === 'in') {
        if (head.t >= T_IN) enter(head, 'seek')
      } else if (head.phase === 'seek') {
        const stop = head.free ? -1 : blockAhead(bits, head.u)
        const next = head.u + V_SEEK * dt
        if (stop >= 0 && next >= SITE_U[stop] - reach) {
          // Hängen geblieben. Nur jeder vierte Anlauf kommt danach doch noch durch.
          head.u = Math.max(head.u, SITE_U[stop] - reach)
          head.at = stop
          sim.tries += 1
          head.free = sim.tries % PASS_EVERY === 0
          sim.glow[stop] = 1
          enter(head, 'stuck')
        } else if (next >= U_GO) {
          head.u = U_GO
          enter(head, 'run')
        } else head.u = next
      } else if (head.phase === 'stuck') {
        // Wird dieser Klebezettel abgenommen (auch zur Probe), läuft der Punkt sofort weiter.
        if (!bit(bits, head.at)) enter(head, 'seek')
        else if (head.t >= T_STUCK) enter(head, head.free ? 'seek' : 'back')
      } else if (head.phase === 'run') {
        head.u = Math.min(U_END, head.u + V_RUN * dt)
        if (head.u >= U_END) {
          sim.copies.push({ age: 0, seed: head.id })
          enter(head, 'out')
        }
      } else if (head.t >= (head.phase === 'back' ? T_BACK : T_OUT)) sim.heads.splice(i, 1)
      // Der Punkt läuft über einen Klebezettel hinweg: Der Klebezettel leuchtet kurz auf.
      for (const s of SITES)
        if (bit(bits, s) && from < SITE_U[s] && head.u >= SITE_U[s]) sim.glow[s] = 1
    }
    for (let i = sim.copies.length - 1; i >= 0; i--) {
      sim.copies[i].age += dt
      if (sim.copies[i].age >= LIFE) sim.copies.splice(i, 1)
    }
    for (let i = sim.flights.length - 1; i >= 0; i--) {
      const flight = sim.flights[i]
      flight.t += dt
      if (flight.t >= FLY) {
        // Gelandet: Er setzt sich mit Überschwingen auf, der gelbe Blitz erscheint.
        sim.flights.splice(i, 1)
        sim.stick[flight.to] = 0.55
        sim.flash[flight.to] = 1
      }
    }
  }

  // Geglättete Werte: im Standbild direkt auf dem Ziel, sonst weich dorthin.
  for (const s of SITES) {
    const on = bit(fest, s)
    const target = zielStick(view, s)
    if (sim.flights.some((flight) => flight.to === s)) sim.stick[s] = 0
    else sim.stick[s] = still ? target : toward(sim.stick[s], target, dt / 0.36)
    const floatTo = probe === s && !on ? 1 : 0
    const liftTo = probe === s && on ? 1 : 0
    sim.float[s] = still ? floatTo : toward(sim.float[s], floatTo, dt / 0.25)
    sim.lift[s] = still ? liftTo : toward(sim.lift[s], liftTo, dt / 0.25)
    sim.glow[s] = still ? 0 : Math.max(0, sim.glow[s] - dt * 2.4)
    sim.flash[s] = still ? 0 : Math.max(0, sim.flash[s] - dt / 0.55)
  }
  sim.block = still ? Number(blocked) : toward(sim.block, Number(blocked), dt / 0.45)
  const quiet = sim.block

  ctx.save()
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'
  ctx.setLineDash([])
  const left = width * 0.02
  const middle = width * U_GO
  const right = width * 0.98
  const top = band - amp - 14
  const tall = (amp + 14) * 2

  // Zwei Bereiche. Anfang des Gens: hell und schraffiert; mit Klebezettel wird er orange (= leiser).
  const tint = `255,${Math.round(255 - 76 * quiet)},${Math.round(255 - 117 * quiet)}`
  ctx.fillStyle = `rgba(${tint},${0.1 + 0.05 * quiet})`
  ctx.fillRect(left, top, middle - left - 2, tall)
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, middle - left - 2, tall)
  ctx.clip()
  ctx.beginPath()
  for (let x = left - tall; x < middle; x += 10) {
    ctx.moveTo(x, top + tall)
    ctx.lineTo(x + tall, top)
  }
  ctx.strokeStyle = `rgba(${tint},0.1)`
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.restore()
  ctx.strokeStyle = `rgba(${tint},${0.5 + 0.3 * quiet})`
  ctx.lineWidth = 1.5
  ctx.strokeRect(left, top, middle - left - 2, tall)
  // Hauptteil des Gens: ruhige, dunklere Fläche.
  ctx.fillStyle = `rgba(${WHITE},0.045)`
  ctx.fillRect(middle + 2, top, right - middle - 2, tall)
  ctx.strokeStyle = `rgba(${WHITE},0.22)`
  ctx.strokeRect(middle + 2, top, right - middle - 2, tall)

  // Feine Linien von jeder Stelle hinunter zu ihrer Tippfläche (gelb, wenn dort ein Klebezettel sitzt).
  ctx.setLineDash([2, 4])
  ctx.lineWidth = 1.5
  for (const s of SITES) {
    const on = sim.stick[s]
    ctx.beginPath()
    ctx.moveTo(width * SITE_U[s], top + tall + 3)
    ctx.lineTo(width * SITE_U[s], height)
    ctx.strokeStyle = `rgba(255,${Math.round(255 - 38 * on)},${Math.round(255 - 117 * on)},${0.24 + 0.5 * on})`
    ctx.stroke()
  }
  ctx.setLineDash([])

  // Die DNA: Doppelstrang, der sich langsam dreht. Mit Klebezettel am Anfang wird das Gen matter.
  const turn = clamp(width / 3.5, 84, 200)
  const wind = TAU / turn
  const spin = time * 1.1
  const shine = 1 - 0.5 * quiet
  for (let x = turn / 14; x < width; x += turn / 7) {
    const sine = Math.sin(x * wind + spin)
    ctx.beginPath()
    ctx.moveTo(x, band + sine * amp)
    ctx.lineTo(x, band - sine * amp)
    ctx.strokeStyle = `rgba(${WHITE},${(0.1 + 0.2 * Math.abs(sine)) * shine})`
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  for (const side of [1, -1]) {
    ctx.beginPath()
    for (let x = 0; x <= width + 3; x += 3) {
      const y = band + side * Math.sin(x * wind + spin) * amp
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = side > 0 ? `rgba(${BLUE},${0.95 * shine})` : `rgba(${WHITE},${0.6 * shine})`
    ctx.lineWidth = 2.2
    ctx.shadowColor = `rgba(${BLUE},0.6)`
    ctx.shadowBlur = side > 0 ? 8 * ratio * shine : 0
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  // Die fünf Stellen: freie Stelle als kleiner Ring, Klebezettel als gelbes, leuchtendes Blatt.
  for (const s of SITES) {
    const x = width * SITE_U[s]
    const on = sim.stick[s]
    ring(ctx, x, band, 3.5, WHITE, 0.6 * (1 - on), 1.5)
    // Festkleben: Ring und kurze Strahlen blitzen gelb auf.
    if (sim.flash[s] > 0.01) {
      const p = 1 - sim.flash[s]
      ring(ctx, x, band, size * (0.7 + 0.9 * p), YELLOW, 0.9 * sim.flash[s])
      ctx.beginPath()
      for (let ray = 0; ray < 8; ray++) {
        const angle = (ray * TAU) / 8 + 0.4
        const near = size * (0.95 + 0.7 * p)
        ctx.moveTo(x + Math.cos(angle) * near, band + Math.sin(angle) * near)
        ctx.lineTo(x + Math.cos(angle) * (near + 6), band + Math.sin(angle) * (near + 6))
      }
      ctx.strokeStyle = `rgba(${YELLOW},${sim.flash[s]})`
      ctx.lineWidth = 2
      ctx.stroke()
    }
    const hover = sim.float[s]
    const bob = still ? 0 : Math.sin(time * 3.4 + s) * 2.2
    note(
      ctx,
      x,
      band - hover * (size * 0.8 + bob),
      size,
      on,
      sim.glow[s],
      ratio,
      sim.lift[s],
      hover,
    )
  }

  // Flug: dieselben Zettel, ein anderer Ort – im Bogen über das Gen, mit feiner Leuchtspur.
  for (const flight of sim.flights) {
    const k = ease(clamp(flight.t / FLY, 0, 1))
    const at = (j: number) => ({
      x: width * (SITE_U[flight.from] + (SITE_U[flight.to] - SITE_U[flight.from]) * j),
      y: band - Math.sin(Math.PI * j) * (amp + size * 2.2),
    })
    for (let j = 1; j <= 6; j++) {
      const behind = k - j * 0.04
      if (behind <= 0) break
      const p = at(behind)
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.4 - j * 0.3, 0, TAU)
      ctx.fillStyle = `rgba(${YELLOW},${0.5 * (1 - j / 7)})`
      ctx.fill()
    }
    const p = at(k)
    note(ctx, p.x, p.y, size, 1, 0.5, ratio)
  }

  if (still) {
    if (blocked) {
      // Standbild „leiser": Der Punkt hängt am ersten Klebezettel und kehrt um; nur eine blasse Abschrift.
      const hold = blockAhead(bits, 0)
      const x = width * (SITE_U[hold] - reach)
      ring(ctx, width * SITE_U[hold], band, size * 0.95, ORANGE, 0.9, 2.5)
      turnBack(ctx, x, band - size / 2 - 5)
      dot(ctx, x, band, 1, false, ratio)
      floatCopy(ctx, width, band, span, LIFE * 0.82, 0, time, ratio)
    } else {
      // Standbild „normal": Der Punkt liest mitten im Hauptteil ab, zwei Abschriften schweben schon.
      const x = width * 0.64
      tail(ctx, x, band)
      wave(ctx, x, band - 4, span * 0.42, TRAIL, 0, 0.95, ratio)
      dot(ctx, x, band, 1, true, ratio)
      floatCopy(ctx, width, band, span, LIFE * 0.3, 0, time, ratio)
      floatCopy(ctx, width, band, span, LIFE * 0.68, 1, time, ratio)
    }
  } else {
    for (const head of sim.heads) {
      let x = width * head.u
      let y = band
      let alpha = 1
      if (head.phase === 'in' || head.phase === 'back') {
        // Aufsetzen von oben – und derselbe Weg zurück, wenn der Punkt umkehrt.
        const k = ease(clamp(head.t / (head.phase === 'in' ? T_IN : T_BACK), 0, 1))
        const away = head.phase === 'in' ? 1 - k : k
        x -= away * width * 0.03
        y -= away * height * 0.5
        alpha = 1 - away
      } else if (head.phase === 'stuck') {
        // Er stößt an den Klebezettel: kurzes Rütteln, oranger Ring (= leiser).
        const hit = Math.min(1, head.t / 0.5)
        x += Math.sin(head.t * 38) * 2.4 * Math.max(0, 1 - head.t / T_STUCK)
        ring(ctx, width * SITE_U[head.at], band, size * 0.8 + 18 * hit, ORANGE, 1 - hit, 2.5)
      } else if (head.phase === 'out') {
        alpha = 1 - clamp(head.t / T_OUT, 0, 1)
        y -= head.t * 24
      } else if (head.phase === 'run') {
        // Er liest ab: Lichtring beim Start in den Hauptteil, Schweif, dahinter wächst die Abschrift.
        ring(ctx, width * U_GO, band, 6 + 60 * head.t, WHITE, 0.8 * (1 - head.t / 0.4))
        tail(ctx, x, y)
        wave(
          ctx,
          x,
          y - 4,
          (span * (head.u - U_GO)) / (U_END - U_GO),
          TRAIL,
          time * 5 + head.id * 1.7,
          0.95,
          ratio,
        )
      } else ring(ctx, x, y, 7.5 + Math.sin(time * 9) * 1.5, WHITE, 0.4, 1.2)
      dot(ctx, x, y, alpha, head.phase === 'run' || head.phase === 'out', ratio)
    }
    for (const copy of sim.copies)
      floatCopy(ctx, width, band, span, copy.age, copy.seed, time, ratio)
  }
  ctx.restore()
}

// ---------------------------------------------------------------------------------------------
// Bühne: Bild, fünf Stellen, Bereichsnamen, Anzeige. Eigene Komponente, weil `useFrame` nur in <Frame> gilt.

type StageProps = {
  view: View
  probe: Probe<number>
  setProbe: Dispatch<SetStateAction<Probe<number>>>
  onToggle: (index: number) => void
  rootRef: RefObject<HTMLDivElement | null>
}

const Stage = ({ view, probe, setProbe, onToggle, rootRef }: StageProps) => {
  const { explain, explained, taskIndex } = useFrame()
  const sim = useRef<Sim | null>(null)
  const siteRefs = useRef<Array<HTMLButtonElement | null>>([])
  /** Die eine Stelle, die gerade im Tab-Ablauf steht (die anderen erreicht man mit den Pfeiltasten). */
  const [halt, setHalt] = useState(0)
  const canvas = useCanvas((ctx, width, height, time) => {
    if (!sim.current) sim.current = newSim(view)
    paint(ctx, width, height, time, sim.current, view)
  })
  const atStart = (view.bits & START_BITS) !== 0
  /** Welche Stellen die Vorführung im laufenden Schritt „umlegt" (sie leuchten kurz auf). */
  const lit = (index: number) =>
    (taskIndex === 1 && (index === 2 || index === 4)) || (taskIndex === 2 && index < 2)

  const keys = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
    escape: (event: ReactKeyboardEvent) => void,
  ) => {
    const go = (next: number) => {
      event.preventDefault()
      siteRefs.current[clamp(next, 0, SITE_U.length - 1)]?.focus()
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') go(index + 1)
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') go(index - 1)
    else if (event.key === 'Home') go(0)
    else if (event.key === 'End') go(SITE_U.length - 1)
    else if (event.key === 'Escape') {
      setProbe(null)
      escape(event)
    }
  }

  const tag = (part: { id: string; label: string }, kind: string, mark: ReactElement) => (
    <span
      className={['b7-methyl3-tag', kind, explained === part.id ? 'is-explained' : '']
        .filter(Boolean)
        .join(' ')}
      {...explain(part.id)}
    >
      {mark}
      <span>{part.label}</span>
    </span>
  )

  return (
    <div ref={rootRef} className="b7-methyl3">
      <div className="b7-methyl3-main">
        <div className="b7-methyl3-gene">
          <div
            className={view.schild ? 'b6-viz b7-methyl3-pic has-schild' : 'b6-viz b7-methyl3-pic'}
          >
            <canvas ref={canvas} aria-hidden="true" />
            {tag(T.spot, 'is-spot', <i aria-hidden="true" />)}
            {tag(
              T.copies,
              'is-copies',
              <svg viewBox="0 0 26 10" aria-hidden="true" focusable="false">
                <path d="M1 5c3-5 5-5 8 0s5 5 8 0 5-5 8 0" />
              </svg>,
            )}
            {view.schild ? (
              <div
                className={taskIndex === 3 ? 'b7-methyl3-schilder is-play' : 'b7-methyl3-schilder'}
              >
                {T.schilder.map((schild, n) => (
                  <p
                    key={schild.gen}
                    className="b7-methyl3-schild"
                    style={{ '--n': n } as CSSProperties}
                  >
                    <span>{schild.gen}</span> <b>{schild.wort}</b>
                  </p>
                ))}
              </div>
            ) : null}
            <span className="b7-methyl3-schema">{T.schema}</span>
          </div>
          <div
            className={taskIndex === 0 ? 'b7-methyl3-areas is-glow' : 'b7-methyl3-areas'}
            role="group"
            aria-label={T.sitesK}
          >
            {AREA_SITES.map((sites, a) => {
              const area = T.areas[a]
              return (
                <div key={area.id} className="b7-methyl3-area">
                  <div className="b7-methyl3-sites">
                    {sites.map((index) => {
                      const on = bit(view.fest, index)
                      const zur = probe?.wert === index
                      // Zeigen erklärt die Stelle bzw. den Klebezettel (Info-Feld) UND zeigt den Fall zur Probe.
                      const ex = explain(on ? 'klebezettel' : 'stelle')
                      return (
                        <button
                          key={index}
                          ref={(el) => {
                            siteRefs.current[index] = el
                          }}
                          type="button"
                          className={[
                            'b6-btn',
                            'b7-methyl3-site',
                            on ? 'is-on' : '',
                            zur ? 'is-probe' : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                          tabIndex={index === halt ? 0 : -1}
                          aria-label={fill(on ? T.site.besetzt : T.site.frei, {
                            n: index + 1,
                            area: area.label,
                          })}
                          onClick={() => onToggle(index)}
                          onPointerEnter={(event) => {
                            ex.onPointerEnter(event)
                            if (event.pointerType === 'mouse') setProbe({ wert: index, by: 'maus' })
                          }}
                          onPointerLeave={ex.onPointerLeave}
                          onFocus={(event) => {
                            setHalt(index)
                            ex.onFocus(event)
                            if ((event.target as Element).matches?.(':focus-visible'))
                              setProbe({ wert: index, by: 'taste' })
                          }}
                          onBlur={(event) => {
                            ex.onBlur(event)
                            setProbe((current) =>
                              current && current.by === 'taste' ? null : current,
                            )
                          }}
                          onKeyDown={(event) => keys(event, index, ex.onKeyDown)}
                          {...(lit(index) ? { 'data-b6-target': '' } : {})}
                        >
                          {on ? <Icon name="zettel" /> : <i aria-hidden="true" />}
                        </button>
                      )
                    })}
                  </div>
                  <p
                    className="b7-methyl3-name"
                    style={{ '--d': `${0.5 + a * 1.6}s` } as CSSProperties}
                  >
                    <span
                      className={explained === area.id ? 'is-explained' : undefined}
                      {...explain(area.id)}
                    >
                      {area.label}
                    </span>
                  </p>
                </div>
              )
            })}
          </div>
        </div>
        <div className="b6-viz b7-methyl3-out">
          <Meter label={T.meter.label} value={atStart ? -1 : 0} explainId={T.meter.id} />
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// Dynamische Erklärung unter der Simulation + „Das Wichtigste".

/** Kleines Bildzeichen des Gens: Anfang | Hauptteil, besetzte Stellen gelb (spiegelt das große Bild). */
const MiniGen = ({ bits }: { bits: number }) => (
  <svg className="b7-methyl3-mini" viewBox="0 0 64 18" aria-hidden="true" focusable="false">
    <rect className="is-anfang" x="1" y="3" width={64 * U_GO - 2} height="12" />
    <rect className="is-haupt" x={64 * U_GO + 1} y="3" width={64 * (1 - U_GO) - 2} height="12" />
    {SITE_U.map((u, s) => (
      <circle key={s} className={bit(bits, s) ? 'is-on' : undefined} cx={64 * u} cy="9" r="3.2" />
    ))}
  </svg>
)

/**
 * Die dynamische Erklärung: nur der gültige Fall (Name, vier kurze Zeilen, eine Stufe), darunter
 * „Das Wichtigste". Das Feld merkt sich seine größte Höhe (je Breite), damit darunter nichts auf und ab
 * rückt, wenn ein kürzerer Fall kommt.
 */
const Erklaerung = ({ fall, probe, bits }: { fall: Fall; probe: boolean; bits: number }) => {
  const { taskIndex } = useFrame()
  const box = useRef<HTMLDivElement>(null)
  const seen = useSeen(box)
  // Lichtring der Vorführung (Schritt 4): nur, wenn die Zeilen im Bild stehen.
  const ringOn = taskIndex === 3 && seen
  const feld = useRef<HTMLElement>(null)
  const breite = useRef(0)
  const [hoehe, setHoehe] = useState(0)
  // Misst nach jedem Rendern (die größte Höhe je Breite bleibt stehen); setzt nur bei Änderung.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = feld.current
    if (!el) return
    const width = el.clientWidth
    if (width !== breite.current) {
      breite.current = width
      setHoehe(el.offsetHeight)
      return
    }
    if (el.offsetHeight > hoehe) setHoehe(el.offsetHeight)
  })
  const texte = T.faelle[fall]

  return (
    <div ref={box} className={ringOn ? 'b7-methyl3-unten is-ring' : 'b7-methyl3-unten'}>
      <section
        ref={feld}
        className="b7-methyl3-erk"
        aria-label={T.erk.k}
        style={hoehe ? { minHeight: hoehe } : undefined}
      >
        <div className="b7-methyl3-erk-kopf">
          <MiniGen bits={bits} />
          <h4 key={fall}>{texte.kopf}</h4>
          <span className={probe ? 'b7-methyl3-probe' : 'b7-methyl3-probe is-away'}>
            {T.erk.probe}
          </span>
        </div>
        <dl key={fall} className="b7-methyl3-erk-dl">
          {ZEILEN.map((zeile) => (
            <Fragment key={zeile}>
              <dt className={`is-${zeile}`}>{T.erk.zeilen[zeile]}</dt>
              <dd className={`is-${zeile}`}>
                <Text>{texte[zeile]}</Text>
              </dd>
            </Fragment>
          ))}
        </dl>
        <p key={`${fall}-s`} className="b7-methyl3-sicher">
          <StufeMarke stufe={texte.stufe} /> <span aria-hidden="true">·</span>{' '}
          <Text>{texte.sicher}</Text>
        </p>
      </section>

      <div className="b7-methyl3-wichtig">
        <p className="b7-methyl3-wichtig-k">{T.wichtig.k}</p>
        <p className="b7-methyl3-wichtig-t">
          <Text>{T.wichtig.text}</Text>
        </p>
      </div>

      {/* Für Vorleseprogramme (unsichtbar): knapp alle vier Fälle, je mit der Zeile „Was heißt das". */}
      <div className="b7-methyl3-alle">
        <p>{T.erk.k}</p>
        <ul>
          {FAELLE.map((f) => (
            <li key={f}>
              {T.faelle[f].kopf}: {ohneMarken(T.faelle[f].zelle)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------

export const Methyl3 = ({ ui }: { ui: FrameUi }) => {
  /** Fester Stand der fünf Stellen als Bitfeld. */
  const [fest, setFest] = useState(SZENEN[STANDBILD])
  /** Schritt der Vorführung, dessen Zustand gerade gilt; −1 = eigene Bedienung. */
  const [schritt, setSchritt] = useState(STANDBILD)
  const rootRef = useRef<HTMLDivElement>(null)
  const [probe, setProbe] = useProbe<number>(rootRef)

  const zeige = (n: number) => {
    setFest(SZENEN[n])
    setSchritt(n)
    setProbe(null)
  }
  const scenes: Scene[] = T.scenes.map((szene, n) => ({
    label: szene.label,
    text: szene.text,
    run: () => zeige(n),
    ...(n === T.scenes.length - 1 ? { hold: HOLD_LAST } : {}),
  }))
  const toggle = (index: number) => {
    setFest((current) => current ^ (1 << index))
    setSchritt(-1)
    setProbe(null)
  }

  /** Wirksamer Stand: mit Vorschau (eine Stelle zur Probe umgedreht). Daraus folgen Bild, Anzeige und Erklärung. */
  const bits = probe ? fest ^ (1 << probe.wert) : fest
  const fall = fallVon(bits)
  const view: View = { bits, fest, probe: probe ? probe.wert : -1, schild: schritt === STANDBILD }
  const film = !probe && schritt >= 0
  // Im Schritt: dessen Satz. Bei eigener Bedienung oder Vorschau: Name des Falls und die Zeile „Was heißt das".
  const say = film ? (
    T.scenes[schritt].text
  ) : (
    <>
      <span className="b7-methyl3-saykopf">{T.faelle[fall].kopf}</span>{' '}
      <Text>{T.faelle[fall].zelle}</Text>
    </>
  )

  return (
    <Frame
      name="methyl3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={say}
      sayKey={film ? `s${schritt}` : `f-${fall}${probe ? '-p' : ''}`}
      learn={T.learn}
      terms={T.terms}
      level={T.level}
      cap={T.cap}
      animated
      onReset={() => zeige(0)}
      deep={T.deep}
      below={<Erklaerung fall={fall} probe={probe !== null} bits={bits} />}
    >
      <Stage view={view} probe={probe} setProbe={setProbe} onToggle={toggle} rootRef={rootRef} />
    </Frame>
  )
}
