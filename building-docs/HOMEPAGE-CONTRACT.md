# Homepage Contract

## 1. Aktueller Stand: SC-025 (2026-11-12, nur Preview)

Die Startseite folgt der Owner-Vorgabe zur Navbit-inspirierten Werkstattvorlage. Owner wörtlich:
„ich will das SO WIE DIE SEITE; ABER AUCH mit der Animation, in unserer Brandsprache, das finde ich stark“
und danach „Bringe das mal mit unseren Header auf preview bitte“. Ausrollen nur auf die Preview.

- Route: Registry `home`, `/{locale}/`, HTTP 200 in `de en pl fr it es pt da nl cs`.
- Die vorhandene Kopfzeile mit Messe-Zeile, Hover-Menüs, Shops, Suche und Menü bleibt unverändert.
- Die vorhandene Fußzeile einschließlich SC-024 bleibt unverändert. `Layout` ergänzt nur auf der Startseite
  unmittelbar danach die dekorative, angeschnittene Wortmarke `polarisdx`.
- Termin-Popup, Cookie-Banner, Consent und Tracking werden von SC-025 nicht verändert.
- Die dunklen Abschnitte sind Einzelflächen im Light Theme, kein Theme-Wechsel und keine `dark:`-Variante.
- Die ältere Komposition aus Hero-Karussell, EventBand, TeamEventSection, BusinessPillars, Why/Steps,
  Testimonials, Blog und FinalCta wird auf dieser Route vollständig ersetzt. Geteilte Bausteine anderer
  Routen bleiben bestehen.

**Nachtrag SC-037 (2026-12-07, nur Preview):** Seit SC-030 (2026-11-16/18) ist die Bühne die
Polaris-One-Bühne; SC-030 hat diesen Vertrag nicht nachgezogen. SC-037 holt das nach (§3) und regelt
Vorverkaufspreise, Klappbereich und Vorbestellung (§3.1–§3.3, §9–§12). Owner wörtlich am 07.12.2026:
„Das ist die neue Preisliste für Preorder auf Production. Es soll klar kommnuniziert werden, dass es ein
Preorder ist und die Auslieferung ab ca. Q2 27 kommen wird, also anfang Q2“, „Ja implementiere dies bitte
nun … Bitte lasse die Vorbestellung nicht per Email opener, sondern per Form auf einem PopUp erzeugen. Mit
Datenschutz und Verbindlichkeitsnachweis“ und „eins von drei. Kompakt mit aufklappen“. Details:
`SCOPE-CHANGELOG.md` SC-037.

## 2. Abschnittsfolge und visuelle Sprache

Die Reihenfolge ist verbindlich:

1. dunkle Bühne;
2. weißer Auftakt mit großer Wortmarke;
3. dunkler Produktteil;
4. weißer Sachteil;
5. dunkler Kontaktblock;
6. FAQ und Blog auf Weiß;
7. bestehende Fußzeile plus Wortmarke.

Typografie bleibt selbstgehostetes Inter. Royal (`accent`) und Cyan (`accent.line`) kommen aus dem Signet.
Die neuen semantischen Flächentoken sind `night` `#041a2e`, `night.raised` `#072640`,
`night.panel` `#0a2f4e`, `night.dim` `#9fb6cc` und `night.ghost` `#eef2f6`. Ihre Rollen und Kontraste
stehen im DESIGN-SYSTEM-CONTRACT. `night.dim` erreicht 8,42:1 auf `night`, 7,38:1 auf `night.raised`
und 6,56:1 auf `night.panel`; `night.ghost` erreicht mindestens 12,20:1. Cyan bleibt Dekor, nicht Text.

## 3. Bühne und LCP

Stand SC-030 (Polaris-One-Bühne, Owner 2026-11-16/18) mit den Änderungen aus SC-037. Die Lichtfilm-Bühne
aus SC-025 Nachtrag 1 läuft seit SC-030 auf der IglooPro-Seite, nicht mehr auf der Startseite.

- Genau eine H1 enthält den vollständigen Locale-Text `hero.title` (`sr-only`). Die sichtbaren Szenenwörter
  sind `aria-hidden`; der zugängliche Name ist in jeder Sprache vollständig.
- Im ausgelieferten HTML stehen das Standbild des Polaris One, die Kennzeile `polaris_one.eyebrow`
  („Neu · In Entwicklung“), der Name, das erste Szenenwort, das Preisfeld (§3.1), „Film mit Ton starten“
  und „Jetzt vorbestellen“.
- Nur das Standbild lädt mit Vorrang (`eager`, `fetchpriority="high"`); es ist der LCP-Kandidat.
  Produktbilder und Porträts unter dem Falz sind dimensioniert und `loading="lazy"`.
- Die stumme Szenenschleife lädt erst nach dem Laden der Seite, nie im Datensparmodus und nie bei
  `prefers-reduced-motion: reduce`; dort bleibt das Standbild stehen. Den ganzen Film holt erst der Klick auf
  „Film mit Ton starten“.
- Regie-Einblendungen (Zähler, Satz zum Schritt, Schritt-Leiste), Filmsteuerung, Schlusskarte und
  Übergangsleiste kommen als ein Nachlade-Teil (`PolarisOnePlayer`) nach dem ersten Rendern und stehen nicht
  im ausgelieferten HTML. Der Pflichthinweis „In Entwicklung · Film zeigt Prototyp“ (`polaris_one.dev_note`)
  bleibt in Regie und Filmsteuerung sichtbar (MASTER-SCOPE Nr. 13).
- Der einzige Link der Bühne im ausgelieferten HTML ist „Jetzt vorbestellen“ (`polaris_one.preorder`,
  `data-home-hero-cta`, kein `data-cta-intent`) mit dem Ziel `contact` ohne `GENERAL_SALES`-Attribution.
  Mit JavaScript öffnet er das Vorbestell-Popup (§3.3) und trägt `aria-haspopup="dialog"`; ohne JavaScript
  führt er zum Kontaktformular. **CTA-Ausnahme:** „Jetzt vorbestellen“ ist eine bewusste fachliche Ausnahme
  vom allgemeinen Anfrage-CTA „Angebot anfragen“ (`DEC-RL-013`, Gate 9, SC-037).
- `hero.description` steht im weißen Auftakt.

### 3.1 Preisfeld (SC-037)

- Drei Zeilen nach Entwurf 1 „Kompakt mit Aufklappen“: (1) Marke „Vorbestellung“ (`price.badge`) und
  „Auslieferung voraussichtlich ab Anfang Q2 2027“ (`price.delivery`); (2) groß „ab 790 €“ (`price.from`,
  `price.amount`), daneben „Listenpreis 1.490 € · zzgl. USt.“ (`price.list`, `price.vat`); (3) ein leerer
  Platzhalter fester Höhe (kein Layoutsprung), in den der Nachlade-Teil den Klappknopf „Alle
  Vorverkaufspreise“ (`price.toggle`) setzt.
- Beträge im ausgelieferten HTML sind feste Übersetzungen, kein `Intl` (Hydration). Erst die Nachlade-Teile
  formatieren Beträge je Sprache mit `formatCurrency` (`src/lib/localeFormat.ts`).
- Filmleiste `price.short`: „Vorbestellung · ab 790 € zzgl. USt. · Auslieferung voraussichtlich ab Anfang
  Q2 2027“. Schlusskarte: `end.eyebrow` „Vorbestellung · Auslieferung voraussichtlich ab Anfang Q2 2027“,
  `end.title` „Ab 790 €.“ und `end.note` „Listenpreis 1.490 € · zzgl. USt. · Vorverkaufspreise für
  Bestellungen bis 31.03.2027“. Übergangsleiste `bridge.note`: „Polaris One · Vorbestellung bis 31.03.2027“,
  bewusst kürzer als im Entwurf, damit sie am Handy in die reservierte Höhe passt.
- Entfallen: Early-Bird-Preis und Anzahlungszeile (`price.label`, `price.deposit`, `price.deposit_note`,
  `end.deposit_note`) und die Mailvorlage (`mail.subject`, `mail.body`).

### 3.2 Klappbereich „Vorverkaufspreise“ (SC-037)

- Direkt nach `</section>` von `#hero` steht ein leerer, verborgener Abschnitt
  `<section id="polaris-one-prices" hidden>` mit `aria-labelledby` — ohne `data-home-section` und ohne
  `sc025-s`, damit die Lichtlinie (§8) im verborgenen Zustand keinen Punkt setzt. `PolarisOneStage` gibt
  dafür ein Fragment zurück; `HomePage` bleibt unverändert.
- Der Klappknopf trägt `aria-expanded` und `aria-controls="polaris-one-prices"`. Der Inhalt
  (`PolarisOnePrices`, eigener Nachlade-Teil mit eigener CSS-Datei, erst beim Klick geladen; Texte
  `products:polaris_one_preorder.prices.*`): Kicker „Polaris One · Vorbestellung“, H2 „Vorverkaufspreise.“
  (erhält nach dem Öffnen den Fokus), ein Satz, die Tabelle „01 Vorverkaufspreise“ als echte `<table>` mit
  `<caption>` und `<th scope>` (Marke „Listenpreis“ grau, „Vorauszahlung“ blau, letzte Zeile hinterlegt,
  Endpreise fett rechts), Fußnote, Kasten „Auf einen Blick“ mit „Jetzt vorbestellen“ (Popup,
  `section: 'prices'`) und „Schließen“ (Fokus zurück zum Klappknopf).
- Die Höhenbewegung läuft nur ohne „Bewegung reduzieren“ und ohne `style` im ausgelieferten HTML.
- Die Tabelle steht nicht im ausgelieferten HTML; für Suchmaschinen sichtbar ist „ab 790 €“ im Preisfeld.
  Kein Angebots-Markup (`Offer`).

### 3.3 Vorbestellung im Popup (SC-037)

- „Jetzt vorbestellen“ in Bühne, Klappbereich, Filmleiste und Schlusskarte öffnet das Popup
  `PolarisOnePreorderDialog` (eigener Nachlade-Teil mit eigener CSS-Datei, Texte
  `products:polaris_one_preorder.dialog.*`). Es nutzt `src/components/ui/Dialog.tsx` per Portal an
  `document.body`, weil `#hero` `isolation: isolate` trägt und der Film im Vollbild laufen kann; vor dem
  Öffnen wird das Vollbild verlassen und der Film angehalten. Die Herkunft geht als `section` mit
  (`hero`, `prices`, `film`, `endcard`).
- Ein Formular auf einer Seite (Korrektur vor dem Absenden möglich): Anzahlungsstufe (sieben Stufen, keine
  Vorauswahl), Anzahl 1–20 mit Summen (Anzahl × Stufe, zzgl. USt.), Angaben (Praxis / Firma,
  Ansprechperson, E-Mail, Straße und Hausnummer, PLZ, Ort, Land; Telefon und Nachricht freiwillig; „Nur für
  Praxen, Kliniken und Unternehmen.“), zwei Pflicht-Häkchen ohne Vorauswahl (Datenschutzhinweise mit Link
  auf `privacy` + `#vorbestellung-polaris-one`; verbindliche Vorbestellung mit Anzahl und Stufe, Link auf
  `terms`), Hinweis zum Vertragsschluss, Knopf „Verbindlich vorbestellen“. Während des Sendens sind
  Schließen und Escape gesperrt.
- Abgabe an `POST /api/polaris-one-preorder` (Journey `polaris_one_preorder`; `LEAD-DATA-CONTRACT.md` §28,
  `BACKEND-API-CONTRACT.md` §5.1). Erfolg erst nach der Serverantwort: Vorbestellnummer `PO1-…`,
  Eingangszeit des Servers, Zusammenfassung und „Dies ist eine Eingangsbestätigung und noch keine Annahme.
  Der Vertrag kommt mit unserer Auftragsbestätigung zustande.“
- Keine Zahlung auf der Website (`DEC-RL-015`); kein Text behauptet „gekauft“, „bezahlt“ oder einen
  geschlossenen Vertrag. Die Startseite bleibt ohne JavaScript bedienbar: Preisfeld lesbar, „Jetzt
  vorbestellen“ führt zu `contact`.

## 4. Auftakt und Produktteil

Der weiße Auftakt nutzt `business_pillars.pillars.igloo.headline` und `hero.description` sowie eine dekorative
Wortmarke. Der Produktteil enthält:

- IglooPro als Registry-Link `igloo-pro`, mit `PILLAR_READER` und Cursor-Drehung nur bei Maus und ohne
  Reduced Motion; `sc025.products.tilt` erklärt die Interaktion;
- Diagnostik als Registry-Link `diagnostics`, mit dem Gerät am Praxistresen aus `HERO_SHOW[0]`;
- eine echte Tabelle mit `caption`, drei Spalten-`th` und Zeilen-`th scope="row"` für Präzision,
  Bereitstellung und die drei Fachbereiche;
- Epigenetik als eigenständige Säule und Registry-Link `epigenetics`.

Die Kennzahlen verwenden ausschließlich die vorhandenen Werte `hero.stat2.value` (`CV < 2 %`,
DEC-RL-008) und `hero.stat1.value` (`3–5 Werktage`). Fachbereichstitel und Biomarker kommen aus
`segments.dental|beauty|longevity`; es werden keine Parameter oder Zahlen ergänzt. `sc025.process.title`
und die übrigen kurzen neuen UI-Texte stehen als `sc025.*` vollständig in allen zehn `home.json`-Dateien.

## 5. Weißer Sachteil, Prozess und Termine

- `why.title`, `why.intro` und genau drei `why.signals` erklären den Informationszugang. Die früheren zwei
  Benefit-Karten entfallen.
- Der POC-Prozess ist eine Tabelle mit echten Spalten- und Zeilenüberschriften in der Reihenfolge
  `application`, `result`, `context`. `steps.safety_note` bleibt auf allen Viewports sichtbar.
- Termine kommen aus `splitEventsByDate(events, new Date()).upcoming`; Datumsformat und Berliner
  Kalendertag bleiben die kanonische Eventlogik. Jede Zeile zeigt lokalisierten Titel, Datum, Ort/Kurztext
  und den Registry-Link `contact`.
- Ohne kommenden Termin verschwinden Überschrift und gesamte Termin-Tabelle. Kein Ersatztermin wird erfunden.
- Vier belegte Praxisstimmen bleiben im SSR: Wessing (`HCL-006`), Pollock, Grimm und Stojanovic
  (`HCL-017`). Vor/Zurück-Knöpfe, nativer Scroll-Snap und der Zähler ermöglichen Weiterblättern; kein
  Autoplay, keine Bewertung und `martin_fischer` bleibt ausgeschlossen.

Mobil bleiben Prozess- und Termin-Tabelle innerhalb des Viewports. Die Terminzeilen wechseln auf ein
zweispaltiges Leseraster, Ortsdetails entfallen nur visuell. Praxisstimmen brechen ohne abgeschnittenen Text um.

## 6. Kontaktblock und Conversion

Der Block trägt `sc025.contact.eyebrow` und `sc025.contact.lead`. Die Karten für Zahnarztpraxis, Ästhetik &
Beauty und Longevity & Prävention führen zum heutigen Hero-Ziel `contact`; ihre Texte kommen aus `segments.*`.
Die Messebesucher-Karte erscheint nur mit `getNextHomeEvent()` und enthält reale Eventdaten sowie
`sc025.contact.live`. Ohne Event entfällt sie ohne Restfläche.

„Oder direkt:“ verlinkt `contact`, `shopUrl(locale)` und `panelsUrl(locale)`. Externe Shops öffnen mit
`target="_blank" rel="noopener noreferrer"`, erhalten `data-shop` und verwenden die bestehende Outbound-
Messung. Es gibt keinen ROI-Rechner und keinen neuen `GENERAL_SALES`-Einstieg in dieser Komposition.
Die Blog-Route bleibt die sekundäre Wissenskonversion (`data-home-secondary-conversion="knowledge"`).

## 7. FAQ und Blog

- Vier sichtbare FAQ-Einträge verwenden die bestehende `FAQSection` mit `aria-expanded`/`aria-controls`.
  Der erste Eintrag startet über `initialOpenIndex={0}` offen; alle sind per Tastatur bedienbar.
- `HomePage` übergibt dasselbe `faq.items`-Array an `createFAQSchema` und serialisiert es mit
  `serializeStructuredData`. Sichtbare Fragen/Antworten und FAQPage-Schema bleiben dadurch identisch.
- Drei Blogteaser kommen aus `blogPosts`/`articles.ts`, ihre Titel und Auszüge aus dem Namespace `articles`
  und ihre Ziele aus der Route Registry. „Alle Fachartikel“ führt zu `articles`.

## 8. Luminous Trace

`src/components/home/LuminousTrace.tsx` ist ein eigener, nach dem ersten Rendern durch `HomePage`
nachgeladener Chunk. Er verwendet ausschließlich Browser-APIs, keine Bibliothek:

- SVG-Pfad und Punkt mit Verlauf `accent.on-dark` → `accent.line` → `accent` → `accent.line`;
- Berechnung aus realen Abschnittspositionen einschließlich Footer und Wortmarke;
- Scrollzeichnen mit rAF-Drosselung und binärer Suche entlang der Pfadlänge;
- Neuberechnung bei Resize, `ResizeObserver`, `load` und `document.fonts.ready`;
- `prefers-reduced-motion: reduce` = vollständige Linie, kein Punkt und keine Scrollanimation;
- `aria-hidden`, `focusable="false"`, `pointer-events: none`, keine Klickabdeckung;
- Listener, Observer und Frames werden beim Unmount entfernt.

Der Trace wird clientseitig per Portal unter `#root` eingesetzt und erzeugt kein SSR-Markup. Die Startseite
bleibt ohne JavaScript vollständig lesbar und bedienbar; nur die dekorative Linie fehlt dann.

## 9. Route-spezifisches CSS und Budgetgrenze

`src/components/home/home.css` ist kein Bestandteil des globalen App-CSS. Vite emittiert die Datei über einen
referenzierten `?url`-Assetpfad. `server.ts` findet diesen Hash und fügt den Inhalt ausschließlich bei der
Startseite in das bereits vorhandene Inline-Stylesheet ein. Dadurch bleiben:

- fremde Seiten bytegleich ohne SC-025-CSS;
- genau ein `style[data-inline-stylesheet]` und null `link[rel="stylesheet"]` im Produktions-HTML;
- CSP-Hash und `style-src` korrekt auf das kombinierte CSS abgestimmt;
- kein Hydration-Umbau durch React-Stylesheet-Float und keine zusätzliche CSS-Rundreise.

Kein Performance-Budget wird durch SC-025 erhöht. Wenn Startseiten- oder Fremdseiten-Budgets nicht halten,
muss zuerst HTML/CSS/JS reduziert werden; danach ist mit einer exakten Budgettabelle anzuhalten.

**SC-037:** In Startskript und `home.css` kommen nur das Preisfeld und der leere Platzhalter des
Klappknopfs. Klappknopf, Klappbereich und Popup laden über den Nachlade-Teil der Bühne und eigene
Nachlade-Teile mit eigener CSS-Datei erst beim Klick (Vorladen höchstens bei `pointerenter`/`focus`); kein
`lazy()` direkt im Startskript, keine neuen Tailwind-Klassen. Nachgeladenes CSS beginnt nicht mit `home-`,
weil `server.ts` das Startseiten-Blatt per `^home-…\.css` sucht. Kein Budget wird erhöht.

## 10. Deep-Link-Matrix

| Fläche                       | Ziel/Quelle                                               |
| ---------------------------- | --------------------------------------------------------- |
| „Jetzt vorbestellen“ (Bühne) | ohne JS Registry `contact`, mit JS Popup (§3.3)           |
| Klappbereich, Film, Schluss  | Vorbestell-Popup, `POST /api/polaris-one-preorder`        |
| Popup: Datenschutz und AGB   | `privacy` + `#vorbestellung-polaris-one`, `terms`         |
| Übergangsleiste              | Registry `igloo-pro` („Heute lieferbar: IglooPro“)        |
| Praxis-/Messekarten          | Registry `contact`                                        |
| IglooPro                     | Registry `igloo-pro`                                      |
| Diagnostik                   | Registry `diagnostics`                                    |
| Epigenetik                   | Registry `epigenetics`                                    |
| Blogteaser                   | Registry `article-detail:<id>` aus `articles.ts`          |
| Alle Fachartikel             | Registry `articles`                                       |
| Praxis-Shop                  | `shopUrl(locale)`, `data-shop="practice"`                 |
| Epigenetik-Shop              | `panelsUrl(locale)`, `data-shop="panels"`                 |
| Termine                      | `events.ts`, `events.json`, `formatEventRange`, `contact` |
| Bestehender Anker            | `#los-gehts` bleibt am Kontaktblock erhalten              |

## 11. Claim- und Content-Grenzen

- `HCL-001`, `HCL-004`, `HCL-005`, `HCL-007`–`HCL-012`, `HCL-015`–`HCL-017` werden nur mit den
  bestehenden Texten fortgeführt.
- `CV < 2 %` bleibt exakt der Decision-Lock-Wert. Keine neue Genauigkeits-, Kompatibilitäts-, Zeit-,
  Behandlungs-, Ergebnis-, Umsatz-, Bewertungs- oder Lieferbehauptung wird ergänzt. Einzige Ausnahme sind
  die vom Owner freigegebenen Preis- und Lieferaussagen des Polaris One (`HCL-018`–`HCL-022`, SC-037).
- Die vier Praxisstimmen verwenden weiterhin die wörtlichen `proof_text`-Sätze und echten Porträts.
- Alle neuen kurzen UI-Texte stehen unter `sc025.*` in zehn Sprachen. Geteilte Strings für andere Seiten,
  TrustBar, Service-Detail, FinalCta und Shops bleiben erhalten.
- Die Texte der Polaris-One-Bühne stehen unter `home:polaris_one.*` (SC-030, SC-037), Klappbereich und
  Popup unter `products:polaris_one_preorder.*` (SC-037), jeweils in zehn Sprachen.

**Claim-Register Polaris One (SC-037, Owner 2026-12-07).** Die frühere Tabelle `HCL-001`–`HCL-017`
stand bis SC-025 im Vertrag (Git-Historie `31dd6b3^`, §9); die Nummerierung läuft hier weiter.

| Claim-ID  | Sichtbare Aussage                                                                             | Fläche                                                          | Quelle/Beleg                                                                                | Owner  | Status         | Sprachen |
| --------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------ | -------------- | -------- |
| `HCL-018` | „Vorbestellung“, „Auslieferung voraussichtlich ab Anfang Q2 2027“ (Termin unverbindlich)      | Preisfeld, Filmleiste, Schlusskarte, Klappbereich, Popup, Mails | Owner 2026-12-07: „… die Auslieferung ab ca. Q2 27 kommen wird, also anfang Q2“; AGB § 4.1  | SC-037 | OWNER_APPROVED | x10      |
| `HCL-019` | „ab 790 €“: kleinster Endpreis je Gerät (Stufe Vorauszahlung)                                 | Preisfeld, Filmleiste, Schlusskarte                             | Preisliste „01 Vorverkaufspreise“ des Owners, Owner 2026-12-07                              | SC-037 | OWNER_APPROVED | x10      |
| `HCL-020` | „Listenpreis 1.490 €“: Stufe ohne Anzahlung                                                   | Preisfeld, Schlusskarte, Klappbereich, Popup                    | wie `HCL-019`                                                                               | SC-037 | OWNER_APPROVED | x10      |
| `HCL-021` | „Vorverkaufspreise für Bestellungen bis 31.03.2027“, „Vorbestellung bis 31.03.2027“           | Schlusskarte, Übergangsleiste, Klappbereich, Popup              | wie `HCL-019`; der Server nimmt ab `2027-03-31T22:00:00Z` nicht mehr an (`PREORDER_CLOSED`) | SC-037 | OWNER_APPROVED | x10      |
| `HCL-022` | Sieben Stufen je Gerät (Anzahlung · bei Lieferung · Endpreis), Tabelle „01 Vorverkaufspreise“ | Klappbereich, Popup, Mails                                      | wie `HCL-019`; eine Zahlenquelle `PREORDER_TIERS`, Serverkopie mit Drift-Test               | SC-037 | OWNER_APPROVED | x10      |

„zzgl. USt.“ steht wie bisher an allen Polaris-One-Beträgen. Die Bestätigung des Owners ist offen (SC-037);
bis dahin bleibt der Zusatz unverändert und ist kein freigegebener Claim. Die bis SC-037 gezeigten Aussagen
„Early Bird 990 €“, „495 € Anzahlung“ und „Auslieferung ab Q2 2027“ (SC-030) waren nie registriert und
entfallen.

## 12. Verifikationsvertrag

- Komponenten-/SSR-Tests in `src/components/home/` und `EventSsrSchedule.test.tsx` prüfen H1, Lichtfilm-Phasen,
  Registry-Ziele, Tabellen, alle vier Stimmen, FAQ/Blog und die Eventmatrix 15./20./27./29.11.2026.
- `e2e/sc025.config.ts` führt sechs `home-*.spec.ts`-Suiten gegen einen frischen Produktionsbuild:
  zehn Sprachen, echte Links, native FAQ, Schema-Parität, Reduced Motion, Trace, Tastatur, 44-px-Ziele,
  Axe im Main und horizontaler Überlauf bei mehreren Viewports.
- PT24.6 prüft den dynamischen Zustand „Bühne Ergebnis-Phase“; das alte Hero-Slider-Bild entfällt.
- PT27.6 aktualisiert ausschließlich beabsichtigte Startseiten-Baselines im gepinnten Playwright-Image,
  danach muss ein zweiter Lauf ohne Update grün sein. Änderungen stehen im DESIGN-SYSTEM-CHANGELOG.
- SC-037 (laut Bauplan): `PolarisOneStage.test.tsx` wird angepasst (kein `mailto:` mehr, Fallback-Link
  `contact`, neue Preis-Schlüssel); neu sind `PolarisOnePreorderDialog.test.tsx`, `usePolarisOnePreorder.test.ts`,
  `src/api/polarisOnePreorder.test.ts` und `src/components/home/polarisOnePreorder.x10.test.ts`;
  `e2e/home-hero.spec.ts` prüft das Popup statt `mailto:`. Die Server-Tests stehen in
  `LEAD-DATA-CONTRACT.md` §28. Die Baselines `home` und `legal-privacy` ändern sich; sie werden nur mit
  `npm run test:visual:docker` und Eintrag im DESIGN-SYSTEM-CHANGELOG neu gezogen.
