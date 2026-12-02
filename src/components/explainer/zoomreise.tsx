/**
 * Runde 6 — „Die Reise ins Innere" in EINEM Bildschirm: dieselbe Zeichnung wie die große Bühne der
 * Website (zoomScene.ts), aber die Seite scrollt nicht. Die Reise läuft von selbst los, sobald sie im
 * Blick steht (einmal, mit Lesezeit je Schritt), und hält am Ende. Jeder Schritt lässt sich antippen;
 * wer das tut, übernimmt selbst. Die Zeichnung selbst lebt immer (dreht, pulsiert). Bei „Bewegung
 * reduzieren" oder „Bewegung anhalten" kein Selbstlauf, ein Standbild je Schritt.
 */
import { useEffect, useRef, useState } from 'react'
import { createZoomScene, type ZoomLabels } from './zoomScene'
import { isMotionOn, onMotionChange, readTime, useMotion, useSpot } from './werkzeug'

type Step = { word: string; text: string }
type Props = {
  title: string
  lead: string
  steps: Step[]
  labels: ZoomLabels
  ui: {
    play: string
    pause: string
    back: string
    next: string
    step: string
    stepsLabel: string
    motionOff: string
    motionOn: string
  }
}

export const ZoomReise = ({ title, lead, steps, labels, ui }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const inView = useSpot(boxRef)
  const [step, setStep] = useState(0)
  const [playingState, setPlaying] = useState(false)
  /** Der Selbstlauf startet nur einmal; danach entscheidet der Mensch. */
  const [started, setStarted] = useState(false)
  const target = useRef(1.45)
  const redraw = useRef<() => void>(() => {})
  const last = steps.length - 1
  /** Am Ende hält die Reise von selbst an. */
  const playing = playingState && step < last

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const still = reduced
    const moving = () => !reduced && isMotionOn()
    const scene = createZoomScene(canvas, {
      labels,
      // Die Zeichnung füllt das Bild: oben knapp unter dem Rand, unten Platz für die Bildzeile.
      headerHeight: () => (canvas.clientWidth < 820 ? -44 : -58),
      textTop: () => canvas.clientHeight + 6,
      footTop: () => canvas.clientHeight + 14,
      still,
    })
    if (!scene) return undefined
    let frame = 0
    let visible = true
    let progress = target.current
    let before = performance.now()
    /** Eigene Uhr der Zeichnung: steht, wenn „Bewegung anhalten" gewählt ist. */
    let clock = 2200
    scene.resize()
    const loop = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - before) / 1000))
      before = now
      const gap = target.current - progress
      if (moving()) {
        clock += delta * 1000
        progress =
          Math.abs(gap) < 0.002
            ? target.current
            : progress + Math.sign(gap) * Math.min(Math.abs(gap), delta * 1.1)
      } else progress = target.current
      scene.draw(progress, clock)
      if (visible && moving()) frame = requestAnimationFrame(loop)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      before = performance.now()
      frame = requestAnimationFrame(loop)
    }
    redraw.current = () => {
      if (!moving() || !visible) loop(performance.now())
    }
    const offMotion = onMotionChange(restart)
    restart()
    const seen = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false
      cancelAnimationFrame(frame)
      if (visible) restart()
    })
    seen.observe(canvas)
    const resized = new ResizeObserver(() => {
      scene.resize()
      loop(performance.now())
    })
    resized.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      resized.disconnect()
      offMotion()
    }
  }, [labels])

  useEffect(() => {
    target.current = step + 1.45
    redraw.current()
  }, [step])

  const [motion, changeMotion] = useMotion()
  // Selbstlauf: beginnt, wenn die Reise kurz ruhig im Blick steht und Bewegung erwünscht ist.
  useEffect(() => {
    if (
      started ||
      !inView ||
      !motion ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return undefined
    const timer = window.setTimeout(() => {
      setStarted(true)
      setPlaying(true)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [started, inView, motion])
  // „Bewegung anhalten" hält auch die Reise an.
  useEffect(
    () =>
      onMotionChange(() => {
        if (!isMotionOn()) setPlaying(false)
      }),
    [],
  )
  // Abspielen: nach der Lesezeit des Schritts einen weiter, am Ende anhalten. Läuft nur im Blick.
  useEffect(() => {
    if (!playing || !inView) return undefined
    const timer = window.setTimeout(
      () => setStep((current) => Math.min(last, current + 1)),
      readTime(steps[step].text.length),
    )
    return () => window.clearTimeout(timer)
  }, [playing, inView, step, last, steps])

  const go = (next: number) => {
    setStarted(true)
    setPlaying(false)
    setStep(Math.max(0, Math.min(last, next)))
  }
  return (
    <section className="s6-zoom" aria-labelledby="s6-zoom-k">
      <div className="s6-zoom-in" ref={boxRef} data-playing={playing ? '' : undefined}>
        <div className="s6-zoom-pic">
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
        <div className="s6-zoom-txt">
          <h2 id="s6-zoom-k">{title}</h2>
          <p className="s6-zoom-lead">{lead}</p>
          <ol className="s6-zoom-steps" aria-label={ui.stepsLabel}>
            {steps.map((item, index) => (
              <li key={item.word}>
                <button
                  type="button"
                  aria-current={index === step ? 'step' : undefined}
                  className={index === step ? 'is-on' : index < step ? 'is-done' : undefined}
                  onClick={() => go(index)}
                >
                  <i aria-hidden="true">{index + 1}</i>
                  <span>{item.word}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="s6-zoom-say" aria-live={playing ? 'off' : 'polite'}>
            <b key={step}>{steps[step].word}</b>
            <p key={`t${step}`}>{steps[step].text}</p>
          </div>
          <div className="s6-zoom-ctl">
            <button
              type="button"
              className="s6-zoom-play"
              onClick={() => {
                setStarted(true)
                if (!playing && step >= last) setStep(0)
                setPlaying(!playing)
              }}
            >
              <span aria-hidden="true">{playing ? '❚❚' : '▶'}</span> {playing ? ui.pause : ui.play}
            </button>
            <button type="button" onClick={() => go(step - 1)} disabled={step === 0}>
              <span aria-hidden="true">←</span> {ui.back}
            </button>
            <button type="button" onClick={() => go(step + 1)} disabled={step === last}>
              {ui.next} <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="s6-zoom-motion"
              aria-pressed={!motion}
              onClick={() => changeMotion(!motion)}
            >
              {motion ? ui.motionOff : ui.motionOn}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
