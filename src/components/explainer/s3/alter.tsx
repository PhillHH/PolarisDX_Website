/**
 * Fassung 3 (Drehbuch 2, Kapitel 7 „Gesund altern") — zwei Exponate und die Blöcke dazu. Reihenfolge auf der Seite:
 *   1. <ZweiAlter>   Exponat „Zwei Arten von Alter"; darunter (über `below`) die kurze Liste „Klebezettel im
 *                    Alter" (drei Zeilen, Stufe als Punkte); Herkunft und Quellen in der Vertiefung.
 *   2. <Altersuhr>   Exponat „Wie eine Altersuhr rechnet"; Vertiefung „Fünf bekannte Altersuhren".
 *   3. <AlterBloecke> „Was eine Altersuhr nicht zeigt" (drei Zeilen sichtbar, der Rest in „Mehr Grenzen und
 *                    Studien") · „Gewohnheiten und gesundes Altern" (drei Zeilen mit Punkten, Verweis, Vertiefung).
 *   Danach folgt <Verlauf3> aus verlauf3.tsx.
 * Stufen-Punkte: Zeigen oder Antippen öffnet eine Karte mit dem Wort der Stufe und der Fachzeile.
 *
 * Beide Exponate haben nur erklärbare Bildteile (Zeigen, Antippen, Tab = Erklärung; das Bild ändert sich nicht).
 * Keine Zahlen, keine Altersangabe eines Menschen, keine zufälligen Werte. Bilder: je ein Canvas über
 * `useCanvas` hinter HTML-Beschriftungen; das Canvas liest die Lage der Bildflächen aus dem Seitenaufbau
 * (Platzhalter-Elemente), damit Bild und Schrift auf jeder Breite übereinander passen. Der Ablauf eines
 * Schritts ist ein Fortschritt 0 … 1 im Canvas; steht die Zeit (Bewegung angehalten oder reduziert), springt er
 * auf 1. Ruhebild (vor der Vorführung, bei „Bewegung reduzieren"): jeweils Schritt 4.
 * Fachliche Freigabe steht aus (siehe Drehbuch „Fachperson muss prüfen").
 */
import { useId, useRef, useState, type ReactNode } from 'react'
import { teil } from '../inhalt'
import { Frame, type FrameUi, type Scene, type Term } from '../frame'
import { useCanvas, useFrame, useTarget } from '../werkzeug'
import { useBeleg } from '../quellen'
import { Karte } from '../karte'
import { Text } from '../text'
import { ohneMarken } from '../marken'
import type { Stufe } from './typen'

type Schritt = { label: string; text: string }
/** Kurze Zeile mit Stufe; `zeile2` (Fachwörter, Studienart) steht in der Karte an den Punkten. */
type Zeile = { satz: string; stufe: Stufe; zeile2: string }
type Verweis = { text: string; href: string }
type Vertiefung = { title: string; body: string[] }
type ZweiTexte = {
  title: string
  shows: string
  schritte: Schritt[]
  linien: {
    kalender: string
    bio: string
    spielraum: string
    lebensjahre: string
    gesund: string
    eingeschraenkt: string
    spaeter: string
  }
  schema: string
  learn: string
  terms: Term[]
  level: Stufe
  cap: string
  deep: Vertiefung
}
type UhrTexte = {
  title: string
  shows: string
  schritte: Schritt[]
  teile: { probe: string; stellen: string; formel: string; wert: string; spielraum: string }
  schema: string
  learn: string
  terms: Term[]
  level: Stufe
  cap: string
  /** Vertiefung „Fünf bekannte Altersuhren". */
  deep: Vertiefung
}
export type AlterTexte = {
  zwei: ZweiTexte
  jahre: { titel: string; liste: Zeile[] }
  uhr: UhrTexte
  /** Höchstens drei sichtbare Zeilen; eine Stufe für den ganzen Block; der Rest in `mehr`. */
  nicht: { titel: string; stufe: Stufe; zeile2: string; liste: string[]; mehr: Vertiefung }
  gewohnheiten: {
    titel: string
    zeilen: Zeile[]
    tun: string
    tunVerweise: Verweis[]
    deep: Vertiefung
  }
}
const T = teil<AlterTexte>('alter')

/** Ruhebild beider Exponate: der letzte Schritt. */
const RUHE = 3

type Rect = { x: number; y: number; w: number; h: number }
const clamp01 = (u: number) => Math.max(0, Math.min(1, u))
const ease = (u: number) => {
  const v = clamp01(u)
  return v * v * (3 - 2 * v)
}
const phase = (p: number, from: number, to: number) => ease((p - from) / (to - from))
const cls = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(' ')
/** Lage eines Elements relativ zum Canvas (Platzhalter im Seitenaufbau). */
const lageIm = (canvas: HTMLCanvasElement, el: HTMLElement | null): Rect | null => {
  if (!el) return null
  const c = canvas.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height }
}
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
/** Lichtring um einen erklärten Bildteil. */
const lichtring = (ctx: CanvasRenderingContext2D, r: Rect, dpr: number) => {
  rund(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 8)
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 1.5
  ctx.shadowColor = 'rgba(255,255,255,0.8)'
  ctx.shadowBlur = 12 * dpr
  ctx.stroke()
  ctx.shadowBlur = 0
}
/** Fortschritt eines Schritts: neu ab 0 bei neuem Schlüssel; steht die Zeit, sofort 1. Gibt den Zeitschritt zurück. */
type Uhrwerk = { t: number; key: string; q: number }
const takt = (a: Uhrwerk, time: number, key: string, dauer: number): number => {
  const dt = a.t < 0 ? 0 : time - a.t
  a.t = time
  if (a.key !== key) {
    a.key = key
    a.q = 0
  }
  a.q = dt <= 0 ? 1 : Math.min(1, a.q + dt / dauer)
  return dt
}
/** Steigt ein Ziel, folgt der Wert sofort (der Schritt selbst ist schon weich); fällt es, blendet er kurz aus. */
const folge = (wert: number, ziel: number, dt: number) =>
  dt <= 0 || ziel >= wert ? ziel : Math.max(ziel, wert - dt * 3)

// ================================================================================================
// Exponat „Zwei Arten von Alter"

const Z = teil<AlterTexte['zwei']>('alter', 'zwei')
/** Dauer der Schritte im Bild (s). */
const DAUER_ZWEI = [3.5, 3, 2.5, 3]
/** Striche des Lineals (ohne Beschriftung). */
const STRICHE = 24

type ZweiAnim = Uhrwerk & { striche: number; band: number; breit: number; rand: number }

const drawZwei = (
  ctx: CanvasRenderingContext2D,
  time: number,
  a: ZweiAnim,
  stufe: number,
  key: string,
  bahn1: HTMLElement | null,
  bahn2: HTMLElement | null,
  erklaert: string,
) => {
  const dt = takt(a, time, key, DAUER_ZWEI[stufe] ?? 3)
  const still = dt <= 0
  a.striche = folge(a.striche, stufe === 0 ? phase(a.q, 0, 0.8) : 1, dt)
  a.band = folge(a.band, stufe === 0 ? 0 : stufe === 1 ? phase(a.q, 0, 0.5) : 1, dt)
  const breitZiel = stufe >= 2 ? 0.085 : 0.035
  a.breit = still ? breitZiel : a.breit + (breitZiel - a.breit) * Math.min(1, dt * 2.2)
  a.rand = folge(a.rand, stufe < 2 ? 0 : stufe === 2 ? phase(a.q, 0.25, 0.75) : 1, dt)

  const r1 = lageIm(ctx.canvas, bahn1)
  const r2 = lageIm(ctx.canvas, bahn2)
  if (!r1 || !r2) return
  const dpr = ctx.getTransform().a || 1
  const x0 = r1.x + 10
  const x1 = r1.x + r1.w - 10
  const breite = x1 - x0
  ctx.setLineDash([])
  ctx.lineCap = 'round'
  ctx.shadowBlur = 0

  // Zeiger: läuft gleichmäßig von links nach rechts und beginnt dann ruhig von vorn.
  const lauf = (0.58 + time * 0.085) % 1
  const sicht = Math.min(1, lauf / 0.04, (1 - lauf) / 0.04)
  const zx = x0 + lauf * breite

  // Linie 1: Lineal mit gleichmäßigen Strichen (ohne Zahlen).
  const ly = r1.y + r1.h * 0.7
  ctx.beginPath()
  ctx.moveTo(x0, ly)
  ctx.lineTo(x0 + breite * Math.max(0.02, a.striche), ly)
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.beginPath()
  for (let k = 0; k <= STRICHE; k++) {
    const u = k / STRICHE
    if (u > a.striche + 0.001) break
    const x = x0 + u * breite
    ctx.moveTo(x, ly)
    ctx.lineTo(x, ly - (k % 4 === 0 ? 12 : 6))
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'
  ctx.lineWidth = 1.2
  ctx.stroke()
  const hellK = erklaert === 'kalender'
  ctx.save()
  ctx.globalAlpha = sicht
  ctx.beginPath()
  ctx.moveTo(zx, r1.y + 6)
  ctx.lineTo(zx, ly + 6)
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 2
  ctx.shadowColor = 'rgba(255,255,255,0.9)'
  ctx.shadowBlur = (hellK ? 18 : 9) * dpr
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(zx - 5, r1.y + 2)
  ctx.lineTo(zx + 5, r1.y + 2)
  ctx.lineTo(zx, r1.y + 9)
  ctx.closePath()
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.restore()

  // Linie 2: weiches Band statt Zeiger, mal etwas davor, mal etwas dahinter. Feine Hilfslinie: wo der Zeiger steht.
  const by0 = r2.y + 6
  const by1 = r2.y + r2.h - 6
  ctx.beginPath()
  ctx.moveTo(x0, by1)
  ctx.lineTo(x1, by1)
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 1
  ctx.stroke()
  if (a.band > 0.01) {
    ctx.save()
    ctx.globalAlpha = a.band * sicht
    ctx.setLineDash([2, 4])
    ctx.beginPath()
    ctx.moveTo(zx, ly + 8)
    ctx.lineTo(zx, by1)
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.setLineDash([])
    const versatz = 0.035 * Math.sin(time * 0.53) + 0.02 * Math.sin(time * 1.37 + 1)
    const bx = zx + versatz * breite
    const bw = a.breit * breite
    const licht = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0)
    licht.addColorStop(0, 'rgba(255,255,255,0.04)')
    licht.addColorStop(0.5, 'rgba(255,255,255,0.34)')
    licht.addColorStop(1, 'rgba(255,255,255,0.04)')
    ctx.fillStyle = licht
    rund(ctx, bx - bw, by0, bw * 2, by1 - by0, 6)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(bx, by0 + 4)
    ctx.lineTo(bx, by1 - 4)
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    if (a.rand > 0.01) {
      const hellS = erklaert === 'spielraum'
      ctx.globalAlpha = a.band * sicht * a.rand
      ctx.setLineDash([4, 4])
      ctx.beginPath()
      ctx.moveTo(bx - bw, by0)
      ctx.lineTo(bx - bw, by1)
      ctx.moveTo(bx + bw, by0)
      ctx.lineTo(bx + bw, by1)
      ctx.strokeStyle = hellS ? '#fff' : 'rgba(255,255,255,0.75)'
      ctx.lineWidth = hellS ? 2 : 1.3
      if (hellS) {
        ctx.shadowColor = '#fff'
        ctx.shadowBlur = 10 * dpr
      }
      ctx.stroke()
    }
    ctx.restore()
  }
  if (erklaert === 'kalender') lichtring(ctx, r1, dpr)
  if (erklaert === 'bio') lichtring(ctx, r2, dpr)
}

/** Bühne „Zwei Arten von Alter". Eigene Komponente, weil sie Werkzeuge des Rahmens braucht. */
const ZweiBuehne = ({ stufe, lauf }: { stufe: number; lauf: number }) => {
  const { explain, explained } = useFrame()
  const mark = useTarget()
  const bahn1 = useRef<HTMLDivElement>(null)
  const bahn2 = useRef<HTMLDivElement>(null)
  const anim = useRef<ZweiAnim>({
    t: -1,
    key: '',
    q: 1,
    striche: 1,
    band: 1,
    breit: 0.085,
    rand: 1,
  })
  const key = `${stufe}|${lauf}`
  const canvas = useCanvas((ctx, _width, _height, time) =>
    drawZwei(ctx, time, anim.current, stufe, key, bahn1.current, bahn2.current, explained),
  )
  const zeig = (id: string, klasse: string, szene?: number) => ({
    ...explain(id),
    ...(szene === undefined ? {} : mark(szene)),
    className: cls(klasse, explained === id && 'is-explained'),
  })
  const jahre = stufe >= 3

  return (
    <div className="b7-alter-zwei">
      <div className="b6-viz b7-alter-zwei-viz">
        <div className="b7-alter-zwei-zeilen">
          <canvas ref={canvas} aria-hidden="true" />
          <p className="b7-alter-k">
            <span {...zeig('kalender', 'b7-alter-teil', 0)}>{Z.linien.kalender}</span>
          </p>
          <div ref={bahn1} className="b7-alter-zwei-bahn is-1" />
          <p className="b7-alter-k">
            <span {...zeig('bio', 'b7-alter-teil', 1)}>{Z.linien.bio}</span>
            <span {...zeig('spielraum', 'b7-alter-teil is-band', 2)}>
              <i aria-hidden="true" />
              {Z.linien.spielraum}
            </span>
          </p>
          <div ref={bahn2} className="b7-alter-zwei-bahn is-2" />
        </div>
        <div className={cls('b7-alter-zwei-jahre', jahre && 'is-da')}>
          <p className="b7-alter-k">
            <span {...zeig('lebensjahre', 'b7-alter-teil', 3)}>{Z.linien.lebensjahre}</span>
            <span {...zeig('gesund', 'b7-alter-teil is-gesund')}>
              <i aria-hidden="true" />
              {Z.linien.gesund}
            </span>
            <span className="b7-alter-legende is-eingeschraenkt">
              <i aria-hidden="true" />
              {Z.linien.eingeschraenkt}
            </span>
          </p>
          <div className="b7-alter-zwei-balken" aria-hidden="true">
            <span />
            <div key={`a${jahre ? lauf : 'x'}`} className="b7-alter-zwei-bar is-jetzt">
              <span className="b7-alter-zwei-fuell">
                <i className="is-gesund" />
                <i className="is-eingeschraenkt" />
              </span>
            </div>
            <span className="b7-alter-zwei-name">{Z.linien.spaeter}</span>
            <div key={`b${jahre ? lauf : 'x'}`} className="b7-alter-zwei-bar is-spaeter">
              <span className="b7-alter-zwei-fuell">
                <i className="is-gesund" />
                <i className="is-eingeschraenkt" />
              </span>
            </div>
          </div>
        </div>
        <p className="b7-alter-schema">{Z.schema}</p>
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
        <span className={`s6-stufe is-${stufe} b7-alter-punkte`}>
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

/** Kurze Liste: je Zeile ein Satz, dahinter die Stufe als Punkte. */
const Zeilen = ({ liste }: { liste: Zeile[] }) => (
  <ul className="b7-alter-kompakt">
    {liste.map((zeile) => (
      <li key={zeile.satz}>
        <Text>{zeile.satz}</Text> <StufePunkte stufe={zeile.stufe} zeile2={zeile.zeile2} />
      </li>
    ))}
  </ul>
)

/** Aufklappbare Vertiefung außerhalb eines Rahmens, nach Inhalt benannt. */
const Mehr = ({ v }: { v: Vertiefung }) => (
  <details className="b7-alter-deep">
    <summary>{v.title}</summary>
    {v.body.map((absatz) => (
      <p key={absatz}>
        <Text>{absatz}</Text>
      </p>
    ))}
  </details>
)

/** Ein immer sichtbarer Block unter den Exponaten. `stufe`: eine Stufe für den ganzen Block, neben der Überschrift. */
const Block = ({
  titel,
  stufe,
  children,
}: {
  titel: string
  stufe?: ReactNode
  children: ReactNode
}) => {
  const id = useId()
  return (
    <section className="b7-alter-block" aria-labelledby={id}>
      <div className="b7-alter-blockkopf">
        <h3 id={id}>{titel}</h3>
        {stufe}
      </div>
      {children}
    </section>
  )
}

/** Liste „Klebezettel im Alter" unter dem Exponat „Zwei Arten von Alter" (im Rahmen, über `below`). */
const Jahre = () => {
  const id = useId()
  return (
    <section className="b7-alter-jahre" aria-labelledby={id}>
      <h4 id={id}>{T.jahre.titel}</h4>
      <Zeilen liste={T.jahre.liste} />
    </section>
  )
}

export const ZweiAlter = ({ ui }: { ui: FrameUi }) => {
  const [stufe, setStufe] = useState(RUHE)
  const [lauf, setLauf] = useState(0)
  const zeige = (index: number) => {
    setStufe(index)
    setLauf((n) => n + 1)
  }
  const scenes: Scene[] = Z.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: schritt.text,
    run: () => zeige(index),
  }))
  return (
    <Frame
      name="alter-zwei"
      ui={ui}
      title={Z.title}
      shows={Z.shows}
      scenes={scenes}
      say={<Text>{Z.schritte[stufe].text}</Text>}
      sayKey={stufe}
      learn={Z.learn}
      terms={Z.terms}
      level={Z.level}
      cap={Z.cap}
      deep={Z.deep}
      below={<Jahre />}
      animated
      onReset={() => zeige(0)}
    >
      <ZweiBuehne stufe={stufe} lauf={lauf} />
    </Frame>
  )
}

// ================================================================================================
// Exponat „Wie eine Altersuhr rechnet"

const U = teil<AlterTexte['uhr']>('alter', 'uhr')
const DAUER_UHR = [4.5, 3.5, 3.5, 4]
/** 60 Stellen in zwei Reihen; diese 20 leuchten nacheinander auf und füllen sich verschieden hoch mit Gelb. */
const STELLEN = 60
const REIHE = 30
const LIT = [2, 5, 8, 11, 13, 17, 20, 23, 26, 29, 32, 34, 37, 41, 44, 47, 50, 53, 56, 58]
const FUELLE = [
  0.82, 0.35, 0.6, 0.9, 0.22, 0.7, 0.48, 0.15, 0.66, 0.4, 0.88, 0.3, 0.55, 0.75, 0.2, 0.62, 0.45,
  0.93, 0.28, 0.58,
]
/** Abwehrzellen im Röhrchen: Lage (Anteile), Größe, Form des Kerns (0 rund, 1 gelappt, 2 klein). */
const ZELLEN: Array<[number, number, number, number]> = [
  [0.25, 0.2, 4.2, 1],
  [0.7, 0.32, 3.4, 0],
  [0.4, 0.55, 3.8, 2],
  [0.78, 0.68, 4, 1],
  [0.3, 0.86, 3.2, 0],
  [0.62, 0.92, 3.6, 2],
]
/** Feste Streuung der Punktwolke (keine Zufallswerte bei jedem Laden; reines Schema). */
const streu = (i: number) => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}
const WOLKE = 44
/** Lage des einzelnen Punkts in der Wolke (Anteil der Breite). */
const EINZEL = 0.56

type UhrAnim = Uhrwerk & { lit: number; faden: number; wert: number; wolke: number }
type UhrFelder = {
  probe: HTMLElement | null
  stellen: HTMLElement | null
  formel: HTMLElement | null
  wert: HTMLElement | null
}

/** Klammer um einen Schätzwert: zwei Kappen und ein blasses Band dazwischen. */
const klammer = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halb: number,
  alpha: number,
  hell: boolean,
  dpr: number,
) => {
  if (alpha <= 0.01) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  ctx.fillRect(cx - halb, cy - 7, halb * 2, 14)
  ctx.beginPath()
  ctx.moveTo(cx - halb + 5, cy - 8)
  ctx.lineTo(cx - halb, cy - 8)
  ctx.lineTo(cx - halb, cy + 8)
  ctx.lineTo(cx - halb + 5, cy + 8)
  ctx.moveTo(cx + halb - 5, cy - 8)
  ctx.lineTo(cx + halb, cy - 8)
  ctx.lineTo(cx + halb, cy + 8)
  ctx.lineTo(cx + halb - 5, cy + 8)
  ctx.strokeStyle = hell ? '#fff' : 'rgba(255,255,255,0.8)'
  ctx.lineWidth = hell ? 2 : 1.5
  if (hell) {
    ctx.shadowColor = '#fff'
    ctx.shadowBlur = 12 * dpr
  }
  ctx.stroke()
  ctx.restore()
}
const punkt = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
  glow: number,
  dpr: number,
) => {
  if (alpha <= 0.01) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.shadowColor = 'rgba(255,255,255,0.9)'
  ctx.shadowBlur = glow * dpr
  ctx.fill()
  ctx.restore()
}

const drawUhr = (
  ctx: CanvasRenderingContext2D,
  time: number,
  a: UhrAnim,
  stufe: number,
  key: string,
  felder: UhrFelder,
  erklaert: string,
) => {
  const dt = takt(a, time, key, DAUER_UHR[stufe] ?? 4)
  const still = dt <= 0
  a.lit = folge(a.lit, stufe > 0 ? 1 : a.q, dt)
  a.faden = folge(a.faden, stufe > 1 ? 1 : stufe === 1 ? a.q : 0, dt)
  a.wert = folge(a.wert, stufe > 2 ? 1 : stufe === 2 ? a.q : 0, dt)
  a.wolke = folge(a.wolke, stufe === 3 ? a.q : 0, dt)

  const P = lageIm(ctx.canvas, felder.probe)
  const S = lageIm(ctx.canvas, felder.stellen)
  const F = lageIm(ctx.canvas, felder.formel)
  const W = lageIm(ctx.canvas, felder.wert)
  if (!P || !S || !F || !W) return
  const dpr = ctx.getTransform().a || 1
  ctx.setLineDash([])
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.shadowBlur = 0
  ctx.globalAlpha = 1

  // ---- Probe: Röhrchen mit Blutstropfen und verschieden geformten Abwehrzellen (Zellmischung).
  const tw = Math.min(34, P.w * 0.42)
  const th = Math.min(P.h - 10, 100)
  const tx = P.x + P.w / 2 - tw / 2
  const ty = P.y + (P.h - th) / 2 + 3
  const roehre = () => {
    ctx.beginPath()
    ctx.moveTo(tx, ty)
    ctx.lineTo(tx, ty + th - tw / 2)
    ctx.arc(tx + tw / 2, ty + th - tw / 2, tw / 2, Math.PI, 0, true)
    ctx.lineTo(tx + tw, ty)
  }
  ctx.save()
  roehre()
  ctx.closePath()
  ctx.clip()
  ctx.fillStyle = '#c8553d80'
  ctx.fillRect(tx, ty + th * 0.28, tw, th)
  for (const [u, v, rz, form] of ZELLEN) {
    const cx = tx + tw * (0.18 + 0.64 * u) + Math.sin(time * 0.6 + u * 9) * 2.2
    const cy = ty + th * (0.36 + 0.58 * v) + Math.cos(time * 0.5 + v * 7) * 2.2
    ctx.beginPath()
    ctx.arc(cx, cy, rz, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.16)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.beginPath()
    if (form === 1) {
      ctx.arc(cx - rz * 0.3, cy, rz * 0.32, 0, Math.PI * 2)
      ctx.moveTo(cx + rz * 0.62, cy)
      ctx.arc(cx + rz * 0.3, cy, rz * 0.32, 0, Math.PI * 2)
    } else ctx.arc(cx, cy, rz * (form === 2 ? 0.3 : 0.5), 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.fill()
  }
  ctx.restore()
  roehre()
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  rund(ctx, tx - 3, ty - 6, tw + 6, 6, 2)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.fill()

  // ---- Stellen an der DNA: zwei leicht gewellte Stränge mit je 30 Ringen.
  const sp = S.w / REIHE
  const r = Math.max(2.4, Math.min(4.6, sp * 0.34))
  const ring = (k: number) => {
    const reihe = Math.floor(k / REIHE)
    const spalte = k % REIHE
    const y =
      S.y +
      S.h * (reihe === 0 ? 0.32 : 0.72) +
      Math.sin(spalte * 0.55 + reihe * Math.PI + time * 0.7) * S.h * 0.06
    return { x: S.x + (spalte + 0.5) * sp, y }
  }
  for (let reihe = 0; reihe < 2; reihe++) {
    ctx.beginPath()
    for (let spalte = 0; spalte < REIHE; spalte++) {
      const p = ring(reihe * REIHE + spalte)
      if (spalte === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    }
    ctx.strokeStyle = 'rgba(143,216,251,0.35)'
    ctx.lineWidth = 1.2
    ctx.stroke()
  }
  for (let k = 0; k < STELLEN; k++) {
    const p = ring(k)
    const j = LIT.indexOf(k)
    const l = j < 0 ? 0 : clamp01(a.lit * (LIT.length + 2) - j)
    if (l > 0) {
      // gelbe Füllung von unten: wie oft an dieser Stelle Klebezettel sitzen
      ctx.save()
      ctx.beginPath()
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
      ctx.clip()
      const hoehe = 2 * r * FUELLE[j] * l
      ctx.fillStyle = '#fffbeb'
      ctx.fillRect(p.x - r, p.y + r - hoehe, 2 * r, hoehe)
      ctx.restore()
    }
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(255,255,255,${0.28 + 0.62 * l})`
    ctx.lineWidth = 1.1
    if (l > 0 && l < 1 && !still) {
      ctx.shadowColor = '#fffbeb'
      ctx.shadowBlur = 14 * dpr
    }
    ctx.stroke()
    ctx.shadowBlur = 0
  }

  // ---- Lichtfäden von den leuchtenden Stellen in die Rechenformel.
  const fx = F.x + F.w / 2
  const fy = F.y + F.h / 2
  const bezier = (p: { x: number; y: number }, s: number) => {
    const mx = p.x + (fx - p.x) * 0.5
    const u = 1 - s
    return {
      x: u * u * u * p.x + 3 * u * u * s * mx + 3 * u * s * s * mx + s * s * s * fx,
      y: u * u * u * p.y + 3 * u * u * s * p.y + 3 * u * s * s * fy + s * s * s * fy,
    }
  }
  if (a.faden > 0.001) {
    const ruhig = stufe > 1
    for (let j = 0; j < LIT.length; j++) {
      const p = ring(LIT[j])
      const bis = clamp01(a.faden * 1.5 - j * 0.025)
      if (bis <= 0) continue
      ctx.beginPath()
      for (let n = 0; n <= 18; n++) {
        const q = bezier(p, (n / 18) * bis)
        if (n === 0) ctx.moveTo(q.x, q.y)
        else ctx.lineTo(q.x, q.y)
      }
      ctx.strokeStyle = `rgba(255,255,255,${ruhig ? 0.14 : 0.42})`
      ctx.lineWidth = 1
      ctx.stroke()
      if (a.faden >= 0.99 && j % 2 === 0) {
        const s = (time * 0.32 + j * 0.137) % 1
        const q = bezier(p, s)
        punkt(ctx, q.x, q.y, 1.6, (ruhig ? 0.35 : 0.75) * Math.sin(Math.PI * s), 6, dpr)
      }
    }
  }
  // Kasten der Formel (das Summenzeichen steht als Schrift darüber); er pulsiert einmal, wenn die Fäden ankommen.
  const bw = Math.min(F.w * 0.86, 132)
  const bh = Math.min(F.h * 0.8, 64)
  const puls = stufe === 1 && !still ? Math.exp(-(((a.q - 0.82) / 0.08) ** 2)) : 0
  rund(ctx, fx - bw / 2, fy - bh / 2, bw, bh, 8)
  ctx.fillStyle = '#072640'
  ctx.shadowColor = 'rgba(255,255,255,0.8)'
  ctx.shadowBlur = (4 + 26 * puls) * dpr
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.5 * puls + (a.faden >= 1 ? 0.1 : 0)})`
  ctx.lineWidth = 1.4
  ctx.stroke()

  // ---- Schätzwert: Skala ohne Zahlen, Punkt mit Klammer; in Schritt 4 eine Wolke vieler Menschen.
  const unten = W.y + W.h - 12
  const links = W.x + 8
  const rechts = W.x + W.w - 8
  ctx.beginPath()
  ctx.moveTo(links, unten)
  ctx.lineTo(rechts, unten)
  for (let k = 0; k <= 10; k++) {
    const x = links + ((rechts - links) * k) / 10
    ctx.moveTo(x, unten)
    ctx.lineTo(x, unten + 4)
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'
  ctx.lineWidth = 1.3
  ctx.stroke()
  const hellS = erklaert === 'spielraum'
  const wx = links + (rechts - links) * EINZEL
  const wy = unten - 16
  const aufloesen = phase(a.wolke, 0, 0.3)
  if (a.wert > 0.001) {
    // feiner Faden vom Kasten zum Punkt
    ctx.save()
    ctx.globalAlpha = phase(a.wert, 0, 0.25) * (1 - aufloesen) * 0.35
    ctx.setLineDash([2, 4])
    ctx.beginPath()
    ctx.moveTo(fx, fy)
    ctx.lineTo(wx, wy)
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
    klammer(
      ctx,
      wx,
      wy,
      (rechts - links) * 0.09,
      phase(a.wert, 0.2, 0.45) * (1 - aufloesen),
      hellS && aufloesen < 0.5,
      dpr,
    )
    punkt(ctx, wx, wy, 5, phase(a.wert, 0, 0.25) * (1 - aufloesen), 10, dpr)
    // dieselbe Probe, noch einmal gemessen: blasser zweiter Punkt in der Klammer
    punkt(
      ctx,
      wx + (rechts - links) * 0.045,
      wy,
      4,
      0.42 * phase(a.wert, 0.6, 0.85) * (1 - aufloesen),
      0,
      dpr,
    )
  }
  if (a.wolke > 0.001) {
    const oben = W.y + 8
    const trend = (u: number) => unten - 8 - u * (unten - oben - 16)
    const wolke = phase(a.wolke, 0.15, 0.55)
    for (let i = 0; i < WOLKE; i++) {
      const u = (i + 0.5) / WOLKE + (streu(i) - 0.5) * 0.02
      const y = trend(u) + (streu(i + 100) - 0.5) * 2 * Math.min(16, (unten - oben) * 0.18)
      punkt(
        ctx,
        links + u * (rechts - links),
        y,
        2.6,
        0.38 * clamp01(wolke * 1.6 - streu(i + 50) * 0.6),
        0,
        dpr,
      )
    }
    ctx.save()
    ctx.globalAlpha = 0.5 * phase(a.wolke, 0.35, 0.65)
    ctx.beginPath()
    ctx.moveTo(links, trend(0))
    ctx.lineTo(rechts, trend(1))
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.restore()
    const einzeln = phase(a.wolke, 0.6, 0.9)
    const ey = trend(EINZEL) - 10
    klammer(ctx, wx, ey, (rechts - links) * 0.17, einzeln, hellS, dpr)
    punkt(ctx, wx, ey, 5, einzeln, 12, dpr)
  }

  if (erklaert === 'probe') lichtring(ctx, P, dpr)
  if (erklaert === 'stellen') lichtring(ctx, S, dpr)
  if (erklaert === 'formel') lichtring(ctx, F, dpr)
  if (erklaert === 'wert') lichtring(ctx, W, dpr)
}

/** Bühne „Wie eine Altersuhr rechnet". */
const UhrBuehne = ({ stufe, lauf }: { stufe: number; lauf: number }) => {
  const { explain, explained } = useFrame()
  const mark = useTarget()
  const probe = useRef<HTMLDivElement>(null)
  const stellen = useRef<HTMLDivElement>(null)
  const formel = useRef<HTMLDivElement>(null)
  const wert = useRef<HTMLDivElement>(null)
  const anim = useRef<UhrAnim>({ t: -1, key: '', q: 1, lit: 1, faden: 1, wert: 1, wolke: 1 })
  const key = `${stufe}|${lauf}`
  const canvas = useCanvas((ctx, _width, _height, time) =>
    drawUhr(
      ctx,
      time,
      anim.current,
      stufe,
      key,
      {
        probe: probe.current,
        stellen: stellen.current,
        formel: formel.current,
        wert: wert.current,
      },
      explained,
    ),
  )
  const zeig = (id: string, szene?: number) => ({
    ...explain(id),
    ...(szene === undefined ? {} : mark(szene)),
    className: cls('b7-alter-teil', explained === id && 'is-explained'),
  })

  return (
    <div className="b7-alter-uhr">
      <div className="b6-viz b7-alter-uhr-viz">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="b7-alter-uhr-teil is-probe">
          <p className="b7-alter-k">
            <span {...zeig('probe')}>{U.teile.probe}</span>
          </p>
          <div ref={probe} className="b7-alter-uhr-feld" />
        </div>
        <div className="b7-alter-uhr-teil is-stellen">
          <p className="b7-alter-k">
            <span {...zeig('stellen', 0)}>{U.teile.stellen}</span>
          </p>
          <div ref={stellen} className="b7-alter-uhr-feld" />
        </div>
        <div className="b7-alter-uhr-teil is-formel">
          <p className="b7-alter-k">
            <span {...zeig('formel', 1)}>{U.teile.formel}</span>
          </p>
          <div ref={formel} className="b7-alter-uhr-feld">
            <span className="b7-alter-uhr-sigma" aria-hidden="true">
              Σ
            </span>
          </div>
        </div>
        <div className="b7-alter-uhr-teil is-wert">
          <p className="b7-alter-k">
            <span {...zeig('wert', 2)}>{U.teile.wert}</span>
            <span {...zeig('spielraum', 3)}>{U.teile.spielraum}</span>
          </p>
          <div ref={wert} className="b7-alter-uhr-feld" />
        </div>
        <p className="b7-alter-schema">{U.schema}</p>
      </div>
    </div>
  )
}

export const Altersuhr = ({ ui }: { ui: FrameUi }) => {
  const [stufe, setStufe] = useState(RUHE)
  const [lauf, setLauf] = useState(0)
  const zeige = (index: number) => {
    setStufe(index)
    setLauf((n) => n + 1)
  }
  const scenes: Scene[] = U.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: schritt.text,
    run: () => zeige(index),
  }))
  return (
    <Frame
      name="altersuhr"
      ui={ui}
      title={U.title}
      shows={U.shows}
      scenes={scenes}
      say={<Text>{U.schritte[stufe].text}</Text>}
      sayKey={stufe}
      learn={U.learn}
      terms={U.terms}
      level={U.level}
      cap={U.cap}
      deep={U.deep}
      animated
      onReset={() => zeige(0)}
    >
      <UhrBuehne stufe={stufe} lauf={lauf} />
    </Frame>
  )
}

// ================================================================================================
// Blöcke unter dem Exponat „Wie eine Altersuhr rechnet"

/** Satz mit Sprungmarken: Jeder Verweis-Text wird im Satz gesucht und als Link gesetzt (der Satz bleibt wörtlich). */
const MitVerweisen = ({ text, verweise }: { text: string; verweise: Verweis[] }) => {
  const treffer = verweise
    .map((verweis) => ({ verweis, at: text.indexOf(verweis.text) }))
    .filter((eintrag) => eintrag.at >= 0)
    .sort((x, y) => x.at - y.at)
  const teile: ReactNode[] = []
  let rest = 0
  for (const { verweis, at } of treffer) {
    if (at < rest) continue
    teile.push(<Text key={`t${at}`}>{text.slice(rest, at)}</Text>)
    teile.push(
      <a key={`a${at}`} className="b7-alter-sprung" href={verweis.href}>
        {verweis.text}
      </a>,
    )
    rest = at + verweis.text.length
  }
  teile.push(<Text key="ende">{text.slice(rest)}</Text>)
  return <>{teile}</>
}

const N = teil<AlterTexte['nicht']>('alter', 'nicht')
const G = teil<AlterTexte['gewohnheiten']>('alter', 'gewohnheiten')

/** Kein Exponat (kein Rahmen, keine Vorführung); steht in der Liste der Exponate und braucht `ui` nicht. */
export const AlterBloecke = () => (
  <>
    {/* „Was eine Altersuhr nicht zeigt": drei Zeilen sichtbar, eine Stufe für den Block; der Rest aufklappbar. */}
    <Block titel={N.titel} stufe={<StufePunkte stufe={N.stufe} zeile2={N.zeile2} />}>
      <ul className="b7-alter-kompakt">
        {N.liste.map((zeile) => (
          <li key={zeile}>
            <Text>{zeile}</Text>
          </li>
        ))}
      </ul>
      <Mehr v={N.mehr} />
    </Block>

    {/* „Gewohnheiten und gesundes Altern": drei Zeilen mit je eigener Stufe, Verweis, Vertiefung. */}
    <Block titel={G.titel}>
      <Zeilen liste={G.zeilen} />
      <p className="b7-alter-tun">
        <MitVerweisen text={G.tun} verweise={G.tunVerweise} />
      </p>
      <Mehr v={G.deep} />
    </Block>
  </>
)
