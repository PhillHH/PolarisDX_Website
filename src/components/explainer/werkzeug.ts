/**
 * Werkzeuge des gemeinsamen Rahmens (frame.tsx) ohne eigene Darstellung: Typen, „Bewegung an/aus",
 * welcher Baustein gerade vorführt (useSpot), Lesezeit, Platzhalter, Vorschau beim Zeigen, Kontext
 * des Rahmens, Zeichnen ins Canvas. Getrennt von den Komponenten, damit beide Dateien sauber bleiben.
 */
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type React from 'react'

export type Task = { text: string; done: boolean }
/**
 * Ein Schritt der Vorführung. `run` stellt den Zustand des Schritts VOLLSTÄNDIG her (nicht „eins weiter"),
 * damit Springen, Zurückgehen und Wiederholen stimmen. `label`: Name des Schritts, höchstens drei Wörter.
 * `text`: der ganze Satz dieses Schritts – er steht IMMER sichtbar in der Schrittliste unter dem Bild
 * (niemand muss warten oder zeigen, um ihn zu lesen) und muss für sich allein verständlich sein (kein
 * „er", „dann", „danach" mit Bezug auf den Schritt davor). `hold`: Standzeit in Millisekunden; ohne
 * Angabe richtet sie sich nach der Länge des Satzes.
 */
export type Scene = { label: string; text?: string; run: () => void; hold?: number }
/** Ein erklärtes Wort. `id` verbindet es mit Teilen im Bild (siehe `useFrame().explain`). */
export type Term = { id: string; word: string; text: string; pro?: string }
export type Evidence = 'belegt' | 'hinweise' | 'modell' | 'prinzip' | 'beispiel'
export type FrameUi = {
  tasks: string
  done: string
  result: string
  learn: string
  terms: string
  proWord: string
  pro: string
  reset: string
  more: string
  less: string
  normal: string
  on: string
  off: string
  both: string
  motionOff: string
  motionOn: string
  /** Filmleiste */
  film: string
  play: string
  pause: string
  replay: string
  prevScene: string
  nextScene: string
  /** „{{n}} von {{total}}" */
  sceneOf: string
  /** Steht in der Filmleiste, sobald jemand selbst bedient. */
  free: string
  /** Vor dem Start: „{{total}} Schritte" */
  filmSteps: string
  /** Überschrift der Karte an der Einordnung: „Was sagt die Wissenschaft?" */
  science: string
  /** Name der unsichtbaren Wortliste eines Bildes (für Vorleseprogramme). */
  termsSr: string
  /** Name der Schrittliste unter dem Bild: „Schritt für Schritt" */
  steps: string
  evidence: Record<Evidence, string>
}

/**
 * „Bewegung an/aus" gilt für alle lebendigen Bilder der Seite zugleich (ein Klick hält alles an).
 * Zusammen mit „Bewegung reduzieren" des Geräts ist das die Pause-Möglichkeit für jede Dauerbewegung.
 */
let motionOn = true
const motionListeners = new Set<() => void>()
export const isMotionOn = () => motionOn
export const setMotion = (on: boolean) => {
  motionOn = on
  motionListeners.forEach((listener) => listener())
}
export const onMotionChange = (listener: () => void) => {
  motionListeners.add(listener)
  return () => {
    motionListeners.delete(listener)
  }
}
export const useMotion = (): [boolean, (on: boolean) => void] => {
  const [, refresh] = useState(0)
  useEffect(() => onMotionChange(() => refresh((value) => value + 1)), [])
  return [motionOn, setMotion]
}

/**
 * Welcher Baustein steht gerade im Blick? Immer nur EINER führt vor: der, der (fast) ganz zu sehen ist
 * und der Bildmitte am nächsten liegt. So laufen nie zwei Vorführungen zugleich, und nichts spielt
 * außerhalb des Bildes weiter.
 */
type Spot = { el: Element; set: (active: boolean) => void }
const spots = new Set<Spot>()
let spotNow: Spot | null = null
let spotFrame = 0
let spotsBound = false
/** Höhe der festen Kopfleiste der Website (verdeckt den oberen Rand). */
const TOP_BAR = 96
const pickSpot = () => {
  spotFrame = 0
  const view = window.innerHeight
  const room = Math.max(120, view - TOP_BAR)
  let best: Spot | null = null
  let bestScore = -1
  for (const spot of spots) {
    const box = spot.el.getBoundingClientRect()
    if (box.height <= 0) continue
    const top = Math.max(box.top, TOP_BAR)
    const bottom = Math.min(box.bottom, view)
    if (bottom - top < 0.85 * Math.min(box.height, room)) continue
    const score = 1 - Math.abs((top + bottom) / 2 - (TOP_BAR + room / 2)) / room
    if (score > bestScore) {
      best = spot
      bestScore = score
    }
  }
  if (best !== spotNow) {
    spotNow?.set(false)
    spotNow = best
    best?.set(true)
  }
}
const watchSpots = () => {
  if (!spotFrame) spotFrame = requestAnimationFrame(pickSpot)
}
/** Meldet, ob dieses Element gerade „dran" ist (siehe oben). Auch für die Zoom-Reise der Seite. */
export const useSpot = (ref: React.RefObject<Element | null>): boolean => {
  const [active, setActive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!spotsBound) {
      spotsBound = true
      window.addEventListener('scroll', watchSpots, { passive: true })
      window.addEventListener('resize', watchSpots)
      document.addEventListener('toggle', watchSpots, true)
      document.addEventListener('click', watchSpots, true)
    }
    const spot: Spot = { el, set: setActive }
    spots.add(spot)
    watchSpots()
    return () => {
      spots.delete(spot)
      if (spotNow === spot) spotNow = null
    }
  }, [ref])
  return active
}
/** Standzeit einer Szene aus der Textlänge: genug zum Lesen in ruhigem Tempo, nie endlos. */
export const readTime = (chars: number): number =>
  Math.max(4200, Math.min(11000, 2600 + chars * 55))

/** Setzt `{{name}}`-Platzhalter ein (gleich wie auf der Website). */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/{{(\w+)}}/g, (match, key: string) => (key in values ? String(values[key]) : match))

export type ExplainProps = {
  'data-b6-explain': string
  tabIndex: number
  'aria-describedby': string
  onPointerEnter: (event: React.PointerEvent) => void
  onPointerLeave: (event: React.PointerEvent) => void
  onFocus: (event: React.FocusEvent) => void
  onBlur: (event: React.FocusEvent) => void
  onKeyDown: (event: React.KeyboardEvent) => void
  onClick: (event: React.MouseEvent) => void
}
/**
 * Zeigen als Vorschau: Solange die Maus auf einem Bedienelement liegt, gilt dessen Wert zur Probe; sonst
 * der feste Wert. `[gezeigt, zeigen, istVorschau] = usePreview(fest)`; ans Bedienelement:
 * `{...zeigen(wert)}`. Nur für die Maus – am Handy und mit der Tastatur wird gleich fest gewählt.
 */
export const usePreview = <T>(
  fest: T,
): [
  T,
  (wert: T) => {
    onPointerEnter: (event: React.PointerEvent) => void
    onPointerLeave: (event: React.PointerEvent) => void
  },
  boolean,
] => {
  const [probe, setProbe] = useState<{ wert: T } | null>(null)
  const zeigen = (wert: T) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === 'mouse') setProbe({ wert })
    },
    onPointerLeave: (event: React.PointerEvent) => {
      if (event.pointerType === 'mouse') setProbe(null)
    },
  })
  return [probe ? probe.wert : fest, zeigen, probe !== null]
}
export type FrameContextValue = {
  /** Nummer der Szene, die die Vorführung gerade zeigt (0, 1, 2 …), sonst -1. */
  taskIndex: number
  /** Macht ein Bildteil erklärbar: Zeigen (Maus) oder Antippen zeigt den Text von `terms[id]`. */
  explain: (id: string) => ExplainProps
  /** Gerade erklärtes Wort (id) oder ''. */
  explained: string
  ui: FrameUi
}
export const FrameContext = createContext<FrameContextValue | null>(null)
export const useFrame = (): FrameContextValue => {
  const value = useContext(FrameContext)
  if (!value) throw new Error('useFrame nur innerhalb von <Frame>')
  return value
}
/**
 * Aufgaben bleiben erledigt, auch wenn der Zustand danach wieder verlassen wird (kein Hin und Her der
 * Häkchen). `resetKey` ändern (z. B. beim „Zurücksetzen") löscht die Häkchen.
 */
export const useLatch = (conditions: boolean[], resetKey: string | number = 0): boolean[] => {
  const [latched, setLatched] = useState<boolean[]>(() => conditions.map(() => false))
  const key = useRef(resetKey)
  useEffect(() => {
    if (key.current !== resetKey) {
      key.current = resetKey
      setLatched(conditions.map(() => false))
      return
    }
    setLatched((current) => {
      const next = conditions.map((value, index) => Boolean(current[index]) || value)
      return next.some((value, index) => value !== current[index]) ? next : current
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, ...conditions])
  return latched
}

/**
 * Für das Bedienelement, das eine Szene „bedient": `{...target(2)}` lässt es aufleuchten, solange die
 * Vorführung Szene 2 zeigt. So sieht man, WAS gerade umgelegt wurde — und dass man es selbst kann.
 */
export const useTarget = () => {
  const { taskIndex } = useFrame()
  return (index: number) => (index === taskIndex ? { 'data-b6-target': '' } : {})
}

/**
 * Zeichnet fortlaufend in ein Canvas: `draw(ctx, breite, höhe, zeitInSekunden)`. Läuft nur, solange das
 * Bild zu sehen ist und Bewegung erlaubt ist („Bewegung reduzieren" des Geräts, Knopf „Bewegung
 * anhalten" im Fuß). Steht es, wird es bei jeder Zustandsänderung neu gezeichnet. Übergänge deshalb
 * NICHT nur über die Zeit rechnen: Der Endzustand muss auch im Standbild stimmen.
 * Das Canvas ist dekorativ: `aria-hidden="true"` setzen. Im Baustein `animated` an <Frame> setzen.
 */
export const useCanvas = (
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => void,
) => {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)
  useLayoutEffect(() => {
    drawRef.current = draw
  })
  const repaint = useRef<() => void>(() => {})
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const moving = () => !reduced && isMotionOn()
    let frame = 0
    let visible = true
    let width = 0
    let height = 0
    /** Eigene Uhr: läuft nur, solange sich das Bild bewegen darf — beim Anhalten bleibt es stehen. */
    let clock = 0
    let before = performance.now()
    const size = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const paint = () => {
      ctx.clearRect(0, 0, width, height)
      drawRef.current(ctx, width, height, clock)
    }
    const loop = (now: number) => {
      if (moving()) clock += Math.min(0.05, Math.max(0, (now - before) / 1000))
      before = now
      paint()
      if (visible && moving()) frame = requestAnimationFrame(loop)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      before = performance.now()
      frame = requestAnimationFrame(loop)
    }
    repaint.current = () => {
      if (!visible || !moving()) paint()
    }
    size()
    restart()
    const seen = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
      cancelAnimationFrame(frame)
      if (visible) restart()
    })
    seen.observe(canvas)
    const resized = new ResizeObserver(() => {
      size()
      paint()
    })
    resized.observe(canvas)
    const offMotion = onMotionChange(restart)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      resized.disconnect()
      offMotion()
    }
  }, [])
  useEffect(() => repaint.current())
  return ref
}

/**
 * Ein Verweis, der immer den letzten Wert hält (für Zeitgeber und Ereignisse, die nach dem Rendern
 * laufen). Aktualisiert wird nach dem Rendern, nicht währenddessen.
 */
export const useAktuell = <T>(value: T): React.RefObject<T> => {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}

/** Trifft eine Media-Abfrage zu? Der Server und die erste Darstellung im Browser nehmen `server` an. */
export const useMedia = (query: string, server: boolean): boolean =>
  useSyncExternalStore(
    (changed) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', changed)
      return () => list.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
    () => server,
  )
