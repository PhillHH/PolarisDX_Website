/**
 * Runde 6, Fassung 3 — Exponat „Der rote Faden" (Kapitel 3, Drehbuch 01 „Exponat: Der rote Faden").
 * Sechs Stationen vom Lebensstil bis zur Gesundheit, am Beispiel Bewegung. Die Stationen sind HTML
 * (Name, Stichwort, Stufen-Punkte; Zeigen oder Antippen legt den Satz der Station über den Ergebnissatz,
 * Klick hält fest, Esc lässt los, Pfeiltasten wandern). Dahinter zeichnet ein Canvas (dekorativ) die Kette,
 * das Licht, das durch die Stationen läuft, Bogen A („Nutzen fürs Leben") und Bogen B („andere Wege").
 * Breit: Kette waagerecht, Bogen A darüber, Bogen B darunter. Schmal (Handy): Kette senkrecht, die Bögen
 * als Klammern am rechten Rand, ihre Beschriftungen über und unter der Kette.
 * Vorführung: Sechs Stationen → Beispiel → Frage 1 → Frage 2 (Endbild, auch Standbild).
 * Sichtbar darunter nur: Merksatz, Schrittliste, Schild (eine Stufe, ein Satz, zwei Quellen) und der
 * Kasten „Zwei Fragen trennen". Die Sätze der Stationen erscheinen beim Zeigen/Antippen (für
 * Vorleseprogramme in der unsichtbaren Liste des Rahmens); Herkunft und weitere Quellen stehen in der
 * Vertiefung „Die Studien dazu" (zu).
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type React from 'react'
import { Frame, Icon, type FrameUi, type Scene, type Term } from '../frame'
import { isMotionOn, useCanvas, useFrame, useMotion } from '../werkzeug'
import { StufeMarke, type Stufe } from '../belege'
import { useBeleg } from '../quellen'
import { Text } from '../text'
import { type Station } from '../faden'
import { STATION_BILD } from '../stationen'
import { teil } from '../inhalt'

type StationText = {
  id: Station
  name: string
  /** Stichwort im Bild (benennt nur das Thema). */
  stichwort: string
  stufe: Stufe
  /** Satz der Station (Erklärung beim Zeigen/Antippen). */
  satz: string
  /** Fachwort (zweite Zeile der Erklärung), falls es eines gibt. */
  fach?: string
}
type FadenTexte3 = {
  title: string
  shows: string
  /** Name der Kette für Vorleseprogramme. */
  kette: string
  schritte: Array<{ label: string; text: string }>
  stationen: StationText[]
  /** Zeichen an der gestrichelten Linie zwischen Station 3 und 4. */
  offen: string
  bogenA: { name: string; stufe: Stufe }
  bogenB: { name: string; stufe: Stufe }
  schema: string
  learn: string
  explainHint: string
  /** Schild unter dem Bild: eine Stufe, ein kurzer Satz, höchstens zwei Quellen (Kennungen). */
  schild: { stufe: Stufe; satz: string; quellen: string[] }
  /** Vertiefung „Die Studien dazu" (zu): Herkunft und Quellen je Station. */
  deep: { titel: string; absaetze: string[] }
  zwei: {
    titel: string
    teile: Array<{ k: string; absaetze: Array<{ text: string; stufe?: Stufe; quellen?: string }> }>
  }
}
const T = teil<FadenTexte3>('faden3')
/** Sechs Stationen, vier Schritte — in jeder Sprache gleich (die Prüfung vergleicht die Listenlängen). */
const anzahl = () => T.stationen.length
const letzter = () => T.schritte.length - 1
const TAU = Math.PI * 2

type Punkt = { x: number; y: number }
type Lage = { l: number; t: number; r: number; b: number }

const klemme = (wert: number) => Math.max(0, Math.min(1, wert))
const lage = (el: Element | null | undefined, box: DOMRect): Lage | null => {
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top }
}
/** Kubische Kurve als Punktfolge. */
const kurve = (p0: Punkt, p1: Punkt, p2: Punkt, p3: Punkt, schritte = 48): Punkt[] => {
  const punkte: Punkt[] = []
  for (let i = 0; i <= schritte; i++) {
    const s = i / schritte
    const u = 1 - s
    punkte.push({
      x: u * u * u * p0.x + 3 * u * u * s * p1.x + 3 * u * s * s * p2.x + s * s * s * p3.x,
      y: u * u * u * p0.y + 3 * u * u * s * p1.y + 3 * u * s * s * p2.y + s * s * s * p3.y,
    })
  }
  return punkte
}
const laengen = (punkte: Punkt[]): number[] => {
  const summe = [0]
  for (let i = 1; i < punkte.length; i++)
    summe.push(
      summe[i - 1] + Math.hypot(punkte[i].x - punkte[i - 1].x, punkte[i].y - punkte[i - 1].y),
    )
  return summe
}
/** Punkt beim Anteil `anteil` (0–1) der Weglänge. */
const punktAuf = (punkte: Punkt[], summe: number[], anteil: number): Punkt => {
  const ziel = klemme(anteil) * summe[summe.length - 1]
  let i = 1
  while (i < summe.length - 1 && summe[i] < ziel) i++
  const stueck = summe[i] - summe[i - 1] || 1
  const k = Math.max(0, Math.min(1, (ziel - summe[i - 1]) / stueck))
  return {
    x: punkte[i - 1].x + (punkte[i].x - punkte[i - 1].x) * k,
    y: punkte[i - 1].y + (punkte[i].y - punkte[i - 1].y) * k,
  }
}

/** Stufen-Punkte ohne Wort im Bild; das Wort steht für Vorleseprogramme dabei. */
const Punkte = ({ stufe }: { stufe: Stufe }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className="b7-faden3-p">
      <span className="b7-faden3-pi" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= voll ? 'is-on' : undefined} />
        ))}
      </span>
      <span className="b6-sr">{ui.stufen[stufe]}</span>
    </span>
  )
}

/** Die Bühne: Kette, Bögen, Licht. `stufe` = Schritt der Vorführung (0–3), `lauf` zählt jedes Zeigen eines Schritts. */
const Kette = ({
  stufe,
  lauf,
  setStufe,
}: {
  stufe: number
  lauf: number
  setStufe: (stufe: number) => void
}) => {
  const { explain, explained, taskIndex } = useFrame()
  const [motion] = useMotion()
  const stationRefs = useRef<Array<HTMLDivElement | null>>([])
  const bildRefs = useRef<Array<HTMLSpanElement | null>>([])
  const aRef = useRef<HTMLParagraphElement>(null)
  const bRef = useRef<HTMLParagraphElement>(null)
  const calm = useRef(false)
  const gesehen = useRef({ key: '', t0: 0 })
  const hi = T.stationen.findIndex((station) => station.id === explained)

  // „Bewegung reduzieren" oder „Bewegung anhalten", solange keine Vorführung läuft: Standbild im Zustand von Schritt 4.
  useEffect(() => {
    calm.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if ((calm.current || !motion) && taskIndex === -1) setStufe(letzter())
  }, [motion, taskIndex, setStufe])

  const canvas = useCanvas((ctx, width, _height, time) => {
    const box = ctx.canvas.getBoundingClientRect()
    const pos: Array<Punkt & { r: number }> = []
    for (let i = 0; i < anzahl(); i++) {
      const el = bildRefs.current[i]
      if (!el) return
      const r = el.getBoundingClientRect()
      if (!r.width) return
      pos.push({
        x: r.left - box.left + r.width / 2,
        y: r.top - box.top + r.height / 2,
        r: r.width / 2,
      })
    }
    const la = lage(aRef.current, box)
    const lb = lage(bRef.current, box)
    if (!la || !lb) return
    const erste = pos[0]
    const letzte = pos[anzahl() - 1]
    const quer = Math.abs(letzte.x - erste.x) > Math.abs(letzte.y - erste.y)
    const bewegt = isMotionOn() && !calm.current
    const key = `${stufe}-${lauf}`
    if (gesehen.current.key !== key) gesehen.current = { key, t0: time }
    // Zeit seit dem Schritt; steht das Bild still, gilt sofort der Endzustand des Schritts.
    const e = bewegt ? time - gesehen.current.t0 : Number.POSITIVE_INFINITY
    const ende = !Number.isFinite(e)

    // ---- Wege der beiden Bögen
    let wegA: Punkt[]
    let wegB: Punkt[]
    const strichA: Punkt[][] = []
    const strichB: Punkt[][] = []
    if (quer) {
      const y0 = erste.y - erste.r - 3
      const scheitelA = la.b + 2
      const ya = (scheitelA - 0.25 * y0) / 0.75
      wegA = kurve(
        { x: erste.x, y: y0 },
        { x: erste.x, y: ya },
        { x: letzte.x, y: ya },
        { x: letzte.x, y: y0 },
      )
      // Bogen B beginnt unter der tiefsten Station, damit er keine Schrift kreuzt.
      let y1 = pos[1].y + pos[1].r
      for (const el of stationRefs.current) y1 = Math.max(y1, lage(el, box)?.b ?? y1)
      y1 += 2
      const scheitelB = lb.t - 2
      const yb = (scheitelB - 0.25 * y1) / 0.75
      wegB = kurve(
        { x: pos[1].x, y: y1 },
        { x: pos[1].x, y: yb },
        { x: pos[anzahl() - 2].x, y: yb },
        { x: pos[anzahl() - 2].x, y: y1 },
      )
    } else {
      // Zwei schmale Klammern am rechten Rand: A außen (Station 1 bis 6), B innen (Station 2 bis 5); sie berühren sich nicht.
      const xA = width - 6
      const xB = width - 18
      const ya = (la.t + la.b) / 2
      const yb = (lb.t + lb.b) / 2
      wegA = [
        { x: la.r + 6, y: ya },
        { x: xA, y: ya },
        { x: xA, y: letzte.y },
        { x: xA - 8, y: letzte.y },
      ]
      strichA.push([
        { x: xA - 8, y: erste.y },
        { x: xA, y: erste.y },
      ])
      wegB = [
        { x: xB - 8, y: pos[1].y },
        { x: xB, y: pos[1].y },
        { x: xB, y: yb },
        { x: lb.r + 6, y: yb },
      ]
      strichB.push([
        { x: xB - 8, y: pos[anzahl() - 2].y },
        { x: xB, y: pos[anzahl() - 2].y },
      ])
    }
    const anteilA = stufe >= 3 ? 1 : stufe === 2 ? klemme((e - 0.2) / 1.4) : 0
    const anteilB = stufe === 3 ? klemme((e - 1) / 1.4) : 0

    // ---- Lichtimpulse (nur, solange sich das Bild bewegen darf)
    const mitte: Punkt[] = pos.map((p) => ({ x: p.x, y: p.y }))
    const summeK = laengen(mitte)
    const aufKette: Array<{ p: Punkt; a: number }> = []
    const aufBogen: Array<{ p: Punkt; a: number }> = []
    let einmal = Number.POSITIVE_INFINITY
    if (!ende) {
      // Schritt 1 der Vorführung: Ein Licht läuft einmal von Station 1 bis 6, jede Station leuchtet auf, wenn es sie erreicht.
      if (stufe === 0 && lauf > 0 && e < 3.2) {
        einmal = e / 3
        aufKette.push({ p: punktAuf(mitte, summeK, einmal), a: 1 })
      } else {
        // Danach ein ruhiger, wiederkehrender Impuls; über die gestrichelte (offene) Strecke nur schwach.
        const s = (stufe === 0 && lauf > 0 ? e - 3.2 : time) % 5.5
        if (s < 4.2) {
          const f = s / 4.2
          const offen = stufe >= 1 && f > 0.4 && f < 0.6
          aufKette.push({
            p: punktAuf(mitte, summeK, f),
            a: (stufe === 3 ? 0.35 : 0.6) * (offen ? 0.35 : 1),
          })
        }
      }
      if (stufe === 2 && e > 1.6) {
        const s = (e - 1.6) % 4.8
        if (s < 3.2) aufBogen.push({ p: punktAuf(wegA, laengen(wegA), s / 3.2), a: 0.85 })
      }
      if (stufe === 3 && e > 2.4) {
        const s = (e - 2.4) % 4.2
        if (s < 2.8) aufBogen.push({ p: punktAuf(wegB, laengen(wegB), s / 2.8), a: 0.9 })
      }
    }

    const leuchtpunkt = (p: Punkt, a: number) => {
      ctx.save()
      ctx.globalAlpha = Math.min(1, a)
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = 'rgba(255,255,255,0.95)'
      ctx.shadowBlur = 16
      ctx.beginPath()
      ctx.arc(p.x, p.y, 4.5, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
    const linie = (punkte: Punkt[], anteil: number) => {
      const summe = laengen(punkte)
      const bis = anteil * summe[summe.length - 1]
      const spitze = punktAuf(punkte, summe, anteil)
      ctx.beginPath()
      ctx.moveTo(punkte[0].x, punkte[0].y)
      for (let i = 1; i < punkte.length; i++) {
        if (summe[i] >= bis) {
          ctx.lineTo(spitze.x, spitze.y)
          break
        }
        ctx.lineTo(punkte[i].x, punkte[i].y)
      }
      ctx.stroke()
      return spitze
    }

    // ---- 1) Lichthöfe hinter den Bildzeichen (die Bildzeichen selbst sind HTML darüber)
    pos.forEach((p, i) => {
      const an = stufe >= 1 || einmal >= i / (anzahl() - 1) - 0.001
      let staerke = an ? 0.34 : 0.08
      for (const impuls of aufKette)
        staerke +=
          Math.max(0, 1 - Math.hypot(impuls.p.x - p.x, impuls.p.y - p.y) / 44) * impuls.a * 0.8
      if (i === hi) staerke = Math.max(staerke, 1)
      const verlauf = ctx.createRadialGradient(p.x, p.y, p.r * 0.8, p.x, p.y, p.r + 18)
      verlauf.addColorStop(0, `rgba(255,255,255,${Math.min(0.6, staerke * 0.5).toFixed(3)})`)
      verlauf.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = verlauf
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r + 18, 0, TAU)
      ctx.fill()
      if (i === hi) {
        ctx.save()
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'
        ctx.lineWidth = 2
        ctx.shadowColor = 'rgba(255,255,255,0.8)'
        ctx.shadowBlur = 12
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r + 5, 0, TAU)
        ctx.stroke()
        ctx.restore()
      }
    })

    // ---- 2) Die Kette: durchgezogen; ab Schritt 2 zwischen Station 3 und 4 gestrichelt (noch offen)
    for (let i = 0; i < anzahl() - 1; i++) {
      const a = pos[i]
      const b = pos[i + 1]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const lang = Math.hypot(dx, dy) || 1
      const ux = dx / lang
      const uy = dy / lang
      const offen = stufe >= 1 && i === 2
      const hell = hi === i || hi === i + 1
      ctx.save()
      ctx.setLineDash(offen ? [5, 6] : [])
      ctx.strokeStyle = hell ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.36)'
      ctx.lineWidth = hell ? 3 : 2
      ctx.beginPath()
      ctx.moveTo(a.x + ux * (a.r + 3), a.y + uy * (a.r + 3))
      ctx.lineTo(b.x - ux * (b.r + 3), b.y - uy * (b.r + 3))
      ctx.stroke()
      ctx.restore()
    }

    // ---- 3) Bogen A und Bogen B: hell, durchgezogen, mit Lichtschein; sie zeichnen sich von Anfang bis Ende
    const bogen = (weg: Punkt[], anteil: number, striche: Punkt[][]) => {
      if (anteil <= 0) return
      ctx.save()
      ctx.strokeStyle = 'rgba(255,255,255,0.92)'
      ctx.lineWidth = 2.4
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.shadowColor = 'rgba(255,255,255,0.55)'
      ctx.shadowBlur = 10
      const spitze = linie(weg, anteil)
      if (anteil >= 1) for (const strich of striche) linie(strich, 1)
      ctx.restore()
      if (anteil < 1) leuchtpunkt(spitze, 1)
    }
    bogen(wegA, anteilA, strichA)
    bogen(wegB, anteilB, strichB)

    // ---- 4) Lichtimpulse obenauf
    for (const impuls of aufKette) leuchtpunkt(impuls.p, impuls.a)
    for (const impuls of aufBogen) leuchtpunkt(impuls.p, impuls.a)
  })

  /** Pfeiltasten wandern von Station zu Station (Fokus = Zeigen). */
  const wandern = (event: React.KeyboardEvent, index: number) => {
    const weiter = event.key === 'ArrowRight' || event.key === 'ArrowDown'
    const zurueck = event.key === 'ArrowLeft' || event.key === 'ArrowUp'
    const ziel = weiter
      ? index + 1
      : zurueck
        ? index - 1
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? anzahl() - 1
            : index
    if (ziel === index || ziel < 0 || ziel >= anzahl()) return
    event.preventDefault()
    stationRefs.current[ziel]?.focus()
  }

  return (
    <div className="b6-viz b7-faden3" data-stufe={stufe}>
      <canvas ref={canvas} className="b7-faden3-cv" aria-hidden="true" />
      <p ref={aRef} className="b7-faden3-bogen is-a">
        <span>{T.bogenA.name}</span>
        <Punkte stufe={T.bogenA.stufe} />
      </p>
      <ol className="b7-faden3-kette" aria-label={T.kette}>
        {T.stationen.map((station, index) => {
          const zeigen = explain(station.id)
          return (
            <li
              key={station.id}
              className={`is-${station.id}`}
              style={{ '--i': index } as React.CSSProperties}
            >
              {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Erklär-Ziel des Rahmens (explain: tabIndex, aria-describedby, Enter/Esc); Pfeiltasten wandern zur nächsten Station */}
              <div
                ref={(el) => {
                  stationRefs.current[index] = el
                }}
                className={index === hi ? 'b7-faden3-st is-on' : 'b7-faden3-st'}
                {...zeigen}
                onKeyDown={(event) => {
                  zeigen.onKeyDown(event)
                  wandern(event, index)
                }}
              >
                <span
                  ref={(el) => {
                    bildRefs.current[index] = el
                  }}
                  className="b7-faden3-b"
                  aria-hidden="true"
                >
                  <Icon name={STATION_BILD[station.id]} />
                </span>
                <span className="b7-faden3-n">{station.name}</span>
                <Punkte stufe={station.stufe} />
                <span className="b7-faden3-w">{station.stichwort}</span>
              </div>
              {index === 2 ? (
                <span className="b7-faden3-q" aria-hidden="true">
                  {T.offen}
                </span>
              ) : null}
            </li>
          )
        })}
      </ol>
      <div className="b7-faden3-fuss">
        <p ref={bRef} className="b7-faden3-bogen is-b">
          <span>{T.bogenB.name}</span>
          <Punkte stufe={T.bogenB.stufe} />
        </p>
        <p className="b7-faden3-schema">{T.schema}</p>
      </div>
    </div>
  )
}

/** Kasten „Zwei Fragen trennen", direkt unter dem Exponat, immer sichtbar (je Frage ein Satz, eine Stufe). */
const ZweiFragen = () => {
  const id = useId()
  return (
    <section className="b7-faden3-zwei" aria-labelledby={id}>
      <h3 id={id}>{T.zwei.titel}</h3>
      {T.zwei.teile.map((teil) => (
        <div key={teil.k}>
          <h4>{teil.k}</h4>
          {teil.absaetze.map((absatz) => (
            <p key={absatz.text}>
              <Text>{absatz.text}</Text>
              {absatz.stufe ? (
                <>
                  {' '}
                  <StufeMarke stufe={absatz.stufe} />
                </>
              ) : null}
              {absatz.quellen ? (
                <>
                  {' '}
                  <Text>{absatz.quellen}</Text>
                </>
              ) : null}
            </p>
          ))}
        </div>
      ))}
    </section>
  )
}

export const FadenExponat = ({ ui }: { ui: FrameUi }) => {
  const [stufe, setStufe] = useState(0)
  const [lauf, setLauf] = useState(0)
  /** Stellt Schritt `n` vollständig her und startet sein Licht neu. */
  const zeige = useCallback((n: number) => {
    setStufe(n)
    setLauf((wert) => wert + 1)
  }, [])
  const scenes: Scene[] = T.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: schritt.text,
    run: () => zeige(index),
  }))
  const terms: Term[] = T.stationen.map((station) => ({
    id: station.id,
    word: station.name,
    text: station.satz,
    ...(station.fach ? { pro: station.fach } : {}),
  }))
  return (
    <>
      <Frame
        name="faden3"
        ui={ui}
        title={T.title}
        shows={T.shows}
        scenes={scenes}
        say={T.schritte[stufe].text}
        sayKey={stufe}
        learn={T.learn}
        terms={terms}
        explainHint={T.explainHint}
        cap={T.schild.satz}
        level={T.schild.stufe}
        sources={T.schild.quellen}
        deep={{ title: T.deep.titel, body: T.deep.absaetze }}
        animated
        onReset={() => zeige(0)}
      >
        <Kette stufe={stufe} lauf={lauf} setStufe={setStufe} />
      </Frame>
      <ZweiFragen />
    </>
  )
}
