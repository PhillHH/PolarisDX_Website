/**
 * Fassung 3 (Drehbuch 2, Kapitel 2, Werkzeug 2) — „Verpackung: locker oder dicht".
 * Ausgangspunkt: bausteine/histone.tsx (Faden, fünf Spulen, heller Punkt).
 *
 * Neu nach Drehbuch:
 * - Statt des Reglers eine Schiene mit drei benannten Rasten (locker · zum Teil dicht · dicht).
 *   Maus: Fahren über die Schiene = Vorschau (Griff und Spulen folgen stufenlos, Satz und Legende rasten
 *   auf die nächste Stufe); Klick = festsetzen; Ziehen geht, ist nie nötig. Die Vorschau bleibt, solange
 *   der Zeiger im Exponat ist; nach dem Verlassen gilt nach 1,5 Sekunden wieder der feste Stand.
 *   Handy: Tipp auf die Schiene oder ein Rasten-Wort setzt den Griff. Tastatur: Pfeiltasten gehen von
 *   Raste zu Raste (Vorschau), Eingabetaste = festhalten, Esc = zurück. Vorleseprogramme hören einen Satz
 *   („Verpackung: zum Teil dicht"), keine Zahl. Das Bild selbst reagiert nicht auf den Zeiger.
 * - Im Bild drei Gene zwischen den Spulen (leuchten blau, wenn sie abgelesen werden; verschwinden in
 *   den Windungen, wenn die Spulen zusammenrücken), weiße Fähnchen als Markierungen (Gelb gehört nur den
 *   Klebezetteln), oranger Ring und Umkehr des hellen Punkts vor dem dichten Stück.
 * - Vorführung: locker → dicht → Markierungen (zum Teil dicht) → Hautzelle (Schild, „Haut-Gen", „Leber-Gen").
 * - „stumm" entfällt: „wird kaum abgelesen", „laufen leiser".
 *
 * Kein Zeitablauf im Baustein; Bewegung nur im Canvas (`useCanvas`), das Standbild folgt aus dem Zustand.
 * Fachliche Freigabe steht aus.
 */
import { useEffect, useId, useRef, useState } from 'react'
import type {
  Dispatch,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  RefObject,
  SetStateAction,
} from 'react'
import { Frame, type FrameUi, type Scene, type Term } from '../frame'
import { isMotionOn, useCanvas, useFrame } from '../werkzeug'
import type { Stufe } from '../belege'
import { teil } from '../inhalt'

export type Histone3Texte = {
  title: string
  shows: string
  scenes: Array<{ label: string; text: string }>
  rangeK: string
  /** Die drei Rasten als Wörter: locker, zum Teil dicht, dicht. */
  stufen: string[]
  /** Ansage für Vorleseprogramme je Raste (statt einer Zahl). */
  valueText: string[]
  legend: { spule: string; faden: string; markierung: string; gelesen: string; kaum: string }
  gen: string
  punkt: string
  zelle: string
  hautGen: string
  leberGen: string
  schema: string
  /** Satz je Raste bei eigener Bedienung. */
  say: { loose: string; half: string; dense: string }
  learn: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: { title: string; body: string[] }
}
const T = teil<Histone3Texte>('histone3')

/** Schiene: 0 (locker) bis 100 (dicht). Drei Rasten; dazwischen folgt nur die Vorschau stufenlos. */
const STOPS = [0, 50, 100]
const LOOSE = 0
const HALF = 1
const DENSE = 2
/** Nächste Raste (bestimmt Satz, Legende, Ansage, Fähnchen und Halt des Punkts). */
const zoneOf = (value: number) => (value >= 75 ? DENSE : value >= 25 ? HALF : LOOSE)
/** Fester Stand je Schritt der Vorführung. */
const SZENEN = [0, 100, 50, 50]
/** Standbild (vor dem Start, nach dem Ende, bei „Bewegung reduzieren"): Schritt 4. */
const STANDBILD = 3

const SPOOLS = [0, 1, 2, 3, 4]
/** Ab dieser Spule rückt die rechte Gruppe zuerst zusammen (Stellung „zum Teil dicht"). */
const RIGHT_FROM = 2
/** Drei Gene, je zwischen zwei Spulen. Das erste liegt im Teil, der bei „zum Teil dicht" locker bleibt. */
const GENES: Array<[number, number]> = [
  [0, 1],
  [2, 3],
  [3, 4],
]
/** Reihenfolge, in der die Windungen auf einer Spule erscheinen (2 = Mitte der Spule). */
const WINDINGS = [1, 3, 2, 0, 4]
const TAU = Math.PI * 2
/** Rand links und rechts in px. */
const EDGE = 12
/** So weit vor den dichten Spulen bleibt der Punkt stehen (px). */
const GAP = 11
/** Tempo des Punkts: Anteil des Fadens je Sekunde. */
const PACE = 0.42
/** Pause am Ende des Fadens und vor den dichten Spulen (Sekunden). */
const WAIT_END = 0.7
const WAIT_BLOCKED = 1.1
/** So lange kehrt der Punkt um, bevor er von vorn beginnt (Sekunden). */
const T_BACK = 0.5

const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const ease = (k: number) => k * k * (3 - 2 * k)
/** Läuft kurz über das Ziel hinaus und kommt zurück (Fähnchen springen auf). */
const backOut = (k: number) => {
  const m = k - 1
  return 1 + 2.70158 * m * m * m + 1.70158 * m * m
}

/**
 * Mitte jeder Spule (px) beim Stand `v`. Bis 50 rücken die drei rechten Spulen zusammen, bis 100 alle
 * fünf. So liegen die Rasten genau auf den Bildern „locker", „zum Teil dicht" und „dicht".
 */
const layout = (v: number, width: number, r: number) => {
  const close1 = ease(clamp01(v / 50))
  const close2 = ease(clamp01((v - 50) / 50))
  const touch = 2 * r
  const tight = mix(touch, 1.6 * r, close2)
  const xs = SPOOLS.map((i) => {
    const loose = width * (0.16 + 0.17 * i)
    const packet = width * 0.56 + (i - 2) * tight
    if (i < RIGHT_FROM) return mix(loose, packet, close2)
    const group = width * 0.67 + (i - 3) * touch
    return mix(mix(loose, group, close1), packet, close2)
  })
  return { xs, close1, close2 }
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

/** Geglättete Werte des Bilds. Sie nähern sich je Bild dem Zustand; steht die Zeit, springen sie aufs Ziel. */
type Bild = {
  v: number
  /** 0 … 1: rechte Gruppe liegt dicht / alle Spulen liegen dicht. */
  half: number
  dense: number
  /** 0 … 1: Fähnchen (Markierungen) auf den beiden linken Spulen. */
  flag: number
  /** Punkt: Lage auf dem Faden (0 … 1), Wartezeit am Halt, Zeit seit Beginn der Umkehr (0 = keine). */
  u: number
  wait: number
  back: number
  /** Nachleuchten des letzten Durchgangs: Stärke und Reichweite. */
  ghost: number
  ghostU: number
  at: number
  reduced: boolean | null
}

const Picture = ({ value, zone }: { value: number; zone: number }) => {
  const scene = useRef<Bild>({
    v: value,
    half: zone >= HALF ? 1 : 0,
    dense: zone >= DENSE ? 1 : 0,
    flag: zone === HALF ? 1 : 0,
    u: 0,
    wait: 0,
    back: 0,
    ghost: 0,
    ghostU: 0,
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

    // Zustand: Der Stand kommt von der Schiene, nur der Weg dorthin ist weich.
    s.v = toward(s.v, value, 6, 0.05)
    s.half = toward(s.half, zone >= HALF ? 1 : 0, 11, 0.003)
    s.dense = toward(s.dense, zone >= DENSE ? 1 : 0, 11, 0.003)
    s.flag = toward(s.flag, zone === HALF ? 1 : 0, 7, 0.003)

    const x0 = EDGE
    const x1 = width - EDGE
    const span = x1 - x0
    const mid = height * 0.5
    const r = Math.min(height * 0.17, width * 0.045)
    const { xs, close1, close2 } = layout(s.v, width, r)
    /** Bis hierher kommt das Ablesen: bis ans Ende des Fadens oder bis vor die dichten Spulen. */
    const stop = mix(mix(x1, xs[RIGHT_FROM] - r - GAP, s.half), xs[0] - r - GAP, s.dense)
    const blocked = zone !== LOOSE
    const limit = clamp01((stop - x0) / span)

    // Der Punkt wandert bis zum Halt. Vor dichter Verpackung stößt er an und kehrt um; dann von vorn.
    if (still) {
      s.u = limit
      s.wait = 0
      s.back = 0
      s.ghost = 0
    } else if (s.back > 0) {
      s.back += dt
      s.u = Math.max(0, s.u - 0.16 * dt)
      if (s.back >= T_BACK) {
        s.ghostU = limit
        s.ghost = 1
        s.u = 0
        s.back = 0
        s.wait = 0
      }
    } else if (s.u < limit - 0.002) {
      s.wait = 0
      s.u = Math.min(limit, s.u + PACE * dt)
    } else {
      s.u = limit
      s.wait += dt
      if (s.wait > (blocked ? WAIT_BLOCKED : WAIT_END)) {
        if (blocked) s.back = 0.0001
        else {
          s.ghostU = s.u
          s.ghost = 1
          s.u = 0
          s.wait = 0
        }
      }
    }
    if (!still) s.ghost = Math.max(0, s.ghost - dt / 0.7)
    const readX = x0 + s.u * span
    const ghostX = Math.min(stop, x0 + s.ghostU * span)

    const sway = (x: number) => Math.sin(x * 0.05 + time * 1.4) * 2.2
    const strand = (from: number, to: number, color: string, line: number, glow: number) => {
      if (to - from < 1) return
      ctx.beginPath()
      ctx.moveTo(from, mid + sway(from))
      for (let x = from + 4; x < to; x += 4) ctx.lineTo(x, mid + sway(x))
      ctx.lineTo(to, mid + sway(to))
      ctx.strokeStyle = color
      ctx.lineWidth = line
      ctx.shadowColor = '#8fd8fb'
      ctx.shadowBlur = glow
      ctx.stroke()
      ctx.shadowBlur = 0
    }
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // Dunkle Hülle um die dicht liegenden Spulen
    const hull = r + 5
    const hullLeft = stop + GAP - 5
    const hullRight = xs[SPOOLS.length - 1] + r + 5
    if (s.half > 0.02 && hullRight - hullLeft > hull * 2) {
      ctx.beginPath()
      ctx.moveTo(hullLeft + hull, mid - hull)
      ctx.lineTo(hullRight - hull, mid - hull)
      ctx.arc(hullRight - hull, mid, hull, -Math.PI / 2, Math.PI / 2)
      ctx.lineTo(hullLeft + hull, mid + hull)
      ctx.arc(hullLeft + hull, mid, hull, Math.PI / 2, Math.PI * 1.5)
      ctx.closePath()
      ctx.fillStyle = `rgba(0,0,0,${0.55 * s.half})`
      ctx.fill()
      ctx.strokeStyle = `rgba(255,255,255,${0.42 * s.half})`
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    // Faden: kaum abgelesen (dunkel), erreichbar (weiß), gerade gelesen (blau, leuchtet)
    strand(stop, x1, 'rgba(255,255,255,0.34)', 2, 0)
    strand(x0, stop, 'rgba(255,255,255,0.88)', 2, 0)
    if (s.ghost > 0.01) strand(x0, ghostX, `rgba(143,216,251,${0.85 * s.ghost})`, 3, 10 * s.ghost)
    strand(x0, readX, 'rgba(143,216,251,0.98)', 3, 12)

    // Gene zwischen den Spulen: leuchten blau, wenn der Punkt sie abliest; verschwinden in den Windungen.
    GENES.forEach(([a, b]) => {
      const gap = xs[b] - xs[a] - 2 * r
      const seen = clamp01((gap - 3) / Math.max(8, r * 0.8))
      if (seen < 0.02) return
      const gx = (xs[a] + xs[b]) / 2
      const gy = mid + sway(gx)
      const len = Math.max(6, Math.min(gap * 0.62, r * 1.5))
      const read = gx <= readX + 2 ? 1 : gx <= ghostX ? s.ghost : 0
      const far = gx > stop ? 1 : 0
      ctx.save()
      ctx.globalAlpha = seen
      ctx.beginPath()
      ctx.moveTo(gx - len / 2, gy)
      ctx.lineTo(gx + len / 2, gy)
      ctx.lineWidth = 8
      ctx.strokeStyle = far ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.62)'
      ctx.stroke()
      if (read > 0.02) {
        ctx.strokeStyle = `rgba(143,216,251,${read})`
        ctx.shadowColor = '#8fd8fb'
        ctx.shadowBlur = 14
        ctx.stroke()
        ctx.shadowBlur = 0
      }
      ctx.restore()
    })

    // Spulen mit Windungen: je dichter, desto mehr Faden ist aufgewickelt
    xs.forEach((x, i) => {
      const dark = clamp01((x - stop) / r + 1)
      const lit =
        Math.max(clamp01((readX - x + r) / (2 * r)), x - r <= ghostX ? s.ghost : 0) * (1 - dark)
      const body = ctx.createRadialGradient(x - r * 0.3, mid - r * 0.35, r * 0.1, x, mid, r)
      body.addColorStop(0, '#1b67b1')
      body.addColorStop(1, '#0a2f4e')
      ctx.beginPath()
      ctx.arc(x, mid, r, 0, TAU)
      ctx.fillStyle = body
      ctx.fill()
      if (dark > 0.01) {
        ctx.fillStyle = `rgba(0,0,0,${0.62 * dark})`
        ctx.fill()
      }
      ctx.strokeStyle = `rgba(255,255,255,${mix(0.92, 0.42, dark)})`
      ctx.lineWidth = 2
      ctx.stroke()

      const wind = 2 + 2 * (i < RIGHT_FROM ? close2 : close1) + 0.8 * close2
      ctx.save()
      ctx.beginPath()
      ctx.arc(x, mid, r - 1.5, 0, TAU)
      ctx.clip()
      ctx.lineWidth = Math.max(1.6, r * 0.1)
      WINDINGS.forEach((slot, order) => {
        const part = clamp01(wind - order)
        if (part < 0.02) return
        const y = mid + (slot - 2) * r * 0.34
        ctx.beginPath()
        ctx.moveTo(x - r, y + r * 0.36)
        ctx.quadraticCurveTo(x, y + r * 0.12, x + r, y - r * 0.36)
        ctx.strokeStyle = `rgba(255,255,255,${part * mix(0.82, 0.34, dark) * (1 - 0.85 * lit)})`
        ctx.stroke()
        if (lit > 0.02) {
          ctx.strokeStyle = `rgba(143,216,251,${part * lit})`
          ctx.shadowColor = '#8fd8fb'
          ctx.shadowBlur = 8
          ctx.stroke()
          ctx.shadowBlur = 0
        }
      })
      ctx.restore()

      // Markierung: kleines weißes Fähnchen auf den beiden linken Spulen (springt auf).
      if (i < RIGHT_FROM && s.flag > 0.01) {
        const pop = still ? 1 : Math.max(0, backOut(s.flag))
        const px = x + r * 0.42
        const base = mid - r * 0.78
        const tip = base - r * 1.05 * pop
        ctx.save()
        ctx.globalAlpha = Math.min(1, s.flag * 2)
        ctx.beginPath()
        ctx.moveTo(px, base)
        ctx.lineTo(px, tip)
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(px, tip)
        ctx.lineTo(px + r * 0.72 * pop, tip + r * 0.24 * pop)
        ctx.lineTo(px, tip + r * 0.48 * pop)
        ctx.closePath()
        ctx.fillStyle = '#ffffff'
        ctx.shadowColor = 'rgba(255,255,255,0.8)'
        ctx.shadowBlur = 8
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.restore()
      }
    })

    // Der Punkt
    const readY = mid + sway(readX)
    const atStop = s.u >= limit - 0.002
    let show = 1
    if (!still) {
      show = clamp01(s.u / 0.03)
      if (s.back > 0) show = 1 - clamp01(s.back / T_BACK)
      else if (atStop && !blocked) show *= 1 - clamp01(s.wait / WAIT_END)
    }
    if (blocked && (still || (atStop && s.back === 0))) {
      // Er stößt an: Ein oranger Ring geht auf (= leiser). Im Standbild steht der Ring still.
      const k = still ? 0.35 : (s.wait % 0.8) / 0.8
      ctx.beginPath()
      ctx.arc(readX, readY, 7 + 12 * k, 0, TAU)
      ctx.strokeStyle = `rgba(245,158,11,${0.9 * (1 - k) * show})`
      ctx.lineWidth = 2
      ctx.stroke()
    }
    if (show > 0.01) {
      ctx.globalAlpha = show
      const halo = ctx.createRadialGradient(readX, readY, 0, readX, readY, 14)
      halo.addColorStop(0, 'rgba(143,216,251,0.55)')
      halo.addColorStop(1, 'rgba(143,216,251,0)')
      ctx.beginPath()
      ctx.arc(readX, readY, 14, 0, TAU)
      ctx.fillStyle = halo
      ctx.fill()
      ctx.beginPath()
      ctx.arc(readX, readY, 4.6 + (still ? 0 : Math.sin(time * 6) * 0.6), 0, TAU)
      ctx.fillStyle = '#fff'
      ctx.shadowColor = '#8fd8fb'
      ctx.shadowBlur = 14
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1
    }
  })
  return <canvas ref={canvas} aria-hidden="true" />
}

// ---------------------------------------------------------------------------------------------
// Bühne: Bild mit ruhenden Namensmarken, Legende, Schiene.

type StageProps = {
  value: number
  fest: number
  schild: boolean
  probe: Probe<number>
  setProbe: Dispatch<SetStateAction<Probe<number>>>
  onCommit: (stufe: number) => void
  rootRef: RefObject<HTMLDivElement | null>
}

const Stage = ({ value, fest, schild, probe, setProbe, onCommit, rootRef }: StageProps) => {
  const { explain, explained, taskIndex } = useFrame()
  const uid = useId()
  const zone = zoneOf(value)
  /** Mit welchem Zeiger gerade auf die Schiene gedrückt wird (Maus: erst beim Loslassen festsetzen). */
  const art = useRef('')
  /** Nach einem Klick ruht die Vorschau, bis sich der Zeiger deutlich bewegt (der Griff bleibt auf der Raste). */
  const ruhe = useRef<number | null>(null)
  const ex = explain('schiene')
  const cls = (base: string, id: string) => (explained === id ? `${base} is-explained` : base)

  const pos = (event: ReactPointerEvent<HTMLInputElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const thumb = 11
    return Math.round(
      clamp01((event.clientX - box.left - thumb) / Math.max(1, box.width - 2 * thumb)) * 100,
    )
  }
  const vorschau = (event: ReactPointerEvent<HTMLInputElement>) => {
    if (event.pointerType !== 'mouse') return
    const wert = pos(event)
    if (ruhe.current !== null) {
      if (Math.abs(wert - ruhe.current) < 10) return
      ruhe.current = null
    }
    setProbe({ wert, by: 'maus' })
  }
  const keys = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const jetzt = zoneOf(probe ? probe.wert : fest)
    const zeige = (stufe: number) => {
      event.preventDefault()
      setProbe({ wert: STOPS[Math.max(0, Math.min(STOPS.length - 1, stufe))], by: 'taste' })
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'PageUp')
      zeige(jetzt + 1)
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown' || event.key === 'PageDown')
      zeige(jetzt - 1)
    else if (event.key === 'Home') zeige(0)
    else if (event.key === 'End') zeige(STOPS.length - 1)
    else if (event.key === 'Enter') {
      event.preventDefault()
      if (probe) {
        onCommit(zoneOf(probe.wert))
        // Ein Klick-Ereignis meldet dem Rahmen: Hier bedient jemand selbst (die Vorführung hält an).
        event.currentTarget.click()
      }
    } else if (event.key === 'Escape') {
      setProbe(null)
      ex.onKeyDown(event)
    }
  }
  /** Die Schiene leuchtet, solange die Vorführung einen Schritt zeigt, der sie umlegt. */
  const lit = taskIndex >= 0 && taskIndex <= 2

  return (
    <div ref={rootRef} className="b7-histone3">
      <div className="b6-viz b7-histone3-viz">
        <div className="b7-histone3-pic">
          <Picture value={value} zone={zone} />
          {schild ? <p className="b7-histone3-zelle">{T.zelle}</p> : null}
          <span className={cls('b7-histone3-tag is-gen', 'gen')} {...explain('gen')}>
            <i aria-hidden="true" />
            <span>{T.gen}</span>
          </span>
          <span className={cls('b7-histone3-tag is-punkt', 'punkt')} {...explain('punkt')}>
            <i aria-hidden="true" />
            <span>{T.punkt}</span>
          </span>
          {schild ? (
            <>
              <span className={cls('b7-histone3-name is-haut', 'hautgen')} {...explain('hautgen')}>
                {T.hautGen}
              </span>
              <span
                className={cls('b7-histone3-name is-leber', 'lebergen')}
                {...explain('lebergen')}
              >
                {T.leberGen}
              </span>
            </>
          ) : null}
          <span className="b7-histone3-schema">{T.schema}</span>
        </div>
        <ul className="b7-histone3-key">
          <li className={cls('', 'spule')} {...explain('spule')}>
            <svg className="is-spool" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
              <circle cx="10" cy="10" r="8" />
              <path d="M3.2 11.5 16.8 6.5M4.5 15l12-4.5" />
            </svg>
            <span>{T.legend.spule}</span>
          </li>
          <li className={cls('', 'faden')} {...explain('faden')}>
            <svg viewBox="0 0 28 14" aria-hidden="true" focusable="false">
              <path d="M1 7h26" />
            </svg>
            <span>{T.legend.faden}</span>
          </li>
          <li className={cls('', 'markierung')} {...explain('markierung')}>
            <svg className="is-flag" viewBox="0 0 16 18" aria-hidden="true" focusable="false">
              <path d="M4 17V2" />
              <path className="is-fill" d="M4 2l9 3-9 3z" />
            </svg>
            <span>{T.legend.markierung}</span>
          </li>
          <li className="is-plain">
            <svg className="is-read" viewBox="0 0 28 14" aria-hidden="true" focusable="false">
              <path d="M1 7h19" />
              <circle cx="23" cy="7" r="3.6" />
            </svg>
            {T.legend.gelesen}
          </li>
          <li className="is-plain">
            <svg className="is-silent" viewBox="0 0 28 14" aria-hidden="true" focusable="false">
              <path d="M1 7h26" />
            </svg>
            {T.legend.kaum}
          </li>
        </ul>
      </div>

      <div className="b7-histone3-rail" {...(lit ? { 'data-b6-target': '' } : {})}>
        <span
          id={`${uid}-k`}
          className={cls('b7-histone3-rail-k', 'verpackung')}
          {...explain('verpackung')}
        >
          {T.rangeK}
        </span>
        <input
          type="range"
          className="b7-histone3-input"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-labelledby={`${uid}-k`}
          aria-valuetext={T.valueText[zone]}
          onPointerEnter={(event) => {
            ex.onPointerEnter(event)
            vorschau(event)
          }}
          onPointerMove={(event) => {
            if (event.buttons === 0) vorschau(event)
          }}
          onPointerLeave={(event) => {
            ex.onPointerLeave(event)
            ruhe.current = null
          }}
          onPointerDown={(event) => {
            art.current = event.pointerType
          }}
          onPointerUp={(event) => {
            if (event.pointerType === 'mouse') {
              const wert = pos(event)
              onCommit(zoneOf(wert))
              ruhe.current = wert
            }
            art.current = ''
          }}
          onChange={(event) => {
            const wert = Number(event.target.value)
            // Maus: Ziehen zeigt stufenlos (festgesetzt wird beim Loslassen). Finger und Hilfsmittel: gleich festsetzen.
            if (art.current === 'mouse') setProbe({ wert, by: 'maus' })
            else onCommit(zoneOf(wert))
          }}
          onFocus={ex.onFocus}
          onBlur={(event) => {
            ex.onBlur(event)
            setProbe((current) => (current && current.by === 'taste' ? null : current))
          }}
          onKeyDown={keys}
        />
        <div className="b7-histone3-rasten">
          {T.stufen.map((wort, stufe) => (
            <button
              key={wort}
              type="button"
              tabIndex={-1}
              className={zoneOf(fest) === stufe ? 'b7-histone3-raste is-on' : 'b7-histone3-raste'}
              aria-pressed={zoneOf(fest) === stufe}
              onClick={() => onCommit(stufe)}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setProbe({ wert: STOPS[stufe], by: 'maus' })
              }}
            >
              {wort}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------

export const Histone3 = ({ ui }: { ui: FrameUi }) => {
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
  }))
  const commit = (stufe: number) => {
    setFest(STOPS[stufe])
    setSchritt(-1)
    setProbe(null)
  }

  const value = probe ? probe.wert : fest
  const zone = zoneOf(value)
  const film = !probe && schritt >= 0
  const say = film
    ? T.scenes[schritt].text
    : zone === DENSE
      ? T.say.dense
      : zone === HALF
        ? T.say.half
        : T.say.loose

  return (
    <Frame
      name="histone3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={say}
      sayKey={film ? `s${schritt}` : `z${zone}`}
      learn={T.learn}
      terms={T.terms}
      level={T.level}
      cap={T.cap}
      animated
      onReset={() => zeige(0)}
      deep={T.deep}
    >
      {/* Schild und Gen-Namen nur im Zustand von Schritt 4 (ohne Vorschau: die Namen stehen an festen Stellen). */}
      <Stage
        value={value}
        fest={fest}
        schild={schritt === STANDBILD && probe === null}
        probe={probe}
        setProbe={setProbe}
        onCommit={commit}
        rootRef={rootRef}
      />
    </Frame>
  )
}
