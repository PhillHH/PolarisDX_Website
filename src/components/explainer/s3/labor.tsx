/**
 * Runde 6, Fassung 3 („Lernerlebnis") — Lebensstil-Labor: Hauptexponat in Kapitel 4 (Drehbuch 04a).
 *
 * Bühne: acht Faktor-Knöpfe → feines Kabel → Wirkungskette mit sechs Stations-Fenstern. Die Hauptleitung
 * läuft Lebensstil → Signal → Gene → Funktion → Gesundheit und taucht unter Station 3 hindurch. Station 3
 * sitzt als Abzweig darüber; ihre Rückleitung zu Station 4 ist immer gestrichelt und trägt die
 * Fragezeichen-Marke. Jede andere Leitung ist gestrichelt, wenn die Station, in die sie führt, ●○○ trägt.
 * Bei jeder Wahl läuft eine warm-weiße Leuchtspur durch die Kette, die Fenster glimmen auf und spielen
 * ihre kleine Szene (Canvas über useCanvas: ruht außerhalb des Blicks und ohne Bewegung; das Standbild
 * zeigt die Kette vollständig beleuchtet). Zeigen auf einen Knopf (250 ms) = Vorschau der Kette mit
 * schnellem Durchlauf, Klick = festhalten, Pfeiltasten wandern durch die Knopfgruppe (Fokus = Vorschau,
 * Enter = festhalten, Esc = zurück). Am Handy wird die Kette zur Leiste mit sechs Kreisen.
 *
 * Drei Ebenen: Sichtbar steht je Station nur der Kurzsatz (`stationen[].kurz`). Den langen Satz mit
 * Zeile 2 zeigt das Info-Feld beim Zeigen oder Antippen einer Station; in der Handy-Liste klappt er beim
 * Antippen auf. Alles Weitere steht in „Die Studien dazu" (zu).
 *
 * Unter dem Merksatz (Frame `below`) steht nur der Bereich des festgehaltenen Faktors: Alltag, die Kette in
 * sechs Kurzsätzen (Handy, Druck), EINE Zeile „Wie sicher?" (drei Punktgruppen; Zeigen/Antippen zeigt den
 * Satz dazu), Gegenstück (Umschalter, Mini-Bild, ein Satz), zwei Ergebnis-Karten, Zusatzkasten (nur
 * Ernährung), zwei Tipps, „Die Studien dazu" (alle Ergebnisse mit Herkunft, Vertiefung). Beim Drucken
 * stehen alle acht Bereiche da. Unter dem Exponat: „Mehr zu Bewegung" (zwei geschlossene Karten).
 *
 * Vorführung (vier Schritte): Bewegung · Wie sicher? · Dauerstress · Erholung. Ausgangslage und
 * Standbild ohne Bewegung ist Schritt 4 (Stress und Erholung, Umschalter auf „Regelmäßige Erholung").
 */
import { Fragment, memo, useCallback, useEffect, useId, useRef, useState } from 'react'
import type React from 'react'
import { Frame, Icon, type FrameUi, type IconName, type Scene, type Term } from '../frame'
import { isMotionOn, useAktuell, useCanvas, useFrame, usePreview, useTarget } from '../werkzeug'
import { StufeMarke } from '../belege'
import { useBeleg } from '../quellen'
import { Text } from '../text'
import { ohneMarken } from '../marken'
import { STATION_BILD, STATIONEN } from '../stationen'
import type { LaborErgebnis, LaborFaktor, LaborStation, LaborZustand, Stufe } from './typen'
import { regalJe } from './regalDaten'
import { jeInhalt, teil } from '../inhalt'

// ------------------------------------------------------------------------------------------------
// Daten

/** Station: `kurz` (höchstens 10 Wörter) steht sichtbar; `satz` und `zeile2` erscheinen beim Zeigen/Antippen. */
type Station = LaborStation & { kurz: string }
/** Ergebnis: `kurz` (höchstens 8 Wörter) steht auf den sichtbaren Karten; `karte` und `zeile2` in der Vertiefung. */
type Ergebnis = LaborErgebnis & { kurz?: string }
/**
 * Zusatzkasten (z. B. „Folat, Vitamin B12 und Cholin"): sichtbar Schema-Bild und ein Kurzsatz (`kurz`);
 * Absätze mit Stufe und Hinweis stehen in der Vertiefung.
 */
type Extra = NonNullable<LaborFaktor['extra']> & {
  kurz?: string
  stufen?: Array<Stufe | null>
  hinweis?: string
  bild?: { ein: string[]; mitte: string; aus: string[] }
}
type Faktor = Omit<LaborFaktor, 'extra' | 'gegenstueck' | 'stationen' | 'ergebnisse'> & {
  stationen: Station[]
  ergebnisse: Ergebnis[]
  gegenstueck: { zustaende: [LaborZustand, LaborZustand]; standard: 0 | 1 }
  extra?: Extra
  /** Abweichende Wörter an der Anzeige von Station 4 (z. B. „teils lauter") und eine kleine Zusatzzeile. */
  anzeigeWorte?: { mehr?: string; weniger?: string; zusatz?: string }
}
type Texte = {
  titel: string
  satz: string
  merksatz: string
  schild: string
  schildQuellen: string[]
  vorfuehrung: Array<{ name: string; satz: string }>
  stationen: Array<{ name: string; kurz: string }>
  frage: { name: string; satz: string; zeile2: string }
  /** Kurzetiketten der Zeile „Wie sicher?" (Nutzen · Epigenetik beteiligt · über Epigenetik). */
  stufenZeilen: Array<{ name: string; zeile2: string }>
  punkte: Record<Stufe, { name: string; satz: string }>
  zellart: { satz: string; zeile2: string }
  schema: { name: string; satz: string }
  ui: {
    faktorenK: string
    ketteK: string
    takt: string
    schemaMarke: string
    stufenK: string
    gegenstueckK: string
    umschalterK: string
    ergebnisseK: string
    ketteSechsK: string
    tunK: string
    studienK: string
    alleErgebnisseK: string
    regalK: string
    regalOeffnen: string
    regalSchliessen: string
  }
  faktoren: Faktor[]
}

const T = teil<Texte>('labor')
const TEIL2 = teil<{ faktoren?: Faktor[] }>('laborTeil2')
const STUFEN: Stufe[] = ['belegt', 'hinweise', 'forschung']
/** So viele Ergebnis-Karten stehen sichtbar da; alle stehen mit Herkunft in „Die Studien dazu". */
const KARTEN = 2
/** Reihenfolge der Knöpfe (nach Bildzeichen, damit Teil 1 und Teil 2 sicher richtig stehen). */
const REIHE: IconName[] = [
  'bewegung',
  'ernaehrung',
  'schlaf',
  'stress',
  'rauch',
  'glas',
  'blatt',
  'menschen',
]
const rang = (f: Faktor) => {
  const i = REIHE.indexOf(f.bildzeichen)
  return i < 0 ? REIHE.length : i
}
const gueltig = (f: Faktor | undefined): f is Faktor =>
  Boolean(
    f &&
    f.stationen?.length === 6 &&
    f.gegenstueck?.zustaende?.length === 2 &&
    f.stufenZeilen?.length === 3,
  )
/** Alle acht Faktoren der aktuellen Sprache, in der Reihenfolge der Knöpfe (einmal je Sprache berechnet). */
const faktorenJe = jeInhalt((): Faktor[] =>
  [...T.faktoren, ...(TEIL2.faktoren ?? [])].filter(gueltig).sort((a, b) => rang(a) - rang(b)),
)
const finde = (bild: IconName) =>
  Math.max(
    0,
    faktorenJe().findIndex((f) => f.bildzeichen === bild),
  )
const iBewegung = () => finde('bewegung')
const iStress = () => finde('stress')
const standard = (i: number): 0 | 1 => (faktorenJe()[i].gegenstueck.standard === 1 ? 1 : 0)
const anders = (i: number): 0 | 1 => (standard(i) === 1 ? 0 : 1)
/** Ausgangslage = Schritt 4 der Vorführung: Stress und Erholung, Umschalter auf dem Gegenstück. */
const startSchalter = (): Record<string, 0 | 1> => ({
  [faktorenJe()[iStress()].id]: anders(iStress()),
})

// ------------------------------------------------------------------------------------------------
// Bild: Leitungen und Leuchtspur

/** Leuchtspur: Abschnitte als Anteil eines Durchlaufs [Beginn, Ende]; Ankunft an den sechs Fenstern. */
const PLAN = {
  kabel: [0, 0.1],
  a: [0.1, 0.24],
  b: [0.24, 0.38],
  haupt: [0.24, 0.46],
  rueck: [0.38, 0.66],
  c: [0.46, 0.62],
  d: [0.62, 0.8],
} as const
const ANKUNFT = [0.1, 0.24, 0.38, 0.46, 0.62, 0.8]
/** Ein Durchlauf nach Wahl, ein schneller Durchlauf bei der Vorschau (Sekunden). */
const DAUER = 4
const DAUER_VORSCHAU = 2
/** Reihenfolge der Pfeiltasten in der Kette: sechs Stationen und die Fragezeichen-Marke. */
const KETTE_IDS = ['st-0', 'st-1', 'st-2', 'frage', 'st-3', 'st-4', 'st-5']
const TAU = Math.PI * 2

type Pt = { x: number; y: number }
type Kreis = Pt & { r: number }
type Weg = (s: number) => Pt
type Lauf = { n: number; dauer: number }
type Hervor = { n: number; an: boolean }

const klemme = (v: number) => Math.max(0, Math.min(1, v))
const linie =
  (a: Pt, b: Pt): Weg =>
  (s) => ({ x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s })
const bogen =
  (a: Pt, c: Pt, b: Pt): Weg =>
  (s) => {
    const u = 1 - s
    return {
      x: u * u * a.x + 2 * u * s * c.x + s * s * b.x,
      y: u * u * a.y + 2 * u * s * c.y + s * s * b.y,
    }
  }
/** Linienzug, gleichmäßig nach Länge durchlaufen (für das Kabel). */
const zug = (punkte: Pt[]): Weg => {
  const teile = punkte.slice(1).map((q, i) => Math.hypot(q.x - punkte[i].x, q.y - punkte[i].y))
  const summe = teile.reduce((a, b) => a + b, 0) || 1
  return (s) => {
    let rest = klemme(s) * summe
    for (let i = 0; i < teile.length; i++) {
      if (rest <= teile[i] || i === teile.length - 1) {
        const u = teile[i] ? Math.min(1, rest / teile[i]) : 1
        return {
          x: punkte[i].x + (punkte[i + 1].x - punkte[i].x) * u,
          y: punkte[i].y + (punkte[i + 1].y - punkte[i].y) * u,
        }
      }
      rest -= teile[i]
    }
    return punkte[punkte.length - 1]
  }
}
const laenge = (weg: Weg) => {
  let summe = 0
  let vorher = weg(0)
  for (let i = 1; i <= 16; i++) {
    const p = weg(i / 16)
    summe += Math.hypot(p.x - vorher.x, p.y - vorher.y)
    vorher = p
  }
  return summe || 1
}
const zieh = (ctx: CanvasRenderingContext2D, weg: Weg, von = 0, bis = 1, schritte = 32) => {
  ctx.beginPath()
  for (let i = 0; i <= schritte; i++) {
    const p = weg(von + ((bis - von) * i) / schritte)
    if (i) ctx.lineTo(p.x, p.y)
    else ctx.moveTo(p.x, p.y)
  }
  ctx.stroke()
}
const kaestchen = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
/** Mittelpunkt und Radius eines sichtbaren Elements, relativ zur Bühne (null, wenn ausgeblendet). */
const mitte = (el: Element | null | undefined, box: DOMRect): Kreis | null => {
  if (!el || !el.getClientRects().length) return null
  const r = el.getBoundingClientRect()
  return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, r: r.width / 2 }
}
const cls = (...teile: Array<string | false | null | undefined>) => teile.filter(Boolean).join(' ')
/** Darf sich gerade etwas bewegen? (nur in Handlern und Effekten aufrufen) */
const bewegt = () => isMotionOn() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ------------------------------------------------------------------------------------------------
// Kleine Bausteine

/** Drei Punkte ohne sichtbares Wort (das Wort steht für Vorleseprogramme da). */
const Punkte = ({ stufe }: { stufe: Stufe }) => {
  const { ui } = useBeleg()
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className={`b7-labor-pkt is-${stufe}`}>
      <span className="s6-stufe-p" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <i key={n} className={n <= voll ? 'is-on' : undefined} />
        ))}
      </span>
      <span className="b6-sr">{ui.stufen[stufe]}</span>
    </span>
  )
}

/** Anzeige an Station 4: Pfeil und Wort („lauter", „leiser", beides) oder die Welle „Tagesrhythmus". */
const Anzeige = ({ f, ui }: { f: Faktor; ui: FrameUi }) => {
  if (f.anzeige === 'takt')
    return (
      <span className="b7-labor-anz">
        <span className="b7-labor-chip">
          <span aria-hidden="true">∿</span> {T.ui.takt}
        </span>
      </span>
    )
  const mehr = f.anzeige === 'lauter' || f.anzeige === 'beides'
  const weniger = f.anzeige === 'leiser' || f.anzeige === 'beides'
  return (
    <span className="b7-labor-anz">
      {mehr ? (
        <span className="b7-labor-chip is-more">
          <span aria-hidden="true">↑</span> {f.anzeigeWorte?.mehr ?? ui.more}
        </span>
      ) : null}
      {weniger ? (
        <span className="b7-labor-chip is-less">
          <span aria-hidden="true">↓</span> {f.anzeigeWorte?.weniger ?? ui.less}
        </span>
      ) : null}
      {f.anzeigeWorte?.zusatz ? (
        <span className="b7-labor-anz-z">{f.anzeigeWorte.zusatz}</span>
      ) : null}
    </span>
  )
}

/**
 * Kurzsatz einer Station. Alle acht Faktoren liegen übereinander im selben Feld; nur der gezeigte ist
 * sichtbar. So bleibt die Höhe der Kette beim Wechsel stehen (nichts rückt). Den langen Satz mit Zeile 2
 * zeigt das Info-Feld beim Zeigen oder Antippen.
 */
const Wortlaut = memo(function Wortlaut({ kurz, an }: { kurz: string; an: boolean }) {
  return (
    <p
      className={an ? 'b7-labor-var b7-labor-st-s is-an' : 'b7-labor-var b7-labor-st-s'}
      aria-hidden={an ? undefined : true}
    >
      <Text>{kurz}</Text>
    </p>
  )
})

// ------------------------------------------------------------------------------------------------
// Bühne (Frame-Kinder): Knöpfe, Kette (Desktop) oder Leiste (Handy), Canvas für Kabel, Leitungen, Spur

type KnopfProps = Pick<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  'onClick' | 'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onKeyDown'
>
type BuehneProps = {
  kette: number
  fest: number
  lauf: Lauf
  hervor: Hervor
  knopf: (index: number) => KnopfProps
  knopfRefs: { current: Array<HTMLButtonElement | null> }
  gruppe: React.RefObject<HTMLDivElement | null>
  bereichId: (index: number) => string
  ui: FrameUi
}

const Buehne = ({
  kette,
  fest,
  lauf,
  hervor,
  knopf,
  knopfRefs,
  gruppe,
  bereichId,
  ui,
}: BuehneProps) => {
  const { explain, explained } = useFrame()
  const ziel = useTarget()
  const f = faktorenJe()[kette]
  const huelle = useRef<HTMLDivElement>(null)
  /** Erklärbare Teile der Kette (Schlüssel `d-…` Desktop, `m-…` Handy) für Pfeiltasten und Bild. */
  const kRefs = useRef<Record<string, HTMLElement | null>>({})
  /** Sichtbare Kreise der Handy-Leiste (ohne den größeren Tippbereich), für das Bild. */
  const mKreise = useRef<Array<HTMLElement | null>>([])
  const kasten = useRef<Record<'d' | 'm', HTMLElement | null>>({ d: null, m: null })
  const [kFokus, setKFokus] = useState(0)
  const reduziert = useRef(false)
  const gesehen = useRef({ lauf: -1, laufT: 0, hervor: -1, hervorT: 0 })
  useEffect(() => {
    reduziert.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  /** Erklärbares Teil der Kette: ein Tab-Halt für alle, Pfeiltasten wandern weiter. */
  const kProps = (art: 'd' | 'm', id: string) => {
    const pos = KETTE_IDS.indexOf(id)
    const ex = explain(id)
    return {
      ...ex,
      tabIndex: pos === kFokus ? 0 : -1,
      ref: (el: HTMLElement | null) => {
        kRefs.current[`${art}-${id}`] = el
      },
      onFocus: (event: React.FocusEvent) => {
        ex.onFocus(event)
        setKFokus(pos)
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        ex.onKeyDown(event)
        const n = KETTE_IDS.length
        let neu = -1
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') neu = Math.min(n - 1, pos + 1)
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') neu = Math.max(0, pos - 1)
        else if (event.key === 'Home') neu = 0
        else if (event.key === 'End') neu = n - 1
        if (neu < 0 || neu === pos) return
        event.preventDefault()
        setKFokus(neu)
        kRefs.current[`${art}-${KETTE_IDS[neu]}`]?.focus()
      },
    }
  }

  const canvas = useCanvas((ctx, _breite, _hoehe, time) => {
    const el = huelle.current
    if (!el) return
    const box = el.getBoundingClientRect()
    const desktop = Boolean(kRefs.current['d-st-0']?.getClientRects().length)
    const P: Kreis[] = []
    for (let i = 0; i < 6; i++) {
      const k = mitte(desktop ? kRefs.current[`d-st-${i}`] : mKreise.current[i], box)
      if (!k) return
      P.push(k)
    }
    const g = gesehen.current
    if (g.lauf !== lauf.n) {
      g.lauf = lauf.n
      g.laufT = time
    }
    if (g.hervor !== hervor.n) {
      g.hervor = hervor.n
      g.hervorT = time
    }
    const still = !isMotionOn() || reduziert.current
    const seit = time - g.laufT
    const D = lauf.dauer
    /** Fortschritt des Durchlaufs; 9 = fertig (Standbild: alles beleuchtet, keine Spur). */
    const p = still || D <= 0 ? 9 : seit / D
    /** Sekunden seit der Ankunft der Spur an Fenster i (negativ: noch nicht angekommen). */
    const nach = (i: number) => (p >= 9 ? 99 : seit - ANKUNFT[i] * D)

    // Welcher Teil leuchtet hervor? Stufen-Zeile gezeigt oder Schritt „Belegt und offen" (nacheinander).
    let hl = ''
    if (explained === 'sz-0' || explained === 'sz-1' || explained === 'sz-2') hl = explained
    else if (explained === 'frage') hl = 'sz-2'
    else if (hervor.an && !still) {
      const s = time - g.hervorT
      hl = s < 1.6 ? 'sz-0' : s < 3.2 ? 'sz-1' : s < 4.8 ? 'sz-2' : ''
    }
    const hell = (gruppe: string) => (!hl ? 1 : gruppe === hl ? 1.5 : 0.35)
    const offen = (i: number) => f.stationen[i].stufe === 'forschung'

    // Leitungen
    const zwischen = (i: number, j: number): Weg => {
      const a = P[i]
      const c = P[j]
      const dx = c.x - a.x
      const dy = c.y - a.y
      const l = Math.hypot(dx, dy) || 1
      return linie(
        { x: a.x + (dx / l) * a.r, y: a.y + (dy / l) * a.r },
        { x: c.x - (dx / l) * c.r, y: c.y - (dy / l) * c.r },
      )
    }
    const wege: Array<{
      weg: Weg
      plan: readonly [number, number]
      strich: boolean
      gruppe: string
      blass?: boolean
    }> = []
    const knopfEl = knopfRefs.current[kette]
    const ketteEl = kasten.current[desktop ? 'd' : 'm']
    if (knopfEl && knopfEl.getClientRects().length && ketteEl) {
      const r = knopfEl.getBoundingClientRect()
      const a = { x: r.left - box.left + r.width / 2, y: r.bottom - box.top + 7 }
      const bus = Math.max(a.y, ketteEl.getBoundingClientRect().top - box.top - 7)
      const z = { x: P[0].x, y: P[0].y - P[0].r }
      wege.push({
        weg: zug([a, { x: a.x, y: bus }, { x: z.x, y: bus }, z]),
        plan: PLAN.kabel,
        strich: false,
        gruppe: 'sz-0',
      })
    }
    const tief = P[2].y + P[2].r + 12
    wege.push({ weg: zwischen(0, 1), plan: PLAN.a, strich: offen(1), gruppe: 'sz-0' })
    wege.push({
      weg: bogen(
        { x: P[1].x + P[1].r, y: P[1].y },
        { x: P[2].x, y: 2 * tief - (P[1].y + P[3].y) / 2 },
        { x: P[3].x - P[3].r, y: P[3].y },
      ),
      plan: PLAN.haupt,
      strich: offen(3),
      gruppe: 'sz-0',
    })
    wege.push({ weg: zwischen(1, 2), plan: PLAN.b, strich: offen(2), gruppe: 'sz-1' })
    wege.push({ weg: zwischen(2, 3), plan: PLAN.rueck, strich: true, gruppe: 'sz-2', blass: true })
    wege.push({ weg: zwischen(3, 4), plan: PLAN.c, strich: offen(4), gruppe: 'sz-0' })
    wege.push({ weg: zwischen(4, 5), plan: PLAN.d, strich: offen(5), gruppe: 'sz-0' })

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const w of wege) {
      const lokal = klemme((p - w.plan[0]) / (w.plan[1] - w.plan[0]))
      const h = hell(w.gruppe)
      ctx.setLineDash(w.strich ? [5, 5] : [])
      ctx.lineWidth = 2
      ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, 0.22 * h)})`
      zieh(ctx, w.weg)
      if (lokal > 0) {
        ctx.save()
        ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, (w.blass ? 0.42 : 0.62) * h)})`
        ctx.shadowColor = 'rgba(255,255,255,0.7)'
        ctx.shadowBlur = 6 * Math.min(1.5, h)
        zieh(ctx, w.weg, 0, lokal)
        ctx.restore()
      }
    }
    ctx.setLineDash([])

    // Fenster: dunkle Füllung, Schein beim Ankommen der Spur
    const fensterGruppe = (i: number) => (i === 0 || i === 5 ? 'sz-0' : i === 2 ? 'sz-1' : '-')
    P.forEach((k, i) => {
      const da = nach(i)
      const blitz = da >= 0 ? Math.max(0, 1 - da / 0.3) : 0
      const glanz = (da >= 0 ? 0.5 + 0.5 * blitz : 0.15) * Math.min(1.4, hell(fensterGruppe(i)))
      const verlauf = ctx.createRadialGradient(k.x, k.y - k.r * 0.3, 0, k.x, k.y, k.r)
      verlauf.addColorStop(0, `rgba(47,111,160,${0.2 + 0.35 * glanz})`)
      verlauf.addColorStop(1, 'rgba(15,23,42,0.92)')
      ctx.fillStyle = verlauf
      ctx.beginPath()
      ctx.arc(k.x, k.y, Math.max(1, k.r - 1), 0, TAU)
      ctx.fill()
      if (glanz > 0.2) {
        ctx.save()
        ctx.shadowColor = `rgba(255,255,255,${Math.min(1, 0.8 * glanz)})`
        ctx.shadowBlur = 6 + 18 * glanz
        ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, 0.4 * glanz)})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(k.x, k.y, k.r + 1.5, 0, TAU)
        ctx.stroke()
        ctx.restore()
      }
    })

    // Szenen in den Fenstern (nur am Desktop; am Handy glimmen die Kreise nur auf)
    if (desktop) {
      // Station 2: drei ruhige Ringe pulsieren einmal nach außen.
      const da2 = nach(1)
      if (!still && da2 >= 0 && da2 < 1.6) {
        for (let q = 0; q < 3; q++) {
          const tq = da2 - q * 0.25
          if (tq <= 0 || tq >= 1) continue
          ctx.strokeStyle = `rgba(255,255,255,${0.55 * (1 - tq)})`
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(P[1].x, P[1].y, P[1].r + 3 + 22 * tq, 0, TAU)
          ctx.stroke()
        }
      }
      // Station 3: ein kurzes DNA-Stück mit vier gelben Klebezetteln; einer hebt ab, einer setzt sich neu.
      {
        const k = P[2]
        const da = nach(2)
        const breite = k.r * 1.3
        const x0 = k.x - breite / 2
        const amp = k.r * 0.17
        const ph = time * 0.8
        const strangY = (x: number, seite: number) =>
          k.y + seite * Math.sin(((x - x0) / breite) * TAU * 0.9 + ph) * amp
        for (const seite of [1, -1]) {
          ctx.beginPath()
          for (let s = 0; s <= 20; s++) {
            const x = x0 + (breite * s) / 20
            const y = strangY(x, seite)
            if (s) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          }
          ctx.strokeStyle = seite > 0 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)'
          ctx.lineWidth = 1.6
          ctx.stroke()
        }
        const xs = Array.from({ length: 8 }, (_, s) => x0 + (breite * (s + 0.5)) / 8)
        ctx.strokeStyle = 'rgba(255,255,255,0.3)'
        ctx.lineWidth = 1
        for (const x of xs) {
          ctx.beginPath()
          ctx.moveTo(x, strangY(x, 1))
          ctx.lineTo(x, strangY(x, -1))
          ctx.stroke()
        }
        const umriss = offen(2)
        const zettel = (stelle: number, hub: number, sicht: number) => {
          if (sicht <= 0) return
          const x = xs[stelle]
          const y = Math.min(strangY(x, 1), strangY(x, -1)) - 5 - hub
          ctx.save()
          ctx.globalAlpha = sicht
          kaestchen(ctx, x - 3.5, y - 3.5, 7, 7, 1.5)
          if (umriss) {
            ctx.strokeStyle = '#fffbeb'
            ctx.lineWidth = 1.3
            ctx.stroke()
          } else {
            ctx.fillStyle = '#fffbeb'
            ctx.shadowColor = '#fffbeb'
            ctx.shadowBlur = 8
            ctx.fill()
          }
          ctx.restore()
        }
        const weg = klemme(da / 0.6)
        const neu = klemme((da - 0.3) / 0.6)
        zettel(0, 0, 1)
        zettel(5, 0, 1)
        zettel(7, 0, 1)
        zettel(2, 12 * weg, 1 - weg)
        zettel(4, 12 * (1 - neu), neu)
      }
      // Station 4: Leuchtanzeige (lauter oben blau, leiser unten orange) oder eine Welle (Tagesrhythmus).
      {
        const k = P[3]
        const da = nach(3)
        if (f.anzeige === 'takt') {
          ctx.beginPath()
          for (let s = 0; s <= 30; s++) {
            const x = k.x - k.r * 0.65 + (k.r * 1.3 * s) / 30
            const y = k.y + Math.sin((s / 30) * TAU * 2 + time * 1.2) * k.r * 0.28
            if (s) ctx.lineTo(x, y)
            else ctx.moveTo(x, y)
          }
          ctx.strokeStyle = `rgba(255,255,255,${da >= 0 ? 0.9 : 0.35})`
          ctx.lineWidth = 2
          ctx.stroke()
        } else {
          const h = 4
          const abstand = 2
          const w = k.r * 0.5
          const oben = k.y - (9 * h + 8 * abstand) / 2
          for (let reihe = 0; reihe < 9; reihe++) {
            const y = oben + reihe * (h + abstand)
            if (reihe === 4) {
              ctx.fillStyle = 'rgba(255,255,255,0.7)'
              ctx.fillRect(k.x - w / 2, y + 1, w, 2)
              continue
            }
            const n = reihe < 4 ? 4 - reihe : reihe - 4
            const hoch = reihe < 4
            const soll =
              (f.anzeige === 'lauter' && hoch) ||
              (f.anzeige === 'leiser' && !hoch) ||
              (f.anzeige === 'beides' && n <= 2)
            const an = soll && da >= (n - 1) * 0.07
            ctx.save()
            if (an) {
              const farbe = hoch ? '#8fd8fb' : '#f59e0b'
              ctx.fillStyle = farbe
              ctx.shadowColor = farbe
              ctx.shadowBlur = 8
            } else ctx.fillStyle = 'rgba(255,255,255,0.12)'
            ctx.fillRect(k.x - w / 2, y, w, h)
            ctx.restore()
          }
        }
      }
      // Station 6: die sichtbaren Ergebnis-Karten gleiten nacheinander aus dem Fenster.
      const da6 = nach(5)
      if (!still && da6 >= 0 && da6 < 1.6) {
        const n = Math.min(KARTEN, f.ergebnisse.length)
        for (let q = 0; q < n; q++) {
          const tq = (da6 - q * 0.15) / 0.8
          if (tq <= 0 || tq >= 1) continue
          const x = P[5].x + (q - (n - 1) / 2) * 16 * tq
          const y = P[5].y + P[5].r * 0.2 + 40 * tq
          ctx.save()
          ctx.globalAlpha = 1 - tq
          kaestchen(ctx, x - 7, y - 5, 14, 10, 2)
          ctx.fillStyle = 'rgba(255,255,255,0.18)'
          ctx.fill()
          ctx.strokeStyle = 'rgba(255,255,255,0.9)'
          ctx.lineWidth = 1.2
          ctx.stroke()
          ctx.restore()
        }
      }
    }

    // Leuchtspur: kurzer warm-weißer Strich; auf der gestrichelten Rückleitung blasser, flackernd, langsamer.
    if (!still) {
      for (const w of wege) {
        const lokal = (p - w.plan[0]) / (w.plan[1] - w.plan[0])
        if (lokal <= 0 || lokal >= 1) continue
        const kurz = Math.min(0.6, 26 / laenge(w.weg))
        const flacker = w.blass ? 0.45 + 0.3 * Math.sin(time * 29) + 0.2 * Math.sin(time * 11.3) : 1
        ctx.save()
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0.1, (w.blass ? 0.6 : 1) * flacker)})`
        ctx.lineWidth = 3.2
        ctx.shadowColor = '#fffbeb'
        ctx.shadowBlur = 14
        zieh(ctx, w.weg, Math.max(0, lokal - kurz), lokal, 10)
        ctx.restore()
      }
    }

    // Fragezeichen-Marke: pulsiert einmal, während die Spur über die Rückleitung läuft; leuchtet beim Zeigen.
    const fr = mitte(kRefs.current[desktop ? 'd-frage' : 'm-frage'], box)
    if (fr) {
      const e = (p - PLAN.rueck[0]) / (PLAN.rueck[1] - PLAN.rueck[0])
      if (!still && e > 0 && e < 1) {
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - e)})`
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(fr.x, fr.y, 12 + 14 * e, 0, TAU)
        ctx.stroke()
      }
      if (hl === 'sz-2') {
        ctx.save()
        ctx.shadowColor = 'rgba(255,255,255,0.9)'
        ctx.shadowBlur = 14
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(fr.x, fr.y, 15, 0, TAU)
        ctx.stroke()
        ctx.restore()
      }
    }
  })

  const pfeil =
    f.anzeige === 'lauter'
      ? '↑'
      : f.anzeige === 'leiser'
        ? '↓'
        : f.anzeige === 'beides'
          ? '↑↓'
          : '∿'
  const dauer = lauf.dauer
  const auftritt = (i: number, art: string) =>
    dauer > 0
      ? { className: art, style: { animationDelay: `${ANKUNFT[i] * dauer}s` } }
      : { className: 'b7-labor-ruht' }

  return (
    <div ref={huelle} className="b6-viz b7-labor-buehne">
      <canvas ref={canvas} className="b7-labor-cv" aria-hidden="true" />

      <div ref={gruppe} className="b7-labor-knoepfe" role="radiogroup" aria-label={T.ui.faktorenK}>
        {faktorenJe().map((faktor, i) => (
          <button
            key={faktor.id}
            ref={(el) => {
              knopfRefs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={i === fest}
            aria-controls={bereichId(i)}
            tabIndex={i === fest ? 0 : -1}
            className={cls(
              'b7-labor-knopf',
              i === fest && 'is-fest',
              i === kette && i !== fest && 'is-probe',
            )}
            {...knopf(i)}
            {...(i === iBewegung() ? ziel(0) : i === iStress() ? ziel(2) : {})}
          >
            <Icon name={faktor.bildzeichen} />
            <span className="b7-labor-k-lang">{faktor.knopf}</span>
            <span className="b7-labor-k-kurz" aria-hidden="true">
              {faktor.kurz}
            </span>
          </button>
        ))}
      </div>

      {/* Desktop: sechs Fenster, darunter Name, Punkte und Kurzsatz des gezeigten Faktors (Zeigen: langer Satz im Info-Feld). */}
      <div
        ref={(el) => {
          kasten.current.d = el
        }}
        className="b7-labor-kette"
        role="group"
        aria-label={T.ui.ketteK}
      >
        {T.stationen.map((station, i) => {
          const s = f.stationen[i]
          return (
            <Fragment key={station.name}>
              <div
                className={cls('b7-labor-zelle', i === 2 && 'is-hoch')}
                style={{ gridColumn: i + 1 }}
              >
                <div
                  className={cls(
                    'b7-labor-fenster',
                    s.stufe === 'forschung' && 'is-offen',
                    explained === `st-${i}` && 'is-gezeigt',
                  )}
                  {...kProps('d', `st-${i}`)}
                >
                  {i === 0 ? (
                    <span key={`a${lauf.n}-${kette}`} {...auftritt(0, 'b7-labor-auf')}>
                      <Icon name={f.bildzeichen} />
                    </span>
                  ) : null}
                  {i === 1 ? <Icon name={STATION_BILD[STATIONEN[1]]} /> : null}
                  {i === 4 ? (
                    <span key={`g${lauf.n}-${kette}`} {...auftritt(4, 'b7-labor-glimm')}>
                      <Icon name={f.funktionBild} />
                    </span>
                  ) : null}
                  {i === 5 ? <Icon name={STATION_BILD[STATIONEN[5]]} /> : null}
                  <span className="b6-sr">{station.name}</span>
                </div>
                {i === 3 ? <Anzeige f={f} ui={ui} /> : null}
              </div>
              <p className="b7-labor-st-n" style={{ gridColumn: i + 1 }} aria-hidden="true">
                {station.name}
              </p>
              <span
                className="b7-labor-st-p"
                style={{ gridColumn: i + 1 }}
                {...explain(`p-${s.stufe}`)}
                tabIndex={-1}
              >
                <Punkte stufe={s.stufe} />
              </span>
              <div
                className="b7-labor-st-t"
                style={{ gridColumn: i + 1 }}
                {...explain(`st-${i}`)}
                tabIndex={-1}
              >
                {faktorenJe().map((g, j) => (
                  <Wortlaut key={g.id} kurz={g.stationen[i].kurz} an={j === kette} />
                ))}
              </div>
            </Fragment>
          )
        })}
        <span
          className={cls('b7-labor-zellart', explained === 'zellart' && 'is-gezeigt')}
          {...explain('zellart')}
        >
          {f.zellart}
        </span>
        <span
          className={cls('b7-labor-frage', explained === 'frage' && 'is-gezeigt')}
          {...kProps('d', 'frage')}
        >
          <i aria-hidden="true">?</i>
          <span className="b6-sr">{T.frage.name}</span>
        </span>
      </div>

      {/* Handy: die Kette als Leiste mit sechs Kreisen; Kreis 3 sitzt höher, die Marke dazwischen. */}
      <div
        ref={(el) => {
          kasten.current.m = el
        }}
        className="b7-labor-leiste"
        role="group"
        aria-label={T.ui.ketteK}
      >
        {T.stationen.map((station, i) => {
          const s = f.stationen[i]
          const spalte = i < 3 ? i + 1 : i + 2
          return (
            <Fragment key={station.name}>
              <span
                className={cls(
                  'b7-labor-kreis',
                  i === 2 && 'is-hoch',
                  s.stufe === 'forschung' && 'is-offen',
                  explained === `st-${i}` && 'is-gezeigt',
                )}
                style={{ gridColumn: spalte }}
                {...kProps('m', `st-${i}`)}
              >
                <span
                  ref={(node) => {
                    mKreise.current[i] = node
                  }}
                  className="b7-labor-kreis-in"
                  aria-hidden="true"
                >
                  <Icon name={i === 0 ? f.bildzeichen : STATION_BILD[STATIONEN[i]]} />
                </span>
                {i === 3 ? (
                  <b className="b7-labor-kreis-pf" aria-hidden="true">
                    {pfeil}
                  </b>
                ) : null}
                <span className="b6-sr">{station.name}</span>
              </span>
              <span className="b7-labor-l-p" style={{ gridColumn: spalte }}>
                <Punkte stufe={s.stufe} />
              </span>
              <span
                className={`b7-labor-l-n is-${i}`}
                style={{ gridColumn: spalte }}
                aria-hidden="true"
              >
                {station.kurz}
              </span>
            </Fragment>
          )
        })}
        <span
          className={cls('b7-labor-kreis-fr', explained === 'frage' && 'is-gezeigt')}
          {...kProps('m', 'frage')}
        >
          <i aria-hidden="true">?</i>
          <span className="b6-sr">{T.frage.name}</span>
        </span>
      </div>

      <span
        className={cls('b7-labor-schema', explained === 'schema' && 'is-gezeigt')}
        {...explain('schema')}
      >
        {T.ui.schemaMarke}
      </span>
    </div>
  )
}

// ------------------------------------------------------------------------------------------------
// Unter dem Merksatz: der Faktor-Bereich (sichtbar der festgehaltene, im Druck alle acht)

/** Mini-Bild des Gegenstücks: Bildzeichen wechseln, Pfeile drehen sich, eine Welle wird flacher (0,6 s). */
const Mini = ({ f, zustand }: { f: Faktor; zustand: 0 | 1 }) => {
  const [a, b] = f.gegenstueck.zustaende
  const gleich = a.bild === b.bild
  const z = f.gegenstueck.zustaende[zustand]
  const flach = z.anzeigen.some((x) => x.dir === 'less')
  const zeilen = Math.max(a.anzeigen.length, b.anzeigen.length)
  return (
    <div className="b7-labor-mini">
      <span className="b7-labor-mini-b" aria-hidden="true">
        <span className={zustand === 0 ? 'is-an' : undefined}>
          <Icon name={a.bild} />
        </span>
        <span className={cls(zustand === 1 && 'is-an', gleich && 'is-halb')}>
          <Icon name={b.bild} />
        </span>
      </span>
      <ul className="b7-labor-mini-a">
        {Array.from({ length: zeilen }, (_, k) => {
          const x = z.anzeigen[k]
          return (
            <li key={k} className={x ? undefined : 'is-leer'}>
              {x ? (
                <>
                  <span className="b7-labor-mini-k">{x.k}</span>{' '}
                  <span className={cls('b7-labor-mini-w', x.dir && `is-${x.dir}`)}>
                    {x.dir ? (
                      <i className="b7-labor-pfeil" aria-hidden="true">
                        ↑
                      </i>
                    ) : null}
                    {x.wert}
                  </span>
                </>
              ) : null}
            </li>
          )
        })}
      </ul>
      {f.anzeige === 'takt' ? (
        <span className="b7-labor-mini-welle">
          <svg
            className={flach ? 'is-flach' : undefined}
            viewBox="0 0 120 30"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M0 15Q15 -5 30 15T60 15T90 15T120 15" vectorEffect="non-scaling-stroke" />
          </svg>
        </span>
      ) : null}
    </div>
  )
}

/**
 * Zusatzkasten (bei Ernährung „Folat, Vitamin B12 und Cholin"): sichtbar nur das Schema und ein Kurzsatz.
 * Der Titel steht für Vorleseprogramme da (das Schema nennt dieselben Wörter); Absätze und Hinweis: `ExtraTief`.
 */
const ExtraKasten = ({ x }: { x: Extra }) => (
  <aside className="b7-labor-extra">
    <h5 className="b6-sr">{x.titel}</h5>
    {x.bild ? (
      <div className="b7-labor-fluss">
        <ul className="b7-labor-fluss-ein">
          {x.bild.ein.map((wort, k) => (
            <li key={wort} style={{ animationDelay: `${k * 0.15}s` }}>
              {wort}
            </li>
          ))}
        </ul>
        <svg
          className="b7-labor-fluss-pf"
          viewBox="0 0 40 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M0 20C20 20 20 60 40 60M0 60H40M0 100C20 100 20 60 40 60"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <span className="b7-labor-fluss-m">{x.bild.mitte}</span>
        <svg
          className="b7-labor-fluss-pf"
          viewBox="0 0 40 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M0 60C20 60 20 20 40 20M0 60H40M0 60C20 60 20 100 40 100"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ul className="b7-labor-fluss-aus">
          {x.bild.aus.map((wort, k) => (
            <li key={wort} style={{ animationDelay: `${0.45 + k * 0.15}s` }}>
              {wort}
            </li>
          ))}
        </ul>
      </div>
    ) : null}
    {x.kurz ? (
      <p className="b7-labor-extra-k">
        <Text>{x.kurz}</Text>
      </p>
    ) : null}
  </aside>
)

/** Der Zusatzkasten in „Die Studien dazu": Titel, Absätze mit Stufe, Hinweis (z. B. zu Präparaten). */
const ExtraTief = ({ x }: { x: Extra }) => (
  <>
    <h5 className="b7-labor-d-k">{x.titel}</h5>
    <ul className="b7-labor-d-l">
      {x.absaetze.map((absatz, k) => {
        const stufe = x.stufen?.[k]
        return (
          <li key={absatz}>
            {stufe ? (
              <>
                <StufeMarke stufe={stufe} />{' '}
              </>
            ) : null}
            <Text>{absatz}</Text>
          </li>
        )
      })}
    </ul>
    {x.hinweis ? (
      <p className="b7-labor-extra-hw">
        <Icon name="frage" />
        <span>
          <Text>{x.hinweis}</Text>
        </span>
      </p>
    ) : null}
  </>
)

type Erklaeren = ReturnType<typeof useFrame>['explain']
type BereichProps = {
  f: Faktor
  an: boolean
  id: string
  zustand: 0 | 1
  onSchalter: (id: string, zustand: 0 | 1) => void
  /** Zähler der Wahl (lässt die Ergebnis-Karten neu herausgleiten). */
  wahl: number
  /** Zustand, auf den die Vorführung gerade den Umschalter legt (-1 = keiner). */
  zielUm: number
  zielStufen: boolean
  /** Zähler, solange der Schritt „Wie sicher?" die drei Punktgruppen nacheinander aufleuchten lässt (0 = aus). */
  hervor: number
  explain: Erklaeren
  /** Gerade gezeigtes Teil (nur für den sichtbaren Bereich, sonst leer). */
  gezeigt: string
}

const Bereich = memo(function Bereich({
  f,
  an,
  id,
  zustand,
  onSchalter,
  wahl,
  zielUm,
  zielStufen,
  hervor,
  explain,
  gezeigt,
}: BereichProps) {
  const [probe, zeigen] = usePreview<0 | 1>(zustand)
  /** Aufgeklappte Station der Handy-Liste (-1 = keine). */
  const [station, setStation] = useState(-1)
  /** Aufgeklappter Satz der Zeile „Wie sicher?" (-1 = keiner). */
  const [stufe, setStufe] = useState(-1)
  /** Womit zuletzt gedrückt wurde: Mit der Maus steht der Satz schon im Info-Feld, sonst klappt er hier auf. */
  const zeiger = useRef('')
  return (
    <section
      id={id}
      className={an ? 'b7-labor-bereich is-an' : 'b7-labor-bereich'}
      aria-labelledby={`${id}-h`}
    >
      <h4 id={`${id}-h`} className="b7-labor-b-h">
        <Icon name={f.bildzeichen} />
        <span>{f.knopf}</span>
      </h4>
      <p className="b7-labor-alltag">{f.alltag}</p>

      {/* Handy und Druck: die Kette in sechs Kurzsätzen; Antippen klappt den langen Satz mit Herkunft auf. */}
      <div className="b7-labor-nurhandy">
        <ol className="b7-labor-sechs" aria-label={T.ui.ketteSechsK}>
          {f.stationen.map((s, k) => {
            const auf = station === k
            const lang = `${id}-s${k}`
            return (
              <li key={T.stationen[k].name}>
                <button
                  type="button"
                  className="b7-labor-sechs-k"
                  aria-expanded={auf}
                  aria-controls={lang}
                  onClick={() => setStation(auf ? -1 : k)}
                >
                  <Icon name={k === 0 ? f.bildzeichen : STATION_BILD[STATIONEN[k]]} />
                  <span>
                    <b>{T.stationen[k].kurz}</b> {ohneMarken(s.kurz)}
                  </span>
                </button>
                <div id={lang} className="b7-labor-sechs-l" hidden={!auf}>
                  <p>
                    <Punkte stufe={s.stufe} /> <Text>{s.satz}</Text>
                  </p>
                  <span className="b7-labor-z2">
                    <Text>{s.zeile2}</Text>
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      </div>

      {/* EINE Zeile „Wie sicher?": drei Kurzetiketten mit Punkten. Zeigen: Satz im Info-Feld; Antippen/Enter: Satz klappt hier auf. */}
      <div className="b7-labor-sicher" {...(zielStufen ? { 'data-b6-target': '' } : {})}>
        <h5 className="b7-labor-sicher-k">{T.ui.stufenK}</h5>
        <ul key={hervor}>
          {f.stufenZeilen.map((zeile, k) => {
            const sid = `sz-${k}`
            const ex = explain(sid)
            return (
              <li
                key={sid}
                className={cls(
                  'b7-labor-si',
                  gezeigt === sid && 'is-gezeigt',
                  hervor > 0 && 'is-hervor',
                )}
                style={hervor > 0 ? { animationDelay: `${k * 1.6}s` } : undefined}
              >
                <button
                  type="button"
                  {...ex}
                  aria-expanded={stufe === k}
                  aria-controls={`${id}-w`}
                  onPointerDown={(event) => {
                    zeiger.current = event.pointerType
                  }}
                  onClick={(event) => {
                    ex.onClick(event)
                    if (zeiger.current !== 'mouse') setStufe((alt) => (alt === k ? -1 : k))
                    zeiger.current = ''
                  }}
                >
                  <span>{T.stufenZeilen[k].name}</span>
                  <Punkte stufe={zeile.stufe} />
                </button>
              </li>
            )
          })}
        </ul>
        <p id={`${id}-w`} className="b7-labor-sicher-e" hidden={stufe < 0}>
          {stufe >= 0 ? (
            <>
              <b>{T.stufenZeilen[stufe].name}:</b> <Text>{f.stufenZeilen[stufe].satz}</Text>
            </>
          ) : null}
        </p>
      </div>

      <div className="b7-labor-paar">
        <div className="b7-labor-gegen">
          <h5 className="b7-labor-k">{T.ui.gegenstueckK}</h5>
          <div className="b7-labor-um" role="group" aria-label={T.ui.umschalterK}>
            {f.gegenstueck.zustaende.map((zz, k) => {
              const wert: 0 | 1 = k === 1 ? 1 : 0
              return (
                <button
                  key={zz.name}
                  type="button"
                  className="b7-labor-um-k"
                  aria-pressed={wert === zustand}
                  onClick={() => onSchalter(f.id, wert)}
                  {...zeigen(wert)}
                  {...(zielUm === wert ? { 'data-b6-target': '' } : {})}
                >
                  {zz.name}
                </button>
              )
            })}
          </div>
          <Mini f={f} zustand={probe} />
          {/* Beide Zustände liegen übereinander: Umschalten lässt nichts darunter rücken. */}
          <div className="b7-labor-stapel">
            {f.gegenstueck.zustaende.map((zz, k) => (
              <p
                key={zz.name}
                className={cls('b7-labor-var', 'b7-labor-gegen-s', k === zustand && 'is-an')}
                aria-hidden={k === zustand ? undefined : true}
              >
                <Punkte stufe={zz.stufe} /> <Text>{zz.satz}</Text>
              </p>
            ))}
          </div>
        </div>
        <div className="b7-labor-erg">
          <h5 className="b7-labor-k">{T.ui.ergebnisseK}</h5>
          <ul key={wahl} className="b7-labor-karten">
            {f.ergebnisse.slice(0, KARTEN).map((e, k) => (
              <li
                key={e.karte}
                className="b7-labor-karte"
                style={{ animationDelay: `${k * 0.15}s` }}
              >
                <Icon name={e.bild} />
                <span className="b7-labor-karte-t">
                  <Text>{e.kurz ?? e.karte}</Text>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {f.extra ? <ExtraKasten x={f.extra} /> : null}

      <h5 className="b7-labor-k">{T.ui.tunK}</h5>
      <ol className="b7-labor-tun">
        {f.tun.map((schritt) => (
          <li key={schritt}>
            <Text>{schritt}</Text>
          </li>
        ))}
      </ol>

      <details className="b6-deep b7-labor-studien">
        <summary>{T.ui.studienK}</summary>
        <h5 className="b7-labor-d-k">{T.ui.alleErgebnisseK}</h5>
        <ul className="b7-labor-d-l">
          {f.ergebnisse.map((e) => (
            <li key={e.karte}>
              <StufeMarke stufe={e.stufe} /> <Text>{e.karte}</Text>
              <span className="b7-labor-z2">
                <Text>{e.zeile2}</Text>
              </span>
            </li>
          ))}
        </ul>
        {f.extra ? <ExtraTief x={f.extra} /> : null}
        {f.vertiefung.map((absatz) => (
          <p key={absatz}>
            <Text>{absatz}</Text>
          </p>
        ))}
      </details>
    </section>
  )
})

type UntenProps = {
  fest: number
  schalter: Record<string, 0 | 1>
  onSchalter: (id: string, zustand: 0 | 1) => void
  wahl: number
  hervor: Hervor
  uid: string
}
const Unten = ({ fest, schalter, onSchalter, wahl, hervor, uid }: UntenProps) => {
  const { taskIndex, explain, explained } = useFrame()
  return (
    <div className="b7-labor-unten">
      {faktorenJe().map((f, i) => {
        const an = i === fest
        return (
          <Bereich
            key={f.id}
            f={f}
            an={an}
            id={`${uid}-b${i}`}
            zustand={schalter[f.id] ?? standard(i)}
            onSchalter={onSchalter}
            wahl={an ? wahl : 0}
            zielUm={an && i === iStress() && taskIndex === 3 ? anders(i) : -1}
            zielStufen={an && taskIndex === 1}
            hervor={an && hervor.an ? hervor.n : 0}
            explain={explain}
            gezeigt={an ? explained : ''}
          />
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------------------------------------
// Unter dem Exponat: „Mehr zu Bewegung" (zwei geschlossene Karten; eine öffnet ihr Exponat an Ort und Stelle)

const Regal = ({ fest, ui }: { fest: number; ui: FrameUi }) => {
  const uid = useId()
  const [offen, setOffen] = useState('')
  const eintraege = regalJe()
  if (!eintraege.length) return null
  const passt = faktorenJe()[fest]?.regal ?? []
  const Offen = eintraege.find((eintrag) => eintrag.id === offen)?.Exponat
  return (
    <section className="b7-labor-regal" aria-labelledby={`${uid}-h`}>
      <h3 id={`${uid}-h`}>{T.ui.regalK}</h3>
      <ul className="b7-labor-regal-l">
        {eintraege.map((eintrag) => {
          const ist = eintrag.id === offen
          return (
            <li key={eintrag.id}>
              <button
                type="button"
                className={cls(
                  'b7-labor-regal-k',
                  passt.includes(eintrag.id) && 'is-passt',
                  ist && 'is-offen',
                )}
                aria-expanded={ist}
                aria-controls={`${uid}-x`}
                onClick={() => setOffen(ist ? '' : eintrag.id)}
              >
                <Icon name={eintrag.bild} />
                <b className="b7-labor-regal-t">{eintrag.titel}</b>
                <span className="b7-labor-regal-a">
                  {ist ? T.ui.regalSchliessen : T.ui.regalOeffnen}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div id={`${uid}-x`} className="b7-labor-regal-x">
        {Offen ? <Offen ui={ui} /> : null}
      </div>
    </section>
  )
}

// ------------------------------------------------------------------------------------------------
// Das Exponat

export const Labor = ({ ui }: { ui: FrameUi }) => {
  const uid = useId()
  const [fest, setFest] = useState(iStress())
  const [schalter, setSchalter] = useState<Record<string, 0 | 1>>(startSchalter)
  /** Schritt der Vorführung, dessen Satz im Info-Feld steht (-1: eigene Bedienung). */
  const [szene, setSzene] = useState(3)
  const [lauf, setLauf] = useState<Lauf>({ n: 0, dauer: 0 })
  const [hervor, setHervor] = useState<Hervor>({ n: 0, an: false })
  const [wahl, setWahl] = useState(0)
  /** Vorschau über die Tastatur (Fokus in der Knopfgruppe). */
  const [tast, setTast] = useState<number | null>(null)
  const [maus, zeigen, mausAn] = usePreview(fest)
  const kette = tast ?? maus
  const festRef = useAktuell(fest)
  const ketteRef = useAktuell(kette)
  const tastRef = useAktuell(tast)
  const warteAn = useRef(0)
  const warteAus = useRef(0)
  const gruppe = useRef<HTMLDivElement>(null)
  const knopfRefs = useRef<Array<HTMLButtonElement | null>>([])
  useEffect(
    () => () => {
      window.clearTimeout(warteAn.current)
      window.clearTimeout(warteAus.current)
    },
    [],
  )

  // Sprung von anderer Stelle der Seite (Einstieg oben, Gesundheitsbereiche, Kapitel 6 und 8):
  // Faktor per Klick auf seinen Knopf wählen – so gilt es als eigene Bedienung und keine Vorführung überschreibt die Wahl.
  useEffect(() => {
    const sprung = (event: Event) => {
      const id = (event as CustomEvent<{ faktor?: string }>).detail?.faktor
      const index = faktorenJe().findIndex((faktor) => faktor.id === id)
      if (index < 0) return
      window.setTimeout(() => {
        knopfRefs.current[index]?.click()
        const ziel = gruppe.current?.closest('[data-explainer-widget]')
        if (ziel)
          window.scrollTo({
            top:
              ziel.getBoundingClientRect().top +
              window.scrollY -
              (window.innerWidth < 700 ? 112 : 124),
            behavior: 'auto',
          })
      }, 60)
    }
    window.addEventListener('s7-labor-faktor', sprung)
    return () => window.removeEventListener('s7-labor-faktor', sprung)
  }, [])

  /** Startet einen Durchlauf der Leuchtspur; 0 = kein Durchlauf (die Kette steht beleuchtet). */
  const starte = (sekunden: number) => {
    const dauer = sekunden > 0 && bewegt() ? sekunden : 0
    setLauf((alt) => ({ n: alt.n + 1, dauer }))
  }
  const ruhe = () => setHervor((alt) => (alt.an ? { n: alt.n + 1, an: false } : alt))
  /** Festhalten mit Durchlauf (Klick, Tipp, Vorführung). */
  const waehle = (index: number) => {
    setFest(index)
    setWahl((n) => n + 1)
    setTast(null)
    starte(DAUER)
  }
  /** Festhalten ohne neuen Durchlauf (Schritte, die beim selben Faktor bleiben). */
  const halte = (index: number) => {
    if (festRef.current !== index) {
      setFest(index)
      setWahl((n) => n + 1)
    }
    setTast(null)
  }
  const stelle = useCallback(
    (id: string, zustand: 0 | 1) => setSchalter((alt) => ({ ...alt, [id]: zustand })),
    [],
  )
  const onSchalter = useCallback(
    (id: string, zustand: 0 | 1) => {
      stelle(id, zustand)
      setSzene(-1)
    },
    [stelle],
  )

  const v = T.vorfuehrung
  const stressId = faktorenJe()[iStress()].id
  const scenes: Scene[] = [
    {
      label: v[0].name,
      text: v[0].satz,
      run: () => {
        waehle(iBewegung())
        setSzene(0)
        ruhe()
      },
    },
    {
      label: v[1].name,
      text: v[1].satz,
      run: () => {
        halte(iBewegung())
        setSzene(1)
        setHervor((alt) => ({ n: alt.n + 1, an: true }))
      },
    },
    {
      label: v[2].name,
      text: v[2].satz,
      run: () => {
        waehle(iStress())
        stelle(stressId, standard(iStress()))
        setSzene(2)
        ruhe()
      },
    },
    {
      label: v[3].name,
      text: v[3].satz,
      run: () => {
        halte(iStress())
        stelle(stressId, anders(iStress()))
        setSzene(3)
        ruhe()
      },
    },
  ]
  const reset = () => {
    setFest(iStress())
    setSchalter(startSchalter())
    setSzene(3)
    setTast(null)
    ruhe()
    setLauf((alt) => ({ n: alt.n + 1, dauer: 0 }))
  }

  /** Faktor-Knopf: Zeigen (250 ms) = Vorschau, Klick = festhalten, Pfeiltasten wandern, Esc = zurück. */
  const knopf = (index: number): KnopfProps => {
    const probe = zeigen(index)
    return {
      onClick: () => {
        waehle(index)
        setSzene(-1)
        ruhe()
      },
      onPointerEnter: (event) => {
        if (event.pointerType !== 'mouse') return
        window.clearTimeout(warteAus.current)
        window.clearTimeout(warteAn.current)
        warteAn.current = window.setTimeout(() => {
          if (tastRef.current !== null) return
          if (index !== ketteRef.current) starte(DAUER_VORSCHAU)
          probe.onPointerEnter(event)
        }, 250)
      },
      onPointerLeave: (event) => {
        if (event.pointerType !== 'mouse') return
        window.clearTimeout(warteAn.current)
        warteAus.current = window.setTimeout(() => {
          if (tastRef.current === null && ketteRef.current !== festRef.current) starte(0)
          probe.onPointerLeave(event)
        }, 160)
      },
      onFocus: (event) => {
        if (!event.currentTarget.matches(':focus-visible')) return
        if (index === festRef.current) {
          if (tastRef.current !== null) {
            setTast(null)
            starte(0)
          }
          return
        }
        if (index !== ketteRef.current) starte(DAUER_VORSCHAU)
        setTast(index)
      },
      onBlur: (event) => {
        if (gruppe.current?.contains(event.relatedTarget as Node | null)) return
        if (tastRef.current !== null) {
          if (tastRef.current !== festRef.current) starte(0)
          setTast(null)
        }
      },
      onKeyDown: (event) => {
        const n = faktorenJe().length
        let neu = -1
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') neu = (index + 1) % n
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') neu = (index - 1 + n) % n
        else if (event.key === 'Home') neu = 0
        else if (event.key === 'End') neu = n - 1
        else if (event.key === 'Escape') {
          if (tastRef.current !== null) {
            setTast(null)
            starte(0)
          }
          return
        }
        if (neu < 0) return
        event.preventDefault()
        knopfRefs.current[neu]?.focus()
      },
    }
  }

  // Info-Feld: bei der Vorschau der Vorschau-Satz, sonst der Satz des Schritts oder des festgehaltenen Faktors.
  const vorschau = tast !== null || mausAn
  const gezeigt = faktorenJe()[kette]
  const satz = !vorschau && szene >= 0 && v[szene] ? v[szene].satz : gezeigt.vorschau
  const terms: Term[] = [
    // Station: der lange Satz des gezeigten Faktors, Zeile 2 als Fachwort und Herkunft.
    ...T.stationen.map((station, i) => ({
      id: `st-${i}`,
      word: station.name,
      text: gezeigt.stationen[i].satz,
      pro: gezeigt.stationen[i].zeile2,
    })),
    {
      id: 'frage',
      word: T.frage.name,
      text: T.frage.satz,
      pro: gezeigt.fragezeichen || T.frage.zeile2,
    },
    { id: 'zellart', word: gezeigt.zellart, text: T.zellart.satz, pro: T.zellart.zeile2 },
    // „Wie sicher?": der Satz des gezeigten Faktors zur jeweiligen Stufe.
    ...T.stufenZeilen.map((zeile, i) => ({
      id: `sz-${i}`,
      word: zeile.name,
      text: gezeigt.stufenZeilen[i].satz,
      pro: zeile.zeile2,
    })),
    ...STUFEN.map((stufe) => ({
      id: `p-${stufe}`,
      word: T.punkte[stufe].name,
      text: T.punkte[stufe].satz,
    })),
    { id: 'schema', word: T.schema.name, text: T.schema.satz },
  ]

  return (
    <>
      <Frame
        name="labor"
        ui={ui}
        title={T.titel}
        shows={T.satz}
        scenes={scenes}
        say={<Text>{satz}</Text>}
        sayKey={`${vorschau ? 'v' : 's'}${szene}-${kette}`}
        learn={T.merksatz}
        terms={terms}
        cap={T.schild}
        sources={T.schildQuellen}
        animated
        onReset={reset}
        below={
          <Unten
            fest={fest}
            schalter={schalter}
            onSchalter={onSchalter}
            wahl={wahl}
            hervor={hervor}
            uid={uid}
          />
        }
      >
        <Buehne
          kette={kette}
          fest={fest}
          lauf={lauf}
          hervor={hervor}
          knopf={knopf}
          knopfRefs={knopfRefs}
          gruppe={gruppe}
          bereichId={(i) => `${uid}-b${i}`}
          ui={ui}
        />
      </Frame>
      <div className="b7-labor-nach">
        <Regal fest={fest} ui={ui} />
      </div>
    </>
  )
}
