/**
 * Runde 6, Fassung 3 — Vertiefung „Vom Dauerstress zum Verhalten: ein Modell" (Kapitel 4, Regal unter dem
 * Lebensstil-Labor). Abgeleitet von bausteine/kette.tsx mit kette-psyche.de.json, geändert nach Drehbuch 04a:
 *   – Vier Stationen statt fünf: Dauerstress · Klebezettel · Gene · Verhalten. Nur Station 1 ist gefüllt
 *     (die Cortisol-Ausschüttung ist belegt), die Stationen 2 bis 4 sind Umrisse.
 *   – ALLE Leitungen sind gestrichelt und tragen Fragezeichen-Marken. Die Leuchtspur läuft langsamer als im
 *     Labor und flackert auf jeder Strecke. Oben links das große Schild „Modell", unten fest „Blut und Gehirn".
 *   – An Station 3 erscheint die Leuchtanzeige mit „leiser" und „teils lauter".
 *   – Kein „Weiter"/„Zurück" mehr: Die Vorführung läuft über die Szenen des Rahmens (vier Schritte).
 *     Die Stationen sind Knöpfe: Zeigen = Erklärung der Station UND Vorschau des Schritts (das Licht läuft
 *     bis dorthin), Klick, Tipp oder Enter hält den Schritt fest und lässt die Erklärung stehen.
 *     Fragezeichen-Marken und die beiden Schilder erklären nur.
 * Farben: Das Licht ist warm-weiß. Gelb leuchtet nur die Station der Klebezettel. Blau und Orange kommen nur
 * in der Leuchtanzeige vor (lauter und leiser, immer mit Pfeil und Wort).
 * Das Canvas liegt hinter den Stationen (reine Zier); die Lage der Kreise wird je Bild gemessen. Steht die
 * Uhr (Bewegung aus), zeigt das Bild sofort den Endzustand.
 */
import { useRef, useState, type PointerEvent as ZeigerEreignis } from 'react'
import { Frame, Icon, type FrameUi, type IconName, type Scene, type Term } from '../frame'
import { isMotionOn, useCanvas, useFrame, useMotion, usePreview, useTarget } from '../werkzeug'
import { StufeMarke, type Stufe } from '../belege'
import { useBeleg } from '../quellen'
import { Text } from '../text'
import { teil } from '../inhalt'

type Station = { id: string; name: string; stufe: Stufe }
export type Stressmodell3Texte = {
  title: string
  shows: string
  /** Vier Szenen: Name und ganzer Satz mit Quellen-Marken. */
  schritte: Array<{ name: string; satz: string; stufe: Stufe }>
  /** Name der Liste der Stationen (für Vorleseprogramme). */
  stationenK: string
  /** Vier Stationen; `id` verbindet die Station mit ihrer Erklärung in `terms`. */
  stationen: Station[]
  modell: string
  /** Name der Fragezeichen-Marke für Vorleseprogramme. */
  frage: string
  leiser: string
  teilsLauter: string
  blut: { name: string; stufe: Stufe }
  learn: string
  explainHint: string
  terms: Term[]
  level: Stufe
  cap: string
}
const T = teil<Stressmodell3Texte>('regal', 'stressmodell3')

type Zeigen = (wert: number) => {
  onPointerEnter: (event: ZeigerEreignis) => void
  onPointerLeave: (event: ZeigerEreignis) => void
}

const BILD: IconName[] = ['stress', 'zettel', 'dna', 'gehirn']
/** Station der Klebezettel (gelb) und Station der Gene (Leuchtanzeige). */
const ZETTEL = 1
const GENE = 2
const LAST = 3
/** Leuchtspur: Stationen je Sekunde vorwärts (langsamer als im Labor) und zurück. */
const SPEED = 0.95
const BACK_SPEED = 3
/** Dauer des Rings bei der Ankunft in Sekunden. */
const RING = 0.8
const WHITE = '255,255,255'
const WARM = '255,244,224'
const YELLOW = '255,217,138'
const ink = (rgb: string, alpha: number) =>
  `rgba(${rgb},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`

/** Was das Canvas zwischen zwei Bildern behält. */
type Anim = {
  /** Uhrzeit des letzten Bildes; −1 = noch keines. */
  time: number
  reduced: boolean | null
  /** Wo die Leuchtspur gerade ist: 0 = erste Station … Zwischenwerte heißen: unterwegs. */
  head: number
  /** Je Station: Uhrzeit der Ankunft (für den Ring); −1 = keine. */
  ring: number[]
}
type Kreis = { x: number; y: number; r: number }

const drawLeitung = (
  ctx: CanvasRenderingContext2D,
  time: number,
  a: Anim,
  kreise: Array<HTMLSpanElement | null>,
  schritt: number,
) => {
  if (a.reduced === null) a.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Lage der Kreise aus dem DOM (in CSS-Pixeln, bezogen auf das Canvas).
  const box = ctx.canvas.getBoundingClientRect()
  const pts: Kreis[] = []
  for (const element of kreise) {
    if (!element) return
    const rect = element.getBoundingClientRect()
    pts.push({
      x: rect.left + rect.width / 2 - box.left,
      y: rect.top + rect.height / 2 - box.top,
      r: rect.width / 2,
    })
  }
  if (pts.length < 2) return
  const last = pts.length - 1
  /** Steht die Uhr (Bewegung aus, erstes Bild), wird ohne Weg direkt der Endzustand gezeichnet. */
  const still = a.time < 0 || a.reduced || !isMotionOn()
  const dt = still ? 0 : Math.max(0, time - a.time)
  a.time = time

  // Die Spur nähert sich dem Schritt: vorwärts langsam, zurück schneller.
  const from = a.head
  if (still) a.head = schritt
  else {
    const gap = schritt - a.head
    if (Math.abs(gap) < 0.002) a.head = schritt
    else a.head += Math.sign(gap) * Math.min(Math.abs(gap), (gap > 0 ? SPEED : BACK_SPEED) * dt)
  }
  pts.forEach((_, i) => {
    if (still) a.ring[i] = -1
    else if (from < i && a.head >= i) a.ring[i] = time
  })

  const at = (h: number) => {
    const i = Math.max(0, Math.min(last - 1, Math.floor(h)))
    const f = Math.max(0, Math.min(1, h - i))
    return {
      x: pts[i].x + (pts[i + 1].x - pts[i].x) * f,
      y: pts[i].y + (pts[i + 1].y - pts[i].y) * f,
    }
  }
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // 1 · Die ganze Leitung: gestrichelt und gedimmt. Kein Schritt ist beim Menschen belegt.
  ctx.beginPath()
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.setLineDash([5, 7])
  ctx.lineDashOffset = 0
  ctx.lineWidth = 2
  ctx.strokeStyle = ink(WHITE, 0.26)
  ctx.stroke()

  // 2 · Zurückgelegte Strecke: hell, aber weiter gestrichelt. Jede Strecke flackert für sich.
  for (let seg = 0; seg < last; seg++) {
    const reach = Math.min(1, a.head - seg)
    if (reach <= 0) break
    const p = pts[seg]
    const q = at(seg + reach)
    const flicker = still
      ? 0.85
      : 0.5 + 0.5 * Math.abs(Math.sin(time * 9.7 + seg * 2.3) * Math.sin(time * 3.1 + seg * 1.7))
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
    ctx.lineTo(q.x, q.y)
    ctx.lineDashOffset = still ? 0 : -time * 10
    ctx.lineWidth = 2.6
    ctx.strokeStyle = ink(WARM, 0.85 * flicker)
    ctx.shadowColor = ink(WARM, 0.8)
    ctx.shadowBlur = 10 * flicker
    ctx.stroke()
  }
  ctx.shadowBlur = 0
  ctx.setLineDash([])
  ctx.lineDashOffset = 0

  // 3 · Die Leuchtspur unterwegs: ein kurzer warm-weißer Strich, der flackert.
  if (!still && Math.abs(schritt - a.head) > 0.002) {
    const direction = Math.sign(schritt - a.head)
    const tip = at(a.head)
    const back = at(Math.max(0, Math.min(last, a.head - direction * 0.25)))
    const flick = 0.45 + 0.55 * Math.abs(Math.sin(time * 17))
    const trail = ctx.createLinearGradient(back.x, back.y, tip.x, tip.y)
    trail.addColorStop(0, ink(WARM, 0))
    trail.addColorStop(1, ink(WARM, 0.95 * flick))
    ctx.beginPath()
    ctx.moveTo(back.x, back.y)
    ctx.lineTo(tip.x, tip.y)
    ctx.lineWidth = 4
    ctx.strokeStyle = trail
    ctx.shadowColor = ink(WARM, 0.9)
    ctx.shadowBlur = 14
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  // 4 · Dauerstress: Solange Schritt 1 gilt, gehen drei ruhige Ringe von der Station aus (immer wieder Cortisol).
  if (schritt === 0) {
    const p = pts[0]
    ctx.lineWidth = 1.5
    for (let n = 0; n < 3; n++) {
      const age = (time * 0.45 + n / 3) % 1
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r + 4 + age * 28, 0, Math.PI * 2)
      ctx.strokeStyle = ink(WHITE, 0.5 * (1 - age))
      ctx.stroke()
    }
  }

  // 5 · Ankunft: ein kurzer gestrichelter Ring um die Station.
  pts.forEach((p, i) => {
    if (a.ring[i] < 0) return
    const f = (time - a.ring[i]) / RING
    if (f >= 1) {
      a.ring[i] = -1
      return
    }
    const fade = 1 - f
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r + 4 + f * 20, 0, Math.PI * 2)
    ctx.setLineDash([4, 4])
    ctx.lineWidth = 0.5 + 2.5 * fade
    ctx.strokeStyle = ink(i === ZETTEL ? YELLOW : WHITE, 0.85 * fade * fade)
    ctx.stroke()
    ctx.setLineDash([])
  })
}

/** Stufe als drei Punkte (Zier) mit dem Wort für Vorleseprogramme. */
const Punkte = ({ stufe }: { stufe: Stufe }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className="b7-stressmodell3-punkte">
      <span aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= voll ? 'is-on' : undefined} />
        ))}
      </span>
      <span className="b6-sr">{ui.stufen[stufe]}</span>
    </span>
  )
}

type BuehneProps = {
  /** Schritt, den das Bild zeigt (Vorschau beim Zeigen, sonst der festgehaltene). */
  gezeigt: number
  fest: number
  zeigen: Zeigen
  waehle: (index: number) => void
}

/** Die Bühne. Eigene Komponente, weil sie Werkzeuge des Rahmens braucht (Erklären, Markierung der Szene). */
const Buehne = ({ gezeigt, fest, zeigen, waehle }: BuehneProps) => {
  const { explain, explained } = useFrame()
  const mark = useTarget()
  const [moving] = useMotion()
  const kreise = useRef<Array<HTMLSpanElement | null>>([])
  const anim = useRef<Anim>({ time: -1, reduced: null, head: 0, ring: BILD.map(() => -1) })
  const canvas = useCanvas((ctx, _width, _height, time) =>
    drawLeitung(ctx, time, anim.current, kreise.current, gezeigt),
  )
  /** Zeigbares Bildteil (nur Erklärung): heller Rahmen, solange es erklärt wird. */
  const zeig = (id: string, klasse: string) => ({
    ...explain(id),
    className: [klasse, explained === id ? 'is-explained' : ''].filter(Boolean).join(' '),
  })

  return (
    <div className="b6-viz b7-stressmodell3" data-still={moving ? undefined : ''}>
      <canvas ref={canvas} className="b7-stressmodell3-canvas" aria-hidden="true" />
      <p className="b7-stressmodell3-kopf">
        <span
          {...zeig(
            'modell',
            gezeigt === LAST ? 'b7-stressmodell3-modell is-lit' : 'b7-stressmodell3-modell',
          )}
        >
          {T.modell}
        </span>
      </p>
      <div className="b7-stressmodell3-reihe">
        <ol className="b7-stressmodell3-stationen" aria-label={T.stationenK}>
          {T.stationen.map((station, index) => {
            const erklaert = explain(station.id)
            const vorschau = zeigen(index)
            const klasse = [
              'b7-stressmodell3-li',
              index === 0 ? 'is-belegt' : 'is-umriss',
              index === ZETTEL ? 'is-zettel' : '',
              index <= gezeigt ? 'is-erreicht' : '',
              index === gezeigt ? 'is-jetzt' : '',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <li key={station.id} className={klasse}>
                <button
                  type="button"
                  {...erklaert}
                  className={['b7-stressmodell3-st', explained === station.id ? 'is-explained' : '']
                    .filter(Boolean)
                    .join(' ')}
                  aria-pressed={fest === index}
                  {...mark(index)}
                  onPointerEnter={(event) => {
                    erklaert.onPointerEnter(event)
                    vorschau.onPointerEnter(event)
                  }}
                  onPointerLeave={(event) => {
                    erklaert.onPointerLeave(event)
                    vorschau.onPointerLeave(event)
                  }}
                  onClick={(event) => {
                    erklaert.onClick(event)
                    waehle(index)
                  }}
                >
                  <span
                    className="b7-stressmodell3-kreis"
                    ref={(element) => {
                      kreise.current[index] = element
                    }}
                  >
                    <Icon name={BILD[index]} />
                  </span>
                  <span className="b7-stressmodell3-name">{station.name}</span>
                  <Punkte stufe={station.stufe} />
                </button>
              </li>
            )
          })}
        </ol>
        {/* Fragezeichen-Marken auf den drei Strecken (zwischen den Kreisen). Sie erklären nur. */}
        <div className="b7-stressmodell3-fragen">
          {[0, 1, 2].map((strecke) => (
            <span
              key={strecke}
              {...zeig(
                'frage',
                strecke < gezeigt ? 'b7-stressmodell3-frage is-erreicht' : 'b7-stressmodell3-frage',
              )}
              style={{ left: `${(strecke + 1) * 25}%` }}
            >
              <i aria-hidden="true">?</i>
              <span className="b6-sr">{T.frage}</span>
            </span>
          ))}
        </div>
      </div>
      {/* Leuchtanzeige an Station 3: Platz ist immer reserviert, sichtbar ab dem Schritt „Gene". */}
      <p
        className={gezeigt >= GENE ? 'b7-stressmodell3-anzeige is-an' : 'b7-stressmodell3-anzeige'}
      >
        <span className="b7-stressmodell3-wert is-less">
          <span className="b7-stressmodell3-leds" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="b7-stressmodell3-pfeil" aria-hidden="true">
            ↓
          </span>
          <span>{T.leiser}</span>
        </span>
        <span className="b7-stressmodell3-wert is-more">
          <span className="b7-stressmodell3-leds" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="b7-stressmodell3-pfeil" aria-hidden="true">
            ↑
          </span>
          <span>{T.teilsLauter}</span>
        </span>
      </p>
      <p className="b7-stressmodell3-fuss">
        <span {...zeig('blut', 'b7-stressmodell3-blut')}>
          <Icon name="tropfen" />
          <Icon name="gehirn" />
          <span>{T.blut.name}</span>
          <Punkte stufe={T.blut.stufe} />
        </span>
      </p>
    </div>
  )
}

export const Stressmodell3 = ({ ui }: { ui: FrameUi }) => {
  /** Festgehaltener Schritt: 0 Dauerstress · 1 Klebezettel · 2 Gene · 3 Verhalten. */
  const [fest, setFest] = useState(0)
  const [gezeigt, zeigen] = usePreview(fest)
  const scenes: Scene[] = T.schritte.map((schritt, index) => ({
    label: schritt.name,
    text: schritt.satz,
    run: () => setFest(index),
  }))
  const jetzt = T.schritte[gezeigt]

  return (
    <Frame
      name="stressmodell3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={
        <>
          <Text>{jetzt.satz}</Text> <StufeMarke stufe={jetzt.stufe} />
        </>
      }
      sayKey={gezeigt}
      learn={T.learn}
      terms={T.terms}
      explainHint={T.explainHint}
      level={T.level}
      cap={T.cap}
      animated
      onReset={() => setFest(0)}
    >
      <Buehne gezeigt={gezeigt} fest={fest} zeigen={zeigen} waehle={setFest} />
    </Frame>
  )
}
