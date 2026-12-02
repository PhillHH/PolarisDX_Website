/**
 * Runde 6, Fassung 3 — Kapitel 5, Exponat „Ursache, Folge oder etwas Drittes?" nach drehbuch2/05-gesundheit.md.
 * Hervorgegangen aus bausteine/cause.tsx (Kopie, Klassen b7-ursache3-*). Geändert nach Drehbuch:
 * - Kästen „Veränderte Klebezettel" (gelbe Zettelform mit Eselsohr) und „Erkrankung"; dazwischen immer eine feine
 *   graue Linie „Zusammenhang". Darüber ein dicker Pfeil (Canvas), der sich je Schritt umbaut.
 * - Vier Schritte statt Auswahl mit Aufgaben: Ursache? · Folge? · Etwas Drittes? · Aus der Forschung.
 *   Schritt 1: Der Pfeil zeichnet sich in 0,4 s von links nach rechts. Schritt 2: Der Pfeil klappt in 0,5 s um
 *   seine Mitte und zeigt nach links. Schritt 3: „Etwas Drittes · zum Beispiel Rauchen" senkt sich 12 px und
 *   blendet ein, zwei Pfeile zeichnen sich nach unten. Schritt 4: Der rechte Kasten blendet zu „Übergewicht"
 *   über, der Pfeil ist durchgezogen und zeigt nach links, am Pfeil „meist Folge" mit Stufe.
 * - Linienart: Möglichkeiten gestrichelt mit Fragezeichen, der Befund durchgezogen. Alles in Textfarbe (weiß).
 * - Halte-Leiste mit vier Knöpfen unter der Zeichnung: Zeigen (0,15 s Ruhe) baut das Bild als Vorschau um,
 *   die Vorschau bleibt, solange der Zeiger im Exponat ist; Klick hält fest; nach dem Wegzeigen 1,5 s, dann
 *   zurück zum festgehaltenen Schritt (sonst zum Ruhebild Schritt 4). Pfeiltasten wandern, Esc löst.
 * - Info-Feld = Satzfeld des Rahmens direkt unter der Leiste: Satz des Schritts (beim Befund mit Quellen-Marken)
 *   und „Zum Vergleich:“ mit kleiner Alltagsszene (Regen, Fieber, Sonne – aus cause übernommen, Farbe nur noch
 *   weiß). Name und Stufe stehen schon in Filmleiste, Schrittliste und Etikett (Auftrag 01.12.: Wortbudget).
 * - Fachwörter (Kausalität, Störfaktor, umgekehrte Kausalität) erscheinen beim Zeigen oder Antippen von
 *   „Zusammenhang“, „Etwas Drittes“ und „meist Folge“; Einzelheiten stehen in der Vertiefung.
 * Steht die Bewegung (Gerät oder „Bewegung anhalten“), gilt sofort der Endzustand.
 */
import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { teil } from '../inhalt'
import { Frame, Icon, type FrameUi, type Scene, type Term } from '../frame'
import { isMotionOn, useAktuell, useCanvas, useFrame, useMedia } from '../werkzeug'
import { StufeMarke } from '../belege'
import { Text } from '../text'
import type { Stufe } from './typen'

type Schritt = {
  label: string
  /** Satz des Schritts (Schrittliste und Satzfeld), ohne Marken. */
  satz: string
  /** Alltagsvergleich (Schritte 1 bis 3). */
  vergleich?: string
  /** Nur beim Befund (Schritt 4): Stufe (am Etikett im Bild) und Quellen-Marken (im Satzfeld). */
  stufe?: Stufe
  quellen?: string
}
export type Ursache3Texte = {
  title: string
  shows: string
  /** Satz „Im Bild" für Vorleseprogramme. */
  imBild: string
  /** Name der Halte-Leiste (für Vorleseprogramme). */
  leisteK: string
  zettel: string
  erkrankung: string
  uebergewicht: string
  drittes: string
  drittesZusatz: string
  zusammenhang: string
  folgeEtikett: string
  vergleichK: string
  hinweisMaus: string
  hinweisTipp: string
  schritte: Schritt[]
  learn: string
  /** Kennungen: zettel, erkrankung, uebergewicht, zusammenhang, drittes, folge. */
  terms: Term[]
  cap: string
  vertiefung: { titel: string; absaetze: string[] }
}

const T = teil<Ursache3Texte>('ursache3')
/** Ruhebild (vor dem Start, nach dem Ende, bei „Bewegung reduzieren"): Schritt 4 „Aus der Forschung". */
const RUHE = 3
/** Standzeiten der vier Schritte (Drehbuch: 7 s · 7 s · 9 s · 8 s). */
const HALTEN = [7000, 7000, 9000, 8000]
const VERWEILEN = 150
const NACHLAUF = 1500

type Pt = [number, number]
type Box = { x: number; y: number; w: number; h: number }
/** Zeichenfläche einer Alltagsszene: Ecke und Größe, Maßeinheit `u` und Gerätefaktor `k` für den Lichtschein. */
type View = Box & { u: number; k: number }
type Szene = (ctx: CanvasRenderingContext2D, v: View, time: number, grow: number) => void
/** Geglättete Werte des Bildes. Sie nähern sich je Bild dem Ziel aus dem Zustand; steht die Bewegung,
 *  gilt sofort das Ziel (das Standbild stimmt immer). */
type Motion = {
  reduced: boolean | null
  time: number
  /** Zuletzt gezeichneter Schritt (−1: noch nie gezeichnet). */
  seen: number
  /** 0: Pfeil von „Veränderte Klebezettel" nach rechts, 1: umgeklappt, Pfeil nach links. */
  flip: number
  /** 0 … 1: Wie weit ist der Bogen gezeichnet? */
  draw: number
  /** Sichtbarkeit des Bogens (in Schritt 3 weg). */
  dome: number
  /** 0 … 1: die zwei Wege von „Etwas Drittes" (gezeichnet von oben nach unten). */
  spokes: number
  /** 0 gestrichelt (Möglichkeit), 1 durchgezogen (Befund). */
  solid: number
  /** Lage der wandernden Punkte. */
  flow: number
  /** Lichtring an der Ursache nach jedem Wechsel (0 … 1). */
  wave: number
}

/** Licht und Linien sind weiß: Blau und Orange bleiben für lauter und leiser reserviert. */
const LIGHT = '255,255,255'
/** Rundung eines Viertelkreises für Bögen mit vier Stützpunkten. */
const ROUND = 0.5523

const unit = (value: number) => Math.max(0, Math.min(1, value))
const ease = (value: number) => {
  const v = unit(value)
  return v * v * (3 - 2 * v)
}
const frac = (value: number) => value - Math.floor(value)
const mix = (from: number, to: number, share: number) => from + (to - from) * share
const ink = (alpha: number) => `rgba(${LIGHT},${Math.round(unit(alpha) * 1000) / 1000})`

/** Punkt auf einem Bogen mit vier Stützpunkten (x0, y0 … x3, y3); `s` läuft von 0 bis 1. */
const at = (c: number[], s: number): Pt => {
  const r = 1 - s
  const k0 = r * r * r
  const k1 = 3 * r * r * s
  const k2 = 3 * r * s * s
  const k3 = s * s * s
  return [
    k0 * c[0] + k1 * c[2] + k2 * c[4] + k3 * c[6],
    k0 * c[1] + k1 * c[3] + k2 * c[5] + k3 * c[7],
  ]
}
/** Punkt auf einem Bogen mit drei Stützpunkten (für die kleinen Szenen). */
const bend = (from: Pt, via: Pt, to: Pt, s: number): Pt => [
  mix(mix(from[0], via[0], s), mix(via[0], to[0], s), s),
  mix(mix(from[1], via[1], s), mix(via[1], to[1], s), s),
]
/** Weicher Lichtfleck. */
const halo = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) => {
  if (alpha <= 0.01 || radius <= 0) return
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, ink(alpha))
  light.addColorStop(1, ink(0))
  ctx.fillStyle = light
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}
/** Leuchtender Punkt mit kurzem Schweif. `where(n)` nennt die Stelle n Schritte hinter dem Punkt. */
const spark = (
  ctx: CanvasRenderingContext2D,
  where: (back: number) => Pt,
  radius: number,
  alpha: number,
  glow: number,
) => {
  if (alpha <= 0.01) return
  for (let back = 4; back >= 1; back--) {
    const [x, y] = where(back)
    ctx.beginPath()
    ctx.arc(x, y, radius * (1 - back * 0.15), 0, Math.PI * 2)
    ctx.fillStyle = ink(alpha * (0.42 - back * 0.09))
    ctx.fill()
  }
  const [x, y] = where(0)
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = ink(alpha)
  ctx.shadowColor = ink(alpha)
  ctx.shadowBlur = glow
  ctx.fill()
  ctx.shadowBlur = 0
}
/** Abgerundeter Rahmen um einen Kasten, um `grow` Pixel nach außen gerückt (als Pfad, ohne Strich). */
const ring = (ctx: CanvasRenderingContext2D, box: Box, grow: number, radius: number) => {
  const x = box.x - grow
  const y = box.y - grow
  const w = box.w + grow * 2
  const h = box.h + grow * 2
  const corner = Math.min(radius + grow, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + corner, y)
  ctx.arcTo(x + w, y, x + w, y + h, corner)
  ctx.arcTo(x + w, y + h, x, y + h, corner)
  ctx.arcTo(x, y + h, x, y, corner)
  ctx.arcTo(x, y, x + w, y, corner)
  ctx.closePath()
}
/** Pfeilspitze: Die Spitze liegt auf (x, y) und zeigt in Richtung `angle`. */
const arrow = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
  glow: number,
  alpha: number,
) => {
  if (size <= 0.03 || alpha <= 0.01) return
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-13 * size, -7 * size)
  ctx.lineTo(-9 * size, 0)
  ctx.lineTo(-13 * size, 7 * size)
  ctx.closePath()
  ctx.fillStyle = ink(0.96 * alpha)
  ctx.shadowColor = ink(0.7 * alpha)
  ctx.shadowBlur = glow
  ctx.fill()
  ctx.restore()
}
/** Fragezeichen am gestrichelten Pfeil: Das ist eine Möglichkeit, kein Befund (dasselbe steht als Text daneben). */
const ask = (ctx: CanvasRenderingContext2D, x: number, y: number, alpha: number) => {
  if (alpha <= 0.01) return
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, y, 12, 0, Math.PI * 2)
  ctx.fillStyle = `rgba(15,23,42,${Math.round(unit(alpha) * 950) / 1000})`
  ctx.fill()
  ctx.strokeStyle = ink(0.75 * alpha)
  ctx.lineWidth = 1.5
  ctx.setLineDash([])
  ctx.stroke()
  ctx.fillStyle = ink(alpha)
  ctx.font = '600 16px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('?', x, y + 1)
  ctx.restore()
}
/** Zeichnet einen Linienzug durch `count + 1` Stellen von `where(0)` bis `where(1)`. */
const stroke = (ctx: CanvasRenderingContext2D, where: (s: number) => Pt, count: number) => {
  ctx.beginPath()
  for (let i = 0; i <= count; i++) {
    const [x, y] = where(i / count)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
}

/** Regen macht die Straße nass: Tropfen fallen aus der Wolke, die Straße beginnt zu glänzen. */
const rain: Szene = (ctx, v, time, grow) => {
  const { u } = v
  const cx = v.x + v.w * 0.4
  const cy = v.y + 14 * u
  const roadTop = v.y + v.h - 22 * u
  const roadLeft = v.x + v.w * 0.04
  const roadRight = v.x + v.w * 0.96
  ctx.fillStyle = ink(0.06 + 0.1 * grow)
  ctx.fillRect(roadLeft, roadTop, roadRight - roadLeft, 16 * u)
  ctx.beginPath()
  ctx.moveTo(roadLeft, roadTop)
  ctx.lineTo(roadRight, roadTop)
  ctx.moveTo(roadLeft, roadTop + 16 * u)
  ctx.lineTo(roadRight, roadTop + 16 * u)
  ctx.strokeStyle = ink(0.4)
  ctx.stroke()
  ctx.beginPath()
  ctx.setLineDash([5 * u, 4.5 * u])
  ctx.moveTo(roadLeft + 3 * u, roadTop + 8 * u)
  ctx.lineTo(roadRight - 3 * u, roadTop + 8 * u)
  ctx.strokeStyle = ink(0.5)
  ctx.stroke()
  ctx.setLineDash([])
  for (let n = 0; n < 4; n++) {
    const gx = mix(roadLeft, roadRight, 0.16 + n * 0.23)
    const gy = roadTop + (n % 2 ? 11.5 : 4.5) * u
    const shine = grow * (0.55 + 0.3 * Math.sin(time * 1.5 + n * 1.9))
    const reach = (3 + 5 * grow) * u
    ctx.beginPath()
    ctx.moveTo(gx - reach, gy)
    ctx.lineTo(gx + reach, gy)
    ctx.strokeStyle = ink(shine)
    ctx.shadowColor = ink(shine)
    ctx.shadowBlur = 6 * u * v.k
    ctx.stroke()
    ctx.shadowBlur = 0
  }
  halo(ctx, mix(roadLeft, roadRight, frac(time * 0.14)), roadTop + 8 * u, 10 * u, 0.3 * grow)
  ctx.beginPath()
  ctx.arc(cx - 10 * u, cy + 2 * u, 6 * u, Math.PI * 0.5, Math.PI * 1.5)
  ctx.arc(cx - 2 * u, cy - 2 * u, 8 * u, Math.PI * 1.1, Math.PI * 1.9)
  ctx.arc(cx + 9 * u, cy + 1.5 * u, 6.5 * u, Math.PI * 1.4, Math.PI * 0.5)
  ctx.closePath()
  ctx.fillStyle = ink(0.14)
  ctx.fill()
  ctx.strokeStyle = ink(0.86)
  ctx.stroke()
  const from = cy + 11 * u
  for (let i = 0; i < 8; i++) {
    const lane = roadTop + (3 + (i % 3) * 4.5) * u
    const fall = lane - from
    const p = frac(time * (0.95 + 0.4 * frac(i * 0.618)) + i * 0.37)
    const x0 = cx - 13 * u + i * 3.6 * u
    const dx = x0 + fall * 0.3 * p
    const dy = from + fall * p
    ctx.beginPath()
    ctx.moveTo(dx, dy)
    ctx.lineTo(dx - 1.5 * u, dy - 5 * u)
    ctx.strokeStyle = ink(0.85 * unit(p / 0.12))
    ctx.stroke()
    if (p < 0.42) {
      const age = p / 0.42
      ctx.beginPath()
      ctx.ellipse(
        x0 + fall * 0.3,
        lane,
        (1.5 + age * 5) * u,
        (0.6 + age * 1.7) * u,
        0,
        0,
        Math.PI * 2,
      )
      ctx.strokeStyle = ink((1 - age) * 0.7)
      ctx.stroke()
    }
  }
}

/** Ein Infekt macht Fieber: Das Virus-Zeichen pulsiert, Punkte wandern zum Thermometer, die Säule steigt. */
const fever: Szene = (ctx, v, time, grow) => {
  const { u } = v
  const line = ctx.lineWidth
  const beat = Math.sin(time * 2.6)
  const tx = v.x + v.w * 0.2
  const tubeTop = v.y + 9 * u
  const bulb = v.y + v.h - 19 * u
  const half = 3.2 * u
  const round = 7 * u
  const neck = Math.asin(half / round)
  const vx = v.x + v.w * 0.72
  const vy = v.y + v.h * 0.46
  const body = 9.5 * u * (1 + 0.07 * beat)
  const from: Pt = [vx - body - 7.5 * u, vy]
  const to: Pt = [tx + half + 3.5 * u, mix(bulb, tubeTop, 0.5)]
  const via: Pt = [(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 9 * u]
  ctx.beginPath()
  ctx.moveTo(from[0], from[1])
  ctx.quadraticCurveTo(via[0], via[1], to[0], to[1])
  ctx.strokeStyle = ink(0.18)
  ctx.stroke()
  const step = (2.2 * u) / Math.max(1, Math.hypot(to[0] - from[0], to[1] - from[1]))
  for (let j = 0; j < 2; j++) {
    const p = frac(j / 2 + time * 0.36)
    spark(
      ctx,
      (back) => bend(from, via, to, unit(p - back * step)),
      1.7 * u,
      unit(Math.min(p, 1 - p) / 0.15),
      6 * u * v.k,
    )
  }
  const spin = time * 0.22
  ctx.strokeStyle = ink(0.86)
  ctx.fillStyle = ink(0.86)
  for (let n = 0; n < 8; n++) {
    const cos = Math.cos(spin + (n * Math.PI) / 4)
    const sin = Math.sin(spin + (n * Math.PI) / 4)
    ctx.beginPath()
    ctx.moveTo(vx + cos * body, vy + sin * body)
    ctx.lineTo(vx + cos * (body + 4.2 * u), vy + sin * (body + 4.2 * u))
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(vx + cos * (body + 5.6 * u), vy + sin * (body + 5.6 * u), 1.5 * u, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.arc(vx, vy, body, 0, Math.PI * 2)
  ctx.fillStyle = ink(0.14)
  ctx.shadowColor = ink(0.5)
  ctx.shadowBlur = 8 * u * v.k
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.stroke()
  ctx.fillStyle = ink(0.55)
  for (let n = 0; n < 3; n++) {
    ctx.beginPath()
    ctx.arc(
      vx + Math.cos(-spin + n * 2.1) * 4 * u,
      vy + Math.sin(-spin + n * 2.1) * 4 * u,
      1.4 * u,
      0,
      Math.PI * 2,
    )
    ctx.fill()
  }
  ctx.beginPath()
  ctx.arc(tx, tubeTop + half, half, Math.PI, 0)
  ctx.arc(tx, bulb, round, -Math.PI / 2 + neck, (Math.PI * 3) / 2 - neck)
  ctx.closePath()
  ctx.fillStyle = ink(0.1)
  ctx.fill()
  ctx.strokeStyle = ink(0.86)
  ctx.stroke()
  for (let n = 0; n < 5; n++) {
    const y = mix(bulb - round - 3 * u, tubeTop + 6 * u, n / 4)
    ctx.beginPath()
    ctx.moveTo(tx - half - 2.5 * u, y)
    ctx.lineTo(tx - half - (n === 2 ? 7.5 : 5) * u, y)
    ctx.strokeStyle = ink(n === 2 ? 0.9 : 0.45)
    ctx.stroke()
  }
  const level = mix(bulb - round - u, tubeTop + 4 * u, unit(0.2 + 0.62 * grow + 0.012 * beat))
  ctx.fillStyle = ink(0.95)
  ctx.strokeStyle = ink(0.95)
  ctx.shadowColor = ink(0.9 * grow)
  ctx.shadowBlur = 9 * u * v.k * grow
  ctx.beginPath()
  ctx.arc(tx, bulb, round - 2.4 * u, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 2.8 * u
  ctx.beginPath()
  ctx.moveTo(tx, bulb)
  ctx.lineTo(tx, level)
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.lineWidth = line
}

/** Im Sommer: Die Sonne (oben, wie „Etwas Drittes") strahlt auf ein Eis und auf einen Menschen, der sich aufheizt. */
const sun: Szene = (ctx, v, time, grow) => {
  const { u } = v
  const sx = v.x + v.w * 0.5
  const sy = v.y + 15 * u
  const ix = v.x + v.w * 0.2
  const cone = v.y + v.h - 27 * u
  const px = v.x + v.w * 0.8
  const base = v.y + v.h - 9 * u
  const ways: Pt[][] = [
    [
      [sx - 8 * u, sy + 7 * u],
      [mix(sx, ix, 0.75), sy + 4 * u],
      [ix + 2 * u, cone - 13 * u],
    ],
    [
      [sx + 8 * u, sy + 7 * u],
      [mix(sx, px, 0.75), sy + 4 * u],
      [px - 2 * u, base - 26 * u],
    ],
  ]
  for (const [from, via, to] of ways) {
    ctx.beginPath()
    ctx.moveTo(from[0], from[1])
    ctx.quadraticCurveTo(via[0], via[1], to[0], to[1])
    ctx.strokeStyle = ink(0.18)
    ctx.stroke()
    const step = (2.2 * u) / Math.max(1, Math.hypot(to[0] - from[0], to[1] - from[1]))
    for (let j = 0; j < 2; j++) {
      const p = frac(j / 2 + time * 0.34)
      spark(
        ctx,
        (back) => bend(from, via, to, unit(p - back * step)),
        1.7 * u,
        unit(Math.min(p, 1 - p) / 0.15),
        6 * u * v.k,
      )
    }
  }
  const spin = time * 0.28
  ctx.strokeStyle = ink(0.86)
  for (let n = 0; n < 10; n++) {
    const cos = Math.cos(spin + (n * Math.PI) / 5)
    const sin = Math.sin(spin + (n * Math.PI) / 5)
    const reach = (13 + 1.2 * Math.sin(time * 2 + n)) * u
    ctx.beginPath()
    ctx.moveTo(sx + cos * 9.5 * u, sy + sin * 9.5 * u)
    ctx.lineTo(sx + cos * reach, sy + sin * reach)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.arc(sx, sy, 6.5 * u, 0, Math.PI * 2)
  ctx.fillStyle = ink(0.96)
  ctx.shadowColor = ink(0.9)
  ctx.shadowBlur = 12 * u * v.k
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.moveTo(ix - 6.2 * u, cone)
  ctx.lineTo(ix, cone + 19 * u)
  ctx.lineTo(ix + 6.2 * u, cone)
  ctx.closePath()
  ctx.fillStyle = ink(0.08)
  ctx.fill()
  ctx.strokeStyle = ink(0.86)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(ix - 3.1 * u, cone + 9.5 * u)
  ctx.lineTo(ix + 4 * u, cone + 3 * u)
  ctx.moveTo(ix + 3.1 * u, cone + 9.5 * u)
  ctx.lineTo(ix - 4 * u, cone + 3 * u)
  ctx.strokeStyle = ink(0.35)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(ix, cone - 4 * u, 7 * u, 0, Math.PI * 2)
  ctx.fillStyle = ink(0.24)
  ctx.fill()
  ctx.strokeStyle = ink(0.86)
  ctx.stroke()
  const drip = frac(time * 0.5)
  ctx.beginPath()
  ctx.arc(
    ix + 6.4 * u,
    cone + (2 + 17 * drip * drip) * u,
    1.4 * u * (1 - 0.3 * drip),
    0,
    Math.PI * 2,
  )
  ctx.fillStyle = ink(0.9 * grow * unit((1 - drip) / 0.2))
  ctx.fill()
  ctx.fillStyle = ink(0.12 + 0.6 * grow)
  ctx.strokeStyle = ink(0.86)
  ctx.shadowColor = ink(0.85 * grow)
  ctx.shadowBlur = 9 * u * v.k * grow
  ctx.beginPath()
  ctx.ellipse(px, base, 12 * u, 11 * u, 0, Math.PI, Math.PI * 2)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.arc(px, base - 17.5 * u, 6.2 * u, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.beginPath()
  ctx.ellipse(px, base, 12 * u, 11 * u, 0, Math.PI, Math.PI * 2)
  ctx.closePath()
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(px, base - 17.5 * u, 6.2 * u, 0, Math.PI * 2)
  ctx.stroke()
}

/** Alltagsszenen in der Reihenfolge der Möglichkeiten. */
const SZENEN: Szene[] = [rain, fever, sun]

/** Kleine Alltagsszene im Info-Feld. Sie baut sich nach jedem Wechsel neu auf (Straße wird nass, Säule steigt …). */
const Vergleich = ({ szene }: { szene: number }) => {
  const ruhig = useRef<boolean | null>(null)
  const canvas = useCanvas((ctx, width, height, time) => {
    if (width < 20 || height < 20) return
    if (ruhig.current === null)
      ruhig.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const still = ruhig.current || !isMotionOn()
    const paint = SZENEN[szene]
    if (!paint) return
    const u = Math.min(width / 100, height / 80)
    const w = Math.min(width, height * 1.25)
    const view: View = { x: (width - w) / 2, y: 0, w, h: height, u, k: ctx.canvas.width / width }
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = Math.max(1.2, 1.5 * u)
    paint(ctx, view, time, still ? 1 : ease(time / 1.2))
  })
  return <canvas ref={canvas} className="b7-ursache3-szene" aria-hidden="true" />
}

/** Info-Feld (Satzfeld des Rahmens): Satz des Schritts (beim Befund mit Quellen-Marken) und Alltagsvergleich. */
const Info = ({ schritt }: { schritt: number }) => {
  const s = T.schritte[schritt] ?? T.schritte[RUHE]
  return (
    <span className="b7-ursache3-info">
      {s.vergleich ? <Vergleich szene={schritt} /> : null}
      <span>{s.satz}</span>
      {s.quellen ? (
        <>
          {' '}
          <Text>{s.quellen}</Text>
        </>
      ) : null}
      {s.vergleich ? (
        <span className="b7-ursache3-vergleich">
          <b>{T.vergleichK}</b> {s.vergleich}
        </span>
      ) : null}
    </span>
  )
}

type StageProps = {
  /** Gezeigter Schritt (Vorschau oder Wahl). */
  schritt: number
  /** Festgehaltener Schritt (Tab-Halt der Leiste). */
  wahl: number
  onWahl: (index: number) => void
  onLoese: () => void
  onVorschau: (index: number) => void
  onRein: () => void
  onRaus: () => void
}

/** Bühne: Zeichnung (Kästen als HTML, Pfeile im Canvas dahinter), darunter die Halte-Leiste. */
const Stage = ({ schritt, wahl, onWahl, onLoese, onVorschau, onRein, onRaus }: StageProps) => {
  const { explain, explained } = useFrame()
  const wurzel = useRef<HTMLDivElement>(null)
  const zettelRef = useRef<HTMLDivElement>(null)
  const rechtsRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const drittesRef = useRef<HTMLDivElement>(null)
  const knoepfe = useRef<Array<HTMLButtonElement | null>>([])
  const verweil = useRef<{ i: number; timer: number }>({ i: -1, timer: 0 })
  const rueck = useAktuell({ onRein, onRaus })
  const motion = useRef<Motion>({
    reduced: null,
    time: 0,
    seen: -1,
    flip: 1,
    draw: 1,
    dome: 1,
    spokes: 0,
    solid: 1,
    flow: 0,
    wave: 1,
  })

  /** Ändert ein gemessenes Teil seine Größe (Schrift lädt nach, Text bricht anders um), wird neu gezeichnet. */
  const [, setMeasured] = useState(0)
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined
    const watch = new ResizeObserver(() => setMeasured((value) => value + 1))
    for (const part of [zettelRef.current, rechtsRef.current, slotRef.current])
      if (part) watch.observe(part)
    return () => watch.disconnect()
  }, [])
  // Das Exponat ist der ganze Rahmen (Zeichnung, Leiste und Info-Feld darunter): Nur wer ihn verlässt, „zeigt weg".
  useEffect(() => {
    const feld = wurzel.current?.closest('[data-explainer-widget]') ?? wurzel.current
    if (!feld) return undefined
    const rein = (event: Event) => {
      if ((event as PointerEvent).pointerType === 'mouse') rueck.current.onRein()
    }
    const raus = (event: Event) => {
      if ((event as PointerEvent).pointerType === 'mouse') rueck.current.onRaus()
    }
    feld.addEventListener('pointerenter', rein)
    feld.addEventListener('pointerleave', raus)
    return () => {
      feld.removeEventListener('pointerenter', rein)
      feld.removeEventListener('pointerleave', raus)
      window.clearTimeout(verweil.current.timer)
    }
  }, [rueck])

  const canvas = useCanvas((ctx, width, height, time) => {
    const m = motion.current
    if (m.reduced === null)
      m.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    /** Steht die Bewegung, gilt sofort der Endzustand. */
    const still = m.reduced || !isMotionOn()
    const dt = Math.max(0, time - m.time)
    m.time = time
    const toward = (value: number, goal: number, rate: number) =>
      still
        ? goal
        : value < goal
          ? Math.min(goal, value + dt * rate)
          : Math.max(goal, value - dt * rate)
    // Schrittwechsel: festlegen, WIE der neue Pfeil entsteht (zeichnen, umklappen oder einblenden).
    if (m.seen !== schritt) {
      const first = m.seen < 0
      m.seen = schritt
      m.wave = 0
      if (first || still) {
        m.flip = schritt === 0 ? 0 : 1
        m.draw = 1
        m.dome = schritt === 2 ? 0 : 1
        m.spokes = schritt === 2 ? 1 : 0
        m.solid = schritt === 3 ? 1 : 0
        m.wave = 1
      } else if (schritt === 0) {
        // Schritt 1: Der Pfeil zeichnet sich von links nach rechts.
        m.flip = 0
        m.draw = 0
      } else if (schritt === 2) {
        // Schritt 3: Die zwei Wege zeichnen sich von oben nach unten.
        m.spokes = 0
      } else if (m.dome < 0.5) {
        // Kein Bogen da (nach Schritt 3): Der Pfeil zeichnet sich von rechts nach links.
        m.flip = 1
        m.draw = 0
      }
      // Sonst steht der Bogen schon: Er klappt um seine Mitte (Schritt 2) bzw. wird durchgezogen (Schritt 4).
    }
    m.dome = toward(m.dome, schritt === 2 ? 0 : 1, 4)
    m.flip = toward(m.flip, schritt === 0 ? 0 : 1, 2)
    m.draw = toward(m.draw, 1, 2.5)
    m.spokes = toward(m.spokes, schritt === 2 ? 1 : 0, schritt === 2 ? 2.5 : 5)
    m.solid = toward(m.solid, schritt === 3 ? 1 : 0, 5)
    m.wave = toward(m.wave, 1, 2.2)
    if (!still) m.flow += dt * 0.3
    if (width < 40 || height < 40) return

    const k = ctx.canvas.width / width
    const origin = ctx.canvas.getBoundingClientRect()
    const place = (el: HTMLElement | null): Box | null => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }
    }
    const a = place(zettelRef.current)
    const b = place(rechtsRef.current)
    const slot = place(slotRef.current)
    const third = place(drittesRef.current)
    if (!a || !b || !slot || !third) return
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    const ax = a.x + a.w / 2
    const ay = a.y - 4
    const bx = b.x + b.w / 2
    const by = b.y - 4
    const cx = (ax + bx) / 2
    const apex = slot.y + slot.h / 2
    const left = [cx, apex, cx + (ax - cx) * ROUND, apex, ax, ay - (ay - apex) * ROUND, ax, ay]
    const right = [cx, apex, cx + (bx - cx) * ROUND, apex, bx, by - (by - apex) * ROUND, bx, by]
    const turn = Math.PI * ease(m.flip)
    const squeeze = Math.cos(turn)
    const lift = Math.sin(turn) * 8
    /** Stelle auf dem Bogen: 0 am Anfang des Pfeils, 1 an der Spitze. Beim Umklappen dreht er sich um seine Mitte. */
    const onDome = (q: number): Pt => {
      const [x, y] = q < 0.5 ? at(left, 1 - 2 * q) : at(right, 2 * q - 1)
      return [cx + (x - cx) * squeeze, y - lift]
    }

    // Die Ursache strahlt ruhig; nach jedem Wechsel geht von ihr ein Lichtring aus.
    const cause = schritt === 0 ? a : schritt === 2 ? third : b
    const breath = 0.16 + 0.05 * Math.sin(time * 2.2)
    halo(
      ctx,
      cause.x + cause.w / 2,
      cause.y + cause.h / 2,
      Math.max(cause.w, cause.h) * 0.75,
      breath,
    )
    if (m.wave < 1) {
      ring(ctx, cause, ease(m.wave) * 14, 12)
      ctx.strokeStyle = ink(0.6 * (1 - m.wave))
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // Der dicke Pfeil über den Kästen: gestrichelt (Möglichkeit) oder durchgezogen (Befund).
    if (m.dome > 0.01) {
      const end = Math.max(0.001, m.draw)
      const along = (s: number) => onDome(s * end)
      if (m.solid < 0.99) {
        stroke(ctx, along, 48)
        ctx.setLineDash([8, 7])
        ctx.strokeStyle = ink(0.9 * m.dome * (1 - m.solid))
        ctx.lineWidth = 3.2
        ctx.stroke()
        ctx.setLineDash([])
      }
      if (m.solid > 0.01) {
        stroke(ctx, along, 48)
        ctx.strokeStyle = ink(0.95 * m.dome * m.solid)
        ctx.lineWidth = 3.8
        ctx.shadowColor = ink(0.6 * m.dome * m.solid)
        ctx.shadowBlur = 10 * k
        ctx.stroke()
        ctx.shadowBlur = 0
      }
      if (m.draw > 0.96) {
        const [hx, hy] = onDome(end)
        const [px, py] = onDome(Math.max(0, end - 0.03))
        arrow(ctx, hx, hy, Math.atan2(hy - py, hx - px), 1.15, 10 * k, m.dome)
      }
      for (let i = 0; i < 3; i++) {
        const p = frac(i / 3 + m.flow)
        const fade = unit(Math.min(p, 1 - p) / 0.1)
        spark(
          ctx,
          (back) => onDome(Math.max(0, (p - back * 0.014) * end)),
          2.6,
          m.dome * (0.45 + 0.55 * m.solid) * fade,
          10 * k,
        )
      }
      const [qx, qy] = onDome(0.5)
      ask(ctx, qx, qy, m.dome * (1 - m.solid) * unit((m.draw - 0.55) / 0.3))
    }

    // Schritt 3: zwei gestrichelte Wege von „Etwas Drittes" zu beiden Kästen.
    if (m.spokes > 0.01) {
      const foot = third.y + third.h + 2
      const spoke = (x: number, y: number, anchor: number) => {
        const sx = third.x + third.w * anchor
        return [sx, foot, sx, foot + (y - foot) * 0.5, x, y - (y - foot) * 0.85, x, y]
      }
      const alpha = unit(m.spokes * 2.5)
      const end = m.spokes
      for (const c of [spoke(ax, ay, 0.28), spoke(bx, by, 0.72)]) {
        stroke(ctx, (s) => at(c, s * end), 32)
        ctx.setLineDash([8, 7])
        ctx.strokeStyle = ink(0.9 * alpha)
        ctx.lineWidth = 3.2
        ctx.stroke()
        ctx.setLineDash([])
        if (end > 0.96) {
          const [hx, hy] = at(c, 1)
          const [px, py] = at(c, 0.96)
          arrow(ctx, hx, hy, Math.atan2(hy - py, hx - px), 1.15, 10 * k, alpha)
        }
        for (let j = 0; j < 2; j++) {
          const p = frac(j / 2 + m.flow * 1.4)
          const fade = unit(Math.min(p, 1 - p) / 0.12)
          spark(
            ctx,
            (back) => at(c, Math.max(0, (p - back * 0.02) * end)),
            2.4,
            alpha * 0.5 * fade,
            10 * k,
          )
        }
        const [qx, qy] = at(c, 0.5)
        ask(ctx, qx, qy, alpha * unit((end - 0.7) / 0.3))
      }
    }
  })

  const zeiger = (index: number) => ({
    onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType !== 'mouse' || verweil.current.i === index) return
      window.clearTimeout(verweil.current.timer)
      verweil.current = { i: index, timer: window.setTimeout(() => onVorschau(index), VERWEILEN) }
    },
    onPointerLeave: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType !== 'mouse' || verweil.current.i !== index) return
      window.clearTimeout(verweil.current.timer)
      verweil.current = { i: -1, timer: 0 }
    },
  })
  const taste = (index: number, event: React.KeyboardEvent<HTMLButtonElement>) => {
    const n = T.schritte.length
    let ziel = -1
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') ziel = (index + 1) % n
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') ziel = (index - 1 + n) % n
    else if (event.key === 'Home') ziel = 0
    else if (event.key === 'End') ziel = n - 1
    else if (event.key === 'Escape') {
      onLoese()
      return
    }
    if (ziel < 0) return
    event.preventDefault()
    knoepfe.current[ziel]?.focus()
  }
  const rechtsId = schritt === 3 ? 'uebergewicht' : 'erkrankung'
  const kasten = (id: string, extra: string) =>
    ['b7-ursache3-kasten', extra, explained === id ? 'is-explained' : ''].filter(Boolean).join(' ')
  /** Klassen eines erklärbaren Teils über oder zwischen den Kästen (sichtbar nur im passenden Schritt). */
  const teil = (id: string, basis: string, an: boolean) =>
    [basis, an ? '' : 'is-aus', explained === id ? 'is-explained' : ''].filter(Boolean).join(' ')
  const befund = T.schritte[RUHE]?.stufe ?? 'hinweise'

  return (
    <div ref={wurzel} className="b7-ursache3">
      <p className="b6-sr">{T.imBild}</p>
      <div className="b6-viz b7-ursache3-viz">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="b7-ursache3-bild">
          {/* Der Platz über der Mitte ist immer da: „Etwas Drittes" (Schritt 3) oder das Etikett am Pfeil (Schritt 4). */}
          <div className="b7-ursache3-slot" ref={slotRef}>
            <div
              ref={drittesRef}
              className={teil('drittes', 'b7-ursache3-drittes', schritt === 2)}
              {...explain('drittes')}
            >
              <span className="b7-ursache3-name">{T.drittes}</span>
              <small>{T.drittesZusatz}</small>
            </div>
            <div
              className={teil('folge', 'b7-ursache3-etikett', schritt === 3)}
              {...explain('folge')}
            >
              <span>{T.folgeEtikett}</span> <StufeMarke stufe={befund} />
            </div>
          </div>
          <div ref={zettelRef} className={kasten('zettel', 'is-zettel')} {...explain('zettel')}>
            <Icon name="zettel" />
            <span className="b7-ursache3-name">{T.zettel}</span>
          </div>
          <div
            className={teil('zusammenhang', 'b7-ursache3-band', true)}
            {...explain('zusammenhang')}
          >
            <i aria-hidden="true" />
            <span>{T.zusammenhang}</span>
          </div>
          <div ref={rechtsRef} className={kasten(rechtsId, 'is-rechts')} {...explain(rechtsId)}>
            <span className="b7-ursache3-namen">
              <span className={schritt === 3 ? 'b7-ursache3-wechsel' : 'b7-ursache3-wechsel is-an'}>
                {T.erkrankung}
              </span>
              <span className={schritt === 3 ? 'b7-ursache3-wechsel is-an' : 'b7-ursache3-wechsel'}>
                {T.uebergewicht}
              </span>
            </span>
          </div>
        </div>
      </div>
      {/* Halte-Leiste: grenzt direkt an das Info-Feld (Satzfeld des Rahmens darunter). */}
      <div className="b7-ursache3-leiste" role="group" aria-label={T.leisteK}>
        {T.schritte.map((item, index) => (
          <button
            key={item.label}
            ref={(el) => {
              knoepfe.current[index] = el
            }}
            type="button"
            className="b6-btn is-quiet"
            aria-pressed={schritt === index}
            tabIndex={wahl === index ? 0 : -1}
            onClick={() => {
              window.clearTimeout(verweil.current.timer)
              verweil.current = { i: index, timer: 0 }
              onWahl(index)
            }}
            onFocus={(event) => {
              if ((event.target as Element).matches?.(':focus-visible')) onWahl(index)
            }}
            onKeyDown={(event) => taste(index, event)}
            {...zeiger(index)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export const Ursache3 = ({ ui }: { ui: FrameUi }) => {
  /** Festgehaltener Schritt (Klick, Tipp, Fokus oder Vorführung); Ruhebild ist Schritt 4. */
  const [wahl, setWahl] = useState(RUHE)
  /** Vorschau beim Zeigen auf einen Knopf der Leiste (nur Maus). */
  const [vorschau, setVorschau] = useState<number | null>(null)
  const maus = useMedia('(hover: hover) and (pointer: fine)', true)
  const verlassen = useRef(0)
  useEffect(() => () => window.clearTimeout(verlassen.current), [])
  const gezeigt = vorschau ?? wahl
  /** Stellt einen Schritt vollständig her. */
  const zeige = (index: number) => {
    setWahl(index)
    setVorschau(null)
  }
  const scenes: Scene[] = T.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: schritt.satz,
    run: () => zeige(index),
    hold: HALTEN[index],
  }))

  return (
    <Frame
      name="ursache3"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={<Info schritt={gezeigt} />}
      sayKey={gezeigt}
      learn={T.learn}
      terms={T.terms}
      explainHint={maus ? T.hinweisMaus : T.hinweisTipp}
      cap={T.cap}
      level="belegt"
      deep={{ title: T.vertiefung.titel, body: T.vertiefung.absaetze }}
      animated
    >
      <Stage
        schritt={gezeigt}
        wahl={wahl}
        onWahl={zeige}
        onLoese={() => zeige(RUHE)}
        onVorschau={setVorschau}
        onRein={() => window.clearTimeout(verlassen.current)}
        onRaus={() => {
          window.clearTimeout(verlassen.current)
          verlassen.current = window.setTimeout(() => setVorschau(null), NACHLAUF)
        }}
      />
    </Frame>
  )
}
