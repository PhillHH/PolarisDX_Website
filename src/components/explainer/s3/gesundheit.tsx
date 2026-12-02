/**
 * Runde 6, Fassung 3 — Kapitel 5 „Was bedeutet das für meine Gesundheit?“, Exponat „Zehn Bereiche Ihrer
 * Gesundheit“ nach drehbuch2/05-gesundheit.md, gekürzt nach dem Auftrag vom 01.12. (Wortbudget, Übersicht).
 *
 * Zehn kleine Karten (Bildzeichen, Kurzname, ein kurzer Satz, Stufe als Punkte) in einem kompakten Raster:
 * am Handy zwei Spalten, ab 800 px Exponat-Breite fünf. Immer ist genau EIN Bereich gewählt:
 * - sein „Warum“ (was im Körper passiert) steht im Satzfeld des Rahmens direkt unter dem Raster,
 * - Was hilft (Faktor-Marken, Sprung ins Lebensstil-Labor) · Was belegt ist · Rolle der Epigenetik stehen im
 *   Info-Feld unter dem Merksatz (Rahmen-Prop `below`),
 * - die Einzelbefunde mit allen Quellen stehen in „Die Studien dazu“ (Rahmen-Prop `deep`, zu).
 * Es gibt keine Gesamtliste aller zehn Bereiche: Für Vorleseprogramme ist jede Karte ein Knopf (aria-pressed),
 * Satzfeld und Info-Feld sind aria-live.
 *
 * Breit (Maus): Zeigen (0,15 s Ruhe auf einer Karte) wählt zur Probe; ein Klick hält fest. Verlässt der Zeiger
 * das Exponat, bleibt alles 1,5 s stehen und kehrt dann zum festgehaltenen Bereich zurück (sonst bleibt der
 * zuletzt gezeigte). Die Vorführung zeigt drei Bereiche. Schmal: keine Vorführung, ein Tipp wählt.
 * Tastatur: ein Tab-Halt im Raster, Pfeiltasten wandern (zuerst die drei Karten der Vorführung, dann die
 * übrigen), Fokus = Wählen, Esc löst das Festhalten.
 * Fein unterstrichene Wörter setzt `markiere` beim Zeichnen ein (Liste `woerter`, je Bereich das erste
 * Vorkommen), damit die Sätze der Textdatei wörtlich bleiben.
 * Keine Farbe wertet: Karten neutral, kein Blau, kein Orange; die Punkte der Stufen sind gefüllt oder leer.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type React from 'react'
import { jeInhalt, teil } from '../inhalt'
import { Frame, Icon, type FrameUi, type Scene, type Term } from '../frame'
import { isMotionOn, useAktuell, useFrame } from '../werkzeug'
import { StufeMarke } from '../belege'
import { useBeleg } from '../quellen'
import { Text } from '../text'
import type { IconName, Stufe } from './typen'

/** Eine Aussage mit Stufe (Marken im Satz erlaubt). */
type Aussage = { stufe: Stufe; satz: string }
type Bereich = {
  id: string
  /** Kurzname auf der Karte (am Handy eine Zeile). */
  kurz: string
  /** Voller Name: Überschrift im Info-Feld. */
  name: string
  /** Kleiner Zusatz zum Namen (Gesundheitsspanne: „Healthspan“). */
  unter?: string
  bild: IconName
  /** Kartensatz: höchstens acht Wörter, ohne Marken (in einem Knopf sind keine Links erlaubt). */
  satz: string
  /** Stufe des Kartensatzes (Punkte auf der Karte). */
  stufe: Stufe
  /** Warum die Steuerung der Gene hier zählt: ein Satz im Satzfeld unter dem Raster. */
  warum: string
  /** Kennungen aus `faktoren`. */
  faktoren: string[]
  /** Kleine Alltagsszene unter den Faktor-Marken. */
  alltag: string
  /** Was belegt ist: ein Satz mit höchstens zwei Quellen-Marken. */
  belegt: Aussage
  /** Rolle der Epigenetik in einer Zeile, ohne Marken (die Quellen stehen in `studien`). */
  rolle: Aussage
  /** Absätze der Vertiefung „Die Studien dazu“ für diesen Bereich (mit Marken). */
  studien: string[]
}
export type GesundheitTexte = {
  title: string
  shows: string
  /** Satz „Im Bild“ für Vorleseprogramme. */
  imBild: string
  /** Zwischenzeilen im Info-Feld. */
  abschnitte: { hilft: string; belegt: string; rolle: string }
  faktoren: Record<string, { name: string; bild: IconName }>
  /** Erklärung beim Zeigen auf eine Faktor-Marke. */
  faktorSatz: string
  /** Sprungziel Lebensstil-Labor (Kapitel 4). */
  laborHref: string
  /** Anker dieses Exponats (Rücksprung aus dem Labor). */
  anker: string
  /** Für Kapitel 4: Text des Rücksprungs im Labor. */
  ruecksprung: string
  /** Die drei Bereiche der Vorführung (nur breit). */
  schritte: Array<{ label: string; bereich: string }>
  learn: string
  /** Schild im Fuß: eine Stufe, ein kurzer Satz, höchstens zwei Quellen. */
  schild: { stufe: Stufe; satz: string; quellen: string[] }
  /** Allgemeine Absätze der Vertiefung (stehen nach den Absätzen des gewählten Bereichs). */
  vertiefung: { titel: string; absaetze: string[] }
  /** Fein unterstrichene Wörter: Kennung in der Wörterliste und die Formen, wie sie in den Sätzen stehen. */
  woerter: Array<{ id: string; formen: string[] }>
  bereiche: Bereich[]
}

const T = teil<GesundheitTexte>('gesundheit')

/** Ab dieser Breite des Exponats: fünf Spalten, Vorschau beim Zeigen, Vorführung. */
const BREIT = 800
/** Standzeiten der drei Schritte (Drehbuch: rund 28 Sekunden). */
const HALTEN = [9000, 9000, 10000]
/** Zeigen zählt erst nach dieser Ruhe auf einer Karte (ms); Wegzeigen aus dem Exponat wirkt nach dieser Zeit. */
const VERWEILEN = 150
const NACHLAUF = 1500
/**
 * Ereignis beim Sprung über eine Faktor-Marke (nur Klick, Tipp oder Eingabetaste, nie beim Zeigen):
 * `detail.faktor` = Kennung des Faktors (bewegung, ernaehrung, schlaf, stress, rauchen, alkohol, umwelt,
 * beziehungen), `detail.zurueck` = Anker für „Zurück zu den zehn Bereichen.“. Das Labor wählt den Faktor vor.
 */
export const SPRUNG_LABOR = 's7-labor-faktor'

/** Abgeleitet aus den Texten, einmal je Sprache: Schritte der Vorführung, Ruhebild, Tastenfolge, Wörter. */
const abgeleitet = jeInhalt(() => {
  const schrittIds = T.schritte.map((schritt) => schritt.bereich)
  return {
    /** Ruhebild: der letzte Schritt der Vorführung (Gesundheitsspanne). */
    ruhe: schrittIds[schrittIds.length - 1] ?? T.bereiche[0].id,
    /** Reihenfolge der Pfeiltasten: zuerst die drei Karten der Vorführung, dann die übrigen von links oben nach rechts unten. */
    tasten: [
      ...schrittIds,
      ...T.bereiche.map((bereich) => bereich.id).filter((id) => !schrittIds.includes(id)),
    ],
    terms: Object.entries(T.faktoren).map(
      ([id, faktor]): Term => ({ id: `faktor-${id}`, word: faktor.name, text: T.faktorSatz }),
    ),
  }
})

const BUCHSTABE = /\p{L}/u
const istBuchstabe = (zeichen: string | undefined) =>
  zeichen !== undefined && BUCHSTABE.test(zeichen)
/** Liegt die Stelle innerhalb einer Marke [[…]]? */
const inMarke = (text: string, stelle: number) =>
  text.lastIndexOf('[[', stelle) > text.lastIndexOf(']]', stelle)
/**
 * Setzt Wort-Marken für die fein unterstrichenen Wörter ein (je Bereich nur beim ersten Vorkommen; `schon`
 * merkt sich die gesetzten). Ganze Wörter: davor kein Buchstabe und kein Bindestrich („Diabetes-Risiko“
 * bleibt frei), danach kein Buchstabe. Die Sätze selbst bleiben unverändert.
 */
const markiere = (text: string, schon: Set<string>): string => {
  let aus = text
  for (const wort of T.woerter) {
    if (schon.has(wort.id)) continue
    for (const form of wort.formen) {
      let stelle = aus.indexOf(form)
      while (stelle >= 0) {
        const vor = aus[stelle - 1]
        const nach = aus[stelle + form.length]
        if (!istBuchstabe(vor) && vor !== '-' && !istBuchstabe(nach) && !inMarke(aus, stelle)) break
        stelle = aus.indexOf(form, stelle + 1)
      }
      if (stelle >= 0) {
        aus = `${aus.slice(0, stelle)}[[w:${wort.id}|${form}]]${aus.slice(stelle + form.length)}`
        schon.add(wort.id)
        break
      }
    }
  }
  return aus
}
/** Texte eines Bereichs mit Wort-Marken, in Lesereihenfolge (Satzfeld, Info-Feld, Vertiefung). */
type Gesetzt = { warum: string; belegt: string; rolle: string; studien: string[] }
const setze = (b: Bereich): Gesetzt => {
  const schon = new Set<string>()
  const m = (text: string) => markiere(text, schon)
  const warum = m(b.warum)
  const belegt = m(b.belegt.satz)
  const rolle = m(b.rolle.satz)
  const studien = [...b.studien, ...T.vertiefung.absaetze].map(m)
  return { warum, belegt, rolle, studien }
}

const springe = (faktor: string) => {
  window.dispatchEvent(
    new CustomEvent(SPRUNG_LABOR, { detail: { faktor, zurueck: `#${T.anker}` } }),
  )
}

/** Faktor-Marke: Sprung ins Lebensstil-Labor. Zeigen oder Fokus erklärt sie im Satzfeld. */
const FaktorMarke = ({ id }: { id: string }) => {
  const { explain } = useFrame()
  const faktor = T.faktoren[id]
  if (!faktor) return null
  const zeigen = explain(`faktor-${id}`)
  return (
    <a
      {...zeigen}
      className="b7-gesundheit-faktor"
      href={T.laborHref}
      data-faktor={id}
      onClick={(event) => {
        zeigen.onClick(event)
        springe(id)
      }}
    >
      <Icon name={faktor.bild} />
      <span>{faktor.name}</span>
      <i aria-hidden="true">↑</i>
    </a>
  )
}

/** Drei Punkte einer Stufe ohne Wort (auf der Karte; das Wort steht für Vorleseprogramme daneben). */
const Punkte = ({ stufe }: { stufe: Stufe }) => {
  const voll = stufe === 'belegt' ? 3 : stufe === 'hinweise' ? 2 : 1
  return (
    <span className="s6-stufe-p" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= voll ? 'is-on' : undefined} />
      ))}
    </span>
  )
}

/** Info-Feld unter dem Merksatz: nur der gewählte Bereich (Was hilft · Was belegt ist · Rolle der Epigenetik). */
const Info = ({ b, texte, id }: { b: Bereich; texte: Gesetzt; id: string }) => (
  <section id={id} className="b7-gesundheit-info" aria-live="polite" aria-labelledby={`${id}-kopf`}>
    <div key={b.id} className="b7-gesundheit-inhalt">
      <div className="b7-gesundheit-infokopf">
        <span className="b7-gesundheit-bild">
          <Icon name={b.bild} />
        </span>
        <h4 id={`${id}-kopf`}>
          {b.name}
          {b.unter ? (
            <>
              {' '}
              <span className="b7-gesundheit-unter" lang="en">
                {b.unter}
              </span>
            </>
          ) : null}
        </h4>
      </div>
      <dl className="b7-gesundheit-zeilen">
        <div>
          <dt>{T.abschnitte.hilft}</dt>
          <dd>
            <ul className="b7-gesundheit-faktoren">
              {b.faktoren.map((faktor) => (
                <li key={faktor}>
                  <FaktorMarke id={faktor} />
                </li>
              ))}
            </ul>
            <p className="b7-gesundheit-alltag">{b.alltag}</p>
          </dd>
        </div>
        <div>
          <dt>{T.abschnitte.belegt}</dt>
          <dd>
            <StufeMarke stufe={b.belegt.stufe} /> <Text>{texte.belegt}</Text>
          </dd>
        </div>
        <div>
          <dt>{T.abschnitte.rolle}</dt>
          <dd>
            <StufeMarke stufe={b.rolle.stufe} /> <Text>{texte.rolle}</Text>
          </dd>
        </div>
      </dl>
    </div>
  </section>
)

type Auftritt = 'fertig' | 'wartet' | 'laeuft'

export const Gesundheit = ({ ui }: { ui: FrameUi }) => {
  const infoId = useId()
  const stufen = useBeleg().ui.stufen
  /** Gewählter Bereich (Klick, Tipp, Fokus, Vorführung oder zuletzt gezeigte Vorschau). */
  const [wahl, setWahl] = useState(() => abgeleitet().ruhe)
  /** Vorschau beim Zeigen (nur breit, nur Maus). */
  const [vorschau, setVorschau] = useState<string | null>(null)
  /** Hat jemand mit Klick festgehalten? Dann kehrt die Vorschau nach dem Wegzeigen dorthin zurück. */
  const [fest, setFest] = useState(false)
  const [breit, setBreit] = useState(false)
  /** Erstes Erscheinen: Die Karten bauen sich einmal nacheinander auf. */
  const [auftritt, setAuftritt] = useState<Auftritt>('fertig')
  const wurzel = useRef<HTMLDivElement>(null)
  const raster = useRef<HTMLDivElement>(null)
  const karten = useRef<Record<string, HTMLButtonElement | null>>({})
  const verweil = useRef<{ id: string; timer: number }>({ id: '', timer: 0 })
  const verlassen = useRef(0)
  const stand = useAktuell({ vorschau, fest })
  const gezeigt = vorschau ?? wahl

  useLayoutEffect(() => {
    const el = wurzel.current
    if (!el) return undefined
    let erstes = true
    // Läuft beim Aufbau (der Beobachter meldet sich gleich nach `observe`, noch vor dem ersten Bild) und bei jeder Größenänderung.
    const messe = () => {
      const weit = el.clientWidth >= BREIT
      setBreit(weit)
      if (!weit) setVorschau(null)
      if (!erstes) return
      erstes = false
      const ruhig = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !isMotionOn()
      const lage = raster.current?.getBoundingClientRect()
      if (
        !ruhig &&
        lage &&
        lage.top > window.innerHeight &&
        typeof IntersectionObserver !== 'undefined'
      )
        setAuftritt('wartet')
    }
    // Das Exponat ist der ganze Rahmen (Raster, Satzfeld, Info-Feld): Nur wer ihn verlässt, „zeigt weg“.
    const feld = el.closest('[data-explainer-widget]') ?? el
    const rein = (event: Event) => {
      if ((event as PointerEvent).pointerType === 'mouse') window.clearTimeout(verlassen.current)
    }
    const raus = (event: Event) => {
      if ((event as PointerEvent).pointerType !== 'mouse') return
      window.clearTimeout(verlassen.current)
      verlassen.current = window.setTimeout(() => {
        const { vorschau: zuletzt, fest: gehalten } = stand.current
        if (zuletzt && !gehalten) setWahl(zuletzt)
        setVorschau(null)
      }, NACHLAUF)
    }
    feld.addEventListener('pointerenter', rein)
    feld.addEventListener('pointerleave', raus)
    const beobachter = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(messe)
    beobachter?.observe(el)
    const ersatz = beobachter ? 0 : requestAnimationFrame(messe)
    return () => {
      feld.removeEventListener('pointerenter', rein)
      feld.removeEventListener('pointerleave', raus)
      beobachter?.disconnect()
      cancelAnimationFrame(ersatz)
      window.clearTimeout(verlassen.current)
      window.clearTimeout(verweil.current.timer)
    }
  }, [stand])

  // Erstes Erscheinen: erst wenn das Raster in den Blick kommt (einmal pro Seitenbesuch).
  useEffect(() => {
    if (auftritt !== 'wartet') return undefined
    const el = raster.current
    // `wartet` gibt es nur mit IntersectionObserver (siehe oben).
    if (!el) return undefined
    const blick = new IntersectionObserver(
      (eintraege) => {
        if (!eintraege.some((eintrag) => eintrag.isIntersecting)) return
        blick.disconnect()
        setAuftritt(isMotionOn() ? 'laeuft' : 'fertig')
      },
      { rootMargin: '0px 0px -40px 0px' },
    )
    blick.observe(el)
    return () => blick.disconnect()
  }, [auftritt])

  /** Stellt einen Bereich vollständig her (Vorführung). */
  const zeige = (id: string) => {
    setWahl(id)
    setVorschau(null)
    setFest(false)
  }
  const scenes: Scene[] | undefined = breit
    ? T.schritte.map((schritt, index) => ({
        label: schritt.label,
        run: () => zeige(schritt.bereich),
        hold: HALTEN[index],
      }))
    : undefined

  const tippe = (id: string) => {
    window.clearTimeout(verweil.current.timer)
    verweil.current = { id, timer: 0 }
    setWahl(id)
    setVorschau(null)
    setFest(true)
  }
  const fokus = (id: string, event: React.FocusEvent<HTMLButtonElement>) => {
    // Nur Tastatur-Fokus zählt als Wählen (ein Klick oder Tipp setzt den Fokus auch, wählt aber selbst).
    if (!(event.target as Element).matches?.(':focus-visible')) return
    setWahl(id)
    setVorschau(null)
  }
  const taste = (id: string, event: React.KeyboardEvent<HTMLButtonElement>) => {
    const stelle = abgeleitet().tasten.indexOf(id)
    let ziel = -1
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      ziel = (stelle + 1) % abgeleitet().tasten.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      ziel = (stelle - 1 + abgeleitet().tasten.length) % abgeleitet().tasten.length
    else if (event.key === 'Home') ziel = 0
    else if (event.key === 'End') ziel = abgeleitet().tasten.length - 1
    else if (event.key === 'Escape') {
      setFest(false)
      return
    }
    if (ziel < 0) return
    event.preventDefault()
    karten.current[abgeleitet().tasten[ziel]]?.focus()
  }
  const zeiger = (id: string) => ({
    onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType !== 'mouse' || !breit || verweil.current.id === id) return
      window.clearTimeout(verweil.current.timer)
      verweil.current = { id, timer: window.setTimeout(() => setVorschau(id), VERWEILEN) }
    },
    onPointerLeave: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType !== 'mouse' || verweil.current.id !== id) return
      window.clearTimeout(verweil.current.timer)
      verweil.current = { id: '', timer: 0 }
    },
  })

  const bereich = T.bereiche.find((item) => item.id === gezeigt) ?? T.bereiche[0]
  const texte = setze(bereich)
  const rasterKlasse = [
    'b7-gesundheit-raster',
    auftritt === 'wartet' ? 'is-wartet' : '',
    auftritt === 'laeuft' ? 'is-auftritt' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Frame
      name="gesundheit"
      ui={ui}
      title={T.title}
      shows={T.shows}
      scenes={scenes}
      say={<Text>{texte.warum}</Text>}
      sayKey={gezeigt}
      learn={T.learn}
      terms={abgeleitet().terms}
      cap={T.schild.satz}
      level={T.schild.stufe}
      sources={T.schild.quellen}
      deep={{ title: T.vertiefung.titel, body: texte.studien }}
      below={<Info b={bereich} texte={texte} id={infoId} />}
    >
      <div ref={wurzel} id={T.anker} className="b7-gesundheit">
        <p className="b6-sr">{T.imBild}</p>
        <div
          ref={raster}
          className={rasterKlasse}
          role="group"
          aria-label={T.title}
          onAnimationEnd={(event) => {
            if (
              event.animationName === 'b7-gesundheit-auf' &&
              (event.target as HTMLElement).hasAttribute('data-letzte')
            )
              setAuftritt('fertig')
          }}
        >
          {T.bereiche.map((b, index) => {
            const offen = gezeigt === b.id
            return (
              <button
                key={b.id}
                ref={(el) => {
                  karten.current[b.id] = el
                }}
                type="button"
                className={offen ? 'b7-gesundheit-karte is-offen' : 'b7-gesundheit-karte'}
                style={{ '--i': index } as React.CSSProperties}
                data-letzte={index === T.bereiche.length - 1 ? '' : undefined}
                tabIndex={wahl === b.id ? 0 : -1}
                aria-pressed={offen}
                aria-controls={infoId}
                onClick={() => tippe(b.id)}
                onFocus={(event) => fokus(b.id, event)}
                onKeyDown={(event) => taste(b.id, event)}
                {...zeiger(b.id)}
              >
                <span className="b7-gesundheit-titel">
                  <span className="b7-gesundheit-bild">
                    <Icon name={b.bild} />
                  </span>
                  <span className="b7-gesundheit-name">{b.kurz}</span>
                </span>
                <span className="b7-gesundheit-satz">{b.satz}</span>
                <Punkte stufe={b.stufe} />
                <span className="b6-sr">{stufen[b.stufe]}</span>
              </button>
            )
          })}
        </div>
      </div>
    </Frame>
  )
}
