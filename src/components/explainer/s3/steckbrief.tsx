/**
 * Runde 6, Fassung 3 – Kasten „Was frage ich vor einem Test?" und Steckbrief „So wird gemessen"
 * (Kapitel 8, direkt unter dem Exponat `Fragen`). Drehbuch: drehbuch2/06-08-veraenderbar-alter-tests.md,
 * Abschnitte „Kasten: Was frage ich vor einem Test?" und „Steckbrief: So wird gemessen".
 *
 * Ruhig und ohne Vorführung, im Stil der dunklen Bühne (Klasse b6). Keine Spalten nach Publikum, keine
 * bedienbaren Teile außer echten Links und zwei geschlossenen Vertiefungen (`details`, Klasse b6-deep).
 * Kasten: fünf kurze Fragen (je höchstens acht Wörter); warum jede zählt, steht in der Vertiefung darunter.
 * Steckbrief: Einleitungssatz, dann höchstens fünf Zeilen als Liste – Etikett, darunter der einfache Satz,
 * darunter klein die kurze Fachzeile (Marken erlaubt). Alle weiteren Fach- und Rechtsangaben stehen in der
 * Vertiefung am Ende (`deep`). Eine Lichtlinie verbindet die Bildzeichen von der Probe bis zum Ergebnis
 * (reine Zier, steht still).
 *
 * Die Angaben stimmen mit den Epigenetik-Seiten der Website überein (SC-035, Abgleich 2026-12-02); die zwei
 * Links führen dorthin (Router-Link, die Sprache der Adresse bleibt).
 * Anker: `kasten.anker` (Sprungziel aus Karte 6 von „Sechs Fragen") und `anker` der Zeile „Was das Ergebnis
 * ist" (Sprungziel aus Karte 1).
 */
import { Link } from 'react-router-dom'
import { Icon } from '../frame'
import { Text } from '../text'
import type { IconName } from './typen'
import { teil } from '../inhalt'

type SteckbriefZeile = {
  etikett: string
  bild: IconName
  /** Zeile 1: der einfache Satz. */
  z1: string
  /** Zeile 2: fachlich, klein, höchstens zehn Wörter (Marken erlaubt). */
  z2: string
  /** Sprungziel (id) dieser Zeile. */
  anker?: string
}
export type SteckbriefTexte = {
  kasten: {
    anker: string
    titel: string
    /** Name der Liste (für Vorleseprogramme). */
    listeK: string
    /** `frage` steht sichtbar; `warum` steht in der Vertiefung unter der Liste (gleiche Nummer). */
    fragen: Array<{ frage: string; warum: string }>
    /** Titel der Vertiefung mit den Gründen. */
    warumK: string
  }
  steckbrief: {
    kicker: string
    titel: string
    einleitung: string
    listeK: string
    zeilen: SteckbriefZeile[]
    fuss: string
    /** Name der Linkgruppe (für Vorleseprogramme). */
    linksK: string
    /** Pfade der Website ohne Sprache (z. B. `/epigenetics/studienlage`). */
    links: Array<{ text: string; href: string }>
    /** Vertiefung am Ende, nach Inhalt benannt; Absätze dürfen Marken enthalten. */
    deep: { title: string; body: string[] }
  }
}
const T = teil<SteckbriefTexte>('steckbrief')

/** Kein Vorführ-Rahmen: `ui` wird nicht gebraucht, gehört aber zur gemeinsamen Form der Exponate. */
export const Steckbrief = () => {
  const k = T.kasten
  const s = T.steckbrief
  return (
    <section className="b6 b7-steckbrief" data-explainer-widget="steckbrief">
      <div className="b7-steckbrief-kasten" id={k.anker}>
        <h3 className="b7-steckbrief-h">
          <span className="b7-steckbrief-h-bild" aria-hidden="true">
            <Icon name="frage" />
          </span>
          <span>{k.titel}</span>
        </h3>
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver nimmt Listen mit list-style: none die Listen-Semantik */}
        <ol className="b7-steckbrief-fragen" role="list" aria-label={k.listeK}>
          {k.fragen.map((eintrag, index) => (
            <li key={eintrag.frage}>
              <span className="b7-steckbrief-nr" aria-hidden="true">
                {index + 1}
              </span>
              <div className="b7-steckbrief-frage">
                <p className="b7-steckbrief-z1">
                  <Text>{eintrag.frage}</Text>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <details className="b6-deep b7-steckbrief-deep">
          <summary>{k.warumK}</summary>
          <ol className="b7-steckbrief-warum">
            {k.fragen.map((eintrag) => (
              <li key={eintrag.warum}>
                <Text>{eintrag.warum}</Text>
              </li>
            ))}
          </ol>
        </details>
      </div>

      <div className="b7-steckbrief-brief">
        <p className="b7-steckbrief-kicker">{s.kicker}</p>
        <h3 className="b7-steckbrief-h">{s.titel}</h3>
        <p className="b7-steckbrief-lead">{s.einleitung}</p>
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver nimmt Listen mit list-style: none die Listen-Semantik */}
        <ol className="b7-steckbrief-liste" role="list" aria-label={s.listeK}>
          {s.zeilen.map((zeile) => (
            <li key={zeile.etikett} id={zeile.anker || undefined}>
              <span className="b7-steckbrief-bild" aria-hidden="true">
                <Icon name={zeile.bild} />
              </span>
              <div className="b7-steckbrief-inhalt">
                <h4 className="b7-steckbrief-etikett">
                  <span>{zeile.etikett}</span>
                </h4>
                <p className="b7-steckbrief-z1">
                  <Text>{zeile.z1}</Text>
                </p>
                <p className="b7-steckbrief-z2">
                  <Text>{zeile.z2}</Text>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="b7-steckbrief-fuss">
          <p className="b7-steckbrief-fuss-satz">
            <Text>{s.fuss}</Text>
          </p>
          {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- Safari/VoiceOver nimmt Listen mit list-style: none die Listen-Semantik */}
          <ul className="b7-steckbrief-links" role="list" aria-label={s.linksK}>
            {s.links.map((link) => (
              <li key={link.text}>
                <Link className="b7-steckbrief-link" to={link.href}>
                  <span>{link.text}</span>
                  <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <details className="b6-deep b7-steckbrief-deep">
          <summary>{s.deep.title}</summary>
          {s.deep.body.map((absatz) => (
            <p key={absatz}>
              <Text>{absatz}</Text>
            </p>
          ))}
        </details>
      </div>
    </section>
  )
}
