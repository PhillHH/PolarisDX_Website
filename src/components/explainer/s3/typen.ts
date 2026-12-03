/**
 * Runde 6, Fassung 3 („Lernerlebnis", nach Drehbuch Fassung 2): gemeinsame Datentypen der Seite.
 * Alle Texte stehen als GANZE Sätze in den Textdateien (`content/articles/was-ist-epigenetik/<sprache>.json`); Marken im Text:
 *   [[w:id|Wort]] → unterstrichenes Wort mit Karte (Teil `woerter`)   [[q:id1,id2]] → Quellen-Marken
 * Stufen: 'belegt' ●●● · 'hinweise' ●●○ · 'forschung' ●○○ (siehe belege.tsx).
 */
import type { ReactElement } from 'react'
import type { FrameUi, IconName } from '../frame'
import type { Stufe } from '../belege'
import type { Station } from '../faden'
import type { FuenfTexte } from '../fuenf'

export type { Stufe, Station, FuenfTexte, IconName }

/** Ein Kapitel der Seite (H2 als Frage). */
export type KapitelTexte = {
  /** Anker (Sprungziel aus dem Inhaltsverzeichnis), z. B. "wo-im-koerper". */
  id: string
  /** Die Frage als H2. */
  frage: string
  /** Kurzwort fürs Inhaltsverzeichnis am Handy, z. B. "Wo im Körper?". */
  kurz: string
  /** Faden-Marke: welche Stationen des roten Fadens hier vorkommen (leer = keine Marke). */
  faden: Station[]
  /** Sichtbare Antwort, 2–3 Sätze (Marken erlaubt). */
  antwort: string
  /** Weitere sichtbare Absätze nach den Exponaten (z. B. „Nicht nur diese drei"). */
  nachher?: string[]
  /** Kasten „Auf einen Blick" (fünf Ebenen). */
  fuenf?: FuenfTexte
  /** Abweichende Beschriftung der dritten Ebene (Kapitel 8: „Was frage ich vor einem Test?"). */
  fuenfLabel3?: string
  /** Überleitung zum nächsten Kapitel (eine echte Frage). */
  ueberleitung?: string
}

/** Texte der ganzen Seite (seite3.de.json). */
export type SeiteTexte = {
  meta: { title: string; description: string }
  crumbs: string[]
  h1: string
  leitgedanke: string
  kurzK: string
  kurz: string
  /** Vertrauenszeile, drei Zeilen; Platzhalter {{lesen}} und {{gesamt}} (Minuten) werden beim Bau gefüllt. */
  vertrauen: string[]
  inhaltK: string
  inhaltLead: string
  lesenK: string
  lesen: Array<{ k: string; zeilen: string[] }>
  /** SC-036: Beschriftungen der Eckdaten unter der Bühne (Werte kommen aus den Daten). */
  hero: { kapitel: string; woerter: string; studien: string; minuten: string }
  /** Kapitel 1 bis 8 (Index 0 = Kapitel 1). Kapitel 9 ist `schluss`. */
  kapitel: KapitelTexte[]
  /** „Die Reise ins Innere" (Kapitel 1). */
  reise: {
    k: string
    lead: string
    steps: Array<{ word: string; text: string }>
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
    merksatz: string
    schild: string
  }
  schluss: {
    id: string
    frage: string
    kurz: string
    dreiK: string
    drei: string[]
    leitK: string
    schrittK: string
    schrittLead: string
    schritte: Array<{ titel: string; text: string; start: string }>
    wegeK: string
    wege: Array<{ k: string; text: string; link: string; href: string }>
    woerterK: string
    woerterLead: string
    quellenK: string
    quellenLead: string
    hinweiseK: string
    hinweise: string[]
  }
  ui: {
    kapitelK: string
    toToc: string
    fuenfK: string
    labK: string
    motionOff: string
    motionOn: string
    woerterFach: string
  }
}

// ------------------------------------------------------------------------------------------------
// Lebensstil-Labor (Kapitel 4). Teil 1 (labor.de.json: Rahmen + 4 Faktoren) und Teil 2
// (labor-teil2.de.json: 4 Faktoren) haben dasselbe Format; die Komponente legt sie zusammen.

export type LaborStation = {
  /** Ganzer Satz (≤ 18 Wörter), Marken erlaubt. */
  satz: string
  stufe: Stufe
  /** Zeile 2: Fachwort · Herkunft (Marken erlaubt). */
  zeile2: string
}
export type LaborZustand = {
  /** Name im Umschalter, z. B. „Regelmäßige Bewegung" / „Viel Sitzen". */
  name: string
  satz: string
  stufe: Stufe
  zeile2?: string
  /** Mini-Bild: ein Bildzeichen und bis zu zwei kleine Anzeigen mit Pfeil und Wort. */
  bild: IconName
  anzeigen: Array<{ k: string; wert: string; dir?: 'more' | 'less' }>
}
export type LaborErgebnis = { bild: IconName; karte: string; stufe: Stufe; zeile2: string }
export type LaborFaktor = {
  id: string
  knopf: string
  bildzeichen: IconName
  /** Kurzname am Handy (≤ 14 Zeichen). */
  kurz: string
  /** Vorschau-Satz beim Zeigen (≤ 12 Wörter). */
  vorschau: string
  alltag: string
  /** Zellart-Schild an Station 3 und 4, z. B. „im Muskel". */
  zellart: string
  /** Anzeige an Station 4. */
  anzeige: 'lauter' | 'leiser' | 'beides' | 'takt'
  /** Bildzeichen an Station 5. */
  funktionBild: IconName
  /** Genau sechs Stationen in der Reihenfolge des roten Fadens. */
  stationen: LaborStation[]
  /** Zeile 2 der Fragezeichen-Marke (gestrichelte Rückleitung) für diesen Faktor. */
  fragezeichen: string
  gegenstueck: { zustaende: [LaborZustand, LaborZustand]; standard: 0 | 1 }
  ergebnisse: LaborErgebnis[]
  /** Genau drei: Nutzen fürs Leben · Epigenetik beteiligt · Nutzen läuft über Epigenetik. */
  stufenZeilen: Array<{ stufe: Stufe; satz: string }>
  tun: string[]
  /** „Die Studien dazu" – Absätze mit Marken. */
  vertiefung: string[]
  /** Zusätzlicher sichtbarer Kasten (z. B. „Folat, Vitamin B12 und Cholin"). */
  extra?: { titel: string; absaetze: string[] }
  /** Kennungen der passenden Vertiefungs-Exponate im Regal (z. B. ["muskel", "botenstoffe"]). */
  regal?: string[]
}

// ------------------------------------------------------------------------------------------------
// Vertiefungs-Regal unter dem Lebensstil-Labor (Kapitel 4): geschlossene Karten, ein Exponat öffnet an Ort und Stelle.
export type RegalEintrag = {
  /** Kennung, auf die LaborFaktor.regal verweist: "muskel" | "botenstoffe" | "stressmodell". */
  id: string
  bild: IconName
  titel: string
  /** „gehört zu: …" (ganzer Text aus der Textdatei). */
  gehoert: string
  satz: string
  Exponat: (props: { ui: FrameUi }) => ReactElement
}
