/**
 * Runde 6, Fassung 3 – Exponat „Sechs Fragen an einen Test" (Kapitel 8, erstes Exponat; danach folgt
 * `Steckbrief` aus steckbrief.tsx). Drehbuch: drehbuch2/06-08-veraenderbar-alter-tests.md, Abschnitt
 * „Exponat: Sechs Fragen an einen Test". Umgebaut aus bausteine/sort.tsx: Fragen statt Aussagen, kein
 * Raten, keine Antwortknöpfe, keine verdeckten Stempel.
 *
 * Bild: sechs kompakte Karten auf der dunklen Bühne (breit drei nebeneinander, mittel zwei, am Handy
 * untereinander). Sichtbar trägt jede Karte IMMER Frage (h4) und darunter in EINEM Absatz Zeichen, Urteil
 * („Ja." oder „Nein.") und Begründung. Die Stufe steht nur dann sichtbar auf der Karte, wenn sie von der
 * Stufe am Schild abweicht (einmal je Aussagenblock).
 * Zweite Ebene je Karte (Stufe, Fachzeile mit Quellen-Marken, Sprungmarke „Mehr dazu"): steht im Dokument
 * wie ein Text für Vorleseprogramme (unsichtbar, aber vorlesbar und per Tab erreichbar) und klappt sichtbar
 * auf, solange die Karte gezeigt, angetippt oder per Tastatur fokussiert ist. Im Druck steht sie immer da.
 *
 * Bewegung: Der Lichtzeiger (Canvas über useCanvas, dekorativ) gleitet zu der Karte oder den Karten des
 * aktuellen Schritts; um jede hervorgehobene Karte liegt ein Lichtring, an dem ein Lichtpunkt ruhig
 * entlangläuft; dahinter schweben Lichtpunkte. Die Karte hebt sich leicht, die übrigen treten etwas zurück
 * (CSS-Übergänge, laufen aus). Beim ersten Hervorheben zeichnet sich das Urteil-Zeichen einmal nach; es
 * steht vorher schon fertig da. Steht die Bewegung, springt das Licht sofort auf den Zielzustand.
 * Ohne Vorführung (vor dem Start, nach dem Ende, „Bewegung reduzieren") gibt es keinen Lichtring:
 * Alle sechs Karten stehen gleichberechtigt fertig da.
 *
 * Bedienung (sechs Teile = die sechs Karten): Zeigen (Maus) hebt eine Karte hervor und klappt ihre zweite
 * Ebene auf. Klick oder Tipp hält die Karte fest, der nächste Tipp ersetzt sie, ein Tipp daneben oder Esc
 * löst sie. Ein Tipp hält die Vorführung an (der Rahmen erkennt `data-b6-explain`).
 * Tastatur: Tab führt zu den Links der Karte (Quellen-Marken, „Mehr dazu"); Fokus = Hervorheben und
 * Aufklappen, Eingabetaste folgt der Sprungmarke. Ein eigenes Info-Feld gibt es nicht: Der Satz unter dem
 * Bild gehört zur Vorführung, ohne Vorführung steht dort ein Ruhesatz (Einladung zum Zeigen oder Tippen).
 * Der Merksatz steht nur einmal, im Rahmen unter dem Bild.
 * Fachliche Freigabe steht aus (siehe Drehbuch, „Fachperson muss prüfen").
 */
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent as FokusEreignis,
  type KeyboardEvent as TastenEreignis,
  type MouseEvent as KlickEreignis,
  type PointerEvent as ZeigerEreignis,
} from 'react'
import { Frame, type FrameUi, type Scene } from '../frame'
import { isMotionOn, useCanvas, useFrame } from '../werkzeug'
import { StufeMarke } from '../belege'
import { Text } from '../text'
import type { Stufe } from './typen'
import { teil } from '../inhalt'

type FragenKarte = {
  frage: string
  /** Zeichen zum Urteil: true = Haken (Ja), false = Kreuz (Nein). Kein Text, wird nicht übersetzt. */
  ja: boolean
  /** Das Urteil als ganzer kurzer Satz: „Nein." oder „Ja.". */
  urteil: string
  /** Sichtbar, höchstens 25 Wörter, ohne Quellen-Marken (die stehen in der Fachzeile). */
  begruendung: string
  /** Fachzeile der zweiten Ebene (Marken erlaubt); die Stufe steht davor als Punkte und Wort. */
  fach: string
  stufe: Stufe
  /** Ziel der Sprungmarke als ganzer Text (steht hinter „Mehr dazu:"). */
  mehr: string
  href: string
  /** Optional: Kennung eines Lebensstil-Faktors; der Sprung wählt ihn im Labor vor. */
  faktor?: string
}
export type FragenTexte = {
  title: string
  shows: string
  /** Kopfzeile der Bühne: „Denkregeln, keine Messdaten". */
  kopf: string
  /** Anker der Kartenliste (Rücksprung aus dem Labor). */
  anker: string
  /** Name der Kartenliste (für Vorleseprogramme). */
  listeK: string
  /** „Mehr dazu:" */
  mehrK: string
  karten: FragenKarte[]
  /** Drei Schritte der Vorführung; `karten` = Nummern der hervorgehobenen Karten (ab 1). */
  schritte: Array<{ label: string; text: string; karten: number[] }>
  /** Satz unter dem Bild, solange keine Vorführung läuft (lädt zum Zeigen oder Tippen ein). */
  sayRuhe: string
  learn: string
  /** Schild (Marken erlaubt, höchstens zwei). */
  cap: string
}
const T = teil<FragenTexte>('fragen')

/** Stufe am Schild. Weicht eine Karte davon ab, steht ihre Stufe sichtbar auf der Karte. */
const STUFE_SCHILD: Stufe = 'belegt'

/** Dasselbe Ereignis wie `SPRUNG_LABOR` in gesundheit.tsx (dort exportiert): Das Labor wählt den Faktor vor. */
const SPRUNG_LABOR = 's7-labor-faktor'
const TAU = Math.PI * 2
const LICHTPUNKTE = 24
/** Lichtring: Abstand vom Kartenrand und Eckenradius (px). */
const RING_ABSTAND = 5
const RING_RADIUS = 15
/** Lichtpunkt am Ring: Tempo (px je Sekunde), Länge des Schweifs (Punkte) und deren Abstand (px). */
const RING_TEMPO = 130
const SCHWEIF = 16
const SCHWEIF_ABSTAND = 5

type Lage = { x: number; y: number; b: number; h: number }
/** Was das Licht zwischen zwei Bildern behält (geglättete Werte; die Ziele kommen aus dem Zustand). */
type Licht = { zeit: number | null; x: number; y: number; staerke: number; glanz: number[] }

const weiss = (alpha: number) => `rgba(255,255,255,${Math.max(0, Math.min(1, alpha))})`
/** Feste Zufallszahl 0 … 1 je Nummer (kein Math.random: jedes Bild zeichnet dasselbe). */
const zufall = (n: number) => {
  const wert = Math.sin(n * 12.9898) * 43758.5453
  return wert - Math.floor(wert)
}
const kreis = (wert: number, groesse: number) => ((wert % groesse) + groesse) % groesse
const klassen = (...namen: Array<string | false>) => namen.filter(Boolean).join(' ')

/** Pfad eines Rechtecks mit runden Ecken. */
const rund = (ctx: CanvasRenderingContext2D, lage: Lage, radius: number) => {
  const { x, y, b, h } = lage
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + b, y, x + b, y + h, radius)
  ctx.arcTo(x + b, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + b, y, radius)
  ctx.closePath()
}
/** Umfang desselben Rechtecks mit runden Ecken. */
const umfangVon = (lage: Lage, radius: number) => 2 * (lage.b + lage.h) - 8 * radius + TAU * radius
/** Punkt auf diesem Umfang, `strecke` in px ab der oberen linken Ecke im Uhrzeigersinn. */
const aufRand = (lage: Lage, radius: number, strecke: number): [number, number] => {
  const { x, y, b, h } = lage
  const bogen = (Math.PI * radius) / 2
  const geraden = [b - 2 * radius, h - 2 * radius, b - 2 * radius, h - 2 * radius]
  const starts: Array<[number, number, number, number]> = [
    [x + radius, y, 1, 0],
    [x + b, y + radius, 0, 1],
    [x + b - radius, y + h, -1, 0],
    [x, y + h - radius, 0, -1],
  ]
  const ecken: Array<[number, number, number]> = [
    [x + b - radius, y + radius, -Math.PI / 2],
    [x + b - radius, y + h - radius, 0],
    [x + radius, y + h - radius, Math.PI / 2],
    [x + radius, y + radius, Math.PI],
  ]
  let rest = kreis(strecke, umfangVon(lage, radius))
  for (let seite = 0; seite < 4; seite++) {
    if (rest <= geraden[seite]) {
      const [sx, sy, dx, dy] = starts[seite]
      return [sx + dx * rest, sy + dy * rest]
    }
    rest -= geraden[seite]
    if (rest <= bogen) {
      const [mx, my, winkel] = ecken[seite]
      const w = winkel + rest / radius
      return [mx + Math.cos(w) * radius, my + Math.sin(w) * radius]
    }
    rest -= bogen
  }
  return [x + radius, y]
}

/** Haken (Ja) oder Kreuz (Nein) als Linienbild. Rein dekorativ: Das Urteil steht daneben als Wort. */
const Zeichen = ({ ja }: { ja: boolean }) => (
  <svg className="b7-fragen-zeichen" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <circle cx="20" cy="20" r="18" />
    <path pathLength={1} d={ja ? 'M11.5 20.5l6 6 11-12' : 'M13.5 13.5l13 13M26.5 13.5l-13 13'} />
  </svg>
)

/** Bühne mit den sechs Karten. Eigene Komponente, weil sie den Schritt des Rahmens braucht (`useFrame`). */
const Karten = ({ melde }: { melde: (schritt: number) => void }) => {
  const { taskIndex } = useFrame()
  /** Gezeigte Karte (Maus), fokussierte Karte (Tastatur), festgehaltene Karte (Klick, Tipp); je −1 = keine. */
  const [maus, setMaus] = useState(-1)
  const [fokus, setFokus] = useState(-1)
  const [tipp, setTipp] = useState(-1)
  /** Karten, deren Zeichen sich schon einmal nachgezeichnet hat. */
  const [gezogen, setGezogen] = useState<boolean[]>(() => T.karten.map(() => false))
  const felder = useRef<Array<HTMLLIElement | null>>([])
  const weg = useRef(0)
  const ruhig = useRef(false)
  const licht = useRef<Licht>({
    zeit: null,
    x: -1,
    y: -1,
    staerke: 0,
    glanz: T.karten.map(() => 0),
  })

  useEffect(() => {
    ruhig.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])
  useEffect(() => () => window.clearTimeout(weg.current), [])
  // Der Schritt der Vorführung geht nach oben (Satz unter dem Bild). Ein neuer Schritt löst eine festgehaltene Karte.
  useEffect(() => {
    melde(taskIndex)
  }, [taskIndex, melde])
  const [schrittVorher, setSchrittVorher] = useState(taskIndex)
  if (schrittVorher !== taskIndex) {
    setSchrittVorher(taskIndex)
    if (taskIndex >= 0) setTipp(-1)
  }
  // Ein Tipp oder Klick neben die Karten löst die festgehaltene Karte.
  useEffect(() => {
    if (tipp < 0) return undefined
    const los = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest?.('.b7-fragen-karte')) setTipp(-1)
    }
    document.addEventListener('pointerdown', los)
    return () => document.removeEventListener('pointerdown', los)
  }, [tipp])

  /** Eigene Wahl geht vor; sonst leuchten die Karten des Schritts, den die Vorführung gerade zeigt. */
  const nutzer = maus >= 0 ? maus : fokus >= 0 ? fokus : tipp
  const film =
    taskIndex >= 0 ? (T.schritte[taskIndex]?.karten ?? []).map((nummer) => nummer - 1) : []
  const hell = nutzer >= 0 ? [nutzer] : film
  const hellKey = hell.join(',')

  // Beim ersten Hervorheben zeichnet sich das Zeichen einmal nach (die Klasse bleibt danach stehen).
  const [hellVorher, setHellVorher] = useState('')
  if (hellKey && hellKey !== hellVorher) {
    setHellVorher(hellKey)
    const neu = hellKey.split(',').map(Number)
    setGezogen((alt) =>
      neu.some((index) => !alt[index])
        ? alt.map((wert, index) => wert || neu.includes(index))
        : alt,
    )
  }

  const canvas = useCanvas((ctx, breite, hoehe, zeit) => {
    const L = licht.current
    const stand = L.zeit === null || ruhig.current || !isMotionOn()
    const dt = stand ? 0 : Math.max(0, zeit - (L.zeit ?? zeit))
    L.zeit = zeit
    const nah = (wert: number, ziel: number, tempo: number) =>
      stand ? ziel : wert + (ziel - wert) * (1 - Math.exp(-dt * tempo))

    // Lage der Karten aus dem Dokument (in CSS-Pixeln, bezogen auf das Canvas).
    const box = ctx.canvas.getBoundingClientRect()
    const lagen: Array<Lage | null> = T.karten.map((_, index) => {
      const feld = felder.current[index]
      if (!feld) return null
      const rahmen = feld.getBoundingClientRect()
      return {
        x: rahmen.left - box.left,
        y: rahmen.top - box.top,
        b: rahmen.width,
        h: rahmen.height,
      }
    })
    const ziele = hell
      .map((index) => lagen[index])
      .filter((lage): lage is Lage => lage !== null && lage !== undefined)
    const zielX = ziele.length
      ? ziele.reduce((summe, lage) => summe + lage.x + lage.b / 2, 0) / ziele.length
      : breite / 2
    const zielY = ziele.length
      ? ziele.reduce((summe, lage) => summe + lage.y + lage.h / 2, 0) / ziele.length
      : hoehe * 0.3
    if (L.x < 0) {
      L.x = zielX
      L.y = zielY
    }
    L.x = nah(L.x, zielX, 4.5)
    L.y = nah(L.y, zielY, 4.5)
    L.staerke = nah(L.staerke, ziele.length ? 1 : 0, 4)

    ctx.globalAlpha = 1
    ctx.shadowBlur = 0

    // 1 · Lichtzeiger: ein weicher Lichtkegel, der zu den hervorgehobenen Karten gleitet.
    const weite = Math.max(220, Math.min(breite, 760) * 0.55)
    const kegel = ctx.createRadialGradient(L.x, L.y, 0, L.x, L.y, weite)
    kegel.addColorStop(0, weiss(0.05 + 0.15 * L.staerke))
    kegel.addColorStop(1, weiss(0))
    ctx.fillStyle = kegel
    ctx.fillRect(0, 0, breite, hoehe)

    // 2 · Schwebende Lichtpunkte: steigen langsam auf und funkeln.
    for (let k = 0; k < LICHTPUNKTE; k++) {
      const r1 = zufall(k + 1)
      const r2 = zufall(k + 41)
      const r3 = zufall(k + 83)
      const px =
        kreis(r1 * breite + zeit * (3 + 8 * r2) + Math.sin(zeit * 0.5 + k) * 10, breite + 24) - 12
      const py = kreis(r2 * hoehe - zeit * (5 + 10 * r3), hoehe + 24) - 12
      const funkeln = 0.55 + 0.45 * Math.sin(zeit * (0.7 + r1) + k * 1.7)
      ctx.beginPath()
      ctx.arc(px, py, 0.9 + 1.4 * r3, 0, TAU)
      ctx.fillStyle = weiss((0.08 + 0.26 * r2) * funkeln)
      ctx.fill()
    }

    // 3 · Lichtring um jede hervorgehobene Karte; ein Lichtpunkt mit Schweif läuft ruhig daran entlang.
    lagen.forEach((lage, index) => {
      L.glanz[index] = nah(L.glanz[index] ?? 0, hell.includes(index) ? 1 : 0, 7)
      const glanz = L.glanz[index]
      if (!lage || glanz < 0.01) return
      const ring: Lage = {
        x: lage.x - RING_ABSTAND,
        y: lage.y - RING_ABSTAND,
        b: lage.b + 2 * RING_ABSTAND,
        h: lage.h + 2 * RING_ABSTAND,
      }
      ctx.save()
      ctx.shadowColor = weiss(0.9)
      ctx.shadowBlur = 20 * glanz
      rund(ctx, ring, RING_RADIUS)
      ctx.strokeStyle = weiss(0.55 * glanz)
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.restore()
      if (stand) return
      const kopf = zeit * RING_TEMPO + index * 0.23 * umfangVon(ring, RING_RADIUS)
      for (let s = 0; s < SCHWEIF; s++) {
        const [px, py] = aufRand(ring, RING_RADIUS, kopf - s * SCHWEIF_ABSTAND)
        const anteil = 1 - s / SCHWEIF
        ctx.beginPath()
        ctx.arc(px, py, 0.6 + 2.2 * anteil, 0, TAU)
        ctx.fillStyle = weiss(0.9 * anteil * glanz)
        ctx.fill()
      }
    })
  })

  const springe = (karte: FragenKarte) => {
    if (karte.faktor)
      window.dispatchEvent(
        new CustomEvent(SPRUNG_LABOR, { detail: { faktor: karte.faktor, zurueck: `#${T.anker}` } }),
      )
  }

  return (
    <div className="b7-fragen">
      <div className="b7-fragen-buehne">
        <canvas ref={canvas} className="b7-fragen-canvas" aria-hidden="true" />
        <p className="b7-fragen-kopf">{T.kopf}</p>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-redundant-roles -- Esc löst die Karten (Tastatur-Hilfe für die bedienbaren Teile darin); role="list" wegen list-style: none (Safari/VoiceOver) */}
        <ol
          id={T.anker}
          className={klassen('b7-fragen-raster', hell.length > 0 && 'is-licht')}
          role="list"
          aria-label={T.listeK}
          onKeyDown={(event: TastenEreignis) => {
            if (event.key !== 'Escape') return
            setTipp(-1)
            setFokus(-1)
            setMaus(-1)
          }}
        >
          {T.karten.map((karte, index) => {
            const an = hell.includes(index)
            const eigeneStufe = karte.stufe !== STUFE_SCHILD
            return (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- Zeigen/Antippen ist die Abkürzung; mit der Tastatur leuchtet die Karte über den Fokus ihrer Links (onFocus), Esc löst sie
              <li
                key={karte.frage}
                ref={(element) => {
                  felder.current[index] = element
                }}
                className={klassen(
                  'b7-fragen-karte',
                  karte.ja ? 'is-ja' : 'is-nein',
                  an && 'is-hell',
                  nutzer === index && 'is-zeigt',
                  gezogen[index] && 'is-zieht',
                )}
                data-b6-explain={`karte-${index + 1}`}
                onPointerEnter={(event: ZeigerEreignis) => {
                  if (event.pointerType !== 'mouse') return
                  window.clearTimeout(weg.current)
                  setMaus(index)
                }}
                onPointerLeave={(event: ZeigerEreignis) => {
                  if (event.pointerType !== 'mouse') return
                  window.clearTimeout(weg.current)
                  weg.current = window.setTimeout(() => setMaus(-1), 140)
                }}
                onClick={(event: KlickEreignis) => {
                  // Ein Link in der Karte (Quelle, „Mehr dazu") hält die Karte fest; sonst wechselt der Tipp.
                  if ((event.target as Element).closest?.('a')) setTipp(index)
                  else setTipp((jetzt) => (jetzt === index ? -1 : index))
                }}
                onFocus={(event: FokusEreignis) => {
                  if ((event.target as Element).matches?.(':focus-visible')) setFokus(index)
                }}
                onBlur={() => setFokus((jetzt) => (jetzt === index ? -1 : jetzt))}
              >
                <h4 className="b7-fragen-frage">{karte.frage}</h4>
                <p className="b7-fragen-antwort">
                  <Zeichen ja={karte.ja} />
                  <strong className="b7-fragen-urteil">{karte.urteil}</strong>{' '}
                  <Text>{karte.begruendung}</Text>
                </p>
                {eigeneStufe ? (
                  <p className="b7-fragen-stufe">
                    <StufeMarke stufe={karte.stufe} />
                  </p>
                ) : null}
                {/* Zweite Ebene: unsichtbar, aber vorlesbar und per Tab erreichbar; klappt auf bei Zeigen, Tipp oder Fokus (CSS). */}
                <div className="b7-fragen-mehrfeld">
                  {eigeneStufe ? null : (
                    <span className="b7-fragen-stufe">
                      <StufeMarke stufe={karte.stufe} />
                    </span>
                  )}
                  <p className="b7-fragen-fach">
                    <Text>{karte.fach}</Text>
                  </p>
                  <a className="b7-fragen-mehr" href={karte.href} onClick={() => springe(karte)}>
                    <b>{T.mehrK}</b> <span>{karte.mehr}</span>
                    <i aria-hidden="true">→</i>
                  </a>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

export const Fragen = ({ ui }: { ui: FrameUi }) => {
  /** Schritt, den die Vorführung gerade zeigt (−1: keine Vorführung – vor dem Start, am Ende, selbst bedient). */
  const [lauf, setLauf] = useState(-1)
  const scenes: Scene[] = T.schritte.map((schritt, index) => ({
    label: schritt.label,
    text: schritt.text,
    run: () => setLauf(index),
  }))
  const aktuell = lauf >= 0 ? T.schritte[lauf] : undefined

  return (
    <Frame
      name="fragen"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={aktuell ? <Text>{aktuell.text}</Text> : T.sayRuhe}
      sayKey={lauf}
      learn={T.learn}
      cap={T.cap}
      level={STUFE_SCHILD}
      animated
    >
      <Karten melde={setLauf} />
    </Frame>
  )
}
