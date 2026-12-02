/**
 * Fassung 3 (Drehbuch 2, Kapitel 2, Werkzeug 3) — „Kleine RNA bremst".
 * Ausgangspunkt: bausteine/rna.tsx (Abschrift als Wellenband, Kreis, Perlen = Eiweiß).
 *
 * Neu nach Drehbuch:
 * - Die kleine RNA bremst nur ETWAS: Das Band läuft etwas langsamer, der Stapel schrumpft von etwa zehn
 *   auf etwa sieben Perlen, nie unter die Hälfte (Schema).
 * - Zwei Anzeigen: „So oft liest die Zelle das Gen ab" bleibt immer „normal"; „So viel Eiweiß entsteht"
 *   zeigt „normal" oder „etwas weniger". So wird sichtbar, dass die kleine RNA erst nach dem Ablesen bremst.
 * - Schritt 4 „Viele Ziele": zwei weitere, blassere Abschriften schieben sich ins Bild, an jeder sitzt eine
 *   gleiche kleine RNA, an jeder kommen etwas weniger Perlen.
 * - Bedienung: Zeigen auf den Knopf = Vorschau (bleibt, solange der Zeiger im Exponat ist; nach dem
 *   Verlassen gilt nach 1,5 Sekunden wieder der feste Stand). Klick/Tipp = andocken bzw. lösen. Tastatur:
 *   Fokus = Vorschau, Eingabetaste = festhalten, Esc = lösen. Zeigen auf die Namensmarke „kleine RNA"
 *   erklärt nur (nichts fliegt unter dem Zeiger weg).
 * - Kein Satz mehr zum Messen im Blut in der Simulation; die Brücke steht vorsichtig in der Vertiefung.
 *
 * Der Knopf wechselt seine Beschriftung und trägt deshalb kein aria-pressed. Beide Beschriftungen liegen
 * übereinander, die ungültige ist unsichtbar; so behält der Knopf seine Größe.
 * Kein Zeitablauf im Baustein; Bewegung nur im Canvas (`useCanvas`), das Standbild folgt aus dem Zustand.
 * Fachliche Freigabe steht aus.
 */
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, Dispatch, RefObject, SetStateAction } from 'react'
import { Frame, Icon, type FrameUi, type Scene, type Term } from '../frame'
import { isMotionOn, useCanvas, useFrame } from '../werkzeug'
import type { Stufe } from '../belege'
import { teil } from '../inhalt'

export type Rna3Texte = {
  title: string
  shows: string
  scenes: Array<{ label: string; text: string }>
  dock: string
  undock: string
  /** Ruhende Namensmarken im Bild (erklärbar). */
  tags: { copy: string; small: string; hub: string; protein: string }
  /** Obere Anzeige: bleibt immer „normal". `id` = Eintrag in `terms`. */
  lesen: { id: string; k: string; normal: string }
  /** Untere Anzeige: „normal" oder „etwas weniger". `id` = Eintrag in `terms`. */
  menge: { id: string; k: string; normal: string; less: string }
  schema: string
  /** Satz bei eigener Bedienung: angedockt bzw. wieder gelöst. */
  say: { docked: string; free: string }
  learn: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: { title: string; body: string[] }
}
const T = teil<Rna3Texte>('rna3')

/** Fester Stand je Schritt: angedockt? (Schritt 4 zeigt zusätzlich die weiteren Abschriften.) */
const SZENEN = [false, true, true, true]
/** Standbild (vor dem Start, nach dem Ende, bei „Bewegung reduzieren"): Schritt 4. */
const STANDBILD = 3

const TAU = Math.PI * 2
/** Plätze, auf denen sich die Perlen sammeln; so viele liegen dort frei bzw. gebremst (etwa 10 zu 7). */
const SLOTS = 12
const MANY = 10
const FEW = 7
/** Eine Perle bleibt so lange liegen (Sekunden); so lange braucht sie vom Kreis zu ihrem Platz. */
const LIFE = 7.5
const TRAVEL = 0.9
/** Abstand zweier neuer Perlen (Sekunden): frei und gebremst. LIFE / Abstand ergibt etwa 10 bzw. 7. */
const EVERY_FREE = 0.75
const EVERY_SLOW = 1.07
/** Tempo des Bands, wenn die kleine RNA sitzt (Anteil des freien Tempos): nur etwas langsamer. */
const STALL = 0.72
/** Ab diesem Stand des Andockens berührt die kleine RNA die Abschrift. */
const CONTACT = 0.37
/** Abstand der sitzenden kleinen RNA über der Abschrift (px). */
const SEAT = 8
/** Leuchtanzeigen: Zahl der Lichter, davon an bei „normal" und bei „etwas weniger". */
const LEDS = 10
const LEDS_NORMAL = 8
const LEDS_LESS = 6
/** Lage der zwei weiteren Abschriften (Schritt 4), als Anteil der Bildhöhe über bzw. unter dem Band. */
const EXTRA = [-0.25, 0.21]

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => k * k * (3 - 2 * k)
/** Läuft kurz über das Ziel hinaus und kommt zurück: So sieht das Einrasten aus. */
const backOut = (k: number) => {
  const m = k - 1
  return 1 + 2.70158 * m * m * m + 1.70158 * m * m
}

// ---------------------------------------------------------------------------------------------
// Vorschau, die stehen bleibt (gleich wie im Klebezettel-Exponat).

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

// ---------------------------------------------------------------------------------------------
// Das Bild (Canvas, dekorativ).

type Pearl = { slot: number; age: number; life: number }
/** Ruhender Stapel mit `count` Perlen, verschieden alt (damit sie nicht alle zugleich verblassen). */
const pile = (count: number): Pearl[] =>
  Array.from({ length: count }, (_, k) => ({
    slot: k,
    age: TRAVEL + (LIFE - TRAVEL - 1) * (1 - (k + 0.5) / count),
    life: LIFE,
  }))

/** Geglättete Werte des Bilds. Sie nähern sich je Bild dem Zustand; steht die Zeit, springen sie aufs Ziel. */
type Bild = {
  /** 0 = kleine RNA frei, 1 = angedockt. */
  d: number
  /** Tempo des Bands: 1 läuft frei, STALL etwas langsamer. */
  flow: number
  phase: number
  spin: number
  /** Sekunden seit dem Einrasten (Lichtring), −1 = keiner. */
  snap: number
  /** Aufleuchten des Kreises, wenn eine Perle entsteht. */
  pulse: number
  /** Angesparte Arbeit bis zur nächsten Perle (0 … 1). */
  work: number
  pearls: Pearl[]
  /** 0 … 1: die zwei weiteren Abschriften (Schritt 4). */
  more: number
  at: number
  reduced: boolean | null
}

const Picture = ({ docked, more }: { docked: boolean; more: boolean }) => {
  const scene = useRef<Bild>({
    d: docked ? 1 : 0,
    flow: docked ? STALL : 1,
    phase: 0,
    spin: 0,
    snap: -1,
    pulse: 0,
    work: 0,
    pearls: pile(docked ? FEW : MANY),
    more: more ? 1 : 0,
    at: -1,
    reduced: null,
  })
  const canvas = useCanvas((ctx, width, height, time) => {
    if (width < 80 || height < 60) return
    const s = scene.current
    if (s.reduced === null)
      s.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const still = s.reduced || !isMotionOn()
    const dt = s.at < 0 ? 0 : Math.min(0.05, Math.max(0, time - s.at))
    s.at = time
    const toward = (now: number, goal: number, rate: number, snap: number) => {
      const next = still ? goal : now + (goal - now) * (1 - Math.exp(-rate * dt))
      return Math.abs(goal - next) < snap ? goal : next
    }

    // Zustand: Das Ziel kommt aus dem Knopf bzw. der Vorführung, nur der Weg dorthin ist weich.
    const before = s.d
    s.d = toward(s.d, docked ? 1 : 0, 4.2, 0.004)
    s.more = toward(s.more, more ? 1 : 0, 2.6, 0.004)
    if (still) s.snap = -1
    else if (before < CONTACT && s.d >= CONTACT) s.snap = 0
    else if (s.snap >= 0) {
      s.snap += dt
      if (s.snap > 0.6) s.snap = -1
    }
    /** 0 = frei, 1 = die kleine RNA sitzt fest. */
    const hold = clamp01((s.d - 0.3) / 0.2)
    s.flow = toward(s.flow, mix(1, STALL, hold), 3.5, 0.004)
    /** 1 = das Band läuft frei, 0 = es läuft etwas langsamer. */
    const run = (s.flow - STALL) / (1 - STALL)

    const wide = width >= 560
    const mid = height * 0.58
    const amp = Math.max(9, Math.min(15, height * 0.07))
    const lambda = Math.max(44, Math.min(84, width * 0.16))
    const K = TAU / lambda
    /** Der Kreis, in dem Eiweiß entsteht. */
    const cx = width * 0.52
    const R = Math.min(height * 0.2, width * 0.085)
    const want = hold > 0.5 ? FEW : MANY

    if (still) {
      s.pearls = pile(docked ? FEW : MANY)
      s.work = 0
      s.pulse = 0
    } else {
      s.phase += dt * 2.6 * s.flow
      s.spin += dt * 2.4 * s.flow
      s.pulse = Math.max(0, s.pulse - dt * 2.5)
      s.pearls.forEach((p) => {
        p.age += dt
      })
      s.pearls = s.pearls.filter((p) => p.age < p.life)
      // Zu viele Perlen (nach dem Andocken): Die obersten verblassen der Reihe nach.
      const extra = s.pearls.length - want - 1
      if (extra > 0) {
        const top = [...s.pearls].sort((a, b) => b.slot - a.slot).slice(0, extra)
        top.forEach((p, k) => {
          p.life = Math.min(p.life, p.age + 0.6 + 0.15 * k)
        })
      }
      // Neue Perle: frei etwa alle 0,75 s, gebremst etwa alle 1,07 s; nach dem Lösen füllt es sich zügig.
      s.work +=
        dt * mix(1 / EVERY_SLOW, 1 / EVERY_FREE, run) * (s.pearls.length < want - 2 ? 1.8 : 1)
      if (s.work >= 1) {
        s.work = 0
        const taken = new Set(s.pearls.map((p) => p.slot))
        let slot = 0
        while (slot < SLOTS && taken.has(slot)) slot += 1
        if (slot < SLOTS) {
          s.pearls.push({ slot, age: 0, life: LIFE })
          s.pulse = 1
        }
      }
    }

    const band = (x: number) => mid + amp * Math.sin(K * (x - cx) - s.phase)
    const wave = (from: number, to: number, y0: number, a: number, shift: number) => {
      const at = (x: number) => y0 + a * Math.sin(K * (x - cx) - s.phase + shift)
      ctx.beginPath()
      ctx.moveTo(from, at(from))
      for (let x = from + 3; x < to; x += 3) ctx.lineTo(x, at(x))
      ctx.lineTo(to, at(to))
      return at
    }
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // Sammelplatz der Perlen: Reihen von unten nach oben, jede zweite Reihe versetzt
    const pr = Math.max(5.5, Math.min(9, width * 0.02))
    const cols = wide ? 6 : 4
    const rows = SLOTS / cols
    const step = pr * 2 + 5
    const pileSpan = (cols - 1) * step + step * 0.5
    const pileLeft = width * (wide ? 0.79 : 0.82) - pileSpan / 2
    const pileBase = mid + ((rows - 1) * step * 0.88) / 2 + 4
    const slotAt = (slot: number) => {
      const row = Math.floor(slot / cols)
      return {
        x: pileLeft + (slot % cols) * step + (row % 2) * step * 0.5,
        y: pileBase - row * step * 0.88,
      }
    }
    const glowX = pileLeft + pileSpan / 2
    const glowY = pileBase - ((rows - 1) * step * 0.88) / 2
    const glowR = pileSpan * 0.95
    const pileGlow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowR)
    pileGlow.addColorStop(
      0,
      `rgba(143,216,251,${0.05 + 0.15 * Math.min(1, s.pearls.length / MANY)})`,
    )
    pileGlow.addColorStop(1, 'rgba(143,216,251,0)')
    ctx.beginPath()
    ctx.arc(glowX, glowY, glowR, 0, TAU)
    ctx.fillStyle = pileGlow
    ctx.fill()

    const half = lambda * 0.55
    const dockX = width * 0.25

    // Schritt 4: zwei weitere, blassere Abschriften schieben sich von hinten herein. An jeder sitzt eine
    // gleiche kleine RNA, und an jeder kommen etwas weniger Perlen (wenige, blasse Perlen wandern ab).
    if (s.more > 0.01) {
      const slide = (1 - ease(s.more)) * width * 0.7
      EXTRA.forEach((dy, k) => {
        const y0 = mid + dy * height
        const end = cx - R * 1.35 - slide
        if (end < 0) return
        const a = amp * 0.7
        wave(-6, end, y0, a, 1.3 + k)
        ctx.strokeStyle = `rgba(255,255,255,${0.42 * s.more})`
        ctx.lineWidth = 2.2
        ctx.stroke()
        // die gleiche kleine RNA, angedockt (folgt dem Knopf wie die vorne)
        if (hold > 0.02) {
          const x = dockX * 0.9 - slide
          wave(x - half * 0.8, x + half * 0.8, y0 - SEAT * 0.8, a, 1.3 + k)
          ctx.strokeStyle = `rgba(245,158,11,${0.75 * hold * s.more})`
          ctx.lineWidth = 2.6
          ctx.shadowColor = '#f59e0b'
          ctx.shadowBlur = 8 * hold
          ctx.stroke()
          ctx.shadowBlur = 0
        }
        // wenige blasse Perlen wandern vom Ende der Abschrift Richtung Stapel
        for (let j = 0; j < 2; j++) {
          const ph = (time * mix(0.22, 0.3, run) + j * 0.5 + k * 0.27) % 1
          const px = end + ph * (pileLeft - end) * 0.92
          const py = y0 + (glowY - y0) * ph * 0.7
          const alpha = 0.55 * s.more * Math.sin(Math.PI * ph)
          if (alpha < 0.02) continue
          ctx.beginPath()
          ctx.arc(px, py, pr * 0.7, 0, TAU)
          ctx.fillStyle = `rgba(255,255,255,${alpha})`
          ctx.fill()
        }
      })
    }

    // Abschrift: Wellenband bis in den Kreis, darauf Lichter, die mitlaufen
    wave(-6, cx, mid, amp, 0)
    ctx.strokeStyle = `rgba(255,255,255,${mix(0.8, 0.92, run)})`
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.setLineDash([lambda * 0.22, lambda * 0.78])
    ctx.lineDashOffset = -s.phase / K
    ctx.strokeStyle = `rgba(143,216,251,${0.55 + 0.4 * run})`
    ctx.shadowColor = '#8fd8fb'
    ctx.shadowBlur = 6 + 4 * run
    ctx.stroke()
    ctx.shadowBlur = 0
    ctx.setLineDash([])
    ctx.lineDashOffset = 0

    // Kleine RNA: frei ruht sie oben links; angedockt sitzt sie auf der Abschrift und leuchtet orange
    const seat = backOut(s.d)
    const tone = clamp01(s.d * 1.6)
    const freeX = width * 0.2
    const freeY = height * 0.24 + (still ? 0 : Math.sin(time * 1.3) * 3)
    if (hold > 0.02) {
      wave(dockX - half, dockX + half, mid, amp, 0)
      ctx.strokeStyle = `rgba(245,158,11,${0.6 * hold})`
      ctx.lineWidth = 3
      ctx.shadowColor = '#f59e0b'
      ctx.shadowBlur = 12 * hold
      ctx.stroke()
      ctx.shadowBlur = 0
    }
    const points = 16
    ctx.beginPath()
    for (let k = 0; k <= points; k += 1) {
      const o = -half + (2 * half * k) / points
      const x = mix(freeX + o, dockX + o, seat)
      const y = mix(freeY + amp * 0.55 * Math.sin(K * o + time * 2), band(dockX + o) - SEAT, seat)
      if (k === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    const smallColor = `255,${Math.round(mix(255, 179, tone))},${Math.round(mix(255, 138, tone))}`
    ctx.strokeStyle = `rgb(${smallColor})`
    ctx.lineWidth = 3.5
    ctx.shadowColor = `rgba(${smallColor},0.9)`
    ctx.shadowBlur = 6 + 10 * tone
    ctx.stroke()
    ctx.shadowBlur = 0
    // Sitzt sie, verbinden kurze Striche sie mit der Abschrift
    const pair = clamp01((s.d - 0.5) / 0.4)
    if (pair > 0.02) {
      ctx.beginPath()
      for (let k = 1; k < 6; k += 1) {
        const x = dockX - half + (2 * half * k) / 6
        const y = band(x)
        ctx.moveTo(x, y - SEAT + 2)
        ctx.lineTo(x, y - 2)
      }
      ctx.strokeStyle = `rgba(245,158,11,${0.9 * pair})`
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    // Einrasten: ein Lichtring läuft von der Stelle weg
    if (s.snap >= 0) {
      const k = s.snap / 0.6
      ctx.beginPath()
      ctx.arc(dockX, band(dockX) - SEAT / 2, 8 + 30 * k, 0, TAU)
      ctx.strokeStyle = `rgba(245,158,11,${0.9 * (1 - k)})`
      ctx.lineWidth = 2
      ctx.shadowColor = '#f59e0b'
      ctx.shadowBlur = 10
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    // Der Kreis: innen drehen sich drei Bögen; gebremst etwas langsamer und etwas matter
    const body = ctx.createRadialGradient(cx - R * 0.3, mid - R * 0.35, R * 0.1, cx, mid, R)
    body.addColorStop(0, '#1b67b1')
    body.addColorStop(1, '#072640')
    ctx.beginPath()
    ctx.arc(cx, mid, R, 0, TAU)
    ctx.fillStyle = body
    ctx.shadowColor = 'rgba(143,216,251,0.8)'
    ctx.shadowBlur = 12 + 8 * run + 10 * s.pulse
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = `rgba(255,255,255,${0.8 + 0.12 * run})`
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.lineWidth = Math.max(2.4, R * 0.1)
    ctx.strokeStyle = `rgba(143,216,251,${0.7 + 0.25 * run})`
    ctx.shadowColor = '#8fd8fb'
    ctx.shadowBlur = 6 + 2 * run
    for (let k = 0; k < 3; k += 1) {
      const angle = s.spin + (k * TAU) / 3
      ctx.beginPath()
      ctx.arc(cx, mid, R * 0.6, angle, angle + 1.2)
      ctx.stroke()
    }
    ctx.shadowBlur = 0
    ctx.beginPath()
    ctx.arc(cx, mid, R * 0.16 + s.pulse * 2, 0, TAU)
    ctx.fillStyle = `rgba(255,255,255,${0.8 + 0.15 * run})`
    ctx.fill()

    // Perlen (Eiweiß): Sie kommen aus dem Kreis, fliegen im Bogen zu ihrem Platz und bleiben dort liegen
    const outX = cx + R - 2
    s.pearls.forEach((p) => {
      const to = slotAt(p.slot)
      const k = still ? 1 : clamp01(p.age / TRAVEL)
      const m = 1 - (1 - k) * (1 - k)
      const viaX = (outX + to.x) / 2
      const viaY = Math.min(mid, to.y) - 22 - (p.slot % 3) * 9
      const x = (1 - m) * (1 - m) * outX + 2 * (1 - m) * m * viaX + m * m * to.x
      const rest = still || k < 1 ? 0 : Math.sin(time * 2 + p.slot) * 1.2
      const y = (1 - m) * (1 - m) * mid + 2 * (1 - m) * m * viaY + m * m * to.y + rest
      const alpha = still ? 1 : Math.min(clamp01(p.age / 0.25), clamp01((p.life - p.age) / 0.6))
      if (alpha < 0.01) return
      const size = pr * (still ? 1 : 0.55 + 0.45 * clamp01(p.age / 0.4))
      const shade = ctx.createRadialGradient(
        x - size * 0.3,
        y - size * 0.35,
        size * 0.1,
        x,
        y,
        size,
      )
      shade.addColorStop(0, '#ffffff')
      shade.addColorStop(1, '#b9e4f7')
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(x, y, size, 0, TAU)
      ctx.fillStyle = shade
      ctx.shadowColor = 'rgba(143,216,251,0.9)'
      ctx.shadowBlur = 10
      ctx.fill()
      ctx.shadowBlur = 0
    })
    ctx.globalAlpha = 1
  })
  return <canvas ref={canvas} aria-hidden="true" />
}

// ---------------------------------------------------------------------------------------------
// Anzeige (kein Bedienelement): zehn Lichter, das Wort daneben. Neutral = normal, Orange = etwas weniger.

const Anzeige = ({
  id,
  k,
  normal,
  less,
  weniger,
  ring,
}: {
  id: string
  k: string
  normal: string
  less?: string
  weniger: boolean
  ring: string
}) => {
  const { explain, explained } = useFrame()
  const lit = weniger ? LEDS_LESS : LEDS_NORMAL
  return (
    <div
      className={[
        'b7-rna3-out',
        weniger ? 'is-less' : '',
        explained === id ? 'is-explained' : '',
        ring,
      ]
        .filter(Boolean)
        .join(' ')}
      {...explain(id)}
    >
      <span className="b7-rna3-out-k">{k}</span>
      <span className="b7-rna3-out-bar" aria-hidden="true" key={weniger ? 'w' : 'n'}>
        {Array.from({ length: LEDS }, (_, n) => (
          <i
            key={n}
            className={n < lit ? 'is-on' : undefined}
            style={{ '--n': n } as CSSProperties}
          />
        ))}
      </span>
      <span className="b7-rna3-out-w">
        <span className={weniger ? 'is-off' : undefined}>{normal}</span>
        {less ? <span className={weniger ? 'is-less' : 'is-less is-off'}>{less}</span> : null}
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// Bühne: Bild mit ruhenden Namensmarken, zwei Anzeigen, ein Knopf.

type StageProps = {
  shown: boolean
  fest: boolean
  more: boolean
  probe: Probe<boolean>
  setProbe: Dispatch<SetStateAction<Probe<boolean>>>
  onToggle: () => void
  rootRef: RefObject<HTMLDivElement | null>
}

const Stage = ({ shown, fest, more, probe, setProbe, onToggle, rootRef }: StageProps) => {
  const { explain, explained, taskIndex } = useFrame()
  const ex = explain('knopf')
  const tag = (id: string, kind: string, label: string) => (
    <span
      className={['b7-rna3-tag', kind, explained === id ? 'is-explained' : '']
        .filter(Boolean)
        .join(' ')}
      {...explain(id)}
    >
      {label}
    </span>
  )
  // Schritt 3: Der Lichtring legt sich erst um die obere, dann um die untere Anzeige (läuft aus).
  const ring = taskIndex === 2

  return (
    <div ref={rootRef} className="b7-rna3">
      <div className="b6-viz b7-rna3-viz">
        <Picture docked={shown} more={more} />
        {tag('klein', 'is-small', T.tags.small)}
        {tag('bau', 'is-hub', T.tags.hub)}
        {tag('eiweiss', 'is-protein', T.tags.protein)}
        {tag('abschrift', 'is-copy', T.tags.copy)}
        <span className="b7-rna3-schema">{T.schema}</span>
      </div>
      <div className="b7-rna3-ctl">
        <div className="b7-rna3-outs">
          <Anzeige
            id={T.lesen.id}
            k={T.lesen.k}
            normal={T.lesen.normal}
            weniger={false}
            ring={ring ? 'is-ring is-first' : ''}
          />
          <Anzeige
            id={T.menge.id}
            k={T.menge.k}
            normal={T.menge.normal}
            less={T.menge.less}
            weniger={shown}
            ring={ring ? 'is-ring is-second' : ''}
          />
        </div>
        <div className="b7-rna3-act">
          <button
            type="button"
            className="b6-btn is-main b7-rna3-btn"
            onClick={onToggle}
            onPointerEnter={(event) => {
              ex.onPointerEnter(event)
              if (event.pointerType === 'mouse') setProbe({ wert: !fest, by: 'maus' })
            }}
            onPointerLeave={ex.onPointerLeave}
            onFocus={(event) => {
              ex.onFocus(event)
              if ((event.target as Element).matches?.(':focus-visible'))
                setProbe({ wert: !fest, by: 'taste' })
            }}
            onBlur={(event) => {
              ex.onBlur(event)
              setProbe((current) => (current && current.by === 'taste' ? null : current))
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return
              ex.onKeyDown(event)
              if (probe) setProbe(null)
              // Esc = lösen. Über ein Klick-Ereignis, damit der Rahmen weiß: Hier bedient jemand selbst.
              else if (fest) event.currentTarget.click()
            }}
            {...(taskIndex === 1 ? { 'data-b6-target': '' } : {})}
          >
            <span className="b7-rna3-label">
              <span className={fest ? 'is-off' : undefined}>{T.dock}</span>
              <span className={fest ? undefined : 'is-off'}>
                <Icon name="haken" />
                {T.undock}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------

export const Rna3 = ({ ui }: { ui: FrameUi }) => {
  /** Fester Stand: Ist die kleine RNA angedockt? */
  const [fest, setFest] = useState(SZENEN[STANDBILD])
  /** Schritt der Vorführung, dessen Zustand gerade gilt; −1 = eigene Bedienung. */
  const [schritt, setSchritt] = useState(STANDBILD)
  const rootRef = useRef<HTMLDivElement>(null)
  const [probe, setProbe] = useProbe<boolean>(rootRef)

  const zeige = (n: number) => {
    setFest(SZENEN[n])
    setSchritt(n)
    setProbe(null)
  }
  const scenes: Scene[] = T.scenes.map((szene, n) => ({
    label: szene.label,
    text: szene.text,
    run: () => zeige(n),
  }))
  const toggle = () => {
    setFest((current) => !current)
    setSchritt(-1)
    setProbe(null)
  }

  /** Was Bild und Anzeigen zeigen: mit Vorschau. */
  const shown = probe ? probe.wert : fest
  const film = !probe && schritt >= 0
  const say = film ? T.scenes[schritt].text : shown ? T.say.docked : T.say.free

  return (
    <Frame
      name="rna3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={say}
      sayKey={film ? `s${schritt}` : `d${shown}`}
      learn={T.learn}
      terms={T.terms}
      level={T.level}
      cap={T.cap}
      animated
      onReset={() => zeige(0)}
      deep={T.deep}
    >
      <Stage
        shown={shown}
        fest={fest}
        more={schritt === STANDBILD}
        probe={probe}
        setProbe={setProbe}
        onToggle={toggle}
        rootRef={rootRef}
      />
    </Frame>
  )
}
