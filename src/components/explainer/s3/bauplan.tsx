/**
 * Fassung 3 (Drehbuch 2, Kapitel 6) — Exponat „Bauplan und Mischpult" mit dem Block „Sechs Sätze zur
 * Veränderbarkeit" (immer sichtbar, über `below`: je Satz eine Zeile, die Stufe als drei Punkte; Zeigen oder
 * Antippen der Punkte öffnet eine Karte mit dem Wort der Stufe und der Fachzeile) und der Vertiefung
 * „Die Studien dazu" (Herkunft, Studienarten, weitere Quellen-Marken).
 * Ausgangspunkt: bausteine/pult.tsx (Mischpult, Streifen „Der Text der DNA"), umgedeutet nach Drehbuch:
 *   – Das Pult zeigt keine Lebensstil-Befunde mehr, sondern die Veränderbarkeit selbst: zwölf schmale Regler
 *     mit gelben Knöpfen (Klebezettel-Farbe) und je einer Marke „Ausgangslage". Verschiebt sich ein Knopf,
 *     erscheint ein kleiner Pfeil nach oben oder unten; die Farbe wertet nicht (kein Blau, kein Orange).
 *   – Oben der Bauplan: 16 Buchstaben mit Schloss. Der Prüfstrahl läuft NUR im ersten Schritt (nie direkt nach
 *     dem Rauch-Beispiel), am Ende steht „gleich". In den Beispielen steht der Streifen blass.
 *   – Zellart-Schild über dem Pult (klappt beim Wechsel um), Zeitleiste mit zwei Wörtern je Beispiel darunter.
 *   – Vier Beispiele, immer nur eines zur Zeit, nichts wird zusammengelegt: Rauchen und Rauchstopp (acht
 *     Knöpfe gleiten aus, fünf kehren zurück, drei tragen „bleibt"), Zwillinge (das Pult teilt sich in zwei),
 *     Hunger vor der Geburt (ein Knopf, Etikett gestrichelt), Labortechnik (Pipette schiebt genau einen Regler).
 * Bedienung: Zeigen auf ein Beispiel = Vorschau im Schnelldurchlauf (rund 3 s); Klick, Tipp oder Eingabetaste
 * hält es fest und spielt es in normalem Tempo bis zum Endzustand. Die vier Beispiele sind EIN Tab-Halt mit
 * Pfeiltasten; Fokus = Vorschau, Esc = zurück zum festgehaltenen Beispiel. Zeigen auf Bauplan oder Mischpult
 * erklärt nur (das Bild bleibt).
 * Bild: Canvas über `useCanvas`. Der Ablauf eines Beispiels ist ein Fortschritt 0 … 1 im Canvas; steht die Zeit
 * (Bewegung angehalten oder reduziert), springt er auf 1: Das Standbild zeigt immer den Endzustand.
 * Ruhebild (vor der Vorführung, bei „Bewegung reduzieren"): Schritt 4. Schema, keine Messwerte.
 * Fachliche Freigabe steht aus (siehe Drehbuch „Fachperson muss prüfen").
 */
import { useId, useRef, useState } from 'react'
import type React from 'react'
import { teil } from '../inhalt'
import { Frame, type FrameUi, type Scene, type Term } from '../frame'
import { useCanvas, useFrame, useTarget } from '../werkzeug'
import { StufeMarke } from '../belege'
import { useBeleg } from '../quellen'
import { Karte } from '../karte'
import { Text } from '../text'
import { ohneMarken } from '../marken'
import type { Stufe } from './typen'

/** Sprungmarke zu einem anderen Teil der Seite. `text` muss wörtlich im Satz stehen; `faktor` wählt im Lebensstil-Labor vor. */
type Verweis = { text: string; href: string; faktor?: string }
type Beispiel = {
  id: string
  knopf: string
  /** Zellart-Schild über dem Pult (leer = kein Schild). */
  schild: string
  /** Wörter an den Enden der Zeitleiste. */
  zeit: [string, string]
  info: { satz: string; stufe: Stufe; stufeZusatz?: string; zeile2: string }
  verweis?: Verweis
}
/** Einer der sechs Sätze: höchstens zwölf Wörter, eine Stufe; `zeile2` (Fachwörter, Studienart) steht in der Karte an den Punkten. */
type Satz = { satz: string; stufe: Stufe; zeile2: string }
export type BauplanTexte = {
  anker: string
  title: string
  shows: string
  schritte: Array<{ label: string; text: string; stufe?: Stufe }>
  dna: string
  dnaBleibt: string
  dnaGleich: string
  zellartFest: string
  ausgangslage: string
  schema: string
  beispieleK: string
  beispiele: Beispiel[]
  zwillingA: string
  zwillingB: string
  zwillingNote: string
  bleibt: string
  wachstumsGen: string
  learn: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: { title: string; body: string[] }
  saetze: { titel: string; liste: Satz[] }
}
const T = teil<BauplanTexte>('bauplan')

/** Gleicher Ereignisname wie in gesundheit.tsx: Das Lebensstil-Labor wählt den Faktor vor. */
const SPRUNG_LABOR = 's7-labor-faktor'
/** 16 Buchstaben des Bauplans (wie im bisherigen Mischpult). */
const BUCHSTABEN = 'ATGCCGTACGATCGGA'.split('')

/** Beispiele: 0 Rauchen und Rauchstopp · 1 Zwillinge · 2 Hunger vor der Geburt · 3 Labortechnik. */
const RAUCH = 0
const ZWILLING = 1
const HUNGER = 2
const LABOR = 3
/** Welches Beispiel jeder Schritt der Vorführung festhält (null = nur der Bauplan). Hunger ist nur von Hand erreichbar. */
const SCHRITT_BEISPIEL: Array<number | null> = [null, RAUCH, ZWILLING, LABOR]
/** Umgekehrt: Zu welchem Schritt gehört der Knopf eines Beispiels (für die Markierung in der Vorführung)? */
const BEISPIEL_SCHRITT: Array<number | undefined> = [1, 2, undefined, 3]
/** Ruhebild: der letzte Schritt (Labortechnik). */
const RUHE = LABOR

/** Zwölf Regler. Ausgangslage je Regler als Anteil der Reglerhöhe von unten. */
const N = 12
const BASIS = [0.46, 0.58, 0.4, 0.52, 0.62, 0.44, 0.55, 0.38, 0.5, 0.6, 0.42, 0.54]
/** Rauchen: diese acht Regler gleiten aus (Weg, + nach oben); die Werte sind frei gewählt (Schema). */
const RAUCH_WEG: Array<[number, number]> = [
  [0, 0.5],
  [1, -0.62],
  [3, 0.7],
  [5, -0.55],
  [6, 0.42],
  [8, -0.7],
  [9, 0.58],
  [11, -0.45],
]
/** Diese drei bleiben verschoben (Etikett „bleibt"), die übrigen fünf kehren zurück. Kein Anteil, kein Zeitplan. */
const BLEIBT = [1, 5, 9]
/** Zwillinge: anfangs Knopf für Knopf gleich, mit der Zeit wandern einige verschieden weit. */
const ZWILLING_A = [0, 0.35, 0, -0.42, 0, 0.5, 0, 0, -0.3, 0, 0.22, 0]
const ZWILLING_B = [0, -0.25, 0, 0.32, 0, 0.12, 0, 0, -0.62, 0, 0.5, 0]
/** Hunger: genau ein Knopf (das Wachstums-Gen, weniger Klebezettel). */
const GEN = 7
const GEN_WEG = -0.6
/** Labortechnik: genau ein Regler, von der Pipette geschoben. */
const ZIEL = 4
const ZIEL_WEG = 0.66
/** Dauer eines Beispiels in Sekunden (normal) und als Vorschau beim Zeigen. */
const DAUER = [6.5, 6, 5, 5]
const VORSCHAU = 3
/** Rand links und rechts im Bild und Abstand zwischen den beiden Zwillings-Pulten (px, auch in bauplan.css). */
const RAND = 10
const LUECKE = 18
const GELB = '#fffbeb'

const clamp01 = (u: number) => Math.max(0, Math.min(1, u))
const ease = (u: number) => {
  const v = clamp01(u)
  return v * v * (3 - 2 * v)
}
/** Weicher Anteil zwischen zwei Stellen des Ablaufs. */
const phase = (p: number, from: number, to: number) => ease((p - from) / (to - from))
/** Lage eines Reglers (Einzel-Pult) als CSS-Wert, gleich wie im Canvas. */
const lage = (i: number) =>
  `calc(${RAND}px + (100% - ${2 * RAND}px) * ${((i + 0.5) / N).toFixed(4)})`
const cls = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(' ')

type Ziel = {
  a: number[]
  b: number[]
  split: number
  zeit: number
  bleibt: number
  gen: number
  pip: number
  hub: number
}
/** Zielstellung im Ablauf `p` (0 … 1) eines Beispiels; `modus` -1 = nur der Bauplan (alles in Ausgangslage). */
const zielVon = (modus: number, p: number): Ziel => {
  const z: Ziel = {
    a: Array.from({ length: N }, () => 0),
    b: Array.from({ length: N }, () => 0),
    split: 0,
    zeit: 0,
    bleibt: 0,
    gen: 0,
    pip: 0,
    hub: 0,
  }
  if (modus === RAUCH) {
    const raus = phase(p, 0, 0.22)
    const zurueck = phase(p, 0.55, 0.85)
    for (const [i, weg] of RAUCH_WEG) z.a[i] = weg * raus * (BLEIBT.includes(i) ? 1 : 1 - zurueck)
    z.zeit = phase(p, 0.2, 0.82)
    z.bleibt = phase(p, 0.84, 0.97)
  } else if (modus === ZWILLING) {
    z.split = phase(p, 0, 0.2)
    const weg = phase(p, 0.25, 0.92)
    for (let i = 0; i < N; i++) {
      z.a[i] = ZWILLING_A[i] * weg
      z.b[i] = ZWILLING_B[i] * weg
    }
    z.zeit = phase(p, 0.2, 0.92)
  } else if (modus === HUNGER) {
    z.a[GEN] = GEN_WEG * phase(p, 0, 0.15)
    z.gen = phase(p, 0.08, 0.2)
    z.zeit = phase(p, 0.1, 0.9)
  } else if (modus === LABOR) {
    z.pip = phase(p, 0, 0.35)
    z.a[ZIEL] = ZIEL_WEG * phase(p, 0.38, 0.7)
    z.hub = phase(p, 0.76, 0.95)
    z.zeit = phase(p, 0, 0.95)
  }
  return z
}

type Anim = {
  t: number
  key: string
  p: number
  memo: Record<string, number>
  va: number[]
  vb: number[]
  split: number
  zeit: number
  pip: number
  pipA: number
  hub: number
}
type Lauf = { modus: number; key: string; dauer: number; schnell: boolean }

const rund = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const q = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + q, y)
  ctx.lineTo(x + w - q, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + q)
  ctx.lineTo(x + w, y + h - q)
  ctx.quadraticCurveTo(x + w, y + h, x + w - q, y + h)
  ctx.lineTo(x + q, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - q)
  ctx.lineTo(x, y + q)
  ctx.quadraticCurveTo(x, y, x + q, y)
  ctx.closePath()
}

/**
 * Zeichnet das Mischpult und die Zeitleiste. Setzt außerdem die Deckkraft der HTML-Etiketten über drei
 * CSS-Variablen am Brett (`--b7-bauplan-bleibt`, `--b7-bauplan-gen`, `--b7-bauplan-paare`), damit Bild und
 * Beschriftung genau zusammen erscheinen – auch im Standbild.
 */
const drawPult = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  a: Anim,
  lauf: Lauf,
  brett: HTMLDivElement | null,
  hell: boolean,
) => {
  const dt = a.t < 0 ? 0 : time - a.t
  a.t = time
  const still = dt <= 0
  if (a.key !== lauf.key) {
    a.key = lauf.key
    a.p = lauf.schnell ? 0 : (a.memo[lauf.key] ?? 0)
  }
  a.p = still ? 1 : Math.min(1, a.p + dt / lauf.dauer)
  if (!lauf.schnell) a.memo[lauf.key] = a.p
  const z = zielVon(lauf.modus, a.p)
  const k = still ? 1 : Math.min(1, dt * 9)
  for (let i = 0; i < N; i++) {
    a.va[i] += (z.a[i] - a.va[i]) * k
    a.vb[i] += (z.b[i] - a.vb[i]) * k
  }
  a.split += (z.split - a.split) * k
  a.zeit += (z.zeit - a.zeit) * (still ? 1 : Math.min(1, dt * 14))
  a.pipA += ((lauf.modus === LABOR ? 1 : 0) - a.pipA) * k
  if (lauf.modus === LABOR) {
    a.pip = z.pip
    a.hub = z.hub
  }

  const dpr = ctx.getTransform().a || 1
  // Oben 20 px für Etiketten (Zwillinge, Wachstums-Gen), unten 18 px für „bleibt" und die Zeitleiste (siehe bauplan.css).
  const y0 = 34
  const y1 = h - 58
  const span = Math.max(40, y1 - y0)
  const half = (w - 2 * RAND - LUECKE) / 2
  const einzel = (i: number) => RAND + ((i + 0.5) * (w - 2 * RAND)) / N
  const xa = (i: number) => einzel(i) + (RAND + ((i + 0.5) * half) / N - einzel(i)) * a.split
  const xb = (i: number) =>
    einzel(i) + (RAND + half + LUECKE + ((i + 0.5) * half) / N - einzel(i)) * a.split
  const yKnopf = (i: number, v: number) => y1 - (BASIS[i] + v * 0.32) * span
  const abstand = ((w - 2 * RAND) / N) * (1 - a.split) + (half / N) * a.split
  const kw = Math.max(7, Math.min(18, abstand * 0.62))

  ctx.setLineDash([])
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1

  // Pultflächen: eine, oder zwei halb so breite für die Zwillinge. Beim Erklären leuchtet der Rand.
  const flaeche = (x: number, breite: number, alpha: number) => {
    if (alpha <= 0.01) return
    rund(ctx, x, y0 - 14, breite, span + 28, 8)
    const licht = ctx.createLinearGradient(0, y0 - 14, 0, y1 + 14)
    licht.addColorStop(0, `rgba(255,255,255,${0.07 * alpha})`)
    licht.addColorStop(1, `rgba(255,255,255,${0.02 * alpha})`)
    ctx.fillStyle = licht
    ctx.fill()
    ctx.strokeStyle = `rgba(255,255,255,${(hell ? 0.75 : 0.18) * alpha})`
    ctx.lineWidth = hell ? 1.6 : 1
    if (hell) {
      ctx.shadowColor = 'rgba(255,255,255,0.7)'
      ctx.shadowBlur = 12 * dpr
    }
    ctx.stroke()
    ctx.shadowBlur = 0
  }
  flaeche(RAND - 6, w - 2 * RAND + 12, 1 - a.split)
  flaeche(RAND - 5, half + 10, a.split)
  flaeche(RAND + half + LUECKE - 5, half + 10, a.split)

  // Ein ruhiger Lichtschein wandert langsam über das Pult (Schauwert, ohne Aussage).
  const schein = RAND + ((Math.sin(time * 0.35) + 1) / 2) * (w - 2 * RAND)
  const glanz = ctx.createRadialGradient(
    schein,
    y0 + span * 0.4,
    0,
    schein,
    y0 + span * 0.4,
    span * 0.9,
  )
  glanz.addColorStop(0, 'rgba(143,216,251,0.07)')
  glanz.addColorStop(1, 'rgba(143,216,251,0)')
  ctx.fillStyle = glanz
  ctx.fillRect(0, y0 - 14, w, span + 28)

  const regler = (x: number, i: number, v: number, ziel: number) => {
    // Schiene
    ctx.beginPath()
    ctx.moveTo(x, y0)
    ctx.lineTo(x, y1)
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 2
    ctx.stroke()
    // Marke „Ausgangslage"
    const by = yKnopf(i, 0)
    ctx.beginPath()
    ctx.moveTo(x - kw * 0.75, by)
    ctx.lineTo(x + kw * 0.75, by)
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'
    ctx.lineWidth = 1
    ctx.stroke()
    const ky = yKnopf(i, v)
    const weg = Math.abs(v) > 0.04
    // Weg von der Ausgangslage bis zum Knopf, fein gelb
    if (weg) {
      ctx.beginPath()
      ctx.moveTo(x, by)
      ctx.lineTo(x, ky)
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'
      ctx.lineWidth = 2
      ctx.stroke()
    }
    // Knopf: leuchtet stärker, solange er gleitet
    const gleitet = Math.min(1, Math.abs(ziel - v) * 8)
    rund(ctx, x - kw / 2, ky - 4, kw, 8, 2)
    ctx.fillStyle = GELB
    ctx.shadowColor = GELB
    ctx.shadowBlur = (weg ? 10 : 4 + 2 * Math.sin(time * 1.6 + i)) * dpr + 14 * gleitet * dpr
    ctx.fill()
    ctx.shadowBlur = 0
    // Pfeil nach oben oder unten (neutral weiß, wertet nicht)
    if (weg) {
      const oben = v > 0
      const py = oben ? ky - 10 : ky + 10
      ctx.beginPath()
      ctx.moveTo(x - 3.5, py + (oben ? 2 : -2))
      ctx.lineTo(x, py + (oben ? -2 : 2))
      ctx.lineTo(x + 3.5, py + (oben ? 2 : -2))
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'
      ctx.lineWidth = 1.6
      ctx.stroke()
    }
  }
  for (let i = 0; i < N; i++) regler(xa(i), i, a.va[i], z.a[i])
  if (a.split > 0.01) for (let i = 0; i < N; i++) regler(xb(i), i, a.vb[i], z.b[i])

  // Hunger: gestrichelter Rahmen um den einen Knopf (Ursache offen).
  if (lauf.modus === HUNGER && z.gen > 0.01) {
    const x = xa(GEN)
    const ky = yKnopf(GEN, a.va[GEN])
    ctx.save()
    ctx.globalAlpha = z.gen
    ctx.setLineDash([3, 3])
    rund(ctx, x - kw / 2 - 6, ky - 10, kw + 12, 20, 4)
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.restore()
  }

  // Labortechnik: Die Pipette senkt sich auf genau einen Regler und schiebt ihn.
  if (a.pipA > 0.01) {
    const x = einzel(ZIEL)
    const ky = yKnopf(ZIEL, a.va[ZIEL])
    const spitze = ky - 6 - (1 - a.pip) * 70 - a.hub * 12
    ctx.save()
    ctx.globalAlpha = a.pipA * clamp01(0.25 + a.pip)
    ctx.beginPath()
    ctx.moveTo(x, spitze)
    ctx.lineTo(x - 3, spitze - 10)
    ctx.lineTo(x - 3, spitze - 30)
    ctx.lineTo(x + 3, spitze - 30)
    ctx.lineTo(x + 3, spitze - 10)
    ctx.closePath()
    ctx.fillStyle = 'rgba(255,255,255,0.18)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'
    ctx.lineWidth = 1.3
    ctx.stroke()
    rund(ctx, x - 5.5, spitze - 44, 11, 15, 5)
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.shadowColor = 'rgba(255,255,255,0.8)'
    ctx.shadowBlur = 8 * dpr
    ctx.fill()
    ctx.restore()
  }

  // Zeitleiste: Ein Lichtband füllt sie von links nach rechts.
  const ty = h - 12
  const tw = w - 2 * RAND
  rund(ctx, RAND, ty - 4, tw, 8, 4)
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  ctx.fill()
  if (a.zeit > 0.003) {
    const voll = Math.max(8, tw * a.zeit)
    const band = ctx.createLinearGradient(RAND, 0, RAND + voll, 0)
    band.addColorStop(0, 'rgba(255,255,255,0.25)')
    band.addColorStop(1, 'rgba(255,255,255,0.85)')
    rund(ctx, RAND, ty - 4, voll, 8, 4)
    ctx.fillStyle = band
    ctx.shadowColor = 'rgba(255,255,255,0.6)'
    ctx.shadowBlur = 8 * dpr
    ctx.fill()
    ctx.shadowBlur = 0
    if (a.zeit < 0.995 && !still) {
      ctx.beginPath()
      ctx.arc(RAND + voll - 4, ty, 3.4, 0, Math.PI * 2)
      ctx.fillStyle = '#fff'
      ctx.shadowColor = '#fff'
      ctx.shadowBlur = 14 * dpr
      ctx.fill()
      ctx.shadowBlur = 0
    }
  }

  if (brett) {
    brett.style.setProperty('--b7-bauplan-bleibt', (lauf.modus === RAUCH ? z.bleibt : 0).toFixed(3))
    brett.style.setProperty('--b7-bauplan-gen', (lauf.modus === HUNGER ? z.gen : 0).toFixed(3))
    brett.style.setProperty('--b7-bauplan-paare', a.split.toFixed(3))
  }
}

/** Satz mit Sprungmarke: Der Verweis-Text wird im Satz gesucht und als Link gesetzt (der Satz bleibt wörtlich). */
const MitVerweis = ({ text, verweis }: { text: string; verweis?: Verweis }) => {
  const stelle = verweis ? text.indexOf(verweis.text) : -1
  if (!verweis || stelle < 0) return <Text>{text}</Text>
  return (
    <>
      <Text>{text.slice(0, stelle)}</Text>
      <a
        className="b7-bauplan-sprung"
        href={verweis.href}
        onClick={() => {
          if (verweis.faktor)
            window.dispatchEvent(
              new CustomEvent(SPRUNG_LABOR, {
                detail: { faktor: verweis.faktor, zurueck: `#${T.anker}` },
              }),
            )
        }}
      >
        {verweis.text}
      </a>
      <Text>{text.slice(stelle + verweis.text.length)}</Text>
    </>
  )
}

/** Info-Feld zu einem Beispiel: Name · Satz · Stufe, darunter klein die zweite Zeile mit Quellen. */
const InfoSatz = ({ b }: { b: Beispiel }) => (
  <span className="b7-bauplan-info">
    <b>{b.knopf}</b>
    <span aria-hidden="true"> · </span>
    <Text>{b.info.satz}</Text> <StufeMarke stufe={b.info.stufe} />
    {b.info.stufeZusatz ? <span className="b7-bauplan-zusatz"> {b.info.stufeZusatz}</span> : null}
    <small className="b7-bauplan-zeile2">
      <MitVerweis text={b.info.zeile2} verweis={b.verweis} />
    </small>
  </span>
)

/** Satz eines Schritts der Vorführung (wie in der Schrittliste), mit Stufe, wo das Drehbuch eine nennt. */
const SchrittSatz = ({ s }: { s: BauplanTexte['schritte'][number] }) => (
  <>
    <Text>{s.text}</Text>
    {s.stufe ? (
      <>
        {' '}
        <StufeMarke stufe={s.stufe} />
      </>
    ) : null}
  </>
)

const Schloss = () => (
  <svg className="b7-bauplan-schloss" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9.5h-13zM12 14.5v2.8" />
  </svg>
)

type BuehneProps = {
  fest: number | null
  probe: number | null
  lauf: number
  setProbe: (beispiel: number | null) => void
  waehle: (beispiel: number) => void
}

/** Die Bühne. Eigene Komponente, weil sie Werkzeuge des Rahmens braucht (Erklären, Markierung der Szene). */
const Buehne = ({ fest, probe, lauf, setProbe, waehle }: BuehneProps) => {
  const { explain, explained } = useFrame()
  const mark = useTarget()
  const uid = useId()
  const gezeigt = probe ?? fest
  const modus = gezeigt ?? -1
  const schnell = probe !== null && probe !== fest
  const key = `${modus}|${schnell ? 'v' : lauf}`
  const dauer = schnell ? VORSCHAU : modus >= 0 ? DAUER[modus] : 1
  const brett = useRef<HTMLDivElement>(null)
  const anim = useRef<Anim>({
    t: -1,
    key: '',
    p: 1,
    memo: {},
    va: BASIS.map(() => 0),
    vb: BASIS.map(() => 0),
    split: 0,
    zeit: 0,
    pip: 0,
    pipA: 0,
    hub: 0,
  })
  const hell = explained === 'pult'
  const canvas = useCanvas((ctx, width, height, time) =>
    drawPult(
      ctx,
      width,
      height,
      time,
      anim.current,
      { modus, key, dauer, schnell },
      brett.current,
      hell,
    ),
  )
  const knoepfe = useRef<Array<HTMLButtonElement | null>>([])
  const beispiel = modus >= 0 ? T.beispiele[modus] : null
  const ruhe = modus < 0
  const schild = beispiel?.schild ?? ''
  /** Der eine Tab-Halt der Beispiel-Gruppe. */
  const halt = probe ?? fest ?? 0

  const taste = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const n = T.beispiele.length
    if (event.key === 'Escape') {
      setProbe(null)
      return
    }
    const ziel =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? (index + 1) % n
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? (index - 1 + n) % n
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? n - 1
              : -1
    if (ziel < 0) return
    event.preventDefault()
    knoepfe.current[ziel]?.focus()
  }

  return (
    <div className="b7-bauplan" id={T.anker}>
      <div className="b6-viz b7-bauplan-viz">
        {/* Oben: der Bauplan. Zeigen erklärt nur; das Bild bleibt. */}
        <div
          {...explain('dna')}
          {...mark(0)}
          className={cls(
            'b7-bauplan-dna',
            ruhe ? 'is-ruhe' : 'is-blass',
            explained === 'dna' && 'is-explained',
          )}
        >
          <span className="b7-bauplan-dna-k">
            <Schloss />
            <b>{T.dna}</b>
            <span>{T.dnaBleibt}</span>
          </span>
          <span className="b7-bauplan-zeichen" aria-hidden="true">
            <span className="b7-bauplan-zellen">
              {BUCHSTABEN.map((buchstabe, index) => (
                <i key={index}>{buchstabe}</i>
              ))}
              {ruhe ? <span key={`s${lauf}`} className="b7-bauplan-strahl" /> : null}
            </span>
            <b key={`g${lauf}`} className={ruhe ? 'b7-bauplan-gleich is-da' : 'b7-bauplan-gleich'}>
              {T.dnaGleich}
            </b>
          </span>
        </div>

        {/* Darunter: das Mischpult samt Zellart-Schild und Zeitleiste. Zeigen erklärt nur. */}
        <div {...explain('pult')} className={cls('b7-bauplan-pult', hell && 'is-explained')}>
          <p className="b7-bauplan-schildzeile">
            <span className="b7-bauplan-fest">{T.zellartFest}</span>
            <span
              key={schild || '-'}
              className={schild ? 'b7-bauplan-schild' : 'b7-bauplan-schild is-leer'}
            >
              {schild || '\u00a0'}
            </span>
          </p>
          <div ref={brett} className="b7-bauplan-brett" aria-hidden="true">
            <canvas ref={canvas} />
            <span className="b7-bauplan-marke is-a">{T.zwillingA}</span>
            <span className="b7-bauplan-marke is-b">{T.zwillingB}</span>
            <span className="b7-bauplan-gen" style={{ left: lage(GEN) }}>
              {T.wachstumsGen}
            </span>
            {BLEIBT.map((index) => (
              <span key={index} className="b7-bauplan-bleibt" style={{ left: lage(index) }}>
                {T.bleibt}
              </span>
            ))}
            <span className="b7-bauplan-paare">{T.zwillingNote}</span>
          </div>
          <p className="b7-bauplan-zeit" aria-hidden="true">
            <span>{beispiel ? beispiel.zeit[0] : '\u00a0'}</span>
            <span>{beispiel ? beispiel.zeit[1] : ''}</span>
          </p>
          <p className="b7-bauplan-fuss">
            <span className="b7-bauplan-basis" aria-hidden="true">
              {T.ausgangslage}
            </span>
            <span className="b7-bauplan-schema">{T.schema}</span>
          </p>
        </div>
      </div>

      {/* Ganz unten: vier Beispiele, immer nur eines zur Zeit. Ein Tab-Halt, Pfeiltasten wandern. */}
      <div className="b7-bauplan-knoepfe" role="group" aria-label={T.beispieleK}>
        {T.beispiele.map((b, index) => {
          const szene = BEISPIEL_SCHRITT[index]
          return (
            <button
              key={b.id}
              ref={(el) => {
                knoepfe.current[index] = el
              }}
              type="button"
              className={cls('b6-btn is-quiet b7-bauplan-knopf', gezeigt === index && 'is-gezeigt')}
              aria-pressed={fest === index}
              aria-describedby={`${uid}-b${index}`}
              tabIndex={index === halt ? 0 : -1}
              {...(szene === undefined ? {} : mark(szene))}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setProbe(index)
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') setProbe(null)
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches?.(':focus-visible')) setProbe(index)
              }}
              onBlur={() => setProbe(null)}
              onKeyDown={(event) => taste(event, index)}
              onClick={() => waehle(index)}
            >
              {b.knopf}
            </button>
          )
        })}
        {T.beispiele.map((b, index) => (
          <span key={b.id} id={`${uid}-b${index}`} className="b6-sr">
            {ohneMarken(b.info.satz)}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Stufe als drei Punkte ohne Wort. Zeigen oder Antippen öffnet eine Karte mit dem Wort der Stufe und der Fachzeile. */
const StufePunkte = ({ stufe, zeile2 }: { stufe: Stufe; zeile2: string }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <Karte
      art="wort"
      trigger={
        <span className={`s6-stufe is-${stufe} b7-bauplan-punkte`}>
          <span className="s6-stufe-p" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <i key={n} className={n <= voll ? 'is-on' : undefined} />
            ))}
          </span>
          <span className="b6-sr">{ui.stufen[stufe]}</span>
        </span>
      }
    >
      <b>{ui.stufen[stufe]}</b>
      <span className="s6-kt-fach">{ohneMarken(zeile2)}</span>
    </Karte>
  )
}

/** Block „Sechs Sätze zur Veränderbarkeit": immer sichtbar, je Satz eine Zeile mit der Stufe als Punkte. */
const SechsSaetze = () => {
  const id = useId()
  return (
    <section className="b7-bauplan-saetze" aria-labelledby={id}>
      <h4 id={id}>{T.saetze.titel}</h4>
      <ol>
        {T.saetze.liste.map((satz, index) => (
          <li key={satz.satz}>
            <span className="b7-bauplan-nr" aria-hidden="true">
              {index + 1}
            </span>
            <p>
              <Text>{satz.satz}</Text> <StufePunkte stufe={satz.stufe} zeile2={satz.zeile2} />
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export const Bauplan = ({ ui }: { ui: FrameUi }) => {
  /** Festgehaltenes Beispiel (0–3) oder null = nur der Bauplan (Schritt 1). Ruhebild: Schritt 4. */
  const [fest, setFest] = useState<number | null>(RUHE)
  /** Vorschau beim Zeigen (Maus) oder Tastatur-Fokus. */
  const [probe, setProbe] = useState<number | null>(null)
  /** Zählt jedes Festhalten und jeden Schritt: startet den Ablauf im Bild (und den Prüfstrahl) neu. */
  const [lauf, setLauf] = useState(0)
  /** Wurde von Hand gewählt? Dann zeigt das Info-Feld den ausführlichen Text des Beispiels. */
  const [hand, setHand] = useState(false)

  const zeige = (beispiel: number | null) => {
    setFest(beispiel)
    setHand(false)
    setLauf((n) => n + 1)
  }
  const waehle = (beispiel: number) => {
    setFest(beispiel)
    setHand(true)
    setLauf((n) => n + 1)
  }
  // Die Schrittliste des Rahmens steht in Knöpfen: dort keine Quellen-Links (die Marken stehen im Satzfeld).
  const scenes: Scene[] = T.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: ohneMarken(schritt.text),
    run: () => zeige(SCHRITT_BEISPIEL[index]),
  }))

  const schritt = SCHRITT_BEISPIEL.indexOf(fest)
  const say =
    probe !== null ? (
      <InfoSatz b={T.beispiele[probe]} />
    ) : fest !== null && (hand || schritt < 0) ? (
      <InfoSatz b={T.beispiele[fest]} />
    ) : (
      <SchrittSatz s={T.schritte[Math.max(0, schritt)]} />
    )
  const sayKey =
    probe !== null
      ? `p${probe}`
      : fest !== null && (hand || schritt < 0)
        ? `h${fest}`
        : `s${schritt}`

  return (
    <Frame
      name="bauplan"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={say}
      sayKey={sayKey}
      learn={T.learn}
      terms={T.terms}
      level={T.level}
      cap={T.cap}
      deep={T.deep}
      animated
      onReset={() => {
        setProbe(null)
        zeige(null)
      }}
      below={<SechsSaetze />}
    >
      <Buehne fest={fest} probe={probe} lauf={lauf} setProbe={setProbe} waehle={waehle} />
    </Frame>
  )
}
