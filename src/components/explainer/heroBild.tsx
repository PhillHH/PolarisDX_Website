import { useEffect, useRef } from 'react'
import { createZoomScene, type ZoomLabels } from './zoomScene'
import { isMotionOn, onMotionChange } from './werkzeug'

/** Ganze Reise (Körper → Zelle → Zellkern → Verpackung → DNA → Klebezettel) in Sekunden. */
const DAUER = 34
/** Am Ziel (Klebezettel an der DNA) bleibt das Bild so lange stehen, dann beginnt es neu. */
const HALT = 5
const ENDE = 6.6

/**
 * SC-036: Bild der Bühne — die Zeichnung der „Reise ins Innere" fährt langsam vom Körper bis zum
 * Klebezettel an der DNA und beginnt dann von vorn. Reine Zier (`aria-hidden`); dieselbe Reise
 * steht zum Selbst-Bedienen mit Text in Kapitel 1. Läuft nur im Blick und nur mit Bewegung
 * („Bewegung reduzieren" des Geräts, Schalter „Bewegung anhalten"); sonst steht das Zielbild.
 */
export const HeroBild = ({ labels }: { labels: ZoomLabels }) => {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = createZoomScene(canvas, {
      labels,
      // Schmale Fläche: die Zeichnung beginnt oben am Rand und lässt unten Platz für die Bildzeile.
      headerHeight: () => -56,
      textTop: () => canvas.clientHeight,
      footTop: () => canvas.clientHeight,
      still: reduced,
    })
    if (!scene) return undefined
    const moving = () => !reduced && isMotionOn()
    let frame = 0
    let visible = false
    let before = performance.now()
    let clock = 0
    const progress = () => {
      if (!moving()) return ENDE
      const t = clock % (DAUER + HALT)
      return Math.min(ENDE, (t / DAUER) * ENDE)
    }
    const paint = (now: number) => scene.draw(progress(), now)
    const loop = (now: number) => {
      if (moving()) clock += Math.min(0.05, Math.max(0, (now - before) / 1000))
      before = now
      paint(now)
      if (visible && moving()) frame = requestAnimationFrame(loop)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      before = performance.now()
      frame = requestAnimationFrame(loop)
    }
    scene.resize()
    paint(performance.now())
    const seen = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
      if (visible) restart()
      else cancelAnimationFrame(frame)
    })
    seen.observe(canvas)
    const resized = new ResizeObserver(() => {
      scene.resize()
      paint(performance.now())
    })
    resized.observe(canvas)
    const offMotion = onMotionChange(restart)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      resized.disconnect()
      offMotion()
    }
  }, [labels])
  return (
    <div className="s7-hero-bild" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
