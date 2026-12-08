# AP Execution State

**Globaler serieller Handoff für alle Arbeitspakete AP00–AP33. Es gibt genau diese eine State-Datei.**
Keine zweite State-Struktur anlegen (kein `execution/APxx/STATE.md`, kein `state/APxx.md`,
kein `work-packages/APxx-STATE.md`).

---

## Current

<!-- AP34 (SC-002, 2026-10-15): Design-AP vor AP28. -->

**Stand 2026-12-08 (SC-037, nur Preview `7848065171ac`, Branch `feat/sc037-polaris-one-vorbestellung` ab
Live-Stand `562603b`; Preview vorher `36e075b1a812` mit SC-036):** Polaris One auf der Startseite nach Entwurf
1 „Kompakt mit Aufklappen": Preisfeld mit Vorbestellung, „Auslieferung voraussichtlich ab Anfang Q2 2027" und
„ab 790 €", aufklappbare Vorverkaufs-Preisliste (7 Stufen); „Jetzt vorbestellen" öffnet ein Popup-Formular
statt `mailto:`; neue Journey `polaris_one_preorder` (achte Journey, AP22-Vertragsänderung) speichert vor der
Zustellung, Nachweis mit `PO1-`-Nummer, Eingangsbestätigung in zehn Sprachen; Datenschutzabsatz „Vorbestellung
Polaris One" (Entwurf, juristische Prüfung offen). Gates: tsc -b, eslint, prettier (eigene Dateien), Guards
inkl. check:i18n, Vitest unit+component 728/731 (rot nur die zwei datumsabhängigen Header-Tests, 1
übersprungen), Server-Vitest unter Node 20.19.6 533/546 (rot nur die 12 bekannten ROI-Altlast-Tests, 1
übersprungen), E2E `sc025` 66/79 (rot nur `home-conversion` ×10: keine künftige Termin-Karte, 3 übersprungen),
Byte-Budget 851/852 (rot wie zuvor nur `igloo-pro routeJsGzip`). Sichtprüfung lokal in zehn Sprachen und auf
der Preview in de/en/pl, je 390/1024/1440 px, ohne Überlappung, Überbreite oder Skriptfehler; Popup-Ablauf auf
der Preview gegen den echten Server im Trockenlauf: 202, `state: FAILED_TERMINAL`, `confirmationMail:
NOT_SENT` (zwei Beispiel-Vorbestellungen mit Beispieldaten im Preview-Speicher). Die Preview zeigt SC-036
nicht mehr. Nicht geprüft: echte Geräte, Safari/Firefox, Vorleseprogramm, echte Mailzustellung (nur
Produktion). Offen beim Owner: SC-037 „Offen beim Owner" (1)–(10). Produktion unverändert `0ef616a4179d`.
Details: `SCOPE-CHANGELOG.md` SC-037.

**Stand 2026-12-02 (SC-035, LIVE seit 14:56 UTC und Preview `0ef616a4179d`, Branch `release/sc035-epigenetik`; vorher live `aad6afa64d4d`, Rückweg `./deploy.sh rollback`):** Artikel „Was ist
Epigenetik?" in Fassung 3 „Lernerlebnis", zehn Sprachen (ersetzt den Aufbau aus SC-031/SC-033). Das Release
nimmt SC-032 (Polaris-One-Film v2) zurück: Startseite und Medien sind gleich dem Live-Stand `aad6afa`; SC-032
bleibt auf `perf/hero-film-v3`. Gates: tsc -b, eslint (0 Fehler), prettier (eigene Dateien; rot bleibt
`public/plrsone/index.html` aus dem Flyer-Commit), Guards, Claims, Vitest unit+component 693/696 (rot nur die
zwei datumsabhängigen Header-Tests, 1 übersprungen), E2E Artikel 29/29 + Sitemap/Startseite (41 Tests im
Lauf davor grün), Byte-Budget 851/852 (rot wie zuvor nur `igloo-pro routeJsGzip`), Seitenprüfung auf der
Preview Handy/Desktop in de/en/cs/fr/it ohne Skriptfehler, Überlauf, offene Marken oder kaputte Sprungmarken.
Nicht geprüft: echte Geräte, Safari/Firefox, Vorleseprogramm. Offen beim Owner: fachliche Durchsicht der
Inhalte und der neun maschinellen Übersetzungen (Hinweise der Gegenleser in der Werkstatt:
`r6/berichte/uebersetzung-offen-*.json`). Details: `SCOPE-CHANGELOG.md` SC-035.

**Stand 2026-11-20 (SC-033, nur Preview):** Artikel „Was ist Epigenetik?" nach dem Owner-Entwurf
„Geführt": Bausteine führen Schritt für Schritt (`useCoach.ts`, `CoachHost`/`WidgetFrame` in
`widgetParts.tsx`; je Baustein Handgriffe und `done` aus dem eigenen Zustand), die Bühne läuft von selbst
(`ExplainerStage.tsx`: wartet bei Cookie-Hinweis/Dialog, jede Eingabe übernimmt). Texte x10 ergänzt.
Gates: tsc, eslint, prettier, Guards, Claims, Vitest 699/699, Artikel-E2E 31/31, Byte-Budget 851/852
(rot nur `igloo-pro routeJsGzip`). Nicht geprüft: echte Geräte, Safari/Firefox, Vorleseprogramm. Offen
beim Owner: angekündigte Korrekturen, Durchsicht der Übersetzungen, Freigabe. Details:
`SCOPE-CHANGELOG.md` SC-033.

**Stand 2026-11-19 (SC-032, nur Preview):** Polaris-One-Film der Startseite schärfer und ruhiger.
Schleife und Film neu aus dem Original gerechnet (`public/media/polaris-one/polaris-one-trailer-v2-{720,1080}.mp4`,
`polaris-one-v2-{720,1080}.mp4`; alte Dateien entfernt): Bildgruppen 3 s statt eines Vollbilds alle
15 Bilder, Vollbilder an Kapitelanfängen und Schnitten, leichte Entrauschung, 30 Bilder/s. Die
1080er-Fassungen kommen ab 1300 Gerätepixeln Breite (`sharp()` in `PolarisOneStage.tsx`), sonst 720p. Die
Steuerung (`PolarisOnePlayer.tsx`) schreibt nur noch bei Änderung; die Marke der Zeitleiste läuft über
`transform`. Gates: tsc, eslint, prettier, Vitest `components/home` 17/17, Startseiten-E2E 74/74,
Byte-Budget 851/852 (rot wie zuvor nur `igloo-pro routeJsGzip`; Start-Skript 161136 → 161154 —
`service-detail jsBytes` 175376 bei 175398 Budget, also 22 Bytes Luft). Commit `5a4e2ea`;
**Preview-Release `5a4e2ea51789`** (Health, Identität, Smoke grün; im Test-Browser Dateiwahl bei
1440@1x/1280@1x/1280@2x/390@3x, Filmstart und Zeitleiste ohne Fehler; Bildabstand der Schleife im Mittel
33,7 ms). Dieses Release enthält auch den Artikel aus SC-031. Produktion unverändert `ec33a2398f2e`.
Nicht geprüft: echte Geräte, Safari/Firefox, langsame Leitung. Offen beim Owner: Freigabe für
polarisdx.net — zusammen mit dem Artikel oder Film allein. Die Rechenvorschrift der Dateien liegt in
`~/polarisdx-werkstatt/entwuerfe/polaris-one/video/encode-v2.sh`. Details: `SCOPE-CHANGELOG.md` SC-032.

**Stand 2026-11-18 (SC-031, nur Preview):** Interaktiver Artikel „Was ist Epigenetik?"
(`/articles/was-ist-epigenetik`, zehn Sprachen) mit eigenem Seitenaufbau nach dem Owner-Entwurf „Reise
ins Innere": Zoom-Bühne, Textbänder, Labor-Bänder mit elf Bausteinen zum Ausprobieren
(`src/components/explainer/*`; Texte in `src/content/articles/was-ist-epigenetik/`, je Sprache ein
eigener Chunk). Siebter Inventar-Eintrag; Zählwerte nachgezogen (410 Sitemap-URLs, 38 Suchziele,
33 Weiterleitungen). Die PT17.4-Prüfung der Artikel-Metadaten läuft jetzt beim Serverstart
(`entry-server.tsx`), im Routen-Guard und im Test statt in jedem Browser. Gates: tsc, eslint, prettier,
`test:guards`, `check:claims`, Vitest unit+component 696/696, Artikel-E2E 27/27 (neu:
`articles-explainer.spec.ts`), PT27.5-SEO-Regression 83/83, Byte-Budget 851/852 (rot wie zuvor nur
`igloo-pro routeJsGzip`, 6417 → 6456 bei 6300; Owner-Entscheidung offen). Nicht gelaufen: Vitest-Projekt
`server` und Core-E2E (auf diesem Host passt `better-sqlite3` nicht zur Node-Version — vorbestehend),
Visual-Baselines, a11y-Gate pt24.6, echte Geräte/Safari. Commit `56d121d`; Preview-Release
`56d121d7cc8c` (Health, Identität, Smoke grün; https://preview.polarisdx.net/de/articles/was-ist-epigenetik
— zehn Sprachen HTTP 200, Test-Browser 1440/390 px ohne Fehler). Produktion unverändert `ec33a2398f2e`
(SC-030). Offen beim Owner: Freigabe für polarisdx.net, fachliche Durchsicht der vereinfachten Texte und
der neun Übersetzungen, Titelbild für die Magazin-Karte, Veröffentlichungsdatum beim Livegang.
Details: `SCOPE-CHANGELOG.md` SC-031, `ARTICLES-CONTRACT.md` „SC-031 addendum".

**Stand 2026-11-12 (SC-025 / K-004, Preview abgeschlossen):** Startseite nach der Owner-Vorlage mit
bestehendem Header/Footer, Nacht-Navy-Flächen, Wortanimation und bibliotheksfreiem, nachgeladenem Signet-Trace.
Neue `night`-Tokens und `home.sc025.*` ×10; Termine/Artikel/Praxisstimmen/FAQ-Schema bleiben datengetrieben.
Route-CSS wird serverseitig ausschließlich in das eine Inline-Stylesheet der Startseite eingefügt, CSP-Hash
inklusive; fremde Seiten erhalten keine SC-025-CSS-Bytes. Alte Startseiten-Sektionen und deren Strings/Tests
sind entfernt oder ersetzt. Typecheck, ESLint, Prettier, Guards, Claims und G4 i18n PASS; 17/17 neue
Komponenten-/SSR-Tests und 72/72 Browserfälle auf frischem Produktionsbuild PASS. Vitest 1148 PASS, 2 übersprungen,
ausschließlich die zwölf bereits auf HEAD bekannten ROI-Altfehler. Performance statisch 24/24 und CI 852/852
(Startseite mobil 31,8 KB HTML, 157,4 KB JS, LCP 832 ms, CLS 0,0033; Desktop-LCP 168 ms). Axe 27/27
(26 Fälle im Gesamtlauf plus korrigierte Gegenprobe). 14 geprüfte Baselines im gepinnten Image erneuert,
Bestätigung 22/22. Sichtprüfung DE/EN/FR auf 1440/390 px mit mehreren Scrollpositionen; keine horizontalen
Überläufe. Code `31dd6b3` + `b1748be`; **Preview-Release `b1748bed6448`**, beide Dienste healthy/identisch,
Smoke grün. Mobile Termin-Tabelle nach Preview-Sichtprüfung auf volle Breite korrigiert, Royal-Hero-Button eckig.
**Produktion unverändert `db34fab2216b`.**

**Stand 2026-11-11 (SC-024 / K-001, nur Preview):** Zeitmatrix für alle fünf Terminflächen und SSR ergänzt
(MEDICA bis 19.11., DGI ab 20.11., TeamEventSection bis 28.11.; danach keine leeren Restbereiche; `no-store`,
kein Datum im Build eingefroren). P1/P3: 500 Meta-Datensätze in zehn Sprachen höchstens 155 Zeichen inklusive
der im ersten Preview-Check entdeckten Consumer-Lücke, Meta-Keywords entfernt, lokalisierte Breadcrumbs mit
Diagnostik/Dental für S3 und Implantologie, `/support` in der Sitemap (40 Familien/400 URLs), S3 und
Implantologie in der B2B-Suche (37 Ziele ×10), S3/Implantologie/B2B-Spray und drei Consumer-Produkte im Footer;
registry-basierter Inlink-Guard. Footer-Klassen ohne sichtbare Änderung gekürzt; vier `htmlBytes`-Budgets um je
150 B per Owner-Go vom 11.11.2026 (`PERFORMANCE-CONTRACT` §25). Gates: Typecheck, ESLint, Prettier, Guards,
Claims, Meta 500/500, SEO-Regression 82/82, Event-/SSR 74/74, Navigation/Hero 43/43, Axe 27/27, Performance
852/852 (nach Consumer-Fix erneut), Baselines 22/22 (nur `search-dialog-open-desktop` wegen gekürztem
Home-Suchtext aktualisiert und im DS-CHANGELOG begründet). Vitest 1162 PASS, 2 übersprungen, ausschließlich
zwölf ROI-Altfehler (`home.roi.form` und die bereits auf HEAD fehlende `RoiCalculatorSection.tsx`). Code
`d124aaf` + `c2dfc88`; **Preview-Release `c2dfc887b07a`**, beide Dienste healthy/identisch, Smoke grün.
Preview-HTTP DE/EN: 24 Seiten 200, Footer-Ziele, sichtbare und JSON-LD-Breadcrumbs, Beschreibungen ≤155,
keine Keywords, `no-store`, Support in Sitemap mit 400 URLs PASS. **Produktion unverändert `db34fab2216b`.**

**Stand 2026-11-03 (SC-021 Nachtrag 3, Preview):** MEDICA-Folie mit Messehalle (Owner-Motiv per Gemini
auf Düsseldorf korrigiert, PolarisDX-Stand „Halle 15 · Stand E13“). Code `ff0eb68`, Preview-Release
`ff0eb6822b7f`, nach Owner-Go („Ja, veröffentlichen", 2026-11-03) **Produktion `ff0eb6822b7f`** (vorher
`8ce8dac1463b`; Smoke grün). Gates: Vitest 652/652, Guards grün, Perf-Budget ci 852/852, Playwright 71, Axe 27/27, Visual
22 Baselines neu. Parallel: Säulen-Entwürfe P1–P15 (`wireframes/sc-021-kopfzeile/runde-10/`).

**Stand 2026-11-03 (SC-021 Nachtrag 2, live):** Folie 1 der Bühne ist eine Diashow (Probe ·
Messung · Ergebnis mit Bildzeile, Restzeit-Balken und Zeitleiste; danach Folie 2 MEDICA, Folie 3
Panel-Aktion). Code `8ce8dac`, Preview-Release `8ce8dac1463b`, nach Owner-Go („Ja, veröffentlichen", 2026-11-03)
**Produktion `8ce8dac1463b`** (vorher `6ddb9a650bdb`; Backup/Restore-Test grün, Smoke grün). Startseiten-`jsBytes` per Owner-Go
+1 KB (168.400 B). Gates: Vitest 652/652, Guards grün, Perf-Budget ci 852/852, Playwright 107, Axe
27/27, Visual 22 Baselines neu.

**Stand 2026-11-09 (SC-021 Nachtrag 12+13, live):** Vertrauensband von der Startseite entfernt (bleibt auf
Leistungs-/Über-uns-/Kontaktseite), Messe-Band auf der Startseite als schmale Zeile (`EventBand variant="strip"`,
ohne Foto/Beschreibung); Epigenetik-Shop heißt in Kopfzeile, Folie 3 und Epigenetik-Seite einheitlich
„Epigenetik-Shop“ (×10). Budget-Go: `routeJsGzip` service-detail 10.800, contact 13.000, not-found 2.300 B
(TrustBar-Code wanderte in die Seiten-Chunks). Gates: Typecheck, ESLint, Vitest 657/657, Guards + Claims,
Perf-Budget ci 852/852, Playwright 102/103 (rot nur PT18.4 ohne Container im Standardbau), Baselines PT27.6
22/22 nach Aktualisierung (Kopfzeilen-Beschriftung, `home-desktop`/`home-mobile`), Axe 27/27 (der
Alle-Routen-Fall einmal flaky, Wiederholung grün). Code `db34fab`, Preview-Release `db34fab2216b`, nach
Owner-Go („Ja, veröffentlichen“, 2026-11-09) **Produktion `db34fab2216b`** (vorher `dc6a6c3d1776`; Smoke grün).

**Stand 2026-11-06 (SC-021 Nachtrag 11, live):** Fachbereichs-Einstiege (Owner: erst „Raus“, dann nach
Entwürfen F1–F5 „so in etwa, etwas cleaner und klarer“, dann „Mache es moderner“): drei weiße Karten mit
Icon-Kachel, Parameter-Chips und Linkzeile unter einer Sektions-Kopfzeile; 4:5-Detailfoto und Pipeline-Schritt entfernt. Gates: Typecheck, ESLint,
Vitest 657/657, Guards, Perf-Budget ci 852/852, Playwright 82/82, Baselines 22/22 unverändert, Axe 27/27.
Code `dc6a6c3`, Preview-Release `dc6a6c3d1776`, nach Owner-Go („Ja, veröffentlichen“, 2026-11-06)
**Produktion `dc6a6c3d1776`** (vorher `0c2153b866bb`; Smoke grün). Vorfall davor: das Release lief durch einen
Shell-Fehler der Werkstatt ca. eine Minute ohne Freigabe live und wurde sofort auf `0c2153b866bb`
zurückgespielt (UEBERGABE-LOG).

**Stand 2026-11-05 (SC-021 Nachtrag 9+10, live):** Mobil-Korrekturen (N9) und mobil kuratierte Startseite
(N10, Owner „wir müssen mobil nicht alles darstellen, mache es schöner / cleaner“): Zweitinformationen unter
`md` per CSS ausgeblendet, Abstände mobil `py-16`; Team-Sektion in viewport-weitem `overflow-x-clip` (die
gekippten Karten weiteten die Seite bei 1024 px — PT11.6 visuelle QA „desktop-compact“, jetzt 6/6).
Gates: Typecheck, ESLint, Vitest 657/657, Guards, Perf-Budget ci 852/852, Playwright Startseite/Navigation/
Termine/FAQ 86/88 (rot nur `events-integration` PT18.4 „analytics grant startet Provider“ — Standardbau
ohne GTM-Container, gleiche Ursache wie `consent-basic-remediation`), Axe 27/27. Dritter Durchgang (Hero-
Eyebrow mobil weg, Render 4:5, POC-Merkmale als Karten): Playwright 82/82, Baselines 22/22 nach
Aktualisierung (`home-mobile`, `navigation-open-mobile`), Axe 27/27. Code `0c2153b`, Preview-Release
`0c2153b866bb`, nach Owner-Go („Ja, veröffentlichen“, 2026-11-05) **Produktion `0c2153b866bb`** (vorher
`0562b7b76223`; Smoke grün).

**Stand 2026-11-05 (SC-021 Nachtrag 9, abgelöst durch N9+10 oben):** Mobil-Korrekturen (Owner „Responsive bzw. mobile
suboptimal“): Vertrauensband bricht lange Beschriftungen, Säulen-Foto-Kacheln mobil 4:5, Fachbereichs-
Detailfoto nur ab `lg`. Gates: Typecheck, ESLint, Vitest 657/657, Guards, Perf-Budget ci 852/852,
Playwright 65/65, Baselines 22/22 unverändert, Axe 27/27. Code/Preview siehe UEBERGABE-LOG.

**Stand 2026-11-05 (SC-021 Nachtrag 8, live):** Säulen-Sektion nach Entwurf A2-3 (Owner-Wahl nach
sieben Entwurfsrunden): IglooPro-Hauptkachel mit Geräte-Render, darunter Foto-Kacheln Diagnostik (Praxis)
und Epigenetik (Probenentnahme); Snap-Reihe/Lichtpunkt/Parameter-Tafel entfallen; `headline`-Strings ×10
als Formulierungen bestehender Claims. Erste Fassung mit Sonder-Utilities kippte acht fremde
`htmlBytes`-Budgets um wenige Byte (Inline-CSS), danach nur Bestands-Utilities: Gates Typecheck, ESLint,
Prettier, Vitest 657/657 (+1 skip), Guards + Claims, Perf-Budget ci 852/852, Playwright Säulen/
Startseite/Navigation 65/65, Baselines PT27.6 22/22 unverändert, Axe 27/27. Code `0562b7b`, Preview-Release `0562b7b76223`, nach Owner-Go („Ja, veröffentlichen“, 2026-11-05)
**Produktion `0562b7b76223`** (vorher `4c7d1f69c7f5`; Smoke grün).

**Stand 2026-11-04 (SC-021 Nachtrag 7, live):** Teamfoto raus (Owner „Nimm das Bild raus, ersetze
das durch irgendwas Cooles“), stattdessen Kongress-Ticket aus Tokens mit Live-Countdown
(`data-home-team-ticket`); Assets `team-hamburg-*` und `teamPhoto()` entfernt, Strings ×10. Gates:
Typecheck, ESLint, Prettier, Vitest 658/658 (+1 skip), Guards + Claims, Perf-Budget ci 852/852
(Desktop-Bildbytes Startseite −21 KB), Playwright Startseite/Navigation 54/54 (nach Clip gegen
mobilen Überlauf), Baselines PT27.6 22/22 unverändert, Axe 27/27. Code `4c7d1f6`, Preview-Release `4c7d1f69c7f5`, nach Owner-Go („Ja, veröffentlichen“, 2026-11-04)
**Produktion `4c7d1f69c7f5`** (vorher `1c863a2d34cd`; Smoke grün). Push aus der Werkstatt-Shell blockiert
(Deploy-Key nur lesend), Owner holt ihn nach.

**Stand 2026-11-04 (SC-022 + SC-023, live):** SC-022 Google-Ads-Tag `AW-18553833510`
als consent-gegateter Loader (nur Marketing-Zustimmung, `VITE_GOOGLE_ADS_ID` in `docker-compose.yml`,
Preview unterdrückt es wie den Container), gtag-Schnipsel auf `arguments`, vier gemessene
Marketing-Origins in der CSP (SECURITY-CONTRACT §8.3.2), Cookie-Banner-Text und Datenschutz-Absatz
„Google Ads Conversion-Messung“ in zehn Sprachen (juristische Prüfung durch Owner offen). SC-023
ROI-Rechner von der Startseite und aus allen Knöpfen entfernt (Komponente, Client, Strings,
Konversion `roi_report_request`), „Angebot anfragen“ aus Kopfzeile (Zelle + Mobil-Pille) und Bühne
(nur noch „Infotermin buchen“). Budget per Owner-Go: `routeJsGzip.downloads` 13.500 B; Startseiten-JS
≈ 165,8 KB (−2,8 KB), `initialJsGzip` 162.150 B. Gates: Typecheck, ESLint, Prettier, Vitest 656/656
(+1 skip), Guards + Claims, Perf-Budget ci 852/852, Playwright Startseite/Navigation/IglooPro/Artikel
86/89, pt26.2 5/5, pt27.4 11/11, pt23.1 9/11, ap23-closure 11/12, pt24.4 18/19 (Node 20 für die
Backend-Suiten: `better-sqlite3` ist für NODE_MODULE_VERSION 115 gebaut), Baselines PT27.6 22/22 nach
Aktualisierung (20 neu: alle Desktop-Seiten mit Kopfzeile, `home-mobile`, `navigation-open-mobile`),
Axe 27/27. **Nicht grün, aber auf HEAD identisch (vorbestehend, in Worktree gegengeprüft):**
`articles-template` ×2 (Breadcrumb `/de`, lazy Artikelbild), `consent-basic-remediation` „grant“
(Standardbau ohne Container), `pt23.1` ×2 (Kontaktformular `success`, Banner-Knopf
`aria-controls`), `ap23-closure` Tastatur (dito), `pt24.4` Kontrast `/de/` (Messung unter dem
Termin-Popup-Overlay). Code `1c863a2`, Preview-Release `1c863a2d34cd`, nach Owner-Go („Ja, veröffentlichen“, 2026-11-04)
**Produktion `1c863a2d34cd`** (vorher `1f821affb421`; Smoke grün). Live gemessen (Playwright gegen
polarisdx.net): 0 externe Anfragen vor der Entscheidung; nach „Alle akzeptieren“ laden Container und
Google-Ads-Tag (`gtag/js?id=AW-18553833510`, `viewthroughconversion`, `/rmkt/collect`, `/ccm/collect`),
0 CSP-Meldungen.

**Stand 2026-11-03 nachmittags (SC-021 Nachtrag 6, live):** IglooPro-Spezifikationstabelle
`IglooSpecsSection` entfernt (Owner „Das muss raus“), `products.specification.*` gelöscht, Claim-Guard
und E2E prüfen das Fernbleiben; 17 Desktop-Baselines für Kopfzeile „Shop“. Code `1f821af`,
Preview-Release `1f821affb421`, nach Owner-Go („Ja, veröffentlichen“) **Produktion `1f821affb421`**
(vorher `9460daf7620b`; Smoke grün). Gates: Vitest 649/649, Guards + Claims, Perf-Budget ci 852/852,
Playwright IglooPro 11/11, Axe 27/27, Baselines 22/22 nach Aktualisierung.

**Stand 2026-11-03 mittags (SC-021 Nachtrag 4+5, live):** „Aktuell“-Band entfernt, externe Shop-Zellen
in neuem Fenster, MEDICA-Kachel breiter (Nachtrag 4); Team-Sektion `TeamEventSection` (Entwurf T3,
Hamburger Team beim DGI-Jahreskongress, echtes Foto, bis 28.11.) unter dem Messe-Band (Nachtrag 5);
Kopfzeilen-Zelle „Shop“ statt „Praxis-Shop“ (5b). Budgets per Owner-Go: `htmlBytes` home 36.300,
home-en 35.800, home-pl 36.500, `jsBytes` Startseite 168.700 (gemessen 36.023 / 35.682 / 36.401 B,
JS 168.405 B; PERFORMANCE-CONTRACT §25). Code `9460daf`, **Preview-Release `9460daf7620b`**
(Smoke grün, Artefaktidentität beide Dienste), nach Owner-Go („Ja, veröffentlichen“, 2026-11-03 mittags)
**Produktion `9460daf7620b`** (vorher `ff0eb6822b7f`; Smoke grün). Gates: Vitest
652/652, Guards grün, Perf-Budget ci 852/852, Playwright Startseite/Navigation 51, Axe 27/27,
Baselines PT27.6 22/22 unverändert (Viewport-Screenshots).

**Stand 2026-11-02 abends (SC-021 Nachtrag, live):** Hero wieder als Slider (Folie 2 MEDICA mit
Navy-Kachel und Countdown, Folie 3 Panel-Aktion), Bühne als weißes Band, Messe-Band `EventBand` auf
Startseite und Inhaltsseiten, Hover-Panels je Hauptpunkt, Kopfzeile auf 1440 px, Sprachdateien mit
Build-Kennung; Budgets per Owner-Entscheidung angehoben (PERFORMANCE-CONTRACT §25). Code `6ddb9a6`,
Preview-Release `6ddb9a650bdb`, nach Owner-Go („Ja, veröffentlichen", 2026-11-02 abends)
**Produktion `6ddb9a650bdb`** (vorher `672cd28ab21d`; Backup/Restore-Test grün, Smoke grün). Gates: Vitest unit/component 648/648,
Guards grün, Perf-Budget ci 852/852 (neue Grenzen), Playwright Kern 139+57, Axe 27/27, Visual 22
Baselines neu.

**Stand 2026-11-02 mittags (SC-021 Stufe A, live):** Kopfzeile „Raster" (Entwurf 13A-4) mit Messe-Zeile
und Inhaltsübersicht, statische Startseiten-Bühne mit Fotokarte, Design-Tokens benannt (`brand.soft`,
`spacing.header-*`, `spacing.page-top/-xl`) — `SCOPE-CHANGELOG.md` SC-021, `DESIGN-SYSTEM-CONTRACT.md`
§6.11, `HOMEPAGE-CONTRACT.md` §2. Code `672cd28`, Preview-Release `672cd28ab21d`, nach Owner-Go
(„Ja, veröffentlichen") **Produktion `672cd28ab21d`** (vorher `118846161d1d`). Gates: Vitest unit/component 645/645, Guards grün, Perf-Budget ci
852/852 ohne Budgetänderung, Playwright Startseite/Navigation/Termine/Diagnostik 116, Axe 26/26, Visual
22 Baselines neu. Nicht lauffähig in dieser Umgebung (Altbefund, unabhängig): Server-Vitest und
PT27.3-Core — `better-sqlite3` ist gegen einen anderen Node-Stand gebaut (`npm rebuild` im
`server/`-Ordner nötig). Offen: Shop-Name (Empfehlung „Epigenetik-Tests" umgesetzt), viertes Wort
„Termine" bis es eine Preisseite gibt (Stufe B), Stufe B/C des Konzepts.

**Stand 2026-10-16 (nach Owner-Entscheidungen, SC-004):**

- **Owner „Alle ja" (2026-10-16):** alle Empfehlungen aus `migration/MAIN-DELTA-2026-10.md` §5 und
  `release/AP30-RC1.md` §5 angenommen (`SCOPE-CHANGELOG.md` SC-004, `DECISIONS.md` §3.1 OD-01..10).
- **SC-005 (2026-10-16, Abend):** Owner-Brief „Agentur-Niveau, lockerer Mix, nicht zu viele Fotos" —
  Startseiten-Komposition neu (Säulen mit Parameter-Tafel/Render/Musterbefund, Fachbereich-Leseliste
  neben einem Detailfoto, Ablauf als Zeitleiste, Wissen als Artikel plus Leseliste; Bildwelt 3,
  Stilsatz 3), Sektionsreihenfolge, Claims, CTAs und Budgets unverändert (`SCOPE-CHANGELOG.md` SC-005,
  `DECISIONS.md` OD-11, `DESIGN-SYSTEM-CHANGELOG.md`); Gates und Preview-Release siehe
  `release/AP30-RC1.md` Nachtrag SC-005.
  Code `f7b5db3`, Preview-Release `f7b5db3e2433`, **Produktion unverändert**.
  - O1 Shop: Kopfzeilen-Eintrag + schmales Startseiten-Band, `HCL-015`, `DEC-RL-015` geändert,
    CTC-14 geschlossen (`shop.polarisdx.net` in `OUTBOUND_DOMAINS`).
  - O2 Early-Access stillgelegt: `/early` `INTENTIONAL_404`; nginx-Rückbau beim Cutover **offen**
    (Operator, `docs/deploy.md` §3); Signups `/var/lib/polaris-early` bleiben, Löschfrist **offen**
    (Owner/DSB). SEC-17/OA-9 stillgelegt mit Cutover-Schritt.
  - O3 ndu-Clinic-Karte (10 Sprachen), O4 eine Telefonnummer `+49 151 75011699` + Musterbefund-Adresse,
    O5 Share-Karte (erledigt `a7ff705`), Impressum „§ 5 DDG".
  - Bereichsleiste/„Nächster Schritt" auf Diagnostik, neun Service-Seiten, IglooPro (Shell-Bausteine,
    kein Budget gelockert, ci 852/852). RPO 24 h / RTO 30 min bestätigt.
  - **Offen:** neue PDF-Fassungen (alte Adresse/Nummer), GSC-Abgleich Crawl F3 nach Go-live, echte
    Geräte, frische Gate-Kette für `f7b5db3` (Visual, A11y, E2E).
- **AP34: CLOSED — ACCEPTED (2026-10-16)**, AP34-CLOSURE in `work-packages/AP34.md`.
- **LIVE (2026-10-16, 20:58 CEST): Release `8fc751ad1ab5` läuft auf https://polarisdx.net** (Projekt
  `01polaris`, Historie `.deploy/production/releases`: `main-2026-10` adopt → `8fc751ad1ab5` deploy).
  nginx-Cutover 21:01: Early-Access-Pfade 404, HSTS `max-age=31536000` live (DD-14/OA-1 erledigt),
  Sicherung `/etc/nginx/backup-relaunch-20261016-polarisdx.net`. Livechecks grün (50 Kernrouten,
  SEO-Head, Header, Consent). Protokoll, Abweichungen und Folgearbeiten: `release/AP31-GO-LIVE.md` §7
  (SendGrid-Rotation OA-11, Port 5000 streichen, Alt-Images, `main` nachziehen, CTC-04, E2E-Drift).
  **`/home/phillip/01polaris` (main) ist nicht mehr Quelle der Produktion** — dort nie `compose up`.
- **SC-020 Hero-Slider, Termin-Popup, Shop-Kachel (2026-10-28, Owner-Nachbesserung zu SC-019 — „nicht
  professionell umgesetzt, der Hinweis zu unserem Shop ist weg, Slider oder Termin-Popup oder beides"):**
  Hero-Karussell (Folie 1 SSR unverändert; Folien Termin mit Lageplan und Panel-Aktion mit Musterbefund als
  Chunk `HeroSlides` 1,5 s nach dem ersten Bild; Pfeile/Punkte/Pause), Termin-Popup einmal je Sitzung nach
  der Cookie-Entscheidung (nicht auf Termin-/Kontakt-/Supportseite), Shop-Kachel mit beiden Shops dauerhaft
  im „Aktuell"-Band (`ShopTeaserSection` entfernt). Startseiten-`jsBytes` +300 B (Owner-Auswahl). Gates siehe
  SC-020 (Budget 852/852, Vitest 652/652, E2E Startseite 105/105, Axe 27/27, Visual 22/22). Commit `89bd29d`;
  Preview-Release `118846161d1d` (Commits `89bd29d`, `3aeb758`, `0f43397`, `2b587ba`, `f11c907`, `1188461`; Health, Identität, Smoke grün; https://preview.polarisdx.net — Startseite: Slider mit Bedienleiste und eigenen Folienbildern aus dem Motiv-Pool (Owner 2026-10-29), Popup, Shop-Kachel; `routeJsGzip.service-detail` +50 B Toleranz; Owner-Sichtprüfung: „Ja, veröffentlichen"). Zuvor `3aeb7589bdad` (ohne Folienbilder) und `2b587bad5aa6` (Folie 2 noch mit Lageplan-Karte über dem Gerät). **Produktion `118846161d1d` seit 2026-11-02** (`./deploy.sh up`, Health/Identität/Smoke grün; vorher `b8ccf2f990da`) — damit sind SC-019 und SC-020 live. **Produktion unverändert** (`b8ccf2f990da`).
- **SC-019 MEDICA 2026 (2026-10-27, Owner-Auftrag mit ZIP von Ulrike Schürholz):** Termin `medica_2026`
  (16.–19.11., Düsseldorf, Halle 15 Stand E13), Highlight-Reihenfolge MEDICA → DGI, Detailzeilen und
  vereinfachter Lageplan (`public/events/medica-2026-standplan.svg`, Eingang Ost → Halle 15, Wege mit Pfeil
  zum Counter, Legende × 10) auf der Terminseite; Startseite „Aktuell"-Band (`AktuellSection`: nächster
  Termin + Panel-Aktion bis 16.11.) ersetzt `PanelsPromoSection`. Gates siehe SC-019 (Budget 852/852, Vitest
  649/649, E2E Startseite 73/73, Axe 25/25, Visual 21/21). Wettbewerber-Recherche (10 Sites) im
  UEBERGABE-LOG. Preview-Release `1909c6acfba5` (Commits `f23055b`, `4e26fc1` Lageplan maßstäblich mit Logo, `1909c6a`; Smoke grün; Preview de/en: Highlight MEDICA mit 3 Detailzeilen und Lageplan, Startseite „Aktuell"-Band mit MEDICA und Panel-Aktion). **Produktion unverändert** (`b8ccf2f990da`).
- **SC-014 Slider + SC-017 Kopfzeile großzügiger (2026-10-25):** Preview `b8ccf2f990da` (Commit `b8ccf2f`;
  Smoke grün; Preview de/fr: Shop-Kapsel, vier Folien, Anführungszeichen je Sprache). Owner-Entscheidung
  Startseiten-`htmlBytes` +600 B (PERFORMANCE-CONTRACT). **Live seit 2026-10-27 10:56 CET** (`./deploy.sh up b8ccf2f990da`, Owner-Go; Livecheck: 10 Sprachen einzeilig, Luft 1 280 px ≥ 76 px, 1 920 px ≥ 183 px; Slider „Weiter" → „2 / 4"). Rückweg `./deploy.sh rollback` → `5bab10986139`.
- **SC-015 Kopfzeile Entwurf B (2026-10-19/20, Owner-Wahl + „ja alles auf Production"):** Preview `5bab10986139`,
  **live seit 2026-10-20 10:31 CEST** (`./deploy.sh up 5bab10986139`; Rückweg `./deploy.sh rollback` →
  `946f44ae4aca`). Livecheck 1 280 px: alle zehn Sprachen einzeilig, Kopfzeile 77 px; Luft es 8 px, fr 15 px
  (lokal 18/25 px — Schriftrendering), übrige ≥ 24 px. Beobachten: es bei weiterer Verlängerung.
- **SC-016 Epigenetik-Textkorrektur (2026-10-19):** interne Redaktionsnotiz in `evidence.lead` × 10 durch
  sachlichen Text ersetzt (Meldung einer Partnerin). Preview und **live seit 2026-10-19 20:25 CEST**
  (`946f44ae4aca`, Owner-Go; Livecheck de/en/fr: alter Satz 0, neuer Text auf Hub und Studienlage).
  Rückweg `./deploy.sh rollback` → `2f83fda3863c`.
- **SC-013 Startbereich je Sprache (2026-10-19, nur Preview):** Kopfzeile ab `xl`, einzeilig in 10 Sprachen,
  Titel drei Zeilen (`cqi`), Bühne 820 px. Preview-Release `2f83fda3863c` (Commit `2f83fda`; Smoke grün;
  Livecheck Preview 1 280 px de/fr/es/nl/pl: Header 81 px, 3 Titelzeilen, Bühne 820 px). **Live seit 2026-10-19 14:48 CEST** (`./deploy.sh up 2f83fda3863c`, Owner-Go; Livecheck 10 Sprachen × 1 280/1 024/390 px: Header 81 px, 3 Titelzeilen, Bühne 820 px Desktop, kein Überlauf). Rückweg `./deploy.sh rollback` → `914d5bc54c18`.
- **SC-011 Analytics-Trennung (2026-10-19, Owner-Wahl „G-Z1SBW4CJFP behalten", nur Preview):** Image als
  `production` mit `GTM-PL26PFFH` gebaut, Laufzeit-Meta `polaris-app-env` aus `APP_ENV`; Preview misst nicht.
  Preview-Release `914d5bc54c18` (Commit `914d5bc`; Health, Identität, Smoke grün). Nachweis per Playwright
  (Messanfragen abgefangen): Preview nach Einwilligung 0 Google-Anfragen; dasselbe Image lokal mit
  `APP_ENV=production` lädt `GTM-PL26PFFH` und sendet `page_view` an `G-Z1SBW4CJFP`, vor Einwilligung 0.
  **Live seit 2026-10-19 14:17 CEST** (`./deploy.sh up 914d5bc54c18`, Owner-Go; Rückweg `./deploy.sh rollback` → `781d295d94d8`). Live-Nachweis (Playwright, Messanfragen abgefangen): Meta `production`; vor Einwilligung 0; nach „Alle akzeptieren" `GTM-PL26PFFH` → `page_view` an `G-Z1SBW4CJFP` für `/de/`, `/de/epigenetics`, `/de/igloo-pro`; „Nur notwendige" 0 Anfragen; Preview nach Einwilligung 0.
- **SC-009 + SC-010 (2026-10-19, Owner-Aufträge in der Werkstatt-Sitzung, nur Preview):** SC-009 Panel-Promo
  nach der TrustBar bis 16.11.2026 (ersetzt in der Zeit das Shop-Band), drei weitere Praxisstimmen
  (`HCL-017`), `.rich-content` aus dem Inline-CSS ausgelagert (Budget ohne Lockerung gehalten); SC-010
  Bühnenfoto korrigiert (Hand nicht mehr vor dem Mund der Patientin, Gemini Bild-zu-Bild). Gates: Budget
  852/852, Vitest unit+component 641/641, E2E Startseite 72/72 + Hero 11/11, Axe 25/25, Baselines PT27.6
  5/21 neu (zweiter Lauf 21/21). Preview-Release `781d295d94d8` (Commit `781d295`, seit 2026-10-19;
  Health, Identität, Smoke grün; Livecheck de/en: Promo, vier Stimmen, neues Hero-Bild);
  **Live seit 2026-10-19 14:05 CEST** (`./deploy.sh up 781d295d94d8`, Owner-Go „Ja, veröffentlichen"; Health, Identität, Smoke grün; Livecheck GET: Kernseiten und `/api/health` 200, Canonical korrekt, Promo, vier Stimmen, neues Bühnenfoto). Rückweg `./deploy.sh rollback` (vorher `08c2b4fdf39b`).
- **SC-008 Panel-Shop auf der Epigenetik-Seite (2026-10-18, Owner-Auftrag in der Werkstatt-Sitzung, nur Preview):**
  dritte Aktion „Zum Panel-Shop ↗" in der Bühne von `/epigenetics` (Ghost-Pille, `panelsUrl`, `data-shop="panels"`),
  Text × 10 aus HCL-016; beantwortet die SC-007-Folgefrage (`SCOPE-CHANGELOG.md` SC-008). Gates: statisch/Guards grün,
  Vitest unit+component 637/637 (server-Projekt auf dem Host: `better-sqlite3`-ABI, unabhängig), Budget
  `epigenetics-hub` 70/70, Baselines PT27.6 1/21 neu (`epigenetics-hub-desktop`), zweiter Lauf 21/21. Preview-Release
  `08c2b4fdf39b` (Commit `08c2b4f`, seit 2026-10-18 auf preview.polarisdx.net; Health, Identität, Smoke grün;
  Livecheck de/en/fr: Button mit `panels.polarisdx.net` bzw. `/en`). **Live seit 2026-10-18 19:51 CEST** (`./deploy.sh up 08c2b4fdf39b`, einmalige Owner-Freigabe in der Werkstatt-Sitzung; mit SC-006 und SC-007; Health, Identität, Smoke grün; Livecheck GET: Kernseiten und `/api/health` 200, Canonical korrekt, Panel-Links in Kopfzeile, Band und Epigenetik-Bühne). Rückweg `./deploy.sh rollback` (vorher `8fc751ad1ab5`).
- **SC-007 „Panel-Shop erreichbar" (2026-10-17, Owner: „Der Panelshop, muss unbedingt von der Hauptseite und
  auch von der Startseite aus erreichbar sein"):** zweiter Shopify-Store `panels.polarisdx.net`
  (Epigenetik-Panels; war nirgends verlinkt) als Kopfzeilen-Eintrag „Panels" (Desktop/mobil, `xl`-Abstand
  16 px für neun Einträge) und zweite Pille „Zum Panel-Shop" im Startseiten-Band (× 10 Sprachen,
  `panelsUrl`, `OUTBOUND_DOMAINS`, NETWORK-ALLOWLIST `NAVIGATION_ONLY`, Claim `HCL-016`, `DEC-RL-015`
  erneut geändert, OD-13; `SCOPE-CHANGELOG.md` SC-007). Gates: statisch/Guards grün, Vitest 1 124/1 124,
  Budget 852/852 (Startseite de 34 337 / 34 712 B, pl 34 671 / 35 013, Service-Seite 30 958 / 31 025 —
  67 B Luft; CSS 17 667 B unverändert, JS 163 261 B), E2E Startseite/Navigation/SEO/Bühnen 131/131 (Produktionsbuild), Axe 25/25 grün (alle öffentlichen Routen serious/critical 0, 390 px, ohne Reduced Motion), Baselines
  PT27.6 17/21 neu (alle Desktop-Seiten mit Kopfzeile, Startseite Desktop, mobiles Menü; Image `mcr.microsoft.com/playwright:v1.57.0-noble`, zweiter Lauf 21/21 grün), Design-System-Spec 35/35 grün, keine neuen Bilder (byteidentisch). Preview-Release `91d908927a5d` (Commit `91d9089`, seit 2026-10-17 21:10 CEST auf preview.polarisdx.net; Health, Identität, Smoke grün; Livecheck: beide Shop-Links in Kopfzeile und Band, `noindex`); **Produktion unverändert** (`8fc751ad1ab5`). Offen (Owner):
  Sichtprüfung; Epigenetik-Bereich verlinkt den Panel-Shop noch nicht; nl/fr/es Kopfzeile oben zweizeilig.
- **SC-006 „Editorial Motion“ (2026-10-16/17, Owner-Auftrag nach dem Go-live: „cooler, interaktiver, moderner,
  eyecatchy ohne die CI zu brechen, konsistent“, nur Preview):** gemeinsame Bewegungs- und Flächensprache
  (DESIGN-SYSTEM-CONTRACT §9.8) auf Startseite und allen Bühnen, Altlasten (Glas, neutrale Schatten, Teal-Halo)
  entfernt, `Reveal` reines CSS, FAQ-Schema in den Body, Startseite mobil 15 025 → 13 532 px. Umsetzung in fünf
  parallelen Agenten mit Skeptiker-Review (`scratchpad/design/agent-reports.json`), Doku: `SCOPE-CHANGELOG.md`
  SC-006, `DECISIONS.md` OD-12, `DESIGN-SYSTEM-CHANGELOG.md`. Gates: Typecheck, ESLint, Prettier, Guards (`test:guards`) grün; Vitest 1 121/1 121; E2E Startseite/Navigation/SEO/Bühnen 131/131 (Produktionsbuild); Axe-Gate PT24.6 25/25 grün (alle öffentlichen Routen serious/critical 0, 17 dynamische Zustände, Kernrouten de/en/pl/fr, 390 px); Perf-Budget `check-budgets --profile ci` 852/852 gehalten — Initial-CSS 17 667 B gzip (Limit 17 858, Ausgang 17 672), Initial-JS 163 121 B gzip (Limit 164 778), `htmlBytes` Startseite de 34 228 / 34 712 B (vorher 34 658 — 484 B Luft statt 54), pl 34 542 / 35 013 B (vorher 23 B Luft), Service-Seite 30 926 / 31 025 B (99 B Luft wie vorher), LCP mobil Startseite 720 ms (vorher 816), Service-Seite 616 ms; alle Routen-JS-Budgets gehalten (Reveal als CSS). Gemessen und korrigiert auf dem Weg: Routen-Chunks wuchsen, als `Reveal` und `SectionHeader` aus dem Entry fielen (→ Reveal reines CSS, Artikelindex ohne SectionHeader); `enter` mit Deckkraft 0 kostete Text-LCP-Routen ~600 ms (→ nur Position); eine Pillen-Rolle kostete mehr CSS als sie HTML sparte (→ verworfen); `/de/articles` Aufmacherbild unter dem Falz (→ Unterseiten-Bühne mobil wieder kompakt); Axe meldete Zwischen-Deckkraft des Scroll-Eintritts als Kontrastfehler (→ `rv` ohne Deckkraft) und einen Altlast-Kontrast auf der Vitamin-D3-Seite, den der JS-Reveal vorher verdeckt hatte (→ `t-caption`). Visuelle Baselines PT27.6 15/21 neu, Design-System-Spec 4/35 neu, je zweiter Lauf grün.. Preview-Release:
  `c30684ab8bf8` (Commit `c30684a`, `./deploy.sh --env preview up` 2026-10-17 ~01:50 CEST, Health/Identität/Smoke grün, https://preview.polarisdx.net); Owner-Sichtprüfung offen, danach Produktions-Go über `./deploy.sh up c30684ab8bf8`. **Produktion unverändert** bis zur Owner-Sichtprüfung der Preview.
- ~~**AP30 Go/No-Go: weiter No-Go** bis SendGrid-Rotation (OA-11/OA-12) und HSTS; Early-Access-Rückbau
  und `./deploy.sh adopt` im Cutover.~~ → Owner-Go, siehe oben.

**Stand 2026-10-16 (Nachtlauf, ohne Owner):**

- **AP34 PT34.4: technischer Teil PASS — Owner-Abnahme OFFEN.** Konsistenz-Raster über alle
  Seitentypen (Teal 0, Slate nur Befunde + dokumentierte Outline-Pille/Platzhalter, undefiniertes
  `text-accent-light` behoben, 404-CTA `light`), DESIGN-SYSTEM-CONTRACT konsolidiert, Vorher/Nachher-
  Bogen `wireframes/ap34-abnahme/` (18 Seitentypen, vorher = polarisdx.net). AP34-CLOSURE nach Abnahme.
  _→ Abnahme erteilt 2026-10-16 (SC-004), AP34 CLOSED._
- **AP28: Repo-Umsetzung PASS (lokal nachgewiesen), Produktion unverändert.** `deploy.sh`
  (versionierte Images, Health-Gate, Identität, Smoke, Auto-Rollback, Backup/Restore-Test/Restore),
  `GET /api/health`, `docker-compose.preview.yml`, Legacy-Archiv, Runbook `docs/deploy.md`;
  Schuldenstand DEPLOYMENT-CONTRACT §6.2. Offen: DD-2/13/14/17, externer Alarmweg. _RPO/RTO bestätigt
  2026-10-16 (24 h / 30 min)._
- **AP29 PT29.1–29.3: vorbereitet**, Report `building-docs/migration/AP29-PRELAUNCH-CRAWL.md`
  (0 P0; F1/F2 behoben: Datei-404 direkt, Flyer- und ZIP-301; F3 Titel-Deltas owner-gebunden, GSC).
  **PT29.4 Content-Deltas aus `main`:** `building-docs/migration/MAIN-DELTA-2026-10.md`; umgesetzt:
  Hamburger Adresse (10 Locales, JSON-LD, Kontakt, Mails), echte Share-Karte, Artikelbilder,
  Bewertungszahlen-Schlüssel entfernt, Future-Forum-301, OG-Bilder. Offen (Owner): O1 Shop-Menü,
  **O2 Early-Access/Event-Daten (Cutover-Blocker)**, O3 ndu-Clinic-Karte, O4 Adresse/Telefon in
  den 60 Musterbefunden, O5 Share-Text. _→ alle entschieden 2026-10-16 (SC-004), siehe oben._
- **AP33: PASS (Doku)** — `docs/handbuch/` (Entwicklung, Redaktion, Wartung, Übergabe); Walkthroughs
  selbst = Owner-Termin.
- **AP30: RC1 vorbereitet, NICHT freigegeben** — `building-docs/release/AP30-RC1.md`: Funktions-QA,
  Browser-Matrix 84/84 (6 Profile), A11y, Visual, Budgets, Security, Consent, HTTP/Integration grün;
  zwei Funde behoben (Preview-API 504, Lead-Magnet-Datei fehlte im Image). Go/No-Go: **No-Go** bis
  Early-Access-Entscheidung, SendGrid-Rotation, HSTS. Preview läuft als Container-Release
  (`./deploy.sh --env preview`).
- **AP31: DONE (2026-10-16)** — Go-live über `deploy.sh`, Protokoll `release/AP31-GO-LIVE.md`; **AP32** läuft (Stabilisierung, Folgearbeiten).
- **Weiter offene Owner-Entscheidungen:** ~~Bereichsleiste/„Nächster Schritt" auf Diagnostik/Service/
  IglooPro (Route-JS-Budget) · Telefonnummer~~ (entschieden 2026-10-16) · Produktions-Go.

- **Work package (Design, priorisiert): AP34 — Relaunch-Design „Editorial" seitenweit** · Status: **CLOSED — ACCEPTED (2026-10-16)** · Anlage: SC-002 (Owner, 2026-10-15) · Vertrag: `work-packages/AP34.md`
- AP34: PT34.1: **PASS (2026-10-15)** — Navy-Kopfzeile, Logo-Blau-Akzent, Editorial-Startseite; Gates siehe DESIGN-SYSTEM-CHANGELOG (AP34 PT34.1); offener Altbefund außerhalb AP34: `e2e/befunde-navigation.spec.ts` PT16.3 „Inquiry“ (zwei `role=status`, identisch auf dem Vorstand) · PT34.2: **PASS (2026-10-16)** — PT34.2a–c **PASS (2026-10-15, SC-003)**: Führungssystem und Epigenetik-Strecke (Hub, Grundlagen, Studienlage, Unterlagen, Musterbefund-Rahmen); Gates siehe DESIGN-SYSTEM-CHANGELOG (AP34 PT34.2a–c); bekannte Altbefunde unverändert (PT16.3/PT15.6 doppeltes `role=status`, PT08.4 Sprachwechsel unter Last, PT24.6 Kernrouten-Timeouts unter Last — jeweils identisch auf dem Vorstand); Owner-Frage zweite Telefonnummer +49 152 2858 0999 (Hub, 60 Musterbefunde) entschieden 2026-10-16: eine Nummer +49 151 75011699 (SC-004) · PT34.3: **PASS (Gestaltung, 2026-10-16)** — Inhalts-/Unternehmensseiten angeglichen, siehe DESIGN-SYSTEM-CHANGELOG (AP34 PT34.3) · PT34.4: **PASS (2026-10-16)** · AP34-CLOSURE: **ACCEPTED (Owner, 2026-10-16)**
- PT34.2d–e: **PASS (Gestaltung, 2026-10-16)** — Editorial-Bühnen für Diagnostik, Service-Seiten (über `SubpageHero`, damit auch Kontakt, Support, Über uns, Blog, Downloads, Rechtstexte), IglooPro; Bereichsleiste/„Nächster Schritt" dort ~~OFFEN — Owner-Entscheidung~~ **umgesetzt 2026-10-16 als Shell-Bausteine** (`f7b5db3`, SC-004; Route-JS-Puffer danach 127–193 B, Initial-JS 162 794 / 164 778 B); vorbestehende E2E-Altbefunde (Breadcrumb-Label „Breadcrumb" vs. „Brotkrümelnavigation" in Service-Specs, Kontakt-/Support-Formular, Termine mit festem Datum, Artikel-Template) identisch auf dem Vorstand
- Next task: **Owner-Go SC-019 (MEDICA)**, dann SC-012 Bühnenfoto mit IglooPro, Konzept Textreduktion, Mega-Menü rechte Spalte abgeschnitten (Altbefund); SC-006–017 live, parallel **AP32 Stabilisierung** (SendGrid-Rotation OA-11 + `up` wiederholen, Port-5000-Publikation streichen, Alt-Images entfernen, `main`-Entscheidung, E2E-Drift aus AP31 §6 angleichen, GSC-Abgleich Crawl F3); frühere Zeile: „AP31 Cutover ausführen“ (erledigt 2026-10-16 20:54–21:01); frühere Zeile: „AP30 RC-Messung für `f7b5db3` und AP31-Vorbereitung" (erledigt) · AP34 abgeschlossen; frühere Zeile: „PT34.4 — Konsistenz, Doku, Owner-Abnahme … danach AP34-CLOSURE, dann AP28" (erledigt)
- Hinweis: Die AP27-Zeilen unten stammen aus dem Stand vor den Commits „AP27-CLOSURE: …" und wurden in AP34 nicht neu bewertet.

- Work package: **AP27 — Teststrategie, Regression und Quality Gates**
- Status: **IN_PROGRESS** <!-- NOT_STARTED | IN_PROGRESS | BLOCKED | COMPLETE -->
- Vorgaenger AP26: **COMPLETE — mit akzeptiertem Risiko (COMPLETE_WITH_ACCEPTED_RISK)**; AP26 Closure: **PASS_WITH_WAIVER (AP26-WAIVER-01, 2026-09-15)** — kein uneingeschraenktes PASS
- **WAIVER / ACCEPTED_RISK: AP26-WAIVER-01 = ACTIVE** · OA-11: **DEFERRED_ACCEPTED_RISK** · OA-12: **DEFERRED_ACCEPTED_RISK** · SEC-04 / C26-33: **technisch offen** · SEC-06 / C26-34: **technisch offen** · Owner: **Operator / Deployment** · Frist: **vor Production Go-Live, spaetestens AP30 Release-Candidate-/Pre-Launch-QA-Gate (was frueher eintritt)** · Details SECURITY-CONTRACT §18.4
  > AP26 contains explicitly accepted operational security debt.
  > OA-11 and OA-12 remain unresolved and must be remediated before production go-live.
  > Their waiver releases AP27 but does not constitute technical remediation.
- Predecessor: **AP26 COMPLETE_WITH_ACCEPTED_RISK / AP26-CLOSURE PASS_WITH_WAIVER (AP26-WAIVER-01)** · AP23/AP24/AP25 COMPLETE / Closure PASS
- Last completed task: **PT27.5 (PASS, 2026-09-15)**
- Last completed PT: **PT27.5 (PASS, 2026-09-15)**
- Next task: **PT27.6**
- AP26: **COMPLETE (COMPLETE_WITH_ACCEPTED_RISK, AP26-WAIVER-01)** · PT26.1: **PASS** · PT26.2: **PASS** · PT26.3: **PASS** · PT26.4: **PASS** · PT26.5: **PASS** · AP26-CLOSURE: **PASS_WITH_WAIVER** (Messlauf 2026-09-15 ergab BLOCKED auf SEC-04, SEC-06, C26-33, C26-34; diese Gates bleiben technisch NICHT PASS)
- AP26-Security-Gates: Dependency Audit **0/0** · Secret Scan **0** · Image-Policy **PASS** (Backend-Rest §17.4 akzeptiert) · CI-Jobs `security`, `security-runtime` **angelegt, auf GitHub noch nicht gelaufen**
- Operator-Rotation offen: **SendGrid-Schluessel (OA-11) — weiterhin nicht rotiert und im laufenden Produktions-Backend-Image eingebacken; DEFERRED_ACCEPTED_RISK (AP26-WAIVER-01), vor Livegang zwingend**
- AP27: **IN_PROGRESS** · Predecessor: **freigegeben durch AP26-WAIVER-01 (nicht durch technische Behebung)** · PT27.1: **PASS (2026-09-15)** · PT27.2: **PASS (2026-09-15)** · PT27.3: **PASS (2026-09-15)** · PT27.4: **PASS (2026-09-15)** · PT27.5: **PASS (2026-09-15)** · PT27.6: **NOT STARTED** · AP27-CLOSURE: **NOT STARTED**
- TESTING-CONTRACT: **current (PT27.5)** · Route-/SEO-Regression **76/76** (Wiederholung 76/76, Guards 4/4, 430 Heads, 301/404 x10, lastmod wahr) · Consent-E2E **11/11** (Wiederholung 11/11, Pre-Consent 0, Ablehnung 0, Widerruf wirksam, kein Puffer, Produktions-Property 0) · E2E-Kernjourneys **15/15** (Wiederholung 15/15, 0 flaky) · Shopify-Outbound **OWNER_BOUND (CTC-14)** · Unit **379/379** · Component **250/250** · Server **470/470** (Node 18; `pt08-2-i18n` 12/12 unter Node 22) · Integration **16/16** · Integration-HTTP **12/12** · Guards **9/9** · Provider-Side-Effects **0** · CI-Reichweite der Tests: **nicht erreicht** (quality rot ab Lint, D-12, Branch ohne Laeufe)
- Frueherer PT27.1-Start-Gate-Lauf (2026-09-15, 2x `BLOCKED_PREDECESSOR`): **SUPERSEDED_BY_AP26_RISK_WAIVER** — kein Produkt-/Code-Failure,
  kein AP27-Code/-Test geschrieben; PT27.1 startet frisch aus dem aktuellen Working Tree.
- AP28: **NOT STARTED**
- SECURITY-CONTRACT: **current (AP26-CLOSURE §18 + AP26-WAIVER-01 §18.4)** · HSTS: **produktionsreif im Repo, live nicht aktiv (AP31 Operator-Check)** · CSP: **durchgesetzt in Produktion (Repo), live nicht aktiv (OA-4/OA-7)** · CSP-Monitoring: **NOT_AVAILABLE (kein Report-Empfaenger)**
- AP25: **COMPLETE** · AP25 Closure: **PASS (2026-09-15)** · PT25.1: **PASS** · PT25.2: **PASS** · PT25.3: **PASS** · PT25.4: **PASS** · PT25.5: **PASS**
- PERFORMANCE-CONTRACT: **CURRENT (AP25-CLOSURE, §30)** · Performance Baseline: **CURRENT** · Mobile Lab: **PASS** · Desktop Lab: **PASS**
- LCP: **WITHIN BUDGET** · CLS: **WITHIN BUDGET** · INP: **TRUTHFULLY CLASSIFIED** (INP_FIELD NOT_AVAILABLE, INP_LAB NOT_CLAIMED_AS_FIELD) · TTFB: **WITHIN BUDGET** · FIELD_METRICS: **NOT_AVAILABLE**
- SSR: **PASS** · Hydration: **PASS** · JS Budget: **PASS** · CSS Budget: **PASS** · Image Budget: **PASS** · Font Budget: **PASS**
- Consent Network Gate: **PASS** · Accessibility Regression: **0** · Preview Isolation: **PASS** · Decision Locks: **CURRENT (18/18)**
- Vorheriges AP: AP24 — Accessibility / WCAG **COMPLETE**
- Decision Locks: **18/18 LOCKED**
- WCAG 2.2 AA: **QUALITY TARGET** (keine Zertifizierungsbehauptung)
- Semantics / Keyboard / Focus / Contrast / Media / Reduced Motion: **PASS**
- jsx-a11y: **PASS** · Axe serious/critical: **0** · Dynamic State Coverage: **PASS**
- Screenreader Checklist: **current** · Manuelle Ausfuehrung: **NOT_RUN_ENVIRONMENT**
- ACCESSIBILITY-CONTRACT: **current**
- PT20.1: **PASS** · PT20.2: **PASS** · PT20.3: **PASS** · PT20.4: **PASS** ·
  AP20 Closure: **PASS (CORP 40/40 · C20 50/50, 2026-09-08)**
- PT19.1: **PASS** · PT19.2: **PASS** · PT19.3: **PASS** · PT19.4: **PASS** ·
  PT19.5: **PASS** · AP19 Closure: **PASS (RES 40/40 · C19 50/50, 2026-09-02)**
- AP15 Closure: **PASS (EPI 40/40 · C15 50/50, 2026-09-01)**
- AP16: **COMPLETE (BEF 40/40 · C16 50/50, 2026-09-01)**
- AP17: **COMPLETE (ART 40/40 · C17 50/50, 2026-09-01)**
- AP18: **COMPLETE (EVT 40/40 · C18 50/50, 2026-09-01)**
- AP19: **COMPLETE (RES 40/40 · C19 50/50, 2026-09-02)**
- AP20: **COMPLETE (Closure PASS, 2026-09-08)** — About, Contact, Support und Legal fertig;
  unabhaengiger finaler Gate neu gemessen: CORP-01..40 PASS, C20-01..50 PASS, DoD 54/54.
  Details siehe PT20.1–PT20.4-Eintraege und Contract §13 unten.
- PT27.5: **PASS (2026-09-15)** — SEO-/Route-Regression (breiter Lauf). **`npm run test:seo:regression` 76/76**,
  Wiederholung 76/76, `retries: 0`, 0 flaky: Guards `check:routes`, `check:search-index`, `check:seo`, `check:befunde-seo`
  gruen, dann frischer Produktionsbuild (eigenes Verzeichnis, CSP durchgesetzt) mit den Alt-Specs `url-smoke` (50),
  `seo-head` (9), `sitemap` (1) und der neuen `pt27.5-seo-matrix` (16). Quelle: Route Registry, keine Zahl hart kodiert.
  **200:** 43 Pfade x10 mit vollstaendigem Head (lang, Title/Description ohne Key-/Platzhalter-Leak, Canonical = og:url,
  oeffentlicher Host). **301:** 30 Redirects x10 + locale-los + HEAD, ein Hop; Browser: Query bleibt, Fragment clientseitig.
  **404:** alle Familien x10 inkl. Events/Consumer/Epigenetik/Befund/Service/Artikel/Legacy, ohne Canonical/hreflang/og:url.
  **hreflang** x10 + x-default de fuer alle indexierbaren Routen. **Legal** noindex, nofollow x10, nicht in Sitemap/Suche,
  keine Alternates. **Consumer 3x10** und **Epigenetik x10** (Hub, 3 Vertiefungen, 6 Befunde; Guard 60/60) PASS.
  **lastmod** nur fuer 60 Artikel-URLs = `datePublished`, differenziert, keine Zukunft; 330 bewusst ohne. **Drift:** Sitemap =
  Registry, Suchziele x10 erreichbar. Befunde PT275-F1 (keine Self-Tests fuer check:routes/check:search-index), PT275-F2
  (`sitemap.spec` kodiert 390), PT275-F3 (eine Laengenwarnung), PT275-F4 (nicht in CI) → PT27.6. Handoff TESTING-CONTRACT §19.
  **PT27.6 nicht gestartet, AP28 NOT STARTED. 0 Commits.**
- PT27.4: **PASS (2026-09-15)** — Consent-/Tracking-E2E (Fast-Delta aus Handoff PT27.3). **`npm run test:e2e:consent`
  11/11**, Wiederholung 11/11, `retries: 0`, 0 flaky; Unit-Guards Consent/Tracking 103/103. Build wie Preview
  (`VITE_APP_ENV=preview`, Preview-Container `GTM-PT274PRV`) plus synthetisch deklarierter Produktions-Container `GTM-PT274PRD`,
  GA4 leer. **Netz-Isolation:** jede Google-/Marketing-Anfrage beobachtet und per `context.route` mit Stub beantwortet —
  **Produktions-Property-Verunreinigung 0**. **Pre-Consent 0** (6 Seiten, 3 Sprachen, SPA, Interaktion; kein
  dataLayer/Speicher). **Ablehnung 0** trotz Navigation, Anfrage 202 und Reload. **Zustimmung:** genau 1 `gtm.js` mit
  Preview-Kennung, Produktionskennung 0, `collect` 0; nur Analyse → Werbesignale denied. **Widerruf:** Reload, Speicher
  leer, danach 0. **Konversion:** `contact_submit` erst nach DB-Persistenz (Antwort angehalten), genau 1, ohne Parameter;
  503 → 0. **Kein Puffer** bewiesen. **Seitenaufruf:** Erstladen App 0 (Container zaehlt), Query-Wechsel 0, je SPA genau 1.
  **PII 0.** Outbound nur Domain nach Zustimmung, kein Kauf-Ereignis. **Befunde:** PT274-F1 (deklarierter
  Produktions-Container im Preview-Bundle eingebettet, nur zur Laufzeit unterdrueckt) und PT274-F2 (GA4-Kennung wird in
  Vorschau mit eigenem Container durchgereicht) — Konfigurationsrisiken, Owner AP23/Operator, Code nicht geaendert;
  PT274-F3 TB-05 als veraltete Tests eingeordnet (PT27.6). Initial-Pageview und `collect` im echten Container bleiben
  Operator-Evidenz. Handoff TESTING-CONTRACT §16. **PT27.5 nicht gestartet, AP28 NOT STARTED. 0 Commits.**
- PT27.3: **PASS (2026-09-15)** — E2E Kernjourneys (Fast-Delta aus Handoff PT27.2). **`npm run test:e2e:core` 15/15**,
  Wiederholung 15/15, `retries: 0`, 0 flaky: frischer Produktionsbuild je Lauf (Identitaet geprueft), durchgesetzte CSP,
  Backend `APP_ENV=preview` mit temporaerer DB/Ablage, Provider-Variablen leer. Beweismuster: Journey-Antwort im Browser
  angehalten, bis die DB den Vorgang zeigt — vorher keine Erfolgsmeldung. **B2B** Diagnostik → Service → CTA → Validierung
  (0 Requests) → Lead vor Erfolg, Ereignisfolge, `DRY_RUN` ehrlich; 503-Fehlerpfad ohne Erfolg/Lead. **Epigenetik** Hub →
  Panel → Musterbefund → Inquiry, Kontext locale/source/panel, UI „sicher gespeichert“ statt „weitergeleitet“. **Consumer**
  Bestellanfrage als Inquiry, Referenz = DB = sichtbar, kein Kauf, kein Shop-/Checkout-Link; **Shopify-Outbound OWNER_BOUND**
  (CTC-14, keine Domain im Repository). **Lead-Magnet** Gate → Anspruch vor Erfolg → echte ZIP (Groesse + SHA-256), Token
  manipuliert 403, kein Bypass. **Support** Validierung, PDF-Anhang byte-gleich unter opaker Ablage-ID. **Sprachwechsel** 6
  Familien inkl. Legal, x10 ohne Redirect. **Suche** Tastatur, 0 tote Treffer, 0 Registry-Drift. **Befund PT273-F1 (FIXED):**
  Consumer-Erfolg zeigte nie die Vorgangsnummer (`consumerOrder.ts` las `orderReference`/`status` statt Envelope
  `reference`/`state`, AP22-Drift wie SEC-20) → minimal behoben, Altformat lesbar, Unit +2 (unit 379/379, component 250/250
  unter Shell `NODE_ENV=production`). PT273-F2 (400-`fieldErrors`-Drift, Owner AP21/AP22) nur dokumentiert. Laeufe 1/2 rot
  durch deterministische Testannahmen + F1, alle Ursachen belegt. Artefakte 0 Adressen/Tokens. Handoff TESTING-CONTRACT §13.
  **PT27.4 nicht gestartet, AP28 NOT STARTED. 0 Commits.**
- PT27.2: **PASS (2026-09-15)** — Integration Tests (Fast-Delta aus Handoff PT27.1). **Harness**
  `server/lead-foundation/testing/integration-harness.js`: echter `server.js` im Testprozess, temporaere SQLite, echte
  Adapter; nur der SendGrid-Transport geskriptet, Client/HTTPS gesperrt und gezaehlt, Provider-Env explizit gesetzt.
  **`npm run test:integration` 16/16:** Lead-Pipeline 7 (Validierung vor Persistenz, Persistenz vor Transport ueber zweite
  Verbindung, Kontext, Idempotenz/409, 503 → RETRY_PENDING → Recovery nach `available_at` → derselbe Lead eine Zustellung,
  ETIMEDOUT → RECONCILIATION_REQUIRED ohne Replay, 400 → FAILED_TERMINAL mit Lead), Gated Entitlement 7 (DB-Bindung,
  Hash-only, ASSET_MISMATCH gegen zweites reales Asset, fremder Anspruch, 410/403/410, Rotation, Pfad-Abwehr, Token weder in
  DB noch Log), preview-isolation 2. **`npm run test:integration:http` 12/12** (Playwright nur `request`, frischer Build je
  Lauf mit Identitaetspruefung): SSR-Head 7 Routentypen x de/en/cs, 33 x 301 ein Hop, 8 x 404, ausgelieferte Sitemap
  byte-gleich Registry-Ausgabe, 78 hreflang-Ziele. **Provider-Side-Effects 0.** Regression Projekt `server` 470/470 (Exit 1
  nur TB-02). **Befund PT272-F1:** Download-Ablehnungslog echot die vom Client gesendete `assetId` (bis 64 Zeichen) — kein
  Server-Pfad/Token, Owner Security, Produktcode nicht geaendert. Testannahme zunaechst falsch (Pfad als Server-Leak
  gewertet), per Diagnose korrigiert. Handoff TESTING-CONTRACT §10. **PT27.3 nicht gestartet, AP28 NOT STARTED. 0 Commits.**
- PT27.1: **PASS (2026-09-15)** — Unit/Component Tests, einmalige bounded Discovery fuer AP27. **Befund:** die seit AP22 als
  „vorbestehend“ gefuehrten 233 roten src-Tests (`React.act is not a function`) waren Umgebung, nicht Code — Shell
  `NODE_ENV=production` laedt Reacts Produktionsbuild; ohne Variable 590/590. **Fix:** `vitest.config.ts` setzt
  `NODE_ENV=test` und fuehrt drei Projekte `unit`/`component`/`server` (Include-Menge 101 Dateien identisch geprueft);
  Scripts `test:unit`, `test:component`, `test:server`, `test:guards` (die neun CI-Guards). **Neu (46 Tests):**
  `src/routing/routeResolution.test.ts` 16 (Locale x10 fuer 43 Pfade, Segmente, Shopify-only, 30 Redirects kettenfrei,
  Sitemap/Suche = Registry), `src/lib/i18nSchema.ts` + Test 12 (Drift-Erkennung aus dem G4-Guard herausgeloest, Guard-Ausgabe
  vor/nach identisch, Self-Test gruen), `src/components/ui/LanguageSwitcher.test.tsx` 9,
  `server/lead-foundation/testing/crm-test-double.js` + Test 9 (deterministischer Double ueber die echte Zustellgrenze).
  **Gate:** unit 377/377 und component 250/250 unter Node 22 mit absichtlich gesetztem `NODE_ENV=production`; server 456/456
  (Node 18) + `pt08-2-i18n` 12/12 (Node 22); `test:guards` Exit 0; `tsc -b` 0; eslint/Prettier Write Set sauber.
  **Baselines TB-02..07** klassifiziert (TESTING-CONTRACT §5), u. a. Server-Deps fehlen im CI-Job `quality` (D-12) und
  `quality` rot ab Lint → Tests in CI nicht erreicht (PT27.6). Kein Browser-/Visual-Lauf, keine Provider-Side-Effects,
  keine Snapshot-Baseline geaendert, kein Test geskippt. Handoff TESTING-CONTRACT §8. **PT27.2 nicht gestartet, AP28 NOT
  STARTED. 0 Commits.**
- AP26-WAIVER-01: **ACTIVE (2026-09-15)** — bewusste Risikoakzeptanz durch Auftraggeber/Product Owner fuer den Relaunch-Fortschritt.
  Accepted risks: OA-11 (SendGrid-Rotation / credential-tragendes Produktions-Image) und OA-12 (Preview/Production SendGrid- und
  `APP_ENV`-Trennung), Status **DEFERRED_ACCEPTED_RISK**. **Technical remediation performed: NO.** SEC-04/C26-33 und SEC-06/C26-34
  bleiben technisch offen; Security-Befunde, Tests und Risikoregister unveraendert. Owner Operator / Deployment. Release effect: AP27 may
  proceed. Remediation deadline: before production go-live / AP30 release candidate gate at latest. No false-ready: YES.
  AP26-Status daraus: COMPLETE (COMPLETE_WITH_ACCEPTED_RISK), Closure PASS_WITH_WAIVER. Keine Code-, Test- oder Secret-Aenderung.
  "AP26 contains explicitly accepted operational security debt. OA-11 and OA-12 remain unresolved and must be remediated before
  production go-live. Their waiver releases AP27 but does not constitute technical remediation."
- AP26-CLOSURE: **BLOCKED (2026-09-15) → PASS_WITH_WAIVER durch AP26-WAIVER-01** — unabhaengige Neuvermessung, kein PT-PASS uebernommen, kein Produktcode geaendert.
  **Repo/Build/Image gruen:** Server 447/447 (Security verbose 69/69), src nur vorbestehende 233 `React.act`; Audit Root 0 / Server 0;
  gitleaks 452 Commits 0; Trivy Artefakte 0; Bundle 0; Images aus Repo gebaut: Frontend 0 Befunde, Backend Policy PASS (§17.4),
  `USER node`, kein npm, keine `/app/.env`; Container-Smoke CSP enforced, kein `X-Powered-By`, 400/202/403/415; Budget 24/24;
  pt26.1 5/5, pt26.2 5/5, pt26.3 3/3, pt25.2 8/8, pt23.1 9/11 und CI-Specs 100/101 nur vorbestehend. **Live-Blocker (read-only):**
  laufendes Produktions-Backend-Image enthaelt `/app/.env` mit nicht rotiertem SendGrid-Schluessel (SEC-04/C26-33, OA-11); Preview
  nutzt denselben Schluessel, nur `DRY_RUN=true` (SEC-06/C26-34, OA-12). Weitere Operator-Aktionen: OA-1, OA-4, OA-5, OA-8, OA-14,
  OA-16, OA-17. CI-Jobs `security`/`security-runtime` lokal reproduziert, auf GitHub nicht gelaufen. SECURITY-CONTRACT §18.
  **AP26 nicht COMPLETE, AP27 nicht freigegeben und nicht gestartet. 0 Commits.**
- PT26.5: **PASS (2026-09-15)** — Security QA und CI-Gates. **Audit:** Root-Laufzeit 9 (5 high: http-proxy-middleware, path-to-regexp,
  react-router(-dom), picomatch) und Server 7 (4 high: express/path-to-regexp, axios, form-data) → `npm audit fix` ohne `--force`,
  semver-kompatibel → 0/0 (SEC-38). **Secrets:** gitleaks v8.30.1 Historie 0 (2 Fehlalarme per Fingerprint), Trivy-fs/Artefakte/Images 0;
  Host-`server/.env` 644 → OA-16. **Images (gebaut, Trivy 0.74.0):** Frontend vorher Dev-Baum + root (SEC-39) → 0 Befunde, `USER node`,
  ohne npm; Backend vorher `node:20` 71 C / 1269 H → `node:22-bookworm-slim`, `USER node`, 4 C / 52 H ohne Fix akzeptiert (§17.4, Review
  2026-10-15, SEC-16 FIXED); Container-Smoke PASS. **CI:** additive Jobs `security` und `security-runtime`, Scanner gepinnt, bestehende
  Jobs unveraendert; Scripts `security:audit|secrets|test`. **Eigene Regressionen gefunden und behoben (SEC-40):** Epigenetik-Konversion
  bei retrybarer Ablehnung, AP23-CSP-Guard auf altem Pfad. **SEC-21 FIXED:** `bypassCSP` in 33 axe-Configs (CSP-Suiten ohne Bypass).
  **Umgebung:** Shell `NODE_ENV=production` liess `npm audit fix` Dev-Abhaengigkeiten entfernen; mit `npm ci --include=dev --ignore-scripts`
  repariert, Lockfiles hash-gleich, Caches erhalten. **Gate:** tsc 0; Server 447/447; src 233 rot = nur `React.act` (vorbestehend,
  Versionen gleich); Security-Vertragstests 73/73 + 54/54; AP25-Budget statisch PASS; e2e pt26.1 5/5, pt25.2 8/8, pt26.2 5/5, pt26.3 3/3,
  pt23.1 9/11 (vorbestehend), CI-Specs 99/101 (search-modal vorbestehend, Navigation-Flake: dreifach 96/96), pt21.2 7/8 (Kontrast
  vorbestehend, SEC-43 → AP27); eslint 6 / Prettier 34 nur Nicht-AP26-Dateien (SEC-42). **Dateien:** `package.json`, `package-lock.json`,
  `server/package-lock.json`, `Dockerfile`, `server/Dockerfile`, `.github/workflows/ci.yml`, `.gitleaksignore` (neu),
  `playwright.config.ts` + 32 `e2e/*.config.ts`, `src/components/epigenetics/EpigeneticsInquiryForm.tsx`,
  `src/lib/trackingTaxonomy.test.ts`, `src/lib/analyticsIsolation.test.ts`, `building-docs/SECURITY-CONTRACT.md` (§17, SEC-38..43,
  OA-16/17), `building-docs/DEPLOYMENT-CONTRACT.md`, `building-docs/RUNTIME-CONTRACT.md`, State. **AP26-CLOSURE nicht gestartet,
  AP27 nicht gestartet. 0 Commits.**
- PT26.4: **PASS (2026-09-15)** — CRM, Queue, Secrets und Integration Security. **Fast-Delta:** Eingang Handoff PT26.3 §13.3; Drift
  festgestellt: Index zwischenzeitlich vollstaendig durch Dritte gestaged (Inhalt PT26.1–PT26.3 intakt). **Secrets:** Arbeitsbaum + 514 Commits
  0 hochspezifische Treffer (Muster je Familie mit Selbsttest), nie `.env` versioniert, Repo-Build-Kontexte 0 Env-/DB-Dateien (Wegwerf-Build),
  Client-Bundles ohne Server-Secrets. **Kritisch (Operator):** laufendes Produktions-Backend-Image `01polaris-backend` enthaelt `/app/.env`,
  Schluessel-Hash = Laufzeit (SEC-29 → Rotation OA-11); Preview teilt den Produktionsschluessel, Schutz nur `DRY_RUN=true` (SEC-30 → OA-12);
  gegatetes ZIP live frei abrufbar (200) und im oeffentlichen Repo versioniert (SEC-34 → OA-14). **Behoben:** Lease-Ablauf stellte blind neu
  zu → Klaerung (SEC-31); alle 7 Adapter machten `ETIMEDOUT`/`ECONNRESET` wiederholbar → unbekannt/Klaerung (SEC-32); Teilzustellung bei
  Support/Consumer-Order/ROI wiederholte angenommene Mails → `sendEach`/Klaerung (SEC-33); Trockenlauf setzt keinen Schluessel mehr, Befund
  `DRY_RUN_WITH_PROVIDER_CREDENTIAL` (SEC-30 Repo-Teil). Webhooks NOT_APPLICABLE (SEC-36), Backup-Grenze nicht oeffentlich (SEC-37, AP28).
  Least Privilege §16.4 (SendGrid extern nicht pruefbar → OA-13). **Tests:** `integration-security.test.js` 6/6,
  `preview-isolation.endpoint.test.js` 2/2, `secret-hygiene.test.js` 7/7, Lease-Tests angepasst, `vitest run server` 447/447 (32 Dateien).
  **Dateien:** `server/lead-foundation/{repository,crm-delivery,environment}.js`, `server/server.js`,
  `server/{contact-lead,consumer-order,content-download,epigenetics-inquiry,practice-order,roi-report,support-case}.js`,
  `server/lead-queue.test.js`, `server/lead-foundation/lead-foundation.test.js`, `server/integration-security.test.js` (neu),
  `server/preview-isolation.endpoint.test.js` (neu), `server/secret-hygiene.test.js` (neu), `building-docs/SECURITY-CONTRACT.md` (§16, SEC-29..37,
  OA-11..15), `building-docs/LEAD-DELIVERY-CONTRACT.md`, State. **PT26.5 nicht gestartet, AP27 nicht gestartet. 0 Commits.**
- PT26.3: **PASS (2026-09-15)** — API- und Formular-Security. **Fast-Delta:** Eingang Handoff PT26.2 §13.2; gelesen nur
  Write-Set (server.js, Journey-Slices, api-contract, Repository-Hash, Entitlements, betroffene Clients). **Endpoint-Inventar:** 7 POST-
  Journeys + GET Einloesen (§6.1); `/api/early-access` nicht im Repo (SEC-17 → OA-9). **Befunde und Fixes:** Parser lief global mit
  10 MB VOR dem Limiter → Limiter → 415 → Routengrenze 64 KB / Support 14,0 MB → nur JSON-Objekt (SEC-14 FIXED); CORS-Default
  `localhost` → nur konfigurierte Origins (SEC-12 FIXED, Env OA-5); kein Origin-Modell → Fetch-Metadata-Guard 403 + JSON-/Key-Pflicht,
  kein Token (Modell ohne Cookies, SEC-25 FIXED); Key still auf 200 gekuerzt → Format-Pruefung (SEC-24 FIXED); \*\*Support: gleicher Key
  - gleich benannte/grosse, andere Datei ueberschrieb die Datei des Originalvorgangs** → Inhalts-Hash, `wx`, Aufraeumen (SEC-23 FIXED);
    **SEC-20 FIXED:\*\* Gate- und Epigenetik-Client lesen das Envelope (vorher jeder Vorgang als Fehler; Epigenetik verwarf den Key →
    Duplikat-Leads beim erneuten Absenden). Download-Token im nginx-Access-Log → Snippet `deploy/nginx/polarisdx-download-log-redaction.conf`
  - nginx-Test, Aktivierung OA-8 (SEC-26). Akzeptiert: Kuerzen statt Ablehnen (SEC-27). **Tests:** `api-security.endpoint.test.js` 16/16,
    nginx-Redaction 1/1, `journeyEnvelope.test.ts` 5/5, `vitest run server` + Client 437/437 (30 Dateien), `e2e/pt26.3.spec.ts` 3/3,
    PT26.2 5/5, PT26.1 5/5 (Limiter-Erwartung begruendet angepasst), `epigenetics-inquiry` + `befunde-navigation` mit Envelope-Mocks 4/6
    (2 rot identisch im A/B gegen Build vor PT26.3 → vorbestehend, SEC-28/AP27). **Dateien:** `server/server.js`, `server/support-case.js`,
    `server/lead-foundation/api-contract.js`, `src/api/contentDownload.ts`, `src/api/epigeneticsInquiry.ts`,
    `src/components/epigenetics/EpigeneticsInquiryForm.tsx`, `deploy/nginx/polarisdx-download-log-redaction.conf` (neu),
    `server/api-security.endpoint.test.js` (neu), `server/download-log-redaction.nginx.test.js` (neu), `src/api/journeyEnvelope.test.ts`
    (neu), `server/ap22-closure.test.js`, `e2e/pt26.3.config.ts` (neu), `e2e/pt26.3.spec.ts` (neu), `e2e/pt26.2.spec.ts`,
    `e2e/pt26.1.spec.ts`, `e2e/epigenetics-inquiry.spec.ts`, `e2e/befunde-navigation.spec.ts`, `building-docs/SECURITY-CONTRACT.md`,
    `building-docs/BACKEND-API-CONTRACT.md`, State. **PT26.4 nicht gestartet, AP27 nicht gestartet. 0 Commits.**
- PT26.2: **PASS (2026-09-15)** — CSP und Legacy-/Third-Party-Bereinigung. **Fast-Delta:** Eingang Handoff PT26.1 §13; keine
  Rediscovery. **Vorher:** Report-Only ohne Empfaenger, `unsafe-inline`/`unsafe-eval`, `https:` in 6 Direktiven, 3 veraltete Origins.
  **Gemessen:** Bundle/SSR/GTM-Container (Prod + Preview, einmal lesend abgerufen)/Google-Tag ohne `eval` und Inline-Skript; unter
  strikter Policy 156 `style-src-attr`-Verstoesse (SSR-`style`-Attribute aus 16 Komponenten); Zustimmung mit echtem Container fragt
  nur `gtm.js`, `gtag/js`, `region1…/g/collect` an (Collect lokal abgebrochen). **Umgesetzt:** einzige Quelle
  `src/security/contentSecurityPolicy.ts`; Produktion **durchgesetzt** (Dev Report-Only, Rueckfall `POLARIS_CSP_MODE=report-only`);
  Allowlist 2 Origins (GTM `script-src`, `region1.google-analytics.com` `connect-src`); entfernt `https:`, `unsafe-eval`, Skript-
  `unsafe-inline`, `ssl.google-analytics.com`, Google Fonts, `www.google-analytics.com`; `<style>` per SHA-256; `form-action 'self'`,
  `frame-src 'none'`; kein `report-uri` (kein Empfaenger, kein Monitoring-Claim). **Tests:** Guard + Chat-Guard 21/21,
  `e2e/pt26.2.spec.ts` 5/5 (Test 5 zusaetzlich 5/5 wiederholt), PT26.1 5/5, PT25.2 8/8, PT23.1 9/11 (2 rot identisch unter
  Report-Only → vorbestehend), CI-Specs 100/101 (`search-modal` identisch unter Report-Only → vorbestehend). **Befunde:** SEC-13
  FIXED; SEC-18 `style-src-attr` ACCEPTED_TEMPORARILY (AP27); SEC-19 kein Report-Empfaenger (AP28/AP32); **SEC-20 Gate-UI liest
  `accepted`/`downloadUrl`, Server liefert AP22-Envelope → Gate zeigt Fehler (funktional, vorbestehend, Owner AP22/AP19, Eingang
  PT26.3)**; SEC-21 38 Nicht-CI-Suiten injizieren axe inline (PT26.5); SEC-22 Container/Property-Aenderungen (OA-7). **Dateien:**
  `src/security/contentSecurityPolicy.ts` (neu), `src/security/contentSecurityPolicy.test.ts` (neu), `server.ts`,
  `server/chat-removal.test.js`, `e2e/pt26.2.config.ts` (neu), `e2e/pt26.2.spec.ts` (neu), `e2e/pt26.1.spec.ts`, `e2e/pt25.2.spec.ts`,
  `building-docs/SECURITY-CONTRACT.md` (§8, §10–§15), `building-docs/NETWORK-ALLOWLIST.md`, State. **PT26.3 nicht gestartet, AP27
  nicht gestartet. 0 Commits.**
- PT26.1: **PASS (2026-09-15)** — Security Headers und Security-Baseline. **Discovery (einmalig):** Header-Quellen App/Backend/Host-nginx
  lokal und live (nur lesend) gemessen; Host-nginx beider Origins: TLS + HTTP→HTTPS, `X-Forwarded-For` angehaengt, **kein HSTS**,
  `server_tokens` an; Preview doppeltes `nosniff`. **Behoben (SEC-01..09):** statische Antworten (`/assets`, `/locales`,
  robots, favicon) hatten **keinen** Security-Header → Baseline-Middleware vor `express.static`; Backend `X-Powered-By: Express`
  (live Prod + Preview) aus; API ohne `Cache-Control` → `no-store`; Parser-/Groessenfehler lieferten ohne `NODE_ENV` Express-HTML
  **mit Stacktrace und Dateipfaden** → JSON-Fehler ohne Interna, JSON-404; `X-XSS-Protection: 0`; Permissions-Policy 5 Features
  (0 Verwender); SSR-500 `no-store`. **HSTS:** Owner Reverse Proxy, `deploy/nginx/polarisdx-hsts.conf` (`max-age=31536000`, ohne
  includeSubDomains/preload) produktionsnah nachgewiesen; Live-Aktivierung **AP31 Operator-Check**. **Tests:** `e2e/pt26.1.spec.ts`
  5/5 (TLS-nginx → SSR-Produktionsbuild → Backend: Matrix HTML 200/301/404, Asset, Locale, API 202/400/404/413/429, geschuetzt 200/403,
  HTTP→HTTPS, Forwarded-/Host-Spoofing, Limiter trotz gefaelschtem XFF), `server/security-headers.endpoint.test.js` 4/4,
  `vitest run server` 415/415 (Node 18), PT25.2 8/8, url-smoke 2/2. **Offen:** PT26.2 CSP (SEC-13), PT26.3 CORS-`localhost`-Origin,
  10-MB-Limit, `/api/early-access` ausserhalb des Repos (SEC-12/14/17), PT26.4/5 `server/Dockerfile` (SEC-16); Operator OA-1..6.
  **Dateien:** `server.ts`, `server/server.js`, `deploy/nginx/polarisdx-hsts.conf`, `server/security-headers.endpoint.test.js`,
  `e2e/pt26.1.config.ts`, `e2e/pt26.1.spec.ts`, `building-docs/SECURITY-CONTRACT.md` (neu), State. **PT26.2 nicht gestartet,
  AP27 nicht gestartet. 0 Commits.**
- AP25-CLOSURE: **PASS (2026-09-15)** — unabhaengige Neuvermessung, **kein PT-PASS uebernommen**, **kein Produktcode und kein
  Budget geaendert**. Frischer Produktionsbuild ueber das CI-Script (Node 22.23.2), **byte-identisch** zum PT25.5-Build. Budget-Gate
  `ci` **852/852** (Node 22), `lab` **888/888** (Node 18.20.8), statisch 24/24; Gegenproben Exit 1. Mobil gzip echtes Chrome LCP
  504–1.048 ms, desktop 100–224 ms, CLS ≤ 0,0043, TTFB ≤ 39 ms. Lighthouse 13.4.1 unkomprimiert mobil LCP 17/17 besser als PT25.1,
  gzip mobil simuliert 2.315–2.996 ms (5/17 > 2,5 s, Lantern, kein Budget), desktop 508–787 ms, 0 Provider in 204 Laeufen. Collector:
  Hydration-Ende mobil 6,7–9,4 s → 5,4–6,5 s, Long Tasks max 712 → 300 ms, Locale-JSON vor Hydration 14–30 → 3–12. Bilder: 0 ohne
  Dimensionen, 0 lazy LCP, 0 uebergross, 0 eager unter dem Falz ohne belegte Ausnahme; Consumer-Hero-Ablation: lazy ohne Byte-Gewinn.
  Fonts 0 extern, 1 Preload, Font-Swap-CLS 0,8152 → 0,0067. Kalt gzip FCP −240 bis −528 ms; **Wiederholungsansicht +200 bis +352 ms**
  (448–628 ms, Warm-CLS-Spitzen entfallen) — gemessener Trade-off, nicht budgetiert, AP27-Handoff. Suiten: PT25.5 8/8, PT25.2 8/8,
  PT25.3 9/9, PT25.4 8/8, AP24-Gate `pt24.6` 25/25 (Node 22), Breitensuiten 2 vorbestehende Testfehler klassifiziert
  (`search-modal`-Locator, `navigation`-Hydration-Race: Closure 20/20, PT25.3-Build 19/20), vitest 70/70, `check:seo` PASS.
  **Korrektur:** Messungen PT25.5/Closure liefen unter Node 18.20.8, nicht 20.19.6 (Vertrag §30.3). PERF-01..40 PASS, C25-01..50 PASS,
  False-Ready 0. Vertrag §30 konsolidiert. **AP26 NICHT gestartet. 0 Commits.**
- PT25.5: **PASS (2026-09-15)** — Performance-Budgets und CI-Gate. **Kein Produktcode geaendert.** **Budgets** aus 5 Gate-Aufrufen × 3
  verschraenkten Laeufen (Bytes/Anzahlen Streuung 0; Zeiten p90 LCP 72 / FCP 68 / TTFB 12 ms), PT25.1-Baseline und CWV-Grenzen
  abgeleitet (`scripts/perf/budgets.json`, Regeln Vertrag §29.3): Bytes +5 %, Anzahlen exakt, Zeiten LAB schlechtester Median +
  gemessene Streuung, CLS +0,006, CI-Zeiten = `WEB_VITAL_THRESHOLDS` (LCP 2.500 ms, CLS 0,1, TTFB 800 ms). Initial-JS-Budget
  164.778 B gzip (gemessen 156.931, PT25.1 169.433), CSS 99.490 B roh, groesstes Route-JS 36.711 B, Musterbefund-Route 25.196 B
  (PT25.1 118.721). **Gate** `scripts/perf/check-budgets.mjs` (statisch + 18 Routen × mobil gedrosselt/desktop, gzip-Proxy,
  fremde Hosts nicht aufloesbar, kein Consent, nichts abgesendet): `lab` 888/888, `ci` 852/852; Gegenproben PT25.1-/PT25.3-Build und
  zu knappes LCP-Budget → Exit 1 mit Meldung. **CI:** neuer Job `performance` in `.github/workflows/ci.yml` (andere Jobs
  unveraendert), Scripts `perf:budget:build`, `check:perf-budget`, `check:perf-budget:lab`. **Lighthouse** 13.4.1 LAB identity +
  gzip, 17 Routen × 2 × 3 = 204 Laeufe, 0 Provider; mobil gzip simuliert LCP 2.313–2.986 ms (6/17 > 2,5 s, Lantern; echtes Chrome
  552–1.056 ms). **Tests:** `e2e/pt25.5.spec.ts` 8/8 (SSR/SEO 18 Routen, Kerninteraktionen ohne Absenden, Event-Timing-Surrogat
  ≤ 136 ms, axe 24 Seiten, Responsive 390/768/1024/1440, AP23-Netz, schwere Daten), `e2e/pt25.2.spec.ts` 8/8, Breitensuiten 107/108
  (1 vorbestehend: `search-modal`-Locator vs. `RouteAnnouncer`, identisch auf PT25.1/PT25.3), vitest monitoring/seo 70/70 (Node 22);
  tsc/eslint/Prettier/`check:colors` sauber. **Dateien:** `scripts/perf/check-budgets.mjs`, `scripts/perf/budgets.json`,
  `e2e/pt25.5.config.ts`, `e2e/pt25.5.spec.ts`, `e2e/pt25.5-broad.config.ts` (neu), `.github/workflows/ci.yml`, `package.json`,
  Vertrag §29, State. **Uebergabe:** Vertrag §29.11 (CI-Job auf GitHub noch nicht gelaufen, knappe desktop-Zeitbudgets `lab`,
  Lighthouse-PREVIEW nach Deploy, Consumer-Hero-Ablation mobil, Warm-Profil nicht budgetiert). **AP25-CLOSURE nicht gestartet,
  AP26 nicht gestartet. 0 Commits.**
- PT25.4: **PASS (2026-09-15)** — Fonts und CSS. **Gemessen:** Font-Inventar 8 Routen × 390/1440 (ein Preload, keine externen
  Quellen, `latin-ext` nur pl/cs, `greek` nur Musterbefund); Fallback-Face `Inter Fallback` war auf Linux/ChromeOS wirkungslos
  (`local('Arial')` → Status `error`); `latin` endet mobil gedrosselt 165–308 ms NACH FCP. **Umgesetzt:** (1) Fallback als zwei
  Faces mit Arial-metrischen `local()`-Quellen (Arial/Liberation Sans/Arimo), Normal 107,12 % / 90,55 % / 22,4 %, Fett
  101,36 % / 95,7 % / 23,68 % — per gemessenem Layout-CLS aus fuenf Kandidaten gewaehlt (Font-Swap-CLS Schrift +2 s, Suite-Modus:
  Labor 0,8152 → 0,0067, Arial-Plattformen 0,0224 → 0,0067, keine Route schlechter). (2) App-Stylesheet inline im SSR-Kopf
  (`server.ts`, Fallback auf `<link>`): FCP kalt mobil −448 bis −512 ms, HTML +~17 KB gzip. (3) Render-Marke `rel="expect"` in
  `index.html`: B05-Wiederholungs-CLS 6/6 (0,23–0,42) → 0/6. **Trade-off:** Wiederholungsansicht mobil FCP +0,17 bis +0,25 s
  (absolut 480–564 ms). **Verworfen (gemessen):** `latin-ext`-Preload (kein CLS-Gewinn), Inline ohne Fallback-Fix (CLS 0,161).
  **Dateien:** `src/index.css`, `server.ts`, `index.html`, `scripts/perf/font-css-inventory.mjs` (neu),
  `scripts/perf/variant-compare.mjs`, `e2e/pt25.4.config.ts`, `e2e/pt25.4.spec.ts` (neu), Vertrag §28, State.
  Tests: `e2e/pt25.4.spec.ts` 8/8, `e2e/pt25.2.spec.ts` 8/8, `e2e/pt25.3.spec.ts` 9/9; tsc/eslint/Prettier/`check:colors` sauber.
  **Uebergabe:** Vertrag §28.9 (PT25.5-Budget-Input, offenes Delta; AP27: `/pl/`-Navigation 1440 an der Umbruchgrenze; Android/Roboto
  nicht gemessen). **PT25.5 nicht gestartet, AP26 nicht gestartet. 0 Commits.**
- PT25.3: **PASS (2026-09-14)** — Bilder und LCP-Medien. **Gemessen:** Bildinventar 17 Routen × 390/768/1440
  (`scripts/perf/image-inventory.mjs`); AVIF q60 gegen WebP q80 per PSNR (20–30 % kleiner, +1,5–2 dB).
  **Umgesetzt:** AVIF/WebP-Varianten mit Generator + Guard (`build:`/`check:article-images`), `ResponsivePicture`
  (`picture` als `contents`, native `width`/`height`, lazy als Standard), Artikel-Hero und erste Artikelkarte als einzige
  neue Vorrang-Bilder (PERF-B04), responsive Artikelbilder in Artikel, Artikelliste, Startseiten-Blog und Diagnostics
  (PERF-B10), Produktbild der B2B-Spray-Seite responsiv mit korrigierter Reservierung (`h-80`, native 618×931 — war bis
  zum Laden 0 × 0 px, CLS 0,0083/0,012). **Ergebnis:** Artikel-LCP mobil gedrosselt 1.620 → 1.076 ms, desktop 160 → 112 ms;
  Artikelliste desktop 176 → 132 ms; Spray desktop CLS 0,012 → 0; Bildbytes nach Scrollen z. B. Artikelliste 1440 px
  187 → 57 KB, Spray 100 → 16 KB; OG/JSON-LD unveraendert; visuell PSNR 37,5–47,6 dB und manuell gesichtet.
  **Gemessen ohne Aenderung:** Diagnostics-Hero `fetchpriority` (verschraenkt wirkungslos), Consumer-Heros, Logo.
  **PERF-B05 aufgeloest als Nicht-Bild-Befund:** Paint waehrend des Parsens + unten verankerte Hero-Dekoration → PT25.4.
  Tests: `e2e/pt25.3.spec.ts` 9/9, `e2e/pt25.2.spec.ts` gegen PT25.3-Build 8/8, beide Bild-Guards PASS, tsc/eslint/Prettier
  sauber. **PT25.4 nicht gestartet, AP26 nicht gestartet. 0 Commits.**
- PT25.2: **PASS (2026-09-14)** — Rendering, SSR und Hydration. **Umgesetzt:** (1) i18n-Uebergabe
  SSR → Client: der Server meldet die beim Render benutzten Namespaces und das `en`-Fallback-Delta
  (gemessen 0 fehlende Schluessel) als JSON-Datenblock; der Client hydratisiert nach diesen Namespaces
  statt nach allen 15 × (Sprache + `en`) = 30 Dateien, der Rest laedt im Leerlauf nach `load`.
  (2) Consumer-Seiten lazy (Kopf beim ersten Request ueber die Retry-Schleife, gegen frischen Server
  geprueft). (3) Musterbefund laedt im Browser nur die URL-Sprache (`loadBefundFamily`, `loadRoute`
  als Lazy-Fabrik), Server weiter alle zehn. (4) SSR-Warm-up nach `listen`. **Gemessen verworfen:**
  Namespace-Preloads (FCP/LCP schlechter, Schrift-Swap-CLS 0,161 auf `/de/contact`) und
  `react-dom/client` im Vendor-Chunk (FCP +284 bis +352 ms ohne Kompression, verschraenkte Ablation) —
  beides zurueckgenommen. **Laufzeitbefund:** Modul-`await` in dynamischen SSR-Chunks loest unter
  `tsx server.ts` nie auf (Hinweis AP28). **Gemessen:** Initial-JS 528,1 → 470,1 KB raw (165,5 → 152,4 KB gzip); Musterbefund-Route 115,9 → 23,4 KB gzip (+ ein Sprachchunk ~10 KB); Consumer aus dem Entry; Hydration-Ende mobil gedrosselt −2,5 s unkomprimiert / −0,9 s mit gzip bei FCP im Rauschbereich (verschraenkt); Server-TTFB verschraenkt ±1,7 ms; Kaltstart mit Warm-up gleich oder besser (Startseite 198 → 23 ms); Lighthouse LAB mobil FCP 11/11 besser; `D-29` geschlossen. Tests: `e2e/pt25.2.spec.ts` 8/8 gegen frischen
  Produktionsserver (Kaltstart-Kopf, 18 Routen SSR/i18n-Zustand, 404/Redirects, Hydration ohne Fehler und
  ohne Root-Fallback, nur SSR-Namespaces vor der Hydration, Suche/Menue/Sprache/Bestell-Modal/clientseitige
  Navigation, 0 Provider ohne Consent, axe serious/critical 0 + sichtbarer Fokus); Gegenprobe gegen den
  PT25.1-Build rot; `check:i18n`, `check:befunde` (Guard fuer `loadBefundFamily` erweitert),
  `check:befunde-seo` PASS; `tsc` app/server, eslint, Prettier sauber. **Uebergabe:** Vertrag §26, PT25.3
  bleibt unveraendert §23.2; PT25.4 bekommt den Schrift-Swap-Shift auf `/de/contact` als Voraussetzung fuer
  spaetere Namespace-Preloads. **PT25.3 nicht gestartet, AP26 nicht gestartet. 0 Commits.**
- PT25.1: **PASS (2026-09-14)** — Performance-Baseline, **kein Produktcode geaendert**. Gemessen gegen
  einen Produktionsbuild aus HEAD `48ca775` + Arbeitsbaum (LAB, `node_modules/.cache/pt25.1`, Port 3960,
  unkomprimierter Node-Origin) und gegen `preview.polarisdx.net` (Image `ap23-preview-20260911`, **ohne
  AP24**, nginx gzip). Routenmatrix 18 (14 Seitentypen + 404 + en + pl x2). Lighthouse 13.4.1 (Chrome for
  Testing 151): LAB 3 Laeufe je Route mobil+desktop, PREVIEW 1 Lauf; Collector (Playwright-Chromium 143)
  kalt/warm mit Hydration-, Long-Task-, LCP-/CLS-Quellen-, Bild- und Fontinventar. **PREVIEW mobil LCP
  2.031–2.933 ms, CLS ≤ 0,004, TBT ≤ 43 ms; LAB mobil LCP 4.852–6.273 ms (Kompressionsunterschied);
  desktop ≤ 1.191 ms.** HTTP 18/18 beide Umgebungen, SSR-Root ueberall gefuellt, 0 Hydration-Fehler,
  **0 Provider-Requests vor Consent**. `FIELD_METRICS = NOT_AVAILABLE`, INP nicht gemessen (nur
  gekennzeichnete Surrogate). Initial-JS 528,1 KB raw / 165,5 gzip, CSS 92,1 / 16,5. **Bottlenecks:
  P0 keiner; P1 PERF-B01 i18n-Wasserfall (30 Locale-JSON, 220 KB gzip vor Hydration), B02 Entry-Chunk
  (react-dom-client 172,8 KB an manualChunks vorbei, Consumer statisch), B03 Musterbefund-Chunks mit allen
  10 Locales (Route 115,9 KB gzip), B04 LCP-Bilder lazy (Artikel), B05 Warm-Navigations-CLS 0,18–0,29 nur
  im aktuellen Build (Ursache offen, bisektieren).** Write Sets PT25.2/25.3/25.4 in
  `PERFORMANCE-CONTRACT.md` §23. **PT25.2 nicht gestartet, AP26 nicht gestartet. 0 Commits.**
- AP24: **COMPLETE (Closure PASS, 2026-09-11)** — PT24.1–PT24.6 alle **PASS**, AP24-CLOSURE
  **PASS**. **AP25: NOT STARTED.**
- AP24-CLOSURE: **PASS (2026-09-11)** — unabhaengige Nachmessung, **kein PT-PASS uebernommen**,
  und zwar gegen einen **frisch gebauten Produktionsbuild** (Client + SSR, ausgeliefert mit
  `NODE_ENV=production`). Das ist der entscheidende Unterschied zu allen sechs PT-Laeufen: die
  liefen ausschliesslich gegen den Dev-SSR-Server. Die Closure prueft damit erstmals das, was
  wirklich ausgeliefert wird. **Ergebnis: 280/280 Zusicherungen gruen** (Semantik 118, Tastatur 41,
  Fokus 31, Kontrast 20, Medien 45, axe-Gate 25). **Dazu eigene Messungen mit eigenem Code, nicht
  mit den PT-Tests:** ein unabhaengiger `axe`-Lauf ueber **44 oeffentliche Routen** (WCAG
  2.0/2.1/2.2 A+AA) — **0 Verletzungen**; eine Strukturmessung ueber **27 Routen** — genau ein
  `main`, ein `banner`, ein `contentinfo` und eine `h1` auf **27/27**, dazu 0 namenlose
  Navigationen, 0 Heading-Spruenge, 0 redundante Rollen, 0 Click-Divs, 0 Felder ohne Label, 0
  Bilder ohne `alt`, 0 namenlose Grafiken im Accessibility-Tree, 0 tote `aria`-Verweise, 0
  doppelte Ids, 0 positives `tabindex`, 0 beim Laden belegte `role="alert"`; eine Fokus- und
  Tastaturmessung ueber **acht Flaechen** (Desktop, Mobil 390px, Tablet 834px, Deutsch, Polnisch,
  Franzoesisch) — **0 Tabziele ohne sichtbaren Fokus, 0 unter 3:1, 0 verdeckt**, und als Fallenmass
  die laengste Wiederholung desselben Knotens: **1** auf allen acht; eine Bewegungsmessung — 87
  bzw. 145 bzw. 114 bzw. 104 animierte Elemente werden unter `reduce` zu **0**, **ohne dass
  Inhalt verschwindet**; eine Medienmessung ueber acht Routen — 0 Bilder ohne `alt`, 0 namenlose
  Grafiken, 0 Icon-Bedienelemente ohne Namen, 0 Video/Audio/Autoplay/Karussell; und eine
  **x10-Strukturpruefung ueber ALLE zehn Sprachen** — genau ein `main` und eine `h1` auf 14/14,
  alle Strukturzaehler 0. **Zwei Meldungen der eigenen Heuristik wurden nachgesehen und als
  Fehlalarme des Messcodes bestaetigt**, nicht als Maengel der Anwendung: eine `figure` ohne Text
  ist das bewusst dekorative Artikel-Leitbild, eine `figure` ohne Ziffer ist der
  Kundenstimmen-Block mit Zitat und Namen. Ehrlichkeit gehoert in beide Richtungen — auch dahin,
  wo die eigene Messung uebertreibt. **Produktionsqualitaet:** `tsc` clean, `eslint .` 6
  vorbestehende Probleme mit **0 jsx-a11y** (drei eng begrenzte, jeweils begruendete
  Suppressions fuer fokussierbare Tabellen-Scrollbereiche — WAI-konform, keine Regel
  abgeschaltet), Unit-/Server-Suiten **614/614**, Farb-Guard, G4 i18n, G1 Routen, Shell-i18n,
  Design-System-Changelog, Meta-Quality und G3 SEO alle PASS, Prettier sauber, Produktionsbuild
  Client und SSR erfolgreich. **False-Ready-Audit sauber:** keine mehrfachen `main`, keine
  redundanten Rollen, kein globales `outline: none` (die zwei Treffer sind
  `focus-visible:outline-none` MIT Ersatzring), keine Farb-Alleinaussagen, keine als
  WCAG-Zertifizierung ausgegebene Automatik, AP25 nicht gestartet. **Ehrlich offen und
  ausdruecklich NICHT als PASS behauptet:** (1) **Die manuelle Screenreader-Pruefung ist
  `NOT_RUN_ENVIRONMENT`** — diese Maschine hat keinen Screenreader (Debian ohne Grafiksitzung,
  kein `orca`, kein AT-SPI-Bus). §39 des AP24-Arbeitspakets erlaubt genau das, solange nichts
  erfunden wird und automatisiert gegen manuell sauber getrennt ist; beides ist erfuellt.
  Vertrag §14 haelt die zwoelf Punkte mit Route, Zustand und Erwartung bereit, dazu den maschinell
  aufgenommenen Accessibility-Tree als Beleg — ausdruecklich als das, was er ist: er zeigt, WAS
  die Technik vorfindet, nicht WIE sie es vorliest (`A11Y-23`). (2) **Erfolgs- und
  Wiederholungszustand der Formulare** sind nicht im axe-Lauf; beide brauchen ein antwortendes
  Backend (`A11Y-22`). (3) Ein `best-practice`-Eintrag
  (`landmark-complementary-is-top-level` auf `/de/diagnostics`) bleibt bewusst stehen — kein
  WCAG-Kriterium, und die Alternative waere, ein benanntes `complementary` und damit einen
  Sprungpunkt aufzugeben. (4) `e2e/navigation.spec.ts` ist gegen einen Produktionsbuild
  gelegentlich flatterhaft: der Spec greift unmittelbar nach `page.goto()` zu, ohne auf die
  Hydration zu warten — in drei vollen Laeufen einmal rot, der Einzeltest 5/5 gruen, und das
  Verhalten direkt nachgemessen korrekt. **Zeitproblem des Tests, kein Produktfehler**; der Spec
  gehoert AP06 und geht als Uebergabe an AP27. **Kein bekannter WCAG-AA-Blocker in den geprueften
  Kernpfaden.** **Keine Zertifizierungsbehauptung:** 280 gruene Zusicherungen und 0
  axe-Verletzungen heissen „keine der geprueften Regeln verletzt", nicht „barrierefrei".
  **AP24 = COMPLETE. Next: AP25 (NOT STARTED, nicht gestartet).** **0 Commits.**
- PT24.6 Automatisierte Checks: **PASS (2026-09-11)** — der breite Gate steht, und er hat sich
  sofort bezahlt gemacht. **Der wichtigste Befund des ganzen Pakets kam aus diesem Lauf:** die
  weisse Hauptnavigation stand auf der Startseite und auf `/diagnostics` ueber einem HELLEN Hero.
  Per Pixelabtastung gemessener Untergrund `rgb(248,250,252)`, Kontrast **1,05:1** — im
  Bildschirmfoto ist die Navigation schlicht nicht zu lesen; `axe` meldete 16 Knoten `serious`.
  **Warum fuenf tiefe Durchgaenge das uebersehen haben:** PT24.3 hat den FOKUSRING dieser Links
  gemessen (weiss auf Navy-Versatz, einwandfrei), und die Kontrastmessung aus PT24.4 schliesst
  Elemente unter fixierten Ueberlagerungen aus — also ausgerechnet die Kopfzeile selbst. Tiefe
  ersetzt keine Breite, und genau dafuer ist dieser Task da. Behoben mit einem Schleier:
  `bg-brand-deep/75 backdrop-blur-sm` statt `bg-transparent` im unverscrollten Zustand — auf
  hellem Hero 6,15:1, auf dem Mintton 6,31:1, auf dunklem Hero optisch unauffaellig, weil es
  dieselbe Navy ist. **Fuenf weitere echte Kontrastbefunde** aus demselben Lauf behoben:
  Telefon- und Handlungslinks in `text-accent` (3,32–3,74:1) auf `accent-strong`, der ODR-Link im
  Impressum ebenso, ein Eyebrow in `accent-strong` auf Navy (**2,36:1**) auf `accent-on-dark`
  (6,94:1), und zweimal `gray-500` auf leicht getoenter Flaeche (4,28 bzw. **4,45:1** — Letzteres
  im Einwilligungspanel) auf `gray-600`. Daraus die Regel, die jetzt im Vertrag steht: **`gray-500`
  gilt fuer Weiss und slate-50, auf getoenten Flaechen `gray-600`** — der Token hat auf Weiss nur
  0,33 Punkte Luft. **Der Gate selbst:** `axe-core` gegen **44 oeffentliche Routen** im
  Ruhezustand, **17 dynamische Zustaende** (Mega-Menue, mobiles Menue, Suche leer/mit/ohne
  Treffer, Einwilligungsbanner und -Einstellungen, Sprachdropdown, FAQ, Bestell-Modal,
  Preis-Popover, Kontakt- und Bestellformular im Fehlerzustand, Resource Gate, Hash-Sprung,
  Kapitel-Aufklapper mobil, Musterbefund-Wechsler), **vier Sprachen** (de/en/pl/fr, je 14 Routen)
  und **mobil bei 390px** — ueberall **0 Verletzungen**, `serious`/`critical` **= 0**. Die
  Routenliste zieht der Test aus der laufenden Sitemap, damit keine neue Route still am Gate
  vorbeilaeuft, und **der Gate prueft sich selbst**: eine Zusicherung baut einen Kontrastfehler
  ein und verlangt, dass `axe` ihn meldet — ohne sie waere ein Gate, der gar nicht laeuft, von
  einem sauberen Ergebnis nicht zu unterscheiden. **Triage ausserhalb von WCAG:** genau ein
  `best-practice`-Eintrag (`landmark-complementary-is-top-level` auf `/de/diagnostics`) — bewusst
  belassen, weil die Alternative waere, das benannte `complementary` ganz aufzugeben und damit
  einen Sprungpunkt zu verlieren; eine Zusicherung haelt den Bestand fest, damit ein NEUER
  Eintrag auffaellt. `A11Y-10` (Legal-Seiten) **reproduziert nicht mehr** — die Landmark-Arbeit
  aus PT24.1 hat ihn abgeraeumt. `A11Y-11` erledigt: `_project-knowledge/` steht jetzt in
  `globalIgnores`; `npm run lint` faellt von 117 auf 6 Probleme, **0 davon jsx-a11y**, und **keine
  Regel ist abgeschaltet** — eingegrenzt wurde der Geltungsbereich auf ausgelieferten Code, nicht
  der Anspruch. `A11Y-21` erledigt: die nachweislich wirkungslose `reducedMotion`-Option ist aus
  allen sechs Konfigurationen entfernt und durch einen Hinweis ersetzt. **Verdrahtet:**
  `npm run a11y:gate` und `npm run a11y:suite`. **Produktionsbuild geprueft** (hier begruendet,
  weil Tailwind die neuen Klassen erst beim Bauen erzeugt): `bg-brand-deep/75`,
  `backdrop-blur-sm`, `text-accent-on-dark`, `text-accent-strong`, `text-gray-600`,
  `border-ui-field`, `text-white/70`, das Fokus-Sicherheitsnetz und beide
  `prefers-reduced-motion`-Bloecke sind im erzeugten CSS; `gray-500` steht dort als
  `rgb(107 114 128)`, der alte Wert kommt **null** mal vor. **Tests: `e2e/pt24.6.spec.ts` 25/25.**
  Eine Mutationsprobe greift (Schleier zurueck auf `bg-transparent` → der Gate faellt).
  PT24.1 **118/118**, PT24.2 **41/41**, PT24.3 **31/31**, PT24.4 **20/20**, PT24.5 **45/45** —
  zusammen **280 Zusicherungen**. Abhaengigkeitssuiten 52/55 (die zwei bekannten
  Ankernavigations-Flatterhaftigkeiten gegen Dev-SSR und der dokumentierte Consent-Fall mit
  synthetischem Container), Node-Suiten **614/614**, `tsc` clean, alle Guards PASS, Prettier
  sauber. **Ehrlich offen und NICHT als PASS behauptet:** (1) **Die manuelle
  Screenreader-Pruefung ist `NOT_RUN_ENVIRONMENT`.** Diese Maschine hat keinen Screenreader —
  Debian ohne Grafiksitzung, kein `orca`, kein AT-SPI-Bus. Statt ein Ergebnis zu erfinden, steht
  in Vertrag §14 eine Checkliste mit zwoelf Punkten, Route, Zustand und Erwartung je Punkt, plus
  der maschinell aufgenommene Accessibility-Tree als BELEG — ausdruecklich als das, was er ist:
  er zeigt, was die Technik vorfindet, nicht wie sie es vorliest. Ansageverhalten, Lesereihenfolge
  im Browse-Modus und Tastenkuerzel bleiben offen (`A11Y-23`). (2) **Erfolgs- und
  Wiederholungszustand der Formulare** sind nicht im axe-Lauf: beide brauchen ein antwortendes
  Backend, das hier nicht laeuft. Der Fehlerzustand ist geprueft, weil die Anwendung ihn selbst
  erzeugt (`A11Y-22`). **Uebergaben stehen in Vertrag §12:** AP25 bekommt den Hinweis, dass der
  Schleier ein `backdrop-filter` in den unverscrollten Zustand bringt (messen, und im Zweifel die
  Deckkraft erhoehen statt den Schleier zu entfernen); AP27 bekommt die vollstaendige Liste der
  **sichtbaren** Aenderungen fuer neue Referenzbilder — allen voran der Schleier, dazu 47
  Aufrufstellen dunklerer Hilfstext und 17 deutlich sichtbarere Bedienelement-Raender.
  **AP24 ist NICHT COMPLETE** — das entscheidet die Closure. **0 Commits.**
- PT24.5 Medien: **PASS (2026-09-11, Fast-Delta V2)** — Bilder, Icons, Diagramme und Bewegung im
  echten Browser ueber zwoelf Routen gemessen. **Vier Befunde, drei davon haette man ohne Lesen
  des Quelltexts nicht gefunden.** (1) **Der Sprachumschalter stellte 38 namenlose Grafiken in den
  Accessibility-Tree** — zehn Flaggen und der Aufklapp-Pfeil, auf jeder Seite. Der Knopf selbst
  war benannt, die Grafiken darin nicht. `aria-hidden` sitzt jetzt am Wrapper in `FlagIcon`: eine
  Stelle, zehn Flaggen. Im Accessibility-Snapshot steht danach nur noch
  `button "Sprache wählen": de`. (2) **`BlogCard` las den Artikeltitel doppelt.** Das Kachelbild
  trug `alt={title}`, und derselbe Titel steht direkt darunter als `h3` — drei Kacheln auf der
  Startseite, also drei doppelte Ansagen. Jetzt leeres `alt`, genau wie es die Artikelliste seit
  jeher macht. (3) **`AgeDots` hatte die Kalenderalter-Marke zweimal im Baum**: einmal `sr-only`,
  einmal als optische Position auf der Skala. Gemessen als „48 J.48 J.". Die optische Fassung ist
  Grafik und ist jetzt `aria-hidden`. (4) **Die sechs leeren `alt` sind bestaetigt, nicht
  repariert.** Ich habe mir die vier Artikelbilder angesehen, bevor ich entschieden habe — es sind
  Stimmungsbilder zur Ueberschrift, die daneben steht, und in der Kachel traegt der Link den Titel
  bereits als Namen. Leeres `alt` ist dort die richtige Wahl, und sie ist jetzt an jeder
  Renderstelle **als Entscheidung kommentiert**, damit sie nicht als Versaeumnis gelesen wird.
  Erfundene Bildbeschreibungen waeren schlechter gewesen als gar keine; das Datenmodell haelt
  `imageAlt` und `imageCaption` x10 lokalisiert bereit, sobald ein Artikel ein Bild MIT eigener
  Aussage bekommt. **Ergebnis, gemessen:** 0 `img` ohne `alt`, 0 Dateinamen als Alternativtext, 0
  mechanische Praefixe, 0 Wiederholungen von Linkname oder Ueberschrift, **0 namenlose Grafiken im
  Accessibility-Tree** (vorher 38), 0 Icon-Bedienelemente ohne Namen. **Alle fuenf
  Darstellungsformen der Musterbefunde tragen eine Textalternative** — das Netzdiagramm eine
  Werteliste mit allen elf Achsen, die Verlaufs-, Alters- und Ampeldarstellungen je Zeile
  Bezeichnung, Zahlenwert und Status als Text; die Grafiken selbst sind `aria-hidden`, die
  Befund-Miniatur ist bewusst benannt statt versteckt. **Bewegungsreduktion greift vollstaendig:**
  87 bzw. 145 bzw. 104 animierte Elemente werden zu **0**, sanftes Scrollen zu `auto`, und — die
  wichtigere Haelfte — **kein Inhalt verschwindet dabei**; dafuer gibt es eine eigene Zusicherung,
  denn Bewegung gegen Unsichtbarkeit zu tauschen waere kein Fortschritt. **Kein selbstlaufendes
  Medium** im gesamten Scope: 0 Video, 0 Audio, 0 iframe, 0 Autoplay, 0 Karussell; die Zusicherung
  bleibt als Waechter stehen. **x10 vollstaendig:** Deckblatt-Alternativtexte, Befund-Miniatur,
  Netzdiagramm und Consumer-Produktbilder sind in allen zehn Sprachen echt uebersetzt — 0
  durchgereichte i18n-Schluessel, 0 deutsche Fassungen in einer anderen Sprache.
  **Tests: `e2e/pt24.5.spec.ts` 45/45 gruen.** Vier Mutationsproben greifen (Flaggen-`aria-hidden`
  entfernen · `alt={title}` zurueck · `aria-hidden` an der Altersskala entfernen ·
  Reduktionsblock aus `index.css` entfernen). **Zwei Messfehler auf meiner Seite, beide
  korrigiert, bevor sie zu falschen Befunden wurden:** ein erster Lauf fragte `aria-hidden` nur am
  `svg` selbst ab und meldete 19 namenlose Grafiken, die der umschliessende Span laengst aus dem
  Baum genommen hatte — `aria-hidden` wirkt auf den ganzen Teilbaum, geprueft wird jetzt mit
  `closest()`; und die Probe „alt wiederholt den Nachbartext" lief ins Leere, weil der
  Alternativtext gar nicht Teil von `textContent` ist — sie vergleicht jetzt gegen die
  Ueberschrift der Karte und faellt bei der Mutation nachweislich. **PT24.1 118/118, PT24.2 41/41,
  PT24.3 31/31, PT24.4 20/20 unveraendert gruen**, Abhaengigkeitssuiten **54/55** (nur der
  dokumentierte Consent-Fall mit synthetischem Container), Node-Suiten **614/614**, `tsc` clean,
  `eslint src e2e scripts server` **6 vorbestehende Probleme, 0 davon jsx-a11y**, alle Guards PASS,
  Prettier sauber. Kein Full Build, kein axe-Breitlauf (PT24.6), **AP25 nicht angefasst**.
  **Ehrlich offen — und es betrifft die eigene Messkette:** `use.reducedMotion` aus der
  Playwright-Konfiguration **erreicht die Seite nicht**. Gemessen:
  `matchMedia('(prefers-reduced-motion: reduce)').matches === false` und ueber zehn laufende
  Animationen, obwohl die Konfiguration seit PT24.1 `reducedMotion: 'reduce'` traegt. Die Reihen
  PT24.1–PT24.4 liefen damit entgegen ihrer Konfiguration OHNE Bewegungsreduktion — fuer deren
  Befunde folgenlos, weil keine davon Bewegung geprueft hat, aber es gehoert benannt. PT24.5 nutzt
  `page.emulateMedia()` und prueft die Wirkung in beide Richtungen ausdruecklich nach. Als
  `A11Y-21` an PT24.6 uebergeben. **0 Commits.**
- PT24.4 Kontrast: **PASS (2026-09-11, Fast-Delta V2)** — gemessen an **echten Pixeln**, wie es
  der PT24.3-Handoff verlangt hat: Text unsichtbar schalten, Bildschirmfoto machen, die Flaeche
  unter jedem Textknoten abtasten. Der `getComputedStyle`-Weg ist damit ersetzt; er lief die
  Elternkette bis zur ersten nicht-transparenten Hintergrundfarbe hoch und sah keine
  `background-image`. **Die sechs „Weiss auf Weiss"-Verdachtsfaelle aus PT24.3 waren tatsaechlich
  Artefakte — kein einziger Befund.** Das Messverfahren selbst hat mich zweimal in die Irre
  gefuehrt, beide Male sichtbar im Ergebnis und beide Male behoben, bevor eine Zeile Produktcode
  angefasst wurde: (a) ein Lauf, bei dem Rechtecke und Foto zu verschiedenen Zustaenden gehoerten,
  meldete **199 Befunde**, von denen die Mehrheit Fliesstext auf einer navyblauen Flaeche
  behauptete, die es dort nie gab; (b) der Ausschluss verdeckter Elemente fragte nur nach `fixed`
  und liess `sticky` aus — eine Einordnungs-Plakette unter der klebenden Kapitelleiste wurde samt
  Navy abgetastet und als 2,58:1 gemeldet, obwohl sie auf ihrer eigenen Flaeche bei 4,65:1 liegt.
  Beide Regeln stehen jetzt als Kommentar im Testkopf. **Nach der Korrektur blieben 22 echte
  Befunde; behoben wurden sie token-first.** (1) **`gray-500` war der groesste Einzelposten:** der
  Legacy-Alias stand auf `#868C98` und war damit HELLER als Tailwinds eigener Wert — 3,38:1 auf
  Weiss, 3,23:1 auf slate-50, und er traegt **47 Aufrufstellen** (Hilfstexte, Bildunterschriften,
  Mikrocopy). Jetzt `#6b7280`: 4,83:1. Der Wert ist kein neuer — es ist derselbe, den `ui.field`
  schon traegt; zwei Token, die dasselbe meinen, haben jetzt denselben Wert. (2) **17 Begrenzungen
  von Bedienelementen lagen bei 1,47:1** (`border-gray-300`/`border-slate-300`): Eingabefelder,
  Auswahlfelder, Kontrollkaestchen und umrandete Knoepfe. WCAG 1.4.11 verlangt 3:1, wenn die
  Begrenzung das Element ueberhaupt erst erkennbar macht — und „Nur notwendige" im
  Einwilligungsbanner ist ein weisser Knopf auf weisser Flaeche. Alle auf `border-ui-field`
  (4,83:1). (3) Support-Handlungslinks 14px/600 mit `text-accent` (3,74:1) und Kontakt-Schrittziffern
  18px/600 auf Akzent-Tint (3,32:1) auf `accent-strong` — **18px semibold ist kein grosser Text**,
  dafuer braucht es 18,66px UND fett oder 24px. (4) Mikrotext und ein Platzhalter auf `gray-400`
  (2,54:1) auf `ui-field`. (5) Zwei Gruppenueberschriften im mobilen Menue (`white/50` auf Navy,
  4,38:1) und ein Hinweis auf `brand-blue` (`white/60`, 4,08:1) auf `white/70`. Die vollstaendige
  Deckkraftstufen-Tabelle steht im Vertrag: **`white/70` ist die unterste Stufe, die auf BEIDEN
  Markenflaechen AA erfuellt.** (6) Der Hover-Rand der Kontakt-Pill (2,15:1) auf volles `accent`.
  **Ergebnis, gemessen ueber sechs Routen und die ganze Seitenhoehe:** 0 Textbefunde, 0
  Bedienelement-Befunde in Ruhe/Hover/Fokus, 0 Begrenzungen unter 3:1, 0 auf dunklen
  Markenflaechen. **Die Befund-Ampel traegt ihre Aussage nicht in der Farbe:** die drei
  `ink`-Toene erfuellen einzeln AA (4,60–5,00:1), unterscheiden sich untereinander aber nur um
  1,01–1,03:1 — wer Farbtoene nicht trennen kann, sieht drei identisch helle Flaechen. Geprueft und
  bestaetigt: 88 Plaketten, **0 ohne Text**; jeder Balken traegt seinen Zahlenwert; die
  SVG-Balken sind `aria-hidden`, die eine Ausnahme ist `role="img"` mit Namen — benannt statt
  versteckt, und das ist hier das Bessere. **Bewusst NICHT geaendert, jeweils mit Begruendung im
  Vertrag:** deaktivierte Bedienelemente (WCAG nimmt inaktive Komponenten in 1.4.3 und 1.4.11
  ausdruecklich aus; ein Test haelt fest, dass der Zustand gedaempft BLEIBT), der `aria-hidden`
  Trennpunkt „●" im Consumer-Faktband (optische Entsprechung eines Leerraums, ohne Buchstabe,
  Ziffer oder Aussage — der Test nimmt genau diese Klasse **benannt und begruendet** aus, nicht
  stillschweigend), acht dekorative `aria-hidden`-Icons neben gleichlautendem Text, und
  `befund.*.DEFAULT` (amber 2,45:1, aber **0 Aufrufstellen** — statt den Wert zu aendern ist die
  Einschraenkung jetzt im Token-Kommentar festgeschrieben). **Tests: `e2e/pt24.4.spec.ts` 20/20
  gruen.** Drei Mutationsproben greifen (`gray-500` zurueckdrehen · Consent-Rand zurueckdrehen ·
  Token-Matrix). **Zwei Luecken in meiner eigenen Testabdeckung sind dabei aufgefallen und
  geschlossen worden:** die erste Mutationsprobe lief durch, weil kein Test die Knoepfe des
  Einwilligungsbanners abdeckte — der neue Test fand daraufhin **einen dritten, von mir noch nicht
  behobenen Knopf** („Einstellungen", 1,47:1); und eine Token-Aenderung blieb unentdeckt, weil die
  Seitenmessung nur findet, was auf einer geprueften Route auch gerendert wird. Dafuer gibt es
  jetzt eine **deterministische Token-Matrix**, die die Werte direkt prueft. **PT24.1 118/118,
  PT24.2 41/41, PT24.3 31/31 unveraendert gruen**, Abhaengigkeitssuiten **53/55** (dieselben zwei
  vorbestehenden Abweichungen), Node-Suiten **614/614**, `tsc` clean, `eslint src e2e scripts
server` **6 vorbestehende Probleme, 0 davon jsx-a11y**, Farb-Guard/G4/G1/Shell-i18n/
  Design-System-Changelog PASS, Prettier sauber. `docs/design-system.md` nachgezogen.
  **Sichtbar fuer AP27:** `gray-500` ist dunkler (47 Stellen), 17 Bedienelement-Raender sind
  deutlicher, sieben Textstellen dunkler — Referenzbilder der betroffenen Seiten sind neu
  aufzunehmen. Kein Full Build. Keine Medien (PT24.5), kein axe-Breitlauf (PT24.6), **AP25 nicht
  angefasst**. **0 Commits.**
- PT24.3 Fokus: **PASS (2026-09-11, Fast-Delta V2)** — gemessen im echten Browser ueber die
  Tabkette von acht Route-/Viewport-Kombinationen (Deutsch, Polnisch, Tschechisch; 1280x900 und
  390x844). **Der erste Messwert war falsch, und das ist der wichtigste Satz dieses Eintrags.**
  Ein Lauf direkt nach `Tab` meldete, die Hauptnavigation habe gar keinen Fokusring: `box-shadow`
  bestand aus drei transparenten Schatten. Nachgesehen statt gemeldet — die Bausteine tragen
  `transition-all duration-300`, der Ring blendet ein, und nach 350ms stand er vollstaendig da.
  Alle Messungen laufen seither mit Wartezeit; die Regel steht als Kommentar im Testkopf, damit
  die naechste Person nicht dieselbe Falle laeuft. **Vier echte Befunde.** (1) **Der Standardring
  des Browsers auf Navy: 1,47:1** — faktisch unsichtbar. Betroffen war alles ohne eigene
  Fokus-Utility: die Consumer-Kopfzeile samt Wortmarke und vier Navigationspunkten, der
  Sprachumschalter, die dunklen Handlungsflaechen im Musterbefund, „Hotline anrufen" auf der
  Support-Seite, der mobile Anrufknopf (2,29:1 auf `brand-blue`). Behoben **token-first mit einer
  einzigen Regel** in `@layer base`: zwei Ringe uebereinander — 2px Weiss als `box-shadow`, 2px
  Navy als `outline` mit Versatz. Auf hellem Grund traegt die Navy-Linie den Kontrast, auf dunklem
  die weisse; beide bei 12,9:1. Eine Flaeche, auf der BEIDE verschwinden, gibt es in dieser
  Palette nicht. `:where()` setzt die Spezifitaet auf null — die 66 Bausteine mit eigenem Ring
  gewinnen weiterhin, die Regel greift nur dort, wo sonst nichts waere. **Kein `outline: none`
  irgendwo global**: der sichtbare Fokus wird nie entfernt, nur ersetzt. (2) **`ring-accent-line`
  (Teal-500) auf Weiss: 2,49:1** — unter den 3:1, die WCAG 1.4.11 fuer eine Fokusmarkierung
  verlangt; sechs Aufrufstellen auf der Consumer-Flaeche. Getauscht gegen `ring-accent-strong`
  (5,47:1), denselben Ton, den die Flaeche ohnehin als Akzent traegt. Dazu das Eingabefeld im
  Bestellformular: `focus:ring-accent-line/30` — Teal-500 bei 30 Prozent Deckkraft, rund 1,3:1,
  zusammen mit `outline-none`. (3) **Ein Routenwechsel erreichte keine Assistenztechnik.** Ein
  Klick auf „Epigenetik" tauscht den ganzen Inhalt aus, setzt die Scrollposition auf 0 und
  wechselt die `h1` — gemessen gab es dabei **null Live-Regionen** und keinen Fokuswechsel. Neu
  ist `RouteAnnouncer`: eine hoefliche Ansage des neuen Titels. **Bewusst OHNE Fokussprung auf
  `h1` oder `main`** — der Fokus steht nach dem Klick auf dem Navigationspunkt, die Kopfzeile
  bleibt ueber alle Routen dieselbe, und ihn wegzureissen hiesse, dass die naechste Tabulatortaste
  NICHT beim naechsten Menuepunkt weitergeht. Gewaehlt ist damit die Variante, die die
  Spezifikation als eigene Option nennt: Ansage plus Fokuserhalt, im Browser gegen beide Haelften
  geprueft. Beim Erstaufruf bleibt die Region leer — den kuendigt der Browser selbst an, und
  PT24.1 verlangt eine leere Live-Region beim Start. (4) **Ein Kapitelsprung liess den Fokus auf
  `<body>` zurueck.** Das Scrollen war exakt (Ziel bei 159px, Sollabstand 159px), aber
  `document.activeElement` war der Rumpf: eine Assistenztechnik erfaehrt vom Sprung nichts.
  `ScrollToHash` setzt den Fokus jetzt auf den Zielabschnitt — `tabindex="-1"` nur geliehen und
  beim Aufraeumen zurueckgegeben, `preventScroll` zwingend, sonst arbeitet der Browser gegen die
  Feinkorrektur der Schleife. Dazu vier Pixel Polsterung am Kapitelstreifen: `overflow-x-auto`
  schnitt den Ring des ersten Kapitels an der Kante ab. **Ergebnis, gemessen:** 0 Tabziele ohne
  sichtbaren Fokus, **0 unter 3:1**, 0 vom Overflow abgeschnitten, 0 von klebenden Flaechen
  verdeckt, 0 globale Regeln, die den Fokus ersatzlos entfernen. Der Sprunglink ist auf Deutsch
  und Polnisch das erste Tabziel, wird bei Fokus 140x44px sichtbar, liegt trotz fixierter
  Kopfzeile per Treffertest obenauf, setzt den Fokus auf `<main>`, und der naechste Schritt geht
  im Inhalt weiter. **Tests: `e2e/pt24.3.spec.ts` 31/31 gruen.** Vier Mutationsproben greifen
  (Sicherheitsnetz entfernen → 3 Fehlschlaege; Routen-Ansage abschalten → 2; Hash-Fokus abschalten
  → 1; Polsterung am Kapitelstreifen entfernen → 1). Die vierte Probe griff im ersten Anlauf
  NICHT — die allgemeine Tabwanderung erreicht den Kapitelstreifen gar nicht; statt die Probe
  wegzulassen, kam ein gezielter Test dazu, der beide Enden des Streifens direkt anfaehrt.
  **PT24.1 118/118 und PT24.2 41/41 unveraendert gruen**, Abhaengigkeitssuiten **53/55** (dieselben
  zwei vorbestehenden Abweichungen), Node-Suiten **614/614**, `tsc` clean, `eslint src e2e scripts
server` **6 vorbestehende Probleme, 0 davon jsx-a11y**, G4/G1/Farb-Guard/Shell-i18n PASS,
  Prettier sauber. **Zwei eigene Fehler unterwegs, beide korrigiert statt kaschiert:** eine
  Zusicherung in PT24.2 suchte `getByRole('status')` dokumentweit und wurde durch die neue
  Routen-Ansage mehrdeutig — sie zielt jetzt auf die Trefferzahl IM Suchdialog; und die
  Wiederholungsmarke im Announcer war ein literales unsichtbares Zeichen, das
  `no-irregular-whitespace` zu Recht meldete — jetzt eine benannte Escape-Folge. Kein Full Build.
  Kein Kontrast von Text und Flaechen (PT24.4), keine Medien (PT24.5), kein axe-Breitlauf
  (PT24.6), **AP25 nicht angefasst**. **Ehrlich offen:** der Kontrast-Vorbefund fuer PT24.4 in
  Contract §7.2 nennt 14 Kombinationen unter Soll, davon sind **nur acht belastbar**. Die
  restlichen sechs melden „Weiss auf Weiss" mit 1,0:1 und sind mit hoher Wahrscheinlichkeit ein
  Artefakt: das Messskript laeuft die Elternkette bis zur ersten nicht-transparenten
  `background-color` hoch und sieht dabei KEINE `background-image` — weisser Text ueber einem
  Verlauf oder Hero-Bild landet rechnerisch auf der hellen Rumpf-Flaeche. Das ist als Befund
  ausdruecklich NICHT behauptet; PT24.4 muss diese Gruppe mit echter Pixelabtastung nachmessen.
  **0 Commits.**
- PT24.2 Tastatur: **PASS (2026-09-11, Fast-Delta V2)** — gemessen wurde ausschliesslich mit der
  Tastatur im echten Browser, kein einziger Klick dort, wo die Frage lautet „geht das auch ohne
  Maus?". Ein Klick beantwortet sie nicht. **Sechs Befunde, alle im Browser reproduziert und
  danach im Browser als behoben nachgewiesen.** (1) **Das Bestell-Modal log.** Es trug
  `aria-modal="true"` — die Zusage an die Assistenztechnik, der Hintergrund sei fuer die Dauer des
  Dialogs weg — hatte aber keine Fokusfalle: gemessen ging es nach dem Absenden-Knopf per Tab in
  den Consent-Banner und von dort auf `<body>`. Wer einen Screenreader benutzt, hoerte den
  Hintergrund nicht; wer nur die Tastatur benutzt, stand mittendrin. Dazu fehlte die
  Fokusrueckgabe: nach Escape fiel der Fokus auf `<body>`, und die Besucherin begann die Seite von
  vorn. (2) **Das mobile Menue reagierte nicht auf Escape** — `aria-expanded` blieb „true", und wer
  heraustabbte, liess ein offenes Menue zurueck. (3) **Der Sprachumschalter ebenso**, zusaetzlich
  ohne jeden definierten Rueckweg aus der Liste. (4) **Das Preis-Popover trug `role="dialog"`** an
  einer Flaeche, die weder Fokusfalle noch inerten Hintergrund noch ein einziges Bedienelement hat
  und bereits bei Hover und Fokus aufgeht. (5) **Das Mega-Menue blieb offen, wenn der Fokus es
  verliess** — `aria-expanded` meldete einen Zustand, den niemand mehr benutzte. (6) **Das Resource
  Gate verlor den Fokus nach „Abbrechen"** an `<body>`. **Behoben, und zwar am Baustein statt an
  der Aufrufstelle:** die Modal-Mechanik aus `Dialog.tsx` — in diesem Lauf an der Suche als
  funktionierend gemessen — wurde unveraendert nach `src/hooks/useFocusTrap.ts` gehoben und
  versorgt jetzt `Dialog` UND `OrderModal`; eine Mechanik, nicht zwei, und kein neu geschriebener
  Nachbau als Risiko. Fuer die nicht-modalen Aufklapper entstand `useKeyboardDismiss` (Escape mit
  Fokusrueckgabe, Schliessen beim Verlassen des Bereichs, **bewusst ohne Falle** — diese Flaechen
  sperren die Seite nicht, also darf der Fokus den Hintergrund erreichen; eine Falle waere hier
  genau der von AP24 verbotene unbeabsichtigte Keyboard Trap). Der Sprachumschalter bekam
  zusaetzlich `ArrowDown`/`ArrowUp`/`Home`/`End` — **ohne `role="menu"`**: ein Menue-Nachbau wuerde
  Pfeiltasten verlangen und Tab abschalten, also mehr ARIA fuer weniger native Bedienbarkeit. Die
  Tastenbehandlung sitzt an den Knoepfen, nicht am umgebenden `div`; der erste Versuch tat es am
  `div` und wurde von `jsx-a11y/no-static-element-interactions` zu Recht gemeldet — **die Regel
  wurde nicht abgeschaltet, der Code wurde richtig gestellt.** Der Backdrop des Bestell-Modals war
  ein zweiter benannter Knopf mit derselben Aufgabe wie der Schliessen-Knopf, sichtbar fuer
  Assistenztechnik und nie per Tastatur erreichbar — jetzt `aria-hidden`, wie in `Dialog`.
  **Keyboard Traps: 0**, auf acht Routen ueber je 60 Tabschritte gemessen, und zwar ueber die
  **Identitaet** des fokussierten Knotens statt ueber seine Beschriftung: sechs unbeschriftete
  Zahlenfelder im ROI-Rechner und drei gleichlautende „Weiterlesen"-Links sehen als Text identisch
  aus und haetten eine Falle vorgetaeuscht, die es nicht gibt (laengste Wiederholung desselben
  Knotens: 1). **0 positives `tabindex`**, **0 doppelte Tabziele** zwischen Desktop- und
  Mobilfassung von Header und Kapitelnavigation. **Als funktionierend bestaetigt und nicht
  angefasst:** Mega-Menue (`Enter` und `Space`), Suche (Fokus ins Eingabefeld, Falle in beide
  Richtungen, Escape, Rueckgabe), Einwilligung (alle drei Entscheidungen per Tastatur, Panel mit
  `Space` schaltbar, nicht modal — **AP23-Verhalten unveraendert**), ChapterNav (ab `lg` native
  Anker mit `aria-current`, darunter ein natives `<details>`), Tabellen-Scrollbereiche,
  Support-, Kontakt- und Gate-Formulare. **Slider/Carousel existiert im geprueften Scope nicht.**
  **Tests: `e2e/pt24.2.spec.ts` 41/41 gruen.** Drei Mutationsproben greifen (Escape aus dem
  Dismiss-Haken entfernen → 2 Fehlschlaege; Fokusfalle abschalten → Suche UND Bestell-Modal
  fallen; `role="dialog"` am Popover zurueck → 2 Fehlschlaege). Eine tautologische Zusicherung im
  ersten Entwurf (`.not.toHaveCount(-1)`, konnte nie fehlschlagen) wurde durch die echte Invariante
  der Knopfgruppe ersetzt: immer genau eine Auswahl, und die Tastatur aendert sie.
  **PT24.1 118/118 unveraendert gruen** (Semantik-Regression), Abhaengigkeitssuiten **53/55**
  (dieselben zwei vorbestehenden Abweichungen wie in PT24.1, dort einzeln belegt), Node-Suiten
  **614/614** unveraendert, `tsc` clean, `eslint src e2e scripts server` **6 vorbestehende
  Probleme, 0 davon jsx-a11y**, keine Regel abgeschaltet, G4/G1/Farb-Guard/Shell-i18n PASS,
  Prettier sauber. Kein Full Build. Keine Fokus-Gestaltung (PT24.3), kein Kontrast (PT24.4), keine
  Medien (PT24.5), kein axe-Breitlauf (PT24.6), **AP25 nicht angefasst**. **Ehrlich offen:**
  die Escape-Taste schliesst das Consent-Einstellungs-Panel und das Resource-Gate-Formular NICHT —
  beides sind inline-Aufklapper, keine Popups; das WAI-Disclosure-Muster verlangt dort kein
  Escape, und beide haben einen sichtbaren Ausweg („Speichern" bzw. „Abbrechen"). Bewusst so
  belassen und hier vermerkt, statt ARIA-Erwartungen zu erfinden. Ebenfalls offen und PT-fremd:
  der Consent-Banner steht am Dokumentende und wird erst nach der ganzen Seite ertabbt — das ist
  die AP23-Entscheidung „nicht modal"; sie hier umzuwerfen waere ein Vorgriff, kein Fix.
  **0 Commits.**
- PT24.1 Semantik: **PASS (2026-09-11, Fast-Delta V2)** — die einmalige bounded Accessibility
  Discovery ist gelaufen und hat einen Stand vorgefunden, der besser war als die historische
  Baseline behauptet: **genau ein `<main>` und genau eine `h1` auf 26 von 26 gemessenen Routen**,
  0 anklickbare `div`/`span`, 0 `a[href="#"]`, 0 Bilder ohne `alt`, 0 redundante Rollen, 0
  jsx-a11y-Befunde im ausgelieferten Code. Gemessen wurde im echten Browser gegen den
  **Dev-SSR-Server**, nicht gegen `dist/` — `dist/` ist vom 2026-09-01 und damit zehn Tage aelter
  als der Quellstand; ein Lauf dagegen haette einen Build von vorgestern geprueft. **Vierzehn echte
  Befunde behoben, bevorzugt am Baustein statt an der Seite.** (1) **Fuenf namenlose
  Navigations-Landmarks** — Support-Seitenlinks (jetzt `aria-labelledby` auf die bereits sichtbare
  Ueberschrift, keine neue Uebersetzung), S3-Brotkrumenpfad und **beide Navigationen der
  Consumer-Kopfzeile**. (2) **Das mobile Menue war ein anonymes `div`** und enthielt die
  vollstaendige Hauptnavigation — jetzt `nav` mit demselben Namen wie die Desktop-Fassung; beide
  schliessen einander per Breakpoint aus, es ist also immer nur eine im Tree. (3) **`Breadcrumbs`
  trug als Voreinstellung das feste englische `'Breadcrumb'`** auf 19 Routen — der Name eines
  Landmarks wird vorgelesen und stand damit in neun von zehn Sprachen sprachfremd im Dokument;
  jetzt `common:a11y.breadcrumb`, die zehn Uebersetzungen existierten bereits in `services.json`
  und wurden von dort uebernommen. (4) **Fusszeilenspalten standen auf `h3`, ohne dass im
  Fussbereich je eine `h2` existierte** — auf der 404-Seite war das ein messbarer Sprung `h1 → h3`;
  jetzt `h2`, die Darstellung haengt an der Klasse und aendert sich nicht. (5) **`Input` und
  `Textarea` gaben Feldfehler ohne `role="alert"` aus** — `FormField` macht es seit jeher richtig,
  aber die drei echten Formulare (Kontakt, Support, Epigenetik) benutzen `Input`/`Textarea`; der
  Fehler erschien also **stumm**. Ein Baustein-Fix, drei Formulare. (6) Vier weitere handgebaute
  Fehlerabsaetze (Kontakt-Bereichsgruppe, Kontakt-Einwilligung, Epigenetik-Einrichtungstyp,
  Epigenetik-Einwilligung) nachgezogen. (7) **Praxis-Bestellformular:** Fehlermeldung ohne
  Live-Region, Erfolgsflaeche ohne Ansage, und ein `*` am Mengen-Label, dem im Bedienelement
  nichts entsprach — Pflicht existierte nur optisch. (8) **Support-Anhang:** das sichtbare Label
  zeigte per `htmlFor` auf ein `display:none`-Input, bedient wird aber der Knopf daneben, und der
  hiess nur „Datei auswaehlen"; Label und Dateiname haengen jetzt per `aria-describedby` am echten
  Bedienelement, der Dateiname wird beim Wechsel angesagt. (9) **Zwei tote `aria-controls`** —
  Consent-Einstellungen und Preis-Popover verwiesen im geschlossenen Zustand auf Ids, die es im
  Dokument nicht gab; die Beziehung wird jetzt nur behauptet, wenn es sie gibt. (10) **Der
  Logo-Link trug seinen Namen dreifach** (`aria-label` + `alt` + `sr-only`-Span), der Burger
  doppelt — native Semantik zuerst, der Alternativtext benennt den Link; im
  Accessibility-Tree gemessen: `link "PolarisDX — POC-Diagnostik für Arztpraxen"`. (11)
  **Sprachumschalter:** Aufklapper ohne `aria-expanded`, Knoepfe ohne `type`, und die aktive
  Sprache war **allein an Farbe und Schriftschnitt** erkennbar — jetzt `aria-current`. (12) **Drei
  Tabellen ohne `scope` und ohne Namen** (Vitamin-D3-Implantologie, S3-Leitlinie,
  Vitamin-D3-Spray) plus die Epigenetik-Vergleichstabelle — `scope="col"` und sr-only-`caption`
  aus der bereits uebersetzten Abschnittsueberschrift, kein neuer Schluessel.
  **Neu: `building-docs/ACCESSIBILITY-CONTRACT.md`** mit Routenmatrix, Landmark-, Heading-,
  Form-/Error-/Status-, Interactive-State-, Contrast-Surface- und Media-/Chart-Map, Test-Map,
  zwoelf offenen Punkten mit Eigentuemer und dem exakten PT24.2-Write-Set.
  **Tests: `e2e/pt24.1.spec.ts` 118/118 gruen** (26 Routen x Landmarks/Ueberschriften/Strukturen/
  ARIA-Integritaet plus Formular- und Statuszusicherungen). Abhaengigkeitssuiten (`navigation`, `consumer-shell`, `consent-basic-remediation`, `i18n-core`)
  **52/55** — die drei Abweichungen sind unter (d) und (e) einzeln belegt.
  `tsc` clean, `eslint src e2e scripts server` unveraendert 6 vorbestehende Probleme, **0 davon
  jsx-a11y**, keine Regel abgeschaltet. `check:i18n` G4 PASS (15 Namespaces x 10, 0 fehlende
  Schluessel), `check:routes` G1 PASS, `check:shell-i18n` PASS, `check:colors` PASS,
  Prettier sauber. Node-Suiten **614/614** unveraendert. Kein Full Build, kein axe-Breitlauf
  (PT24.6), keine Tastatur-/Fokus-/Kontrast-/Medienarbeit (PT24.2–PT24.5), **AP25 nicht
  angefasst**. **Ehrlich offen — alles vorbestehend und PT-fremd, nichts davon durch diese Arbeit
  entstanden:** (a) **React-Render-Tests bleiben blockiert** — `React.act is not a function`,
  `@testing-library/react` 16.3.2 gegen `react-dom` 19.2.0, 198 Vorkommen, Eigentuemer AP27;
  kompensiert durch die Browser-Messung. (b) **`vitest` unter Node 18 bricht `jsdom` ab**
  (`html-encoding-sniffer` verlangt ESM, `jsdom` 29 verlangt Node >= 20.19); unter Node 20 laufen
  dafuer die Server-Suiten nicht, weil `better-sqlite3` fuer die Node-18-ABI gebaut ist. Zwei
  Node-Versionen, zwei Haelften — gemessen wurde jede Haelfte dort, wo sie laeuft. (c) **Der
  Dev-SSR-Start war auf dieser Maschine gar nicht moeglich:** Preview-Container laufen als root
  gegen denselben Repositoriumspfad und besitzen `node_modules/.vite/deps` (`EACCES`), und der
  eingecheckte Symlink `email/assets/assets` zeigt auf sich selbst, woran der Dev-Watcher mit
  `ELOOP` den Prozess beendete. Beides in `vite.config.ts` geloest, ohne fremde Artefakte
  anzufassen: `POLARIS_VITE_CACHE_DIR` (opt-in, Default unveraendert) und ein Watcher-Ausschluss
  fuer `email/` — ein Verzeichnis, das weder gebaut noch importiert wird. (d) **`e2e/navigation.spec.ts`
  „Ankernavigation" ist gegen Dev-SSR flatterhaft** — 1 bis 2 von 3 Ankern scheitern; mit der
  **HEAD-Fassung des Headers in vier aufeinanderfolgenden Laeufen identisch reproduziert**, also
  keine Regression, sondern ein Umgebungsartefakt (im Dev-Modus injiziert Vite das CSS zur
  Laufzeit, das Hash-Scrollen laeuft gegen die Layoutberechnung). (e) **`consent-basic-remediation`
  „explicit grant"** scheitert mit einem SYNTHETISCHEN Container: `gtm.js` laedt danach
  nachweislich **genau einmal** (die Zusicherung greift), aber ein nicht existierender Container
  liefert nie einen GA4-`collect` — die letzte Zusicherung braucht einen echten Container und
  gehoert damit in die Closure. Die beiden anderen Zusicherungen derselben Datei sind gruen.
  (f) **`_project-knowledge/`** ist ein eingechecktes Archiv des Alt-Codes, wird nie importiert und
  nie gebaut, aber von `eslint .` mitgelintet — **114 Fehler, davon 3 jsx-a11y**, die nichts mit
  der ausgelieferten Anwendung zu tun haben; **Drift-Signal fuer PT24.6**, dessen Lint-Gate auf
  ausgelieferten Code einzugrenzen ist. (g) Die Ausloeser-Mechanik des **Resource Gate** auf
  `/de/downloads` liess sich nicht anstossen und ist in PT24.2 nachzumessen. **0 Commits.**
- AP23: **COMPLETE (Closure PASS, 2026-09-11)** — PT23.1–PT23.5 **PASS**,
  AP23-CLOSURE **PASS** (12/12 Netz-E2E, 5/5 Guards, 183/183 Unit, 411/411 Node).
  Basic Consent Mode v2 · provider-neutrale Fassade, 0 Bypaesse · Taxonomie mit
  fuenf state-gated Konversionen · Preview-Provider isoliert · technische Metriken
  getrennt · AP24: **NOT STARTED**
- PT23.4 GTM/GA4-Konfiguration: ~~**BLOCKED (2026-09-09)**~~ — **UEBERHOLT, siehe PT23.4 PASS
  (2026-09-11) weiter unten.** Der folgende Eintrag beschreibt den Stand VOR der Einrichtung des
  Preview-Containers und bleibt als Beleg stehen. Damaliger Wortlaut: `BLOCKED_EXTERNAL_PROVIDER_CONFIG`.
  Kein Dienstkonto, keine OAuth-Anmeldung, kein Zugriff auf `tagmanager.googleapis.com` oder
  `analyticsadmin.googleapis.com`. Damit sind vier Scope-Punkte technisch unmoeglich:
  Kern-Conversions konfigurieren (4), GA4-Property/Stream verifizieren (7), Realtime/DebugView (8)
  und die Preview-Isolation IM Container (11). **Kein Fake-PASS** — PT23.5 ist NICHT freigegeben.
  **Was trotzdem wirklich verifiziert wurde:** der oeffentlich ausgelieferte Container wurde
  gelesen und ausgewertet — dieselbe Datei, die jeder Browser bekommt, ohne Zugang und ohne
  Aenderung. `gtm.js?id=GTM-TW6JFX7K` antwortet mit 200 und 351.847 Bytes (SHA-256
  `2cad50e4…`, `resource.version` 2). Der Container enthaelt **genau einen Tag** (`__googtag` auf
  `G-PLZNWGKW0P`), **genau einen Trigger** (`gtm.init`), **keine** Konfigurationsueberschreibung,
  **kein** Custom HTML, **keine** Auto-Event-Listener und **keinen einzigen Werbe-Tag** (weder
  `AW-` noch `DC-`). Die Eigentuemerschaft ist durch Nutzung belegt: die Live-Domain bindet genau
  diesen Container ein. **Daraus drei belastbare Aussagen.** (1) **CTC-10 zur Haelfte geloest:** das
  Google-Tag laedt mit Standardeinstellungen, GA4-Standard ist `send_page_view: true` — der
  Initial-Load wird also vom Container gezaehlt, und das Ueberspringen des ersten Mounts in
  `GtmPageview` ist KORREKT, weder Luecke noch Doppelzaehlung. (2) **Die zweite Haelfte bleibt offen
  und ist jetzt exakt lokalisiert:** ob GA4 bei SPA-Navigationen ZUSAETZLICH eigene `page_view`
  erzeugt, haengt an Enhanced Measurement → „Seitenaufrufe basierend auf
  Browserverlaufsereignissen". Das ist eine Einstellung des DATENSTREAMS, nicht des Containers, und
  in `gtm.js` nicht sichtbar. (3) **Duplicate-Trigger-Audit containerseitig sauber** — ein Trigger,
  keine Listener; aus dem Container kann kein zweites Ereignis entstehen. Nebenbei entschaerft sich
  CTC-08: es gibt gar keine Click-Trigger, die `data-gtm-*` lesen. **Ein DebugView-Testlauf gegen
  den echten Container wurde BEWUSST unterlassen** — er haette die Produktionsauswertung
  kontaminiert, was AP23 ausdruecklich verbietet. **Befund am Live-Stand (CTC-13):**
  `polarisdx.net/de/` liefert die Seite VOR dem Relaunch: sie setzt `consent default denied` und
  laedt danach TROTZDEM `gtm.js`, samt `noscript`-iframe auf `ns.html`. Das ist Advanced Consent
  Mode und verletzt zwei harte AP23-Regeln — **keine Regression dieser Arbeit**, sondern der
  Zustand, den der Relaunch abloest (der Preview-Build enthaelt NULL GTM-Referenzen im HTML).
  Festgehalten, damit beim Go-live niemand die Altseite fuer den geprueften Stand haelt.
  **Repo-Haelfte erledigt:** `.env.example` neu (vier Schaltstellen, keine echte Kennung in der
  Vorlage) · **Preview-Isolation** in `analyticsConfig.ts` — in `VITE_APP_ENV=preview|staging` wird
  der Produktionscontainer UNTERDRUECKT, auch wenn gesetzt; es gilt ausschliesslich
  `VITE_GTM_CONTAINER_ID_PREVIEW`, und eine undeklarierte Umgebung zaehlt als Produktion, damit die
  Isolation nicht durch Weglassen umgangen wird. Der Grund ist konkret: der Container wird zur
  BAUZEIT eingebacken, ein Preview-Build mit Produktionskennung schickt Testklicks in dieselbe
  GA4-Property wie echte Besucherinnen · **CSP minimiert** — `stats.g.doubleclick.net` entfernt,
  gemessen und nicht vermutet (kein Werbe-Tag im Container); ehrlich dazu: GA4 kann DoubleClick
  auch ohne Werbe-Tag kontaktieren, wenn „Google-Signale" in der Property aktiv ist, und genau das
  ist von hier aus nicht einsehbar — der Report-Only-Modus macht den Fall sichtbar statt ihn zu
  blockieren (Signal fuer AP26 PT26.2) · `describeAnalyticsConfig` meldet weiterhin
  `externallyVerified: false`. Tests 13/13 task-eigen, `src/lib` **118/118**, Node-Suiten
  **411/411**, tsc/eslint/prettier clean. Vier Mutationsproben greifen (Vorschau faellt auf den
  Produktionscontainer zurueck · Isolationsliste leeren · DoubleClick zurueck in die CSP ·
  `externallyVerified` faelschlich auf `true`). Eine Bestandszusicherung aus PT23.1 wurde
  angepasst: sie pinnte die exakte Form des Konfigurationsberichts fest, der jetzt zusaetzlich
  Umgebung und Unterdrueckung meldet — weiterhin NUR Zustaende, nie eine Kennung. **Zehn exakte
  Operator-Aktionen** stehen in `CONSENT-TRACKING-CONTRACT.md` §15.6, darunter als wichtigste:
  Enhanced Measurement „Browserverlaufsereignisse" AUSSCHALTEN (loest CTC-10), sechs Conversion-Tags
  anlegen und genau diese sechs als Schluesselereignis markieren (CTC-12 — heute gibt es KEINE
  Conversion-Tags, die sechs Ereignisse landen im dataLayer und werden von nichts konsumiert),
  eigenen Preview-Container anlegen (CTC-04), Consent-Szenarien mit SYNTHETISCHEN Daten in
  DebugView durchspielen. Neu offen: CTC-12, CTC-13. Unveraendert offen: CTC-04, CTC-05, CTC-06,
  CTC-07, CTC-09, CTC-11; CTC-08 entschaerft, CTC-10 halb geloest. **Stand 2026-09-09: AP23
  IN_PROGRESS, PT23.4 BLOCKED, PT23.5 nicht freigegeben.** — **UEBERHOLT am 2026-09-11:** die
  Betreiberin hat einen eigenen Preview-Container eingerichtet; der Blocker ist aufgeloest und
  PT23.4 steht oben auf PASS. Dieser Eintrag bleibt als Beleg des damaligen Stands stehen und ist
  NICHT der geltende.
- AP23-CLOSURE: **PASS (2026-09-11)** — unabhaengige Nachmessung, kein PT-PASS uebernommen.
  Gemessen gegen einen frisch gebauten Produktionsbuild mit einem SYNTHETISCHEN Container
  (`GTM-AP23CLOS`); ein Lauf gegen den Produktions- oder den echten Preview-Container haette dessen
  Auswertung verschmutzt, und genau das verbietet AP23. **12/12 Netz-E2E:** Pre-Consent-Requests
  ueber 8 Seiten in 3 Sprachen = **0**, im SSR-HTML kein Loader, kein `noscript`-iframe, keine
  Chat-Domain, ohne JavaScript = 0, kein Puffer (weder `dataLayer` noch `gtag` noch ein
  Storage-Schluessel), nach Ablehnung inkl. Reload = 0, nach Zustimmung genau der konfigurierte
  Container und nach Reload genau EIN Script, Widerruf erreichbar und danach = 0. **Die letzte
  offene Doppelzaehlungsfrage aus PT23.3 ist im Browser beantwortet:** eine SPA-Navigation erzeugt
  genau EINEN `page_view`, ein reiner Parameterwechsel auf demselben Pfad KEINEN zweiten.
  `contact_submit` feuert nach der 202 genau einmal, und in der dataLayer-Nutzlast steht weder
  E-Mail noch Firma noch Freitext. Geschaeftsvorgang nach „Nur notwendige" = 202. Einwilligungsdialog
  in allen zehn Sprachen benannt und mit drei Knoepfen, Tastaturbedienung mit
  `aria-expanded`/`aria-controls`. Quellseitig neu gemessen: 0 GTM-Referenzen in `index.html` und
  `server.ts`, 0 Bypaesse im gesamten `src`-Baum, jede Konversion hinter ihrem Persistenz-Tor, kein
  einziger Feldname mit Personenbezug im Vokabular. Guards 5/5, Unit 183/183, Node-Suiten 411/411,
  tsc/eslint/prettier clean. **Master-Scope-DoD erfuellt** (vor Consent keine Requests; nach Consent
  Pageviews und Conversions kontrolliert und testbar). Ehrlich offen und alles AUSSERHALB dieses
  Repositories: die vier manuellen Preview-Konversionspruefungen (CTC-15), die
  Produktions-GA4-Property samt Enhanced Measurement (CTC-05/CTC-10), das Produktions-Deployment
  ohne `VITE_GTM_CONTAINER_ID` (CTC-04) und die Live-Seite im Advanced Consent Mode (CTC-13,
  Altstand vor Relaunch). Dazu der vorbestehende, PT-fremde `React.act`-Blocker in den
  React-Render-Tests (unveraendert seit HEAD, Owner AP27) — kompensiert durch die Browser-Messung.
  **AP23 = COMPLETE. Next: AP24 (NOT STARTED, nicht gestartet).**
- PT23.5 NACHTRAG (2026-09-11, zweiter Durchgang gegen die kanonische Spezifikation): **PASS,
  bestaetigt und VERSTAERKT.** Der erneute Queue-Aufruf fuer PT23.5 traf auf einen bereits
  abgeschlossenen Stand (PT23.5 PASS, AP23-CLOSURE PASS). Statt die Arbeit zu wiederholen oder
  „schon erledigt" zu melden, wurde die kanonische Test-Liste der Spezifikation gegen das Ist
  gehalten — und **vier Punkte waren NICHT abgedeckt**: die Erhebung selbst (LCP/CLS/INP/TTFB),
  die Normalisierung der Bewertung, eine Preview-Isolation FUER METRIKEN und eine
  maschinenlesbare Repraesentation der Policy-Entscheidung. Alle vier sind geschlossen.
  **(1) Die Entscheidung steht jetzt als Code**, nicht nur als Prosa: `monitoring/policy.ts`
  beantwortet genau eine Frage — darf hier ein Transport registriert werden, und wenn nein, warum
  nicht. `NONE` ist der Auslieferungszustand; `THIRD_PARTY` verlangt vier Belege
  (Zweck/Auftragsverarbeitung/Speicherdauer/Datenschutzerklaerung) und meldet sonst
  `BLOCKED_POLICY_DECISION` — **mit dem genau fehlenden Punkt, nicht pauschal allen**. Ein EIGENER
  Endpunkt derselben Herkunft braucht diese Belege bewusst nicht in derselben Tiefe: kein Dritter,
  keine Auftragsverarbeitung, kein Drittlandtransfer. Das Modul SENDET nichts und kennt keinen
  Anbieter; es blockiert **keinen sicheren Codepfad**, sondern ausschliesslich die Aktivierung
  einer Uebertragung. **(2) Preview-Isolation jetzt auch fuer Metriken**
  (`BLOCKED_PREVIEW_ISOLATION`) — dieselbe Regel wie bei den Marketingkennungen in PT23.4: eine
  Vorschau braucht einen eigenen Endpunkt, sonst waeren Messwerte aus der Vorschau in derselben
  Auswertung hinterher nicht mehr von echten Besuchen zu unterscheiden; eine undeklarierte
  Umgebung gilt als Produktion, damit die Isolation nicht durch Weglassen umgangen wird.
  **(3) Der Sammler ist nachgemessen** (18 Tests): TTFB aus der Navigation-Entry, LCP als LETZTER
  Wert, CLS als Summe OHNE `hadRecentInput` (nutzerausgeloeste Verschiebungen sind kein
  Layout-Fehler), INP als groesste Interaktionslatenz, alle drei erst beim Verstecken der Seite;
  jede Meldung traegt genau fuenf Felder. **(4) Die Schwellen von web.dev sind exportiert und unter
  Test**, inklusive Grenzfaellen — „good ≤ Schwelle" ist eine Entscheidung, die sonst lautlos
  kippt. Tests 42/42 im Monitoring-Modul (vorher 12), `src/lib` **168/168**, Node-Suiten
  unveraendert **411/411**, tsc/eslint/prettier clean. Vier Mutationsproben greifen (Policy-Gate
  entfernen · Preview-Isolation aufheben · Schwellengrenze von `<=` auf `<` verschieben · CLS auch
  nutzerausgeloeste Verschiebungen zaehlen lassen). **Zum Zustand, ehrlich:** die
  AP23-CLOSURE-Evidenz vom selben Tag ist VOR diesen Ergaenzungen entstanden. Die geaenderten
  Dateien (`monitoring/*`, `.env.example`) liegen auf KEINEM Consent- oder Netzpfad —
  `initWebVitals` wird im produktiven Baum nicht aufgerufen, es ist keine Senke registriert, und
  `tracking.ts` ist unberuehrt. Nachgemessen statt behauptet: Node-Suiten und `src/lib` gruen, und
  `monitoring/*` enthaelt weiterhin null Marketingbegriffe. Die Closure wurde auftragsgemaess NICHT
  erneut ausgefuehrt; wer den Stempel ausdruecklich auch ueber diese Ergaenzungen legen will, laesst
  `e2e/ap23-closure.config.ts` einmal laufen. **AP23 bleibt COMPLETE — der Zustand wird NICHT auf
  IN_PROGRESS zurueckgesetzt**, weil die Closure bereits bestanden ist und ein Rueckschritt im
  Protokoll eine Unwahrheit waere. Neu offen: nichts. CTC-16 bleibt offen, ist aber jetzt
  maschinenlesbar (`describeTelemetryPolicy()` → `NONE`/`NO_TRANSPORT_CONFIGURED`).
- PT23.5 Performance-Monitoring getrennt: **PASS (2026-09-11, Fast-Delta V2)** — die Trennung war
  strukturell schon da (`src/lib/monitoring/` seit AP01 PT01.3: providerneutrale Senke, Standard
  `null`, nativer Web-Vitals-Sammler ohne Zusatz-Abhaengigkeit), aber sie stand NIRGENDS
  geschrieben — und damit hielt sie genau bis zum naechsten schnellen Einbau. **Es haette ein
  einziges `setMonitoringSink(…)` genuegt**, das die Web Vitals in den dataLayer schiebt: aus
  technischer Selbstbeobachtung waere Marketing-Telemetrie geworden, vorbei an der Einwilligung, die
  fuer Marketing gilt. Jetzt gemessen statt vermutet: `monitoring/*` nennt weder `dataLayer` noch
  `gtag` noch eine Container-Kennung, enthaelt keinen der 17 Taxonomie-Namen und importiert nicht aus
  `tracking`/`trackingProvider`/`googleConsent`; umgekehrt kennt `tracking.ts` keine Metriknamen. Die
  Typen machen die Verwechslung unmoeglich (`MonitoringSink` nimmt `MonitoringEreignis`, nicht
  `TrackingEreignis`) — ein versehentlich registrierter Marketing-Provider faellt beim Uebersetzen
  auf, nicht erst im Netzmitschnitt. Datensparsamkeit gemessen: Pfad OHNE Query (`pathname`, nie
  `href`), keine Props, kein State, keine `userId`/`leadId`/`email`/`sessionId`. **Und nichts
  laeuft:** im produktiven Baum ist KEINE Senke registriert und KEIN Sammler gestartet — der
  datensparsamste moegliche Auslieferungszustand, und damit gibt es keine Uebertragung, keinen
  Drittanbieter und keine offene Consent-Frage. Rechts-/Betriebsgrundlage nach AP23 §28 dokumentiert
  (Zweck, Daten, Empfaenger = keiner, Retention = entfaellt, technische Notwendigkeit, Owner
  AP25/AP26) — **ohne eine Rechtsgrundlage zu erfinden**: `BLOCKED_POLICY_DECISION` greift erst bei
  Aktivierung eines EXTERNEN Technical-Metrics-Providers. Tests 12/12 task-eigen, drei
  Mutationsproben greifen (vollen `href` melden · Monitoring in den dataLayer umleiten · Sammler
  produktiv starten). AP25-Handoff steht in §17.5; `CTC-11` (`panel_select` ohne Aufrufer) wurde
  geprueft und bleibt bewusst offen — es ist ein Marketing-Engagement-Ereignis und wird nicht
  kuenstlich verdrahtet, nur damit eine Liste voll aussieht. Neu offen: CTC-16 (kein Transport
  entschieden).
- PT23.4 GTM/GA4-Konfiguration: **PASS (2026-09-11, Fast-Delta V2)** — der Blocker vom 2026-09-09
  ist aufgeloest. Die Betreiberin hat einen EIGENEN Preview-Container eingerichtet; alles, was sich
  von hier aus nachpruefen liess, ist nachgeprueft worden, der Rest ist als Operator-Evidenz
  gekennzeichnet und NICHT als eigene Messung ausgegeben. **Unabhaengig verifiziert:**
  `gtm.js?id=GTM-PL26PFFH` antwortet mit 200 und 364.331 Bytes (SHA-256 `9d46f56a…`); der Container
  enthaelt **6 Tags** (1 × `__googtag` auf `G-Z1SBW4CJFP`, 5 × `__gaawe`) und **6 Trigger**
  (`gtm.init` plus exakt die fuenf Konversionsnamen der Fassade), **keine** Werbe-Tags, **keine**
  Auto-Event-Listener, **kein** Custom HTML — der Duplicate-Trigger-Audit bleibt containerseitig
  sauber. **Preview-Isolation am ARTEFAKT gemessen, nicht am Vorsatz:** in den vier ausgelieferten
  Bundles von `preview.polarisdx.net` kommt `GTM-TW6JFX7K` **0×** vor, `G-PLZNWGKW0P` **0×**,
  `GTM-PL26PFFH` **1×**; das ausgelieferte HTML traegt null GTM-Referenzen. `docker-compose.yml`
  uebergibt `VITE_APP_ENV=preview` und den Preview-Container und die Produktionskennung
  ausdruecklich NICHT — ein Test haelt genau das fest. **Operator-Evidenz, nicht selbst gemessen:**
  Ladeverhalten nach Consent, `collect` mit `tid=G-Z1SBW4CJFP`, `page_view` und `contact_submit`
  genau einmal. **Scope-Aenderung sauber eingearbeitet:** `consumer_order_submit` ist KEINE
  geforderte Website-Konversion mehr — der Verkauf laeuft ueber Shopify, und die Website baut weder
  einen eigenen Bestell-Konversionsweg noch spiegelt sie `view_item`/`add_to_cart`/
  `begin_checkout`/`purchase` (ein Test haelt fest, dass diese vier Namen im Vokabular NICHT
  vorkommen). Das Ereignis selbst BLEIBT und feuert unveraendert nach bestaetigter Persistenz: es
  misst die Bestell-ANFRAGE der AP22-Journey `consumer_order`, also einen Lead, keinen Kauf — es
  zaehlt nur nicht mehr als Konversion. **Die AP22-Journey selbst wurde NICHT angetastet:** sie ist
  eine der sieben launchrelevanten Strecken, und der Shopify-Beschluss betrifft die Messung, nicht
  die Lead-Strecke. Tests 7/7 neu (`previewProvider.test.ts`), `src/lib` 138/138, Node-Suiten
  411/411, PT23.1-Netzsuite 11/11 unveraendert; drei Mutationsproben greifen (Produktionscontainer
  in die Preview-Compose einschleusen · `VITE_APP_ENV` auf `production` drehen ·
  `consumer_order_submit` wieder als Konversion). Eine Bestandszusicherung aus PT23.1 wurde
  angepasst (Berichtsform um Umgebung und Unterdrueckung erweitert — weiterhin NUR Zustaende, nie
  eine Kennung). **Ehrlich offen, nichts davon erfunden:** die vier Konversionen
  `support_submit`, `roi_report_request`, `epigenetics_inquiry_submit`, `lead_magnet_submit` sind
  im Preview NICHT manuell ausgeloest worden (CTC-15) — Tags und Trigger existieren nachweislich,
  und `contact_submit` hat den Weg dataLayer → Trigger → Tag → GA4 belegt, aber die vier uebrigen
  sind nicht beobachtet; die Produktions-Property samt Enhanced Measurement bleibt unverifiziert
  (CTC-05/CTC-10), das Produktions-Deployment ohne `VITE_GTM_CONTAINER_ID` (CTC-04), die Live-Seite
  im Advanced Consent Mode mit `noscript`-iframe (CTC-13, Altstand vor Relaunch), und die
  Shopify-Domain fuer einen `outbound_click` ist unbekannt und wird NICHT erfunden (CTC-14).
- PT23.3 Pageviews und Conversion Taxonomy: **PASS (2026-09-09, Fast-Delta V2)** — zwoelf kanonische
  Ereignisse, davon sechs Journey-Konversionen, die ausnahmslos an einem PERSISTIERTEN Zustand
  haengen: jeder Aufruf steht im `ok`-Zweig, also nachdem der Server mit 202 angenommen hat. Ein
  Ereignis am Klick haette einen Lead behauptet, den es nie gab — Formulare scheitern serverseitig
  an Validierung, Rate Limit oder Idempotenz-Konflikt. Ein Test liest die Quelltexte und prueft die
  POSITION im Kontrollfluss, nicht nur die Anwesenheit des Aufrufs. **Keine Konversion traegt eine
  Vorgangsnummer, Lead-ID oder ein Kontaktdatum** — drei tragen ueberhaupt keinen Parameter; eine
  Vorgangsnummer waere ein personenbeziehbarer Schluessel in einer fremden Auswertung. **Zwei echte
  Doppelzaehlungen gefunden und behoben.** (1) Der Seitenaufruf-Effekt haengt an `pathname` UND
  `search`; da die Fassade die Query seit PT23.2 verwirft, erzeugte
  `/de/contact?intent=quote` → `/de/contact?panel=x` ZWEI identische `page_view` fuer denselben
  Pfad. Der zuletzt gemeldete Pfad wird jetzt festgehalten. (2) `consumer_page_view` feuerte beim
  Mount jeder Consumer-Seite, waehrend `page_view` denselben Routenwechsel bereits meldete — zwei
  Seitenaufruf-Ereignisse fuer eine Navigation. Entfernt; die Dimension „welche Consumer-Seite"
  steckt im Pfad. **`download_delivered` haengt an einem beobachteten Zustellerfolg, nicht am
  Klick.** Das Formular abzuschicken heisst, einen ANSPRUCH bekommen zu haben, nicht die Datei: ein
  Anspruch kann abgelaufen, aufgebraucht oder widerrufen sein, und die geschuetzte Route antwortet
  dann 403/410. Der Download laeuft deshalb ueber GENAU EINEN `fetch` — jede Anfrage loest den
  Anspruch ein und zaehlt gegen `max_downloads` (AP19), ein Vorabtest haette einen Versuch
  verbrannt — und das Ereignis entsteht erst nach `response.ok`. Bei jedem Fehler: Rueckfall auf die
  native Navigation, KEIN Ereignis; der Download bleibt moeglich, aber es wird nie ein Erfolg
  gemeldet, der nicht beobachtet wurde. Bewusst in Kauf genommen: der Download laeuft jetzt ueber
  einen Blob statt nativ — bei den ausgelieferten PDFs unkritisch, der Rueckfallpfad deckt jeden
  Fehlerfall. **Engagement datenschutzfreundlich:** die Suche meldet Trefferzahl und LAENGENKLASSE,
  nie die Eingabe — eine Suche auf einer Diagnostikseite kann ein Krankheitsbild, einen
  Medikamentennamen oder einen Praxisnamen enthalten; das Ereignis entsteht erst, wenn die Eingabe
  zur Ruhe gekommen ist, sonst ergaebe „vitamin" sieben Ereignisse und eine Statistik, die nur das
  Tippen abbildet. Outbound meldet nur die DOMAIN aus einer Allowlist, nie den vollen Link (ein
  externer Link kann einen Termin oder ein geteiltes Dokument tragen); ein Listener am Dokument
  statt eines Handlers je Link, weil die externen Links verstreut und teils aus uebersetztem HTML
  erzeugt sind. Pfade behalten das Sprachpraefix (x10 segmentierbar), Query und Fragment fallen weg,
  Sprache normalisiert auf zwei Kleinbuchstaben. Tests 53/53 task-eigen, `src/lib` **105/105**,
  Node-Suiten **411/411**, PT23.1-Netzsuite unveraendert **11/11**, tsc/eslint/prettier clean, G4
  i18n und check:routes PASS. Fuenf Mutationsproben greifen (Konversion vor das Persistenz-Tor
  ziehen · Pfad-Schranke entfernen · `download_delivered` an den Klick haengen · rohe Suchanfrage
  mitschicken · Outbound-Allowlist aufheben). **Zwei meiner Pruefungen waren zunaechst falsch
  gebaut** und zaehlten das Vokabularmodul als Aufrufstelle mit — eine Typdeklaration ist keine
  Emission; Definitions- und Adaptermodul sind jetzt ausgenommen, die Zaehlung misst wirklich
  Aufrufer. **Ehrlich offen und NICHT hier entscheidbar (CTC-10):** die App ueberspringt den ersten
  Mount in der Annahme, das GA4-Konfigurationstag im Container sende beim Laden ein `page_view`.
  Trifft die Annahme nicht zu, fehlt der erste Seitenaufruf jeder Sitzung; sendet der Container
  zusaetzlich bei SPA-Wechseln, wird doppelt gezaehlt. In diesem Repository nicht pruefbar — Owner
  ist PT23.4, und §14.9 fuehrt acht externe Konfigurationsanforderungen exakt auf. Neu offen:
  CTC-10, CTC-11 (`panel_select` ohne Aufrufer). Unveraendert offen: CTC-04/CTC-05 (PT23.4), CTC-06
  (AP26), CTC-07 (AP23-CLOSURE), CTC-08 (Marketing), CTC-09 (Content). AP23 bleibt IN_PROGRESS,
  PT23.4 ist die naechste Aufgabe und AP24 bleibt NOT STARTED.
- PT23.2 Tracking-Fassade und Provider: **PASS (2026-09-09, Fast-Delta V2)** — die drei Umgehungen
  aus der PT23.1-Karte sind aufgeloest, und die Typgrenze hat dabei DREI weitere gefunden, die die
  Karte nicht hatte, weil sie nach `dataLayer.push` und `gtag(` gesucht hat. **(1) `cta_label` — der
  UEBERSETZTE Knopftext ging als Ereignisparameter mit.** In zehn Sprachen ergab dieselbe
  Schaltflaeche zehn Werte, und jede Redaktionsaenderung erzeugte lautlos einen neuen; eine
  Auswertung ueber Sprachen hinweg war damit unmoeglich. Entfernt — der ORT beantwortet die Frage,
  die die Messung stellt, die Beschriftung nicht. **(2) `audience-${a.title…}`:** auf der SprayPage
  wurde der Modal-Ort aus der uebersetzten Kartenueberschrift SLUGIFIZIERT — ein unbegrenzter,
  sprachabhaengiger Freitextwert direkt in der Auswertung. Ersetzt durch den festen Ort `audience`;
  die Unterscheidung je Karte braucht eine stabile Kennung im Content (CTC-09). **(3)
  `data-gtm-cta`:** Datenattribute im DOM trugen denselben uebersetzten Text, ausdruecklich damit
  GTM-Click-Trigger AM JS-Ereignis VORBEI ausloesen koennen. Der Freitext ist raus, `data-gtm-page`
  und `data-gtm-location` bleiben (beides Aufzaehlungen). Dass ein Click-Trigger diese Attribute
  ueberhaupt am Adapter vorbei lesen kann, steht als CTC-08 offen — das ist eine Entscheidung des
  Marketing-Owners, keine stille Loeschung durch diesen Task. Neu: `src/lib/tracking.ts` als EINE
  Fassade mit zehn typisierten Ereignissen und `src/lib/trackingProvider.ts` als EINZIGER Ort, der
  Google kennt; `dataLayer`/`gtag` stehen nur noch dort und in `googleConsent.ts`, und ein Test
  liest den gesamten `src`-Baum ohne Kommentare, um das zu halten. Registrierung und Abmeldung
  haengen an GENAU EINER Stelle (`applyGoogleConsent`/`withdrawGoogleConsent`) — der Geschaeftscode
  ruft `setTrackingConsent` nie selbst auf, sonst waere jede Aufrufstelle eine Gelegenheit, ihn zu
  vergessen. **CTC-02 geloest:** vorher schickte EIN Seitenwechsel zwei Ereignisse
  (`gtag('event','page_view')` UND `dataLayer.push({virtual_pageview})`); solange kein
  Container-Trigger auf `virtual_pageview` stand, fiel das nicht auf — sobald einer eingerichtet
  wuerde, haette GA4 jeden Seitenwechsel doppelt gezaehlt, rueckwirkend unbemerkt. Jetzt gilt eine
  Transporttabelle mit genau einem Weg je Ereignis; `page_view` behaelt bewusst gtag, weil er heute
  nachweislich ohne Container-Einrichtung misst. **Pfade gehen ohne Query und Fragment raus** —
  vorher wurde `window.location.href` samt `?panel=`, `?intent=`, `?source=` gemeldet, und
  `page_referrer` bringt fremde Parameter mit, ueber die diese Seite nichts weiss. Die Pruefung ist
  AUFBAUEND statt filternd: `pruefeEreignis` baut das Ereignis aus den erlaubten Feldern neu, ein
  spaeter ergaenztes Feld faellt damit nicht unbemerkt mit nach draussen — nachgemessen mit einem
  Ereignis, dem `email` und `nachricht` angehaengt wurden. PII-Muster als letzte Schranke (E-Mail,
  Telefon, Token/Hash, `token|jwt|bearer|secret|password`, datumsartige Folgen). Menge ist die
  Allowlist `1|2|3|'MORE'` statt einer freien Zahl — `'MORE'` ist eine echte Auswahl, sie als Zahl
  zu melden waere erfunden. Tests 28/28 task-eigen, `src/lib` **80/80**, Node-Suiten
  **411/411**, PT23.1-Netzsuite unveraendert **11/11** (Ladeverzicht, Widerruf und
  Consent-Unabhaengigkeit haben den Umbau ueberstanden), tsc/eslint/prettier clean, G4 i18n und
  check:routes PASS. Fuenf Mutationsproben greifen (Consent-Sperre entfernen · Nutzlastpruefung
  umgehen = 11 Tests rot · Query im Pfad behalten · Doppelzaehlung wieder einbauen · direkten
  dataLayer-Aufruf wieder einfuehren). Ehrlich: die drei Zusatzbefunde hat nicht das Lesen gefunden,
  sondern `tsc` — die Typgrenze hat jede Aufrufstelle benannt, an der Freitext oder ein unbekannter
  Wert floss. Zwei ESLint-Fehler in `src/pages/consumer/{OrderModal,PriceBadge}.tsx` bleiben
  vorbestehend (gleiche Exporte wie in HEAD, Owner AP24/AP27). **Eine Bestandszusicherung wurde
  angepasst, nicht abgeschwaecht:** `new-journeys.test.js` (AP22 PT22.6) prueft, dass der
  Seitenaufruf erst mit Einwilligung geht, und tat das ueber die Zeichenkette
  `hasAnalyticsConsent` IN `GtmPageview.tsx`. Die Sperre liegt jetzt in der Fassade — an einer
  Stelle statt an jeder Aufrufstelle —, also prueft der Test das Staerkere: die Komponente nennt
  weder `gtag` noch `dataLayer`, fuehrt ausschliesslich ueber die Fassade nach draussen, und die
  Fassade traegt die Sperre. **Meine erste Fassung dieser Zusicherung war zu schwach und hat bei
  der Probe nichts bewiesen:** sie suchte `gtag(`, und ein eingeschleustes `gtag?.('event',…)`
  ging als Optional Chaining daran vorbei; jetzt wird auf den BEZEICHNER geprueft, und beide
  Proben greifen. Geschlossen: CTC-01, CTC-02, CTC-03.
  Neu offen: CTC-08 (DOM-Attribut-Trigger am Adapter vorbei), CTC-09 (Audience-Karten ohne stabile
  Kennung). Unveraendert offen: CTC-04/CTC-05 (PT23.4), CTC-06 (AP26), CTC-07 (PT23.3). AP23 bleibt
  IN_PROGRESS, PT23.3 ist die naechste Aufgabe und AP24 bleibt NOT STARTED.
- PT23.1 Basic Consent Mode v2: **PASS (2026-09-09, Fast-Delta V2)** — der Ladeverzicht war zur
  Haelfte schon da und wurde nachgemessen statt neu gebaut: `index.html` traegt seit AP06 kein
  GTM-Script, kein noscript-iframe und keinen Preconnect, und `applyGoogleConsent` kehrte bereits
  vor jedem Seiteneffekt zurueck. Was FEHLTE, waren drei Dinge, und jedes einzelne war ein echter
  Mangel. **(1) Es gab keinen Widerruf.** Der Banner rendert ausschliesslich, solange nichts
  gespeichert ist, und es existierte im gesamten Frontend KEIN Einstiegspunkt, ihn erneut zu
  oeffnen — eine einmal getroffene Entscheidung war endgueltig, obwohl der Widerruf genauso einfach
  sein muss wie die Zustimmung. Neu: `footer.cookie_settings` in der Fusszeile (x10) oeffnet den
  Dialog ueber ein Ereignis, `cookie.withdraw` (x10) loescht die Entscheidung, setzt die Signale auf
  `denied`, entfernt das Script und laedt neu, WENN in diesem Dokument bereits ein Container lief —
  ein einmal ausgefuehrtes Providerskript laesst sich nicht zurueckrufen, Timer und offene
  Verbindungen ueberleben ein `removeChild`. **(2) Ein kaputter Speichereintrag legte die gesamte
  Website lahm.** Der Banner las `localStorage` roh, setzte den Wert ungeprueft in den State und
  rendert daraus eine Liste; alles, was kein Array war — ein abgeschnittener String aus vollem
  Speicher, ein Objekt aus einer aelteren Fassung, eine Zahl — warf beim Rendern, und zwar auf JEDER
  Seite, weil der Banner global unter `<Routes>` haengt. Neu: `src/lib/consentState.ts` als EINE
  Quelle fuer Format und Version; `readConsentDecision()` liefert entweder eine gueltige,
  versionierte Entscheidung oder `null`, und `null` heisst „nicht entschieden" — im Zweifelsfall
  immer die sichere Richtung. Im Browser gegen fuenf Korruptionsformen nachgestellt. **(3) Zwei
  Provider-Kennungen standen fest im Quelltext** (`GTM-TW6JFX7K` in `googleConsent.ts`,
  `G-PLZNWGKW0P` in `GtmPageview.tsx`) und wurden damit behandelt, als waeren sie geprueft. Sie sind
  es nicht: wem der Container gehoert, welche Tags er enthaelt und ob GA4 dort haengt, ist bis heute
  nicht extern verifiziert (Owner PT23.4). Neu: `src/lib/analyticsConfig.ts` liest sie aus der
  Umgebung, verwirft syntaktisch falsche Werte statt sie durchzureichen und verwendet den
  historischen Wert AUSDRUECKLICH NICHT als Standard — ohne konfigurierten Container laedt nichts.
  **Betriebliche Folge, offen benannt (CTC-04):** solange `VITE_GTM_CONTAINER_ID` im Deployment
  nicht gesetzt ist, laedt auch nach Zustimmung kein Container. Das ist die sichere Richtung, aber
  eine Verhaltensaenderung; Setzen und Pruefen sind PT23.4. Weiter: Einwilligung jetzt VERSIONIERT
  (`version: 2`) — das unversionierte Altformat belegt nicht, fuer welchen Umfang zugestimmt wurde,
  und gilt deshalb als nicht entschieden; Bestandsnutzer werden EINMAL erneut gefragt, bewusst in
  Kauf genommen. Widerruf ENTFERNT den Eintrag, statt ihn auf `false` zu setzen — es bleibt kein
  Datum im Speicher, das eine Aussage ueber die Person trifft. A11y: der Banner war ein unbenanntes
  `<div>`; jetzt `<section>` mit `aria-labelledby`, `aria-expanded`/`aria-controls` am
  Einstellungs-Knopf. Bewusst KEIN `role="dialog"`: der Banner ist nicht modal, und eine Rolle zu
  versprechen, deren Verhalten (Fokusfalle, Escape, inerter Hintergrund) es nicht gibt, waere
  schlechter als keine. Netz-Evidenz (Produktionsbuild, echter Browser, 11/11):
  **pre-consent GTM/GA4/Marketing = 0** ueber 8 Seiten in 3 Sprachen · **noscript-iframe = 0** im
  ROHEN SSR-Dokument · **ohne JavaScript = 0** · **kein dataLayer, keine Analytics-Spur in
  local-/sessionStorage** · nach ABLEHNUNG inkl. Reload = 0 · nach ZUSTIMMUNG genau ein Request mit
  der konfigurierten Kennung, nach Reload genau ein Script · nach WIDERRUF = 0 · Kontaktanfrage ohne
  Analytics-Consent = 202. Unit 36/36 task-eigen (52/52 in `src/lib`), Node-Suiten unveraendert
  **411/411**, tsc/eslint/prettier clean, G4 i18n und shell-i18n PASS. Vier Mutationsproben greifen
  (Versionspruefung entfernen · Altformat als Zustimmung uebernehmen · historische Kennung als
  Standardwert · vor Consent doch initialisieren = Advanced Mode). **Eine Bestandszusicherung wurde
  umgedreht:** `googleConsent.test.ts` hielt fest, dass das unversionierte Altformat Zustimmung
  bedeutet — genau das ist jetzt falsch, und der Test prueft das Gegenteil. **Korrektur einer
  frueheren Aussage:** der jsdom-Blocker aus AP22 ist KEIN kaputtes Paket, sondern schlicht Node 18
  — unter dem projekteigenen Node 20.19.6 laufen die jsdom-Suiten. Was dort weiterhin faellt, ist
  etwas anderes: `React.act is not a function` in den React-Render-Tests (React 19 + Testing Library
  16, Aufloesungsproblem), unveraendert seit HEAD und ausserhalb PT23.1 — Owner AP27. Kein Full
  Production Build ausserhalb des E2E-Builds. Neu: `building-docs/CONSENT-TRACKING-CONTRACT.md` mit
  Provider-Inventar, Consent State Map, **Direct Bypass Map** (3 direkte Provider-Aufrufe, alle
  consent-gated, Aufloesung = PT23.2) und **Event Source Map** (3 parallele Wege; `lib/tracking.ts`
  ist inert, `setTrackingProvider` wird nirgends aufgerufen). Offen: CTC-01..CTC-03 (PT23.2),
  CTC-04/CTC-05 (PT23.4), CTC-06 (AP26), CTC-07 (PT23.3). AP23 bleibt IN_PROGRESS, PT23.2 ist die
  naechste Aufgabe und AP24 bleibt NOT STARTED.
- AP22: **COMPLETE (LEAD 40/40 · C22 50/50 · DoD 54/54, 2026-09-09)** — PT22.1–PT22.8 **PASS**,
  AP22 Closure **PASS**. Shared Lead Foundation = **CANONICAL** · Journey Registry **7/7** ·
  Persistence/CRM-Routing/Outbox-Retry/Dead-Letter-Recovery/Idempotency-Dedup/Consent-Evidence/
  DRY_RUN-Isolation/Chat-Removal/Retention-DSAR/Operational-Visibility = **PASS** ·
  LEAD-DATA-CONTRACT **current** (§27) · Gate 3 CRM **PASS at AP22 functional boundary** ·
  AP28 production operations remainder = **DOCUMENTED (§26.11)**, AP28 bleibt **NICHT** COMPLETE ·
  AP23: **NOT STARTED**
- AP22-CLOSURE: **PASS (2026-09-09)** — unabhaengiger finaler Paket-Gate, alles NEU gemessen; kein
  PT-PASS uebernommen. Gemessen wurde gegen einen echten Serverprozess mit echter Datenbank, gegen
  einen frischen Produktionsbuild im Browser und gegen die LAUFZEIT-Registry statt gegen
  Dokumentation. Der Providerschluessel blieb absichtlich LEER — ohne Adapter muss ein Vorgang
  gespeichert und ehrlich als NO_PROVIDER_CONFIGURED abgelegt werden; nach dem Lauf trug kein
  einziger Lead einen `delivered_at`-Zeitstempel. Neue Closure-Suite `server/ap22-closure.test.js`
  **47/47**: 7/7 Golden Path (202, gemeinsames Envelope, Zeile in der DB VOR jedem externen Effekt,
  Consent-Evidence und Audit-Protokoll), 7/7 Idempotenz (ein Schluessel = eine Zeile, Konflikt 409),
  7/7 Validierung (400 mit code/messageKey/fieldErrors, ohne Stacktrace/Providerdetail/internen
  Pfad), Rate Limit serverseitig gemessen (429), Honeypot legt nichts an, alle sieben Routen hinter
  `formLimiter`, Foundation-Singleton (kein Slice oeffnet eine eigene Datenbank, genau fuenf
  Tabellen), Retry mit wachsendem Abstand, RECONCILIATION_REQUIRED OHNE zweiten Providerkontakt,
  FAILED_TERMINAL sichtbar und wiedervorlagefaehig, Wiedervorlage nur mit Person UND Grund,
  Datenschutz an der echten Datenbank dieses Laufs (Auskunft, Datenkopie, Loeschung; fremde Adressen
  unberuehrt; laufender Vorgang ehrlich aufgeschoben). Production-like E2E `e2e/ap22-closure.spec.ts`
  **5/5** gegen den Produktionsbuild: **pre-consent Analytics-/Marketing-Requests = 0** ueber sechs
  Journey-Seiten UND nach Ablehnung, Kontaktanfrage nach „Nur notwendige" unveraendert 202, kein
  Chat-Markup und kein Chat-Request im ausgelieferten Build, `/api/chat` auch durch den
  Produktions-Proxy 404. Node-Suiten **411/411** (26 Dateien), Produktionsbuild Client + SSR PASS,
  Guards check:routes/search-index/i18n/seo/lead-foundation/content-download **6/6 PASS**, tsc clean,
  `eslint server scripts` clean, prettier clean, x10 bestaetigt (Server-Mailcopy 10/10 mit
  Key-Paritaet, G4 15 Namespaces x 10). **EIN echter Befund, als kleiner Regressionsfix behoben:**
  `docker-compose.yml` legte die DATENBANK auf ein benanntes Volume, deklarierte aber KEIN
  `SUPPORT_UPLOAD_DIR` — die Support-Anhaenge landeten damit im Default und im Container auf der
  VERAENDERLICHEN Schicht. Ein Redeploy haette jede hochgeladene Datei geloescht, waehrend die
  Lead-Zeile weiter `attachments`/`caseDir` behauptet und der Zustelladapter sie von der Platte
  lesen will; der in §26.8 definierte Sicherungsumfang haette kein Ziel gehabt. Genau die Datei,
  derentwegen jemand den Support kontaktiert, waere weg gewesen. Behoben durch
  `SUPPORT_UPLOAD_DIR=/var/lib/polarisdx/support-uploads` auf DEMSELBEN Mount wie die Datenbank;
  ein Test prueft beides gegen die Compose-Datei, zwei Mutationsproben greifen. Die weitere
  Produktionstopologie bleibt AP28. **Zweiter Befund, im Test statt im Produkt:** eine `cp`-Kopie
  der Datenbank lieferte einen leeren Stand — WAL ohne Checkpoint; genau davor warnt
  `describeBackupScope()`, und `createLeadBackup` sichert deshalb ueber `VACUUM INTO`. Sechs
  Mutationsproben greifen (DRY_RUN als DELIVERED · unbekanntes Ergebnis blind wiederholen ·
  Idempotenz abschalten = 8 Tests rot · SUPPORT_UPLOAD_DIR entfernen · Anhaenge auf fremdes Volume ·
  DSAR-Auswahl oeffnen). LEAD-01..40 PASS, C22-01..50 PASS, DoD 54/54. **Ausdruecklich NICHT
  bewiesen und so gemeldet:** keine vollstaendige Produktions-Restore-Uebung (Smoke traegt
  `scope: AP22_BOUNDED_SMOKE`, AP28 PT28.5.2) · keine erzwungene Preview-Isolation OHNE `APP_ENV`
  (LDC-24) · die jsdom-Komponententests laufen in dieser Umgebung nicht (`ERR_REQUIRE_ESM` in
  `html-encoding-sniffer`, trifft auch unveraenderte Dateien) — kompensiert durch die Messung der
  UI-Wahrheit im echten Browser · kein In-Place-`npm run build`, weil `dist/client/assets` im
  Arbeitsbaum `root` gehoert (Docker-Build als root; `dist/` ist gitignoriert, Umgebungsartefakt,
  kein Repo-Defekt) — gebaut wurde in ein Scratch-Verzeichnis · fuenf ESLint-Fehler AUSSERHALB AP22
  in unveraenderten `src/`-Dateien (react-refresh/react-hooks, Owner AP24/AP27). Offen und nicht
  launchkritisch: LDC-04, LDC-10, LDC-11, LDC-13, LDC-17..LDC-26 — keiner verliert einen Lead,
  keiner behauptet einen nicht erreichten Erfolg, keiner oeffnet einen Weg an Consent oder
  Entitlement vorbei. **AP22 = COMPLETE. AP28 NICHT COMPLETE. Next: AP23 (NOT STARTED, nicht
  gestartet).**
- PT22.8 Datenschutz-/Betriebsfunktionen: **PASS (2026-09-09, Fast-Delta V2)** — der Befund war
  nicht, dass Aufbewahrung fehlte, sondern dass sie **ein Metadatum war und kein Vorgang**. AP20
  PT20.3 hat fuer Support 90 Tage festgelegt, PT22.2 hat daraus eine indizierte Spalte gemacht und
  `findDueForDeletion()` dazugeschrieben — und danach hat es NIEMAND aufgerufen. Die Anhaenge einer
  Supportanfrage lagen nach 90 Tagen unveraendert auf der Platte, und die Zeile sagte faellig. Der
  zweite Befund derselben Art: Auskunft und Loeschung waren technisch **nicht durchfuehrbar**, weil
  es keinen Weg von einer E-Mail-Adresse zu den Vorgaengen einer Person gab (`subject_json` ist ein
  JSON-Feld ohne Suchschluessel). Neu: Migration 004 rein ADDITIV (drei Spalten, ein Index, kein
  Tabellenumbau) · `lead-foundation/privacy.js` (Politik mit Herkunft, Lauf, DSAR-Dienst) ·
  `operations.js` (Alarme, Senken, Sicherungsumfang, `VACUUM INTO`-Backup, begrenzter Restore-Smoke)
  · `environment.js` (Umgebungsentscheid) · `jobs` am vorhandenen Dispatcher-Zeitgeber statt eines
  zweiten Schedulers · neun weitere Kommandos in `scripts/lead-ops.mjs` statt eines zweiten
  Admin-Produkts. **Es wird keine gesetzliche Frist erfunden:** fuer sechs der sieben Journeys steht
  `UNDECIDED`, und das heisst unentschieden, nicht unbegrenzt; eine Konfiguration
  (`LEAD_RETENTION_DAYS_<JOURNEY>`) kann eine beschlossene Frist VERKUERZEN, aber nicht verlaengern —
  der Versuch wirft. Der Lauf **berichtet standardmaessig und loescht nichts**; erst
  `LEAD_RETENTION_APPLY=1` bzw. `--apply` anonymisiert, weil ein Loeschjob, der sich mit dem
  Deployment selbst scharf schaltet, im Betrieb nicht zu verantworten ist. **Anonymisiert statt
  geloescht**, aus einem konkreten Grund: ein `DELETE` auf `leads` raeumt per `ON DELETE CASCADE`
  auch `lead_events` ab — also genau den Nachweis, dass ordnungsgemaess geloescht wurde. Entfernt
  werden ALLE DREI Verkettungen zur Person (`dedup_key`, `subject_email_hash`, `request_hash` sind
  ungesalzene Hashes ueber die Adresse), ein Downloadanspruch wird mitwiderrufen; bewusste Folge:
  ein Replay des alten Idempotency-Keys meldet danach einen Konflikt. Zwei Faelle werden NICHT
  geloescht und ehrlich gemeldet statt still uebersprungen: `DELIVERY_PENDING` (den Personenbezug
  mitten in der Zustellung zu entfernen wuerde eine leere Nachricht verschicken) und `LEGAL_HOLD` —
  die einzige Ausnahme, ausschliesslich von einer Person mit Grund eingetragen, niemals abgeleitet.
  DSAR sucht ueber den Hash und nie ueber Text: ein `LIKE` wuerde fremde Datensaetze treffen, und
  eine Loeschung, die fremde Datensaetze trifft, ist schlimmer als gar keine — ein Test stellt genau
  das nach (`mila@`, `mila.k@`, `ada@` nebeneinander, nur die erste wird angefasst). **Preview:**
  `DRY_RUN` war ein reiner Startparameter (DD-11); jetzt schaltet `APP_ENV=preview|staging` den
  Trockenlauf ZWINGEND ein, `DRY_RUN=0` hebt das nicht auf, und der Adapter wird gar nicht erst
  aufgerufen. Was das NICHT loest, steht als `LDC-24` da: die Preview laeuft laut Runbook selbst mit
  `NODE_ENV=production`, eine Umgebung ohne `APP_ENV` ist von der Produktion technisch nicht
  unterscheidbar — erzwungen ist es nur, wo die Umgebung sich benennt, sonst bleibt es bei einem
  gemeldeten Befund (`UNDECLARED_ENVIRONMENT_WITH_PROVIDER`). Sicherung: Umfang als PRUEFBARE
  Struktur statt Prosa (ein Test vergleicht ihn mit den real existierenden Tabellen),
  Wiederherstellungsreihenfolge benannt, `SUPPORT_UPLOAD_DIR` ausdruecklich als eigener Teil,
  Secrets und Download-Token ausdruecklich ausgeschlossen; der Restore-Smoke traegt
  `scope: AP22_BOUNDED_SMOKE` und behauptet KEIN Produktionsrestore. Tests 40/40 task-eigen,
  Node-Suiten **364/364** (25 Dateien), tsc/eslint/prettier sauber. **Sechs Mutationsproben
  greifen**, darunter die wichtigste: die DSAR-Auswahl auf alle Zeilen geoeffnet macht vier Tests
  rot, weil dann fremde Datensaetze mitgeloescht wuerden. Zusaetzlich operativ nachgefahren statt
  nur behauptet: `lead-ops isolation/retention-policy/dsar-lookup/retention/retention --apply/
alerts/backup` gegen eine echte Datenbank — der Anhang war danach wirklich von der Platte weg und
  die Adresse nicht mehr auffindbar; der Serverstart wurde in beiden Fehlkonfigurationen gemessen.
  **Eigener Nebenbefund aus dem Testlauf:** die Pruefung auf synthetische Testdaten hat drei echte
  Adressen in BESTANDS-Fixtures gefunden, darunter die Arbeitsadresse einer Kollegin als
  Formularwert — ersetzt durch reservierte Domains (RFC 2606); die eine begruendete Ausnahme
  (`contact@polarisdx.net` als Zusicherung ueber den produktiven Empfaenger) ist benannt.
  Geschlossen: **LDC-03**. Technisch geschlossen, RECHTLICH OFFEN: LDC-11, LDC-21 — kein
  False-Ready. Neu offen: LDC-24 (undeklarierte Umgebung), LDC-25 (Loeschlauf haengt am
  Anwendungsprozess, kein Cron), LDC-26 (`dsar-export` schreibt auf stdout). Unveraendert offen:
  LDC-04, LDC-10, LDC-13, LDC-17..LDC-20, LDC-22, LDC-23. Der exakte AP28-Rest steht in
  `LEAD-DATA-CONTRACT.md` §26.11 (Topologie, Secrets-Betrieb, stackweites Monitoring,
  Backup-Zeitplan, vollstaendige Restore-Uebung, Rollback/Runbook, Loeschlauf-Takt); AP28 bleibt
  ausdruecklich NICHT als COMPLETE markiert. Kein Full Production Build (Fast-Delta V2; Migration
  additiv, keine Build-/Container-/SSR-Infrastruktur veraendert). Ehrlich offen wie zuvor: die
  jsdom-Suiten laufen in dieser Umgebung nicht (`html-encoding-sniffer` require()t ein ES-Modul,
  trifft auch unveraenderte Dateien) — Toolchain, nicht dieser Task. AP22 bleibt IN_PROGRESS,
  AP22-CLOSURE ist die naechste Aufgabe und AP23 bleibt NOT STARTED.
- PT22.7 Chat-Entfernung: **PASS (2026-09-09, Fast-Delta V2)** — von den sieben Flaechen im Scope
  gab es nur drei ueberhaupt: Endpunkt, CSP und Doku. Chat-Env, Chat-Secret und Chat-Abhaengigkeit
  waren **null Treffer** — das ist ein Befund, kein erledigter Punkt, und wird hier so gemeldet
  statt als Arbeit ausgegeben. Der Endpunkt `POST /api/chat` war ein Echo-Mock mit 1 s kuenstlicher
  Verzoegerung und vier fest verdrahteten deutschen Antworten, ohne Frontend-Aufrufer, ohne
  Persistenz, ohne Consent — und als **einziger POST-Endpunkt ohne `formLimiter`**. Die File Map aus
  PT22.6 liess „entfernen ODER absichern" offen; entfernt wurde, weil ein Rate Limit an einem
  Endpunkt ohne Gegenwert nur die Angriffsflaeche verwaltet, statt sie zu beseitigen (`DEC-RL-007`).
  Handler, Mock-Logik und der 23-zeilige Teams-/OpenAI-Roadmap-Kommentar sind raus; POST, GET, PUT
  und DELETE laufen jetzt in den 404 von Express. **Die eigentliche Substanz lag aber nicht am
  Endpunkt, sondern in der CSP:** `server.ts` erlaubte weiterhin in DREI Direktiven
  `widget.hihuman.co.uk` — `script-src` (Bundle laden), `connect-src` inklusive **Wildcard**
  `*.hihuman.co.uk` (Rueckkanal auf beliebige Subdomains) und `frame-src`. Ein entfernter Handler
  beseitigt das nicht; genau das haelt `CONSENT-CONTRACT.md` M-04 fest („der einzige der drei Reste
  ohne Netzwirkung"). Alle drei Direktiven sind jetzt chat-frei, die uebrigen Origins (GTM, GA4,
  Google Fonts) unangetastet — die CSP-**Finalisierung** (Enforce, Report-URI, verbleibende
  Wildcards) bleibt AP26 PT26.2. **Zwei Bestandstests hielten den Chat aktiv fest und haetten die
  Entfernung rot gemeldet:** `shell.test.tsx` sicherte unter „Ownership-Grenzen bleiben gewahrt" zu,
  dass `/api/chat` in `server/server.js` **noch da** ist und die CSP die HiHuman-Domains **weiter**
  fuehrt. Zum Zeitpunkt von AP06 war das richtig (Schutz vor fremdem Eigentum), jetzt ist es falsch;
  beide sind umgekehrt und in den Chat-Block verschoben, der CSP-Test misst den **Code** und nicht
  die Prosa, damit der begruendende Kommentar ihn nicht ausloest. Doku: `CHAT_INTEGRATION.md`
  (aktive Anleitung „der Chat ist aktuell ein Mock-Prototyp") geloescht, `README.md` („enthaelt
  einen Mock-Chat") auf die sieben Journeys korrigiert, `docs/design-system.md` (ChatWidget in Shell
  und UI-Liste) bereinigt, `projektverzeichnis/03-technik.md` (toter Link auf die geloeschte Datei)
  und `10-befunde.md` Befund 10 als behoben markiert; BACKEND-API-CONTRACT AD-9/API-20,
  NETWORK-ALLOWLIST und CONSENT-CONTRACT M-04 als erledigt vermerkt. **Bewusst NICHT entfernt:** die
  Guards, die die Rueckkehr verhindern — `check-search-index.ts` (`/api/chat` in
  FORBIDDEN_PREFIXES), `check-route-registry.ts`, und die Chat-Regressionstests in shell/Header/
  Footer/`e2e/navigation.spec.ts`. Sie nennen den Begriff, behaupten aber keinen aktiven Chat.
  Ebenso unangetastet: `_project-knowledge/**` ist ein Schnappschuss-Archiv der ALTEN Website
  (eigenes README, ausserhalb `tsconfig`-include, von keinem produktiven Modul importiert) und die
  Baseline-/Audit-Dokumente, die einen damaligen Zustand erheben. Tests 10/10 task-eigen
  (`server/chat-removal.test.js`: 404 am laufenden Server fuer vier Methoden, **Gegenprobe** dass
  `/api/contact` daneben 400 statt 404 liefert — sonst wuerde ein toter Server denselben 404
  liefern und der Test nichts beweisen; Quellbaum, CSP-Code, beide Paketmanifeste, Env-/Secret-Namen
  ohne Wertausgabe, Registry 7/7, Doku). Node-Suiten **324/324** (24 Dateien), tsc clean, eslint
  clean, prettier clean, G1/check:search-index PASS. Fuenf Mutationsproben greifen (Handler wieder
  eingesetzt → 404-Test und Quellbaum-Test rot; HiHuman zurueck in `script-src` → CSP-Test rot;
  `CHAT_INTEGRATION.md` wiederhergestellt → Doku-Test rot; `CHAT_PROVIDER_TOKEN` in
  `docker-compose.yml` → Env-Test rot). Ehrlich offen: **die jsdom-Suiten laufen in dieser Umgebung
  gar nicht** — `html-encoding-sniffer` require()t ein ES-Modul (`ERR_REQUIRE_ESM`), das trifft auch
  unveraenderte Dateien wie `Header.test.tsx` und ist ein Toolchain-Blocker der Umgebung, nicht
  dieser Aufgabe; die beiden umgedrehten Zusicherungen in `shell.test.tsx` sind deshalb
  **ausserhalb** von vitest in Node nachgerechnet (beide erfuellt) und zusaetzlich im
  node-basierten `chat-removal.test.js` gespiegelt, damit die Aussage nicht an der kaputten
  jsdom-Umgebung haengt. Kein Full Production Build (Fast-Delta V2; CSP-Header wird zur Laufzeit
  gesetzt, keine Build-Infrastruktur geaendert). Unveraendert offen aus PT22.5/22.6: LDC-03, LDC-04,
  LDC-10, LDC-11, LDC-13, LDC-17..LDC-23. AP22 bleibt IN_PROGRESS, PT22.8 ist die naechste Aufgabe
  und AP23 bleibt NOT STARTED.
- PT22.6 Neue Journeys konsolidieren: **PASS (2026-09-09, Fast-Delta V2)** — `epigenetics_inquiry`
  und `content_download` waren bereits persistent, idempotent, rate-limitiert und consent-getrennt;
  daran war nichts zu bauen. Was fehlte, war die ZUSTELLUNG: **beide Slices konstruierten
  `new CrmRouter()` ohne einen einzigen Adapter**. Jede Anfrage wurde sauber gespeichert und danach
  terminal mit NO_PROVIDER_CONFIGURED abgelegt — ehrlich gemeldet, aber niemand hat je eine
  Epigenetik-Anfrage oder einen Lead-Magnet-Download gesehen. Fuer eine Vertriebsanfrage ist ein
  Lead, den niemand liest, wertlos; fuer einen Lead-Magneten ist es der ganze Zweck. Das war LDC-14,
  seit PT22.3 benannt, hier geschlossen: `SendGridEpigeneticsInquiryAdapter` (Panel, Fokus, Quelle,
  Kampagne, Herkunftsroute) und `SendGridResourceLeadAdapter` (Asset-ID sowie angefragte UND
  gelieferte Sprache getrennt, damit eine Sprachabweichung sichtbar bleibt). Beide beziehen den
  Empfaenger aus der Umgebung; ohne Variablen KEIN Adapter — dann bleibt es beim ehrlichen
  NO_PROVIDER_CONFIGURED statt eines halben Wegs. **Die AP19-Grenze bleibt, wo sie war:** die
  Team-Mail zum Download enthaelt niemals das Token und niemals den Downloadlink und kann es
  strukturell nicht — das Token wird nie gespeichert (nur sha256), der Adapter sieht ausschliesslich
  den Lead aus der Datenbank und ruft `downloadUrl()` nicht auf. Ein Link in einer Team-Mail waere
  ein zweiter, unkontrollierter Weg an der Entitlement-Pruefung vorbei. Analytics erst nach
  Einwilligung wurde GEPRUEFT, nicht umgebaut: `src/lib/tracking.ts` ist eine inerte Schnittstelle
  ohne Anbieter und ohne Consent, `GtmPageview` prueft vor dem gtag-Aufruf; keiner der beiden Slices
  und keiner der beiden Clients haengt an einer Analytics-Einwilligung. Registry jetzt 7/7 auf
  ON_FOUNDATION mit Endpunkt, Slice, eigener Worker-Zustaendigkeit und Adapter. Tests 19/19
  task-eigen, Node-Suiten **314/314**, fuenf Mutationsproben greifen. ZWEI meiner Tests waren
  zunaechst zu schwach und haben bei der ersten Probe nichts bewiesen: der Adaptertest suchte nur
  nach einem `adapters`-Objekt — eines zu bauen und dann `new CrmRouter()` OHNE Argument aufzurufen
  sieht fast gleich aus und liefert nichts aus, also genau der Ausgangszustand; jetzt wird die
  Uebergabe geprueft UND die Zustellung einmal wirklich durch die Runtime-Fabrik gefahren. Der
  Empfaengertest uebergab `to` im Request-Body, den die Validierung ohnehin verwirft; er setzt das
  Feld jetzt direkt im Lead, dem einzigen Ort, an dem es dem Adapter je begegnen koennte. Ehrlich
  offen: LDC-22 `getRuntime*({env})` steuert nur die Adapterkonfiguration, der Datenbankpfad kommt
  immer aus `process.env` · LDC-23 die neuen Empfaengervariablen fallen auf CONTACT_RECEIVER zurueck
  (bewusst, damit nichts still ausfaellt); unveraendert offen LDC-03, LDC-04, LDC-10, LDC-11,
  LDC-13, LDC-17..LDC-21. Handoff PT22.7: `/api/chat` ist keine Journey, existiert weiterhin als
  Mock ohne Frontend-Aufrufer und ist der EINZIGE POST-Endpunkt ohne formLimiter. AP22 bleibt
  IN_PROGRESS, PT22.7 ist die naechste Aufgabe und AP23 bleibt NOT STARTED.
- PT22.5 Bestehende Journeys migrieren: **PASS (2026-09-09, Fast-Delta V2)** — drei der fuenf lagen
  bereits auf der Foundation; die beiden anderen nicht, und beide auf eine Art, die im Betrieb
  zaehlt. **roi_report** war ein reiner Mailendpunkt: kein `createLead` im ganzen Handler, das PDF
  entstand IM Request und wurde synchron verschickt — ein Providerfehler beantwortete die Anfrage
  mit 500 und verlor sie ersatzlos. **practice_order** existierte gar nicht: eine Praxisbestellung
  lief durch `/api/contact` und wurde dort an einem Magic String im Formularfeld `area` erkannt, der
  ueber den Mailempfaenger entschied — wer ihn uebersetzte, schickte die Bestellung an den
  allgemeinen Vertrieb; wer ihn kannte, konnte ihn fuer jede beliebige Kontaktanfrage setzen. Neu:
  `server/roi-report.js` (PDF-Erzeugung liegt im ZUSTELLVERSUCH, nicht im Request — scheitert sie,
  wird wiederholt, ohne dass die Anfrage weg ist; Fachbereich allowlistet, Rechenwerte normalisiert)
  und `server/practice-order.js` (eigenes CRM-Ziel `practice-sales`, Produkt- und Mengen-Allowlist
  12/24/36/48/100 aus der freigegebenen Auswahl, Bestellnummer PRX-). Magic String und
  Sonderempfaenger aus `contact-lead.js` ENTFERNT; `contact` hat wieder genau einen Empfaenger. Ein
  gemeinsamer `handleJourney()` fuer ALLE SIEBEN Endpunkte mit dem Envelope aus PT22.1
  (success/requestId/journey/state/retryable/messageKey/fieldErrors) statt sieben eigener
  try/catch-Bloecke. Dabei ZWEI Befunde: (a) der Fehlerkatalog war lueckenhaft — die sieben
  Anhangsgruende der Support-Journey fehlten, und ein nicht katalogisierter Code faellt korrekt auf
  JOURNEY_UNAVAILABLE zurueck; eine abgelehnte Datei haette damit 500 STATT 400 gemeldet. Ergaenzt,
  und ein Test prueft den Katalog jetzt gegen die Codes, die die Slices wirklich werfen. (b)
  `content_download` liefert echte Nutzlast (downloadUrl, assetId, entitlementId, expiresAt), die
  das Envelope verworfen haette — sie steht jetzt unter `data`, AUFGEZAEHLT statt durchgereicht,
  damit kein spaeter ergaenztes internes Feld unbemerkt mit nach draussen faellt. Alle sieben stehen
  in der Registry auf ON_FOUNDATION; es gibt keinen LEGACY_MAIL_ONLY- und keinen
  NOT_YET_TYPED-Eintrag mehr. x10: je ein eigener Text fuer den WIEDERHOLBAREN Fall ergaenzt
  (`roi.form.error_retryable`, `order.error_retryable`), weil ein Zustellproblem kein Eingabefehler
  der Nutzerin ist; der Server liefert `retryable`, der Client raet nicht mehr am Statuscode.
  Clients `src/api/{roiReport,practiceOrder}.ts` neu, PraxisOrderForm und RoiCalculatorSection
  umgestellt, `area`-Prop durch `product`-ID ersetzt. Tests 20/20 task-eigen, Node-Suiten
  **295/295**, check:i18n und typecheck gruen. Fuenf Mutationsproben greifen. ZWEI meiner ersten
  Proben waren wirkungslos und haben nichts bewiesen; die Wiederholung mit echter Umkehrung deckte
  eine reale Testluecke auf — der Nutzlast-Test prueft jetzt die EXAKTE Feldliste statt nur die
  Anwesenheit von `downloadUrl`. Echter Nebenbefund: `Number.parseInt('24 Sprays')` ergibt 24, mein
  erster Mengenparser haette eine Zahl mit angehaengtem Text akzeptiert — die Zeichenkette muss die
  Zahl jetzt SEIN. Angepasste Bestandszusicherungen: alle Endpunkttests lesen `success` statt
  `accepted`, `state` statt `status`, `fieldErrors` statt `fields`, Download-Nutzlast unter `data`;
  ein Test hielt das alte Spray-Routing fest und prueft jetzt das Gegenteil (bei vier verschiedenen
  `area`-Werten immer derselbe Empfaenger). Ehrlich offen: LDC-14 unveraendert (epigenetics und
  resources ohne CRM-Adapter; 3 von 7 Zielen wirklich konfiguriert) · LDC-20
  PRACTICE_ORDER_RECEIVER faellt auf CONTACT_RECEIVER zurueck, wenn nicht gesetzt · LDC-21 fuer die
  mitgespeicherten ROI-Rechenwerte fehlt weiterhin eine Aufbewahrungsfrist; unveraendert offen
  LDC-03, LDC-04, LDC-10, LDC-13, LDC-17..LDC-19. AP22 bleibt IN_PROGRESS, PT22.6 ist die naechste
  Aufgabe und AP23 bleibt NOT STARTED.
- PT22.4 Queue/Retry/Dead-Letter: **PASS (2026-09-09, Fast-Delta V2)** — DREI Befunde, alle
  nachgestellt. (1) **Der schwerste: ein Submit toetete fremde Vorgaenge.** Fuenf Journey-Slices
  betreiben je einen Worker gegen DIESELBE Outbox, und `claimNext()` war journey-blind — ein Worker
  griff fremde Auftraege, loeste deren Journey auf, fand in SEINEM Router keinen Adapter und legte
  den Vorgang als FAILED_TERMINAL / NO_PROVIDER_CONFIGURED ab. Nachgestellt: ein wartender
  Support-Vorgang starb, sobald irgendwo eine Kontaktanfrage abgeschickt wurde, obwohl die
  Support-Strecke einen funktionierenden Adapter hat. Kein theoretisches Rennen — es passiert bei
  jedem Formularversand, solange ein anderer Vorgang wartet. Behoben durch
  `claimNext({journeys})` und `LeadHandoffWorker({journeys})`; jeder Slice-Worker gibt seine eigene
  Journey an. (2) **Die Wiederholung lief nie.** Die Outbox drehte sich nur beim Absenden eines
  Formulars; ein RETRY_PENDING mit Abstand in der Zukunft wurde erst beim naechsten FREMDEN Submit
  angefasst, nachts also gar nicht. Neu: `LeadDispatcher`, im Serverstart verdrahtet, konsumiert die
  vorhandenen Services statt einen zweiten Zustellweg zu bauen — Router, Zustellgrenze, DRY_RUN,
  Timeout und Zustaendigkeit gelten unveraendert; ueberlappungsfrei, ein kaputtes Handle reisst die
  uebrigen nicht mit, Zeitgeber unref'd, abschaltbar per LEAD_DISPATCHER_DISABLED. (3) **Fester
  Abstand statt Backoff** (1 s, dreimal). Neu: `retry-policy.js`, exponentiell 1/2/4/8/16 s mit
  Deckel 5 min und Streuung NUR nach unten (bis 20 %), damit die Obergrenze eine bleibt; Zufall
  einspeisbar, unsinnige Politik wird zurueckgewiesen. Dead Letter: `findDeadLetters()` mit
  Vorgangsnummer, Journey, Versuchen, Fehlerklasse, Zustellschluessel und Zeitpunkt — OHNE
  Kontaktdaten (im Test geprueft). Manuelle Wiedervorlage `requeueForDelivery()`: Person und Grund
  Pflicht, nur aus einem Endzustand (ein wartender Auftrag wuerde eine zweite gleichzeitige
  Zustellung riskieren), wiederholungssicher, protokolliert als MANUAL_REQUEUE, und die
  Versuchszahl BLEIBT stehen — sie auf 0 zu setzen wuerde die Historie faelschen. Werkzeug
  `npm run lead:ops` als CLI und bewusst NICHT als HTTP-Endpunkt: eine Betriebssicht und ein Knopf
  "nochmal zustellen" brauchen Autorisierung, ein ungeschuetzter Endpunkt waere zusaetzliche
  Angriffsflaeche fuer genau die Daten, die AP22 schuetzt. Kennzahlen `collectQueueMetrics()` mit
  Zustaenden, Warteschlangentiefe, Alter, Journey-Aufschluesselung und Fehlerklassen, ebenfalls ohne
  Inhalte. Tests 27/27 task-eigen (Claim-Rennen, zwei parallele Worker, abgelaufene Lease,
  Absturz/Neustart, transient→Retry→Erfolg, Budget erschoepft, nicht wiederholbar, unbekanntes
  Ergebnis, Dead Letter, Wiedervorlage, Kennzahlen, Hintergrundlauf, DRY_RUN im Dauerbetrieb, alle
  sieben Journeys einzeln), Node-Suiten **274/274**, sechs Mutationsproben greifen. Ehrlich offen:
  LDC-17 Betriebssicht nur als CLI, eine autorisierte HTTP-Oberflaeche ist eine eigene Entscheidung
  · LDC-18 der Dispatcher laeuft pro Prozess, bei mehreren Instanzen ohne Fuehrungswahl (der atomare
  Claim macht es korrekt, aber unkoordiniert) · LDC-19 es gibt keinen Weg, beim Provider
  NACHZUSEHEN, ob eine Nachricht bei unbekanntem Ergebnis doch ankam — die Entscheidung bleibt
  menschlich und unbelegt; unveraendert offen LDC-01..LDC-16 mit Ausnahme der hier behobenen
  LDC-01/LDC-02/LDC-12. AP22 bleibt IN_PROGRESS, PT22.5 ist die naechste Aufgabe und AP23 bleibt
  NOT STARTED.
- PT22.3 CRM-Handoff: **PASS (2026-09-09, Fast-Delta V2)** — eine zentrale, truth-safe
  Zustellgrenze fuer alle sieben Journeys. Erneute ABWEICHUNG vom eigenen Vorgaenger-Handoff,
  benannt statt stillschweigend: §21.8 hatte die Endpunkt-Migration vorgeschlagen, die kanonische
  Aufgabenstellung definiert PT22.3 als CRM-Handoff — LDC-05/LDC-06 ruecken nach PT22.4. ZWEI
  Befunde, beide nachgemessen und nachgestellt: (1) **DRY_RUN galt als Zustellung**. Die
  Preview-Instanz ersetzte `sgMail.send` durch einen Stub mit 202, der Adapter sah Erfolg, der Lead
  wurde mit `delivered_at` als DELIVERED abgelegt — ein Datensatz, der behauptet, die Mail sei raus,
  obwohl nichts das Haus verlassen hat; das verletzt die harte Regel unmittelbar. Dieselbe Logzeile
  schrieb Empfaenger UND Betreff, und ein Betreff enthaelt hier regelmaessig den vollen Namen der
  Absenderin. (2) **Kein ausdruecklicher Timeout** an irgendeiner Stelle. Neu:
  `server/lead-foundation/crm-delivery.js` als EINZIGER Weg zum Provider — vorher lag dasselbe an
  drei Stellen (Klassifikation im Worker, Adapter in drei Slices, Preview-Schalter als globaler
  Monkey-Patch). `withDeliveryGuards` prueft DRY_RUN, BEVOR der Adapter aufgerufen wird (in einer
  Preview darf kein Provider kontaktiert werden, auch nicht durch einen Adapter mit eigenem
  Transport), begrenzt die Laufzeit auf 10 s und uebersetzt jedes Ergebnis in genau eine von sechs
  Klassen: DELIVERED, RETRYABLE_ERROR, TERMINAL_ERROR, NO_PROVIDER_CONFIGURED, DRY_RUN,
  UNKNOWN_RESULT. Die Unterscheidung RETRYABLE vs. UNKNOWN ist keine Feinheit — beim ersten ist
  gesichert, dass nichts ankam, beim zweiten nicht; ein automatischer zweiter Versuch erzeugte dort
  eine ZWEITE Mail. Timeouts landen deshalb in RECONCILIATION_REQUIRED (aus PT22.2) ohne
  Wiederholung. Routing 7/7 auf sieben VERSCHIEDENE Ziele, ausschliesslich aus `lead.journey`; ein
  mitgeschicktes `target`/`crmTarget`/`to` wird ignoriert, ein Adapter fuer ein Ziel ohne Journey
  beim Konstruieren abgelehnt. `crmLogFields` baut die Logfelder auf statt zu filtern — nur sieben
  allowlistete Felder existieren; ein echter Zustellversuch wurde protokolliert und der Logstrom
  durchsucht, weder Adresse noch Name noch Nachrichtentext erscheinen. Keine Geheimnisse und keine
  Mailadresse im Quelltext der Grenze. Tests 21/21 task-eigen, Node-Suiten **247/247**, fuenf
  Mutationsproben greifen (DRY_RUN ruft trotzdem auf, DRY_RUN als Erfolg, Timeout entfernt,
  Log-Allowlist ausgehebelt, Ziel aus dem Lead-Objekt). Eine bestehende Zusicherung angepasst:
  ap21-closure prueft jetzt das VERHALTEN des aufgeloesten Adapters statt seines Klassennamens —
  die staerkere Aussage. Ehrlich offen: **LDC-14 — nur 3 von 7 Zielen haben ueberhaupt einen
  Adapter**; `epigenetics_inquiry` und `content_download` konstruieren `new CrmRouter()` ganz ohne
  Adapter, speichern ihre Anfragen und stellen sie nie zu (ehrlich als NO_PROVIDER_CONFIGURED
  gemeldet, aber niemand bekommt sie ueber diesen Weg) · LDC-15 der deliveryKey ist KEIN
  Provider-Idempotenzschluessel, SendGrid bietet keinen; der Schutz gegen Doppelzustellung beruht
  darauf, dass UNKNOWN_RESULT nicht wiederholt wird · LDC-16 der DRY_RUN-Stub bleibt als Netz fuer
  die Legacy-Mailpfade; unveraendert offen LDC-01..LDC-13. AP22 bleibt IN_PROGRESS, PT22.4 ist die
  naechste Aufgabe und AP23 bleibt NOT STARTED.
- PT22.2 Persistentes Lead-Datenmodell: **PASS (2026-09-09, Fast-Delta V2)** — das Modell auf 7/7
  konsolidiert. ABWEICHUNG vom eigenen PT22.1-Handoff, benannt statt stillschweigend: §20 hatte die
  Endpunkt-Migration als PT22.2-Write-Set vorgeschlagen, die kanonische Aufgabenstellung definiert
  PT22.2 aber als Datenmodell — die Aufgabenstellung hat Vorrang, die Endpunkte ruecken nach PT22.3.
  Migration `003_lead_model_consolidation.sql`: `RECONCILIATION_REQUIRED` als eigener Zustand (ein
  Provider-Timeout landete bisher in FAILED_TERMINAL und behauptete damit Wissen, das es nicht gibt
  — bei ETIMEDOUT ist offen, ob die Mail rausging; die Outbox bleibt terminal, es wird also weiterhin
  NICHTS automatisch nachgesendet) · `QUEUED` als kanonischer Name des Wartezustands, `PENDING_HANDOFF`
  nur noch lesbarer Altwert · `VALIDATED` plus Ereignis `LEAD_VALIDATED` · `reference` als eindeutige
  Spalte statt nur im JSON der Consumer-Bestellung · `dedup_key` (nur SHA-256, nie die E-Mail) ·
  `retention_delete_after` als indizierte Spalte · vier Lebenszyklus-Zeitstempel. Der gefaehrliche
  Teil: SQLite kann eine CHECK-Bedingung nicht per ALTER TABLE aendern, ein neuer Statuswert verlangt
  einen Tabellenumbau — mit aktiven Fremdschluesseln haette `DROP TABLE leads` die Kindzeilen in
  lead_outbox, lead_events und resource_entitlements per ON DELETE CASCADE MITGELOESCHT.
  `applyMigrations` schaltet sie deshalb um den Lauf herum ab und prueft danach mit
  `foreign_key_check`; die Mutationsprobe belegt, dass der Schutz greift. Dedup ist journeyspezifisch
  mit eigenem Fenster je Journey und mindestens einem Feld ausser der E-Mail — ein globales
  E-Mail-Dedup haette verschluckt, dass dieselbe Person am selben Tag Support anfragt UND ein
  Whitepaper laedt UND bestellt. Retention enthaelt NUR die eine entschiedene Frist (support 90 Tage
  aus AP20); fuer die uebrigen sechs steht `null` — nicht "unbegrenzt", sondern "Entscheidung fehlt"
  (LDC-11, Datenschutz). Datenminimierung gemessen: 3–14 Subjektfelder je Journey, 20 allowlistete
  journey-neutrale Kontextfelder; die beiden neuen (`reportArea`, `orgType`) sind bewusst kategorial,
  weder Rechenwerte noch Praxisname. Tests 16/16 task-eigen, darunter der Containerfall: der ECHTE
  server.js startet auf einer Altbestand-Datenbank, migriert beim Oeffnen und nimmt eine neue Anfrage
  mit 202 an, waehrend der Altbestand unveraendert danebenliegt. Node-Suiten **226/226**, alle Guards,
  typecheck, ESLint, Prettier. Vier Mutationsproben greifen. ACHT bestehende Testzusicherungen
  angepasst, weil sie das ALTE Verhalten festhielten (vier Ereignisfolgen, drei Timeout-Zustaende,
  zwei Wartezustaende) — die Substanz blieb jeweils erhalten. Ehrlich offen: LDC-11 keine
  Aufbewahrungsfrist fuer sechs Journeys, LDC-12 kein Werkzeug zur Klaerung von
  RECONCILIATION_REQUIRED, LDC-13 `findRecentDuplicate()` existiert, wird aber von keiner Journey
  aufgerufen; unveraendert offen LDC-01..LDC-10. AP22 bleibt IN_PROGRESS, PT22.3 ist die naechste
  Aufgabe und AP23 bleibt NOT STARTED.
- PT22.1 Gemeinsamer Formular-/API-Standard: **PASS (2026-09-09, Fast-Delta V2)** — die einmalige
  bounded Capability-/Journey-Discovery. Befund: **5 von 7** Journeys liegen bereits vollstaendig
  auf der Shared Lead Foundation (contact, support, consumer_order, epigenetics_inquiry,
  content_download) — persistent, idempotent, retryfaehig, rate-limitiert, consent-getrennt, am
  Quelltext bestaetigt. Die beiden fehlenden fehlten aus konkretem Grund: `roi_report` laeuft als
  reiner Mailendpunkt (`/api/roi-report`, **0** createLead-Aufrufe im gesamten Handler, altes
  Antwortformat `{success}`), und `practice_order` existierte ueberhaupt nicht als Journey — eine
  Praxisbestellung laeuft durch `/api/contact` und wird dort an einem MAGIC STRING erkannt
  (`area === 'Vitamin D3+K2 Spray BESTELLUNG'` entscheidet ueber den Mailempfaenger; gesetzt von
  VitaminD3SprayPage.tsx und VitaminD3ImplantologyPage.tsx). Geliefert: Registry auf **7/7** in
  `JOURNEY_REGISTRY` mit ehrlichem Zustand je Journey (ON_FOUNDATION / LEGACY_MAIL_ONLY /
  NOT_YET_TYPED), `LEAD_JOURNEYS` und `DEFAULT_JOURNEY_ROUTES` daraus ABGELEITET statt
  zweitgepflegt (vorher zwei Stellen; eine neue Journey ohne CRM-Route haette den
  CrmRouter-Konstruktor beim Start zerlegt) · neues `api-contract.js` mit dem gemeinsamen Envelope
  (success, requestId, journey, state, retryable, messageKey, fieldErrors) und Fehlerkatalog. Vier
  Angaben fehlten bisher ueberall: requestId, state auf Fehlerantworten, retryable und messageKey —
  letzterer lag in FUENF Clients dupliziert. Leckschutz: das Envelope filtert nicht, sondern baut
  nur auf; ein unbekannter Code wird zu JOURNEY_UNAVAILABLE statt durchgereicht (gemessen mit
  SENDGRID_401, ECONNREFUSED, SQLITE_CONSTRAINT und einem script-Tag), fieldErrors nennt nur
  Feldnamen und nie Inhalte, logSafeError liefert genau journey/errorClass/requestId. `/api/chat`
  ist keine Journey und steht nicht in der Registry. NEU: `building-docs/LEAD-DATA-CONTRACT.md` mit
  Capability-Matrix, 7-Journey-Matrix, API-/Fehlervertrag, Consent- und Abuse-Grundlinie und dem
  PT22.2-Write-Set. Tests 20/20 task-eigen; vier Mutationsproben (Journey entfernt, unbekannte
  Codes durchgereicht, Rate Limit abgenommen, Feldfehler-Normalisierung ausgehebelt) lassen die
  zustaendigen Tests fallen. Node-Suiten **236/236**, alle Guards, typecheck, ESLint, Prettier.
  **KEIN Endpunkt migriert** — das ist Absicht und der Write Set von PT22.2. Ehrlich offen:
  LDC-01 kein Hintergrund-Worker (Outbox dreht nur bei eingehenden Requests), LDC-02 keine
  Dead-Letter-Sicht, LDC-03 keine Retention, LDC-04 kein echtes CRM (alle Ziele sind Team-Mails),
  LDC-05 roi_report ohne Persistenz, LDC-06 practice_order untypisiert, LDC-07 support ohne
  Marketing-Consent (Bestand, benannt statt stillschweigend), LDC-08 Code→Text in fuenf Clients
  dupliziert, LDC-09 Rate Limit nur prozesslokal. AP22 bleibt IN_PROGRESS, PT22.2 ist die naechste
  Aufgabe und AP23 bleibt NOT STARTED.
- AP21: **COMPLETE (CON 40/40 · C21 50/50, 2026-09-08)** — PT21.1–PT21.7 **PASS**,
  AP21 Closure **PASS**. Consumer Shell, 3x10, Content Model, Ordering, Persistence,
  CRM/Retry, Idempotency, Abuse Protection, SEO, A11y und Performance jeweils **PASS**;
  CONSUMER-CONTRACT **current**; Shared Lead Foundation **CONSUMED**; AP22 Cross-Journey
  Lead Platform **NICHT als complete behauptet**.
- AP21-CLOSURE: **PASS (2026-09-08)** — unabhaengiger finaler Paket-Gate, alles neu gemessen und
  KEIN PT-PASS blind uebernommen. Der Gate leitet die 30 Routen aus `STATIC_ROUTE_DEFINITIONS`
  (routeType CONSUMER_PRODUCT) x `SUPPORTED_LANGUAGES` ab statt aus einer Testliste, misst die
  Bestellstrecke gegen ein echtes Backend mit frischer Datenbank und liest danach die Datenbank,
  statt der Antwort zu glauben. Gemessen: 30/30 HTTP 200 ohne Basic Auth und ohne Header-noindex,
  praefixloser Pfad 301 auf /de/, 0 EN-Zwangsredirects · 30/30 genau ein <main> mit tabindex=-1,
  Skip-Link als erstes Tab-Ziel, Consent-Banner, alle drei Rechtsseiten verlinkt · 30/30 SSR-Head
  im ersten Byte inkl. freigegebenem SEO-Titel der Locale · 30/30 Headline, Pflichthinweis, >=5
  FAQ, Bestell-CTA mit allowlisteter ID, Hero-Alt der Locale · 0 DE-Dauerfallback (alle Prosa >=25
  Zeichen geprueft, 11 begruendete Kognaten) · Claim-Audit 0 mit sprachspezifischen medizinischen
  Vokabularen, Negationserkennung UND Gegenprobe, dass der Pflichthinweis wirklich auf jeder Seite
  steht · Schema 30/30 ohne offers/price/availability/rating/review/gtin/sku/mpn, Product.name ist
  der Produktname der Locale · SEO 30/30 index/follow, Self-Canonical, hreflang x10 + x-default de,
  Sitemap exakt 30, robots.txt ohne Disallow · Social je Familie genau ein erreichbares Bild,
  og:locale de_DE/en_GB, og:image:alt in der Sprache der Seite, kein Sprachsegment im Bildpfad ·
  interne Verlinkung in JEDER Locale eingehend, alle mit Praefix, 0 tote Links · Ordering 3/3
  persistiert mit Ereignisfolge vor dem Handoff, Outbox CRM, ehrlich NO_PROVIDER_CONFIGURED ·
  Idempotenz, 409-Konflikt, Honeypot ohne Persistenz, 10 Ablehnungsfaelle, 429 je Absender ·
  Consent in DREI Zustaenden (vor der Entscheidung, abgelehnt, erteilt) — Bestellung laeuft in
  allen dreien, 0 Provider-Requests und 0 dataLayer-Eintraege vor der Einwilligung · Axe
  serious/critical 0 auf allen 30 Seiten und im Bestelldialog · 36 Umbruchkombinationen 0px ·
  Bildbudget eingehalten, Hero WebP/eager/fetchpriority/feste Masse · Provider-Ausfaelle
  node-seitig: Retry bis zur Zustellung, ehrliches Aufgeben, Timeout als PROVIDER_RESULT_UNKNOWN
  ohne blinden Replay, Worker-Replay ohne Doppelzustellung. Tests: Closure-Spec 21/21 (voller
  Produktionsbuild + echtes Backend) + Closure-Node 9/9; Korroboration PT21.1–21.7 8/8/8/8/8/11/
  12/17; Node-Suiten 216/216; alle Guards inkl. check:consumer-images; typecheck, ESLint, Prettier.
  Zwei Mutationsproben (kuenstlicher DE-Fallback, echtes italienisches Heilversprechen "guarisce")
  lassen genau die beiden zustaendigen Tests fallen. DREI Fehlbefunde im ersten Lauf waren
  ausnahmslos Messfehler, am Objekt nachgewiesen: englisch "cure" steht ausschliesslich im
  kosmetischen PFLICHTHINWEIS ("not intended to diagnose, treat, cure or prevent"), italienisch
  "cura/cure" ist das Substantiv Pflege, und der it-Alt-Text `dell'ufficio` steht im Attribut als
  `dell&#39;ufficio` — mein Vergleich war unmaskiert. False-Ready-Audit 0 Befunde (12 Verdachte
  einzeln gegen die Quellen geprueft). AP22-Grenze: fuenf Journeys, alle auf createLead derselben
  Foundation, keine consumer-eigene Tabelle, keine zweite Plattform. Ehrlich offen und KEIN Fail:
  SEO-01 (0/36 eingehende Links aus dem Hauptauftritt — Hub und Menue sind per AP21-Regel
  ausgeschlossen, es braucht eine IA-Entscheidung), PERF-03, CO-03..CO-06, DU-05, DU-06 sowie
  FLAKE-01 (ein einzelner, NICHT reproduzierbarer PT21.7-Fehlschlag in einem Batchlauf; vier
  folgende Laeufe inkl. exakter Batch-Reihenfolge 17/17 sauber, Testname im gekuerzten Report
  nicht erfasst — Ursache unbekannt und nicht erfunden). **AP21 = COMPLETE. Next: AP22
  (NOT STARTED, nicht gestartet).**
- Consumer-Integration: **ACTIVE / PT21.7 PASS** — der breite Runtime-/A11y-/Performance-/
  Ordering-Gate gegen einen VOLLEN Produktionsbuild (Client + SSR) und erstmals gegen ein ECHTES
  Backend: Browser → SSR-Proxy → `server/server.js` → SQLite, danach die Datenbank direkt gelesen.
  Genau diese Luecke hatte der PT21.6-Handoff vermerkt. Echter Befund und behoben: die
  Consumer-Bilder kamen spaeter ins Repository als der Rest und sind nie durch `optimize-images.mjs`
  gelaufen — 33 WebP-Geschwister im uebrigen `src/assets`, KEINES im Consumer-Ordner. Gemessen:
  Heros mit 1122px nativ in ein 358–570px breites Feld (Faktor 2,0x–3,1x), ohne srcset, ohne WebP,
  ohne width/height (Layoutsprung) und ohne fetchPriority am LCP-Bild. Neu: Generator
  `scripts/build-consumer-images.mjs` (3 WebP-Breiten je Bild, aus der gemessenen Darstellung
  abgeleitet), `src/content/consumer/images.ts` als einzige Bildquelle, Komponente
  `ConsumerPicture` in der Shell, Drift-Guard `check:consumer-images`. Die JPEG-Originale bleiben
  als <picture>-Fallback UND als og:image (Social-Crawler sind bei WebP unzuverlaessig). Ergebnis
  mit derselben Methode vorher/nachher gemessen: erster Bildschirm bei 390px Spray 332→36 KB,
  Masken 206→24 KB, Duo 279→29 KB, zusammen 817→89 KB; Ueberdimensionierung 2,0–3,1x → 0,9–1,1x.
  Budget 120 KB je Produkt als Test festgeschrieben. NICHT geloescht: `spray-hero-office-single.jpeg`
  wird von keiner Produktivdatei importiert, landet in keinem Bundle und kostet zur Laufzeit null
  Bytes — reine Repository-Hygiene, als PERF-03 owner-gebunden statt eigenmaechtig entfernt.
  Breit gemessen: 30/30 gerendert mit genau einer H1, 0 DE-Lecks, 0 rohe i18n-Schluessel, 0
  Hydrierungsfehler, Recht und Consent auf jeder Seite; 30 Sprachwechsel ueber den echten
  Umschalter, jeder behaelt das Produkt; Axe serious/critical = 0 auf allen 30 Seiten UND im
  Bestelldialog je Produkt; 30/30 Skip-Link als erstes Tab-Ziel auf #main-content, genau ein <main>
  mit tabindex=-1, keine uebersprungene Ueberschriftenebene; Formular ohne unbeschriftetes Feld,
  Dialog mit aria-modal/aria-labelledby, Fehler als role=alert; 36 Umbruchkombinationen (3 Produkte
  x 4 lange Locales x 3 Breiten) mit 0px Ueberlauf, Touch-Ziel >= 44px. Ordering live: alle drei
  Produkte wirklich persistiert mit kanonischem Slug, Variante, Menge und PDX-Vorgangsnummer;
  Ereignisfolge RECEIVED→PERSISTED→PENDING vor dem Handoff; ohne Provider ehrlich FAILED_TERMINAL /
  NO_PROVIDER_CONFIGURED ohne Kaufbehauptung; Replay identisch = derselbe Vorgang, abweichender
  Rumpf = 409; Honeypot 200 ohne Persistenz, Allowlist 400, Rate Limit 429 je Absender; Bestellung
  ohne jede Consent-Entscheidung laeuft durch mit 0 Provider-Requests und 0 dataLayer-Eintraegen.
  Tests 17/17; ohne Regression Shell 8/8, Spray 8/8, Masken 8/8, Duo 8/8, Ordering-Client 11/11,
  SEO 12/12 (og:image weiterhin JPEG), Node 207/207, alle Guards. Drei Mutationsproben lassen die
  neuen Guards fallen. FUENF eigene Testdefekte gefunden und behoben, keiner ein Produktfehler —
  am wichtigsten: Axe meldete an 26 Stellen Kontrastfehler, nachgemessen ist der Knoten mit
  #0f766e auf #f8fafc bei 5,23:1 sauber; meine Warteschleife akzeptierte `opacity === 0` als
  fertig, und das ist genau der Zustand VOR der Einblendung. AP21 bleibt IN_PROGRESS, AP21-CLOSURE
  ist die naechste Aufgabe und AP22 bleibt NOT STARTED.
- Consumer-SEO: **ACTIVE / PT21.6 PASS** — der breite 30-Routen-Gate (3 Familien x 10 Locales),
  gemessen an der ROHEN Serverantwort gegen einen vollstaendigen Produktionsbuild (Client + SSR im
  isolierten outDir, `dist/` unberuehrt). Ergebnis: **es gab nichts zu reparieren** — die
  SEO-Architektur aus PT21.1 haelt. PT21.6 hat deshalb **keine einzige Produktivdatei veraendert**,
  nur zwei neue Testdateien, die den Zustand breit messen und festnageln. 30/30 HTTP 200 ohne
  Weiterleitung, ohne Basic Auth, ohne Header-noindex · 0 von 30 gueltigen Locales wird umgeleitet,
  schon gar nicht nach EN; nur der praefixlose Pfad geht 301 auf DE · 30/30 index/follow in `robots`
  UND `googlebot`, deckungsgleich mit der Registry-Deklaration · 30/30 genau ein Self-Canonical,
  `og:url` identisch · 30/30 zehn hreflang plus x-default auf de, reziprok · 30/30 haben Title,
  Description, Canonical, hreflang, OG, JSON-LD und H1 bereits im ERSTEN Byte · Sitemap 390 URLs
  gesamt, davon exakt 30 Consumer, dublettenfrei, jede mit 200 · robots.txt ohne Disallow auf
  /consumer · Social: je Familie genau ein eigenes, erreichbares Bild, `og:locale` korrekt im
  OpenGraph-Format `de_DE`/`en_GB`, kein Sprachsegment im Bildpfad (keine falsche
  Locale-Behauptung), Alt-Text x10 · Schema: Product + Breadcrumb + FAQ, kein offers/price/
  availability/rating/review/gtin/sku, auch nicht verschachtelt — der zentrale Builder
  `createProductSchema` kann diese Felder strukturell gar nicht erzeugen · interne Verlinkung:
  jedes Produkt hat in JEDER Locale eingehende Links, alle mit Sprachpraefix (keine
  Redirect-Quellen), 270 distinkte interne Links geprueft, 0 tot. Tests 12/12; Guards check:routes,
  check:nav-targets, check:i18n, check:seo (G3 39 Familien/390 URLs), check:internal-findability,
  check:search-index, check:befunde-seo alle gruen. Zwei Mutationen (Registry auf NOINDEX,
  erfundenes offers im Schema-Builder) lassen 7 von 12 Tests fallen. Zwei eigene Fehler dabei
  gefunden: mein Title-Regex ignorierte react-helmets `data-rh` (30 Fehlbefunde, meine Schuld), und
  die erste Mutationsprobe deckte eine ECHTE Luecke im Gate auf — bei Registry-NOINDEX kollabierte
  das Canonical, waehrend die Seite weiter `index, follow` auslieferte; Registry und gerenderter
  Head sind zwei Quellen, und ich hatte nur die zweite gemessen. Der Abgleich ist jetzt ein eigener
  Test, und der `serial`-Modus ist raus, damit der Gate alle Befunde zeigt statt beim ersten
  abzubrechen. Ehrlich offen (`SEO-01`): von den 36 nicht-Consumer-Seiten der DE-Sitemap verlinkt
  KEINE in den Cluster — gemessen 0/36. Kein Defekt der 30 Routen, aber ohne Einstiegspunkt aus dem
  Hauptauftritt; nicht behoben, weil die AP21-Regeln beide dafuer verfuegbaren Mechanismen
  namentlich ausschliessen (`CONSUMER_HUB = NOT_REQUIRED`, Hauptmenue kein DoD) — es braucht eine
  IA-Entscheidung. AP21 bleibt IN_PROGRESS, PT21.7 ist die naechste Aufgabe und AP22 bleibt
  NOT STARTED.
- Consumer Ordering: **ACTIVE / PT21.5 PASS** — der Bestellpfad lief bis hierhin als reiner
  Legacy-Mailendpunkt: keine Persistenz, keine Idempotency, kein Retry und — ungebremst — kein
  Rate Limit; ein SendGrid-Fehler hat die Bestellanfrage ersatzlos verloren, `quantity` kam als
  englischer Freitext aus dem Client direkt in die Mail. Neu: `server/consumer-order.js` als
  Journey-Slice auf der geteilten lead-foundation (Muster contact-lead/support-case, KEINE zweite
  Plattform): validieren → Produkt/Variante/Menge allowlisten → Processing-Consent → Lead + Outbox
  committen → CRM-Handoff. `formLimiter` jetzt am Endpunkt (429 pro IP gemessen, fremde IP
  unberuehrt). Idempotency-Key Pflicht; Replay liefert denselben Lead, ein abweichender Body unter
  demselben Key 409. Vorgangsnummer `PDX-XXXXXXXX` deterministisch aus dem Key. Offene Frage aus
  dem PT21.4-Handoff ENTSCHIEDEN statt vereinheitlicht: der Route-Slug ist kanonisch, die kurze
  Bestell-ID bleibt gebundener Alias — beides feste Kennungen, der Client bleibt unveraendert und
  die drei Produkt-Suiten messen weiter dasselbe. Mengen-Allowlist 1–3 oder ausdruecklicher
  Beratungsfall (`quantity: 0`, `quantityMode: ADVISE`); fremde Variante wird abgelehnt statt still
  auf die Standardvariante gefaltet. Consent getrennt: Verarbeitung Pflicht mit Zeitstempel,
  Marketing optional als zweite Checkbox; eine Analytics-Einwilligung ist an keiner Stelle
  Voraussetzung — Bestellung ohne jede Consent-Entscheidung laeuft durch, dabei 0 Provider-Requests
  und 0 dataLayer-Eintraege (`pushConsumerEvent` als Consent-Gate). Statuswahrheit: Bestellanfrage,
  kein Kaufvertrag; ohne Provider ehrlich NO_PROVIDER_CONFIGURED, Timeout als
  PROVIDER_RESULT_UNKNOWN ohne blinden Replay. Foundation-Delta klein und journey-neutral
  (`normalizeContext` um reference/productId/variant/quantity; `MAIL_COPY.consumerOrder` x10).
  Tests: 23/23 Journey + 5/5 HTTP + 11/11 Browser, Spray/Masks/Duo 8/8/8 und Inhaltstest 26/26 ohne
  Regression, Server-/Node-Suiten 207/207, alle Guards gruen. Fuenf Mutationsproben belegen, dass
  die Guards greifen; die erste Fassung der Persistenz-Reihenfolge-Probe schlug nicht an und wurde
  korrigiert. Kein voller Produktionsbuild. Ehrlich offen: kein Hintergrund-Worker (Outbox dreht
  nur bei eingehenden Requests weiter), keine Retention-Frist fuer Bestell-Leads, CRM ist weiterhin
  eine Team-Mail — alle drei journeyuebergreifend und AP22-Owner. AP21 bleibt IN_PROGRESS,
  PT21.6 ist die naechste Aufgabe und AP22 bleibt NOT STARTED.
- Inside-Out-Care-Duo: **ACTIVE / PT21.4 PASS** — 61 `duo.*`-Schluessel x10 mit identischer
  Struktur; sechs Strings sind in einzelnen Sprachen mit DE identisch und wurden einzeln begruendet
  ("Routine" in de/en/fr/it, das Lehnwort "Shop Duo" in de/da, "1 × Vitamin D3+K2 Spray" als Ziffer
  plus Produktname) — kein Fallback. Zum dritten Mal nannte das Product-Schema die
  H1-Marketingzeile als `Product.name`; es nennt jetzt den realen Produktnamen. `formatCurrency`
  mit den Literalen 49.9 und 2, die Kennzahl `'1 + 5'` und die OG-Masse lagen fest im JSX und
  kommen jetzt aus dem Produktmodell. Wichtigster Unterschied zu Spray und Masken: der Duo-
  Paketpreis ist ECHT BELEGT — 49,90 EUR stehen in `duo.copy_016` in allen zehn Locales, weshalb er
  anders als die unbelegten 169 EUR und 45 EUR NICHT entfernt, sondern mit Nachweis ins Modell
  aufgenommen wurde; ein Test prueft, dass der Betrag in der freigegebenen Copy JEDER Locale
  wirklich vorkommt. Der monatliche Zusatzbetrag von 2 EUR dagegen stammt nur aus dem Quelltext:
  das Repository flaggt ihn an zwei Stellen selbst als offen (CONFIRM in `PriceBadge.tsx` und ein
  CONFIRM-Kommentar in `DuoPage.tsx`). Er bleibt sichtbar, weil bestehender Bestand, ist aber als
  `CODE_ONLY_UNVERIFIED` markiert und owner-bound. Kein `offers` im Schema, solange Verfuegbarkeit
  und Konditionen unbelegt sind. Bundle-Wahrheit an drei Stellen deckungsgleich geprueft: die
  freigegebene Copy, die Server-Allowlist und das neue `components`-Feld im Modell nennen
  uebereinstimmend 1 Spray-Flasche plus 1 Box mit 5 Masken — ausdruecklich NICHT den 12er-Pack,
  der in `copy_014` korrekt nur als separat bestellbare Alternative erscheint. Ueberlauf bei
  390/768/1440 und Axe serious/critical wurden gemessen und waren bereits 0. Tests: Inhaltstest
  26/26 (Spray+Masks+Duo), Browsertest 8/8, alle drei Produkt-Suiten und die Shell-Suite ohne
  Regression, Unit/Node 283/283, alle Guards gruen. Kein voller Produktionsbuild. AP21 bleibt
  IN_PROGRESS, PT21.5 ist die naechste Aufgabe und AP22 bleibt NOT STARTED.
- Hydrating-Masks: **ACTIVE / PT21.3 PASS** — die Locale-Dateien waren wie beim Spray sauber
  (89 `mask.*`-Schluessel x10, identische Struktur); genau ein nl-String ist mit DE identisch,
  "Reinigen" ist im Niederlaendischen aber dasselbe Wort — ein echtes Kognat, kein Fallback, und
  als solches im Test dokumentiert. Die Luecke lag erneut im Code. Behoben: ein Listenpreis von
  45 EUR stand unbelegt im JSX, obwohl `PriceBadge` fuer die Masken bewusst gar keine EUR-Angabe
  traegt — entfernt, `listPrice` ist `null`. Das Product-Schema nannte die H1-Marketingzeile als
  `Product.name` und nennt jetzt den realen Produktnamen; Breadcrumb ebenso. `'5'`, `'15 ml'` und
  `'15–30'` standen als Literale im JSX: die Zahlenspanne schreibt nicht jede Sprache gleich, it,
  da und nl nutzen in ihrer freigegebenen Copy einen Bindestrich, de/en/pl/pt/cs einen
  Halbgeviertstrich — gemessen ueber ALLE mask-Strings, nachdem eine erste Messung an zwei
  Schluesseln ein falsches Bild ergeben hatte. Die Werte liegen jetzt lokalisiert in i18n und
  kommen aus dem gemeinsamen Produktmodell (`MASKS_PRODUCT`). Kontrast 3,22:1 im
  Anwendungshinweis behoben; Axe serious/critical 0 auf der ganzen Seite. Ueberlauf bei
  390/768/1440 wurde gemessen und war bereits 0 — anders als bei der Spray-Seite gibt es hier
  keine Spezifikationstabelle. Alle Masken-Zahlen sind durch freigegebene Copy gedeckt; anders als
  beim Spray (25 µg K2) gibt es nichts owner-bound zu melden, was ein Test ausdruecklich
  festhaelt. Claim-Sicherheit: saemtliche medizinischen Begriffe stehen ausschliesslich in den
  zwei kosmetischen Pflichthinweisen und verneinen dort ihre eigene Anwendung — das Muster ist
  sprachbewusst, weil italienisch "cure" Pflege heisst und zwei Fehlalarme erzeugt hatte. Der
  Bestellkontext sendet die allowlistete Kennung `masks`. Tests: Inhaltstest 17/17 (Spray+Masks),
  Browsertest 8/8 zweimal stabil, Spray-Suite 8/8 und Shell-Suite 8/8 ohne Regression, Unit/Node
  274/274, alle Guards gruen. Ein Testdefekt behoben: der Sprunglink-Test aus PT21.1 verlor unter
  Last den Fokuswechsel vor der Hydration. Kein voller Produktionsbuild. AP21 bleibt IN_PROGRESS,
  PT21.4 ist die naechste Aufgabe und AP22 bleibt NOT STARTED.
- Vitamin-D3-Spray: **ACTIVE / PT21.2 PASS** — die Locale-Dateien waren bereits sauber (109
  `spray.*`-Schluessel x10, identische Struktur, 0 Strings identisch mit DE); die Luecke lag im
  Code. Gefunden und behoben: `'1000 IU Vitamin D3 + 25 µg Vitamin K2'` stand als Literal im JSX
  und ging damit in ALLEN zehn Locales englisch raus, obwohl die freigegebene Copy die Einheit
  lokalisiert (IE, UI, j.m, IU) — dasselbe galt fuer die Kennzahlenreihe. Beides liegt jetzt in
  i18n (`spray.facts.dosage_value`, `spray.stats.*` x10) und wird aus einem gemeinsamen
  Produktmodell gerendert. Ein Listenpreis von 169 EUR stand unbelegt im JSX — die Zahl kommt in
  keiner der zehn Locale-Dateien vor, und `PriceBadge` haelt fuer diese Strecke ausdruecklich
  fest, dass kein Listenpreis im DOM stehen soll; der Preis ist entfernt und `listPrice` ist
  `null` statt eines Platzhalters. Das Product-Schema nannte die H1-Marketingzeile als
  `Product.name` und nennt jetzt den realen Produktnamen; Breadcrumb ebenso. Die beiden aus
  PT21.1 uebergebenen Defekte sind geschlossen: CD-01 (26px Ueberlauf bei 390px) durch eine
  stapelnde Spezifikationstabelle, gemessen 0 bei 390/768/1440 in de/pl/cs, und CD-02
  (Kontrast 3,22:1) — Axe serious/critical ist jetzt auf der GANZEN Seite 0. Neu ist
  `src/content/consumer/products.ts` als gemeinsames Produktmodell fuer PT21.3/PT21.4: es trennt
  Identitaet (Route-Slug vs. serverseitig allowlistete Bestell-ID), Medien mit aus der Datei
  gemessenen Massen und Fakten als i18n-Schluessel — und weist je Zahl die Provenienz aus.
  Ehrlich als ungedeckt gefuehrt: 25 µg Vitamin K2 steht nur im Quelltext, bleibt sichtbar (kein
  erfundener Wert, sondern Bestand) und ist owner-bound. Claim-Scan ueber 109 Schluessel x10
  gegen Heilaussagen, Vorbeugung, Krankheit, Immunwirkung, Garantie, Preis, Bewertung,
  Verfuegbarkeit und Zertifikat: 0 echte Treffer. Der Bestellkontext sendet die stabile,
  serverseitig allowlistete Kennung `spray`; die Abweichung zum Route-Slug bleibt bewusst
  PT21.4/PT21.5. Tests: Inhaltstest 8/8, Browsertest 8/8, PT21.1-Shell-Suite 8/8 ohne Regression,
  direkte Abhaengigkeitssuiten 102/102, Unit/Node 265/265, alle Guards gruen. Ein Guard wurde
  nachgezogen: `check-seo.ts` prueft die OG-Masse pro Seite ueberschreibbar, weil die Spray-Seite
  sie jetzt aus dem Modell bezieht — alle drei Hero-Bilder sind kontrolliert 1122x1402. Kein
  voller Produktionsbuild. AP21 bleibt IN_PROGRESS, PT21.3 ist die naechste Aufgabe und AP22
  bleibt NOT STARTED.
- Consumer-Shell: **ACTIVE / PT21.1 PASS** — die drei Landingpages laufen jetzt in einer
  gemeinsamen `ConsumerShell`. Der Ausgangszustand war gemessen und eindeutig: auf allen 30
  Consumer-Routen gab es **kein `<main>` und keinen Sprunglink** (0/30 im gebauten
  SSR-Dokument). Beides steht jetzt 30/30, der Sprunglink als erstes Element im Dokument, und der
  Fokus landet nachweislich auf `#main-content` statt nur zu scrollen. Die Shell uebernimmt
  zusaetzlich den Footer, womit Impressum, Datenschutz und AGB auf 30/30 Routen erreichbar sind;
  der Cookie-Banner bleibt bewusst der siteweite aus `App.tsx` statt eines zweiten. Unveraendert
  bestaetigt: 30/30 HTTP 200, Canonical und 10 hreflang plus x-default=de im ERSTEN Response,
  keine EN-Zwangsredirects (jede gueltige Locale antwortet direkt mit 200), `/consumer` bleibt
  404 und damit `CONSUMER_HUB = NOT_REQUIRED`, Sprachumschalter 10/10 mit erhaltenem
  Produkt-Slug. Im Shell-Scope behoben: vier Kontrastwerte unter 4,5:1 in `shell.tsx` und ein
  Header-Ueberlauf von 15px bei genau 768px, wo Navigation und Desktop-CTA gleichzeitig zuschalten
  waehrend der Burger verschwindet (nachgemessen bei sechs Breiten, Ueberlauf 0). Bewusst NICHT
  behoben, weil Produktinhalt und damit PT21.2/PT21.7: 26px Ueberlauf bei 390px auf der
  Spray-Seite (unabhaengig vom `<main>`-Layout reproduziert) und ein Kontrast von 3,22:1 im
  Dosierungshinweis — beide mit Messwert und Ort in `CONSUMER-CONTRACT.md`. Wichtigster
  Discovery-Befund fuer spaeter: der Bestellpfad `/api/consumer-order` laeuft NICHT auf der
  Shared Lead Foundation — keine Persistenz, kein Outbox/CRM, kein Retry, keine Idempotency, kein
  Rate Limit, keine Trennung von Processing- und Marketing-Consent und keine Mengen-Allowlist,
  obwohl die Journey `consumer_order` in der Foundation samt CRM-Ziel bereits registriert ist
  (Owner PT21.4/PT21.5). Tests: PT21.1-Suite 8/8, direkte Abhaengigkeitssuiten 102/102,
  Unit/Node 257/257, `check:routes`/`check:i18n`/`check:seo`/`check:colors`/`check:search-index`/
  Typecheck/Lint/Prettier gruen. Kein voller Produktionsbuild (Fast-Delta V2). AP21 bleibt
  IN_PROGRESS, PT21.2 ist die naechste Aufgabe und AP22 bleibt NOT STARTED.
- About PT20.1: **PASS (2026-09-02, Fast-Delta V2)** — About-Seite als zehnsprachige
  Trust-/Positionierungsseite fertiggestellt. Bounded AP20-Discovery ausgefuehrt und in
  `building-docs/CORPORATE-CONTACT-LEGAL-CONTRACT.md` konsolidiert. Aenderungen: neue
  `AboutPillarsSection` stellt Diagnostik, IglooPro und Epigenetik als drei eigenstaendige
  Geschaeftssaeulen dar (Copy = freigegebene Homepage-Pillar-Wahrheit HCL-007..HCL-009 aus
  home.json, x10 in about.json, keine erfundenen Aussagen); Hero-CTA aller zehn Locales auf die
  freigegebene CTA-Wahrheit gesetzt (DE exakt `Angebot anfragen`, CORP-06); reale
  Kontrast-Fixes im About-Scope (DX365-Link, Stat-Strip, TeamSection, ImagePlaceholder
  text-slate-600). x10 ohne Dauerfallback belegt: identische Schluesselstruktur in 10/10
  about.json, G4-i18n-Guard PASS. Tests: task-owned `about.x10.test.ts` 7/7 (Key-Paritaet x10,
  CTA exakt, Epigenetik-Saeule, Registry-Linkziele canonical/INDEX_FOLLOW); Playwright
  `about-pt201.spec.ts` 23/23 gegen Dev-SSR (10/10 Locales 200 + canonical + hreflang x11
  inkl. x-default de, DE-CTA exakt + Ziel /de/contact, Pillar-Links 200 ohne Redirect,
  Axe serious/critical 0 auf de/en/pl, kein horizontaler Overflow 390/768/1440 auf de/cs,
  Pre-Consent-Analytics-Requests 0); dazu Typecheck clean, `check:nav-targets` PASS,
  `check:i18n` G4 PASS. Kein Full Production Build (Fast-Delta V2). Kein PT20.2+-Vorgriff,
  kein AP21-Start. Ehrlich offen: vorbestehende Baselines (`lint`, `format:check`,
  `check:colors`, 37 jsdom-Dateien unter Node 18) bleiben AP20-fremd rot; PT20.2-Handoff
  siehe CONTRACT."
- Contact PT20.2: **PASS (2026-09-07, Fast-Delta V2)** — Kontaktformular als eigene Lead-Journey auf lead-foundation: neuer `server/contact-lead.js` (validate → Processing-Consent → createLead journey contact → processNext; SendGridTeamMailAdapter retryable bei 5xx/ETIMEDOUT/ECONNRESET; NO_PROVIDER_CONFIGURED ehrlich; Spray-Bestell-Marker routet an ulrikes@; Attribution allowlisted; Honeypot → ignored). `/api/contact` in server.js ersetzt: 202 `{accepted,leadId,journey,status,deliveryPending,providerConfigured}`, 400 + fields, 409, formLimiter/Honeypot bleiben. Client: `src/api/contact.ts` (Idempotency-Key-Header, ok/retryable/terminal), `useContactForm.ts` neu (Statusmaschine, Key pro Instanz, Double-Submit-Block per inFlightRef — Stale-Closure-Befund aus dem Testlauf gefixt —, Marketing-Consent strikt getrennt, Pflicht-Consent), ContactForm.tsx (Success/Retryable/Terminal-Branches, `#marketing-consent`, serverFields-Mapping), PraxisOrderForm an neue API angepasst. Locale-Delta x10: form.marketing_consent + form.error_retryable in contact.json. `vite.config.ts` Dev-Proxy zieht BACKEND_URL. Tests: `contact-lead.test.js` 10/10 + `contact-lead.endpoint.test.js` 9/9 (SENDGRID:''-Fork); Dependencies lead-foundation/epigenetics-inquiry/content-download 41/41; `useContactForm.test.ts` 6/6 unter Node 20 (nvm); Playwright `contact-pt202.spec.ts` 17/17 gegen Dev-SSR (x10 Render + getrennter Marketing-Consent, Consent-Pflicht, persistierter Success, Pre-Consent-Analytics 0, Axe de/en/pl 0, Overflow 390px de); tsc clean, check:i18n G4 PASS, check:nav-targets PASS. Kein Full Build (Fast-Delta V2). Kein PT20.3-Vorgriff, kein AP21-Start. Ehrlich offen: 1 reale Test-Mail im fruehen Smoke (synthetische Daten, eigene Mailbox, seitdem DRY_RUN/gefaekste Keys); jsdom-Hook-Test braucht Node >= 20; PT20.3-Handoff siehe CONTRACT.
- Support PT20.3: **PASS (2026-09-07, Fast-Delta V2)** — Support als eigene persistente Journey (Igloo Reader) auf lead-foundation: neuer `server/support-case.js` (validate inkl. Attachment-Gates → Processing-Consent → Attachments opak auf Disk → createLead journey support → processNext; SendGridSupportMailAdapter: Team-Mail HIGH PRIORITY inkl. Attachments von Disk + lokalisierte Bestaetigung x10 ohne Attachments, retryable bei 5xx/ETIMEDOUT/ECONNRESET; NO_PROVIDER_CONFIGURED ehrlich; Honeypot → ignored). Attachment-Security: Allowlist pdf/png/jpeg/gif/text-plain, Extension↔MIME-Konsistenz, Magic-Byte-Check (Spoofed-MIME beide Richtungen), max 3 Dateien / 5 MB je Datei / 10 MB gesamt, Traversal-Reject, Originalname nur Display, generierte Storage-IDs, Storage `server/storage/support-uploads/<caseDir>/` ohne jede Auslieferungs-Route (3 Wege 404), Singulaeres Legacy-attachment akzeptiert. Idempotency: Key Pflicht, Replay gleiche leadId (caseDir/storageId deterministisch aus Key), Konflikt 409. Retention-METADATEN am Case (90 Tage, deleteAfter) — globaler Delete-Job bewusst AP22, nicht operational complete. `/api/support` in server.js ersetzt: 202/400/409, formLimiter bleibt. repository.js normalizeContext um caseDir/attachments/retention erweitert. Client: `src/api/support.ts` (Idempotency-Key, ok/retryable/terminal), `useSupportForm.ts` neu (Statusmaschine, Double-Submit-Block per inFlightRef, Attachment-Guards), SupportForm.tsx (role=status/alert-Branches), support.json x10 + form.error_retryable. Tests: `support-case.test.js` 18/18 + `support-case.endpoint.test.js` 9/9 (SENDGRID:''-Fork, temp Upload-Dir, freier Port via net-server); Dependencies lead-foundation/epigenetics-inquiry/content-download/contact-lead 38/38; Playwright `support-pt203.spec.ts` 17/17 gegen Dev-SSR (x10 Render, Consent-Pflicht, Submit inkl. PDF-Attachment → persistierter Success, Pre-Consent-Analytics 0, Axe de/en/pl 0, Overflow 390px de); tsc clean, check:i18n G4 PASS. Kein Full Build (Fast-Delta V2). Kein PT20.4-Vorgriff, kein AP21-Start. Ehrlich offen: kein Malware-Scanner im Fundament (Allowlist+Magic statt Neubau, ClamAV = AP22/spaeter); Mail-Replay at-least-once (Case idempotent, Mail-Paarung nicht dedupliziert); PT20.4-Handoff siehe CONTRACT.
- Legal PT20.4: **PASS (2026-09-07, Fast-Delta V2 + erstmals FULL Production Build)** — Legal-Freigabe verifiziert (legal.json x10 vollstaendig, Imprint 7 Sektionen, Privacy 6, AGB mit TOC+Datum, ~25–31k chars, keine Placeholder; BLOCKED_CONTENT_APPROVAL entfaellt — Legacy-Stand = freigegebene Fassung). Delta: Privacy-Seite um faktenbasierte Architektur-Section 6 erweitert (Consent Mode v2, Supportformular inkl. Attachments, Marketing-DENIED, Retention 90 Tage als vorgesehene Loeschfrist — Delete-Job bleibt AP22), `privacy.section6.*` x10 (DE autoritaer, x9 fachlich uebersetzt — juristische Gegenlesung = Owner-Empfehlung); LegalLayout Meta-Badge Kontrast-Fix (3.32:1 → 4.86:1, axe-serious color-contrast auf terms behoben). Registry NOINDEX_NOFOLLOW + sitemap:false x10, /agb 301 → /de/terms live gemessen. Guards: tsc clean, G1/G3(via check:routes)/G4 PASS (G9 kein eigenes Script identifizierbar — begruendet im Contract). Server-Suites 46/46 (contact-lead 10/10 + endpoint 9/9, support-case 18/18 + endpoint 9/9, lead-foundation-Deps). FULL Production Build im Scratch ok, Prod-SSR + Prod-Backend (DRY_RUN, SG.-Fake) — Production-E2E 70/70 PASS (legal-pt204 36/36 inkl. axe serious/critical 0 de/en/pl + Overflow 390px, contact-pt202 17/17, support-pt203 17/17). Legal-CTA 0 im main-Content. Kein AP21-Start. Ehrlich offen: axe-moderate region-Finding (Legal-Content ausserhalb Landmarks) als Folgekandidat; Rate-Limiter verursacht E2E-Rerun-Flakiness (Final-Lauf mit Backend-Restart sauber); AP20-fremde Baselines bleiben rot; AP20-CLOSURE als naechster Task.
- AP20-CLOSURE: **PASS (2026-09-08)** — unabhaengiger finaler Paket-Gate, alles neu gemessen (kein PT-PASS blind uebernommen): Start-Gate eigenverifiziert (AP19 COMPLETE, PT20.1–20.4 PASS, Locks 18/18 LOCKED in DECISIONS.md §3, Branch/HEAD ok). Guards tsc clean, G1/G3/G4/G9(check:seo erstmals gelaufen, 0 findings)/lead-foundation 13/13 PASS. Server-Suites 46/46 (vitest) + Dependencies/about.x10 58/58 + useContactForm 6/6 (Node 20). FULL Prod Build + Prod-SSR/Backend (DRY_RUN, frische DB) — E2E neu: About 23/23 (Dev-SSR), Prod legal+contact+support 70/70, Closure-Smoke 22/22 (Keyboard C20-45, Responsive C20-46 de/cs x 390/768/1280, Performance C20-47 Third-Party 0/eager-Upload 0). False-Ready-Audit sauber (kein Mail-only-CRM, Retention ehrlich als Metadaten, AP22 nicht komplett behauptet). /agb 301 live. Axe serious/critical = 0 im AP20-Scope. CORP-01..40 PASS, C20-01..50 PASS, Definition of Done 54/54. Offen dokumentiert (kein Fail): axe-moderate Landmarks-Finding (Empfehlung: mit AP24 buendeln), Enter-Activation Upload-Button headless-timingsensitiv (Space/Maus stabil, kein Source-Befund). **AP20 = COMPLETE. Next: AP21 (NOT STARTED, nicht gestartet).**
- AP22: **NOT STARTED / SHARED FOUNDATION PARTIALLY IMPLEMENTED EARLY** — Cross-Journey Lead
  Platform ausdruecklich NICHT als vollstaendig behauptet
- Decision Locks: **18/18 LOCKED**
- Resource/Lead-Magnet Closure: **PASS / AP19 COMPLETE** — die unabhaengige Reverifikation
  bestaetigt RES 40/40 und C19 50/50. Neu gemessen statt uebernommen: beide Ablagen wurden
  eigenstaendig gehasht (32/32 Dateien, 0 Abweichungen bei Groesse, SHA-256, MIME, Seitenzahl und
  Datum), der PDF-Textinhalt neu extrahiert (26/26 Sprachen erwartungsgemaess, 0 Konflikte) und
  jede Dateireferenz aus den zehn Locale-Dateien gegen die Registry aufgeloest (0 Abweichungen,
  kein stiller Fallback). Zehn oeffentliche Umgehungsformen und zwoelf Resolver-Angriffe gegen den
  laufenden Produktionsserver liefern 0-mal HTTP 200 und 0 Byte Dateiinhalt; Ablauf, Widerruf und
  Verbrauch werden serverseitig mit 410/403/410 durchgesetzt. Die direkt gelesene SQLite belegt
  7 Leads zu 7 Outbox-Zeilen mit vollstaendigem Asset-/Sprach-/Consent-Kontext und der Ereigniskette
  LEAD_RECEIVED → LEAD_PERSISTED → HANDOFF_PENDING → HANDOFF_ATTEMPT → HANDOFF_FAILED_TERMINAL →
  ENTITLEMENT_ISSUED, also Persistenz vor jedem Handoff. Doppel-Submit ergibt identische leadId und
  entitlementId, Konflikt 409, Honeypot 200 ohne Vorgang, Rate Limit 5×202 dann 429. Das
  vollstaendige Backend- und SSR-Log enthaelt 0 Treffer fuer Token, Entitlement-ID, E-Mail,
  Idempotency-Key und Authorization. Der Abruf liefert die echte Datei mit 4.262.171 Byte und
  inventargleichem SHA-256. Ein Befund wurde in der Closure behoben: die Sicherheitsheader galten
  nur auf dem Erfolgspfad und stehen jetzt auch auf Ablehnungen. Reverifizierte Laeufe:
  Integrationsgate 13/13 gegen frischen Produktionsbuild, breiter Regressionslauf 190/190 ueber 21
  Suiten, AP15-Golden-Path 1/1 mit eigenem Harness, Unit/Node 204/204, 17 Guards gruen sowie ESLint
  und Prettier auf allen 86 AP19-Dateien. False-ready 0 ueber elf Pruefpunkte. Ehrlich offen und
  AP19-fremd: `lint`, `format:check` und `check:colors` sind im Baseline rot und 37 jsdom-Dateien
  starten unter Node 18 nicht — die Schnittmenge mit den AP19-Aenderungen ist leer. AP22 bleibt
  Owner der Cross-Journey Lead Platform; Mail-Zustellung, CRM-Adapter und Hintergrund-Worker sind
  ausdruecklich nicht gebaut. AP20 ist das naechste Arbeitspaket und bleibt NOT STARTED.
- AP19 Integrationsgate: **ACTIVE / PT19.5 PASS** — der breite Lauf gegen den Produktionsbuild
  bestaetigt Resource Center und gegatete Auslieferung als ein System. 13/13 Integrationsfaelle:
  x10 HTTP 200 mit echten Kategorien und ohne Vorschau-Host, Asset-Sprachmatrix fuer jede sichtbare
  Ressource ueber zehn Locales mit 0 stillem Fallback, FREE-E2E ueber ALLE 19 freien Ressourcen mit
  Byte-Laenge und SHA-256, GATED-E2E mit der echten 4.262.171-Byte-Datei, Sicherheitsnegative
  (Bypass, Traversal, kodierte Traversal, Token-Manipulation, fremdes Asset, fehlerhafte Anfragen),
  Missbrauch (Doppel-Submit, Replay, Honeypot, Rate Limit), Consent mit 0 Provider-Requests und
  funktionierendem Ablauf ohne Analytics, SEO x10 samt noindex-Grenzen fuer geschuetzte URLs, A11y
  in Resource Center, geoeffnetem Gate, Erfolgs- und Fehleransicht mit Axe serious/critical 0,
  Responsive 390/768/1440 in de/cs/pl bei offenem Gate und 0 eager Nutzlast. Dazu 190/190 im breiten
  Regressionslauf ueber 21 Suiten, 1/1 AP15-Golden-Path mit eigenem Harness und 204/204
  Node-Unit-Tests. Alle G1/G3/G4/G9- und Ressourcen-Guards sind gruen; die kumulierten
  Negativnachweise umfassen 34 Mutationen ueber vier Guards. PT19.5 hat zusaetzlich die letzte
  Parallelliste `src/content/downloads.json` stillgelegt, die inerten Locale-Referenzen und zwei
  ungenutzte Schluessel entfernt und den AP14-Claim-Guard repariert, der unter Node 18 nie starten
  konnte. Ehrlich offen und AP19-fremd: `lint`, `format:check` und `check:colors` sind im Baseline
  rot und 37 jsdom-Testdateien starten unter Node 18 nicht — keine der betroffenen Dateien wurde von
  AP19 angefasst. AP22 bleibt Owner der Cross-Journey-Plattform; Mail-Zustellung, CRM-Adapter und
  Hintergrund-Worker sind ausdruecklich NICHT gebaut. `RESOURCES-CONTRACT.md` ist konsolidiert.
  AP19 bleibt IN_PROGRESS, AP19-CLOSURE ist die naechste Aufgabe und AP20 bleibt NOT STARTED.
- Lead-Magnet-Kandidaten: **ACTIVE / PT19.4 PASS** — neun reale Kandidaten sind klassifiziert und
  gegen das Inventar abgeglichen: 1 GATED_LAUNCH_ACTIVE, 5 FREE_LAUNCH_ACTIVE, 1 READY_NOT_ACTIVE,
  2 DEFERRED, 0 erfundene. Aktiver Lead-Magnet ist `rsc-epi-019`, das Musterbefund-Paket — bewusst
  der einzige Kandidat, bei dem ein Gate nichts wegnimmt: alle acht enthaltenen Dokumente bleiben
  einzeln FREE_PUBLIC und frei abrufbar, gegatet ist die Bequemlichkeit eines Downloads, nicht die
  Information. Die Datei liegt seit PT19.4 ausschliesslich unter storage/protected/ und nicht mehr
  unter public/downloads/; die in PT19.3 gesetzte .gitignore-Regel wurde dabei zurueckgenommen,
  weil ein aus der Versionierung genommenes Asset beim ersten Deploy verloren waere. Der volle Pfad
  laeuft im Browser gegen einen echten Express-Backend mit echter Registry, echter Datei und echter
  SQLite: Resource Center → gegatete Karte ohne Datei-URL → Gate mit Asset-Kontext → Submit →
  geschuetzter Link → HTTP 200 mit 4.262.171 Byte und inventargleichem SHA-256. Ohne
  Verarbeitungs-Consent gibt es keinen Download; Deutsch und Polnisch loesen die Sprache
  unterschiedlich auf und legen beides sichtbar offen; sieben oeffentliche URL-Formen liefern weder
  200 noch ZIP-Bytes; die Gate-Copy steht in allen zehn Locales; das geoeffnete Gate hat Axe
  serious/critical 0. Auf API-Ebene sind Providerausfall mit Retry (derselbe Lead, ein
  Outbox-Eintrag, keine doppelte Auslieferung) und sieben Entitlement-Negative belegt. Der
  ROI-Report ist ehrlich als DEFERRED gefuehrt: er existiert real, erzeugt aber kein statisches
  Asset, hat keine Asset-ID und seine Umstellung auf die geteilte Foundation gehoert zu AP22.
  `DEC-RL-014` ist damit erfuellt. Guard `check:lead-magnets` ist gegen sieben Mutationen negativ
  belegt; 47/47 Server-Tests, der PT19.4-Browser-Gate 8/8 und der PT19.2-Browser-Gate 9/9 laufen
  ohne Regression. Kein Full Production Build. AP19 bleibt IN_PROGRESS, PT19.5 ist die naechste
  Aufgabe und AP20 bleibt NOT STARTED.
- Lead-Magnet-Plattform: **ACTIVE / PT19.3 PASS** — der `content_download` Vertical Slice laeuft
  auf der bestehenden Shared Lead Foundation, nicht neben ihr: `LeadRepository`, `lead_outbox`,
  `LeadHandoffWorker` und `CrmRouter` bleiben die Primitive, das CRM-Ziel `resources` war bereits
  registriert. Die Reihenfolge validieren → Asset aus der Allowlist aufloesen → Consent →
  PERSISTIEREN → CRM/Outbox → Entitlement ist im Test am Provider-Aufruf belegt
  (LEAD_RECEIVED/LEAD_PERSISTED/HANDOFF_PENDING/HANDOFF_ATTEMPT) und zusaetzlich im Quelltext
  erzwungen. Ein temporaerer Providerfehler haelt den Lead in RETRY_PENDING, liefert dem Leser
  trotzdem den Link und wird beim naechsten Worker-Lauf DELIVERED; ohne Provider wird
  `NO_PROVIDER_CONFIGURED` ehrlich gemeldet statt Erfolg behauptet. Doppel-Submit ergibt genau
  einen Lead, ein Outbox-Item, einen Handoff und einen Anspruch, ein abweichender Wiederholer 409.
  Die geschuetzte Auslieferung nimmt ausschliesslich eine Asset-ID und loest sie gegen die aus
  `resourceInventory.ts` abgeleitete Registry auf — zehn Traversal-Formen inklusive kodierter,
  absoluter, Backslash- und Nullbyte-Varianten enden alle in UNKNOWN_ASSET. Entitlements sind an
  Lead und Asset gebunden, nur als SHA-256 gespeichert (die SQLite-Datei enthaelt das Token binaer
  nachweislich nicht), befristet, widerrufbar, abrufbegrenzt und rotieren beim Wiederholer.
  Ausgeliefert wird mit no-store, no-referrer, nosniff, noindex und attachment; protokolliert
  werden nur Fehlerklasse und Asset-ID. Processing-Consent ist Pflicht und getrennt vom
  Marketing-Consent, und das Gate importiert kein Tracking — der Ablauf haengt an keiner
  Analytics-Einwilligung. Die Public-Bypass-Regel greift bereits jetzt: eine GATED Datei, die
  zusaetzlich unter `public/downloads/` liegt, laesst den Guard scheitern. Bewusst NICHT passiert:
  kein Launch-Asset wurde gegatet, GATED bleibt 0 — die Kandidatenauswahl ist PT19.4. Der
  Auslieferungspfad ist trotzdem bewiesen, weil dieselbe Logik gegen ein reales Fixture-Asset
  ausserhalb von `public/` laeuft. 28/28 PT19.3-Tests, Guard `check:content-download` gegen acht
  Mutationen negativ belegt, `check:lead-foundation` 13/13, Epigenetik-Endpunkt 10/10 und der
  PT19.2-Browser-Gate 9/9 ohne Regression. Kein Full Production Build. AP22 bleibt Owner der
  Cross-Journey-Plattform. AP19 bleibt IN_PROGRESS, PT19.4 ist die naechste Aufgabe und AP20 bleibt
  NOT STARTED.
- Resource Center: **ACTIVE / PT19.2 PASS** — `/downloads` zeigte zwei von 21 Ressourcen aus einer
  eigenen Katalogliste; die Seite fuehrt jetzt keine Liste mehr und rendert 20/20 launchsichtbare
  Ressourcen aus `resourceInventory.ts`. Vier Anzeigegruppen aus sieben realen Kategorien
  (info-sheets 10 · sample-reports 7 · guides 2 · product-flyers 1), 0 leere und 0 erfundene
  Kategorien, 0 Duplikate, und der entlinkte IglooPro-Flyer bleibt samt Dateipfad unsichtbar. Ueber
  alle zehn Locales loesen Gruppenueberschrift, Titel und Beschreibung zu echtem Text auf; jede
  Karte nennt die Sprache der ausgelieferten Datei, und die 9 Karten je Nicht-DE-Locale, die
  Deutsch liefern, sagen das sichtbar — stiller Fallback 0. Alle 20 freien Ressourcen sind direkt
  abrufbar (HTTP 200, Content-Type und Byte-Groesse gegen das Inventar geprueft); GATED ist 0, im
  Markup steht keine gegatete Datei-URL, und der Gate-Zweig ist ueber einen synthetischen Datensatz
  bewiesen: die CTA traegt Asset-ID, angefragtes Locale und Sprache, nie einen Dateipfad.
  `GATE_ENTRY_ROUTE` ist `null` und `resourceCenter.ts` wirft, sobald eine GATED Ressource ohne
  Gate-Einstieg launchsichtbar wuerde — `DEC-RL-014` bleibt offen bei PT19.3/PT19.4. SEO x10
  (Canonical, 10 hreflang, x-default de, Sitemap, Suchindex), Axe serious/critical 0, Zugang als
  Text statt nur Farbe, Tastaturfokus, 390/768/1440 Ueberlauf 0, 0 eager PDF-/ZIP-Requests und 0
  Provider-Requests vor der Einwilligung. Drei reale Befunde wurden im Testlauf gefunden und
  behoben: durchgereichte i18n-Schluessel durch JSON-Pointer-Syntax, ein SSR-Locale-Pfad, der
  `POLARIS_CLIENT_DIST_DIR` ignorierte und isolierte Builds still gegen alte Copy testen liess, und
  drei Kontrastwerte unter 4,5:1. Guard `check:resource-center` ist gegen neun Mutationen negativ
  belegt, der PT19.2-Browser-Gate ist 9/9 gegen einen isolierten Client-/SSR-Build (kein
  `npm run build`, `dist/` unberuehrt). `check:colors` ist im Baseline rot durch zwei nicht
  angefasste Hero-Dateien. AP19 bleibt IN_PROGRESS, PT19.3 ist die naechste Aufgabe und AP20 bleibt
  NOT STARTED.
- Resource Inventory: **ACTIVE / PT19.1 PASS** — `src/content/resources/resourceInventory.ts` ist
  die einzige kanonische Resource-Wahrheit: 21 Ressourcen mit stabiler, pfad-, sprach- und
  titelunabhängiger Asset-ID über 32 Varianten und 32 physische Dateien, 0 doppelte IDs, 0 doppelt
  zugeordnete und 0 unklassifizierte Dateien. Größe, SHA-256, MIME und Seitenzahl sind gemessen;
  26 PDF- und 3 ZIP-Daten stammen aus der Datei, drei bildbasierte Flyer tragen ehrlich `date: null`
  statt des unbelegten Katalogdatums `2025-01-20`. Keine Version wird erfunden. Die Sprachmatrix ist
  real: 11 Ressourcen zweisprachig, 10 nur DE, 29 Varianten `TEXT_VERIFIED` am extrahierten
  PDF-Text, 3 nur `CATALOG_ASSERTED`; falsche Sprachzuordnung über 10 Locales und stiller Fallback
  sind 0. Auslieferung ist eindeutig — FREE_PUBLIC 20, GATED 0, NOT_LAUNCH_VISIBLE 1 (`rsc-prd-002`
  IglooPro-Flyer als einziger LEGACY_ORPHAN, weiterhin `OWNER_BOUND_AP14`); sichtbare kaputte Links
  0 und 170 sichtbare Größen-/Seitenangaben decken sich mit der Datei. `DEC-RL-014` ist
  ausdrücklich noch **nicht** erfüllt: es gibt 0 gegatete Ressourcen und keine geschützte Ablage —
  Owner bleibt PT19.3/PT19.4. Die Shared Lead Foundation führt `content_download` bereits in
  `LEAD_JOURNEYS` samt Persistenz, Idempotency, Retry und CRM-Routing; ein Endpunkt fehlt noch.
  `RESOURCES-CONTRACT.md` hält Inventar, Sprachmatrix, Bestandsklassen und die exakten Dateikarten
  für PT19.2/PT19.3. Guard `npm run check:resource-inventory` ist gegen zehn Mutationen negativ
  belegt; `check:assets`, `check:epigenetics-resources`, Typecheck, Lint und Prettier bleiben grün.
  Kein Full Production Build (Fast-Delta V2). AP19 bleibt IN_PROGRESS, PT19.2 ist die nächste
  Aufgabe und AP20 bleibt NOT STARTED.
- Event Closure: **PASS / AP18 COMPLETE** — independent current-tree evidence confirms five current
  and four historical stable IDs, complete x10 ID/copy parity, strict positive/negative validation,
  date-only Europe/Berlin semantics and inclusive multi-day boundaries. Fixed-clock Production SSR
  and hydrated-client parity is 10/10; Unit/Validation/Schema/Consent is 55/55 and the broad
  production-like Browser gate is 23/23. Upcoming/Past/Highlight, stable-ID dedupe, x10 SEO,
  Sitemap/Search, true unknown-detail 404, native consent-independent navigation, providerrequests
  fresh/denied 0, Axe serious/critical 0, responsive visual QA, lightweight chunking and isolated
  Client/SSR Build all pass. Event Schema, Calendar and event-specific outbound tracking remain
  truthfully not required for the current zero-link/incomplete-schema inventory. False-ready findings
  are 0; AP19 is next and remains NOT STARTED.
- Event Data Foundation: **ACTIVE / PT18.1 PASS** — five stable current IDs and four historical IDs
  are validated against strict date-only all-day semantics and complete x10 i18n identity. The
  injected Europe/Berlin clock classifies single- and multi-day boundaries deterministically,
  upcoming/past ordering has stable tie-breaks, and the real `dgi_jahreskongress` highlight is
  eligible only until its inclusive end day with no invented fallback. Invalid dates, reversed
  ranges, duplicate IDs, unsafe links and phantom highlights hard-fail. PT18.1 remains PASS; AP19
  remains NOT STARTED.
- Event Upcoming/Ongoing: **ACTIVE / PT18.2 PASS** — at fixed `2026-09-01`, `kite_education` is
  ongoing and `dgi_jahreskongress` upcoming/eligible; the full two-event list remains chronological
  while the same real highlight record is featured without a second data copy. All ten locales
  render real titles/descriptions, partner/location truth is preserved, stale highlight behavior is
  safely empty, and 0 unsubstantiated external/calendar CTAs are emitted for the current zero-link
  inventory. Browser 4/4, Axe serious/critical 0, 390/768/1440 overflow 0 and pre-consent provider
  requests 0. PT18.2 remains PASS; AP19 remains NOT STARTED.
- Event Rückblick: **ACTIVE / PT18.3 PASS** — automatically expired current events merge with static
  history through one stable-ID projection. Inclusive end-day and day-after boundaries are fixed-
  clock tested, exact-end ordering is deterministic, duplicate IDs are eliminated without fuzzy
  title/date merging, and month/year-only history gains no invented day. At `2026-09-01`, all 7
  real archive entries render across x10; arbitrary 8-card truncation and the unsupported recap
  contact link are gone. Browser 4/4, Axe serious/critical 0 and 390/768/1440 overflow 0. PT18.3
  remains PASS; AP19 remains NOT STARTED.
- Event SEO/Tracking Integration: **ACTIVE / PT18.4 PASS** — fixed-now full-page boundaries 9/9,
  x10 SSR title/description/Self-Canonical/hreflang/x-default/Sitemap and real unknown-detail 404
  are PASS. Runtime emits Breadcrumb only and deliberately 0 BusinessEvent entities because
  organizer/address/attendance/detail-URL truth is insufficient. Current event external/calendar
  actions are 0/0, so no speculative tracking taxonomy was added; fresh/denied providerrequests are
  0 and explicit analytics grant uses the existing bootstrap. Unit 55/55, production-like Browser
  23/23, Axe serious/critical 0, responsive overflow 0, G1/G3/G4/Search/Findability, Typecheck,
  scoped Lint/Prettier and isolated Client/SSR Production Build PASS. AP18 remains IN_PROGRESS;
  AP18-CLOSURE is next and AP19 remains NOT STARTED.
- Article/Knowledge Closure: **PASS / AP17 COMPLETE** — independent current-tree evidence confirms
  exactly six published launch articles and three non-public locale remnants, 60/60 x10 bodies,
  published-only Index/Search/Sitemap, stable slug identity, 60 one-hop ID migrations, true unknown
  and retired 404 responses, visible-truth ISO dates/authors/schema, deterministic reading time,
  canonical Related/Service/Epigenetics/CTA links and zero invented reviewer/source/modified fields.
  ART 40/40 and C17 50/50 pass. The fresh isolated client/SSR build retains six lazy body chunks;
  49/49 targeted tests and 20/20 production-like browser cases pass with Axe serious/critical 0,
  keyboard reachability and responsive 390/768/1440 visual QA. DEC-RL-010 remains BACKLOG. AP18 is
  next and remains NOT STARTED.
- Article Index: **ACTIVE / PT17.1 PASS** — the published-only projection exposes exactly six real
  canonical articles and excludes three locale-only non-public remnants plus redirect sources.
  All six have title, teaser and body across the ten project locales (60/60) without exact DE/EN
  document fallback. Cards use canonical 200 targets, four real lazy images and honest decorative
  no-image states for two records; absent reviewer/modified metadata is not invented. Production
  browser QA confirms 60/60 targets, responsive 390/768/1440 layouts and Axe serious/critical 0.
  Pagination/filtering is not required at the current volume. The PT17.1 handoff target was PT17.2;
  after PT17.2 PASS the current next task is PT17.3. AP18 remains NOT STARTED.
- Article Template: **ACTIVE / PT17.2 PASS** — all six published routes use one semantic template
  with real Breadcrumb/H1/lead/body, visible-truth publication/author metadata, deterministic x10
  reading time, conditional real images/sources, taxonomy-derived related articles and
  Registry-backed service/Epigenetics links. Reviewer and modified date remain absent rather than
  invented. The German primary CTA is `Angebot anfragen` and consumes the existing general-sales
  target. Six slug-specific x10 body modules now lazy-load independently; 60/60 production SSR
  article-locale routes return 200, unknown slugs 404, and the PT17.2 browser gate is 6/6 with Axe
  serious/critical 0 and no pre-consent provider request. AP17 remains IN_PROGRESS; next task is
  PT17.3. AP18 remains NOT STARTED.
- Article Slug/ID/SEO Consistency: **ACTIVE / PT17.3 PASS** — exactly six canonical public slugs
  feed Registry, Search and the 60-URL Sitemap matrix. The six internal IDs are non-canonical and
  remain only evidenced, locale-preserving one-hop 301 sources with query retention; targets are
  direct 200/self-canonical pages and redirect chains are 0. Three retired locale-only IDs and
  arbitrary slugs return direct HTTP 404 without canonical, hreflang or Article schema. The legacy
  prerender script is disabled and contains no path mirror. G1, G3, G9 and the article-specific
  production SSR gate pass; AP17 remains IN_PROGRESS, PT17.4 is next and AP18 remains NOT STARTED.
- Article Launch Metadata/Integration: **ACTIVE / PT17.4 PASS** — six published launch records use
  canonical ISO publication dates across visible `<time>`, Article Schema and Sitemap; absent
  modified dates, reviewers and normalized sources remain truthfully omitted. The 60/60 x10
  HTTP/SEO and Schema matrices, published-only index order, Search/Sitemap, canonical slug/redirect/
  404 semantics, related links and conversion targets pass. The fresh client/SSR production build
  keeps six lazy body chunks; the final browser gate is 20/20 with Axe serious/critical 0,
  responsive 390/768/1440 layouts and no pre-consent provider request. DEC-RL-010 remains BACKLOG;
  the AP17 Closure handoff; AP17 is now COMPLETE and AP18 remains NOT STARTED.
- Musterbefund Closure: **PASS / AP16 COMPLETE** — die unabhängige Closure-Reverifikation
  bestätigt BEF 40/40 und C16 50/50: sechs reale Families, 60/60 x10 Webfälle, positive und
  negative Datenvalidierung, echte Unknown-Slug-404-Semantik, 14/14 semantische Blocktypen,
  kanonische Chartwerte mit Textalternativen, Navigation/Legacy-Anker/Inquiry-Kontext,
  60/60 SEO/Sitemap, ehrliche DE-PDF-Sprachdisclosure, Axe serious/critical 0, Responsive/Print,
  sechs getrennte Lazy-Chunks sowie Client-/SSR-Production-Build. Der frische production-like
  Browser-Gate ist 33/33 PASS und der Golden Path endet nach persist-before-handoff mit genau einem
  CRM-gerouteten `DELIVERED` Lead. AP17 ist das nächste Arbeitspaket und bleibt NOT STARTED.
- Musterbefund Data/Route Foundation: **ACTIVE / PT16.1 PASS** — genau sechs kanonische Slugs und
  60/60 Locale-Dokumente werden durch ein diskriminiertes Blockmodell sowie einen produktiven
  Build-Guard validiert. Die Registry leitet sechs explizite Route-Einträge ohne zweite Route-SSOT
  ab; 60/60 Production-SSR-Routen liefern 200 und ein unbekannter Slug echten 404. Sechs getrennte
  Client-/SSR-Family-Chunks belegen slugweises Lazy Loading. `BEFUNDE-CONTRACT.md` dokumentiert
  Family-/Block-/Chart-/Locale-/Anchor-Evidenz. PT16.1 bleibt PASS; AP17 bleibt NOT STARTED.
- Musterbefund Blocks/Charts: **ACTIVE / PT16.2 PASS** — alle 14 produktiven Blocktypen werden
  exhaustiv gerendert; unbekannte Typen brechen hart ab. Tabellen besitzen Caption-, Spalten- und
  Zeilenkopfsemantik sowie einen benannten Keyboard-Scrollbereich. Radarwerte werden aus denselben
  kanonischen Vektoren als SVG und exakte Textalternative ausgegeben; Serien unterscheiden sich
  zusätzlich durch solid/dashed bzw. hollow/filled. Mobile/Tablet/Desktop sind ohne horizontalen
  Overflow und repräsentativ Axe serious/critical 0. Der Druckpfad öffnet Kapitel temporär und
  erhält Pflichttexte, Tabellen, Charts und Alternativen. PT16.2 bleibt PASS; AP17 bleibt
  NOT STARTED.
- Musterbefund Navigation: **ACTIVE / PT16.3 PASS** — lineares Previous/Next ohne Wrap wird aus der
  kanonischen `BEFUND_ORDER` abgeleitet; jede Seite verlinkt exakt fünf Geschwister sowie reale
  locale-aware Breadcrumb-/Hub-Ziele. Report-CTAs verwenden ausschließlich die bestehende AP15
  `epigenetics_inquiry` Journey und persistieren `source=musterbefund`, Panel/Report, Focus,
  Campaign und Language über die vorhandene Shared Lead Foundation. Belegte Legacy-Hashes öffnen
  ihr stabiles Ziel; unbekannte Hashes bleiben sicher. 60/60 produktionsgebaute Browserfälle,
  Direct Reload und Dead-Link-Smoke sind PASS. PT16.3 bleibt PASS; AP17 bleibt NOT STARTED.
- Musterbefund SEO: **ACTIVE / PT16.4 PASS** — 60/60 SSR-Heads besitzen sechsfach differenzierte
  x10 Titles/Descriptions, Self-Canonical, zehn reale hreflang-Ziele plus x-default de, 60/60
  Registry-Sitemap-Mitgliedschaft sowie findbare canonical Search-Ziele. OG/Twitter verwenden je
  Familie reale gehashte 1200×800-Befundbilder mit lokalisiertem Alt. Structured Data bleibt
  konservativ bei Article + BreadcrumbList; medizinische/kommerzielle Schema-Amplification und
  Preview-/Dev-Leakage sind 0. Ein unbekannter Slug liefert echten HTTP 404/noindex ohne Canonical,
  hreflang oder Schema. PT16.4 bleibt PASS; AP17 bleibt NOT STARTED.
- Musterbefund Integration: **ACTIVE / PT16.5 PASS** — 60/60 Webfälle, 6/6 gerenderte
  Daten-/Chart-Parität, sechs reale DE-PDF-Ziele mit x10 Sprachdisclosure, 14/14 Blocktypen,
  Previous/Next/Siblings/Legacy-Anker, Axe serious/critical 0 auf 6/6, 18 Responsive-Fälle, drei
  Print-Varianten sowie Lazy-/Pre-Consent-Network-Smoke sind PASS. Der production-like Golden Path
  persistiert `source=musterbefund`, Panel, Locale und Consent Evidence vor realem CRM-Handoff;
  der finale Playwright-Gate ist 33/33 PASS. Isolierte Client-/SSR-Production-Builds sind PASS.
  AP16 bleibt IN_PROGRESS; nächster Task ist ausschließlich AP16-CLOSURE; AP17 bleibt NOT STARTED.
- Epigenetics Pillar: **ACTIVE / AP15 COMPLETE** — x10 Integration, Regulatory/Claim Safety,
  Resource Truth, dedicated Inquiry Journey, Lead Persistence, Retry/Audit, CRM Routing and the
  production Golden Path are independently Closure-verified PASS. AP16 is now IN_PROGRESS through
  PT16.5; AP17 remains NOT STARTED.
- Epigenetics Hub IA: **ACTIVE / PT15.1 PASS** — Registry-ID `epigenetics`, kanonischer Pfad
  `/epigenetics`, Route-Typ `EPIGENETICS`, x10/Search/Sitemap aktiv; eigener x10 Header-Einstieg,
  eigene Footer-Spalte und gleichrangiger Homepage-Pillar führen locale-aware auf den eigenständigen
  Hub. Die bestehende Hub-Journey verbindet Auswahl, sechs Panels, Ablauf, FAQ, reale Vertiefungen
  und `GENERAL_SALES`, während Diagnostics nur als klar abgegrenzter Crosslink erhalten bleibt.
  Der Hub besitzt keine produktive EN-/DE-Ersatzcopy; die Vergleichstabelle ist keyboard-scrollbar
  und der Workflow behält valide Listensemantik. `EPIGENETICS-CONTRACT.md` dokumentiert den
  PT15.1-Evidenzstand ohne Route-/Content-SSOT zu duplizieren.
- Epigenetics Deep Pages: **ACTIVE / PT15.2 PASS** — Registry-IDs `epigenetics-grundlagen`,
  `epigenetics-studienlage` und `epigenetics-unterlagen` liefern 3×10 kanonische, indexierbare
  Locale-Routen. `EpiSubpage` löst seine Pfade aus der AP10 Registry auf; die vorhandene selektive
  AP01-Übernahme bleibt Sales-Machine-/AP09-/Consent-kompatibel und enthält keine alte Shell- oder
  Parallelplattform. Reale x10 Webcopy ersetzt jede breite Fallback-Annahme; DE/EN-Downloads werden
  sprachlich transparent ausgewiesen. `EPIGENETICS-CONTRACT.md` dokumentiert Herkunft, Content-
  Wahrheit und die 30-URL-Matrix.
- Epigenetics Panels/Report Entrances: **ACTIVE / PT15.3 PASS** — sechs vorhandene, x10
  differenzierte Panelkarten führen auf sechs reale Registry-Reports; die 6×10 Zielmatrix liefert
  60/60 HTTP 200 ohne Redirect. Der kleine allowlist-basierte URL-Adapter trägt `panel` und `focus`
  deterministisch über Hub, Report, Rückweg und bestehende Contact-Inquiry, verwirft Fremdwerte und
  erzeugt keine Route-/Content-SSOT. Direkter Reload rekonstruiert die Auswahl, Canonical/SEO bleiben
  query-frei, Report-Payloads bleiben lazy und die Auswahl führt nun in die eigene persistente
  Epigenetics Inquiry. AP16 bleibt NOT STARTED.
- Epigenetics Claim/Regulatory Safety: **ACTIVE / PT15.4 PASS** — freigegebene GenDG-,
  Beispieldaten-, Nicht-Diagnose- und CE-/Labordienstleistungsgrenzen sind x10 sichtbar; alle 60
  Musterbefunde tragen vier Rechtshinweise. Unsubstantiated-/Guarantee-, CE/IVDR-Misclassification-,
  Partnername-, Preis-, Turnaround- und Schema-Amplification-Findings sind 0. 29 reale Downloadziele
  sind inventarisiert und 26/26 PDFs textuell geprüft.
- Epigenetics Resources: **ACTIVE / PT15.5 PASS** — 29/29 launch-sichtbare Dateien (26 PDFs, drei
  ZIPs) sind mit exakter Größe, tatsächlicher Sprache, Kategorie und Linkstatus inventarisiert;
  19 sind DE, 10 EN, Broken Links und leere Dateien 0. Alle direkten öffentlichen Assets sind
  eindeutig `FREE_PUBLIC`; bestehende Gate-Runtime und sichere Gate-Behauptungen bleiben 0. Die
  Unterlagen-Seite zeigt den vorhandenen x10 Frei-/Ohne-Anmeldung-Hinweis, Fremdsprachen bleiben
  sichtbar, drei ZIPs stimmen mit 26/26 Mitgliedern überein und der AP19-Handoff bewahrt Gate-
  Kandidaten ohne Resource-/Delivery-/CRM-Plattform vorzuziehen.
- Historical PT15.6 Discovery: **BLOCKED_DEPENDENCY / Owner AP22 Lead Platform** — zum Discovery-
  Zeitpunkt besaß die Runtime keine Lead-Persistenz, kein Persist-before-Handoff, keine Queue/Outbox,
  keinen Retry-/Dead-Letter-Pfad, kein Audit-/Statusmodell, keine serverseitige Idempotenz und keinen
  CRM-Adapter. `/api/contact` sendet weiterhin als nicht migrierter Legacy-Pfad synchron über SendGrid;
  ein Providerfehler endet dort ohne
  persistierten Lead als HTTP 500. Der bestehende x10 Contact-Flow und der allowlist-basierte
  Panel-/Focus-URL-Kontext sind Discovery-Evidenz, aber keine fertige eigene Epigenetics Journey.
  Kein UI-/Backend-Sonderpfad wurde gebaut; PT15.7 und AP15 Closure bleiben gesperrt.
- Shared Lead Foundation Recovery: **PASS / AVAILABLE** — eine journey-neutrale,
  SQLite-basierte Foundation stellt stabile Lead-IDs, Shared Journey-/Statusmodell, persist-before-
  handoff, durable CRM-/Mail-Outbox, bounded Retry, terminale Failure-Evidence, durable Idempotenz,
  Audit-Events, Consent Evidence sowie strukturierten Locale-/Source-/Campaign-/Panel-/Focus-/Route-
  Kontext bereit. `CrmAdapter`/`CrmRouter` bilden die gemeinsame Providergrenze; fehlende Provider
  enden wahrheitsgemäß als `NO_PROVIDER_CONFIGURED`, nie als Erfolg. Ein benanntes Compose-Volume
  hält `LEAD_DB_PATH` außerhalb des vergänglichen Containers. Bestehende Journeys wurden nicht
  migriert, keine Epigenetics-UI gebaut und AP22 nicht gestartet.
- Epigenetics Inquiry: **ACTIVE / PT15.6 PASS** — die x10 Hub-UI und der dedizierte
  `/api/epigenetics-inquiry`-Pfad modellieren genau `epigenetics_inquiry` auf der Shared Lead
  Foundation. Name/E-Mail/Organisation/Einrichtungstyp, optionale Qualifizierung sowie
  Locale/Source/Campaign/Panel/Focus/Origin Route und versionierte Processing-Consent-Evidence werden
  vor dem zentralen CRM-Handoff persistent gespeichert. Durable Idempotenz schützt Double Click,
  Browser/API-/Worker-Replay; transienter Providerfehler bleibt retryfähig, unbekanntes Ergebnis
  terminal. Ohne CRM-Konfiguration bleibt der Vorgang wahrheitsgemäß gespeichert mit
  `NO_PROVIDER_CONFIGURED`, niemals Fake-Success. SendGrid ist nicht Source of Truth; die Business-
  Verarbeitung funktioniert ohne Analytics-Consent. AP22 bleibt NOT STARTED.
- Epigenetics x10 Integration: **ACTIVE / PT15.7 PASS** — die explizite Hub-/Deep-/Report-Matrix
  bestätigt 100/100 locale-spezifische Kernfälle mit HTTP 200, self-canonical, hreflang x10 plus
  x-default de und Sitemap-Mitgliedschaft. Der reale Produktions-Golden-Path führt von
  Homepage/Header über Hub, Panel und Musterbefund in die dedizierte Inquiry und endet nach echter
  SQLite-/Outbox-/Audit-Persistenz mit genau einem CRM-routbaren `DELIVERED`-Status am lokalen
  HTTP-Adaptertestziel; pre-consent Providerrequests bleiben 0. Die frische AP15-Browsersuite ist
  34/34 PASS, Axe serious/critical repräsentativ 0 und die Responsive-Smokes bei
  390/768/1024/1440 px sind PASS. AP15 bleibt IN_PROGRESS; AP15-CLOSURE ist der nächste Task.
- Quality PT15.6: Journey-/HTTP-/Context-Tests **12/12** · Browser-Fast-Delta **2/2** · x10 UI,
  Servervalidation, Consent Evidence, Persist-before-Handoff, CRM Routing/No-Provider, Retry,
  Unknown-Result, Idempotency/Replay PASS · Pre-Consent-Google-Providerrequests 0 · Axe
  serious/critical 0 · Typecheck/scoped ESLint/Prettier PASS · kein Full Build, da keine Build-/SSR-
  Infrastruktur geändert; PT15.7 ist für den breiten Production Gate freigegeben.
- Quality Shared Lead Foundation Recovery: Migration zweimal idempotent PASS · Foundation-Suite
  **13/13** · relevante Backend-Suite **50/50** plus isolierte Node-i18n-Suite **12/12** · scoped
  ESLint/Syntax PASS · Typecheck PASS · beide Compose-Konfigurationen valide · Node-20-Backendimage
  Build PASS · Race/Stale-Claim/Replay, Retry/Terminal, No-Provider, PII-Log und unbekannter Provider-
  Ergebniszustand automatisiert abgedeckt · neue SQLite-Abhängigkeit ohne npm-Audit-Finding.
- Quality PT15.6 Capability Gate: read-only Runtime-/Dependency-/Contract-Audit PASS als
  Blocker-Nachweis · fünf aktuelle Backend-POST-Routen · sechs Runtime-Abhängigkeiten · 0
  DB-/ORM-/Persistenzpfade · 0 Queue/Outbox/Worker · 0 CRM-Adapter · 0 Endpoint-Integrationstests ·
  `epigenetics_inquiry` Runtime-Identifier 0. Kein Typecheck/Build erforderlich, da produktiver Code
  unverändert blieb.
- Quality PT15.5: Typecheck PASS · scoped ESLint/Prettier PASS · Resource-Hard-Guard **29/29** ·
  PDF-Claim-Sweep **26/26** · G1/G3/G4/Search/Asset-Guards PASS · Production Client/SSR Build PASS ·
  task-eigene No-Retry-Browsermatrix **5/5** · angrenzende Deep-Page-/Claim-Suite **12/12** ·
  10/10 SSR Resource Disclosure · 29/29 Asset HTTP 200 · DE/EN/CS Overflow <= 1 px · Axe
  serious/critical 0 · eager PDF/ZIP Requests 0 · Pre-Consent-Providerrequests beim Download 0.
- Quality PT15.4: Claim-/Regulatory-Hard-Guard PASS (40/40 Pflichttexte, 60/60 Reports, 29/29 Assets,
  vier Negativ-Selbsttests) · Node-22-Typecheck PASS · scoped ESLint/Prettier PASS · fokussierte
  Unit-/Schema-Suite **25/25** · G1/G3/G4/Search PASS · Production Client/SSR Build PASS · task-eigene
  Browser-/Axe-Suite **3/3 ohne Retry** · x10 SSR Required-Text-/Schema-Parität · DE/CS Overflow <= 1
  px · Axe serious/critical 0.
- Quality PT15.3: Node-22-Typecheck PASS · scoped ESLint/Prettier PASS · fokussierte Unit-/Registry-/
  Search-Suite **20/20** · G1/G3/G4/Search/Findability/Nav PASS · Production Client/SSR Build PASS ·
  task-eigene No-Retry-Browsermatrix **4/4** · Hub/Findability-Regression **7/7** · PL-Mobile
  Overflow <= 1 px · Axe serious/critical 0 · sechs schwere sluglokale Report-Chunks auf dem Hub 0.
  Bestehende Hub-Kleintextrollen nutzen nach dem unmodifizierten Axe-Lauf den vorhandenen
  `text-gray-600`-Kontrasttoken.
- Quality PT15.2: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · fokussierte
  Registry/Search/Schema-Unit-Suite **17/17** · G1/G3/G4/Search/Findability/Asset-Guards PASS ·
  Production Client/SSR Build PASS · finale serielle No-Retry-Browsermatrix **5/5** · 30/30 reale
  Deep-URLs HTTP 200 mit x10 Canonical/hreflang/Sitemap/OG/Twitter/Breadcrumb · unbekannte Deep-Slugs
  echte 404 · DE/PL/CS Axe serious/critical 0 und Overflow <= 1 px. Ein im ersten Lauf gefundener
  `text-gray-500`-Kontrastbefund in den Unterlagen-Metadaten wurde tasklokal auf den bestehenden
  `text-gray-600`-Token korrigiert; AP16 bleibt NOT STARTED.
- Quality PT15.1: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS (ein unveränderter
  Header-Hook-Baselinehinweis, 0 Fehler) · fokussierte Unit/Component/SEO-Suite **87/87** ·
  G1/G3/G4/Search/Findability PASS · Production Client/SSR Build PASS · task-eigene
  Browser-/Axe-Suite **3/3** · breiter Header/Footer/Home/Diagnostics-Nachbarschaftslauf **64/65**
  plus reproduzierter vorbestehender First-Hydration-Race ausschließlich im alten
  `navigation.spec.ts`-Keyboardtest; Header/Footer-Produktionscode durch PT15.1 unverändert,
  zugehörige Unit-Tests 51/51 und alle übrigen Keyboard-/Mobile-/x10-Fälle PASS · AP16 NOT STARTED
- IglooPro Product Journey: **ACTIVE / CLOSURE PASS** — Registry-ID/Slug `igloo-pro`, Route-Typ
  `PRODUCT`, x10/Search/Sitemap bestätigt; sichere B2B-POC-Positionierung, reale Primary-/Secondary-
  Conversion-Ziele, Ownership-/Brand-Klassifikation, Claim-/Download-Baseline und offene
  Owner-Bestätigungen sind im `IGLOOPRO-CONTRACT.md` dokumentiert; der helle x10 Hero nutzt das reale
  dimensionierte Produkt-WebP und `GENERAL_SALES`, der direkte Proof enthält ausschließlich
  belastbaren Produkt-/Zielgruppen-/Anfragekontext ohne numerische oder regulatorische Fake-Signale;
  die Folgesektionen zeigen drei belegte Produktmerkmale, einen dreistufigen Anfrage-/Prüfworkflow
  und vier offene Kompatibilitätsfragen statt unbestätigter Specs, Interfaces oder SLA-Versprechen
  sowie eine semantische x10 Spezifikationstabelle mit dem gelockten Produkt-/Content-Claim
  `CV < 2 %` und expliziter Grenze zur unabhängigen wissenschaftlichen Validierung. Aktive SEO-Copy
  verstärkt keine unbestätigten Specs; der visuell auditierte Legacy-Flyer ist ownergebunden und aus
  dem produktiven Download-Katalog entlinkt. Product JSON-LD nutzt ausschließlich die AP09-Schicht,
  ist x10 self-canonical und locale-aware, verwendet das reale Produktbild und lässt die unbelegte
  Produktmarke, den unbestätigten Hersteller sowie sämtliche Commercial-/Rating-/Identifier-/
  QuantitativeValue-Felder claim-safe aus. Primary `GENERAL_SALES` führt x10 zur realen
  Kontaktstrecke; die Secondary Actions führen mit wahrer x10 Beschriftung zum bestehenden
  Homepage-ROI-Rechner statt nicht vorhandene IglooPro-Produktunterlagen vorzutäuschen
- Quality AP14 Closure verification: unabhängiger Node-22-Typecheck PASS · AP14-scoped ESLint/Prettier PASS ·
  vollständige Unit/Component/Server-Suite **370/370** · G1/G3/G4/Search/Findability/Asset- und
  Claim-Hard-Guard PASS · x10 Product-Matrix **10/10 HTTP 200** · unbekannte Varianten echte 404 ·
  produktive `CV < 2 %`-Vorkommen **20** · produktive `<5 %`-Treffer **0** · Product Schema x10
  claim-safe · Production Client/SSR Build PASS · finale serielle No-Retry-Chromium-Suite **89/89** ·
  Fresh/Denied Provider-Requests und GA collect **0/0**, Granted GTM/gtag/collect jeweils 1 ohne
  doppelten Bootstrap · IglooPro/Contact Axe serious/critical **0/0** · Visual QA DE/EN/PL/FR/CS und
  x10 Overflow PASS · C14 50/50 · IGLOO 40/40 · AP14-owned P0/P1 Blocker 0 · AP15 NOT STARTED
- Quality AP14 Closure Remediation: Root Causes IGLOO-24/35 minimal behoben · statischer GTM-Loader
  und noscript-Iframe entfernt · Google-Provider-Lifecycle zentral consent-gated · Fresh/Denied
  Provider-Requests **0/0**, GA collect **0/0** · Granted drei erwartete Google-Requests
  (GTM/gtag/collect jeweils 1) ohne doppelten Bootstrap · Progressbar sichtbar benannt · drei kleine
  Kontrastrollen auf bestehenden `ui-field`-Token gehärtet · IglooPro/Contact Axe serious/critical
  **0/0** · 25/25 fokussierte Unit-/Component-Tests · 8/8 Production-Browserfälle · beim
  Remediation-Handoff blieb AP14 IN_PROGRESS und Closure NEEDS_RERUN · AP15 NOT STARTED
- Quality PT14.1: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · G1/G3/G4/Search/
  Findability PASS · fokussierter Production Client/SSR Browser-Smoke **2/2 ohne Retry** · 10/10
  IglooPro-Locale-Routen HTTP 200, H1/CTA/Canonical/hreflang/Sitemap/Product-/Breadcrumb-Schema und
  öffentlicher Flyer-Pfad PASS · produktive `<5 %`-Treffer 0 · AP15 NOT STARTED
- Quality PT14.2: Node-22 Component-/x10-Content-Guards **4/4** · Typecheck PASS · taskbezogenes
  ESLint/Prettier PASS · x10 JSON-/SSR-Hero-/Proof-Guard PASS · Production Client/SSR Build PASS ·
  finale serielle Browsermatrix **6/6 ohne Retry**
  (DE Mobile, PL Tablet, FR Desktop, CS Wide, x10 SSR und EN Axe) · Overflow ≤ 1 px, CLS < 0,1,
  Axe serious/critical 0 · AP15 NOT STARTED
- Quality PT14.3: Node-22 Component-/x10-Content-Guards gemeinsam mit PT14.2 **9/9** · Typecheck PASS ·
  taskbezogenes ESLint/Prettier PASS · G1/G3/G4/Search/Findability PASS · Production Client/SSR Build
  PASS · finale serielle No-Retry-Browsermatrix **6/6** (DE Mobile, PL Tablet, FR Desktop, CS Wide,
  x10 SSR plus Related-Target-/EN-Axe-Gate) · fünf Registry-Ziele HTTP 200 · Overflow <= 1 px ·
  CLS < 0,1 · Axe serious/critical 0 · Consent/Tracking unverändert · AP15 NOT STARTED
- Quality PT14.4: Claim-Hard-Guard PASS · produktive Claim-Matrix **20/20** · produktive `<5 %`-
  Treffer **0** · injizierter Hard-Failure-Selbsttest PASS · Product-/Homepage-Locale-Kontext x10 ·
  IglooPro-Download-Links **0** bei einem explizit ownergebundenen Audit-Asset · Resource Guard
  **31/31 + 1/1** · G4 i18n PASS · Node-22 Component-/Schema-Guards gemeinsam mit PT14.1–PT14.3
  **14/14** · Typecheck/Lint/Prettier PASS · Production Client/SSR Build PASS · finale serielle
  No-Retry-Browser-/SSR-Matrix **14/14** (x10 SSR, DE/PL/FR/CS Viewports, EN Axe und Vorgänger-
  Regressionen) · AP15 NOT STARTED
- Quality PT14.5: zentrale Product-/Specification-Schema-Tests **10/10** · x10 Product-JSON-LD-
  Matrix **10/10** mit eindeutiger locale-aware `@id`, Self-URL, realem Public-Image und ohne
  Brand/Manufacturer/Commercial/QuantitativeValue/Claim-Amplification · Product-Markup auf
  repräsentativen Diagnostics-/Downloads-Seiten **0/2** · G3 SEO 39 Familien / 390 URLs PASS ·
  G4 i18n PASS · Claim-Hard-Guard 20/20, `<5 %` 0 · Node-22-Typecheck/Lint/Prettier PASS ·
  Production Client/SSR Build PASS · finale serielle No-Retry-Schema-/SEO-Regressionssuite
  **13/13** · Consent/Tracking unverändert · AP15 NOT STARTED
- Quality PT14.6: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · vollständige
  Unit/Component/Server-Suite **368/368** · G1/G3/G4/Search/Findability/Claim-Hard-Guard PASS ·
  produktive `<5 %`-Treffer 0 · Production Client/SSR Build PASS · finale fokussierte
  Chromium-Integrationssuite **37/37** · x10 Product-/Contact-/ROI-Ziele HTTP 200 ohne Redirect ·
  Unknown-Variant 404 DE/EN/CS · x10 Mobile-Overflow <= 1 px · Visuals DE/EN/PL/FR/CS · IglooPro
  Axe serious/critical 0 · kein product-local Tracking/Attribution · bestehende Contact-Content-
  und Contact-A11y-Schuld reproduzierbar AP20/AP24-ownergebunden · beim PT14.6-Handoff waren AP14
  Closure und AP15 NOT STARTED
- AP12 publication truth: **NOT EXECUTED** — der separate AP12-PUBLISH-PREVIEW-Versuch war wegen
  des geschützten nicht sauberen Working Trees blockiert; Preview/Production wurden nicht berührt
- Service Detail Template: **ACTIVE / 9_OF_9_SERVICE_CONTENT_COMPLETE / CLOSURE_PASS** — neun kanonische Service Records
  werden auf die AP10-Registry-Familie `service-detail` projiziert; Page Shell, Hero, required/
  optional Sections, Workflow, Proof, visible-only FAQ, Crosslinks, CTA und Disclaimer sind als
  kleine datengetriebene Komponenten verfügbar, ohne zweite Service-/Route-/SEO-SSOT
- Service Detail i18n/SEO: **x10-ready / AP09-integrated** — bestehender `services`-Namespace bleibt
  x10 vollständig; SEOHead, Self-Canonical/hreflang/Sitemap, Service/Breadcrumb und optionales FAQ
  Schema konsumieren die vorhandenen Plattformen
- Quality AP13 Closure: unabhängiger Node-22-Typecheck PASS · AP13-scoped ESLint/Prettier PASS ·
  vollständige Unit/Component/Server-Suite **356/356** · G1/G3/G4/Search/Findability PASS ·
  Production Client/SSR Build PASS · finale serielle No-Retry-Service-Suite **249/249** · 90/90
  kanonische Locale-Routen HTTP 200 · Unknown-Slug-404 3/3 · neun Family-Axe-Prüfungen ohne
  WCAG-A/AA-Verstoß · Visual QA DE/EN/PL/FR/CS bei 360/768/1024/1440/1920 px PASS · C13 50/50 ·
  SERV 40/40 · AP13-owned Blocker 0 · AP14 war beim AP13-Handoff NOT STARTED
- Quality PT13.1: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Node-22 Unit/Component/SEO/
  Registry **28/28** (Template-/Datenmodell-Subset **8/8**) · G1/G4/Search/Findability PASS ·
  Production Client/SSR Build PASS · finale serielle No-Retry-Template-Browsermatrix **10/10** · drei
  reale Slugs, x10-SSR-Fixture, FAQ/Schema, H1/Breadcrumb/CTA, unbekannter Slug HTTP 404,
  Mobile/Desktop-Overflow PASS
- PT13.1 environment note: lokales Default-Node 18 startet jsdom wegen der vorbestehenden
  dokumentierten ESM/CJS-Asymmetrie nicht; derselbe gezielte Lauf ist mit isoliert aufgerufenem
  Node 22 ohne Package-/Lockfile-Änderung vollständig PASS
- Dental detail: **PASS / x10 normalized** — `dental.detail` befüllt das gemeinsame Template mit
  eigenständigem Hero, Problem-/Zielgruppen-/Fragestellungs-Slots, vier belegten Parameterlabels,
  drei Workflow-Schritten, drei visible-only FAQ, Registry-Crosslinks, realen Artikeln, CTA,
  Disclaimer und service-spezifischem SEO; der alte `richContent`-Renderpfad ist für Dental entfernt
- Quality PT13.2: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Node-22 Unit/Component/SEO/
  Registry **16/16** · G1/G4/G3/Search/Findability PASS · Production Client/SSR Build PASS · finale
  serielle No-Retry-Dental-Browsermatrix **14/14** plus gemeinsame Template-Regression **10/10** ·
  x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, reale Crosslinks, Mobile/Desktop und Focus PASS
- Beauty detail: **PASS / x10 normalized** — `beauty.detail` befüllt das gemeinsame Template mit
  eigenständigem Hero, professioneller Problem-/Zielgruppen-/Fragestellungs-Copy, Vitamin D,
  Ferritin, TSH und CRP, drei Workflow-Schritten, drei visible-only FAQ, Registry-IglooPro-Crosslink,
  CTA, Disclaimer und service-spezifischem SEO; Proof und Related Content sind ehrlich ausgelassen
- Quality PT13.3: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Node-22 Unit/Component/SEO/
  Registry **15/15** · G1/G4/G3/Search/Findability PASS · Production Client/SSR Build PASS · finale
  serielle No-Retry-Beauty-Browsermatrix **14/14** plus gemeinsame Template-Regression **10/10** ·
  x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, IglooPro-Crosslink, Mobile/Desktop und Focus PASS
- Longevity detail: **PASS / x10 normalized** — `longevity.detail` befüllt das gemeinsame Template
  mit eigenständigem präventivem Hero, Verlaufs-/Zielgruppen-/Fragestellungs-Copy, HbA1c,
  Lipidprofil, CRP, TSH und Vitamin D, drei Monitoring-Schritten, drei visible-only FAQ, realem
  Artikel, Registry-Epigenetik-Crosslink, CTA, Disclaimer und service-spezifischem SEO; Proof ist
  ehrlich ausgelassen
- Quality PT13.4: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Node-22 Unit/Component/SEO/
  Registry **16/16** · G1/G4/G3/Search/Findability PASS · Production Client/SSR Build PASS · finale
  serielle No-Retry-Longevity-Browsermatrix **14/14** plus gemeinsame Template-Regression **10/10** ·
  x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, Artikel/Epigenetik, Mobile/Desktop und Focus PASS
- POC-Systemlösungen detail: **PASS / x10 normalized** — `poc_systemloesungen.detail` befüllt das
  gemeinsame Template mit eigenständigem System-/Workflow-Hero, drei Einsatzkontexten, drei
  Auswahlfragen, vier Systembausteinen, drei Einführungs-Schritten, drei visible-only FAQ, drei realen
  Artikeln, Registry-IglooPro-Crosslink, CTA, Disclaimer und service-spezifischem SEO; Proof und
  medizinische Markerlisten sind ehrlich ausgelassen
- Quality PT13.5: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Node-22 Unit/Component/SEO/
  Registry **17/17** · G1/G4/G3/Search/Findability PASS · Production Client/SSR Build PASS · finale
  serielle No-Retry-POC-Browsermatrix **14/14** plus gemeinsame Template-Regression **10/10** · x10
  HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, Artikel/IglooPro, Mobile/Desktop und Focus PASS
- Präventions-Checks detail: **PASS / x10 normalized** — `praeventions_checks.detail` befüllt das
  gemeinsame Template mit eigenständigem Präventions-Hero, drei professionellen Einsatzkontexten,
  drei Auswahlfragen, sechs belegten Messwerten, drei Check-Schritten, drei visible-only FAQ, zwei
  realen Artikeln, CTA, Disclaimer und service-spezifischem SEO; Proof und Crosslinks sind ehrlich
  ausgelassen
- Quality PT13.6: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Node-22 Unit/Component/SEO/
  Registry **18/18** · G1/G4/G3/Search/Findability PASS · Production Client/SSR Build PASS · finale
  serielle No-Retry-Präventions-Checks-Browsermatrix **14/14** plus gemeinsame Template-Regression
  **10/10** · x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, reale Artikel, Mobile/Desktop und
  Focus PASS
- Infektion & Entzündung detail: **PASS / x10 normalized** — `infektion_entzuendung.detail` befüllt
  das gemeinsame Template mit eigenständigem Marker-/Kontext-Hero, drei professionellen
  Versorgungskontexten, drei Auswahlfragen, CRP/PCT/IL-6/Ferritin, drei Workflow-Schritten, drei
  visible-only FAQ, einem realen Artikel, CTA, Disclaimer und service-spezifischem SEO; Proof und
  Crosslinks sind ehrlich ausgelassen
- Quality PT13.7: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · gezielte
  Unit/Component/SEO/Registry **27/27** · G1/G4/G3/Search/Findability PASS · Production Client/SSR
  Build PASS · finale serielle No-Retry-Infektion-/Entzündung-Browsermatrix **14/14** plus gemeinsame
  Template-Regression **10/10** · x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, realer Artikel,
  Mobile/Desktop und Focus PASS
- Stoffwechsel & Herz detail: **PASS / x10 normalized** — `stoffwechsel_herz.detail` befüllt das
  gemeinsame Template mit eigenständigem Stoffwechsel-/Herz-Kontext-Hero, drei professionellen
  Einsatzkontexten, drei Auswahlfragen, HbA1c/Cholesterin/D-Dimer, drei Workflow-Schritten, drei
  visible-only FAQ, CTA, Disclaimer und service-spezifischem SEO; Proof, Related Content und
  Crosslinks sind mangels kanonischer Evidenz ehrlich ausgelassen
- Quality PT13.8: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · gezielte
  Unit/Component/SEO/Registry **28/28** · G1/G4/G3/Search/Findability PASS · Production Client/SSR
  Build PASS · finale serielle No-Retry-Stoffwechsel-/Herz-Browsermatrix **14/14** plus gemeinsame
  Template-Regression **10/10** · x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, ausgelassene
  unbelegte Links, Mobile/Desktop und Focus PASS
- Hormon-Tests detail: **PASS / x10 normalized** — `hormon_tests.detail` befüllt das gemeinsame
  Template mit eigenständigem Hormon-Kontext-Hero, drei professionellen Einsatzkontexten, drei
  Auswahlfragen, TSH/AMH, drei Workflow-Schritten, drei visible-only FAQ, CTA, Disclaimer und
  service-spezifischem SEO; Proof, Related Content und Crosslinks sind mangels kanonischer Evidenz
  ehrlich ausgelassen
- Quality PT13.9: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · gezielte
  Unit/Component/SEO/Registry **29/29** · G1/G4/G3/Search/Findability PASS · Production Client/SSR
  Build PASS · finale serielle No-Retry-Hormon-Tests-Browsermatrix **14/14** plus gemeinsame
  Template-Regression **10/10** · x10 HTTP/lang/H1/SEO, FAQ/Schema, GENERAL_SALES, ausgelassene
  unbelegte Links, Mobile/Desktop und Focus PASS
- Kompatibilität & Integration detail: **PASS / x10 normalized** —
  `kompatibilitaet_integration.detail` befüllt das gemeinsame Template mit eigenständigem
  Anforderungs-/Verifikations-Hero, drei professionellen Integrationskontexten, drei
  Anforderungsfragen, vier technischen/organisatorischen Prüfthemen, drei Workflow-Schritten, drei
  visible-only FAQ, einem realen Artikel, CTA, Disclaimer und service-spezifischem SEO; Proof und
  unbelegte Crosslinks sind ehrlich ausgelassen
- Quality PT13.10: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · vollständige
  Unit/Component-Suite **356/356** · G1/G4/G3/Search/Findability PASS · Production Client/SSR Build
  PASS · finale serielle No-Retry-9×10-Matrix **99/99** (kanonische URLs **90/90**, Sitemap,
  Unknown-Slug-404 **3/3**, Viewports/Locales **5/5**) · Compatibility plus Shared-Template
  Browsermatrix **24/24** · family-spezifische No-Retry-Browsermatrix **126/126** · 9/9
  differenzierte strukturierte Family-Modelle, 0 Legacy-`/services/*`-Inlinks
- Diagnostics service truth: **PASS / 9/9** — `src/data/services.tsx` bleibt die kanonische
  Service-Quelle; Hub-Projektion und AP10 Registry liefern neun eindeutige reale
  `/diagnostics/<slug>`-Ziele, Legacy-`/services/*`-Hubziele 0, Search Coverage 9/9
- Diagnostics information hierarchy: **PASS / x10** — fachlich vorsichtige POC-/erweiterte-
  Diagnostik-/Labor-Einordnung, drei belegte priorisierte Praxis-/Fachkontexte und sechs
  Workflow-/Fragestellungs-Einstiege; keine pauschale Ersatz-, Überlegenheits-, Outcome- oder
  Garantieaussage
- Diagnostics Hub data contract: **PASS** — minimales Source-Metadatenmodell für Kategorie,
  Priorität und Specialty Tags; beide bestehenden Hub-Flächen konsumieren Service-Quelle plus
  Registry statt zwei lokaler Service-/Route-Spiegel; `DIAGNOSTICS-HUB-CONTRACT.md` führt Slugs,
  Mapping, Registry, Search, Homepage-Inlinks, Hub-Status und Owner 9/9
- Quality PT12.1: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Unit/Component/
  Contract **11/11** · G1/Search/Findability/G4/G3 PASS · Production Client/SSR Build PASS ·
  SSR/x10/Mobile Playwright **11/11 ohne Retry** · Ziele HTTP 200 **90/90** · Mobile Fokus/Overflow
  PASS · Main-axe serious/critical 0 · Visual QA 1440 DE und 390 PL PASS · CLS 0.0053 · neue
  PT12.1-Bilder/Third Parties 0
- Diagnostics Hub Hero: **PASS / x10** — heller Sales-Machine-Einstieg mit locale-aware Breadcrumb,
  genau einem konkreten H1, B2B-Zielgruppe, `GENERAL_SALES` (`Angebot anfragen`) auf dem Registry-
  Contact-Pfad und getrenntem Sprungziel `#diagnostics-services`; drei Trust-/Kontextsignale leiten
  sich ausschließlich aus 9/9 Service-Wahrheit, professioneller Zielgruppe und PT12.1-Landschaft ab
- Diagnostics Hero visual/LCP: **PASS** — ein bestehendes reales IglooPro-WebP, 18.512 Byte,
  intrinsisch 650×650, einziges eager Medium mit high priority; kein Slider/Autoplay/Third Party,
  Overflow 0 und CLS 0–0,0064 auf 1440/768/390/360 px
- Quality PT12.2: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Hero + PT12.1-
  Contract Unit **10/10** · G1/G4 PASS · Production Client/SSR Build PASS · x10 Hero + geschützte
  PT12.1 Browsermatrix **22/22 ohne Retry** · Hero Axe serious/critical 0 · Visual QA DE
  Desktop/Tablet + PL/CS Mobile PASS · Contact-Ziel HTTP 200 je geprüfter Locale
- Diagnostics Service Cards: **PASS / 9/9 / x10** — ein gemeinsamer Card-/Grid-Consumer für die
  kanonische 3+6-Projektion; neun eindeutige locale-aware Registry-Ziele, ein semantischer Link je
  Karte, keine verschachtelte Interaktion, einheitliche Lucide-Icons, sichtbarer Fokus und
  1-/2-/3-Spaltenvertrag für Mobile/Tablet/Desktop/Wide; Legacy-`/services/*`-Ziele 0
- Quality PT12.3: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · PT12.1/PT12.3 Unit/
  Component **8/8** · G1/G4 PASS · Production Client/SSR Build PASS · x10/Responsive/Keyboard/
  Locale-Switch/HTTP Playwright **17/17** · direkte kanonische Zielmatrix 9/9 HTTP 200 · Main-axe
  serious/critical 0 · Visual QA DE 390 und PL 1440 PASS · Overflow 0 · CLS 0–0,0053 · Card-Bilder/
  neue Third Parties 0
- Diagnostics Focus/Specialty: **PASS / 6/6 / x10** — Dental, Beauty, Longevity, Prävention,
  POC-Systemlösungen und Integration werden aus der kanonischen Service-/Registry-Projektion als
  echte Use-Case-Einstiege gerendert; IglooPro bleibt separater Produktkontext, Epigenetik separate
  Geschäftssäule, Legacy-`/services/*`-Ziele 0 und neue medizinische/kommerzielle Claims 0
- Quality PT12.4: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · PT12.1–PT12.4 Unit/
  Component **11/11** · G1/G4/Search/Findability PASS · Production Client/SSR Build PASS · x10/
  Responsive/Keyboard/HTTP Playwright **15/15** · acht Fokus-/Boundary-Ziele HTTP 200 · Section-Axe
  WCAG A/AA 0 · Visual QA DE 390 und PL 1440 PASS · Overflow 0 · CLS 0 · neue Bilder/Third Parties/
  Tracking Calls 0
- Diagnostics SEO/findability: **PASS / x10** — locale-spezifische Hub-Titel/-Descriptions und
  Social-Alttexte über `SEOHead`, Self-Canonical auf `polarisdx.net`, 10 hreflang plus x-default de,
  Sitemap 10/10 und lokalisierte AP09-Breadcrumb-Daten; neun sichtbare Service-Deep-Links sowie drei
  source-/registry-validierte veröffentlichte Artikel, Legacy-`/services/*`-Ziele 0
- Quality PT12.5: Node-22-Typecheck PASS · taskbezogenes ESLint/Prettier PASS · PT12.1–PT12.5 Unit/
  Component **14/14** · G1/G3/G4/Search/Findability PASS · Production Client/SSR Build PASS · x10
  SEO/Route/Content, Sitemap/Inlinks, fünf Viewports und Keyboard Playwright **17/17** · Full-main Axe
  WCAG A/AA 0 · Visual QA DE 390, EN 768, PL 1024, FR 1280, CS 1440 PASS · Overflow/CLS 0 ·
  Related-WebPs lazy/below-fold und keine neuen Tracking Calls/Third Parties
- Tracking/consent PT12.5: **NO NEW REGRESSION** — der neue Hub-Consumer enthält weder `gtag` noch
  `dataLayer.push` oder Telemetrie. Ein frischer Denied-/No-Consent-Probe reproduziert den bereits in
  `TRACKING-CONTRACT.md` als `NON_COMPLIANT` / `TD-*` geführten globalen GTM-Baselinepfad; unverändert
  ownergebunden an AP23 und nicht als PT12.5-ready behauptet
- AP12 Closure: **PASS / independent current evidence** — `C12-01`–`C12-50` 50/50 und
  `HUB-01`–`HUB-40` 40/40 PASS; Risiken `R12-01`–`R12-12` mitigiert oder ownergebunden,
  False-ready Claims 0 und offene AP12-owned P0/P1-Blocker 0
- Quality AP12 Closure: Node-22-Typecheck PASS · AP12/Closure ESLint/Prettier PASS · vollständige
  Unit/Component/Server-Suite **338/338** · Registry/Search/Findability/G3/G4/Asset Guards PASS ·
  Production Client/SSR Build PASS · serielle No-Retry Browser-/SSR-/Route-/SEO-/x10-/A11y-/
  Performance-Matrix **141/141** · 90/90 locale-aware Serviceziele direkt HTTP 200 · Axe Full-main
  WCAG A/AA 0 · sechs Viewports 360–1920 visuell PASS · AP13 NOT STARTED
- Homepage Hero: **PASS / x10** — statische SSR-first B2B-Positionierung, genau ein H1; primärer
  `GENERAL_SALES` CTA `Angebot anfragen` auf das reale locale-aware Kontaktformular, sekundärer
  Diagnostics-Intent auf die reale Registry-Route
- Hero visual/LCP: **PASS** — ein vorhandenes produktnahes 18,512-Byte-WebP, React-19-SSR-Preload,
  intrinsische `650×650`-Dimensionen, kein Slider/Autoplay und kein konkurrierendes eager Hero-Medium
- Hero accessibility/mobile: **PASS** — semantische Links, sichtbarer Fokus/44-px-Buttonvertrag,
  locale-aware Alt x10, DOM-/Mobile-Reihenfolge Inhalt → Primary → Secondary → Visual, Overflow 0
- Hero claim safety: **PASS** — keine neuen Quantitäts-, Wirksamkeits-, Umsatz-, Verfügbarkeits-,
  Zertifizierungs- oder Garantieclaims; Claim Register in `HOMEPAGE-CONTRACT.md` initialisiert
- Quality PT11.1: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Hero Unit/Component **5/5** ·
  Production-Build im gezielten Browserlauf PASS · SSR/x10/Mobile Playwright **11/11** · Desktop- und
  Mobile-Screenshot-Sichtprüfung PASS
- Homepage TrustBar: **PASS / x10** — vier source-gebundene Produktmerkmale (`HCL-002`–`HCL-005`),
  kein Partnerlogo/-claim; `CV < 2 %` exakt, IVDR/CE-Bestandsaussage nicht erweitert, Kompatibilität
  ohne früheren Prozentclaim
- Homepage Proof: **PASS / x10** — genau eine bestehende namentliche Praxisreferenz
  (`bastian_wessing`) mit realem 300×300-WebP und claim-reduziertem Schulungs-/Support-Zitat;
  Rating/Review-Zahlen, Sterne, Carousel/Autoplay und nicht belegte weitere Referenz-Ausgabe 0
- Quality PT11.2: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Trust/Proof Unit **3/3** · G4
  i18n PASS · Production-Build im Browserlauf PASS · SSR/x10/Mobile Playwright **11/11** ·
  Desktop-/Mobile-Sichtprüfung PASS
- Homepage Business Pillars: **PASS / x10** — Diagnostik, IglooPro und Epigenetik als drei
  gleichgewichtete eigenständige Karten; kanonische Ziele aus der zentralen Route Registry,
  Epigenetik weder visuell noch semantisch unter Diagnostics verschachtelt
- Homepage Core Services: **PASS / 3 reale Source Records** — Dental, Beauty und Longevity aus
  `services.tsx`, Ziele aus der dynamischen Registry-Familie; vollständige neun Service-Inhalte nicht
  auf der Homepage dupliziert, Legacy-`/services*`-Ziele 0, Broken Deep Links 0
- Quality PT11.3: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Pillar/Registry Unit **4/4** ·
  G4 i18n PASS · Production-Build im Browserlauf PASS · SSR/x10/Mobile Playwright **11/11** ·
  Desktop-/Mobile-Sichtprüfung PASS
- Homepage Why POC: **PASS / x10** — Informationszugang, Workflow-Einbindung und Gesprächsgrundlage
  fachlich defensiv erklärt; Praxis- und Patienten-/Anwendernutzen semantisch getrennt, kein Umsatz-,
  Gewinn-, Garantie-, Behandlungs- oder Outcome-Versprechen
- Homepage POC Process: **PASS / x10** — echtes geordnetes DOM von Anwendung/Messung über Ergebnis
  zur fachlichen Einordnung; sichtbare Nummerierung, Mobile-/Screenreader-Reihenfolge identisch,
  automatische medizinische Schlussfolgerung ausdrücklich ausgeschlossen
- Quality PT11.4: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · Process/Benefits Unit **3/3** ·
  G4 i18n PASS · Production-Build im Browserlauf PASS · SSR/x10/Mobile Playwright **11/11** ·
  Desktop-/Mobile-Sichtprüfung PASS
- Homepage Conversion: **PASS / x10** — genau drei bewusst platzierte `GENERAL_SALES`-Aktionen in
  Hero, ROI-Kontext und Final CTA; `source=homepage`, `journey=general_sales`, Locale und feste
  Section deterministisch im bestehenden Contact-Payload, nicht aus Buttontext oder Tracking abgeleitet
- Homepage Secondary Conversion: **PASS / real safe state** — bestehender nutzereingabe-basierter
  ROI-Rechner mit Consent-gatetem `/api/roi-report` und drei reale Article-Teaser plus Registry-validem
  Knowledge-Hub; keine Fake-Datei, Fake-Mail, CRM-Persistenz oder Garantiezusage
- DG11-01: **READY_FOR_OWNER / AP19** — finale Secondary-Conversion-/Resource-/Delivery-Integration;
  kein AP11-Closure-Blocker im dokumentierten realen Safe State, Launch-Relevanz gemäß AP19-Entscheid
- Quality PT11.5: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · gezielte Unit/Component/Server
  **19/19** · Production Client/SSR Build PASS · SSR/x10/Mobile Playwright **11/11** · reale Contact-,
  Article- und ROI-Ziele sowie Consent/Fokus/Overflow PASS
- Homepage FAQ/SEO: **PASS / x10** — vier sichtbare, claim-sichere FAQ je Locale aus derselben Quelle
  wie AP09 `FAQPage`; locale-aware Title/Description/Social Alt, Self-Canonical, hreflang x10,
  `x-default=de`, OG/Twitter-Canonical-Parität und Preview-/Dev-Leakage 0
- Homepage Abschlussintegration: **PASS** — genau ein H1, kontinuierliche Heading-Hierarchie,
  Diagnostics/IglooPro/Epigenetics HTTP 200 ×10, sichtbarer Accordion-Fokus, geschlossene Panels aus
  dem Accessibility Tree entfernt, Main-axe serious/critical 0 und horizontales Overflow 0
- Quality PT11.6: Typecheck PASS · taskbezogenes ESLint/Prettier PASS · AP11/SEO Unit **39/39** · G4
  PASS · G3 PASS · Production Client/SSR Build PASS · breite AP11/SEO Playwright-Matrix **79/79** ·
  Visual QA 1440 DE, 1280 PL, 768 DE und 390 PL PASS
- Quality AP11-CLOSURE: unabhängiger Node-22-Typecheck PASS · Full Unit/Component/Server **319/319** ·
  G1/Navigation/Search/Findability/G4/G3/Assets PASS · Production Client/SSR Build PASS · AP11/SEO/
  i18n/HTTP Playwright **144/144 ohne Retry** · x10-Home SSR 200/H1/Self-Canonical **10/10** ·
  Homepage-main Axe serious/critical 0 · Visual QA 1440/1280/1024/768/390/360 **6/6** · Broken
  Homepage Deep Links 0 · direkte Homepage-Tracking-Bypässe 0
- AP11 Closure: **PASS** — `C11-01`–`C11-50` **50/50**, `HOME-01`–`HOME-40` **40/40**, Risiken
  `R11-01`–`R11-12` mitigiert bzw. ownergebunden, offene AP11-owned P0/P1-Blocker 0; `DG11-01`
  bleibt ehrlich `READY_FOR_OWNER / AP19`; AP12 bleibt `NOT STARTED`

### AP10 (abgeschlossen, unverändert als Vorgänger-Handoff erhalten)

- PT10.1: **PASS** · PT10.2: **PASS** · PT10.3: **PASS** · PT10.4: **PASS** ·
  AP10 Closure: **PASS (C10 50/50 · ROUTE 40/40, 2026-08-28)**
- Redirect status contract: **PASS** — bekannte unpräfixierte Seiten, `/services*`, `/agb` und
  `/s3-leitlinie` liefern direkte locale-aware HTTP 301 mit Query-Erhalt; Ziel 200, Loops 0,
  unnötige Chains 0
- Legacy service validation: **PASS** — neun reale Slugs aus `src/data/services.tsx`; unbekannte
  Legacy-Service-Slugs antworten direkt 404 ohne `Location`
- Consumer/Specialty locale guard: **PASS 30/30** — Consumer, S3 und Implantology bleiben in derselben
  angeforderten Locale; keine EN-/DE-Zwangsumleitung
- Client redirect bridge: **REMOVED** — `/services*` hängt nicht mehr von SSR 200 plus `<Navigate>` ab
- Legacy URL migration map: **COMPLETE FOR CURRENT REPOSITORY EVIDENCE** — 20 typisierte feste/
  content-derived Redirect-Quellen plus die source-validierte `/services`-Familie; 9 explizite
  ersatzlose/Backlog-Kandidaten direkte 404; alle vier Statusklassen dokumentiert; externe Discovery
  `DEFERRED_MIGRATION_DISCOVERY`, Owner AP29, kein AP10-Closure-Blocker
- Anchor compatibility: **PASS** — HTTP behauptet keine Fragment-Migration; alle 6 Befund-Familien
  behalten ihre belegten Altanker clientseitig, repräsentativer realer Altanker browsergetestet
- Central Route Registry: **ACTIVE** — `src/routing/routeRegistry.ts`, 25 Families, 43 konkrete
  kanonische Pfade, 22 statische/3 dynamische Families; dynamische Slugs aus 9 Services, 6 Articles
  und 6 Befund-Metadaten statt Kopien
- Registry consumers: **PASS** — App-Routen, Server Known Paths/Redirects, Sitemap (39), Search (35),
  SEOHead-Indexability, Navigation-Targets und Route-Testmatrix konsumieren dieselbe Pfadwahrheit
- G1 Route Registry Parity: **PASS / CI ACTIVE** — 43 Canonical Paths, 30 Redirect Sources,
  duplicate IDs/Patterns/Paths 0, unbekannte Redirect Targets 0, stale Route Mirrors 0;
  `scripts/prerender.mjs` ist `LEGACY_NON_AUTHORITATIVE`, disabled und route-list-free
- HTTP Status Matrix: **PASS** — 43 Registry-Pfade × 10 = 430/430 HTTP 200; generierte unbekannte
  statische/dynamische Fälle 40/40 HTTP 404; intentional no-successor 90/90 HTTP 404; alle 30
  Redirect-Quellen × 10 plus unpräfixierte bekannte Pfade echte Ein-Hop-301; Soft-404 0, Loops 0,
  unnötige Chains 0
- G2 Real HTTP 404 / G9 Redirect Status: **PASS / CI ACTIVE** — gemeinsamer kanonischer Befehl
  `npm run check:http-status`; 404 `noindex, follow`, Canonical/hreflang/x-default jeweils 0,
  Registry-/NotFound-Marker-/Serverstatus synchron; production SSR Header-Vertrag erhalten
- DG09-01 `ROUTE_REGISTRY_INTEGRATION`: **RESOLVED** durch AP10 PT10.3 · ehemaliger Launch-Blocker
  geschlossen
- Quality PT10.2: Typecheck PASS · taskbezogenes Lint/Prettier PASS · Unit/Component **291/291** ·
  URL-/Redirect-Smoke **54/54** · AP08 Routing-/Locale-Regression **35/35** · 20 Map-Quellen × 10
  Locales plus unpräfixiertes DE · intentional 404 ohne Home-Softmigration · Production Build PASS ·
  G3/Search/Findability PASS;
  repositoryweite unveränderte Baseline **120 ESLint errors + 3 warnings / 34 Prettier-Dateien**
- Quality PT10.3: Typecheck PASS · Registry/Redirect/Sitemap/SEOHead/Search Unit **37/37** · Full
  Unit/Component **296/296** · Registry-derived URL-/Redirect-Smoke **80/80** · AP08 x10 plus AP09
  SEO/Sitemap Regression **45/45** · G1/G3/Search/Findability PASS · Production Client/SSR Build PASS ·
  geänderte Dateien Lint/Prettier PASS; breite integrierte Statusmatrix bleibt PT10.4
- Quality PT10.4: Typecheck PASS · Full Unit/Component **296/296** · G1/G2/G9/G3/Search/Findability
  PASS · HTTP Playwright **50/50** · AP08/AP09/Search/Findability Playwright **54/54** · Production
  Client/SSR Build PASS · PT10.4-Dateien Lint/Prettier PASS; unveränderte Full-Lint-Baseline 120
  Fehler/3 Warnungen und Full-Prettier-Bestand 35 Dateien, keine davon im PT10.4-Delta
- Quality AP10-CLOSURE: unabhängiger Typecheck PASS · Full Unit/Component **296/296** · G1/G2/G9/G3/
  Search/Findability PASS · HTTP Playwright **50/50** · AP08/AP09/Search/Findability Playwright
  **54/54** mit isoliertem No-Retry-Nachweis **1/1** für einen einmaligen Locator-Flake · Production
  Client/SSR Build PASS · AP10-Dateien Lint/Prettier PASS; unveränderte Full-Lint-Baseline 120
  Fehler/3 Warnungen und Full-Prettier-Bestand 34 Dateien, keine davon im AP10-Delta
- AP10 Closure: **PASS** — `C10-01`–`C10-50` **50/50**, `ROUTE-01`–`ROUTE-40` **40/40**, Risiken
  12/12 mitigiert bzw. AP29-ownergebunden, offene AP10-Blocker 0; Route Registry/Parity, Redirect Map,
  HTTP 200/301/404, G1/G2/G9 und CI `PASS/ACTIVE`; Soft-404/Loops/Chains 0
- ROUTING-CONTRACT: **current through AP10-CLOSURE** · Registry-Schema/Consumer/Dynamic Sources/G1/G2/
  G9/CI/200-/301-/404-/Soft-404-Evidenz, Mirror-Elimination, DG09-01-Auflösung und AP29-Handoff
  dokumentiert
- AP11: **COMPLETE** · PT11.1/PT11.2/PT11.3/PT11.4/PT11.5/PT11.6: **PASS** · AP11 Closure:
  **PASS (C11 50/50 · HOME 40/40)** · Next work package: **AP12** · AP12: **NOT STARTED** ·
  Decision Locks: **18/18 LOCKED**

### AP09 (abgeschlossen, unverändert als Vorgänger-Handoff erhalten)

- SEOHead: **consolidated** — eindeutige Meta-Ausgabeschicht; Title/Description/Robots/Canonical,
  x10-hreflang, `x-default=de`, Open Graph und Twitter folgen dem aktuellen URL-/Locale-Vertrag
- Canonical host: **`https://polarisdx.net`** · Canonical Contract: **PASS** · hreflang Contract:
  **PASS** · OG/Twitter Contract: **PASS** · Preview Domain Leakage: **0**
- 404 SEO Contract: **PASS** — HTTP 404 und `prerender-status-code` synchron; robots
  `noindex, follow`; Canonical 0; hreflang/x-default 0; OG-Locale-Alternates/`og:url` 0
- Canonical overrides: **audited** — REQUIRED 0 · REDUNDANT 0 · STALE 0 · INVALID 0 · remaining 0;
  Override-API ist Public-Host-/Query-/Fragment-guarded und regressionsgetestet
- Sitemap: **x10 / validated** — 39 indexierbare Route Families · 390/390 eindeutige öffentliche URLs ·
  Consumer 3×10 · Epigenetics/Befunde x10 · Services/Articles aus realen Datenquellen · XML PASS ·
  noindex/404/Redirect-Widersprüche 0 · ehrliches `lastmod` PASS
- Consumer SEO: **x10 / 3 Families / 30/30 PASS** — reale Slugs `vitamin-d3-spray`,
  `hydrating-masks`, `inside-out-duo`; HTTP 200, index/follow, Self-Canonical, hreflang x10,
  `x-default=de`, Sitemap 30/30, EN-only/noindex/Basic-Auth-Produktionsregressionen 0
- Consumer Social Meta: **PASS** — produktspezifische reale Hero-Assets, locale-aware Alt 30/30,
  Preview-Hosts 0; vorhandene eingebettete englische Asset-Copy ist als nicht locale-spezifischer
  Bestands-Safe-State dokumentiert, locale-neutrale/x10 Social-Crops ownergebunden an AP21
- Consumer Product Schema: **claim-safe / 3×10** — sichtbarer Name, Beschreibung, Bild und Canonical;
  keine Preise, Offers, Availability, SKU/GTIN, Ratings oder Reviews erfunden
- Structured Data: **covered / claim-safe** — eine kanonische Helper-/Renderer-Schicht;
  Organization/WebSite, Breadcrumb, selektives Product, visible-only FAQ, Article und Event PASS;
  Medical-Schema defensiv · Claim Amplification 0 · Preview-/Dev-Host-Leakage 0 · widersprüchliche
  Duplikate 0 · Schema Coverage Matrix aktuell
- Robots Policy Technical Consistency: **PASS** · API Crawl Policy: **PASS** · Asset Crawl Policy:
  **PASS** · Consumer Crawl Policy: **PASS** · Bot Policy Intent: **PRESERVED**
- Meta Description Guard: **PASS (290/290 Records, 0 Hard Findings)** · OG Alt Guard:
  **PASS (390/390 Runtime-Seiten)** · Preview Domain Guard: **PASS** · Preview Domain Leakage: **0** ·
  Consumer Noindex Regression: **0**
- Consumer Internal Findability: **PASS** über reale locale-aware gegenseitige Inlinks;
  `CONSUMER_HUB = NOT_REQUIRED`; AP07 `DSI-04` bleibt OPEN / Owner AP21 ohne False Ready
- SEO route-source: **registry-integrated by AP10 PT10.3** — pfadlistenfreier SEOHead-Adapter bleibt;
  SEOHead-Indexability und Sitemap-Pfadwahrheit konsumieren die zentrale AP10 Registry
- DG09-01 `ROUTE_REGISTRY_INTEGRATION`: AP09-Handoff **fulfilled / RESOLVED by AP10 PT10.3** ·
  AP09 Closure blieb korrekt unverändert; Launch-Blocker geschlossen
- SEO-CONTRACT: **current through AP09-CLOSURE** · G3: **PASS / CI ACTIVE** · SEO Guards CI:
  **ACTIVE** ·
  Decision Locks: **18/18 LOCKED** ·
  AP10: **NOT STARTED**
- AP09 Closure: **PASS (C09 50/50 · SEO invariants 40/40 · AP09 blockers 0)** · Typecheck PASS · Unit
  **285/285** · G3/Meta PASS · Production Build PASS · SEO-Playwright **10/10** · unabhängiger
  Production-HTTP-Audit **390/390 + 4/4 404** · Preview/Dev Leakage 0 · CI-Pfad aktiv

### AP08 (abgeschlossen, unverändert als Vorgänger-Handoff erhalten)

- PT08.1: **PASS** · PT08.2: **PASS** · PT08.3: **PASS** · PT08.4: **PASS** · PT08.5: **PASS** ·
  PT08.6: **PASS** · AP08 Closure: **PASS (50/50, 2026-08-26)**
- i18n Core: **consolidated** — `src/i18n.ts` ist die browser-/node-neutrale gemeinsame Wahrheit für
  exakt `de`, `en`, `pl`, `fr`, `it`, `es`, `pt`, `da`, `nl`, `cs`, Default `de`, defensiven
  Fallback `en`, 15 produktive Namespaces, Default-/Fallback-Namespace, Interpolation und React-Regeln
- Locale source: **URL primary / verified** — Express, SSR-Entry, Client-Hydration und LanguageSwitcher
  verwenden dieselbe gemeinsame Locale-Normalisierung; kein LanguageDetector, Locale-Cookie,
  Locale-localStorage oder `navigator.language` als konkurrierende Quelle
- SSR/client parity: **verified** — 10/10 Production-SSR-Antworten HTTP 200 mit passendem `<html lang>`;
  10/10 Playwright-Hydrationen ohne Locale-Mismatch; persistierte Fremdwerte überschreiben `/pl/...` nicht
- Namespace loading: **deterministic / G4 verified** — Request-Locale plus defensiver EN-Fallback vor
  SSR geladen; 15/15 produktive Namespaces × 10/10 Locales vorhanden, parsebar und key-paritätisch;
  `casestudies` und `shop` explizit Backlog und nicht registriert
- Fallback semantics: **defensive / honest** — `_translationStatus` wird nur beim kanonischen
  EN-Fallback-Marker anerkannt; produktiver Epigenetik-Webcontent und Befunde sind x10 lokalisiert und
  tragen keinen regulären Marker; der Asset-Gate bleibt ausdrücklich PT08.6-owned
- Quality PT08.1: Typecheck PASS · taskbezogener Lint/Prettier PASS · Unit/Component **204/204** ·
  i18n-Core **20/20** · i18n SSR/Hydration E2E **12/12** · Production Build PASS · SSR Smoke
  **10/10 HTTP 200**, `<html lang>` 10/10 · unbekannte Locale sicherer bestehender 301-Pfad
- PT08.2 content migration: **ready x10** — S3-Leitlinie, Vitamin-D3-Implantologie, Consumer Spray,
  Masks, Duo, gemeinsame Shell sowie bestehende Order-/Modal-/Price-UI konsumieren `specialty` bzw.
  `consumer`; beide produktiven Namespaces enthalten ihre PT08.2-Keys vollständig für 10/10 Locales
- Locale formatting: **locale-aware** — Preis, Zahl, Datum und Währung beziehen die kanonische
  Runtime-Locale; keine feste `de-DE`-/`en-US`-Darstellung bleibt in den PT08.2-Flächen
- Quality PT08.2: Typecheck PASS · PT08.2-Tests **15/15** · Unit/Component **219/219** · x10-Render
  **50/50** · SSR/Hydration E2E **12/12** · Production Build PASS · AP07-Regressionsguards PASS;
  zwei unveränderte Lint-Baselinebefunde in `OrderModal.tsx` und `PriceBadge.tsx`, keine neue Regression
- PT08.3 parity: **PASS** — 15 produktive Namespaces × 10/10, JSON-/Key-/Nested-Key-Parität PASS,
  0 Missing/Extra/Empty, `epigenetics` 10/10 echte Zielsprachen, sechs Befunde × 10/10,
  `befund.*` und 18 `services.*.seo.*`-Pflichtwerte x10; slug-lokale Lazy-Grenze erhalten
- Guard/CI: **G4 PASS / ACTIVE** — `npm run check:i18n` mit hartem Missing-Key-Self-Test,
  Duplikat-/Restsprachenprüfung und generierter `I18N-CONTRACT`-Evidenz; CI erfasst `main`,
  `feat/home-leadmagnet` und `console/**`
- Quality PT08.3: Typecheck PASS · taskbezogener Lint PASS · Unit/Component **219/219** · gezielte
  Namespace/Core/Befund/Search-Tests **32/32** · SSR-Locale/Hydration E2E **12/12** · Production Build
  PASS mit sechs getrennten Befund-Chunks · SSR Content Smoke **80/80** · AP07-Regressionsguards PASS
- PT08.4 locale routing: **PASS** — Sprachwechsel erhält dieselbe logische Seite sowie Query/Hash;
  Consumer-EN- und Spezialseiten-DE-Zwangsredirects entfernt; URL, SSR-/Client-Locale und
  `<html lang>` synchron; Canonical/hreflang minimal an reale x10-Routen angepasst; `x-default=de`
- Quality PT08.4: Typecheck PASS · taskbezogener Lint/Prettier PASS · gezielte Unit-/Guard-Tests
  **31/31** · Routing/Language-Switch E2E **35/35** mit **160** parametrischen SSR-Routenfällen ·
  Consumer **3 × 10** und Spezialseiten **2 × 10** · Redirect-Loops **0** · Production Build PASS ·
  AP07 Search-/Internal-Link-Regressionsguards PASS
- PT08.5 system i18n: **PASS** — Contact, Support, Consumer Order, Praxis-Bestellanfrage und ROI
  transportieren eine validierte x10-Journey-Locale; Form-Validation, Loading, Success, Error und
  Privacy-/Consent-Copy sind x10; Consent-/Tracking-Semantik blieb unverändert
- Current user mail propagation: **PASS where runtime exists** — Support-Autoresponder sowie
  ROI-Nutzermail und Runtime-PDF folgen Subject/Body/Formatting-seitig der Journey-Locale; interne
  Team-Mails bleiben gemäß LDV-19 zulässig mono-sprachig
- Consumer Order system copy: **PASS x10**; es existiert keine Nutzer-Bestätigungsmail und die UI
  verspricht weder automatische Rechnung noch Mailbestätigung
- GENERAL_SALES: **PASS x10** — `common.nav.cta_quote` erhält in allen zehn Sprachen den
  Angebots-/Sales-Intent
- Future mail contracts: **owner-bound / false-ready 0** — Lead-Magnet-Gating AP19/AP22,
  dedizierte Epigenetics Inquiry AP15/AP22 und persistente Consumer-Mailplattform AP21/AP22 sind nur
  `READY_FOR_OWNER`, nicht als Runtime gebaut oder behauptet
- Quality PT08.5: Typecheck PASS · Prettier PASS · taskbezogener Lint PASS mit einem gegen `HEAD`
  reproduzierten unveränderten Tracking-Baselinebefund in `OrderForm.tsx` · fokussierte Form-/Mail-/
  Locale-/PDF-Tests **49/49** · G4 PASS · SSR/Hydration E2E **12/12** · SSR Locale Smoke **10/10** ·
  Production Build PASS · AP07 Search-/Internal-Link-/Navigation-Regressionsguards PASS
- PT08.6 asset truth: **PASS** — 32/32 produktive PDF-/ZIP-Dateien inventarisiert und referenziert,
  tatsächliche DE-/EN-Sprache explizit; vorhandene Varianten deterministisch gewählt; Single-Language-
  Assets tragen x10 lokalisierten sichtbaren Hinweis plus `hrefLang`; Broken References **0** und
  stiller Asset-Sprachfallback **0**
- Resource UI metadata: **PASS x10** — `/downloads` bezieht Titel/Beschreibung aus dem produktiven
  `downloads`-Namespace, zeigt Typ, Größe, locale-aware Datum und reale Dokumentsprache; Musterbefund-
  Webcontent x10 bleibt ehrlich von den sechs nur deutschen PDFs getrennt
- Asset owners: **owner-bound / false-ready 0** — neue Epigenetics-/Befund-Fachvarianten bleiben
  AP15/AP16/AP19, Consumer-OG AP21/AP09 und finale locale-aware OG-Auswahl AP09; keine PDF-/Bilddatei
  erzeugt, blind übersetzt oder verändert; keine AP19-/AP09-Plattform vorgezogen
- Quality PT08.6: Typecheck PASS · taskbezogener Lint/Prettier PASS · Asset-Guard **32/32 / 0 broken** ·
  G4 PASS · gezielte Node-Tests **76/76** plus Resource-Mapping **5/5** · Search-/Findability-/Navigation-
  Guards PASS · Production Build PASS · repräsentative SSR Resource-Smokes **25/25** und Asset-HTTP
  **32/32**
- AP08 Closure: **PASS (50/50)** — `I18N-01`–`I18N-40` **40/40**, Risiken `R08-01`–`R08-12`
  mitigiert bzw. ownergebunden; G4 inklusive Hard-Failure-Self-Test PASS; Typecheck PASS; AP08-Prettier
  PASS; Unit/Component/Integration **257/257**; Production-E2E **143/143**; direkte PT08-Render-Smokes
  **50/50**; Production Build/SSR PASS; False-ready Claims **0**
- Closure-Baseline: repositoryweit **124** ESLint-Befunde und **35** Prettier-Dateien gegenüber der
  dokumentierten QD-1/QD-2-Baseline **129/58**; AP08-Dateisatz ohne neue Befunde, zwei direkt gegen
  `HEAD` reproduzierte Consumer-Lint-Baselines bleiben ownergebunden
- AP07 regression: Search-Index, SearchModal, Shell-i18n, Navigation und interne Findability Guards PASS
- Decision Locks: **18/18 LOCKED**
- AP09 handoff after AP08: **STARTED; PT09.1 PASS, AP09 remains IN_PROGRESS**

### AP07 (abgeschlossen, unverändert erhalten)

- Work package: **AP07 — Suche und interne Findability**
- Status: **COMPLETE** <!-- NOT_STARTED | IN_PROGRESS | BLOCKED | COMPLETE -->
- Predecessor: **AP06 COMPLETE / Closure PASS (40/40)**
- Last completed PT: **PT07.3 — interne Findability / Crosslinks (PASS, 2026-08-26)**
- PT07.1: **PASS** · PT07.2: **PASS** · PT07.3: **PASS** · AP07 Closure: **PASS (43/43, 2026-08-26)**
- Next work package: **AP08 — Internationalisierung / 10 Sprachen**
- Search index: **ready — expanded and route-validated** — 35 aktive Ziele, 9/9 Services, 6/6 veröffentlichte
  Artikel (slug-basiert), Epigenetik 1+3+6, Downloads, Events und strategische Seiten
- Search metadata x10: **verified** — Title, Description und Result-Type-Label für 35/35 aktive
  Einträge in `de`, `en`, `pl`, `fr`, `it`, `es`, `pt`, `da`, `nl`, `cs`
- Search route validation: **350/350 HTTP 200** (35 aktive Ziele × 10 Locales);
  `/diagnostics/sports` = **ABSENT / HTTP 404**; 0 aktive `/services*`, Future-, Backlog- oder Chat-Ziele
- Deferred Search Integrations: **4 OPEN, ownergebunden** (`DSI-01` Epigenetik-Body → AP15,
  `DSI-02` Befund-Body → AP16, `DSI-03` Artikel-Body → AP17, `DSI-04` Consumer-x10-Routing → AP21);
  **0 false READY**, keine AP04-Deferred-Gates geschlossen
- Search matching: case-insensitive · Whitespace normalisiert · Diakritika normalisiert ·
  Titel/Beschreibung · deterministische Priorität/Pfad-Reihenfolge
- SearchModal: **ready / accessible** — AP05-Dialog wiederverwendet; benannte Dialogsemantik, gelabeltes
  Search-Input, deterministischer Initialfokus, Fokusfalle/-rückgabe, Escape/Backdrop/Close,
  Scroll-Lock, acht lokalisierte Ergebnisgruppen, Initial-/Loading-/Empty-/Error-State und polite
  Ergebnisansage; Desktop und 390-px-Mobile keyboard-operable, Reduced Motion verifiziert
- Keyboard/Focus: **verified** · Result Groups / Empty State: **ready** · Mobile: **verified**
- SearchModal UI copy x10: **verified** — Dialogtitel, Input, Close, Zustände, pluralisierte Ansage,
  Gruppen und Escape-Hinweis in `de`, `en`, `pl`, `fr`, `it`, `es`, `pt`, `da`, `nl`, `cs`
- Internal Findability: **ready / verified** — 43/43 strategische aktuelle Routen klassifiziert,
  40 `FINDABLE`, 3 Consumer `INTENTIONAL_LIMITED_FINDABILITY`, **0 `UNINTENDED_DIRECT_URL_ONLY`**
- Internal links: Diagnostics-Hub 9/9 · Artikel 6/6 mit reziproker Service-Zuordnung · Epigenetik-Hub
  → 3 Vertiefungen + 6 Befunde · Befunde/Vertiefungen → Hub · Downloads → vier reale Kontexte ·
  Events → Contact · 0 produktive `/services*` · reale Hashes `#vergleich`, `#musterbefunde`,
  `#roi-rechner`; Dental-Rich-Content x10 auf kanonisches `/<locale>/vitamin-d3-implantologie`
  korrigiert und nicht verfügbaren Backlog-Case-Study-Link entfernt
- Deferred Internal Link Integrations: **3 OPEN, ownergebunden** (`DLI-01` Consumer-B2B-Einstieg →
  AP21, `DLI-02` finale Epigenetik-Inquiry → AP15, `DLI-03` finaler Lead-Magnet-Gate → AP19);
  alle mit Owner, Required-before, Current Safe State und **0 false READY**
- Guard: `check:search-index` und `check:internal-findability` in pre-commit und CI; Matrix-, Ziel-,
  Relationship-, Hash-, x10- und Negativkontrollen grün
- Quality: Typecheck PASS · Unit/Component **184/184** unter Node 22 / `NODE_ENV=test` · PT07.3 +
  SearchModal E2E **9/9** · Production Build PASS · Search-SSR **350/350** aktive Ziele HTTP 200,
  `/de/diagnostics/sports` HTTP 404 · Internal-Link-Crawl **PASS** (43 Quellen, 2.538 Links,
  115 eindeutige Ziele, 112 Hash-Links, 0 Fehler) · voller Lint 126 Findings (Baseline vor PT07.2:
  127, 0 neue) · voller Prettier-Check 38 Dateien (identische Baseline)
- Decision Locks: **18/18 LOCKED**
- AP08 handoff at AP07 Closure: **NOT STARTED**

### AP06 (abgeschlossen, unverändert erhalten)

- Work package: AP06 — App Shell, Header, Footer und globale Navigation
- Status: COMPLETE
- **AP06 closure: PASS (40/40, `C06-01`-`C06-40`; Navigations-Invarianten `NAV-01`-`NAV-28`)**
- Last completed PT: **PT06.5 — Navigationstests (PASS, 2026-08-25)**
- PT06.1: PASS · PT06.2: PASS · PT06.3: PASS · PT06.4: PASS · **PT06.5: PASS**
- **Next work package: AP07 — Suche und interne Findability — NICHT gestartet**
- Header: **ready** · Diagnostics mega menu: **ready** · Footer: **ready** ·
  Global helpers: **ready**
- **Productive ChatWidget/HiHuman: absent** — 0 Treffer im ausgelieferten Client-Bundle,
  0 Treffer im SSR-HTML, 0 Netzwerk-Requests. `/api/chat` (AP22 PT22.7) und die
  HiHuman-CSP-Domains (AP26 PT26.2) bewusst **unveraendert** — beides in der Closure
  laufzeitgeprueft, nicht vorgezogen
- Navigation tests: **green** — 32 E2E-Navigationstests, 87/87 Playwright gesamt
- Shell x10: **verified** — 100/100 SSR-Antworten (10 Sprachen x 10 Shell-Routen) HTTP 200,
  50 Beschriftungen in 10 Sprachen maschinell gegated
- Route targets: **validated** — 26 Ziele gegen 33 definierte Routen, 9/9 Service-Routen
  HTTP 200, `/diagnostics/sports` und `/diagnostics/epigenetics` 404, 0 `/services*`-Ziele
- Epigenetics: **eigenstaendig** — eigener Hauptnavigationspunkt (Desktop + Mobil),
  eigene Footer-Spalte, nie unter `/diagnostics/`
- General CTA: **normalized** (`GENERAL_SALES`, `nav.cta_quote`, x10 uebersetzt)
- Guarantee band: **absent** · Light theme: **locked** (0 `dark:` in der Shell)
- **Closure-Befund 1 (offen, nicht behoben):** `e2e/navigation.spec.ts` -> "das Mega-Menue
  oeffnet mit der Tastatur" ist **flaky**. Im vollen Parallellauf einmal rot, im Retry
  gruen; isoliert mit `--repeat-each=3 --retries=0` **96/96 gruen**. Ursache ist ein
  Hydrations-Rennen des Tests, kein Produktdefekt: `entry-client.tsx` hydriert erst nach
  `i18nReady`, und unter Worker-Last kann der Tastendruck vor dem Anhaengen der
  React-Handler landen. Nicht in der Closure korrigiert (`AP06.md` §44 erlaubt keine
  Testarbeit) — Korrektur ist ein Einzeiler (Hydrations-Wartepunkt) und liegt beim
  naechsten Owner der Datei
- **Closure-Befund 2 (offen, Owner AP09/AP21):** der Kommentar ueber den Consumer-Routen
  in `src/App.tsx` behauptet "Nicht in Navigation/Sitemap, noindex, server-seitig
  passwortgeschuetzt". Laufzeitgemessen gilt: **3 Consumer-URLs stehen in der Sitemap,
  es gibt kein `noindex`, und `/en/consumer/vitamin-d3-spray` antwortet ohne Passwort mit 200.** Nur "nicht in der Navigation" stimmt. Reiner Kommentar, keine Laufzeitwirkung —
  in der Closure bewusst nicht editiert
- **Korrektur zum PT06.5-Report:** dort stand "echter 301 fuer `/services`". Praezise gilt:
  **`/services` (ohne Locale-Praefix) ist ein echter 301**; **`/de/services` antwortet
  dagegen mit 200** und leitet erst clientseitig ueber `<Navigate>` um (`App.tsx` §585).
  Fuer AP06 ist das folgenlos — 0 produktive Navigationsziele zeigen dorthin (`IAD-18`) —,
  die Server-301-Weiche gehoert **AP10**
- Lint/Format: rot, aber **vollstaendig vorbestehend** und bereits als `QD-1`/`QD-2`
  (BASELINE_DEBT, Owner AP27 PT27.6.7) in `QUALITY-GATES.md` registriert. 128 Lint-Findings
  (Baseline 129), 38 Prettier-Dateien — **0 davon in `src/`, 0 in einer von AP05/AP06
  angefassten Datei**. Die CI-Steps `Lint` und `Format check` sind vorbestehend, nicht von
  AP05/AP06 hinzugefuegt
- AP07: **NOT STARTED**
- **AP07-PLANNING-FIX (2026-08-26, Teilergebnis — reiner Dokumentfix, keine Implementierung):**
  `building-docs/AP07-FINDABILITY-MATRIX.md` **neu angelegt** und in `CONTEXT-INDEX.md` als
  **das eine** kanonische operative AP07-Artefakt registriert (Section A Search Coverage,
  Section B Internal Findability, Section C gemeinsames Deferred-Register `DSI-xx`/`DLI-xx`,
  Section D Closure Evidence). Sections A/B/C/D sind **schemadefiniert und bewusst leer** —
  befuellt werden sie erst von `PT07.1`/`PT07.3`/`AP07-CLOSURE`. Enthalten sind bereits
  verbindlich: die praezisierte x10-Linklabel-Regel, die AP08/AP21-Forward-Dependency-Ausnahme
  gegen einen AP07→AP08-Deadlock, die sieben PASS-Bedingungen fuer ein Consumer-`DLI`, die
  `C07-38`/`C07-39`-Haertung und die Owner-Grenzen AP08/AP10/AP15/AP21.
- **AP07-PACKAGE-CREATION (2026-08-26 — reiner Dokumentfix, keine Implementierung):** der im
  Planning-Fix als BLOCKED gemeldete Rest ist **aufgeloest**.
  `building-docs/work-packages/AP07.md` und `building-docs/work-packages/ap07-prompts.md` sind
  **neu angelegt**. AP07.md fuehrt 21 Abschnitte in der Tiefe von AP05/AP06: Master-Scope-Vertrag,
  Start-Gate, Ownership-Tabelle, gemessene Repository-Ausgangslage, Matrix- und Such-Vertrag,
  vollstaendige Spezifikationen `PT07.1`/`PT07.2`/`PT07.3`, die x10-/Forward-Dependency-Regel,
  **30 Findability-Invarianten `FIND-01`–`FIND-30`**, Hotspots, Qualitaetsstrategie, DoD,
  **43 Closure-Gates `C07-01`–`C07-43`**, 10 Risiken `R07-01`–`R07-10` und die Handoffs an
  AP08/AP10/AP15/AP16/AP19/AP22. `ap07-prompts.md` enthaelt **vier** eigenstaendige Prompt-Bloecke
  (`PT07.1`, `PT07.2`, `PT07.3`, `AP07-CLOSURE`), jeder mit Context Bootstrap, Start-Gate, Scope,
  Implementierung, Owner-Grenzen, Tests, PASS-Kriterien, State-Handoff und exaktem Reportformat.
  `CONTEXT-INDEX.md` **nicht geaendert**: `AP07.md` ist ueber `ALWAYS_READ` gedeckt,
  `AP07-FINDABILITY-MATRIX.md` seit dem Planning-Fix in der AP07-Zeile registriert, und
  Prompt-Ketten sind dort fuer **kein** Arbeitspaket gelistet.
- **Gemessene AP07-Ausgangslage (Evidenz in `AP07.md` §4, erhoben 2026-08-26):** der Suchindex
  `src/hooks/useSearch.ts` fuehrt 6 statische Seiten und **4** Services — davon ist einer,
  `id: 'sports'` → `/diagnostics/sports`, ein **toter Treffer** (HTTP 404); **5 von 9** Services
  fehlen; Service-Titel sind hartkodierte Literale und damit nicht x10; Epigenetik-Vertiefungen,
  Musterbefunde, Downloads, Events und weitere statische Seiten fehlen vollstaendig.
  `SearchModal.tsx` hat **keine** Dialogrolle, **keine** Fokusfalle, **keine** Fokusrueckgabe und
  **keinen** Escape-Handler — obwohl die Fusszeile hartkodiert „Esc to close" verspricht.
  Der AP05-`Dialog` deckt all das bereits ab; `PT07.2` ist Wiederverwendung, kein Neubau.
- **Gemessene Epigenetik-Inhaltsschuld:** `public/locales/*/epigenetics.json` existiert in allen
  zehn Sprachen, aber **172 von 172 Strings (100 %)** sind in den acht Nicht-DE/EN-Locales
  woertlich englisch; die Musterbefunde liegen als `*.de.json`/`*.en.json` vor, acht Sprachen
  fehlen. Das ist die reale **AP15/AP08**-Schuld und gehoert als `SEARCH_DEFERRED_CONTENT` ins
  Register — die **Routen** sind davon unberuehrt.
- **Sachliche Korrektur einer Planungsannahme:** `/epigenetics/grundlagen`, `/epigenetics/studienlage`
  und `/epigenetics/unterlagen` sind **nicht** „nicht existent". Sie sind in `src/App.tsx:496/504/512`
  definiert, antworten mit **HTTP 200** und sind seit `PT06.3` aus dem Footer verlinkt
  (`Footer.tsx:68–70`). Der reale AP15-Anteil ist ein **Inhalts-**, kein Routenthema
  (Epigenetik-Content nur DE+EN vollstaendig) und gehoert als `SEARCH_DEFERRED_CONTENT` ins
  Register — nicht als `SEARCH_DEFERRED_ROUTE_OWNER`. Details:
  `AP07-FINDABILITY-MATRIX.md` §6.1.

### AP05 (abgeschlossen, unveraendert erhalten)

- Work package: AP05 — Sales-Machine Design-System und Light-Theme-Grundlage
- Status: COMPLETE
- **AP05 closure: PASS (32/32, `C05-01`–`C05-32`)**
- Last completed PT: **PT05.5 — Motion, Visual Regression und Error States (PASS, 2026-08-25)**
- **Next work package: AP06 — App Shell, Header, Footer und globale Navigation — NICHT gestartet**
- PT05.1: PASS · PT05.2: PASS · PT05.3: PASS · PT05.4: PASS · **PT05.5: PASS**
- Sales-Machine design system: **ready** · Light theme: **locked** ·
  Core UI patterns: **tested** · Visual regression baseline: **recorded**
- **KORREKTUR zu PT05.3/PT05.4 (in der Closure gemessen):** die dort berichtete Aussage
  „Fokusring bei 14/14 per Tastatur angesteuerten Elementen sichtbar" beruhte auf einem zu
  weiten Pruefpraedikat — es zaehlte auch `outline: 2px solid transparent` (Tailwinds
  `outline-none`-Reset) und den UA-Standardring als Treffer. Mit korrektem Praedikat
  (Outline mit Breite > 0 UND nicht transparenter Farbe, oder ein nicht vollstaendig
  transparenter Box-Shadow) gilt: **AP05-eigene Komponenten 27/27 mit sichtbarem Fokus,
  0 ohne** (gemessen in der Galerie). Auf `/de/contact` haben dagegen **7 von 16**
  Tab-Zielen keinen sichtbaren Fokusring — ausschliesslich Header-Navigationslinks und der
  Suchknopf aus `src/components/layout/Header.tsx` sowie Seiten-CTAs. Diese Flaechen sind
  **vorbestehend** (AP05 hat `Header.tsx` nicht angefasst — 0 Aenderungen; die einzige
  AP05-Aenderung an `ContactPage.tsx` ist ein tokengleicher Typo-Rollen-Tausch) und gehoeren
  **AP06** (App Shell/Navigation) bzw. **AP24** (A11y-Abnahme). Als Later-Owner-Item
  registriert, nicht in der Closure nachgeholt.
- Motion/reduced motion: **standardized** (`DESIGN-SYSTEM-CONTRACT.md` §8/§9.1–9.2)
- Visual regression: **recorded** — `e2e/design-system.spec.ts`, 28 Baselines
  (22 Oberflaechen + 6 Seiten), 35/35 Tests gruen, zweimal in Folge deterministisch
- Error-state pattern: **recorded** (§9.5) — Renderfehler != 404, kein Stacktrace
- Design-system changelog: **recorded** (`building-docs/DESIGN-SYSTEM-CHANGELOG.md`),
  Gate `npm run check:ds-changelog` pre-commit **und** in CI
- Sales-Machine layout patterns: **standardized**
  (`src/components/layout/Section.tsx`; Sektionskatalog `DESIGN-SYSTEM-CONTRACT.md` §6)
- Core UI components: **standardized** (`src/components/ui/**`;
  `DESIGN-SYSTEM-CONTRACT.md` §5)
- Component tests: **recorded** — 11 Testdateien, **80 Tests, alle gruen**
  (vorher 7 Dateien / 18 Tests)
- **KORREKTUR zu PT05.1/PT05.2:** Die dort berichteten „5 jsdom-`ERR_REQUIRE_ESM`-Fehler,
  vorbestehende Baseline-Luecke, Owner AP27" waren **keine** Repo-Luecke, sondern zwei
  Artefakte der lokalen Shell: das Default-`node` ist hier **v18** (kein `require(ESM)`,
  daher `ERR_REQUIRE_ESM` in jsdom), und **`NODE_ENV=production`** ist gesetzt, wodurch
  React seinen Production-Build laedt, in dem `React.act` fehlt. Unter Node 22 mit
  `NODE_ENV=test` — also unter den CI-Bedingungen — lief die Suite **schon vor PT05.3
  vollstaendig gruen (7/7 Dateien, 18/18 Tests)**. Es gibt hier keinen Test-Blocker und
  keine offene AP27-Testschuld aus AP05.
- Typography: **standardized** (`src/index.css` `@layer components`, Praefix `.t-*`;
  `DESIGN-SYSTEM-CONTRACT.md` §4)
- Font pipeline: **self-hosted** — `@fontsource-variable/inter`, ein Import in
  `entry-client.tsx`, Fallback-Metriken + SSR-Preload; **0 externe Font-CDN-Abhaengigkeit**
  zur Laufzeit und zur Bauzeit
- Visual baseline/tokens: **recorded** (`building-docs/DESIGN-SYSTEM-CONTRACT.md`, `tailwind.config.js`)
- Light theme: **locked** — 0 `dark:`-Klassen, kein `darkMode`, kein `prefers-color-scheme`,
  kein Theme-Switcher, keine parallele Dark-Token-Familie (empirisch gemessen)
- Token guard: **active** — pre-commit (`lefthook.yml`) **und** CI
  (`.github/workflows/ci.yml`, Step „Color/token guard")
- Design-system contract: **recorded** (`building-docs/DESIGN-SYSTEM-CONTRACT.md`, neu angelegt;
  in `CONTEXT-INDEX.md` als AP05-Required-Context registriert). `docs/design-system.md` ist als
  **nicht kanonisch** gekennzeichnet — keine zweite Token-Wahrheit.
- AP06: IN_PROGRESS (PT06.1 PASS) — siehe oben
- **AP05 bleibt bis AP05-CLOSURE `IN_PROGRESS`.**

### AP04 (abgeschlossen, unverändert erhalten)

- Work package: AP04 — Content-Strategie, Content-Modell und Launch-Content-Readiness
- Status: COMPLETE
- **AP04 closure: PASS (32/32, `C04-01`–`C04-32`)**
- Last completed PT: **PT04.4 — Asset-Readiness (PASS, 2026-08-25)**
- **Next work package: AP05 — Sales-Machine Design-System und Light-Theme-Grundlage — NICHT gestartet**
- **AP04 Closure PASS bedeutet ausdrücklich NICHT, dass die Website x10-launchfertig ist.**
  Es bedeutet: die AP04-eigene Content- und Asset-Readiness ist abgeschlossen, und alle verbleibenden
  Content-, Runtime-, Approval- und Asset-Gates sind explizit, ownergebunden und gehen nicht verloren
  (`AP04.md` §16.3).
- **AP04-RECOVERY (2026-08-25): PASS** — Deadlock aufgelöst, Deferred-Gate-Modell eingeführt
- PT04.1: PASS · PT04.2: PASS · **PT04.3: PASS** · **PT04.4: PASS**
- Asset readiness: recorded (`CONTENT-MATRIX.md` §26) — 0 broken references, CD-7 aufgelöst,
  43 Sprachlabels ergänzt, 0 unsichere Löschungen
- Deferred gates: **10 registriert** (`DG-01`–`DG-09`, `CONTENT-MATRIX.md` §24/§26.8) —
  0 AP04-Closure-Blocker, 9 Launch-Blocker weitergetragen, `DG-06b` fachlich zu klären,
  0 als READY markiert
- Content audit: recorded (`building-docs/CONTENT-MATRIX.md` §4–§14)
- Content types: standardized (`building-docs/CONTENT-MATRIX.md` §19–§21, `CT-01`–`CT-10`,
  CTA-Taxonomie `CTA-01`–`CTA-10`)
- Launch content: **AP04-eigener Anteil vollständig** (`CONTENT-MATRIX.md` §25) — Key-Parität 0 Lücken,
  CTA-Standard 10/10, Chat-/Garantie-Copy 0 Treffer, Success-Semantik 10/10, `CV < 2 %` 184 × einheitlich,
  0 Placeholder/Mocks. Epigenetik-Webcontent, Musterbefund-Inhalte, Consumer, Systemmail und Artikel sind
  als **Deferred Gates mit späteren Owner-APs** registriert (§24) — offen, nicht erledigt, 0 False-Ready
- CTA/system-copy readiness: CTA recorded und hergestellt · System-Copy **deferred an AP22/AP08 PT08.5** (`DG-04`)
- Content matrix: updated (33 Content-Einheiten `C-01`–`C-33` mit Typ-, CTA-, Public/Gated-,
  Sensitive- und Standardisierungsstatus)
- AP05: IN_PROGRESS (PT05.1 PASS) — siehe oben
- AP03: COMPLETE · AP03 closure: PASS (24/24, `C03-01`–`C03-24`) — unverändert erhalten
- Last completed PT of AP03: PT03.4 — Navigation und interne Findability (PASS); PT03.1–PT03.4 alle PASS
- IA inventory: recorded (`building-docs/IA-INVENTORY.md` §4–§7)
- Page type taxonomy: recorded (`building-docs/IA-INVENTORY.md` §8)
- Core journeys: recorded (`building-docs/IA-INVENTORY.md` §9)
- Navigation/findability contract: recorded (`building-docs/IA-INVENTORY.md` §10)
- AP02: COMPLETE · AP02 closure: PASS (23/23, `C02-01`–`C02-23`) — unverändert erhalten
- SSR/rendering contract: recorded (`building-docs/RUNTIME-CONTRACT.md`)
- Routing/route-registry contract: recorded (`building-docs/ROUTING-CONTRACT.md`)
- Content/asset contract: recorded (`building-docs/CONTENT-ASSET-CONTRACT.md`)
- Lead/backend contract: recorded — verteilt auf `LEAD-DATA-CONTRACT.md` (Hub, §2.1 Vertragslandkarte),
  `BACKEND-API-CONTRACT.md`, `LEAD-DELIVERY-CONTRACT.md`, `CRM-INTEGRATION.md`
- Production/deployment contract: recorded (`building-docs/DEPLOYMENT-CONTRACT.md`)
- AP01: COMPLETE · AP01 closure: PASS (43/43, `C01-01`–`C01-43`) — unverändert erhalten
- AP00: COMPLETE · AP00 closure: PASS (unverändert erhalten)
- Baseline: `feat/home-leadmagnet@961f65d` — Ancestor des aktuellen HEAD, empirisch bestätigt
- Baseline evidence: recorded · `main` Import Ledger: recorded · redesign patterns: recorded ·
  legacy classification: recorded · final clean build evidence: recorded · **closure evidence: recorded**
  (`building-docs/AP01-RECONCILIATION-RESULT.md` §1–§9)
- Current branch: `console/10-15-2026-08-28T08-18-27`
- Current HEAD: `8a142173a5e2f89de09af2e76a1ce28ea243782e` — empirischer AP10-Closure-HEAD; beim Closure-Start
  waren die AP10-Primärtask-Änderungen sowie die fremden Spezifikationen
  `building-docs/work-packages/AP11.md` und `building-docs/work-packages/AP12.md` bereits gestagt.
  Closure hat das Staging und beide fremden Spezifikationen nicht verändert; ausschließlich
  `ROUTING-CONTRACT.md` und diese State-Datei tragen das separate Closure-Dokumentdelta
- Started: 2026-08-24 (AP02); AP01 gestartet und abgeschlossen 2026-08-24
- Last updated: 2026-09-01 (PT15.5 PASS; AP15 IN_PROGRESS; next PT15.6; AP16 NOT STARTED)

<!-- AP00-HEAD-Historie: f8692c0 = PT00.1, bf125d2 = PT00.2, cad9b6c = PT00.3, 0c58d44 = PT00.4,
     a0fac9c = Closure. Danach Pre-AP01-Hygiene: 9ee8199, d98a6b7, 5f6fc3b, Merge 4f70801.
     Der vor PT01.1 hier vermerkte HEAD 0c58d44 war veraltet; PT01.1 hat ihn empirisch
     nachgezogen und den AP01-Bootstrap-Kontext neu geladen (AGENT-CONTRACT §7).
     Baseline-Entscheidung unverändert: feat/home-leadmagnet@961f65d. -->

## Completed Work

<!-- Eine Zeile pro abgeschlossenem Primärtask: `PTxx.y — Ergebnis in einem Satz`. Keine Reports. -->

- PT15.5 — alle 29 Epigenetics-Assets mit tatsächlicher DE/EN-Sprache, Größe, Kategorie,
  Launch-Sichtbarkeit und ehrlicher `FREE_PUBLIC`-Klasse inventarisiert, 29/29 Downloadziele sowie
  3/3 ZIP-Inhalte geprüft, PDF-Claim-Sweep auf 26/26 vervollständigt und den AP19-Gate-Handoff ohne
  Gate-/Resource-/CRM-Plattform dokumentiert; nächster Task PT15.6.

- PT15.4 — vorhandene freigegebene GenDG-/Beispieldaten-/Nicht-Diagnose-/CE-Grenzen x10 und in
  60/60 Musterbefunden reproduzierbar abgesichert, Quellen-/Schema-/Social-/Download-Kontexte geprüft
  und Claim-, Misclassification-, Partner-, Preis- sowie Turnaround-Findings auf 0 bestätigt; die
  vollständige Asset-Sprachinventur bleibt seriell PT15.5.

- PT15.3 — sechs reale, x10 differenzierte Panels mit 60/60 HTTP-200-Musterbefund-Einstiegen
  verbunden, `panel`-/`focus`-Kontext allowlist-validiert und reload-/share-fähig über Hub, Reports
  und bestehende Inquiry erhalten sowie Lazy-Payload-, A11y-/Responsive- und Findability-Gates
  verifiziert; AP16-Tiefenarbeit blieb unangetastet, nächster Task PT15.4.

- PT15.2 — die selektiv reimplementierten Grundlagen-, Studienlage- und Unterlagen-Seiten an ihre
  drei AP10-Registry-IDs gebunden, die falsche breite EN-Fallback-Annahme entfernt, reale DE/EN-
  Assetsprachen sichtbar ausgewiesen und 30/30 x10 HTTP-/SEO-/Search-/Sitemap-Fälle plus echte
  Unknown-Slug-404 und repräsentative A11y-/Viewport-Smokes verifiziert; nächster Task PT15.3.

- PT15.1 — Epigenetik als eigenständigen x10 Header-/Footer-/Homepage-Pillar und registry-validen
  Hub konsolidiert, Hub-Journey/Crosslinks/Search verifiziert und page-level List-/Tabellen-A11y
  gehärtet; AP15 bleibt IN_PROGRESS.

- AP14-CLOSURE — unabhängiger finaler Gate mit C14 50/50, IGLOO 40/40, x10 HTTP/SSR/SEO/Schema,
  produktiven `<5 %`-Treffern 0, Fresh/Denied Google-Requests 0, IglooPro-/Contact-Axe 0/0,
  Production Client/SSR Build und serieller No-Retry-Browsermatrix 89/89 bestanden; AP14 ist
  COMPLETE, AP15 bleibt NOT STARTED.

- PT14.6 — `GENERAL_SALES` x10 gegen die reale Kontaktstrecke verifiziert, den irreführenden
  Produktunterlagen-CTA durch den realen Homepage-ROI-Rechner ersetzt und Route/SEO/Search/Sitemap/
  Schema/Claim/Consent/A11y/Visual/Build/SSR breit integriert; PT14.1–PT14.6 sind PASS, AP14 bleibt
  bis zur unabhängigen Closure `IN_PROGRESS`.

- PT14.1 — kanonische `igloo-pro`-Produktroute, x10-/Search-/Sitemap-Wahrheit, sichere professionelle
  POC-Positionierung, reale Anfrage-/Download-/ROI-Ziele, Product-Ownership-/Brand-Klassen sowie die
  initiale Claim-/PDF-Baseline im `IGLOOPRO-CONTRACT.md` festgehalten; stärkere technische,
  regulatorische, Ownership- und Performance-Aussagen bleiben bis Owner-/Folgetask-Evidenz offen,
  produktive `<5 %`-Treffer sind 0 und PT14.2 ist der einzige freigegebene nächste Task.

- AP13-CLOSURE — unabhängiger Full-Package-Gate mit 9/9 Families, 90/90 Locale-Routen, C13 50/50,
  SERV 40/40, Claim-/Parameter-Findings 0, Production Client/SSR Build und finaler No-Retry-
  Browsermatrix 249/249 bestanden; AP14 bleibt NOT STARTED.

- PT13.10 — Kompatibilität & Integration x10 in das gemeinsame strukturierte Service-Template
  überführt; Anforderungen, versions-/dokumentationsgebundene Kompatibilitätsprüfung,
  Datenübergabe und Verantwortlichkeiten sowie GENERAL_SALES integriert und anschließend 9/9
  Families × 10 Locales mit 90/90 kanonischen Responses verifiziert, ohne API-, Schnittstellen-,
  Security-, SLA-, Performance-, Zertifizierungs- oder Garantiebehauptungen.

- PT13.9 — Hormon-Tests x10 in das gemeinsame strukturierte Service-Template überführt;
  professionelle Einsatzkontexte, TSH/AMH, verantwortlicher Auswahl-/Messworkflow und FAQ sowie
  GENERAL_SALES integriert, ohne Diagnose-, Therapie-, Medikations-, Dosierungs-, Outcome-,
  Fertilitäts-, Genauigkeits-, Geschwindigkeits- oder Laborvergleichsversprechen.

- PT13.8 — Stoffwechsel & Herz x10 in das gemeinsame strukturierte Service-Template überführt;
  professionelle Einsatzkontexte, drei belegte Messwerte, verantwortlicher Monitoring-Workflow und
  FAQ sowie GENERAL_SALES integriert, ohne Diagnose-, Prognose-, Therapie-, Outcome-, Referenzwert-,
  Akut-Ausschluss-, Genauigkeits-, Geschwindigkeits- oder Laborvergleichsversprechen.

- PT13.7 — Infektion & Entzündung x10 in das gemeinsame strukturierte Service-Template überführt;
  vier belegte Marker, professionelle Versorgungskontexte, kontextgebundener Messworkflow und FAQ,
  ein realer Artikel sowie GENERAL_SALES integriert, ohne Diagnose-, Therapie-, Dringlichkeits-,
  Schwellenwert-, Antibiotika-, Geschwindigkeits-, Laborvergleichs- oder Integrationsversprechen.

- PT13.6 — Präventions-Checks x10 in das gemeinsame strukturierte Service-Template überführt;
  professionelle Einsatzkontexte, sechs belegte Messwerte, verantwortlicher Check-Workflow und FAQ,
  zwei reale Artikel sowie GENERAL_SALES integriert, ohne Diagnose-, Ausschluss-, Früherkennungs-,
  Krankheitsvermeidungs-, Paket-, Effizienz-, Umsatz- oder Genauigkeitsversprechen.

- PT13.5 — POC-Systemlösungen x10 in das gemeinsame strukturierte Service-Template überführt;
  Hardware-/Test-/Dokumentations-/Softwareumgebungs-Grenzen, sicherer Einführungsworkflow und FAQ,
  reale Artikel, Registry-IglooPro-Crosslink sowie GENERAL_SALES integriert, ohne automatische/
  nahtlose Integration, SLA, feste Setup-Zeit, Demo-/Booking-Runtime oder AP14/AP22-Vorgriff.

- PT13.4 — Longevity x10 in das gemeinsame strukturierte Service-Template überführt; präventive
  Verlaufslogik, fünf belegte Messwerte, sicherer Monitoring-Workflow und FAQ, realer Artikel,
  Registry-Epigenetik-Crosslink sowie GENERAL_SALES integriert, ohne Lebensverlängerungs-, Outcome-,
  Risiko-, Interventionswirkungs- oder AP15-Fachjourney-Claims.

- PT13.3 — Beauty x10 in das gemeinsame strukturierte Service-Template überführt; professionelle
  medizinisch-ästhetische Einordnung, vier bereits belegte Messwerte, sicherer Workflow und FAQ,
  Registry-IglooPro-Crosslink sowie GENERAL_SALES integriert, während Proof, Related Content und
  kosmetische Ergebnis-/Anti-Aging-/Abrechnungsclaims bewusst nicht übernommen wurden.

- PT13.2 — Dental x10 aus dem claim-riskanten langen HTML-Renderpfad in das gemeinsame strukturierte
  Service-Template überführt; vier belegte Parameter, drei Workflow-Schritte, sichere visible-only
  FAQ, reale Artikel sowie Registry-Crosslinks zu Implantologie/IglooPro und GENERAL_SALES integriert,
  ohne Proof-/Outcome-/Umsatzclaims, AP14-Vorgriff oder andere Family-Normalisierung.

- PT13.1 — die monolithische ServicePage in eine Registry-/Service-source-projizierte gemeinsame
  Template-Architektur mit optionalen fachlichen Slots, x10-View-Model, AP09 SEO/Structured Data,
  `GENERAL_SALES`, echtem 404-Safe-State sowie gezielter Unit-/Production-Browser-Evidenz zerlegt;
  neun Fachseiteninhalte und AP14-Arbeit wurden nicht vorgezogen.

- AP12-CLOSURE — den aktuellen Diagnostics-Hub unabhängig mit 40/40 HUB-Invarianten, 50/50
  Closure-Gates, 12/12 Risiken, 338 Unit-/Component-/Serverfällen, 141 seriellen Production-
  Browserfällen, 90/90 direkten Locale-Service-Zielen sowie x10-, SEO-, A11y-, Performance- und
  Visual-Evidenz geschlossen; Veröffentlichung bleibt dem separaten AP12-PUBLISH-PREVIEW-Step
  vorbehalten und AP13 bleibt NOT STARTED.

- PT12.5 — den Diagnostics Hub x10 über die bestehende SEO-/Registry-/Sitemap-/Search-Plattform
  final integriert, 9/9 Service-Deep-Links und drei reale veröffentlichte Related-Article-Einstiege
  verifiziert sowie Canonical/hreflang, Inlinks, A11y, Performance und fünf Viewports produktiv
  gegatet; globale Consent-Baselineschuld bleibt ehrlich AP23-ownergebunden.

- PT12.4 — sechs x10-Fokusbereiche aus Service-Quelle und Registry auf reale kanonische Ziele
  abgebildet und als semantisches responsives Use-Case-System umgesetzt; IglooPro und Epigenetik
  bleiben getrennte ownergebundene Pfade, Claims/Legacy-Ziele/AP13-Detailarbeit wurden nicht ergänzt.

- PT12.3 — alle neun Registry-projizierten Diagnostics Services in einen gemeinsamen semantischen,
  x10-locale-aware und responsiven Card-/Grid-Vertrag überführt; Link-/Fokus-/Icon-/Content-Balance,
  vier Viewports, Tastaturreihenfolge und 9/9 reale Ziele sind verifiziert, ohne PT12.4 oder AP13
  vorzuziehen.

- PT12.2 — den Diagnostics Hero als hellen x10-B2B-Einstieg mit Breadcrumb, einem konkreten H1,
  registry-validem GENERAL_SALES, getrenntem Service-Anker und source-gebundenem Trust-Kontext
  umgesetzt; das einzige reale 18.512-Byte-Visual ist dimensionsfest/LCP-sicher, alte kontextlose
  Kennzahlen sind aus dem Hub entfernt und Card-/Specialty-/SEO-/AP13-Arbeit blieb unangetastet.

- PT12.1 — reale neun Service-Familien aus `services.tsx` über die zentrale Registry in eine
  bewusste 3+6-Hub-Hierarchie projiziert, POC und ergänzende Diagnostik-/Laborwege fachlich vorsichtig
  x10 eingeordnet, lokale Route-Spiegel entfernt und Coverage/Priority/Specialty/Search/Homepage-/
  Owner-Evidenz im `DIAGNOSTICS-HUB-CONTRACT.md` gegatet; AP13 blieb NOT STARTED.

- AP11-CLOSURE — unabhängiger finaler Package Gate PASS: `C11-01`–`C11-50` 50/50,
  `HOME-01`–`HOME-40` 40/40 und Risiken `R11-01`–`R11-12` mitigiert bzw. ownergebunden; x10-Homepage,
  Conversion-/Claim-/Deep-Link-/FAQ-/SEO-Vertrag, Homepage-main A11y/Performance, sechs Viewports,
  319 Unit- und 144 No-Retry-Production-Browserfälle sowie Node-22-Production-Build grün; AP12 nicht
  gestartet.

- PT11.5 — die Homepage-Conversion-Hierarchie auf drei explizite x10-`GENERAL_SALES`-Einstiege
  vereinheitlicht, Journey-Kontext durch den bestehenden Contact-Payload allowlisted transportiert,
  realen ROI-/Article-Secondary-Entry integriert, unbelegte Antwort-/Lieferzeitversprechen entfernt
  und die finale AP19-Integration als `DG11-01 READY_FOR_OWNER` abgegrenzt.

- PT11.4 — Why POC als fachlich defensive x10-Nutzenargumentation mit getrenntem Praxis- und
  Patienten-/Anwendernutzen umgesetzt und den POC-Ablauf als zugängliche geordnete Sequenz von
  Anwendung/Messung über Ergebnisverfügbarkeit zur verantwortlichen fachlichen Einordnung aufgebaut;
  Umsatz-/Gewinn-/Garantie-/Outcome-Claims und Conversion-Vorgriff entfernt.

- PT11.3 — Diagnostik, IglooPro und Epigenetik als registry-getriebene gleichgewichtete x10-
  Geschäftssäulen integriert und Dental, Beauty sowie Longevity als drei source-/registry-validierte
  Diagnostics-Einstiege priorisiert; alte ungleichgewichtete Detailteaser aus dem Homepage-Output
  entfernt, Deep-Link-/Claim-Matrix aktualisiert und Broken-/Legacy-Ziele auf 0 gegatet.

- PT11.2 — die TrustBar auf vier source-gebundene x10-Produktsignale reduziert und eine bestehende
  namentliche Praxisreferenz mit realem Bild und claim-reduziertem Schulungs-/Support-Zitat statisch
  integriert; unbelegte Partner-/Prozentclaims, Rating-Sterne und Carousel-Ausgabe entfernt sowie
  Claim Register `HCL-002`–`HCL-006` und Content-Matrix aktualisiert.

- PT11.1 — den Homepage-Hero als statische SSR-first B2B-Positionierung x10 umgesetzt; der reale
  GENERAL_SALES-Kontaktpfad und Diagnostics-Secondary-Link sind locale-aware, das einzelne
  produktnahe LCP-WebP ist dimensioniert/preloaded, Slider-/Claim-Risiken sind entfernt und der
  initiale `HOMEPAGE-CONTRACT` ist mit Mobile-, CTA-, LCP- und Claim-Safe-State dokumentiert.

- AP10-CLOSURE — unabhängiger finaler Package Gate PASS: `C10-01`–`C10-50` 50/50,
  `ROUTE-01`–`ROUTE-40` 40/40, 12/12 Risiken mitigiert bzw. AP29-ownergebunden; zentrale operative
  Registry und App/SSR/Sitemap/Search/Redirect/SEO/Test-Parität, reale 200/301/404-Semantik,
  Soft-404/Loops/Chains 0, G1/G2/G9 und CI aktiv, DG09-01 resolved, AP11 nicht gestartet.

- PT10.4 — die Registry-generierte 43×10-HTTP-200-Matrix, alle 301-Migrationen und systematische
  statische/dynamische 404-Fälle gegen Production SSR gegatet; G2/G9 inklusive 404-SEO, Soft-404- und
  Header-Nichtregression in der Relaunch-CI aktiviert, AP07/AP09-Regressionssuite grün.

- PT10.2 — alle aktuell repository-bekannten Alt-URLs als Redirect, intentional 404, current canonical
  oder AP29-deferred klassifiziert; Article-ID-/Slug- und Service-Unterstrich-/Bindestrich-Wechsel als
  locale-treue Ein-Hop-301 umgesetzt, Altanker realistisch clientseitig erhalten und Home-Softredirects
  ausgeschlossen.

- PT10.1 — bekannte primäre Migrationen als echte locale-aware HTTP 301 mit Query-Erhalt und genau
  einem Hop umgesetzt; reale Service-Slugs source-validiert, unbekannte Legacy-Slugs direkte 404,
  Client-`Navigate`-Brücke entfernt und Consumer/S3/Implantology x10 ohne Zwangsredirect bestätigt.

- AP09-CLOSURE — unabhängiger breiter SEO-Paket-Gate PASS: `C09-01`–`C09-50` 50/50,
  `SEO-01`–`SEO-40` 40/40, 12/12 Risiken mitigiert bzw. ownergebunden, 390/390 Produktions-URLs und
  vier repräsentative 404s ohne Canonical-/hreflang-/Host-Anomalien; DG09-01 bleibt
  READY_FOR_OWNER / AP10 PT10.3 und Launch-Blocker.

- PT09.5 — robots.txt technisch konsolidiert, `/api` für Wildcard und 39 unverändert erhaltene
  spezifische Bots als Crawlfläche ausgeschlossen, Assets/Locales/Consumer crawlbar gehalten und den
  bestehenden Meta-/G3-Guard um Title/Description, OG-/Twitter-Alt, Host- und Robots-Checks erweitert;
  CI-aktive 390-URL-Runtime-Matrix ohne Preview-Leakage oder Consumer-Regression grün.

- PT09.4 — Structured Data in einer kanonischen Helper-/Renderer-Schicht konsolidiert:
  Organization/WebSite, reale Breadcrumbs, selektives Product, visible-only FAQ, Article/Event-
  Datenintegrität, Medical-/Claim-Safety, öffentliche locale-aware URLs und vollständige
  Seitentyp-Coverage-Matrix durch Unit, G3 und CI-aktive SSR-Matrix regressionsgesichert.

- PT09.3 — Consumer SEO für drei reale Produktfamilien x10 hergestellt: 30/30 indexierbare
  Self-Canonical-/hreflang-/Sitemap-Routen, produktspezifisches Social Meta mit realen Assets,
  sichtbarem Product-Schema ohne erfundene Commercial Claims, gegenseitige Inlinks und bewusstes
  `CONSUMER_HUB = NOT_REQUIRED`; G3 und CI-Runtime-Matrix erweitert, AP10/AP21 nicht vorgezogen.

- PT00.1 — Kanonische Decision-/Scope-Baseline hergestellt: `DECISIONS.md` (18/18 Locks `LOCKED`) und
  `SCOPE-CHANGELOG.md` (Change Control) erzeugt, Baseline und Branch-Rollen festgeschrieben.
- PT00.2 — Prioritäts- und Delivery-Modell erzeugt: `RELAUNCH-BACKLOG.md` mit AP-Abdeckung 34/34,
  Prioritätsmodell P0-P3, Wellenlogik W0-W6 und Hard Barriers HB-01 bis HB-08.
- PT00.3 — Risiko- und Annahmenregister erzeugt: `RISK-REGISTER.md` mit 15 aktiven Risiken
  (RISK-001 bis RISK-015), Gate-Bindung 15/15 und 1 akzeptiertem Product Risk.
- PT00.4 — Release-Abnahmevertrag erzeugt: `RELEASE-ACCEPTANCE.md` mit 7 Abnahmedomänen,
  12/12 Launch-Gates, je einer accountable Owner-Rolle, Evidence Contract und Waiver-Politik.
- AP00-CLOSURE — Closure Gate `PASS`: C00-01 bis C00-20 geprüft; Decision Locks 18/18, AP coverage
  34/34, Launch Gates 12/12, Owner-Rollen 12/12, Context Mappings 34/34, Duplicate Canon NONE,
  Source/Config NONE.
- PT01.1 — Baseline `feat/home-leadmagnet@961f65d` empirisch verifiziert: isolierter Clean Checkout,
  `npm ci` ohne Lockfile-Mutation, Build/Typecheck/Unit (18/18)/Farb-Guard grün, SSR-Smoke
  (200 · echte 301 für `/agb`, `/s3-leitlinie`, Locale-Präfix, je ein Hop · echte 404 statisch und
  dynamisch), `no-store` runtime-geprüft, SEOHead-/notFound-Handshake bestätigt, 12 Baseline Guards
  (BG-01–BG-12) und 15 reproduzierte Baseline-Schulden festgeschrieben.
- PT01.2 — Auditierte Epigenetik-/Musterbefund-Struktur aus `main@d0fdf29` selektiv übernommen:
  3 Vertiefungsseiten, `EpiSubpage` + `tokens.ts`, `content/befunde/meta.ts` und 6/6
  Musterbefund-Routenmodule; 4 minimale Kompatibilitäts-Hunks (`App.tsx`, `server.ts`,
  `MusterbefundPage.tsx`, `befunde/index.ts`), keine Whole-File-Ersetzung, keine Dependency-Änderung.
  Alle 12 Baseline Guards nach dem Import erneut geprüft.
- PT01.3 — Art-direction-neutrale QA-/Engineering-Patterns aus `redesign/preview@5673b61`:
  Fehlergrenzen-Mechanismus (`src/routing/`), providerneutrales Monitoring-/Web-Vitals-Gerüst
  (`src/lib/monitoring/`, Senke standardmäßig No-Op), a11y-Audit- und Baseline-Screenshot-Skripte
  (`npm run audit:a11y`, `npm run screenshots:baseline`). Changelog-/CI-Gate nur dokumentiert,
  nicht verdrahtet. Kein Design-System, kein Dark Theme, keine externe Telemetrie.
- PT01.4 — 40 Artefakte klassifiziert (ACTIVE 7 · LEGACY_BACKLOG 11 · HISTORICAL_DOC 15 ·
  NEEDS_OWNER_AP 6 · FORBIDDEN_IMPORT 3 als Negativ-Nachweis · LEGACY_LAUNCH_BLOCKING 0).
  **Keine Datei entfernt.** Zwei dokumentarische Korrekturen: Tracking-Status von
  `projektverzeichnis/` in `AGENT-CONTRACT.md` richtiggestellt, Non-Canonical-Banner mit Zeiger auf
  `building-docs/README.md` in `DOCS.md`, `README.md`, `README.de.md`.
- PT01.5 — Toolchain-/Dependency-Audit und integrierte Build-Baseline aus einem isolierten Clean
  Checkout der AP01-Linie: `npm ci` ohne Lockfile-Mutation, Typecheck/Tests 18-18/Farb-Guard/Build grün
  auf Node 20.19.6 **und** 22.23.2, SSR-Smoke vollständig, 21+7 Security-Advisories klassifiziert
  (keine durch AP01), Build- und Bundle-Baseline dokumentiert. **Keine neue AP01-Regression.**
  Node-Vertrag bewusst **nicht** gepinnt — Begründung und Empfehlung in §7.2.
- AP01-CLOSURE — Closure Gate `PASS`: `C01-01` bis `C01-43` geprüft. 31 Nicht-Doku-Dateien seit der
  Baseline, alle genau einem AP01-Commit zuordenbar (Kategorie „sonstige" = NONE); 10 Importe
  byte-identisch zur Quelle, alle übrigen mit begründeter Abweichung; **keine** Whole-File-Ersetzung
  eines geschützten Hotspots; kein Quellbranch ist Ancestor. Build, Tests und SSR-Smoke auf dem
  Closure-HEAD erneut grün. Baseline Guards **12/12** ohne neue Regression, Decision Locks **18/18**.
- PT02.1 — SSR-/Rendering-Zielvertrag im kanonischen `RUNTIME-CONTRACT.md` festgeschrieben: Ist-Erhebung
  §3.1 (read-only, inkl. SSR-Smoke gegen das vorhandene Build-Artefakt), Zielinvarianten **RT-38–RT-70**
  (SSR-Standard, Hydration, Lazy Loading, 404 vs. Runtime Error, Head-/SEO-SSR, Consumer- und
  Epigenetik-SSR), Zielmodell §5.4/§5.5, Rendering-Schulden **RD-11–RD-16** mit Owner-AP, Regeln
  **M-08–M-11**, Nachweise **RT-T14–RT-T22**, Owner-Grenzen §11.1. **Kein** Quell-, Runtime-, Config-
  oder Dependency-Delta; keine AP09-/AP10-/AP21-/AP25-/AP27-Implementierung vorgezogen.
- PT02.2 — Routing-Zielbild im kanonischen `ROUTING-CONTRACT.md` festgeschrieben: Ist-Erhebung §3.1
  (acht handgeführte Routenspiegel A–H, read-only), Zielinvarianten **R-17–R-53** (URL-/Locale-Vertrag,
  13 Route-Klassen, Route Registry als Single Source of Truth mit 14 Metadatenfeldern, dynamische
  Ressourcen, Redirect-Klassen A–E, Statusmatrix, Canonical-/hreflang-Ableitung, Sitemap/Search/
  Navigation als Konsumenten, Consumer × 10, Epigenetik als eigene Säule), Schulden **RD-8–RD-14**,
  Regeln **M-06–M-08**, Nachweise **T-11–T-20** mit RTG-Zuordnung §8.2, Owner-Grenzen §10.1.
  **Keine Route Registry implementiert**, kein Quell-/Runtime-/Config-/Dependency-Delta.
- PT02.3 — Content-/Asset-Zielarchitektur im **neuen** kanonischen `CONTENT-ASSET-CONTRACT.md`
  festgeschrieben (AP02.md §5.2: genau ein neuer Contract je fehlender Domäne): Ist-Erhebung §3.1
  (Klassen A–H, read-only), Zielinvarianten **CA-01–CA-40** (Vier-Schichten-Modell, fachliche Daten,
  i18n-Grenze, spezialisierte Content-Daten, Asset-Referenzen, sprachabhängige Assets, PUBLIC/GATED,
  Security/Privacy, CMS-Grenze), Domänenmodelle §5 (Musterbefund, Artikel, Service, Event, Resource)
  plus SEO-Grenze, Schulden **CD-1–CD-10**, Regeln **CM-01–CM-06**, Nachweise **CA-T1–CA-T14** mit
  `CONTENT-xx`-Zuordnung, Owner-Grenzen §11. `CONTEXT-INDEX.md` entsprechend ergänzt.
  **Kein Inhalt migriert, keine Übersetzung erzeugt, kein Asset geändert, kein Gating, kein CMS.**
- PT02.4 — Lead-/Backend-Zielbild in den **vier bestehenden** kanonischen Verträgen bestätigt und
  vervollständigt statt in einem neuen Dokument: `LEAD-DATA-CONTRACT.md` erhält §2.1 (Vertragslandkarte
  über alle 28 Themen), §3.1 (Ist-Erhebung A–K, read-only), **LD-27–LD-33** (Systemgrenzen inkl.
  Browser-Speicher, Deduplication ≠ Idempotenz, Retention als `TBD_OWNER_LEGAL`, Löschkonsistenz, kein
  Chat, Anbieterneutralität von Speicher/Queue), §9.1 (`LEAD-01`–`LEAD-22`-Zuordnung) und erweiterte
  Forbidden Regressions; `BACKEND-API-CONTRACT.md` erhält **API-21–API-23** (keine sensiblen Daten in
  der URL, Origin-/CORS-/CSRF-Entscheidung je Endpunkt, kein offener Relay); `CRM-INTEGRATION.md`
  präzisiert CRM-09 gegen LD-28; `LEAD-DELIVERY-CONTRACT.md` geprüft und **ohne Lücke** bestätigt.
  **Keine neue Ist-Schuld** — die Messung bestätigt `AD-1`–`AD-11`, `LDD-1`–`LDD-12`, `LVD-1`–`LVD-12`
  und die CRM-Schulden. Kein Endpunkt, keine Persistenz, keine Queue, kein CRM, kein Gating
  implementiert; **keine Anbieterentscheidung** getroffen.
- PT02.5 — Produktionsbetriebs-Zielbild im kanonischen `DEPLOYMENT-CONTRACT.md` präzisiert: §3.1
  Ist-Erhebung (read-only, ohne Dienststart, ohne Secret-Zugriff), **DEP-37–DEP-57** (privates Netz und
  Exposition, Reverse Proxy im Detail inkl. Forwarded-Header und Cache-Verträglichkeit, Gesundheit und
  Bereitschaft, Logs und Korrelation, Umfang/Abgrenzung inkl. Legacy, Docker/Compose-Grenze,
  Anbieterneutralität, Network-Allowlist), **§5.6 Ausfallmodi** (12 Fälle), **DD-15–DD-17**,
  **M-09/M-10**, **D-T16–D-T22** und §9.2 mit der Zuordnung der geforderten Betriebssemantik auf die
  bestehende `DEP-`-Systematik, Owner-Grenzen §11.1. **Kein Deployment, kein Dienststart, kein
  Image-Build, keine Docker-/Compose-/nginx-/Environment-Änderung.**
- AP03-CLOSURE — Closure Gate `PASS`: `C03-01` bis `C03-24` geprüft. Inventar 27/27 Seitenfamilien,
  Diagnostik 9/9, Epigenetik Hub + 3 Vertiefungen + 6 Musterbefunde, Consumer 3 × 10, Spezial-/
  Redirect-/404-Pfade getrennt, **0 unklassifizierte Seiten**, sieben Kernjourneys `J-01`–`J-07`,
  gated Secondary Conversion vorhanden, Epigenetik eigenständig mit eigenem Navigationspunkt und
  eigener Inquiry, Consumer indexierbar × 10, Navigation-/Findability-Modell vollständig, kein Chat,
  Backlog nicht reaktiviert, Route- und Lead-Contract-Konsistenz belegt, genau **ein** kanonisches
  IA-Artefakt, AP04 nicht gestartet. **AP03-Delta seit dem AP02-Closure-Commit: 3 Dateien, alle unter
  `building-docs/` — 0 Nicht-Dokumentationsdateien.** Decision Locks **18/18**.
- PT03.4 — Navigations- und Findability-Vertrag in `IA-INVENTORY.md` §10 festgeschrieben: Ist-Erhebung
  §10.2 (Header, Footer, Search, Breadcrumbs, ChapterNav, Consumer- und Legacy-Links, read-only),
  Header-IA §10.3, Diagnostik- und Mega-Menü-Rolle §10.4, **Epigenetik als eigener
  Hauptnavigationspunkt** §10.5, IglooPro-Findability §10.6, Footer-IA §10.7, Consumer-Findability
  §10.8 (Main Nav `INTENTIONALLY_NONE`, Footer `INDIRECT`, Search `SEARCHABLE`, organische Suche als
  primärer Kanal), Search-Policy §10.9, Breadcrumb §10.10, ChapterNav §10.11, Crosslinks §10.12,
  CTA-Findability §10.13, locale-sichere Verlinkung §10.14, **finale Klassifikationsmatrix §10.15 über
  alle 27 Familien** und Redirect-/404-Policy §10.16. Neue Schulden `IAD-15`–`IAD-19`; Invarianten
  `IA-09`, `IA-17`, `IA-18`, `IA-19`, `IA-20` abgedeckt — **alle 25 IA-Invarianten adressiert**.
  **Keine Navigation, Search, Breadcrumb, ChapterNav, Route, SEO- oder Content-Implementierung.**
- PT03.3 — Sieben Kernjourneys in `IA-INVENTORY.md` §9 modelliert: `J-01` Diagnostik → Service →
  Angebot · `J-02` IglooPro → Anfrage/ROI/Download · `J-03` Epigenetik → Panel/Musterbefund → eigene
  Inquiry · `J-04` Content → Lösung → CTA · `J-05` Resource → Gate → CRM → Asset · `J-06` Consumer →
  Landingpage → Bestellung · `J-07` Bestandskunde → Support/Downloads. Je Journey Zielgruppe,
  Startpunkte, Zwischenstationen, Seitenfamilien, primäre und sekundäre Conversion, AP02-Lead-Typ,
  Success-/Failure-State, Crosslinks, Sprachumfang und Owner-APs (§9.5); gemeinsame Regeln §9.1
  (Lead-Ziel Persistenz + CRM, Consent-Grenze, CTA-Naming), Übersicht §9.3, **Sackgassenanalyse §9.4**.
  Invarianten `IA-16`, `IA-21`, `IA-22` abgedeckt. **Keine Journey implementiert.**
- PT03.2 — Seitentyp-Taxonomie und Rollenmodell in `IA-INVENTORY.md` §8 festgeschrieben: 10 primäre
  Seitentypen (`T1`–`T10`) plus technische Klassifikation, Rollenmodell je Typ (§8.2), kontrollierte
  Vokabulare für Zielgruppen, Absichten, Aufgaben, CTA- und Conversion-Rollen (§8.3), **Rollenmatrix
  über alle 27 logischen Seiten** (§8.4, keine `UNCLASSIFIED`), vorläufige Findability- und
  Indexierungsrollen (§8.6). Neue Rollen-Schulden `IAD-12`–`IAD-14`; Invarianten `IA-03`–`IA-07`,
  `IA-12`, `IA-15`, `IA-20` abgedeckt. **Keine Seite, Route, Navigation, Suche, Breadcrumb,
  ChapterNav, SEO-, Content-, i18n- oder Lead-Implementierung; PT03.3/PT03.4 nicht vorgezogen.**
- PT03.1 — Kanonisches Seiten- und Routeninventar im **neuen** `IA-INVENTORY.md` erstellt
  (`AP03.md` §5.2: genau ein IA-Hauptartefakt, da keines existierte): 10 Hauptseiten, 9
  Diagnostik-Services, IglooPro, Epigenetik-Hub + 3 Vertiefungen, 6 Musterbefunde, 6 Artikel, Events,
  Downloads/Resources, 3 Consumer-Familien, About/Contact/Support/Legal, 3 Spezialseiten, 6 Redirect
  Sources, 404 und 6 technische Pfadklassen — insgesamt **27 Seitenfamilien/Rollen** (P-01–P-27) mit
  CURRENT-/TARGET-Trennung, Ziel-URL-Abdeckung **412**, IA-Schulden `IAD-01`–`IAD-11` mit Owner-AP,
  Owner-Mapping §10, Invarianten-Nachweis §11 (`IA-01`, `IA-02`, `IA-08`, `IA-10`, `IA-11`, `IA-13`,
  `IA-14`, `IA-23`, `IA-24`, `IA-25`). `CONTEXT-INDEX.md` ergänzt. **Keine Route, Navigation, Suche,
  SEO-, Content- oder i18n-Änderung; PT03.2–PT03.4 nicht vorgezogen.**
- AP02-CLOSURE — Closure Gate `PASS`: `C02-01` bis `C02-23` geprüft. PT02.1–PT02.5 vollständig gegen
  Master-Scope, `AP02.md` und den realen Contract-Zustand verifiziert; Cross-Contract-Konsistenz in
  13 Querbezügen belegt; Decision Locks **18/18**; **0 Nicht-Dokumentationsdateien** im AP02-Delta;
  keine konkurrierende Contract-Datei, keine ID-Duplikate; keine Implementierung aus AP03–AP33
  vorgezogen. Closure-Evidenz über Contract-Diffs + diesen State (`AP02.md` §5.3, Variante 2) —
  **kein separater Report angelegt**.

- PT04.1 — Content-Audit abgeschlossen: `building-docs/CONTENT-MATRIX.md` als kanonische
  Launch-Content-Matrix angelegt (33 Content-Einheiten `C-01`–`C-33` über alle 27 IA-Seitenfamilien
  plus Systemmail-, ROI-PDF-, Chat- und Backlog-Bestand). Gemessen: Key-Parität 10/10 bis auf **21
  fehlende Keys in 8 Sprachen** (`common` 7 × `errors.*`, `epigenetics` 9 × `befund.*`, `services`
  5 × `seo.title`); **196 englische Volltextsätze je Nicht-`de`/`en`-Sprache in `epigenetics.json`**
  und 94 in `articles.json` für `fr`/`pt`/`da`/`nl`; Consumer 3 Familien × **1** Sprache, 2 884 Zeilen
  mit **0 × `useTranslation`**; Musterbefund-Inhalte nur `de`/`en`. CTA-Audit: **15 ×** „Beratung
  buchen" in 6 `de`-Namespaces gegen **7 ×** „Angebot anfragen" in 3, dazu 10 hartkodierte
  `t()`-Defaults und 3 CTA-Buttons ohne `t()`; zusätzlich **CTA-Rollenbruch in 8 Sprachen** bei
  `products.hero.cta_order`/`cta_bottom.button` (`QUOTE_REQUEST` → `ORDER`) und ein **Sales-CTA auf
  der Support-Seite**. Assets: 32 Download-Dateien, **29/29 Locale-Referenzen auflösbar, 0 verwaist**,
  aber stiller EN-Fallback in 8 Sprachen **und** stiller DE-Fallback der 6 Musterbefund-PDFs in allen
  10 Sprachen; Consumer ohne produktspezifische OG-Bilder; 3 doppelte PDFs unter
  `src/assets/downloads/`. 14 sensible/regulatorische Aussagen `S-01`–`S-14` registriert — davon
  **fünf Pflichthinweise der Epigenetik-Säule nur in `de`/`en` verfügbar**. Chat-Copy, Chat-Mock und
  Case-Study-Bestand als `LEGACY_REMOVE`/`BACKLOG_NOT_LAUNCH` markiert, nicht entfernt und nicht
  reaktiviert. 19 AP04-eigene Launch-Blocker `LB-1`–`LB-19` plus Übergabe-Blocker anderer Owner
  benannt. **Keine Datei außerhalb von `building-docs/` geändert; keine Übersetzung, kein Asset, keine
  Copy-Korrektur, keine Content-Governance, keine spätere AP-Implementierung.**

- PT04.2 — Content-Typen standardisiert, rein dokumentarisch in `building-docs/CONTENT-MATRIX.md`
  §18–§21: zehn verbindliche Content-Typen **`CT-01`–`CT-10`** (Hero · Benefit/Proof · Feature ·
  Prozess · FAQ · CTA · Download/Resource · Disclaimer/Regulatory · Lead-Magnet-Gate ·
  Form/Success/Error) mit Pflichtslots, Schichtzuordnung nach `CA-01` und Ist-Abgleich je Typ; acht
  übergreifende Regeln `CT-R1`–`CT-R8`. **CTA-Taxonomie §20**: die acht geforderten CTA-Content-Typen
  sind ausdrücklich eine **Gruppierung der zwölf IA-Rollen** aus `IA-INVENTORY.md` §8.3 — kein zweites
  Vokabular; Regeln `CTA-01`–`CTA-10` mit `GENERAL_SALES` = „Angebot anfragen", getrenntem
  Consumer-`ORDER`, getrennter `EPIGENETICS_INQUIRY`, `SUPPORT` ohne Sales-CTA und Artikeln ohne
  Einheits-CTA; §20.3 enthält die **verbindliche Sollzuordnung für alle 27 bestehenden CTA-Keys** als
  Auftrag an PT04.3. **`PUBLIC`/`GATED` getrennt modelliert** (`CT-07`, 5 × PUBLIC, 1 × GATED geplant)
  **ohne Gate-Implementierung**. **Regulatory als eigener Typ** `CT-08` mit acht registrierten
  Pflichthinweisen `RN-01`–`RN-08`; `RN-05` (`vitd3spray.disclaimer`, 10/10 übersetzt) ist der
  Referenzfall, `RN-01`–`RN-04`, `RN-07`, `RN-08` sind offen. Success-Semantik über `CT-10-K1` an
  `DEC-RL-009`/`LD-01` gebunden (persistente Annahme statt „Mail gesendet"). §21 führt je Content-Einheit
  Content-Typ, Standardisierungsstatus, CTA-Typ, Public/Gated, Sensitive-Flag, verbleibende Lücke und
  Owner-AP: `STANDARDIZED` 7 · `MODEL_OK_CONTENT_GAP` 13 · `NOT_STANDARDIZED` 9 · `MISSING` 1 ·
  außerhalb der Taxonomie 3. §21.1 begründet die **bewusst unterlassenen** Schema-Mutationen mit dem
  jeweiligen Owner-AP (AP19, AP13/AP14, AP17, AP16, AP11, AP08). Verifikation: 163 JSON-Dateien
  geparst, **0 Fehler, 0 Duplicate Keys**; `git diff` ausschließlich `building-docs/`.
  **0 Änderungen an `src/**`, `public/**`, `server\*/**` und jeder Konfiguration; kein Design-System,
  kein Routing, kein SEO, kein Lead-Backend, kein Gate, kein CTA-Wortlaut geändert.\*\*

- PT04.3 — Launch-Content-Readiness **nicht abgeschlossen: `BLOCKED_CONTENT_APPROVAL`**. Der
  freigabefreie Teil wurde vollständig umgesetzt und verifiziert (`CONTENT-MATRIX.md` §23.1/§23.2):
  **Key-Parität auf 0 Lücken** (172 Keys in 8 Sprachen: `common.errors.*`, `epigenetics.befund.*`
  inkl. slawischer Pluralformen, `services.*.seo.title`) · **Chat-Copy `common.chat.*` in allen 10
  Sprachen entfernt** (`DEC-RL-007`; die Keys hatten **keinen** Konsumenten im Quelltext — Widget, CSP
  und `/api/chat` bleiben AP06/AP22/AP23/AP26) · **Garantie-Zusage entfernt** aus `home.hero` ×10 und
  der wörtlich gesperrte Begriff „garantierte Performance" aus `services.json` ×10 (`DEC-RL-012`) ·
  **Success-Semantik** von „gesendet" auf „erhalten und registriert" umgestellt (`DEC-RL-009`, `LD-01`,
  `R04-12`) · **GENERAL_SALES normalisiert**: 13 Locale-Keys × 10 Sprachen auf die lokalisierte
  Entsprechung von „Angebot anfragen" plus 17 hartkodierte Quelltext-Vorkommen in 11 Dateien
  (`DEC-RL-013`, `IAD-12` geschlossen) · **CTA-Rollenbruch behoben** (`products.hero.cta_order`,
  `cta_bottom.button` trugen in 8 Sprachen einen Bestell-CTA) · **Support-CTA** zurück auf
  `SUPPORT_REQUEST` · **Artikel-Einheits-CTA** auf `CONTENT_NEXT_STEP` (`IAD-13`) ·
  **Epigenetik-Inquiry-CTA ×10 lokalisiert** · **contact.json ×8 übersetzt** (80 Werte,
  `_translationStatus` entfernt) · **korrupte tschechische Copy repariert** („dnyodinového") ·
  **`CV < 2 %` in 184 Vorkommen einheitlich** (`DEC-RL-008`, keine `< 5 %`-Regression). Verifikation:
  JSON 151/151 ohne Duplicate Keys, Key-Parität 0, `tsc -b` grün, Unit-Tests 13/13 (5 jsdom-Fehler
  **auf `cd2524e` reproduziert = vorbestehend**), Production Build grün, SSR-Smoke 12 Routen × 10
  Sprachen 200 + echte 404, im SSR-HTML **0** alte CTA-Copy, **0** Garantie-Copy, **0** Chat-Copy,
  **0** Roh-Keys. **Offen und blockierend:** `B-1` Epigenetik-Webcontent (222 Werte × 8 Sprachen,
  ~240 000 Zeichen, enthält die Pflichthinweise `RN-01`–`RN-04`; die Eigentümer haben die Zurückstellung
  selbst über `_translationStatus` dokumentiert) · `B-2` Musterbefund-Inhalte (6 × 8 Dateien; zusätzlich
  strukturell durch `BefundSprachen{de,en}` = **AP16** gesperrt) · `B-3` Consumer ×10 (2 884 Zeilen,
  0 × `useTranslation`; `I18N-CONTRACT.md` **M-03** verlangt zuerst **AP08 PT08.2**, und `NAMESPACES`
  ist **M-01**-Einzeleigentum von AP08) · `B-4` Systemmail ×10 (kein Endpunkt empfängt `language`;
  dessen Einführung ist **AP22**) · `B-5` Artikel-Volltexte in `fr`/`pt`/`da`/`nl` (388 Werte) ·
  `B-6` Consumer-Pflichthinweis `RN-08`. **Keine medizinische oder regulatorische Aussage erzeugt,
  übersetzt oder umformuliert; kein Asset, keine Route, kein Design, kein Lead-Backend berührt.**

- **AP04-RECOVERY (2026-08-25) — reiner Dokument-/Vertrags-Recovery-Lauf, `PASS`.** Ursache des
  PT04.3-Deadlocks behoben: `AP04.md` führte den Scope von **AP08** (`PT08.2.3–.7` Consumer
  `t()`-fähig, `PT08.3.1/.2` Epigenetik und Befunde × 10, `PT08.5` Systemtexte × 10, `PT08.6`
  sprachabhängige Assets) sowie **AP16 PT16.1.6** und **AP22** als eigene Closure-Voraussetzung. Da
  diese APs in Welle 1/3/4 und damit **nach** AP04 (Welle 0) liegen, war die Kette zyklisch — AP05 und
  AP06 waren mitblockiert. Eingeführt: **Gate-Modell** `AP04.md` §11.0 mit vier Gate-Typen und
  `GM-01`–`GM-07`; **Deferred-Gate-Register** §11.1 und kanonisch `CONTENT-MATRIX.md` §24 mit
  **`DG-01`–`DG-07`** (je ID, Typ, Lücke, Owner-AP, Required-before, sicheres Ist-Verhalten, Evidenz);
  **Invarianten-Trennung** TARGET / AP04-OWN für `CNT-02`, `CNT-03`, `CNT-04`, `CNT-14`, `CNT-17` plus
  neue `CNT-26`–`CNT-28`; **DoD** §16 in AP04-eigene Bedingungen, Deferred-Gate-Bedingungen und eine
  ausdrückliche Bedeutungsklärung getrennt; **Closure-Matrix** `C04-13`/`C04-14`/`C04-15`/`C04-16`/`C04-21`
  von „Zielzustand erreicht" auf „AP04-Anteil erledigt **und** Rest sauber deferred" überführt, neu
  `C04-29`–`C04-32`; **Risiken** `R04-13`/`R04-14` ergänzt. In `ap04-prompts.md`: PT04.3 erhält die
  Klassentrennung A/B/C (§3.1) mit Klassifikationsregel, korrigierte PASS-Kriterien und ein erweitertes
  Reportformat; PT04.4 erhält `DEFERRED_ASSET_GATE` (§19.1); der Closure-Prompt erhält korrigierte
  Gates, `C04-29`–`C04-32`, korrigierte FAIL-Bedingungen und die Klarstellung, dass AP04 Closure `PASS`
  **keine** x10-Launch-Readiness behauptet. **`MASTER-SCOPE.md` unverändert** — §6, §7 und §8 stützen die
  Korrektur ausdrücklich. **Kein Quellcode, keine Locale-Datei, kein Asset berührt; kein Commit; keine
  bestehende PT04.3-Arbeit verworfen; kein PT-Ergebnis vorweggenommen.**

- PT04.3 — Launch-Content-Readiness **abgeschlossen: `PASS`** (Retry 2026-08-25 unter dem durch
  AP04-RECOVERY korrigierten Gate-Modell; **kein Neustart** — die 104 Dateien aus dem Lauf vom
  2026-08-24 sind unverändert erhalten und wurden neu gegen die Gate-Semantik verifiziert, nicht
  übernommen). **Bestandsverifikation:** JSON 163/163 ohne Duplicate Keys · Key-Parität gegen `de`
  **0 Lücken** · Namespaces 14/15 registriert (`casestudies` dokumentierte Ausnahme) · Chat-Copy in
  Locales **0** · Garantie-Copy **0**, keine Band-Komponente · GENERAL_SALES **einheitlich 10/10 über
  13 Keys**, alter Wortlaut **0 ×** in Locales und Quelltext · spezialisierte CTA-Rollen (`SUPPORT`,
  Artikel-`CONTENT_NEXT_STEP`, `EPIGENETICS_INQUIRY`) in 10/10 getrennt · `CV < 2 %` **184 × einheitlich**,
  0 × `< 5 %` · Placeholder/Mock **0** · Success-Semantik **0** Mail-only-Formulierungen · hartkodierte
  sichtbare Strings außerhalb der AP08-Flächen nur Firmennamen/Adressen. **Im Retry geschlossene
  Klasse-A-Lücken:** (A-1) der erste Lauf hatte 12 Keys im Namespace `epigenetics` in 8 Sprachen
  übersetzt, obwohl dessen `_translationStatus`-Marker **wurzel-skopiert** ist und die vier Konsumenten
  daraufhin `lang="en"` auf den **gesamten** Inhaltscontainer setzen — Verstoß gegen `I-08`/WCAG 3.1.2/`N13`;
  **100 Werte in 8 Sprachen** auf den englischen Namespace-Wert zurückgeführt, Keys bleiben vorhanden,
  `I-06` bleibt behoben, Marker-Umhängung auf Teilbäume bewusst **nicht** vorgezogen (AP08 PT08.1.5/.6).
  (A-2) `compare.cta`/`basics.cta` verlinken deutsche PDFs ohne Sprachhinweis in 8 Sprachen — **16 Werte**
  auf die Fassung mit „(German)" angeglichen (`CA-28`). **Gates:** `tsc -b` grün · Build grün · SSR-Smoke
  13 Routen × 10 Sprachen 200 + echte 404 · `/pl/epigenetics` liefert 1 `lang="en"`-Container, FallbackNotice
  und **0** lokalisierte Rest-Strings darin · Musterbefund **0** Roh-Keys · Unit-Tests 13/13, die 5
  jsdom-`ERR_REQUIRE_ESM`-Fehler erneut **auf `cd2524e` reproduziert** (vorbestehend, Owner AP27).
  **Deferred: 8 Gates `DG-01`–`DG-07`, 0 AP04-Closure-Blocker, 7 Launch-Blocker weitergetragen,
  0 False-Ready, 0 unklassifiziert. Keine spätere Owner-Arbeit vorgezogen, `NAMESPACES` unverändert,
  keine medizinische oder regulatorische Aussage erzeugt.**

- PT04.4 — Asset-Readiness **abgeschlossen: `PASS`** (2026-08-25). **Inventar:** 32 Downloads,
  3 OG-Bilder (je 1200 × 630), 51 gebündelte Bilder, 21 `<img>`-Elemente; geprüfte Referenzquellen:
  29 PDF/ZIP-Referenzen aus 150 Locale-Dateien, 3 Katalogeinträge, 3 `public/`-Pfade, 36 Bundler-Importe.
  **Broken references: 0 vorher, 0 nachher**; Download-Smoke gegen laufendes SSR: **16/16 gerenderte
  `href` liefern HTTP 200** mit realer Content-Length. **Zwei AP04-eigene Fixes:** (1) **`CD-7`
  aufgelöst** — der Befund war schwerer als dokumentiert: die drei PDFs unter `src/assets/downloads/`
  waren byte-identisch mit `public/downloads/`, aber **nicht verwaist**, sondern von fünf
  Produktionskomponenten importiert und unter einer zweiten bundle-gehashten URL ausgeliefert
  (Verstoß gegen `CA-19`/`CA-22`). Die vier Komponenten referenzieren jetzt die kanonische Katalog-URL
  `/downloads/<file>`; danach war das Verzeichnis nachweislich unreferenziert (0 Code-Treffer) und wurde
  entfernt — **3 bundle-gehashte PDF-Duplikate weniger im Artefakt, ~2,4 MB**; `LB-18`/`OR-8` geschlossen.
  (2) **`CA-28` Sprachtransparenz** — `/igloo-pro` lieferte das laut Katalog **deutsche**
  `igloo-pro-flyer.pdf` in **allen 10** Locales ohne Hinweis, `/vitamin-d3-spray` das **englische** PDF
  in 8 Locales ohne Hinweis; **43 CTA-Labels** tragen jetzt „(PDF, DE)" bzw. „(EN)" nach der Konvention
  des kanonischen Katalogs. **Verifiziert ohne Nacharbeit:** Musterbefund-PDFs sind über
  `samples.badge` = „PDF in German" in `en` und allen 8 Fallback-Locales korrekt offengelegt — die
  PT04.3-Aussage trifft zu. **Alt-Texte:** 0 fehlend; die 9 Literale sind kein Defekt (2 auf deklariert
  einsprachigen `de`-Seiten, 4 auf der AP08-eigenen Consumer-Fläche, 1 Produktname sprachneutral,
  2 in Komponenten mit **0 Render-Stellen**). **Orphans klassifiziert, nicht gelöscht:** 5 ungenutzte
  Bildvarianten und 6 PNG-Quellmaster (6,9 MB, werden **nicht** ausgeliefert — `articleImages.ts`
  importiert nur die `.webp`-Ableitungen; Owner AP25). **Public/Gated:** 0 Gating-Mechanismus im Repo,
  alle Ressourcen faktisch `PUBLIC` und auch so beworben — keine falsche Schutzzusage; Zugangsklasse und
  leere `tech`-Kategorie bleiben **AP19**. **Neue Deferred Asset Gates:** `DG-08` (Consumer-OG-Bilder,
  AP21 PT21.6.5 mit AP09) und `DG-09` (ROI-Report-PDF nur deutsch, AP22 mit AP08 PT08.5.3).
  **Gates:** JSON 163/163 ohne Duplicate Keys · Key-Parität 0 · Typecheck grün · Build grün ·
  SSR-Smoke 13/13 Routen 200 + echte 404 · Unit-Tests 13/13 (5 jsdom-Fehler vorbestehend, auf `cd2524e`
  reproduziert, Owner AP27). **0 unsichere Löschungen, 0 Backlog-Assets aktiviert, 0 False-Ready,
  keine spätere Owner-Arbeit vorgezogen.**

- AP04-CLOSURE — Closure Gate **`PASS`**: `C04-01` bis `C04-32` eigenständig und empirisch gegen den
  aktuellen Repository-State geprüft, keine früheren Reports übernommen. **Vorgänger:** AP00–AP03
  `COMPLETE`/Closure `PASS` unverändert; AP04-RECOVERY `PASS`; PT04.1–PT04.4 alle `PASS`.
  **Content:** genau **eine** kanonische Content-Matrix (1 862 Zeilen, 26 Abschnitte), 33 Content-Einheiten,
  10 Content-Typen `CT-01`–`CT-10`, 10 CTA-Regeln, 14 Sensitive-Claims `S-01`–`S-14`,
  8 Pflichthinweise `RN-01`–`RN-08`. **Gemessen:** Placeholder/Mock **0**, TODO/FIXME in `src` **0**,
  Chat-Copy in Locales **0**, Garantie-Band-Äquivalent **0** und **keine** Band-Komponente, alter
  GENERAL_SALES-Wortlaut **0**, `CV < 2 %` durchgehend **eine** Schreibweise, `< 5 %`-Regression **0**,
  Key-Parität **0** fehlende Keys, GENERAL_SALES einheitlich **10/10** über 13 Keys, `SUPPORT` und
  Artikel-CTA **0×** mit GENERAL_SALES vermischt, Mail-only-Success-Copy **0**, JSON **163/163** ohne
  Duplicate Keys, Namespaces 14/15 (`casestudies` dokumentierte Ausnahme `ID-5`). **Assets:**
  Referenzen geprüft (29 Locale + 3 Katalog + 6 `public`-Pfade + 33 Importe) → **0 broken references**;
  `src/assets/downloads/` existiert nicht mehr, **0** Code-Referenzen darauf, **0** Hash-Duplikate über
  die Asset-Bäume, `public/downloads` **32/32** Dateien unverändert, 6/6 PNG-Quellmaster erhalten,
  `<img>` ohne `alt` **0/21**, Sprachkennzeichnung **27/27** (`/igloo-pro`), **16/16**
  (`/vitamin-d3-spray`), **9/9** Locales (Epigenetik). **Deferred-Register: 10/10 Gates** `DG-01`–`DG-09`
  vollständig, ownergebunden, mit Required-before und Safe-current-behavior, **0 Closure-Blocker**,
  **0 False-Ready**, **9 Launch-Blocker weitergetragen**. **Quality:** Typecheck grün · Build grün ·
  SSR-Smoke **50/50** Routen (10 Sprachen × 5 Seiten) 200 plus 5 Sonderrouten 200 und **2× echte 404** ·
  Download-Smoke **26/26** HTTP 200 · gerenderte Content-Gates in allen 10 Sprachen sauber (0 alte CTA,
  0 Garantie, 0 Chat, 0 Roh-Keys). **Lint 129 Findings — Datei für Datei identisch zur Baseline
  `cd2524e`, 111 davon im archivierten `_project-knowledge/`; 0 durch AP04 verursacht.**
  **Tests 13/13 bestanden**, 5 jsdom-`ERR_REQUIRE_ESM`-Fehler auf `cd2524e` reproduziert →
  vorbestehende Baseline-Lücke, Owner **AP27**. **Scope:** kein Vorgriff auf AP05–AP26 — `src/i18n.ts`,
  `server.ts`, `server/**`, `src/App.tsx`, `src/routing/**`, `useSearch.ts`, `SEOHead.tsx`, Layout-,
  Build- und CI-Dateien unberührt; Decision-Lock-Dokumente unberührt; **0 Commits**. Closure-eigene
  Korrektur: **1** Feldbenennung im Deferred-Register vereinheitlicht (`Current safe behavior` →
  `Safe current behavior` in `DG-08`/`DG-09`). Decision Locks **18/18**.

- PT05.1 — Sales-Machine-Token-/Light-Theme-Basis konsolidiert und kanonisch verankert.
  **Inventar:** Farb-, Alias-, Neutral-, Status-/Befund-, Spacing-, Radius-, Shadow- und
  Motion-Tokens klassifiziert (CANONICAL/SEMANTIC/LEGACY_ALIAS/DUPLICATE/DEPRECATED).
  **Light Theme empirisch bestätigt:** 0 `dark:`-Klassen, kein `darkMode`, kein
  `prefers-color-scheme`, kein Theme-Switcher, keine parallele Dark-Tokenfamilie — keine
  Archon-/Dark-Art-Direction vorhanden oder übernommen. **Legacy-Aliase klassifiziert, nicht
  migriert** (`brand.deep` 149 · `brand.primary` 119 · `brand.secondary` 12 Call-Sites bleiben;
  `accentBlue`, `brand.navy-mid`, `brand.blue-bright`, `ui.border-hover` haben 0 Call-Sites und
  sind als DEPRECATED/DUPLICATE markiert, aber bewusst nicht entfernt).
  **Motion-Token-Grundlage** neu: `transitionDuration` (hover/menu/popover/modal/modal-card/reveal)
  und `transitionTimingFunction` (entrance/emphasis/back-out/exit/reveal) benennen ausschließlich
  bereits laufende Werte; Keyframe-/Animation-Strings referenzieren sie jetzt, Ergebniswerte
  **byte-identisch** verifiziert. Ergänzt: `spacing.section`/`section-lg` (== py-24/py-28) und
  `boxShadow.dialog` als einzige Quelle des Modal-Ruheschattens (vom `modal-card-in`-Keyframe
  referenziert). **Kontrastkorrektur (WCAG 1.4.11/1.4.3):** die letzten Bedienelement-Begrenzungen
  auf `ui.border` (1,23:1) bzw. Placeholder-/Hilfstext auf `ui.text-muted` (2,56:1) sind auf
  `ui.field` (4,83:1) umgestellt — `Textarea.tsx` sowie `SupportForm.tsx` (Pflicht-`<select>`,
  Upload-Button); `Input.tsx` folgte bereits. `ui.border`/`ui.border-hover`/`ui.text-muted` haben
  danach 0 Call-Sites und bleiben reine Dekor-Tokens. **Guard:** bestehender
  `scripts/check-color-tokens.mjs` unverändert erhalten, pre-commit weiter wirksam und **zusätzlich
  explizit in CI verankert** (`.github/workflows/ci.yml`, Step „Color/token guard"); keine zweite
  Color-Lint-Implementierung. **Contract:** `building-docs/DESIGN-SYSTEM-CONTRACT.md` neu angelegt
  (kein kanonisches Design-Artefakt existierte) und in `CONTEXT-INDEX.md`/`README.md` registriert;
  `docs/design-system.md` als **nicht kanonisch** gebannert samt Liste seiner nachweislich veralteten
  Werte → **keine zweite Token-Wahrheit**. **Verifikation:** Farb-Guard grün · Typecheck grün · Build
  grün · Prettier auf allen berührten Dateien grün (repo-weite Vorlast 40 Dateien unverändert) ·
  **Lint 129 Findings identisch zur Baseline, 0 neue** · **Tests 13/13, 5 jsdom-`ERR_REQUIRE_ESM`
  reproduziert (vorbestehend, Owner AP27)** · CI-YAML geparst, 11 Steps, Guard-Step vorhanden.
  **Emittiertes CSS gegen den Baseline-Build diffed: einzige Änderung ist der Wegfall der drei
  `ui-text-muted`-Regeln; 0 Regeln hinzugefügt** → Token-Layer nachweislich visuell neutral.
  **Kein Vorgriff** auf PT05.2–PT05.5 oder AP06; **0 Commits**. Decision Locks **18/18**.

- PT05.2 — Typografie der Sales-Machine als kanonisches Rollensystem verankert.
  **Font-Pipeline:** Inter bleibt selbstgehostet (`@fontsource-variable/inter`, genau ein
  Side-Effect-Import in `entry-client.tsx`); Kette `Inter Variable → Inter → Inter Fallback →
system-ui → sans-serif` vollstaendig, `font-display: swap` (7 Faces), SSR-Preload-Tag zeigt auf
  den tatsaechlich gebauten gehashten Latin-Subset. **Fallback-Metriken empirisch validiert:**
  H1- und Absatzhoehe mit und ohne Webfont **identisch (0 px)**; Restdelta der Gesamtseitenhoehe
  143 px von 8.907 px unterhalb des Viewports. **Externe Font-Abhaengigkeit beseitigt:**
  `scripts/og-image-template.html` bezog Inter von `fonts.googleapis.com` und laedt es jetzt lokal
  — gemessen **0 externe Requests** beim Rendern der Share-Karte. Verbleibend und
  **nicht** AP05: `server.ts` erlaubt `fonts.googleapis.com`/`fonts.gstatic.com` weiterhin in der
  CSP — Erlaubnis ohne Verwender, in `NETWORK-ALLOWLIST.md` als `ND-5`/`STALE_REMOVE` registriert,
  Owner **AP26**. **Rollensystem** in `src/index.css` (`@layer components`, Praefix `.t-*`):
  `.t-h1`, `.t-h2`, `.t-h2-section`, `.t-h2-sub`, `.t-h3`–`.t-h6`, `.t-lead`, `.t-body`, `.t-small`,
  `.t-lead-on-dark`, `.t-body-on-dark`, `.t-caption`, `.t-label`, `.t-helper`, `.t-error`, `.t-link`,
  `.t-link-cta`. Jeder Wert ist aus dem Bestand **gemessen**; die Ueberschriftsebene folgt der
  Dokumentstruktur, die Klasse waehlt nur die visuelle Rolle (`.t-h2-sub`/`.t-h2-section`).
  **52 Aufrufstellen konsolidiert** — 29 Ueberschriften, 23 Textstellen — jeweils
  **tokengleich**, plus `SectionHeader`, `Input` und `Textarea` auf die Rollen umgestellt.
  **Drei bewusste, dokumentierte Aenderungen (alle WCAG-Korrekturen):** Longform-Ink
  `.rich-content` `gray-500` → `gray-700` (3,38:1 → 10,3:1; betraf den gesamten Fliesstext der
  Service-Detailseiten), Prosa-Links im Ruhezustand unterstrichen statt nur bei Hover
  (WCAG 1.4.1 — vorher allein Farbe), Fehlertext `Textarea` `red-500` → `red-600`
  (3,76:1 → 4,83:1; `Input` war bereits korrekt). **Longform** live nachgemessen: Body
  `#374151`, Lesebreite 610 px (61ch), Link unterstrichen + Gewicht 600. **Responsive/x10:**
  10 Sprachen × 4 Seiten × 3 Viewports = **120 Kombinationen, 0 horizontaler Ueberlauf**,
  H1 mobil 30–36 px, 1–5 Zeilen, kein H1-Eigenueberlauf — **keine** sprachabhaengige
  font-size-Ausnahme noetig oder eingefuehrt. **Verifikation:** Typecheck gruen · Build gruen ·
  Farb-Guard gruen · Prettier auf allen beruehrten Dateien gruen · **Lint 129 Findings identisch
  zur Baseline, 0 neue** · **Tests 13/13**, 5 jsdom-`ERR_REQUIRE_ESM` vorbestehend (Owner AP27) ·
  **SSR-Smoke 60/60 HTTP 200** (10 Sprachen × 6 Routen) plus echte 404 und echter 301.
  CSS-Delta gegen den PT05.1-Build geprueft: nur die neuen Rollenklassen (regelweise als
  deckungsgleich nachgewiesen), der Wegfall dadurch ungenutzter Utilities und genau die drei
  genannten Korrekturen. **Kein Vorgriff** auf PT05.3–PT05.5 oder AP06; `server.ts`, `App.tsx`,
  `SEOHead.tsx`, i18n und Routing unberuehrt; **0 Commits**. Decision Locks **18/18**.

- PT05.3 — Core-UI-Komponenten konsolidiert und verhaltensgetestet.
  **Neu:** `Card.tsx` (interaktiv vs. statisch), `FormField.tsx` (Label/Control/Hilfstext/
  Fehler/Pflicht mit vollstaendiger ARIA-Verdrahtung, Feld **und** Gruppe), `Choice.tsx`
  (`Checkbox`/`Radio`/`Select`), `Dialog.tsx` (Modal **und** Drawer auf einer Mechanik),
  `StateBlock.tsx` (`LoadingState`/`EmptyState`/`ErrorState`/`Skeleton`).
  **Erweitert:** `Button.tsx` um `ghost`, `loading` (`aria-busy`, Beschriftung bleibt),
  externe-Link-Semantik (`target`/`rel` nur bei echten externen Zielen), echte
  Deaktivierung fuer Link-Buttons (`aria-disabled` + `tabIndex=-1` + Klicksperre) und
  Touch-Targets ≥ 44px (`icon` 40→44px, 0 Bestands-Call-Sites betroffen);
  `Alert.tsx` um `info`/`warning`/`error` mit **je eigenem Icon** (Bestandsvarianten
  `default`/`destructive` erhalten); `LoadingSpinner` prop-durchlaessig und
  bewegungsreduktions-fest. **Neues Token:** `warning` (`#f59e0b`/`#fffbeb`/`#b45309`) in
  `tailwind.config.js` **und** `PALETTE_HEX` im selben Schritt — bewusst NICHT die
  Befund-Ampel, deren Amber fachliche Befundsemantik traegt. Textrolle `warning.strong`
  4,84:1 auf `warning.soft`.
  **Zwei echte Defekte im neuen Dialog per Test gefunden und behoben:** der Fokus wanderte
  wegen des `mounted`-Gates nie in den Dialog (Effekt lief auf einem noch nicht
  existierenden Panel), und die Fokusfalle filterte ueber `offsetParent` — in jeder
  layoutlosen Umgebung `null`, wodurch die Falle auf ein einziges Element zusammenfiel.
  **Tests:** 11 Dateien / **80 Tests gruen** (Button 9 · FormField+Choice 13 · Dialog 14 ·
  Card 6 · Alert+States 12 · Input/Textarea 11 · Bestand 15). Geprueft wird Verhalten —
  Rolle, zugaenglicher Name, Fokusfuehrung, Escape, Scroll-Lock, Fokusrueckgabe,
  ARIA-Verdrahtung — **nicht** Tailwind-Klassen.
  **Live gemessen:** Fokusring bei **14/14** per Tastatur angesteuerten Elementen sichtbar;
  Touch-Target-Klassen im Build bestaetigt (`h-11` = 2,75rem = 44px, `min-h-[44px]`).
  **Keine breite Seitenmigration:** das emittierte CSS ist gegenueber PT05.2 rein additiv
  (**0 Regeln entfernt**, 34 hinzugefuegt) — kein Bestandsrendering veraendert; 0
  Call-Sites migriert. **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen ·
  Prettier gruen · **Lint 128 Findings (124 errors) — 1 unter der 129er-Baseline**, weil
  der `ref as any`-Cast im Button entfallen ist; 0 neue Findings.
  **Weitergetragen (nicht PT05.3):** ausserhalb der Core-Komponenten liegen Bedienelemente
  unter 44px — Karussell-Punkte (10px), kleine Icon-Schalter (16px), Sektions-Pfeil-Links
  (20px hoch). Owner: **PT05.4** (Sektionsmuster) bzw. **AP24** (Abnahme);
  siehe `DESIGN-SYSTEM-CONTRACT.md` §5.7. **Kein Vorgriff** auf PT05.4/PT05.5 oder AP06;
  `server.ts`, Routing, i18n, Header/Footer unberuehrt; **0 Commits**. Decision Locks **18/18**.

- PT05.4 — Layout- und Sektionsmuster der Sales-Machine katalogisiert und konsolidiert.
  **Neu:** `src/components/layout/Section.tsx` mit `Section` (Flaeche, full-bleed),
  `Container` (Inhalt, `max-w-container` 1200px, `px-4 lg:px-0`) und `CardGrid`
  (2/3/4 Spalten, mobil immer einspaltig). Der vertikale Rhythmus ist auf die drei im
  Bestand **gemessenen** Stufen festgeschrieben: `py-16 lg:py-24` (12x), `py-24` (7x),
  `py-12 lg:py-16` (3x) — eine vierte kommt nicht dazu. Kernregel: Hintergrund gehoert an
  die `Section`, Breitenbegrenzung an den `Container`.
  **Sektionskatalog** (`DESIGN-SYSTEM-CONTRACT.md` §6.9): 17 bevorzugte Muster mit Zweck,
  Komponente, geeigneten Seitentypen, Responsive-Verhalten und A11y-Notiz plus Do/Don't —
  Grundlage fuer AP11–AP21. Ergaenzt: Hero-/Split-Muster (§6.3), Content+Sidebar ueber das
  bestehende `PageSidebar` (§6.4), **ChapterNav-Layoutvertrag dokumentiert statt neu
  erfunden** (§6.5: `top-[68px] lg:top-[88px]`, `--chapterbar-offset`, `--nav-progress`,
  `scroll-mt-28`, Cleanup beim Unmount), Longform-Verweis auf §4.5, Final-CTA-Muster (§6.7).
  **Kartenrezepte:** 18 Aufrufstellen von `rounded-xl border border-slate-200 bg-white p-7`
  gefunden; die **3 interaktiven** (`DiagnosticsFocusSection`, `ArticlesIndexPage`,
  `SupportPage`) auf `Card` umgestellt und dadurch mit dem Fokusring des Design-Systems
  statt des UA-Standardrings versehen. Die 15 statischen bleiben bewusst unveraendert —
  eine reine Namensmigration ueber 12 Seitendateien waere die von AP05 §13.2
  ausgeschlossene Seitenmigrationswelle. Das 4er-Rezept mit `gray-200`/`rounded-lg`/`p-4`
  (8x) ist bewusst **nicht** konsolidiert: andere Rolle.
  **Korrektur an der eigenen Komponente:** `Card` trug `hover:shadow-card`; im Bestand
  kommt der reine Lift **16x** vor, die Schatten-Variante nur **2x**. `Card` folgt jetzt
  der gemessenen Mehrheit — die Adoption ist damit visuell neutral bis auf den Fokusring.
  **Touch Targets in Sektionen** (Uebergabe aus PT05.3): Pause/Play der Karussells
  16×16 → **44×44**; Slider-Punkte 10×10 → **24px hoch** (transparenter Knopf, sichtbarer
  Punkt als innerer `<span>`, Optik unveraendert). **Bewusst offen:** die Punkt*breite*
  bleibt 10px — 24px breite Ziele sind bei Rasterweite 20–22px geometrisch unvereinbar,
  ohne die Punkte auseinanderzuziehen, und das waere eine Art-Direction-Entscheidung.
  Owner **AP24** plus Produktentscheidung (§6.8).
  **Geprueft:** **0 Treffer** fuer ein „garantierte Performance"-Band in Code und Locales
  (`DEC-RL-012` gehalten); keine alternative Art Direction; Light Theme unveraendert.
  **Bestaetigt und weitergetragen:** der HiHuman-Chat-Loader laedt weiterhin unbedingt zur
  Laufzeit (gemessen: 2 Requests an `widget.hihuman.co.uk` bzw. `reception.hihuman.co.uk`
  auf `/de/`) — bereits registriert als `CONSENT-CONTRACT.md` `CD-3` / Gate `G-10`,
  Owner **AP06 PT06.4**. PT05.4 fasst ihn nicht an.
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen · Prettier gruen ·
  Lint ohne neue Findings · **Tests 91/91 gruen** (12 Dateien; +11 fuer die
  Layout-Primitive) · **Responsive Smoke 150 Kombinationen** (10 Sprachen × 5 Seiten ×
  3 Viewports): **0 horizontaler Ueberlauf, 0 non-200**.
  **Kein Vorgriff** auf PT05.5 oder AP06; Header/Footer, Routing, i18n und `server.ts`
  unberuehrt; **0 Commits**. Decision Locks **18/18**.

- PT05.5 — Motion, Visual Regression und Error States abgeschlossen; letzter Primaertask von AP05.
  **Reduced Motion** auf drei Ebenen nachgewiesen (globales Netz in `src/index.css`,
  `motion-reduce:`-Klassen, JS-Guards in `Reveal`/`PageTransition`): unter Emulation hat auf
  `/de/` **kein Element** eine Dauer > 1 ms — und die Funktion bleibt vollstaendig
  (Inhalte sichtbar, Karussell bedienbar). **Transitions** auf die PT05.1-Token-Namen
  festgeschrieben: nichts ueber 520 ms, einziger Stagger `REVEAL_STAGGER` 60 ms, keine
  Information nur durch Bewegung.
  **Visual Regression:** `scripts/build-visual-gallery.tsx` rendert die **echten** Komponenten
  per `react-dom/server` nach `dist/visual-gallery.html` — bewusst **keine
  `/styleguide`-Produktionsroute** und keine nachgebaute HTML-Attrappe (waere eine zweite
  Wahrheit). Geladen per `file://`. Die Datei liegt **neben** `dist/client/`, weil
  `server.ts` dieses Verzeichnis per `express.static` ausliefert: in einem Zwischenstand lag
  die Galerie darin und war mit HTTP 200 oeffentlich erreichbar — gemessen und korrigiert;
  jetzt endet `/visual-gallery.html` ueber den Server in einer 404.
  **28 Baselines**: 11 Oberflaechen × 2 Viewports plus Hero/Longform/Final-CTA aus echten
  Routen. Determinismus ueber feste Viewports, Reduced Motion, `document.fonts.ready` und
  transparenten Caret; **35/35 Tests zweimal in Folge gruen**.
  **Drei echte Fehler von den eigenen Tests gefunden:** (1) Playwright lief gegen Port 3000,
  auf dem in dieser Umgebung eine **fremde Anwendung** laeuft — die ersten Seiten-Screenshots
  stammten von ihr; behoben durch eigenen Port (`E2E_PORT`, Default 3311) und
  `reuseExistingServer: false`, die falschen Baselines wurden geloescht und neu erzeugt.
  (2) `use: { reducedMotion }` aus der Playwright-Config griff nicht (`matchMedia` meldete
  `false`); jetzt explizit per `page.emulateMedia` plus Zusicherung im Test, damit es nicht
  still zurueckfallen kann. (3) Eine eigene Testzusicherung parste `0.01ms` als 0,01 Sekunden —
  Einheiten werden jetzt normalisiert. Punkt 2 und 3 waren Testfehler, nicht Produktfehler;
  das Reduced-Motion-Netz selbst war die ganze Zeit korrekt.
  **Error States:** `RootErrorBoundary` und `SegmentErrorBoundary` rendern jetzt ueber
  `ErrorState` — **eine** Fehleroberflaeche statt drei Markup-Varianten; Signatur und
  Verhalten unveraendert. **8 neue Tests** sichern: Fallback statt weissem Bildschirm,
  Meldung ans Monitoring **statt** in die UI, **nie ein Stacktrace**, Erholung ueber `reset`,
  Segment degradiert isoliert. E2E belegt die Trennung: unbekannte Route = echte **404 ohne**
  `role="alert"`, Fehlergrenze = `role="alert"` **ohne** 404. Routing-Statussemantik bleibt AP10.
  **Changelog-Gate neu:** `building-docs/DESIGN-SYSTEM-CHANGELOG.md` plus
  `scripts/check-design-system-changelog.mjs` vergleichen die **tatsaechliche** Oberflaeche
  (38 Farb-Token, 19 Typo-Rollen, 24 Komponenten/Konstanten) mit der dokumentierten — bewusst
  kein Diff-Gate gegen einen Basis-Ref. Verankert pre-commit **und** in CI; Negativtest:
  ein undokumentiertes Token liefert Exit 1. CI hat jetzt **14 Steps** inkl. Visual-Regression
  und Artefakt-Upload bei Fehlschlag.
  **Preview-Neutralitaet nachgewiesen:** aus `redesign/preview` stammen ausschliesslich
  Mechaniken (Error Boundary, Monitoring, A11y-/Screenshot-Skripte), in 9 Dateien deklariert;
  **0 Treffer** fuer deren Token-Klassen ausserhalb eines erklaerenden Kommentars, **0**
  `dark:`-Klassen, keine Farbe/Typografie/Art-Direction uebernommen.
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen · Changelog-Gate gruen ·
  Prettier gruen · Lint ohne neue Findings · **Unit/Component 99/99 gruen** (13 Dateien) ·
  **Playwright 35/35 gruen** · SSR-Smoke gruen. **0 Commits.** Decision Locks **18/18**.
  **AP05-CLOSURE und AP06 wurden NICHT gestartet.**

- AP05-CLOSURE — Closure Gate `PASS`: `C05-01` bis `C05-32` geprueft, alle in dieser Closure
  **neu gemessen** statt aus den PT-Berichten uebernommen.
  **Vorgaenger** AP00–AP04 unveraendert `COMPLETE`/Closure `PASS`; Decision Locks **18/18**.
  **Art Direction/Theme:** Sales-Machine eindeutig, **0** `dark:`-Klassen, **0** Theme-Switcher/
  `darkMode`/`prefers-color-scheme`, **0** Archon-Token-Klassen ausserhalb erklaerender
  Kommentare. **Kanonizitaet:** genau **eine** `tailwind.config.js`, ein
  `DESIGN-SYSTEM-CONTRACT.md`, `docs/design-system.md` als nicht kanonisch gebannert.
  **Guards:** Farb-Guard und Changelog-Gate je pre-commit **und** in CI, beide gruen.
  **Fonts:** **0** externe Font-Referenzen in ausgeliefertem Code und in Build-Skripten; die
  zwei verbleibenden Nennungen in `server.ts` sind CSP-_Erlaubnisse_ ohne Verwender
  (`NETWORK-ALLOWLIST` `ND-5`, Owner AP26).
  **Substanz vorhanden:** 10 Komponenten-/Layout-Bausteine, 11 Testdateien, Motion-Tokens
  (6 Dauern, 5 Kurven), 19 Typo-Rollen, Spacing/Radius/Shadow-Skalen, 28 Visual-Baselines.
  **Qualitaet:** Typecheck gruen · Build gruen · Farb-Guard gruen · Changelog-Gate gruen ·
  **Unit/Component 99/99** · **Playwright 55/55** · **SSR-Smoke 50/50 HTTP 200** plus echte 404
  und echter 301 · **Responsive 60/60 Kombinationen ohne Ueberlauf** ·
  Lint **128 Findings, unveraendert zur Baseline, 0 durch AP05**.
  **Guarantee Band 0 Treffer** (`DEC-RL-012`), CTA-Lock in allen 10 Sprachen belegt,
  10 Locales unveraendert.
  **Scope:** 94 Dateien im AP05-Delta, **0** davon AP06+-eigen — `Header.tsx`, `Footer.tsx`,
  `App.tsx`, `server.ts`, `src/i18n*`, `SEOHead`, `structuredData`, `lib/tracking` und
  `public/locales/**` **unberuehrt**. **0 Commits.**
  **Closure-eigene Korrekturen (nur Doku):** die Fokus-Messaussage aus PT05.3/PT05.4
  richtiggestellt (siehe `## Current`) und die veraltete AP06-Zeile
  („Vorgaenger AP05 ist nicht gelaufen") nachgezogen. **Keine Fachsubstanz nachgeholt.**

- PT06.1 — Header auf die AP03-IA umgestellt und zehnsprachig verankert.
  **Epigenetik ist jetzt eine eigene Saeule** (`IA-09`, `DEC-RL-005`): vorher erschien sie
  ausschliesslich als Kind des Diagnostik-Menuepunkts in der Gruppe `group_lab` — eine
  eigenstaendige Geschaeftssaeule, die man nur ueber ein fremdes Aufklappmenue erreicht.
  Sie steht als eigener Hauptnavigationspunkt (`/epigenetics`), ist aus dem
  Diagnostik-Menue entfernt (`AP06.md` §6.5) und mobil ebenfalls eigenstaendig.
  **IglooPro sichtbar** (`/igloo-pro`) — vorher fuehrte kein Header-Weg zum Produkt
  (IA §10.3 „Produktstrecke sichtbar, nicht in Diagnostik versteckt").
  IA-konform entfernt: `home` (das Logo ist der Heimweg) und der `terms`-Unterpunkt unter
  About (Legal gehoert in den Footer). Header-Saeulen jetzt: Diagnostik · Epigenetik ·
  IglooPro · Artikel · Events · Ueber uns · Support.
  **GENERAL_SALES-CTA:** `nav.contact` („Kontakt") → `nav.cta_quote` („Angebot anfragen",
  `DEC-RL-013`), Ziel `/contact`, mit `data-cta-role="GENERAL_SALES"` ausgezeichnet. Die
  zehn Formulierungen sind aus der AP04-standardisierten `downloads.json:hero_cta`
  uebernommen, nicht neu erfunden. Support, Consumer-Bestellung und Epigenetik-Anfrage
  bleiben getrennt.
  **Fokusringe — Uebernahme aus der AP05-Closure erledigt:** die Header-Navigationslinks,
  der Such-Trigger, der Burger und der Logo-Link hatten **keinen** sichtbaren
  Fokusindikator (in der AP05-Closure mit 7/16 fehlenden Ringen auf `/de/contact` gemessen
  und als AP06-Item registriert). Jetzt live nachgemessen: **14/14 Tab-Ziele mit sichtbarem
  Ring, 0 ohne.**
  **Untermenue nicht mehr hover-only:** das Diagnostik-Aufklappmenue oeffnete
  ausschliesslich per `group-hover` — mit der Tastatur waren die Unterseiten aus dem Header
  nicht erreichbar. Es hat jetzt einen eigenen Knopf mit `aria-expanded`; Hover
  funktioniert weiter, ist aber nicht mehr der einzige Weg. Mobil ist der Elternpunkt
  zusaetzlich selbst ein Link (vorher nur Aufklapper).
  **x10:** neue `common.json`-Keys `nav.cta_quote`, `nav.iglooPro`, `a11y.select_language`,
  `a11y.main_nav`, `a11y.toggle_submenu` in **allen zehn** Locales. Der Sprachumschalter
  trug ein hartkodiertes englisches `aria-label` — genau das Element, das jemand sucht, der
  die Seitensprache nicht versteht; jetzt lokalisiert.
  **Unveraendert gelassen:** `useSearch.ts` (AP07), Search-Index, SearchModal-Semantik
  (AP07), keine Route Registry gebaut (AP10), `ChatWidget` in `App.tsx` (Entfernung ist
  PT06.4 — der **Header** enthaelt nachweislich keinen Chat-Trigger).
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen · DS-Changelog-Gate
  gruen · Lint **128 Findings, unveraendert, 0 neue** · **Tests 121/121** (Header 23 neu) ·
  **Playwright 55/55** · **SSR-Smoke 60/60** (10 Sprachen × 6 Routen) · aktive Zustaende
  live geprueft (`/epigenetics#musterbefunde` → `aria-current="page"`) ·
  `--chapterbar-offset` vor/nach Scroll stabil (151px) · Headerhoehe 88→89px, `fixed` ·
  mobil **0** Bedienelemente unter 44px · **0** `/services*`-Ziele im Header.
  **Visual-Baselines:** die 6 Seiten-Screenshots enthalten den Header und wurden neu
  aufgenommen. Sie waren zuvor trotz geaenderten Headers gruen — die
  `maxDiffPixelRatio: 0.01`-Toleranz aus PT05.5 hat die Aenderung verdeckt; als
  Later-Owner-Item notiert.
  **0 Commits.** Decision Locks **18/18**.

- PT06.2 — Diagnostik-Mega-Menue implementiert; alle neun kanonischen Services erreichbar.
  **Gruppierung fachlich begruendet** (IA §10.4 verlangt eine Begruendung, ueberlaesst die
  Spaltenform AP06). Trennlinie ist die Frage, die ein Interessent stellt:
  **Praxisfelder** (dental · beauty · longevity — "ich bin Zahnarzt/Aesthetik/Longevity"),
  **Analysebereiche** (praeventions-checks · infektion-entzuendung · stoffwechsel-herz ·
  hormon-tests — "ich will Marker X messen"), **System & Integration**
  (poc-systemloesungen · kompatibilitaet-integration — "passt das zu meinem Bestand?").
  3+4+2 = **9/9**, gegen `src/data/services.tsx` geprueft.
  **Die historische POC/Labor-Zweiteilung wurde bewusst NICHT uebernommen:** sie existierte
  nur, um Epigenetik als "Laborteil" der Diagnostik unterzubringen — genau die
  Fehlklassifikation, die IA §10.4 untersagt.
  **Epigenetik-Grenze:** kein `group_lab` mehr, kein `/diagnostics/epigenetics`. Epigenetik
  erscheint ausschliesslich als **abgesetzter Querverweis** unterhalb der Spalten, mit
  eigener Ueberschrift („Auch relevant"), ausserhalb jeder Servicegruppe — IA §10.5 erlaubt
  den Crosslink ausdruecklich. Zusaetzlich zaehlen Crosslinks bewusst **nicht** in
  `isItemActive`: sonst faerbte `/epigenetics` die Diagnostik aktiv und die eigene Saeule
  verloere ihre Kennzeichnung (per Test abgesichert).
  **Hub:** eigener Einstieg „Alle Diagnostik-Leistungen" → `/diagnostics`, im Fussbereich des
  Menues neben dem Querverweis.
  **Tastatur/Fokus live gemessen:** Enter am Trigger oeffnet (9 Services erreichbar),
  **12 Menuelinks per Tab erreicht, 0 ohne Fokusring**, Escape schliesst **und gibt den
  Fokus an den Trigger zurueck**; geschlossene Eintraege sind nicht im DOM und damit nicht
  fokussierbar.
  **Mobil:** dasselbe Gruppenmodell als Akkordeon statt Spalten — 9 eindeutige Service-Links,
  **0 Ziele unter 44px, 0px horizontaler Ueberlauf** bei 360px.
  **Routen live validiert:** 9/9 Service-Routen HTTP 200, `/diagnostics/sports` **404**
  (nicht verlinkt), Hub in 10/10 Sprachen 200, **0** `/services*`-Ziele.
  **x10:** 5 neue Service-Kurzlabels aus den freigegebenen `services.json`-Titeln abgeleitet
  (Teil vor dem Doppelpunkt), nicht neu uebersetzt; dazu 3 Gruppenueberschriften,
  Hub- und Querverweis-Label — alles in **allen zehn** Locales.
  **Nebenwirkung dokumentiert:** `t-h6`, `t-caption` und `t-link-cta` waren bis hierher
  definiert, aber nicht im Build (Tailwind emittiert `@layer components` nur bei
  Verwendung). Das Mega-Menue ist ihre erste Aufrufstelle — dadurch aenderte sich die
  Darstellung der Galerie-Ueberschriften und **alle 22 Oberflaechen-Baselines wurden neu
  aufgenommen**. Erwarteter Adoptionseffekt, kein Regressionsfund; im
  `DESIGN-SYSTEM-CHANGELOG.md` vermerkt.
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen · DS-Changelog-Gate
  gruen · Lint **128 Findings, unveraendert, 0 neue** · **Tests 131/131** (Header 33) ·
  **Playwright 55/55, zweimal in Folge** · `useSearch.ts` und Search-Index unberuehrt ·
  keine Route Registry gebaut. **0 Commits.** Decision Locks **18/18**.

- PT06.3 — Footer nach IA §10.7 neu aufgebaut; drei AP03-Findability-Schulden geschlossen.
  **`IAD-16` (Epigenetik + Support fehlten vollstaendig):** Epigenetik hat jetzt eine
  **eigene Spalte** mit Hub, den drei Vertiefungen (`/grundlagen`, `/studienlage`,
  `/unterlagen`) und den Musterbefunden — nicht als Zeile unter Diagnostik. Support steht
  bei den Unternehmenslinks und ist damit nicht mehr hinter Sales versteckt.
  **`IAD-17` (6 von 9 Services):** der Footer fuehrt jetzt **alle neun**. Eine
  unvollstaendige Liste, die wie eine vollstaendige aussieht, ist schlechter als beides;
  IA §10.7 ueberlaesst diese Umfangsentscheidung ausdruecklich AP06.
  **Spalten:** Unternehmen · Diagnostik · Epigenetik · Produkt & Wissen · Standorte, dazu
  Social, Legal und Copyright in der Fussleiste.
  **Consumer bewusst NICHT verlinkt — mit Grund:** IA §10.8 sieht `INDIRECT` vor, aber der
  Server beantwortet `/de/consumer/...` mit **301 auf `/en/consumer/...`** (in PT06.3
  gemessen, alle drei Seiten, alle Nicht-EN-Locales). Ein Footer-Link wuerde
  nicht-englische Nutzer nach Englisch zwingen — genau der von `IAD-01` ausgeschlossene und
  von `DEC-RL-006`/`REST-03` verbotene Fall — und waere zudem ein Link auf eine
  Redirect-Quelle. Die Auslassung ist im Code begruendet und **per Test festgehalten**,
  damit sie nicht versehentlich zurueckkommt. **Owner: AP10** (Locale-Weiche/Redirects)
  gemeinsam mit **AP21** (Consumer-Strecke). Damit bleibt `IAD-16` fuer den Consumer-Anteil
  offen; Epigenetik und Support sind geschlossen.
  **Social:** LinkedIn und Instagram als reine `<a>`-Links mit `target="_blank"` und
  `rel="noopener noreferrer"`, benannt — **kein** eingebettetes Widget, **kein**
  Drittanbieter-Skript, **kein** iframe (per Test abgesichert), also auch kein Tracker vor
  dem Consent.
  **x10:** neue `footer.*`-Keys (Spaltenueberschriften, Standorte, Legal, Nav-Label,
  vier Epigenetik-Labels) in **allen zehn** Locales; die neun Service-Labels stammen aus
  den in PT06.2 angelegten `nav.*`-Keys. Die vier Epigenetik-Labels wurden **nicht** aus
  `epigenetics.json` uebernommen: die Datei ist nur DE+EN gepflegt und traegt in acht
  Locales englischen Fallback (**vorbestehende Content-Schuld, Owner AP15/AP08**) — ein
  Uebernehmen haette Englisch in acht Footer geschrieben.
  **Live geprueft:** **240/240** Footer-Ziele HTTP 200 (24 Ziele × 10 Sprachen) · mobil und
  desktop **0 Links unter 44px**, **0px horizontaler Ueberlauf** · **14/14** Footer-Elemente
  per Tab mit sichtbarem Fokusring · Labels in de/cs/nl/pl stichprobenartig lokalisiert
  bestaetigt · **0** `/services*`-Ziele, **0** Chat-, **0** Garantie-, **0** Backlog-Ziele.
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen · DS-Changelog-Gate
  gruen · Lint **128 Findings, unveraendert, 0 neue** · **Tests 148/148** (Footer 18 neu) ·
  **Playwright 55/55, zweimal in Folge**; die 6 Seiten-Baselines enthalten den Footer und
  wurden neu aufgenommen. **0 Commits.** Decision Locks **18/18**.

- PT06.4 — Globale Hilfselemente geprueft, Chat-Frontend entfernt, zwei echte Defekte behoben.
  **Chat produktiv entfernt (`DEC-RL-007`, closure-kritisch):** `<ChatWidget />` und sein
  Import sind aus `App.tsx` raus, `src/components/ui/ChatWidget.tsx` **geloescht**. Das
  Widget lud auf **jeder** B2B-Seite unbedingt `https://widget.hihuman.co.uk/bundle.js` —
  ohne Bedingung, ohne Consent. **Live nachgemessen ueber drei Seiten: 0 HiHuman-Requests**;
  der einzige verbleibende externe Host ist `googletagmanager.com` (AP23). Damit ist
  `CONSENT-CONTRACT.md` `CD-3` / Gate `G-10` fuer den **Frontend**-Anteil geschlossen.
  **Ownership-Grenzen eingehalten und per Test festgehalten:** `POST /api/chat` im Backend
  **unveraendert** (Owner **AP22 PT22.7**), HiHuman-Domains in der CSP **unveraendert**
  (Owner **AP26 PT26.2**), Consent-Logik nicht angefasst (Owner **AP23**).
  **Skip Link neu** (`SkipLink.tsx`, WCAG 2.4.1): vorher gab es keinen. Wer mit der Tastatur
  arbeitet, musste sich auf jeder Seite durch Logo, sieben Navigationspunkte,
  Untermenue-Trigger, Suche, Sprachumschalter und CTA tabben. Jetzt **erstes fokussierbares
  Element**, sichtbar bei Fokus, 44px, x10 lokalisiert; Ziel ist `<main id="main-content"
tabIndex={-1}>` — ohne `tabIndex` scrollt der Browser nur, statt den Fokus zu setzen.
  Live: erstes Tab-Ziel, Enter fokussiert `MAIN`.
  **ScrollToHash-Defekt gefunden und behoben:** beim Direktaufruf von
  `/de/epigenetics#analysen` landete die Zielueberschrift **39px hinter der Kapitelleiste**.
  Ursache: im Moment des Scrollens ist die Leiste noch nicht montiert,
  `--chapterbar-offset` also nicht gesetzt — der Sprung nutzte den Header-Rueckfall
  (88+16=104px), und sobald die Leiste erschien, lag das Ziel darunter. Der Sprung fuehrt
  jetzt **nach**: sobald die Seite zur Ruhe gekommen ist, wird gegen den inzwischen
  gueltigen Offset geprueft und ohne Animation nachkorrigiert. Nachher gemessen:
  `#analysen` 151 vs. Leiste 143, `#ablauf` 151 vs. 143, `/#roi-rechner` 104 vs. Header 89 —
  **alle drei sichtbar**.
  **Geprueft, nicht umgebaut:** CookieBanner genau **einmal** global unter `<Routes>`
  (nicht im Layout), z-[70], setzt `--cookie-banner-height`; MobileCallButton nur in der
  B2B-Shell (Consumer-Ausnahme haelt), 44px, lokalisiert, hebt sich ueber den Banner;
  LanguageFallbackNotice bleibt defensiv (nur bei echtem `englishFallback` auf zwei Seiten);
  ScrollToTop setzt bei Navigation auf 0 (live bestaetigt).
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard gruen · DS-Changelog-Gate
  gruen · Lint **128 Findings, unveraendert, 0 neue** · **Tests 165/165** (Shell 17 neu) ·
  **Playwright 55/55** — die Visual-Baselines blieben unveraendert, was bestaetigt, dass die
  Chat-Entfernung nichts Sichtbares beruehrt · **SSR-Smoke 40/40**. **0 Commits.**
  Decision Locks **18/18**.

- PT06.5 — Navigationstests: die AP06-Zusagen sind jetzt maschinell abgesichert statt
  einmalig gemessen. **Zwei neue Guards**, beide pre-commit **und** in CI verankert:
  `check:shell-i18n` liest die Beschriftungs-Keys aus den Shell-Quellen (keine gepflegte
  Liste, die driften koennte) und prueft **50 Beschriftungen x 10 Sprachen** auf
  Vollstaendigkeit und auf durchgereichten englischen Fallback; `check:nav-targets`
  validiert **26 Header-/Footer-/Mega-Menue-Ziele gegen die 33 real definierten Routen**
  aus `App.tsx` — kein `/services*`, kein Backlog, kein Chat, kein totes Ziel. Beides
  bewusst **keine zweite Route Registry**: die Guards lesen ab, was die Anwendung ohnehin
  definiert (AP10 bleibt Owner). Beide Guards negativ getestet (fehlender Key,
  Redirect-Quelle, erfundene Route -> Exit 1).
  **Fallback-Heuristik geschaerft:** der erste Entwurf meldete `nav.blog` als fehlende
  Uebersetzung. "Blog" heisst aber in allen zehn Sprachen "Blog" — ein Lehnwort, kein
  Fallback. Die Signatur eines echten Fallbacks ist eine andere: **Deutsch uebersetzt,
  die uebrigen tragen woertlich Englisch**. Genau darauf prueft der Guard jetzt; sonst
  waere er nach kurzer Zeit als Fehlalarm abgeschaltet worden.
  **Neu: `e2e/navigation.spec.ts` mit 32 Tests** — Desktop-Tastatur (Sprunglink zuerst,
  jedes Header-Ziel per Tab mit sichtbarem Ring, Mega-Menue per Enter, Escape mit
  Fokusrueckgabe), Mobil (Burger, 9 Services, 0 Ziele <44px, 0px Ueberlauf, eigener
  Epigenetik-Eintrag), Screenreader-Beschriftungen (**0 Bedienelemente ohne
  zugaenglichen Namen** in Kopf- und Fusszeile), aktive Zustaende auf fuenf Routen plus
  Parent- und Anker-Fall, Ankernavigation mit Offset-Messung, **Sprachwechsel in allen
  zehn Locales** (kein erzwungenes `/en/`, **0 fremdsprachige Links** in der Shell),
  sowie die beiden Regressionssperren (kein Chat/HiHuman-Request, kein Garantie-Band).
  **Garantie-Guard bewusst praezise:** geprueft wird auf die CTA-Band-Formulierung
  (`garantierte Performance/Leistung`, `guaranteed performance`) in Kopf- und Fusszeile —
  **nicht** auf jedes Vorkommen von "Garantie", das im Fliesstext einer Serviceseite
  fachlich legitim ist.
  **Zweiter Anlauf beim ScrollToHash-Defekt.** Die PT06.4-Korrektur war unvollstaendig:
  sie hoerte auf, sobald der AKTUELLE Offset erfuellt war. Montierte die Kapitelleiste
  erst danach, blieb das Ziel beim Header-Rueckfall stehen. Aufgefallen ist das erst
  durch einen **zweiten Viewport** — bei 1280x720 lief es, bei 1440x900 nicht; ein
  Timing-Fehler, der sich als "funktioniert" tarnt. Der Sprung laesst jetzt erst los,
  wenn der Offset ueber mehrere Frames konstant ist, bricht bei jeder Nutzereingabe ab
  und hat 3s statt 1s Budget. Nachgemessen ueber **3 Viewports x 3 Anker: 9/9 sichtbar**.
  **Verifikation:** Typecheck gruen · Build gruen · Farb-Guard, DS-Changelog-Gate,
  Shell-i18n-Gate und Nav-Target-Gate gruen · Lint **128 Findings, unveraendert, 0 neue** ·
  **Unit/Component 165/165** · **Playwright 87/87** (55 + 32 neu) ·
  **SSR-Smoke 70/70** (10 Sprachen x 7 Shell-Routen) plus echte 404 und echter 301.
  CI hat jetzt **17 Steps**. `useSearch.ts`, `/api/chat` und die CSP **unveraendert**.
  **0 Commits.** Decision Locks **18/18**. **AP06-CLOSURE und AP07 nicht gestartet.**
- AP06-CLOSURE — Closure Gate `PASS`: `C06-01` bis `C06-40` geprueft, dazu die
  Navigations-Invarianten `NAV-01` bis `NAV-28`. Auf dem Closure-HEAD neu gemessen statt
  aus den PT-Reports uebernommen: Typecheck gruen · Build gruen · Unit/Component
  **165/165** (14 Dateien) · Playwright **87/87** · vier Guards gruen (`check:colors`,
  `check:ds-changelog`, `check:shell-i18n` 50x10, `check:nav-targets` 26 Ziele/33 Routen) ·
  **SSR-Smoke 100/100** (10 Sprachen x 10 Shell-Routen) plus 9/9 Diagnostik-Services,
  3/3 Epigenetik-Vertiefungen, 3/3 Legal und den Negativkontrollen `404` fuer
  `/de/diagnostics/sports` und `/de/diagnostics/epigenetics`. Laufzeitgeprueft am
  ausgelieferten HTML: **0** HiHuman/ChatWidget-Treffer (auch im gesamten Client-Bundle),
  **0** Garantie-/Performance-Band, **0** `/services*`-Links, **0** Consumer-Links in der
  Shell, 3 Epigenetik-Links und 0 `/diagnostics/epigenetics`, beide Social-Links extern
  mit `rel="noopener noreferrer"`, Suche und Sprachwahl gelabelt. Grenzen unveraendert
  bestaetigt: `useSearch.ts`, `server.ts` und `server/server.js` **0 Aenderungen**,
  `POST /api/chat` weiterhin vorhanden, HiHuman-Domains weiterhin in der CSP.
  **Keine neue konkurrierende Registry, kein zweiter Suchindex, keine zweite
  Consent-/IA-/Design-System-Wahrheit.** Drei Befunde offen dokumentiert und bewusst
  **nicht** in der Closure repariert (`AP06.md` §44): ein flaky Tastatur-Test
  (Hydrations-Rennen, isoliert 96/96 gruen), ein sachlich falscher Consumer-Kommentar in
  `App.tsx`, und die Praezisierung, dass `/de/services` clientseitig statt per 301
  umleitet. **0 Commits.** Decision Locks **18/18**. **AP07 nicht gestartet.**
- PT07.1 — Suchindex auf 35 aktive, route-validierte Ziele erweitert: 9/9 Services aus der
  kanonischen Datenquelle, 6/6 veröffentlichte Artikel über reale Slugs, Epigenetik-Hub plus drei
  Vertiefungsrouten und sechs Musterbefunde, Downloads/Events/strategische Seiten; `sports`,
  `/services*` und Future-Ziele absent. Search-Metadata und Result-Type-Labels 10/10, Guard in
  pre-commit/CI, Matrix Section A vollständig und vier ownergebundene DSI unverändert OPEN.
- PT07.2 — SearchModal auf den AP05-Dialog umgestellt und als benannter, fokussicherer,
  keyboard-operabler und mobiler Suchdialog umgesetzt. Acht lokalisierte Ergebnisgruppen, vier
  AP05-Zustände, polite Ergebnisansage, x10 UI-Copy und locale-aware Ergebnisnavigation sind durch
  12 SearchModal-Komponententests, den erweiterten Dialogtest und 5 Browsertests abgesichert;
  PT07.1-Index und Findability-Matrix unverändert erhalten.

## Current Invariants

<!-- Nur technische Invarianten, die dieser AP verbindlich gemacht hat und an denen spätere APs hängen.
     Product Decisions NICHT duplizieren — sie stehen in PROJECT-CONSTRAINTS.md.
     Contract-Inhalte NICHT duplizieren — nur die Contract-Datei referenzieren. -->

- Kanonischer Scope: genau ein Dokument — `building-docs/scope/MASTER-SCOPE.md`. Kein zweiter Master-Scope.
- Kanonisches Decision Record: `building-docs/DECISIONS.md` (deckungsgleich mit `PROJECT-CONSTRAINTS.md`).
  Product Decisions werden dort gelesen, nicht hier dupliziert.
- Änderungen an Scope oder bestätigten Entscheidungen laufen ausschließlich über
  `building-docs/SCOPE-CHANGELOG.md`; Repository-Evidenz allein ändert keinen Lock.
- Baseline `feat/home-leadmagnet@961f65d` ist gesperrt; `main@d0fdf29`, `redesign/preview@5673b61`
  und optional `feat/contact-joyful@ab373a3` sind ausschließlich selektive Quellen (Details:
  `DECISIONS.md` §2, `BRANCH-RECONCILIATION-MAP.md`).
- Kanonischer Delivery-/Prioritätsindex: `building-docs/RELAUNCH-BACKLOG.md`. Keine zweite Backlog-Datei.
- Gearbeitet wird nach **Welle -> Hard Barrier -> Priorität**, nicht nach aufsteigender AP-Nummer.
  Die AP-Nummer ist Scope-Struktur, keine Ausführungsreihenfolge.
- Hard Barriers `HB-01`-`HB-08` sind verbindlich serialisierend (Producer/Consumer siehe
  `RELAUNCH-BACKLOG.md` §4). Parallelisierung nur gemäß §5 dort.
- Backlog-Grenze aus `DEC-RL-010` / `DEC-RL-015` ist als P3 geschützt; Hochstufung nur über
  einen `ACCEPTED`-Eintrag in `SCOPE-CHANGELOG.md`.
- Kanonisches Risikoregister: `building-docs/RISK-REGISTER.md`. Keine zweite Risk-Datei.
  Risiko-IDs sind stabil; ein geschlossenes Risiko wird auf `CLOSED` gesetzt, nicht gelöscht.
- Kein Risiko darf eine bestätigte Product Decision als offen darstellen. `ACCEPTED` bedeutet
  bewusst getragen — nicht validiert, behoben oder technisch geschlossen.
- Owner-Rollen im Risikoregister sind fachliche Zuständigkeiten, **nicht** die formale
  Launch-Gate-Verantwortung. Letztere wird erst in PT00.4 verbindlich zugewiesen.
- Kanonischer Abnahmevertrag: `building-docs/RELEASE-ACCEPTANCE.md`. Keine zweite Release-/Gate-Datei.
- **Kanonischer SSR-/Rendering-Vertrag: `building-docs/RUNTIME-CONTRACT.md`** (AP02 PT02.1). Es gibt
  keinen zweiten SSR-/Rendering-Contract; spätere APs erweitern diesen oder gar keinen.
- **SSR ist der Standard für jede indexierbare Seite** (RT-38–RT-42); SSR ist nicht aufwärmabhängig
  (RT-40). Hydration ist deterministisch (RT-43–RT-48). Lazy Loading ist zulässig, verändert aber nie
  den semantischen Inhalt des initialen Response (RT-49–RT-53).
- **404 und Laufzeitfehler sind getrennte Antwortklassen** (RT-54–RT-60): fachlich nicht vorhanden → 404
  ohne Canonical/hreflang; technischer Fehler → 5xx, nie als 404 maskiert; eine Fehlergrenze ersetzt
  weder Route-NotFound noch Statuscode.
- **Genau ein kanonischer Head-/SEO-Pfad** (RT-61–RT-66); Consumer und Epigenetik laufen im normalen
  SSR-Vertrag, Consumer in allen 10 Sprachen (RT-67–RT-70).
- **Kanonischer Routing-/URL-/HTTP-Vertrag: `building-docs/ROUTING-CONTRACT.md`** (AP02 PT02.2). Es gibt
  keine zweite Routing-Wahrheit und keinen konkurrierenden Routing-Contract.
- **Es gibt genau eine kanonische Routing-Wahrheit** (R-24/R-25): App-Routen, Known Paths, Sitemap,
  Canonical/hreflang, Search, Redirects, Navigations-Linkziele und Route-Tests leiten daraus ab und
  pflegen keine eigene Liste existierender URLs. Ableitbarkeit ist verbindlich, ein bestimmtes
  Dateilayout nicht (R-26/R-29).
- **Route Registry ≠ Content-Datenbank** (R-28): gültige Slugs bleiben bei der fachlichen Datenquelle;
  jede dynamische Route benennt genau eine Slug-Quelle (R-33).
- **Existenz, Sitemap-Teilnahme, Search-Teilnahme und Navigationsplatzierung sind vier getrennte
  Eigenschaften** (R-40). „Nicht in der Sitemap = unbekannte Route" ist ausgeschlossen — heute ist genau
  das die Ist-Architektur (`RD-8`).
- **Route-Identität ist Locale + Pfadmuster + aufgelöste Parameter** (R-21); Query und Fragment gehören
  nicht dazu. Die Locale kommt ausschließlich aus der URL (R-18).
- **`/services*` ist seit PT10.1 eine echte serverseitige 301-Brücke** in einem Hop (R-38); nur reale
  Slugs aus `src/data/services.tsx` migrieren, unbekannte Slugs antworten 404; Redirect-Quellen sind
  keine kanonischen Seiten (R-37).
- **Kanonischer Content-/Asset-Vertrag: `building-docs/CONTENT-ASSET-CONTRACT.md`** (AP02 PT02.3).
  Er ergänzt `I18N-CONTRACT.md` (Sprachmenge, Parität) und `ROUTING-CONTRACT.md` (Route-Existenz) und
  ersetzt keinen von beiden.
- **Vier Content-Schichten mit getrennter Verantwortung** (CA-01): fachliche Identität · lokalisierte
  Texte · spezialisierte Content-Daten · statische Assets. Eine Information hat genau eine zuständige
  Schicht (CA-02).
- **Übersetzungsdateien führen keine fachliche Wahrheit** (CA-10): keine Slugs, Routen, Dateinamen, IDs
  oder Datumslogik. Strukturierte Werte bleiben strukturiert, die Darstellung entsteht aus
  Locale-Formatierung (CA-07).
- **Sprachabhängige Assets sind explizit modelliert** (CA-25–CA-29): stabile Asset-Identität, je Sprache
  eine deklarierte Datei oder ausdrückliche Sprachneutralität, Lücken maschinell erkennbar, **kein
  stiller Fremdsprach-Fallback**.
- **PUBLIC vs. GATED ist ein deklariertes Merkmal** (CA-30). **Eine unverlinkte Datei gilt nie als
  geschützt** (CA-31); ein Gate prüft eine Berechtigung, keine Herkunft (CA-32).
- **CMS ist keine Launch-Voraussetzung** (CA-39/CA-40, `DEC-RL-010`); die Architektur bleibt
  anschlussfähig, ohne ein CMS zu verlangen.
- **Kanonischer Lead-/Backend-Vertrag: vier Dokumente, ein Einstieg.** `LEAD-DATA-CONTRACT.md` §2.1 ist
  die Vertragslandkarte; sie sagt, welches der vier Dokumente welches Thema besitzt. Es gibt **kein**
  fünftes Lead-/Backend-Architekturdokument.
- **Persist-before-deliver ist verbindlich** (LD-01, API-01, LDV-02): eine Erfolgsantwort bestätigt die
  dauerhafte Annahme, nie den Erfolg eines externen Providers. **Mail-only ist ausgeschlossen**
  (`DEC-RL-009`).
- **Systemgrenzen** (LD-27): eigener Speicher ist System of Record; CRM und Mailprovider sind
  nachgelagert; **Browser-Speicher ist niemals Lead-Persistenz**; das Log ist Spur, nicht Zustand.
- **Idempotenz und Deduplication sind getrennt** (LD-28): technische Idempotenz ist Pflicht (fünf Ebenen
  A–E in `BACKEND-API-CONTRACT.md` §5.3), fachliche Deduplication ist eine journey-spezifische Strategie
  und darf legitime getrennte Anfragen nicht zusammenwerfen.
- **Aufbewahrungsfristen sind `TBD_OWNER_LEGAL`** (LD-29) — keine Frist wird architekturseitig erfunden,
  und unbegrenzte Haltung ist kein zulässiger Default.
- **Anbieterneutral** (LD-32/LD-33, CRM-02, DEP-56): Datenbank, Queue, CRM, Log-Senke, Monitoring und
  Secret-Manager sind offen; das Zielbild ist ohne diese Entscheidungen baubar.
- **Kanonischer Produktionsbetriebsvertrag: `building-docs/DEPLOYMENT-CONTRACT.md`** (AP02 PT02.5).
  Es gibt **genau einen** produktiven Deployment-Vertrag (DEP-02/DEP-54); kein zweiter Ops-Contract.
- **`REST-01` ist umgesetzt als Zielbild:** Docker/Compose, Reverse Proxy als öffentliche Grenze,
  Web/SSR und Backend/API containerisiert, privates Service-Netz (DEP-37), persistente Daten außerhalb
  des flüchtigen Layers (DEP-10), Backup **mit belegtem Restore** (DEP-17), Secrets außerhalb Repo und
  Image (DEP-31), anwendungsnahe Healthchecks je Dienst (DEP-46), Restart Policies (DEP-34),
  Monitoring (DEP-35), image-basiertes Rollback (DEP-22/DEP-26).
- **Startreihenfolge ist kein Bereitschaftsnachweis** (DEP-49); **Healthchecks erzeugen keine
  produktiven Nebenwirkungen und geben keine Secrets aus** (DEP-48).
- **Legacy ist keine produktive Wahrheit** (DEP-54): `vercel.json`, das statische SPA-`nginx.conf` und
  `scripts/prerender.mjs` überschreiben `REST-01` nicht; eine SPA-Proxy-Konfiguration darf die
  SSR-Laufzeit nie ersetzen (DEP-45). Bereinigung bleibt **AP28 PT28.7**.
- **Docker/Compose bleibt der Produktionsstandard** (DEP-55) — keine Cluster-, Blue-Green- oder
  Multi-Region-Pflicht wird erfunden.
- **Architecture baseline complete (AP02 Closure PASS).** Die fünf Zielarchitekturen sind kanonisch
  dokumentiert, untereinander konsistent und owner-fähig:
  SSR/rendering `RUNTIME-CONTRACT.md` (RT-38–RT-70) · routing/route-registry `ROUTING-CONTRACT.md`
  (R-17–R-53) · content/assets `CONTENT-ASSET-CONTRACT.md` (CA-01–CA-40) · lead/backend
  `LEAD-DATA-CONTRACT.md` §2.1 als Einstieg mit `BACKEND-API-CONTRACT.md` (API-21–API-23),
  `LEAD-DELIVERY-CONTRACT.md`, `CRM-INTEGRATION.md` und LD-27–LD-33 · production/deployment
  `DEPLOYMENT-CONTRACT.md` (DEP-37–DEP-57).
- **Kanonisches IA-Artefakt: `building-docs/IA-INVENTORY.md`** (AP03 PT03.1). Es gibt genau eines;
  es ist **IA-Wahrheit, keine zweite Routing-Wahrheit** (`AP03.md` §5.3). Pfade, Locale-Policy und
  Status bleiben `ROUTING-CONTRACT.md`.
- **Epigenetik ist im Inventar eine eigenständige Geschäftssäule** (IA-08); die heutige
  Navigationsunterordnung unter Diagnostik ist Debt `IAD-02`, nicht Ziel.
- **Consumer ist im Inventar dreimal 10 Locales und indexierbar** (IA-10/IA-11); der heutige
  `/en/`-Zwang ist Debt `IAD-01`.
- **Seitentyp-Taxonomie ist verbindlich** (`IA-INVENTORY.md` §8.1): zehn primäre Typen `T1`–`T10`;
  jede logische Inhaltsseite trägt **genau einen** (§8.4). Redirect Sources, 404 und technische Pfade
  erhalten **keinen** Inhalts-Seitentyp (§8.5).
- **CTA-Rollen sind kontrolliert** (§8.3): der allgemeine B2B-Sales-Weg ist `QUOTE_REQUEST` =
  **„Angebot anfragen"** (`DEC-RL-013`); Consumer ist `ORDER`, Support ist `SUPPORT_REQUEST` und
  **kein Sales-Lead**, Epigenetik ist `EPIGENETICS_INQUIRY`, das Gate ist `GATE_SUBMIT`, Legal ist
  `NONE`.
- **Public und gated Ressourcen sind getrennte Rollen** (`public-resource` vs. `gated-lead-magnet`,
  §8.1/§8.4); mindestens eine Secondary Conversion ist IA-seitig vorgesehen (`IA-15`, P-17).
- **Rollenquellen:** **§8.4** für Seitentyp, Zielgruppe, Aufgabe und CTA · **§10.15** für Main Nav,
  Footer, Search, Breadcrumb, ChapterNav, Direct/SEO-Entry und Crosslink · §4 bleibt die Inventarsicht.
- **Sieben Kernjourneys sind verbindlich** (`IA-INVENTORY.md` §9): jede Lead-Journey endet im
  persistenten Lead-Modell mit CRM-Handoff (`DEC-RL-009`), kein Journey-Schritt setzt Tracking vor
  Consent voraus, kein Chat ist Journey-Station.
- **Navigation ≠ Route Registry ≠ Sitemap ≠ Search** (§10.1): vier getrennte Mengen mit eigenen
  Wahrheitsquellen; aus einer folgt keine andere.
- **Epigenetik erhält einen eigenen Hauptnavigationspunkt** (`IA-09`, §10.5); Diagnostik bleibt davon
  getrennt und modelliert Epigenetik nicht als zehnten Service.
- **Consumer ist bewusst nicht in der B2B-Hauptnavigation** (`IA-12`), aber über Footer, Search,
  organische Suche und kontextuelle Crosslinks in **vier** benannten Kanälen auffindbar.
- **Breadcrumbs sind fachlich, nicht URL-abgeleitet** (`IA-18`, §10.10); Consumer trägt bewusst
  **keinen** sichtbaren Breadcrumb.
- **Alle 25 IA-Invarianten aus `AP03.md` §10 sind adressiert**; keine offene Klassifikation.
- **`ARCHITECTURE BASELINE COMPLETE` heißt nicht launch-ready.** AP02 hat nichts implementiert: kein
  Routing, keine Lead-Plattform, kein Docker-Zielstack, kein Consumer × 10, keine SEO-Umsetzung, keine
  Consent-Reparatur. Alle 12 Launch-Gates stehen unverändert auf `NOT_RUN`.
- **Eigentümer-AP (liefert) ≠ Accountable Owner Role (nimmt ab).** Wer liefert, nimmt nicht ab.
- Technische Gate-Kriterien stehen in `MASTER-SCOPE.md` §8 und `QUALITY-GATES.md` §12 und werden in
  `RELEASE-ACCEPTANCE.md` nur referenziert, nicht dupliziert.
- Ergebnissemantik verbindlich: `NOT_RUN` (Standard) · `PASS` · `FAIL` · `BLOCKED`. Ein Gate ohne
  Nachweis gilt als nicht erfüllt (`QUALITY-GATES.md` QG-15); ein `BLOCKED` wird nie zu `PASS` umgedeutet.
- Waiver verschiebt die Erfüllung einer gültigen Anforderung; ein Scope Change ändert die Anforderung
  und läuft ausschließlich über `SCOPE-CHANGELOG.md`.

## Files Changed by Current AP

**AP25 PT25.3 — Bilder und LCP-Medien (2026-09-14):**

- `src/components/ui/ResponsivePicture.tsx` (neu), `src/assets/articleImages.ts` — responsive AVIF/WebP-Quellen
- `src/pages/ArticlePage.tsx`, `src/pages/ArticlesIndexPage.tsx`, `src/components/ui/BlogCard.tsx`, `src/components/sections/BlogSection.tsx`, `src/components/sections/DiagnosticsRelatedArticlesSection.tsx`, `src/pages/VitaminD3SprayPage.tsx`
- `src/assets/{green,homeclinic,makemoney,Testbild1,VITAMIND_D3_SPRAY}-<Breite>w.{avif,webp}` — 24 neue Bilddateien, Originale unveraendert
- `scripts/build-article-images.mjs`, `scripts/check-article-images.mjs` (neu), `package.json` (2 Skripte)
- `scripts/perf/image-inventory.mjs` (neu), `scripts/perf/cls-warm-repro.mjs` (Blockier-Optionen), `scripts/perf/variant-compare.mjs` (unveraendert seit PT25.2)
- `e2e/pt25.3.config.ts`, `e2e/pt25.3.spec.ts` (neu)
- `building-docs/PERFORMANCE-CONTRACT.md` §27, diese State-Datei

**AP25 PT25.2 — Rendering, SSR und Hydration (2026-09-14):**

- `src/i18n.ts`, `src/i18n.server.ts`, `src/i18n.client.ts`, `src/entry-server.tsx`, `src/entry-client.tsx`, `server.ts` — i18n-Zustand SSR → Client, SSR-Warm-up
- `src/App.tsx`, `vite.config.ts` (nur Kommentar) — Consumer lazy, Musterbefund `loadRoute`
- `src/content/befunde/model.ts`, `src/pages/musterbefund/*.tsx` (6), `src/pages/MusterbefundPage.tsx` (Prop-Typ) — Befunde je Sprache
- `scripts/check-befunde.ts`, `building-docs/BEFUNDE-CONTRACT.md` — Guard/Vertrag fuer `loadBefundFamily`
- `e2e/pt25.2.config.ts`, `e2e/pt25.2.spec.ts` — neu; `e2e/pt25.1.*` nur parametrisiert
- `scripts/perf/{ssr-render-cost,cold-start-ttfb,ttfb-interleaved,gzip-proxy,variant-compare}.mjs` — neu; `bundle-report.mjs` korrigiert
- `building-docs/PERFORMANCE-CONTRACT.md` §26, diese State-Datei

**AP25 PT25.1 — Performance-Baseline (2026-09-14, kein Produktcode):**

- `building-docs/PERFORMANCE-CONTRACT.md` — neu: Baseline, Routenmatrix, Bottlenecks PERF-B01..B15, Write Sets
- `scripts/perf/routes.mjs`, `http-matrix.mjs`, `lighthouse-matrix.mjs`, `bundle-report.mjs`,
  `chunk-attribution.mjs`, `baseline-tables.mjs`, `cls-warm-repro.mjs` — neu: reproduzierbare Messwerkzeuge
- `e2e/pt25.1.config.ts`, `e2e/pt25.1.spec.ts` — neu: Browser-Collector + Mess-Integritaet
- `package.json` — nur Skripte `perf:build`, `perf:bundle`, `perf:http`, `perf:lighthouse`, `perf:collect`
- diese State-Datei

**AP18-CLOSURE — unabhängige Reverification:**

- `e2e/ap18-fixed-clock.cjs`, `e2e/ap18-closure-boundary.spec.ts`,
  `e2e/ap18-closure.config.ts` — ausschließlich testseitige Fixed-Clock-Production-SSR-/Hydration-
  Matrix über zehn reale Boundary-Zeitpunkte; keine Produktzeit oder Eventdaten werden überschrieben
- `building-docs/EVENTS-CONTRACT.md`, diese State-Datei — unabhängige 40/40-EVT-, 50/50-C18-,
  Quality-, False-ready-, Scope- und serieller AP19-Handoff-Evidenz

**PT15.4 — Claims und regulatorische Leitplanken:**

- `scripts/check-epigenetics-claim-contract.mjs` — x10 Pflichttext-/Quellen-, 60-Report-,
  Claim-/CE-/Preis-/Turnaround-/Schema- und verlinkte-Asset-Matrix mit negativen Hard-Failure-Tests
- `e2e/epigenetics-claims-regulatory.spec.ts` — x10 Production-SSR-Sichtbarkeit,
  Schema-/Social-Parität sowie repräsentative Responsive-/Axe-Evidenz
- `building-docs/EPIGENETICS-CONTRACT.md`, diese State-Datei — PT15.4 Claim-/Regulatory-Evidence und
  serieller Handoff ausschließlich auf PT15.5

**PT15.3 — Panels und Musterbefunde:**

- `src/lib/epigeneticsContext.ts`, `src/pages/EpigeneticsPage.tsx`,
  `src/components/sections/EpigeneticsPanels.tsx`, `src/pages/MusterbefundPage.tsx` — validierter,
  teilbarer `panel`-/`focus`-Kontext über die bestehenden Hub-/Report-/Contact-Routen
- `src/lib/epigeneticsContext.test.ts`, `e2e/epigenetics-panels-context.spec.ts`,
  `e2e/findability.spec.ts`, `scripts/check-internal-findability.ts` — URL-Serialisierung,
  6×10-HTTP, Reload/Handoff, Fremdwert-, Lazy-Payload-, Axe-/Responsive- und Findability-Evidenz
- `building-docs/EPIGENETICS-CONTRACT.md`, diese State-Datei — PT15.3 Matrix und serieller Handoff

**PT15.2 — Vertiefungsseiten importieren und integrieren:**

- `src/components/epigenetics/EpiSubpage.tsx`, `src/components/epigenetics/tokens.ts` — gemeinsame
  Deep-Page-Shell an Registry-IDs gebunden, Pfad-Duplikate und falsche EN-Fallback-Semantik entfernt
- `src/pages/Epigenetics{Basics,Evidence,Docs}Page.tsx` — Registry-Pfadprops entfernt,
  Studienlage-Assetsprachhinweis ergänzt und PDF-Metadatenkontrast mit bestehendem Token gehärtet
- `e2e/epigenetics-deep-pages.spec.ts` — 3×10 HTTP-/i18n-/SEO-/Sitemap-/Search-/Link-Matrix,
  Unknown-Slug-404 sowie repräsentative Keyboard-/Overflow-/Axe-Gates
- `building-docs/EPIGENETICS-CONTRACT.md`, diese State-Datei — PT15.2 Evidence und serieller Handoff

**PT13.9 — Hormon-Tests:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges
  Hormon-Tests-`detail`-Modell x10 mit Kontext-Hero, Einsatzkontexten, Auswahlfragen, TSH/AMH,
  Messablauf, sicherer FAQ, CTA-/Disclaimer- und SEO-Copy
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,hormon-tests}.spec.ts` — x10 Datenmodell,
  HTTP/SSR/SEO/Schema/CTA, Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Hormon-Tests-Evidence,
  `SD13-09` resolved und serieller Handoff ausschließlich auf PT13.10

**PT13.8 — Stoffwechsel & Herz:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges
  Stoffwechsel-/Herz-`detail`-Modell x10 mit Kontext-Hero, Einsatzkontexten, Auswahlfragen, drei
  belegten Messwerten, Monitoring-Ablauf, sicherer FAQ, CTA-/Disclaimer- und SEO-Copy
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,stoffwechsel-herz}.spec.ts` — x10 Datenmodell,
  HTTP/SSR/SEO/Schema/CTA, Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Stoffwechsel-/Herz-Evidence,
  `SD13-08` resolved und serieller Handoff ausschließlich auf PT13.9

**PT13.7 — Infektion & Entzündung:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges
  Infektion-/Entzündung-`detail`-Modell x10 mit Marker-/Kontext-Hero, Versorgungskontexten,
  Auswahlfragen, vier belegten Markern, Messablauf, sicherer FAQ, CTA-/Disclaimer- und SEO-Copy
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,infektion-entzuendung}.spec.ts` — x10 Datenmodell,
  HTTP/SSR/SEO/Schema/CTA/Artikel, Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Infektion-/Entzündung-Evidence,
  `SD13-07` resolved und serieller Handoff ausschließlich auf PT13.8

**PT13.6 — Präventions-Checks:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges
  Präventions-Checks-`detail`-Modell x10 mit Informationsbasis-Hero, Einsatzkontexten, Auswahlfragen,
  sechs belegten Messwerten, Check-Ablauf, sicherer FAQ, CTA-/Disclaimer- und SEO-Copy
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,praeventions-checks}.spec.ts` — x10 Datenmodell,
  HTTP/SSR/SEO/Schema/CTA/Artikel, Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Präventions-Evidence,
  `SD13-06` resolved und serieller Handoff ausschließlich auf PT13.7

**PT13.5 — POC-Systemlösungen:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges POC-`detail`-Modell
  x10 mit System-/Workflow-Hero, Einsatzkontexten, Auswahlfragen, vier Systembausteinen,
  Einführungsablauf, sicherer FAQ, Crosslink-/CTA-/Disclaimer- und SEO-Copy
- `src/data/services.tsx` — minimaler Registry-vermittelter IglooPro-Kontextlink und strukturierter
  Hero-Title-Consumer am kanonischen POC-Service-Record; keine lokale Route Map oder Service-SSOT
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,poc-systemloesungen}.spec.ts` — x10 Datenmodell,
  HTTP/SSR/SEO/Schema/CTA/Artikel/Crosslink, Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — POC Evidence, `SD13-05` resolved
  und serieller Handoff ausschließlich auf PT13.6

**PT13.4 — Longevity:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges Longevity-`detail`-
  Modell x10 mit präventivem Hero, Verlaufs-Einordnung, Zielgruppen, Fragen, fünf bestehenden
  Messwerten, Monitoring, sicherer FAQ, Crosslink-/CTA-/Disclaimer- und SEO-Copy
- `src/types/models.ts`, `src/data/serviceDetail.ts`, `src/data/services.tsx` — generische
  Registry-Crosslink-Unterstützung um die bereits kanonische Epigenetik-Route erweitert und am
  Longevity-Service-Record projiziert; keine lokale Route Map oder neue Service-SSOT
- `src/data/serviceDetail.test.ts`, `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,longevity}.spec.ts` — x10 Datenmodell,
  HTTP/SSR/SEO/Schema/CTA/Artikel/Crosslink, Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Longevity Evidence, `SD13-04`
  resolved und serieller Handoff ausschließlich auf PT13.5

**PT13.3 — Beauty:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges Beauty-`detail`-
  Modell x10 mit eigenständigem Hero, Einordnung, Zielgruppen, Fragen, vier bestehenden Messwerten,
  Workflow, sicherer FAQ, Crosslink-/CTA-/Disclaimer- und SEO-Copy
- `src/data/services.tsx` — minimaler Registry-vermittelter IglooPro-Kontextlink am kanonischen
  Beauty-Service-Record; keine lokale Route Map oder neue Service-SSOT
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,beauty}.spec.ts` — x10 Datenmodell, HTTP/SSR/SEO/Schema/CTA/Crosslink,
  Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Beauty Evidence, `SD13-03`
  resolved und serieller Handoff ausschließlich auf PT13.4

**PT13.2 — Dental:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — vollständiges Dental-`detail`-
  Modell x10 mit eigenständigem Hero, Einordnung, Zielgruppen, Fragen, vier bestehenden Parametern,
  Workflow, sicherer FAQ, Crosslink-/CTA-/Disclaimer- und SEO-Copy
- `src/components/service-detail/useServiceDetailViewModel.tsx`, `src/data/serviceDetail.ts`,
  `src/data/services.tsx`, `src/types/models.ts` — generische strukturierte Slot-Projektion,
  Dental-RichContent-Unterdrückung und Registry-Auflösung für reale Article-/Implantology-/IglooPro-
  Ziele ohne lokale Route Map oder Dental-Slug-Switch
- `src/components/service-detail/ServiceDetailTemplate.test.tsx`,
  `e2e/service-detail-{template,dental}.spec.ts` — x10 Datenmodell, HTTP/SSR/SEO/Schema/CTA/Crosslink,
  Claim-, H1-, Focus- und Responsive-Evidenz
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, diese State-Datei — Dental Evidence, `SD13-02`
  resolved und serieller Handoff ausschließlich auf PT13.3

**PT13.1 — gemeinsames Service-Template:**

- `src/data/serviceDetail.ts`, `src/data/serviceDetail.test.ts`, `src/data/services.tsx`,
  `src/types/models.ts` — kanonische 9-Service-/Registry-Projektion, minimale Template-Metadaten und
  reproduzierbarer 9/9-/GENERAL_SALES-Vertrag ohne zweite SSOT
- `src/components/service-detail/**`, `src/pages/ServicePage.tsx`,
  `src/components/sections/SubpageHero.tsx`, `src/components/sections/PageSidebar.tsx` — kleine Page-/
  Hero-/Section-/Workflow-/Proof-/FAQ-/CTA-/404-Komponenten, typisiertes optionales View-Model,
  dünne Slug-Composition und Registry-projizierte Sidebar-Ziele
- `e2e/service-detail-template.spec.ts` — drei reale Varianten, x10 Fixture, FAQ/Schema, H1/
  Breadcrumb/CTA, Canonical, Legacy-Link- und Responsive-Smokes
- `building-docs/SERVICE-DETAIL-CONTRACT.md`, `building-docs/CONTEXT-INDEX.md`, diese State-Datei —
  Template-/Daten-/Ownervertrag und serieller Handoff ausschließlich auf PT13.2

**AP12-CLOSURE — unabhängiger Paket-Gate:**

- `e2e/diagnostics-closure.spec.ts` — aktuelle x10-, 90-Service-, SEO-, Viewport-, CLS-, Axe-,
  Keyboard-, History- und Locale-Closure-Matrix gegen den Production-SSR-Server
- `src/components/ui/Breadcrumbs.tsx`, `src/components/sections/DiagnosticsHero.tsx` — kleine
  Closure-eigene Kontrast-/Tokenkorrekturen am sichtbaren Diagnostics-Hero ohne neue Design- oder
  Routinglogik
- `building-docs/DIAGNOSTICS-HUB-CONTRACT.md`, `building-docs/state/AP-STATE.md` — 40/40 HUB-,
  50/50 C12-, Risiko-/False-ready-/Production-Evidenz und State-Transition auf `COMPLETE`; keine
  Publication und kein AP13-Start

**PT12.5 — SEO & interne Links:**

- `src/pages/ServicesOverviewPage.tsx`, `src/components/sections/DiagnosticsRelatedArticlesSection.tsx`,
  `src/data/diagnosticsHub.ts` — x10 Hub-Metadaten/Social-Asset, localized Breadcrumb and eine
  Registry-/Article-source-validierte Related-Knowledge-Projektion mit drei realen Publikationen
- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — spezifische claim-safe Hub-SEO-,
  Social-Alt- und Related-Knowledge-Copy in allen zehn Locales
- `src/data/diagnosticsHub.test.tsx`, `e2e/diagnostics-seo-integration.spec.ts` — Source-/Registry-
  Konsistenz, x10 SEO/Canonical/hreflang/Structured Data, Sitemap/Inlinks, Deep Links, Keyboard und
  Responsive-Matrix
- `building-docs/DIAGNOSTICS-HUB-CONTRACT.md`, `building-docs/state/AP-STATE.md` — PT12.5-Evidenz,
  ehrliche AP23-Consent-Grenze und serieller Handoff ausschließlich auf AP12-CLOSURE

**PT10.4 — HTTP-Status-Regression:**

- `src/routing/routeRegistry.ts`, `src/routing/routeRegistry.test.ts` — sichere, aus den dynamischen
  Families abgeleitete unbekannte 404-Testfälle als Teil derselben kanonischen Testmatrix
- `e2e/url-smoke.spec.ts` — G2/G9: vollständige 43×10-200-Matrix, systematische statische/dynamische
  und intentional 404, 404-SEO/Sitemap/Soft-404, alle Redirect-Quellen, Ein-Hop-Ziele und enger
  Headervertrag
- `package.json`, `.github/workflows/ci.yml` — kanonischer `check:http-status`-Befehl und reale
  Ausführung nach Production Build im unabhängigen AP10-Routing-CI-Job
- `building-docs/ROUTING-CONTRACT.md`, `building-docs/state/AP-STATE.md` — aktuelle G2/G9-/Matrix-/
  CI-Evidenz und serieller Handoff ausschließlich auf AP10-CLOSURE

**PT10.3 — Route Registry / Known Paths:**

- `src/routing/routeRegistry.ts`, `src/routing/index.ts` — zentrale typisierte Registry,
  dynamische Source-Adapter, konkrete Known-Path-/Sitemap-/Search-/Redirect-/Testmatrix-Ableitungen
- `src/App.tsx`, `server.ts` — Registry-getriebene App-Routen, Known Paths und Redirect-Ausführung;
  exhaustive Komponentenbindung erhält Lazy-/Shell-Architektur
- `src/components/seo/sitemap.ts`, `sitemapGuard.ts`, `SEOHead.tsx`, `seoRouteSource.ts`,
  `scripts/check-seo.ts` — Sitemap-/G3-/SEO-Registry-Integration ohne zweite Meta-Plattform
- `src/hooks/useSearch.ts`, `scripts/check-search-index.ts` — Search-Pfade/Eligibility aus der
  Registry; Search-Copy/Typ/Gewichtung bleiben eigene Metadaten
- `scripts/check-route-registry.ts`, `scripts/check-nav-targets.mjs`, `package.json`,
  `.github/workflows/ci.yml` — kanonischer G1 inklusive Navigation und reale CI-Aktivierung
- `scripts/prerender.mjs` — obsolete Route-Liste entfernt; fail-fast
  `LEGACY_NON_AUTHORITATIVE`/disabled
- `src/routing/routeRegistry.test.ts`, `legacyRedirects.test.ts`, `e2e/url-smoke.spec.ts` —
  Registry-Parität, dynamische Sources, Redirect Targets und Registry-generierte 200/301/404-Matrix
- `building-docs/ROUTING-CONTRACT.md`, `building-docs/SEO-CONTRACT.md`,
  `building-docs/state/AP-STATE.md` — Schema/Consumer/G1/CI/Mirror-Elimination, DG09-01 `RESOLVED` und
  serieller Handoff ausschließlich auf PT10.4

**PT10.2 — Alt-URL-Migration:**

- `src/routing/legacyRedirects.ts` — kleine typisierte Redirect-Map aus Primäraliasen und realen
  Article-/Service-Daten; explizite intentional-404-Kandidaten; keine Route Registry
- `server.ts` — neue Map als aktive locale-/query-treue 301-Quelle; Directory-Redirect des statischen
  `/downloads/`-Assetordners deaktiviert, damit die gleichnamige Seite ohne Slash-Kette direkt
  canonicalisiert; reale Dateien bleiben direkt auslieferbar
- `src/components/seo/sitemapGuard.ts` — alle aktuell bekannten Redirect-Quellen aus derselben Map von
  der Sitemap ausgeschlossen
- `src/routing/legacyRedirects.test.ts`, `e2e/url-smoke.spec.ts` — Datenparität, Alt-Katalog-
  Klassifikation, AP29-Handoff, x10 Status/Target/Hop/Query/Locale, intentional 404 und Altanker gegated
- `building-docs/ROUTING-CONTRACT.md`, `building-docs/state/AP-STATE.md` — vollständige aktuelle Map,
  vier Statusklassen, Quellenevidenz, AP29-Handoff und serieller Handoff ausschließlich auf PT10.3

**PT10.1 — Redirects absichern:**

- `server.ts` — direkte permanente GET-/HEAD-Redirects für bekannte unpräfixierte Pfade,
  `/services*`, `/agb` und S3-Alias; Service-Slugs aus realer Datenquelle validiert; Query-Erhalt;
  unbekannte unpräfixierte Pfade und Legacy-Service-Slugs direkte 404 statt 301→404
- `src/App.tsx` — historische `/services*`-`Navigate`-/`ServicesRedirect`-Brücke entfernt
- `e2e/url-smoke.spec.ts` — exakte Status-/Location-/Query-/Hop-/Target- und x10-Spezialseiten-Gates
- `building-docs/ROUTING-CONTRACT.md`, `building-docs/state/AP-STATE.md` — initialer operativer
  Redirect-Vertrag, Evidenz und serieller Handoff ausschließlich auf PT10.2

**AP09-CLOSURE — unabhängiger Paket-Gate:**

- `.github/workflows/ci.yml` — bestehende AP09-G3-/SEO-Runtime-Schritte in einen unabhängigen
  `AP09 SEO gates`-Job verschoben, damit sie trotz separat harter globaler Lint-/Format-Baseline real
  laufen; keine Gate-Semantik abgeschwächt
- `building-docs/SEO-CONTRACT.md` — aktuelle Closure-Evidenz für Git/CI, 400 indexierbare und 30
  noindex Locale-URLs, 390-URL-Sitemap-/SSR-Audit, vier 404-Fälle, 15 Seitentypen, Robots,
  `C09` 50/50, SEO-Invarianten 40/40 und Risikoklassifikation
- `building-docs/state/AP-STATE.md` — AP09 `COMPLETE`, Closure `PASS`, DG09-01 ownergebunden erhalten
  und serieller Handoff auf AP10 `NOT STARTED`

**PT09.5 — Robots/Bot-Policy und Meta-Qualität:**

- `public/robots.txt` — 39 bestehende spezifische Bots intent-treu in Search-, Social- und AI-Gruppen
  konsolidiert; `/api` gruppenübergreifend disallowed, renderkritische Assets/Locales und Consumer
  crawlbar, produktive Sitemap-Direktive
- `scripts/check-meta-descriptions.mjs`, `scripts/check-seo.ts`, `package.json` — bestehenden
  `check:seo`-Pfad um x10 Meta-Coverage, Duplicate-/Copy-/Placeholder-Heuristik, Robots-Syntax und
  effektive Bot-Regeln, Consumer Crawlability sowie produktiven Host-Sweep erweitert
- `e2e/seo-head.spec.ts`, `e2e/sitemap.spec.ts` — CI-aktive robots/Asset-Smokes und vollständige
  390-URL-Runtime-Matrix für Title, Description, OG-/Twitter-Alt, Host und Sprachkopie
- `building-docs/SEO-CONTRACT.md`, `building-docs/state/AP-STATE.md` — PT09.5-Vertrag, Evidence und
  serieller Handoff ausschließlich auf AP09-CLOSURE

**PT09.4 — Structured Data / JSON-LD Coverage und Claim Safety:**

- `src/components/seo/{structuredData.ts,SEOHead.tsx,index.ts}` — eine kanonische Builder-,
  Validierungs- und Serialisierungsschicht; konsistente Organization/WebSite-Entity, locale-aware
  Breadcrumb/Product/FAQ/Article/Service/Event-Schemas; keine Review-/LocalBusiness-/SearchAction-
  oder erfundenen Commercial-Felder
- `src/pages/{HomePage,ContactPage,SupportPage,IglooProPage,ServicePage,EventsPage,
ArticlePage,S3LeitliniePage,VitaminD3ImplantologyPage,VitaminD3SprayPage,EpigeneticsPage}.tsx`,
  `src/components/epigenetics/EpiSubpage.tsx`, `src/pages/consumer/{SprayPage,MaskPage,DuoPage}.tsx` —
  bestehende Call-Sites auf reale Locale-/Content-/Asset-Wahrheit umgestellt; sichtbare FAQs und
  reale Hierarchien wiederverwendet; unbelegtes HowTo/Testimonial-Review entfernt
- `src/components/seo/structuredData.test.ts`, `scripts/check-seo.ts`, `e2e/seo-head.spec.ts` —
  Structured-Data-Unit-Vertrag, bestehender G3 erweitert und CI-aktive repräsentative SSR-Coverage
- `building-docs/SEO-CONTRACT.md`, `building-docs/state/AP-STATE.md` — Schema Coverage Matrix,
  Claim-Safety-Evidence und serieller Handoff auf PT09.5

**PT09.3 — Consumer SEO / 3×10 Indexability und Social Meta:**

- `src/pages/consumer/{SprayPage,MaskPage,DuoPage}.tsx` — locale-aware produktspezifisches OG/Twitter,
  reale Hero-Assets, lokale Alt-Texte und sichtbare-truth-konformes Product JSON-LD
- `src/components/seo/{SEOHead.tsx,structuredData.ts,index.ts}` — expliziter Social-Alt und reale
  Bildmaße; minimaler Product-Builder ohne erfundene Commercial-/Review-Felder
- `src/components/seo/{SEOHead.test.tsx,structuredData.test.ts}`, `scripts/check-seo.ts`,
  `e2e/seo-head.spec.ts` — Unit, erweiterter bestehender G3 und CI-aktive 30-Fälle-SSR-Matrix inklusive
  Canonical/hreflang/Sitemap/robots/Social/Schema/Asset/Inlink-Nachweis
- `building-docs/SEO-CONTRACT.md`, `building-docs/state/AP-STATE.md` — Consumer-Matrix, Hub-Entscheid,
  Asset-/Owner-Safe-State und serieller Handoff auf PT09.4

**PT09.2 — Sitemap / G3 SEO Artifact Coverage:**

- `src/components/seo/sitemap.ts`, `server.ts` — bestehenden Sitemap-Spiegel in testbare AP09-
  Adaptergrenze überführt; 39 Families/390 x10-URLs; dynamische Services, Articles und Befunde aus
  ihren realen Datenquellen; Legal/noindex und Redirect Sources ausgeschlossen; Article-`lastmod`
  aus Publikationsdatum, sonst bewusst weggelassen
- `src/components/seo/sitemapGuard.ts`, `scripts/check-seo.ts`,
  `src/components/seo/sitemap.test.ts`, `e2e/sitemap.spec.ts` — kanonischer G3, Hard-Failure-
  Self-Test, XML-/Coverage-/Indexability-Unit-Regression und 390-Ziele-Production-SSR-Test
- `package.json`, `package-lock.json`, `.github/workflows/ci.yml` — `saxes` als direkter XML-Parser,
  stabiler `check:seo`-Befehl, TSX-Start mit Projekt-TSConfig und G3-Struktur-/Runtime-CI-Schritte
- `building-docs/SEO-CONTRACT.md`, `building-docs/state/AP-STATE.md` — PT09.2-Evidence, DG09-01
  unverändert ownergebunden, Next PT09.3

**PT09.1 — SEOHead-Konsolidierung / 404-Safety:**

- `src/components/seo/SEOHead.tsx` — explizite Indexability-Semantik, eindeutiger Brand-Suffix,
  Public-Host-guarded Canonical-/Image-Ausgabe, x10-/x-default-Ableitung, keine Alternate-Claims für
  nicht indexierbare States, keine valid-page URL-Claims auf 404
- `src/components/seo/seoRouteSource.ts`, `src/components/seo/index.ts` — pfadlistenfreie AP09-
  URL-/Locale-Adaptergrenze und Exporte; keine Route Registry
- `server.ts` — minimaler begrenzter Head-Render-Retry bei leerem erstem Lazy-Helmet-Title; bestehender
  `NOT_FOUND_MARKER`, Known-Path- und HTTP-Status-Vertrag unverändert
- `src/components/seo/SEOHead.test.tsx`, `e2e/seo-head.spec.ts` — Unit-/Production-SSR-Regression für
  Title/Description/Robots/Canonical, x10-hreflang, x-default, Self-Reference, OG/Twitter, Overrides,
  Consumer/S3/Implantology und echte 404
- `building-docs/SEO-CONTRACT.md` — kanonischer AP09-Regel-/Evidence-Stand inklusive DG09-01
- `building-docs/state/AP-STATE.md` — AP09 IN_PROGRESS, PT09.1 PASS, Next PT09.2

**PT07.1 — produktiver Suchindex, Route- und Metadaten-Guard:**

- `src/hooks/useSearch.ts` — manuellen Search-Spiegel auf 35 route-validierte Ziele erweitert;
  Services/Artikel aus ihren kanonischen Datenquellen; `sports` entfernt; Matching und Priorität
  konsolidiert; acht semantische Result Types vorbereitet
- `src/hooks/useSearch.test.ts` — 5 Unit-Tests für Service-/Artikel-/Epigenetik-Coverage,
  Slug-Integrität, No-Legacy/No-Sports und Matching
- `src/components/ui/SearchModal.tsx` — bestehende Rohtyp-Ausgabe auf das x10 `typeLabel` des Index
  umgestellt; keine PT07.2-Dialog-/UX-Arbeit
- `scripts/check-search-index.ts` — Ziel-, Source-, Matrix-, x10- und Negativkontroll-Guard
- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/common.json` — ausschließlich AP07-eigene
  Search-Metadaten und Result-Type-Labels; keine Body-Lokalisierung
- `package.json`, `lefthook.yml`, `.github/workflows/ci.yml` — Search-Guard verankert
- `building-docs/AP07-FINDABILITY-MATRIX.md` — Section A vollständig; Section C `DSI-01`–`DSI-04`
- `building-docs/state/AP-STATE.md` — Handoff auf PT07.2

**PT07.2 — zugänglicher SearchModal:**

- `src/components/ui/SearchModal.tsx` — auf den AP05-Dialog umgestellt; zugängliches Suchfeld,
  gruppierte Treffer, vier Zustände, Live-Ansage, robuste Keyboard-/Mobile-Navigation
- `src/components/ui/SearchModal.test.tsx`, `e2e/search-modal.spec.ts` — Component- und Browser-
  Regressionen für Semantik, Fokus, Tastatur, Zustände, Navigation, 390 px und Reduced Motion
- `src/components/ui/Dialog.tsx`, `src/components/ui/Dialog.test.tsx` — kleine generische
  `initialFocusRef`-Erweiterung des bestehenden AP05-Patterns; keine zweite Dialog-SSOT
- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/common.json` — ausschließlich SearchModal-eigene
  UI-Copy x10; keine Body-Lokalisierung und kein i18n-Core-Umbau
- `scripts/check-search-index.ts` — x10-Guard um SearchModal-UI-Keys erweitert
- `.github/workflows/ci.yml` — SearchModal-Browsertest als eigener CI-Schritt
- `building-docs/state/AP-STATE.md` — Handoff auf PT07.3; Findability-Matrix unverändert

**PT07.3 — interne Findability / Crosslinks:**

- `src/pages/ArticlePage.tsx`, `src/pages/ServicePage.tsx` — vorhandene reziproke
  Artikel-/Service-Zuordnung sichtbar gemacht; keine generischen irrelevanten Artikel mehr
- `src/pages/EpigeneticsPage.tsx` — Hub verlinkt die drei realen Vertiefungsrouten aus dem bestehenden
  `VERTIEFUNGEN`-Datensatz; sechs Befunde und reale Hash-Anker bleiben erhalten
- `src/pages/DownloadsPage.tsx`, `src/pages/VitaminD3ImplantologyPage.tsx` — Produkt-/Resource-Kontext
  ergänzt, `/services/dental` auf das kanonische `/diagnostics/dental` korrigiert
- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/articles.json` — ausschließlich das neue
  AP07-Linkgruppenlabel `detail.related_services` x10; keine Body-Lokalisierung
- `src/pages/findability.test.ts`, `e2e/findability.spec.ts`,
  `scripts/check-internal-findability.ts` — Relationship-, Hub-, Hash-, DLI-, x10- und
  No-Legacy-Regressionsschutz; in Package, pre-commit und CI verankert
- `building-docs/AP07-FINDABILITY-MATRIX.md` — Section B mit 43/43 Routen; Section C um
  `DLI-01`–`DLI-03` ergänzt und `DSI-04` ohne False-Ready auf den realen Consumer-Safe-State präzisiert
- `building-docs/state/AP-STATE.md` — Handoff auf AP07-CLOSURE; AP07 bleibt `IN_PROGRESS`

**AP07-CLOSURE — Verifikation und Dead-Link-Remediation:**

- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/services.json` — tote
  `/<locale>/blog/vitamin-d3-implantologie`-Ziele auf die reale kanonische Route korrigiert;
  nicht verfügbaren Backlog-Case-Study-Link entfernt, lokalisierten Text erhalten
- `scripts/check-internal-findability.ts` — x10-Regression für beide Altziele und das kanonische
  Implantologie-Ziel ergänzt
- `building-docs/AP07-FINDABILITY-MATRIX.md` — Section D mit Closure-Evidenz und 43/43 C07-Gates
- `building-docs/state/AP-STATE.md` — AP07 `COMPLETE / Closure PASS`, Handoff auf AP08

**PT08.1 — gemeinsamer i18n-Core:**

- `src/i18n.ts`, `src/i18n.client.ts`, `src/i18n.server.ts`, `src/entry-server.tsx`, `server.ts` —
  gemeinsame browser-/node-neutrale x10-Konfiguration, URL-primaere Locale und deterministisches SSR-Laden
- `src/lib/translationStatus.ts`, `src/components/ui/LanguageSwitcher.tsx` — defensiver
  Fallback-Vertrag und kanonische x10-Sprachliste
- `src/i18n.test.ts`, `server/i18n-core.test.ts`, `e2e/i18n-core.spec.ts` — Core-, SSR-,
  Hydration- und LanguageSwitcher-Evidenz
- `building-docs/I18N-CONTRACT.md`, `building-docs/state/AP-STATE.md` — technischer Vertrag und Handoff

**PT08.2 — hartcodierten Content i18n-faehig gemacht:**

- `src/pages/S3LeitliniePage.tsx`, `src/pages/VitaminD3ImplantologyPage.tsx` — sichtbare Fachcopy
  ohne Struktur-/Routingumbau auf den neuen Namespace `specialty` migriert
- `src/pages/consumer/{SprayPage,MaskPage,DuoPage,OrderForm,OrderModal,PriceBadge,shell}.tsx` —
  bestehende Consumer-, Shell-, Order-, Modal- und Price-Copy auf den Namespace `consumer` migriert;
  Tracking, Backend- und Routing-Semantik unveraendert
- `src/lib/localeFormat.ts` — kleiner Runtime-Locale-Helper fuer Zahl, Preis, Waehrung und Datum
- `public/locales/{de,en,pl,fr,it,es,pt,da,nl,cs}/{specialty,consumer}.json` — alle von PT08.2
  eingefuehrten produktiven Keys in zehn echten Zielsprachen
- `server/pt08-2-i18n.test.ts`, `src/lib/localeFormat.test.ts`,
  `scripts/check-pt08-2-render.ts`, `src/i18n.test.ts` — Hardcode-, x10-Key-, Formatting- und
  5-Routen-mal-10-Locales-Regressionsevidenz
- `building-docs/I18N-CONTRACT.md`, `building-docs/CONTENT-MATRIX.md`,
  `building-docs/state/AP-STATE.md` — Namespace-/Deferred-Gate-Evidenz und Handoff auf PT08.3

**PT08.3 — Namespace- und Key-Paritaet:**

- `src/i18n.ts` — 15 produktive Namespaces sowie explizite Backlog-Klassifikation fuer
  `casestudies`/`shop`; keine Backlog-Reaktivierung
- `public/locales/*/{epigenetics,articles,home}.json` — Epigenetik x10 ohne regulaeren Fallback,
  vier historische Artikel-Fallbacks geschlossen und drei zuvor fehlende sichtbare UI-/Alt-Keys x10
- `src/content/befunde/` und `src/pages/musterbefund/` — sechs Befunde mit 60 Sprachdateien;
  `BefundSprachen` x10, slug-lokale Lazy-Routen und unbekannter-Slug-404 erhalten
- `scripts/check-i18n.ts`, `package.json`, `.github/workflows/ci.yml` — ein kanonischer G4-Guard,
  stabiler Repository-Befehl, harter Self-Test, Duplikat-/Key-Referenzprüfung, Relaunch-CI aktiv
- `building-docs/I18N-CONTRACT.md`, `building-docs/CONTENT-MATRIX.md`,
  `building-docs/state/AP-STATE.md` — reproduzierbare Evidenz, aufgelöste `DG-01`/`DG-02`/`DG-05`
  und ehrlicher damaliger Handoff auf PT08.4; Systemmail-/Asset-Gates bleiben offen, das Routing-Gate
  wurde anschließend durch PT08.4 geschlossen

**PT08.4 — Sprachwechsel und Routen:**

- `src/lib/localeRoute.ts`, `src/components/ui/LanguageSwitcher.tsx` — kanonische x10-URL-Navigation
  auf derselben logischen Route unter Erhalt von Query und Hash; keine persistente zweite Locale-Wahrheit
- `server.ts`, `src/App.tsx` — historische Consumer-EN- und Spezialseiten-DE-Zwangsredirects entfernt;
  direkte SSR-/Client-Routen liefern die angeforderte unterstützte Locale
- `src/components/seo/SEOHead.tsx` — ausschließlich minimaler Compatibility-Fix für reale x10-Routen,
  bestehende Canonical-/hreflang-Ausgabe und `x-default=de`; keine AP09-Plattform
- `src/pages/consumer/shell.tsx`, `src/pages/VitaminD3ImplantologyPage.tsx` — Switcher-Anbindung und
  zwei verbliebene sichtbare Spezialseiten-Hardcodes auf bereits vorhandene x10-Keys umgestellt
- `src/lib/localeRoute.test.ts`, `e2e/pt08-4-routing.spec.ts` — Same-Page-, Query-/Hash-, dynamische
  Slug-, 10-Locale-SSR-, Consumer-/Spezialseiten-, Redirect- und SEO-Compatibility-Evidenz
- `building-docs/I18N-CONTRACT.md`, `building-docs/state/AP-STATE.md` — reproduzierbarer Handoff auf
  PT08.5; Systemmail-/Asset-, finale SEO- und umfassende Redirect-/Registry-Arbeit bleiben offen

**PT08.5 — Systemtexte, Formulare und Mails:**

- `server/system-i18n.js`, `server/server.js` — x10 Support-/ROI-Nutzer-Mailcopy, locale-aware
  Runtime-PDF, validierte Journey-Locale, strukturierte Fehlercodes und defensiver `en`-Fallback;
  keine neue Delivery-, Queue-, CRM- oder Persistenzplattform
- `src/api/{contact,support,consumerOrder}.ts`, `src/hooks/{useContactForm,useSupportForm}.ts` und
  produktive Contact-/Support-/Consumer-/Praxis-/ROI-Formflächen — Locale-Propagation, x10
  Validation-/Loading-/Success-/Error-Semantik und keine rohe Backend-Fehlerausgabe
- `public/locales/*/{consumer,specialty,vitd3spray}.json` — ausschließlich PT08.5-eigene
  System-/Validation-Copy und ehrliche Bestellanfrage-Texte x10; kein Nutzer-Mailversprechen ohne Runtime
- `server/system-i18n.test.ts`, `server/system-ui-i18n.test.ts` — x10 Mail-/Form-/GENERAL_SALES- und
  Locale-Propagation-Evidenz
- `building-docs/I18N-CONTRACT.md`, `building-docs/CONTENT-MATRIX.md`,
  `building-docs/state/AP-STATE.md` — aktuelle Runtime-Inventur, aufgelöste `DG-04`/`DG-09` und
  ownergebundene Future-Flows; Handoff ausschließlich auf PT08.6

**Von PT07.1 nicht verändert:** `src/App.tsx`, `server.ts`, Route-/Redirect-Logik, `src/i18n.ts`,
SEOHead/Sitemap/robots/Structured Data, Epigenetik-/Befund-/Artikel-Body, Consumer-Komponenten,
globale Shell sowie PT07.2-/PT07.3-Flächen (bis auf die notwendige Result-Type-Label-Ausgabe).

**PT04.1 — ausschließlich Dokumentation:**

- `building-docs/CONTENT-MATRIX.md` — **neu**, das kanonische Launch-Content-Statusartefakt
- `building-docs/CONTEXT-INDEX.md` — §4.1 Regelzeile: `CONTENT-MATRIX.md` als kanonisches Artefakt
- `building-docs/state/AP-STATE.md` — Handoff auf AP04 `IN_PROGRESS` / `PT04.2`

**PT04.2 — ausschließlich Dokumentation:**

- `building-docs/CONTENT-MATRIX.md` — §18 Scope-Grenze, §19 Content-Typen-Standard `CT-01`–`CT-10`,
  §20 CTA-Taxonomie, §21 Standardisierungsstatus je Content-Einheit
- `building-docs/state/AP-STATE.md` — Handoff auf `PT04.3`

**PT04.3 — Content-/i18n-Mutation (104 Dateien, nicht committet):**

- `public/locales/**` — **89 Dateien** über alle 10 Sprachen: `common`, `home`, `contact`, `support`,
  `services`, `products`, `downloads`, `articles`, `epigenetics`
- Quelltext, **ausschließlich Copy** nach `AP04.md` §13.3 — `HeroSection`, `FinalCtaSection`,
  `StepsSection`, `IglooWidgetSection`, `DiagnosticsFocusSection`, `RoiCalculatorSection`,
  `ArticlePage`, `ArticlesIndexPage`, `ServicePage`, `S3LeitliniePage`, `HomePage`,
  `consumer/DuoPage`, `seo/structuredData.ts`, `sections/README.de.md`
- `building-docs/CONTENT-MATRIX.md` — §23 Ausführung, Verifikation und Blocker
- `building-docs/state/AP-STATE.md`

**PT04.4 (2026-08-25) — Asset-Readiness:**

- `src/pages/VitaminD3SprayPage.tsx` · `src/components/sections/IglooProHero.tsx` ·
  `IglooSpecsSection.tsx` · `IglooProductFinalCta.tsx` — 4 Dateien: PDF-Referenzen auf die kanonische
  Katalog-URL umgestellt (CD-7)
- **entfernt:** `src/assets/downloads/` (3 byte-identische, nach der Umstellung unreferenzierte PDFs)
- `public/locales/{en,pl,fr,it,es,pt,da,nl,cs}/products.json` und
  `public/locales/{pl,fr,it,es,pt,da,nl,cs}/vitd3spray.json` — 43 Sprachlabels (CA-28)
- `building-docs/CONTENT-MATRIX.md` — §22 Status, **§26 Asset-Readiness inkl. `DG-08`/`DG-09`**
- `building-docs/state/AP-STATE.md`

**In PT04.4 NICHT verändert:** `public/downloads/**` (kein Asset erzeugt, umbenannt oder gelöscht),
`src/i18n.ts`, `server*/**`, `src/content/**`, `src/data/**`, alle übrigen Locale-Namespaces,
sämtliche Routen-, Layout- und Konfigurationsdateien.

**PT04.3-RETRY (2026-08-25) — Locale-Korrekturen und Dokumentation:**

- `public/locales/{pl,fr,it,es,pt,da,nl,cs}/epigenetics.json` — 8 Dateien: A-1 (100 Werte auf
  EN-Fallback zurückgeführt) und A-2 (16 Werte mit Sprachhinweis)
- `building-docs/CONTENT-MATRIX.md` — §22 Status, §24 Präzisierung `DG-01`/`DG-05`/`DG-07`,
  **§25 Retry-Ergebnis**
- `building-docs/state/AP-STATE.md`

**Im Retry NICHT verändert:** `src/**`, `server*/**`, `src/i18n.ts`, `src/content/**`, `src/data/**`,
`public/downloads/**`, `src/assets/**`, alle übrigen Locale-Namespaces.

**AP04-RECOVERY (2026-08-25) — ausschließlich Dokumentation:**

- `building-docs/work-packages/AP04.md` — §9 (PT04.3-Spezifikation), §11 (Gate-Modell, Deferred-Register,
  Invarianten), §12 (Handoff nach PT04.3), §15 (`R04-02`, `R04-13`, `R04-14`), §16 (DoD), §17
  (Closure-Matrix, `C04-29`–`C04-32`), §18 (PASS/FAIL/BLOCKED), §19 (Closure-Lauf und -Report), §21
  (Übergabe), §22 (Abschlussaussage)
- `building-docs/work-packages/ap04-prompts.md` — Prompt 3 (PT04.3), Prompt 4 (PT04.4), Prompt 5 (Closure)
- `building-docs/CONTENT-MATRIX.md` — §22 Status, §23 Nachtrag, **§24 Deferred-Gate-Register**
- `building-docs/CONTEXT-INDEX.md` — §4.1 Regelzeile zum Deferred-Gate-Modell
- `building-docs/state/AP-STATE.md`

**Von PT04.3 nicht verändert:** `src/i18n.ts` (`NAMESPACES` = AP08-Einzeleigentum), `server.ts`,
`server/**`, `src/data/**`, `src/content/**`, `public/downloads/**`, `src/assets/**`, `public/*.jpg|png|svg`,
alle Routen-, Layout-, Design- und Konfigurationsdateien. **Keine Datei entfernt oder verschoben.**

**Nicht verändert:** `src/**`, `public/**`, `server.ts`, `server/**`, `scripts/**`, `index.html`,
jede Konfigurationsdatei. **Keine Datei entfernt, umbenannt oder verschoben.** PT04.1 hat keinen
Quellcode, keine Locale-Datei und kein Asset angefasst — verifiziert über `git status --porcelain`.

<details><summary>AP01–AP03 — Dateiänderungen früherer Arbeitspakete (Archiv)</summary>

<!-- AP03. Beim Start von AP04 leeren (siehe `Benutzung`). -->

**PT03.1 — ausschließlich Dokumentation** (committet als `06d9e55`):

- `building-docs/IA-INVENTORY.md` — **neu**, das kanonische IA-Hauptartefakt
- `building-docs/CONTEXT-INDEX.md` — Matrixzeile AP03 (required) und AP04/AP06/AP07/AP19/AP21
  (optional) plus eine Regelzeile in §4.1

**PT03.2 — ausschließlich Dokumentation** (committet als `52dd143`):

- `building-docs/IA-INVENTORY.md` (§1 Stand, §2.4, §8 Seitentypen und Rollen, Debts, Invarianten)

**PT03.3 + PT03.4 — ausschließlich Dokumentation:**

- `building-docs/IA-INVENTORY.md` — **§9 Kernjourneys** (PT03.3) und **§10 Navigation und interne
  Findability** (PT03.4) neu; §1 Stand, §2.4 Entscheidungsstand, §8.6 durch §10.15 abgelöst, §8.7
  fortgeschrieben, §11 `IAD-15`–`IAD-19`, §12 Findability-Owner, §13.1/§13.2 Invarianten.
  Folgeabschnitte von §9 auf §11–§16 umnummeriert, interne Querverweise mitgezogen.
- `building-docs/state/AP-STATE.md`

**Anwendungscode / Locale-Dateien / Assets / Runtime / Config / Dependencies / Lockfiles: NONE.**
`MASTER-SCOPE.md`, `DECISIONS.md`, `PROJECT-CONSTRAINTS.md`, `CONTEXT-INDEX.md`, `ROUTING-CONTRACT.md`,
`SEO-CONTRACT.md`, `I18N-CONTRACT.md`, `CONTENT-ASSET-CONTRACT.md` und `LEAD-DATA-CONTRACT.md` sind
**unverändert**.

**Anwendungscode / Locale-Dateien / Assets / Runtime / Config / Dependencies / Lockfiles: NONE.**
`MASTER-SCOPE.md`, `DECISIONS.md`, `PROJECT-CONSTRAINTS.md`, `ROUTING-CONTRACT.md`,
`SEO-CONTRACT.md`, `I18N-CONTRACT.md`, `RUNTIME-CONTRACT.md` und `CONTENT-ASSET-CONTRACT.md` sind
**unverändert**.

<details>
<summary>AP02 — Files Changed (abgeschlossen, zur Nachvollziehbarkeit)</summary>

**PT02.1 — ausschließlich Dokumentation** (committet als `f7a7ff0`):

- `building-docs/RUNTIME-CONTRACT.md` (§2 Stand, §3.1 Ist-Zustand, RT-38–RT-70, §5.4/§5.5,
  §6.1 RD-11–RD-16, M-08–M-11, §9.1 RT-T14–RT-T22, §10, §11/§11.1)

**PT02.2 — ausschließlich Dokumentation** (committet als `0aaa092`):

- `building-docs/ROUTING-CONTRACT.md` (§2 Stand, §3.1 Ist-Zustand, R-17–R-53, §5.1 RD-8–RD-14,
  M-06–M-08, §8.1/§8.2, §9, §10/§10.1)

**PT02.3 — ausschließlich Dokumentation** (committet als `81be126`):

- `building-docs/CONTENT-ASSET-CONTRACT.md` — **neu**, der einzige neue Contract dieses AP
- `building-docs/CONTEXT-INDEX.md` — Matrixzeilen AP02/AP04/AP19 (required) und
  AP08/AP14/AP16/AP17/AP18/AP21 (optional) plus eine Regelzeile in §4.1

**PT02.4 — ausschließlich Dokumentation** (committet als `58f0504`):

- `building-docs/LEAD-DATA-CONTRACT.md` (§2 Stand, §2.1 Vertragslandkarte, §3.1 Ist-Zustand,
  LD-27–LD-33, §9.1, §10)
- `building-docs/BACKEND-API-CONTRACT.md` (§2 Stand, API-21–API-23)
- `building-docs/CRM-INTEGRATION.md` (§2 Stand, CRM-09 präzisiert)
- `building-docs/LEAD-DELIVERY-CONTRACT.md` (§2 Stand — inhaltlich unverändert bestätigt)

**PT02.5 — ausschließlich Dokumentation:**

- `building-docs/DEPLOYMENT-CONTRACT.md` (§2 Stand, §3.1 Ist-Zustand, DEP-37–DEP-57, §5.6 Ausfallmodi,
  §6 DD-15–DD-17, M-09/M-10, §9.1/§9.2, §10, §11.1)
- `building-docs/state/AP-STATE.md`

`RUNTIME-CONTRACT.md`, `NETWORK-ALLOWLIST.md` und `QUALITY-GATES.md` sind **unverändert** — eine
referenzielle Korrektur war nicht erforderlich.

</details>

**Anwendungscode / Locale-Dateien / Assets / Runtime / Config / Dependencies / Lockfiles: NONE.**
`MASTER-SCOPE.md`, `DECISIONS.md`, `PROJECT-CONSTRAINTS.md`, `I18N-CONTRACT.md`, `SEO-CONTRACT.md`,
`QUALITY-GATES.md`, `ROUTING-CONTRACT.md` und `RUNTIME-CONTRACT.md` sind **unverändert**. Es wurde genau
**ein** neuer kanonischer Contract angelegt (AP02.md §5.2); kein konkurrierendes Dokument.

<details>
<summary>AP01 — Files Changed (abgeschlossen, zur Nachvollziehbarkeit)</summary>

**Anwendungscode / Config — ausschließlich aus PT01.2 (`4e8a774`) und PT01.3 (`1f1f236`):**

- neu aus `main@d0fdf29`: `src/components/epigenetics/{tokens.ts,EpiSubpage.tsx}` ·
  `src/pages/Epigenetics{Basics,Evidence,Docs}Page.tsx` · `src/content/befunde/meta.ts` ·
  `src/pages/musterbefund/*.tsx` (6)
- neu aus `redesign/preview@5673b61`: `src/routing/*` (4) · `src/lib/monitoring/*` (3) ·
  `scripts/{a11y-audit,baseline-screenshots}.mjs`
- per Hunk angepasst: `src/App.tsx` · `server.ts` · `src/pages/MusterbefundPage.tsx` ·
  `src/content/befunde/index.ts` · `src/entry-client.tsx` · `package.json` · `package-lock.json` ·
  `public/locales/{de,en}/common.json` · `.gitignore`

**Dokumentation:**

- `building-docs/AP01-RECONCILIATION-RESULT.md` (neu in PT01.1, fortgeschrieben bis Closure)
- `building-docs/state/AP-STATE.md` · `building-docs/RISK-REGISTER.md` ·
  `building-docs/AGENT-CONTRACT.md` (Tracking-Status `projektverzeichnis/`) ·
  `DOCS.md`, `README.md`, `README.de.md` (Non-Canonical-Banner, Originaltext erhalten)

**Nicht verändert:** `src/components/seo/**`, `src/pages/EpigeneticsPage.tsx`,
`src/components/layout/**`, `src/lib/tracking.ts`, `src/hooks/useSearch.ts`, `src/entry-server.tsx`,
`index.html`, `tailwind.config.js`, `src/index.css`, `.github/workflows/ci.yml`, `tsconfig*`,
`vite.config.ts`, Docker/nginx, `server/**`. **Keine Datei entfernt oder verschoben.**

</details>
</details>

## Open Blockers

<!-- Jeweils: ID/Kurztitel · was blockiert ist · was zur Auflösung gebraucht wird. -->

- **Keine offenen PT15.5-owned Blocker.** 29/29 Assets und 3/3 ZIPs sind vollständig inventarisiert,
  Broken Links 0, Sprachdisclosure 10/10, Klassen 29× `FREE_PUBLIC` und PDF-Bodies 26/26 textuell
  geprüft. Die echte Gate-/Delivery-Plattform bleibt AP19, Inquiry-Persistenz/CRM/Retry PT15.6/AP22
  und die tiefe Report-Plattform AP16.

- **Keine offenen PT13.7-owned Blocker.** `SD13-07` ist gelöst: Infektion & Entzündung konsumiert das
  x10-`detail`-Modell und rendert die claim-riskanten Legacy-Sections/-FAQ nicht mehr. `SD13-01`
  ordnet die verbleibende family-spezifische Content-Normalisierung seriell PT13.8–PT13.10 zu; keine
  davon wurde vorgezogen.
  Der lokale Node-18/jsdom-Startfehler ist als vorbestehender Toolchain-Befund reproduziert; der
  Node-Runner-Unit-Test und Production-Browserpfad sind grün.

- **Keine offenen PT12.5-Blocker.** Hub SEO, x10 Canonical/hreflang/sitemap, 9/9 Service-Deep-Links,
  reale Related Articles, interne Inlinks, A11y/Performance und Visual QA sind verifiziert. Der
  repository-weite, bereits in `TRACKING-CONTRACT.md` dokumentierte globale Pre-Consent-GTM-Pfad ist
  keine neue AP12-Regression und bleibt offen bei AP23; PT12.5 fügt keinen Tracking-Consumer hinzu.

- **Keine offenen PT10.2-Blocker.** Alle heute repository-bekannten Altpfade sind entschieden;
  reale Nachfolger antworten nach locale-/query-treuem Ein-Hop-301 mit 200, ersatzlose Quellen direkt
  404 ohne Home-Softmigration. `DEFERRED_MIGRATION_DISCOVERY` bleibt ownergebunden bei AP29 und ist kein
  AP10-Closure-Blocker. `DG09-01 — ROUTE_REGISTRY_INTEGRATION` bleibt bewusst `READY_FOR_OWNER`, Owner
  AP10 PT10.3 und Launch-Blocker; PT10.3 wurde nicht vorgezogen.
- **Ownergebundene Bot-Policy-Grenze, kein PT09.5-Blocker:** der bestehende Allow-Intent für die 39
  spezifischen Search-/Social-/AI-Bots ist technisch konsistent erhalten. Eine spätere strategische
  Änderung ist eine explizite Unternehmens-/Owner-Entscheidung und wurde in PT09.5 nicht erfunden.
- **Meta-Heuristik, kein PT09.5-Blocker:** `fr/articles.json:seo.index` ist mit 216 Zeichen natürlich
  und vollständig, liegt aber oberhalb der weichen 200-Zeichen-Heuristik. Missing/Empty/Key/
  Placeholder/Duplicate-Befunde sind 0; finale Article-Copy bleibt bei AP17.
- **Ownergebunden, kein PT09.3-Blocker:** neue sprachneutrale oder x10 freigegebene Consumer-Social-
  Crops bleiben AP21. Die aktuellen drei produktspezifischen sichtbaren Hero-Assets sind technisch
  korrekt, enthalten jedoch eingebettete englische Copy und werden nicht als locale-spezifisch behauptet.
- **Umgebungshinweis, keine PT09.4-Regression:** lokales Default-Node 18.20.8 startet Vitest/jsdom
  wegen der dokumentierten ESM/CJS-Toolchain-Asymmetrie nicht. Unter dem CI-/State-Vertrag Node 22
  sind die Unit-Suite 285/285 und Production-SSR-E2E 8/8 grün.

- **Keine offenen AP07-Closure-Blocker.** Der Dead-Link-Befund ist in allen zehn Locale-Daten behoben
  und im `check:internal-findability`-Guard regressionsgesichert. Vier Deferred Search Integrations
  und drei Deferred
  Internal Link Integrations bleiben `OPEN` und ownergebunden in Section C; sie sind spätere
  Content-/Runtime-/Journey-Gates und wurden weder als READY noch als AP07-eigene Blocker umgedeutet.
- **Umgebungshinweis, keine PT07.2-Regression:** lokales Default-Node 18.20.8 liegt unter Vites
  dokumentierter Mindestversion und startet jsdom wegen ESM/CJS-Interop nicht. Unter der in CI
  festgelegten Node-22-Laufzeit mit `NODE_ENV=test` sind alle 184 Unit-/Component-Tests grün.

- **Keine offenen Blocker.** PT01.1–PT01.5 und das AP01-Closure Gate sind `PASS`; AP01 ist `COMPLETE`.
  **AP02 und AP03 sind `COMPLETE` mit Closure `PASS`; PT03.1–PT03.4 sind alle `PASS`.**
  **PT04.1 und PT04.2 sind `PASS`** — keine task-eigenen Blocker.
- **Launch-Blocker aus PT04.1 — Arbeitsvorrat, kein Ausführungsblocker.** `CONTENT-MATRIX.md` §15
  führt **19 AP04-eigene Launch-Blocker `LB-1`–`LB-19`**. Sie sind der Auftrag von PT04.2–PT04.4 und
  hindern PT04.2 nicht am Start.
- **AP04-RECOVERY 2026-08-25 — Deadlock aufgelöst.** Der Lauf vom 2026-08-24 endete `BLOCKED`, weil
  `AP04.md` den AP08-Scope (`PT08.2`, `PT08.3`, `PT08.5`, `PT08.6`) sowie AP16- und AP22-Arbeit als
  eigene Closure-Voraussetzung führte — ein serieller Zyklus, da diese APs erst **nach** AP04 starten.
  Korrigiert über das Gate-Modell `AP04.md` §11.0 (`GM-01`–`GM-07`), das Register §11.1, die
  Invarianten-Trennung TARGET/AP04-OWN, die Closure-Gates `C04-29`–`C04-32` und `CONTENT-MATRIX.md` §24.
  **Keine Zielanforderung wurde abgeschwächt** — `MASTER-SCOPE.md` blieb unverändert und stützt die
  Korrektur (§6: AP-Nummerierung ist keine starre Reihenfolge; §7: erst i18n-Fundament, dann
  Übersetzungswelle; §8: `x10` ist Launch-Gate 1/6, nicht AP04-Closure).
- **Zwei Reihenfolge-Abhängigkeiten, die PT04.3 nicht selbst auflösen darf — seit der Recovery
  als `DG-03` bzw. `DG-02` registriert und damit kein Blocker mehr** (`CONTENT-MATRIX.md`
  §12/§13): (a) Consumer ist zu 100 % hartkodiert — `t()`-Fähigkeit ist **AP08 PT08.2** mit AP21
  (`I18N-CONTRACT.md` M-03); PT04.3 kann `LB-13` daher nicht allein über Locale-Dateien schließen.
  (b) `BefundSprachen` in `src/content/befunde/meta.ts` ist auf `de`/`en` typfixiert — die Erweiterung
  auf zehn Sprachen ist **AP16**, nicht AP04.
- **Externer Asset-Blocker für PT04.4** (`LB-15`): englische Musterbefund-PDFs existieren nicht und
  lassen sich nicht durch Umhängen einer Referenz erzeugen. **Seit der Recovery ist das ein
  `DEFERRED_ASSET_GATE` (`DG-07`)** mit Owner AP08 PT08.6 / AP19 / Fachfreigabe — kein
  PT04.4-Blocker, solange es registriert ist und keine falsche Sprachvariante still ausgeliefert wird
  (`ap04-prompts.md` PT04.4 §19.1). **Nicht** automatisch erzeugen und **nicht** fremdsprachig
  unterschieben. Ein von AP04 selbst reparierbarer toter Asset-Link bleibt ein echter Blocker.
- **Hinweis, kein Blocker — neu aus PT03.4:** fünf Findability-Schulden. **`IAD-16`** (Footer ohne
  Epigenetik- und Support-Einstieg, **Gate 6**, AP06) und **`IAD-19`** (Consumer intern nirgends
  verlinkt, **Gate 1/4**, AP06/AP07/AP21) sind die gewichtigsten; dazu `IAD-15` (Search-Index deckt
  Consumer, Epigenetik-Vertiefungen, Musterbefunde, Downloads, Events und Support nicht ab, AP07),
  `IAD-17` (Footer führt 6 von 9 Services, AP06) und `IAD-18` (interner Link auf die Redirect-Quelle
  `/services/dental`, **Gate 4**, AP10/AP20).
- **Hinweis, kein Blocker — aus PT03.3:** die Sackgassenanalyse §9.4 weist `J-05` (gated Resource) als
  **noch nicht existierende Journey** und `J-03` (Epigenetik-Inquiry) als unvollständig aus — beide
  bereits über `IAD-07` und `IAD-11` mit Owner-AP geführt.
- **Hinweis, kein Blocker — neu aus PT03.2:** drei Rollen-/Taxonomie-Schulden. **`IAD-12`** ist die
  gewichtigste: der gelockte Standard-CTA „Angebot anfragen" (`DEC-RL-013`) ist heute die Minderheit —
  „Beratung buchen" steht **15×** in sechs `de`-Namespaces gegen **7×** „Angebot anfragen" in dreien
  (**Gate 9**, Owner AP04/AP08 mit den Seiten-APs). Dazu `IAD-13` (pauschaler Einheits-CTA auf jedem
  Artikel, AP17) und `IAD-14` (Ressourcen ohne deklarierte Zugangsklasse, AP19, **Gate 10**).
- **Hinweis, kein Blocker — neu aus PT03.1:** elf IA-Schulden `IAD-01`–`IAD-11` in `IA-INVENTORY.md`
  §9, jede mit Owner-AP und Launch-Gate-Bezug, keine PT03.1-blockierend. Launch-Gate-relevant sind
  `IAD-01` (Consumer EN-only → Gate 1/4, AP21), `IAD-02` (Epigenetik unter Diagnostik → Gate 6,
  AP03 PT03.4/AP06), `IAD-05` (Legal `noindex` trotz Sitemap → Gate 4, AP20), `IAD-07` (kein gated
  Pfad → Gate 10, AP19), `IAD-08` (Chat-Reste → Gate 5), `IAD-10` (`/services*` clientseitig → Gate 4,
  AP10) und `IAD-11` (Epigenetik-Inquiry nicht eigenständig → Gate 6/3, AP15/AP22).
- **Hinweis, kein Blocker — neu aus PT02.5:** drei Betriebsschulden `DD-15`–`DD-17` in
  `DEPLOYMENT-CONTRACT.md` §6 — `DD-15` (Backend-Host-Port ohne Bedarf veröffentlicht, loopback-gebunden,
  AP28 mit AP26), `DD-16` (`depends_on` ohne Bedingung, also keine Readiness-Prüfung, AP28 PT28.2),
  `DD-17` (kein Deployment-/Image-/Scan-Schritt in CI, damit entsteht nirgends eine Release-Identität,
  AP27/AP28). Dazu bestätigt: `DD-1`–`DD-14` gelten unverändert — **keine Persistenz, kein Backup, kein
  Monitoring, kein image-basiertes Rollback**. Nichts davon wurde repariert.
- **Hinweis, kein Blocker — aus PT02.4 bestätigt (nicht neu):** der Backend-Ist-Zustand ist **Mail-only**
  und damit die Gegenposition zu `DEC-RL-009` — keine Persistenz, kein CRM, keine Queue, keine
  Idempotenz, `/api/consumer-order` ohne Rate Limit, `/api/chat` noch vorhanden, Backend-Tests decken
  nur `esc()` ab. Alles bereits als `AD-1`–`AD-11`, `LDD-1`–`LDD-12`, `LVD-1`–`LVD-12` und in
  `CRM-INTEGRATION.md` §6 dokumentiert; Owner ist überwiegend **AP22**. PT02.4 hat nichts davon
  repariert und **keine neue** Schuld gefunden.
- **Offener Punkt mit Legal-Bezug, kein Blocker:** Aufbewahrungsfristen je Lead-Typ sind
  `TBD_OWNER_LEGAL` (`LEAD-DATA-CONTRACT.md` LD-29). Die Architektur verlangt eine durchsetzbare Frist,
  legt aber keine fest.
- **Hinweis, kein Blocker — neu aus PT02.3:** zehn Content-/Asset-Schulden `CD-1`–`CD-10` in
  `CONTENT-ASSET-CONTRACT.md` §6, jede mit Owner-AP, keine PT02.3-blockierend. Die schwerste ist
  **`CD-2`**: die Sprachzuordnung der Epigenetik-Unterlagen steht als übersetzbarer String in den
  Locale-Dateien — `pl`, `fr` und `cs` tragen dort die **englischen** Dateinamen, also ein **stiller
  EN-Asset-Fallback**, der heute nicht als Lücke erkennbar ist (AP19 mit AP08). Dazu
  **`CONTENT-ASSET CD-8`** (kein Gating-Mechanismus vorhanden, während `DEC-RL-014` mindestens einen
  gated Pfad verlangt — AP19 PT19.3 mit AP22) und `CONTENT-ASSET CD-1` (zwei getrennte
  Download-Welten). _Hinweis: `CRM-INTEGRATION.md` führt eine eigene, gleichnamige `CD-`-Serie —
  Debt-IDs immer mit ihrem Vertrag nennen._
- **Hinweis, kein Blocker — neu aus PT02.2:** sieben Routing-Schulden `RD-8`–`RD-14` in
  `ROUTING-CONTRACT.md` §5.1, jede mit Owner-AP, keine PT02.2-blockierend. Die schwerste ist **`RD-8`**:
  `KNOWN_PATHS` wird **aus der Sitemap abgeleitet**, „nicht in der Sitemap = unbekannte Route" ist damit
  die reale Architektur (geflickt durch acht Handausnahmen). Owner AP10 PT10.3. Dazu `RD-10`
  (**acht** statt vier Routenspiegel) und `RD-13` (der einzige Routen-Guard prüft keine Statuscodes).
- **Hinweis, kein Blocker — neu aus PT02.1:** sechs Rendering-Schulden `RD-11`–`RD-16` in
  `RUNTIME-CONTRACT.md` §6.1, jede mit Owner-AP, keine davon PT02.1-blockierend. Die schwerste ist
  **`RD-11`**: die erste SSR-Anfrage je Lazy-Route und Prozess liefert Layout ohne Seiteninhalt und mit
  leerem Head (statische `index.html`-Defaults bleiben stehen); ab der zweiten Anfrage ist dieselbe
  Route vollständig. Gemessen, **pre-existing**, vergeben an AP25 (mit AP09), Nachweis AP27. Direkt
  daran hängt **`RD-12`** (render-abhängige Soft-404-Erkennung, AP10).
- **Hinweis, kein Blocker:** `RISK-007` ist `MITIGATING` — die AP00-Nachfolgerlinie ist über
  `origin/console/ap00-2026-08-24T09-32-23` gesichert (inhaltsgleich mit HEAD `4f70801`), aber weder
  `feat/home-leadmagnet` noch der aktive Arbeitsbranch hat ein Upstream. Auflösung liegt beim Owner.
- **Hinweis, kein Blocker:** 30 dokumentierte Schulden (D-01 bis D-30 in
  `AP01-RECONCILIATION-RESULT.md` §8), jeweils einem Owner-AP zugeordnet; keine davon ist
  AP01-blockierend. `BG-10` (Consent/Tracking) steht bereits an der Baseline auf `BASELINE_DEBT`.
  Neu aus PT01.2: `D-16` (Spiegel-Lücke Suche/E2E), `D-17` (kein Navigationseinstieg),
  `D-18` (fehlende Messung der Vertiefungsseiten), `D-19` (Prettier auf PT01.1-Doku).
  Neu aus PT01.3 — **beide erstmals messbar, weil PT01.3 das Werkzeug gebracht hat**:
  `D-20` (horizontaler Überlauf bei 1024 px auf allen geprüften Routen, AP24/AP25),
  `D-23` (8 kritische/schwerwiegende axe-Befunde auf Baseline-Seiten, AP24).
  Dazu `D-21` (Monitoring-Senke bewusst nicht eingehängt), `D-22` (`errors.*` nur de/en),
  `D-24` (zwei auditierte Preview-Kandidaten außerhalb der PT01.3-Gruppen).
  Neu aus PT01.4: **`D-25`** — Laufzeitmessung belegt **vier externe Hosts vor jeder Einwilligung**
  (`widget.hihuman.co.uk`, `reception.hihuman.co.uk`, `www.googletagmanager.com`,
  `region1.google-analytics.com`); verletzt `REST-02`/`DEC-RL-004`/`DEC-RL-007`, ist **pre-existing**
  und bereits mit PT-Granularität an AP06 PT06.4.6 / AP22 PT22.7 / AP23 PT23.1 / AP26 PT26.2 vergeben.
  Dazu `D-26` (totes Suchziel `sports` → 404, AP07 PT07.1.9), `D-27` (zweite Betriebswahrheit in
  `server/docker-compose.yml` + tote Deploy-Config, AP28 PT28.7), `D-28` (`shop`-Namespace geladen,
  nie gelesen, AP08/AP25).
  Neu aus PT01.5: `D-29` (Musterbefund-Code-Splitting vorbereitet, aber nicht wirksam — 287,58 kB
  gegenüber 287 kB an der Baseline, also **unverändert**, AP25 mit AP16) und `D-30`
  (21 Root- + 7 `server/`-Security-Advisories, verifiziert, **keine durch AP01**, AP26 PT26.5).
  `D-11` ist präzisiert: der Node-Vertrag bleibt offen und geht an **AP28 PT28.7**.

## Explicit Non-Decisions

<!-- Was bewusst NICHT entschieden wurde, damit ein späterer Lauf es nicht als entschieden behandelt. -->

- **Kein Launch-Gate ist abgenommen.** Alle 12 stehen auf `NOT_RUN`; kein Sign-off ist erfolgt.
  `RELEASE-ACCEPTANCE.md` definiert den Abnahmeweg, stellt aber keine Abnahme fest.
- **Keine Gate-Implementierung ist erfolgt.** AP00 definiert nur den Governance-/Evidence-Vertrag;
  die Umsetzung liegt bei den jeweiligen APs, die Gate-Integration bei AP27 `PT27.6`.
- Die Rollen sind als **Rollen** definiert; es wurde keine Person benannt und keine Besetzung entschieden.
- **Keine juristische Freigabe wurde erteilt oder angenommen.** Wo Legal-Abnahme nötig ist (Gates 3, 10,
  zuliefernd 2/4/6/12), bleibt das Gate `BLOCKED`, bis sie vorliegt.
- Es existiert **kein** wirksamer Waiver.
- Die Prioritäten in `RELAUNCH-BACKLOG.md` und `RISK-REGISTER.md` sind Delivery-Risiko-Einstufungen,
  **keine** Product Decisions.
- Die Remote-Sicherung der Baseline-Linie (`RISK-007`) ist über den AP00-Branch **mitigiert**, aber
  nicht abgeschlossen: `feat/home-leadmagnet` und der aktive Arbeitsbranch haben weiterhin kein Upstream.
- **Kein Accessibility-Nachweis.** `npm run audit:a11y` ist ein Werkzeug, kein Gate. WCAG 2.2 AA ist
  **nicht** erfüllt, AP24 ist **nicht** abgeschlossen; der Lauf meldet 8 offene Befunde (`D-23`).
- **Keine Monitoring-/Telemetrie-Entscheidung.** Die Senke in `src/lib/monitoring/report.ts` ist
  standardmäßig ein No-Op und nirgends registriert; `initWebVitals()` wird nicht aufgerufen. Welcher
  Transport eingehängt wird, entscheiden AP25/AP26/AP28 mit AP23 (`D-21`).
- **Kein CI-Gate verdrahtet.** Das Changelog-Gate aus `redesign/preview` ist als
  `PATTERN_RECORDED_NOT_ACTIVATED` dokumentiert (`AP01-RECONCILIATION-RESULT.md` §4.3);
  `.github/workflows/ci.yml` ist unverändert. Verdrahtung: AP27 PT27.6.
- **Keine visuelle Soll-Baseline festgelegt.** Die Screenshots von `npm run screenshots:baseline` sind
  Ist-Stand dieser Linie und bewusst nicht eingecheckt; Art Direction bleibt Sales-Machine.
- **Chat ist nicht entfernt.** PT01.4 hat ihn klassifiziert und als launch-relevant belegt, aber keine
  Zeile Code angefasst — Widget, `/api/chat`, CSP-Origins und Copy stehen unverändert. Die Entfernung
  gehört AP06 PT06.4.6, AP22 PT22.7, AP23 PT23.1 und AP26 PT26.2 (`D-25`).
- **Keine Legacy-Datei entfernt.** `vercel.json`, `nginx.conf`, `Dockerfile.dev`,
  `server/docker-compose.yml`, `scripts/prerender.mjs`, `email/**`, `FeaturedCaseStudy.tsx` und die
  `casestudies`-/`shop`-Locales sind als tot **klassifiziert**, nicht gelöscht.
- **Kein Lint-/Archiv-Ausschluss konfiguriert.** `_project-knowledge/**` bleibt als
  `HISTORICAL_DOC` klassifiziert; die formale Ausschluss-Konfiguration ist AP27 PT27.6 (`D-07`).
- **Node-/Paketmanager-Vertrag ist NICHT gepinnt.** PT01.5 hat ihn dokumentiert und Node 22 empfohlen,
  aber `engines`/`packageManager` bewusst nicht gesetzt: `server/Dockerfile` (Node 20) widerspricht der
  Frontend-Kette (Node 22), und der dafür nötige Container-Angleich ist in dieser Umgebung nicht
  validierbar. Entscheidung und Umsetzung: **AP28 PT28.7** (`D-11`).
- **Keine Security-Advisory ist behoben.** 21 Root- und 7 `server/`-Advisories sind klassifiziert, nicht
  gefixt; `npm audit fix` wurde bewusst nicht ausgeführt (`D-30`, AP26 PT26.5).
- **Keine Bundle-Optimierung.** Der 287-kB-`MusterbefundPage`-Chunk ist gemessen und unverändert;
  die Auflösung ist AP25 (`D-29`).
- **AP02 ist nicht gestartet.** Kein `PT02.x` ist aktiv; das Zielarchitektur-Zielbild ist nicht begonnen.
- **Kein Launch-Gate ist durch AP01 abgenommen.** AP01 hat einen technischen Ausgangspunkt hergestellt,
  keine der 12 Launch-Gate-Abnahmen aus `RELEASE-ACCEPTANCE.md` berührt.
- **Kein Risiko wurde geschlossen.** `RISK-002` und `RISK-003` haben Closure-Evidenz erhalten und
  bleiben `OPEN` für ihre späteren Owner-APs.
- **PT01.2 hat keine Messplan-Entscheidung getroffen.** Die `epigenetics_request`-Instrumentierung aus
  `main` wurde bewusst nicht übernommen; ob die Baseline-Ereignis-Union erweitert oder ein Shim
  gebaut wird, entscheidet AP23/AP15 (`D-18`).
- **PT01.2 hat keine Route Registry gebaut.** Die neun Routen sind Hand-Einträge in den bestehenden
  Spiegeln; die Registry als Single Source of Truth bleibt AP10 PT10.3.
- **Historischer PT01.2-Befund `D-16`/`D-17`, inzwischen aufgelöst:** Die drei Vertiefungsseiten sind
  seit AP06 im Footer und seit AP07 im Search sowie vom Epigenetik-Hub verlinkt. Ihre Body-Lokalisierung
  bleibt als `DSI-01`/AP04 `DG-01` bei AP15/AP08 offen.
- **PT01.1 hat keine Baseline-Schuld repariert.** Die 15 Befunde in `AP01-RECONCILIATION-RESULT.md` §8
  sind Evidenz mit Owner-AP, keine AP01-Zusage und keine Freigabe.
- **Keine Toolchain-Festlegung.** Node-/Paketmanager-Pinning ist offen und gehört zu PT01.5.3.

## Required Context for Next Work Package

<!-- Nur Abweichungen/Ergänzungen zu CONTEXT-INDEX.md, plus konkrete Repo-Dateien, die der nächste Lauf braucht. -->

- **Nächstes Arbeitspaket ist AP19.** AP18 ist `COMPLETE`, AP18-CLOSURE und PT18.1–PT18.4 sind
  `PASS`; AP19 bleibt bis zu seinem eigenen Start `NOT STARTED`. `EVENTS-CONTRACT.md` ist der
  verbindliche AP18-Handoff: fünf aktuelle plus vier historische stabile IDs, x10-Key-Parität,
  Date-only-/Europe-Berlin-/Clock-/Boundary-Vertrag, automatische deduplizierte Archivierung,
  nicht-stales Highlight und x10 Event-SEO bleiben geschützt. Event Schema, Kalender und
  eventbezogenes Outbound Tracking sind im aktuellen Datenbestand bewusst nicht erforderlich und
  dürfen nicht durch AP19-Daten erfunden werden. AP23 bleibt Owner der globalen Tracking-Governance.

- **Nächster Task ist `PT15.6 RERUN`.** Der formale PT15.6-Status bleibt bis zu diesem Rerun
  `BLOCKED_DEPENDENCY`, aber `AP15-LEAD-FOUNDATION-UNBLOCK` ist PASS und die Foundation-Abhängigkeit
  ist technisch gelöst. `EPIGENETICS-CONTRACT.md` §18 ist der verbindliche Recovery-Handoff. PT15.6
  darf jetzt die dedizierte Journey auf `server/lead-foundation/` komponieren; es darf weder
  `NO_PROVIDER_CONFIGURED` als Erfolg behandeln noch andere Journeys migrieren. AP15 bleibt
  IN_PROGRESS, PT15.7 NOT RELEASED, AP16 NOT STARTED und AP22 NOT STARTED / Foundation teilweise
  vorgezogen. Die 29 Resource-Assets bleiben `FREE_PUBLIC`.

- **Nächstes Arbeitspaket ist AP15.** AP14 ist `COMPLETE`, PT14.1–PT14.6 und AP14 Closure sind
  `PASS`; AP15 bleibt bis zu seinem eigenen Start `NOT STARTED`. Zwingend den aktuellen Stand im
  `IGLOOPRO-CONTRACT.md` konsumieren: Hero/Proof, evidence-bounded Produktmerkmale,
  Anfrage-/Prüfworkflow, Kompatibilitätsfragen, Registry-Related-Targets und die semantische x10
  Claim-Tabelle sind geschützt. Der aktive Claim lautet exakt `CV < 2 %`, wird nicht in Genauigkeit
  oder wissenschaftliche Validierung umgedeutet und erscheint nicht im Product JSON-LD. Das
  Product-Schema nutzt allein den AP09-Helper, ist x10 locale-aware/self-canonical und lässt Brand,
  Manufacturer, Commercial-/Rating-/Identifier-/QuantitativeValue-Felder mangels verifizierter
  Produktwahrheit aus. Der Legacy-Flyer bleibt ownergebunden und produktiv entlinkt. Die Primary
  Conversion nutzt x10 die bestehende Kontaktstrecke, die Secondary Conversion den realen
  Homepage-ROI-Rechner; keine AP19-/AP22-/AP23-Gesamtplattform wurde vorgezogen. Fresh/Denied senden
  keine Google-Provider-Requests, Granted bootstrapt genau einmal; IglooPro und Contact sind in der
  finalen Closure ohne serious/critical Axe-Befunde.

- **Historischer AP13→AP14-Handoff, durch PT14.1 konsumiert:** AP13 ist `COMPLETE`, PT13.1–PT13.10
  und AP13 Closure sind `PASS`; AP14 ist inzwischen durch PT14.1 korrekt `IN_PROGRESS`. Die
  AP13-Service-Templates, neun Families, Route-/SEO-/i18n-SSOT und ownergebundenen Grenzen bleiben
  unverändert; AP15+ nicht vorziehen. AP12 Closure bleibt PASS. AP12-PUBLISH-PREVIEW wurde nicht
  ausgeführt und ist keine implizite Publikationsbehauptung dieses Handoffs.

- **Nächstes Arbeitspaket ist AP08.** AP07 ist `COMPLETE`, Closure `PASS (43/43)`; AP08 bleibt bis zu
  seinem eigenen Start `NOT STARTED`. PT07.1-Index, PT07.2-SearchModal, PT07.3-Findability sowie
  Section A–D und die offenen `DSI-01`–`DSI-04`/`DLI-01`–`DLI-03` sind der verbindliche Handoff.

- **Nächster Primärtask ist `PT04.3` — Launch-Content-Readiness.** AP04 ist `IN_PROGRESS`.
  Nächstes **Arbeitspaket** bleibt AP05 und ist **nicht** gestartet.
- **Nächster Lauf ist `AP04-CLOSURE`** (`ap04-prompts.md` Prompt 5, korrigierte Fassung mit
  `C04-01`–`C04-32`). Er braucht zusätzlich: `CONTENT-MATRIX.md` §24 (Deferred-Gate-Register),
  §25 (PT04.3) und §26 (PT04.4) · `AP04.md` §11.0/§11.1 (Gate-Modell), §16 (DoD), §17 (Closure-Matrix),
  §19 (Closure-Lauf). Die Closure prüft **AP04-eigene Vollständigkeit und Deferred-Gate-Integrität** —
  ausdrücklich **nicht**, ob AP08/AP15/AP16/AP17/AP19/AP21/AP22 bereits geliefert haben.
- **Historisch — PT04.4 brauchte:** `CONTENT-MATRIX.md` §8 (Downloads),
  §24 (`DG-07`), §25 · `CONTENT-ASSET-CONTRACT.md` §4.5/§4.6/§5.6 · `SEO-CONTRACT.md` für OG-Rollen ·
  `ap04-prompts.md` Prompt 4 inklusive **§19.1 `DEFERRED_ASSET_GATE`**. Echte AP04-Blocker bleiben:
  gebrochene aktive Asset-Referenz, auflösbares Duplikat (`CD-7`), verwaistes launch-störendes Asset,
  falsche READY-Aussage.
- **Historisch — PT04.3 brauchte zusätzlich zum AP04-Kontext:** `building-docs/CONTENT-MATRIX.md` — §15 Launch-Blocker
  `LB-1`–`LB-19` (der Arbeitsvorrat), **§20.3 CTA-Sollzuordnung je Key** (verbindlich), §19.8 `CT-08`
  mit `RN-01`–`RN-08`, §19.10 `CT-10-K1` (Success-Semantik), §10 Sensitive-Register, §12/§13
  Consumer- und Epigenetik-Gaps · `I18N-CONTRACT.md` §6 M-01/M-02/M-03/M-06 (Namespace-Eigentum,
  `de` als Quellsprache, erst lokalisierbar dann übersetzen, Build-Sichtbarkeit) ·
  `LEAD-DATA-CONTRACT.md` §5.1 (Lead-Typen, Benennung entscheidet AP22) · alle zehn Locale-Verzeichnisse ·
  `server/server.js` für Systemmail-Copy. **Kein Design-System-Vorgriff auf AP05.**
- **Abweichung vom `CONTEXT-INDEX.md`-Normalfall in PT04.1:** `IA-INVENTORY.md` ist dort für AP04 nur
  als _optional_ geführt, war aber Pflichtlektüre — ohne §4/§8.4 ist keine Seitenfamilien- und
  CTA-Rollenabdeckung prüfbar. Gleiches gilt für PT04.2–PT04.4.
- Gemäß `CONTEXT-INDEX.md` liest AP04 zusätzlich zu `ALWAYS_READ`: `I18N-CONTRACT.md` ·
  `SEO-CONTRACT.md` · **`CONTENT-ASSET-CONTRACT.md`**; optional bei Anlass `QUALITY-GATES.md` ·
  `ROUTING-CONTRACT.md` · **`IA-INVENTORY.md`**.
- **AP03 liefert AP04 die Arbeitsgrundlage, nicht den Content.** Direkt relevant:
  `IA-INVENTORY.md` §4 (27 Seitenfamilien mit Ziel-/Ist-Sprachumfang), §8.4 (Seitentyp, Zielgruppe,
  Aufgabe, CTA-Rolle je Seite), §9 (sieben Kernjourneys mit CTA- und Conversion-Logik) und §10.13
  (CTA-Findability). Dazu `CONTENT-ASSET-CONTRACT.md` §5 (Domänenmodelle) und CA-11/CA-14 (x10).
- **Für AP04 unmittelbar relevante Schulden aus AP03:** `IAD-12` (Standard-CTA „Angebot anfragen" ist
  heute die Minderheit — 15× „Beratung buchen" gegen 7×, **Gate 9**) · `IAD-13` (Einheits-CTA auf jedem
  Artikel) · `IAD-01`/`IAD-03` (Consumer EN-only, Musterbefunde nur `de`/`en`, **Gate 1**) ·
  `IAD-06`/`IAD-14` (Ressourcen ohne einheitliches Modell und ohne Zugangsklasse).
- **Weiterhin gültig:** `AP01-RECONCILIATION-RESULT.md` §2 Baseline Guards (`BG-01`–`BG-12`), §6 Legacy
  Classification, §7 Toolchain Contract, §8 Known Remaining Debt (`D-01`–`D-30`); die AP02-Verträge
  RT-38–RT-70, R-17–R-53, CA-01–CA-40, LD-27–LD-33, DEP-37–DEP-57; die AP03-IA-Wahrheit
  `IA-INVENTORY.md` mit `IA-01`–`IA-25` und `IAD-01`–`IAD-19`.
- **Nicht durch AP03 abgenommen:** kein Launch-Gate, kein Risiko geschlossen, keine Product Decision neu
  getroffen. Offene Fremdentscheidungen bleiben benannt (Legal-Indexierbarkeit `IAD-05`, AP20 PT20.4.8).
- **ID-Kollisionen beachten:** `CD-` in `CONTENT-ASSET-CONTRACT.md` **und** `CRM-INTEGRATION.md`;
  `RD-` in `RUNTIME-CONTRACT.md` **und** `ROUTING-CONTRACT.md`. IA-Serien: `P-`, `X-`, `N-`, `T-`,
  `J-`, `IAD-`, `IA-`.
- Reproduzierbare Verifikation (unverändert): isolierter Worktree auf HEAD, `npm ci` **im Root und in
  `server/`**, `tsc -b` (mit `--max-old-space-size=3072`), `vitest run`, `npm run build`, dann SSR auf
  isoliertem freiem Port (`NODE_ENV=production PORT=<frei> BACKEND_URL=http://127.0.0.1:39999
npx tsx server.ts`). `NODE_ENV` muss für `npm ci` **ungesetzt** sein. Das Root-`prepare`-Script
  (`lefthook install`) schreibt in die **geteilten** Git-Hooks — vorher sichern, danach zurückspielen
  (`D-13`). **Cold-Render-Regel** (`RUNTIME-CONTRACT.md` M-08) beachten.

## Handoff

- **PT25.3: `PASS` (2026-09-14) → Next: PT25.4.** Uebergabe in `PERFORMANCE-CONTRACT.md` §27.8: PT25.4 Write Set = §23.3 plus `HeroSection.tsx`/`EpigeneticsPage.tsx` (nur Hero-Dekoration, PERF-B05) und Fallback-Metriken fuer den Schrift-Swap-Shift auf `/de/contact`. Keine offenen Bild-Deltas mit Launch-Relevanz.
- **PT25.2: `PASS` (2026-09-14) → Next: PT25.3.** Uebergabe in `PERFORMANCE-CONTRACT.md` §26.12: PT25.3 Write Set unveraendert §23.2 (B04 lazy LCP-Bild Artikel, B05 Warm-CLS weiter offen); PT25.4 bekommt den latenten Schrift-Swap-Shift auf `/de/contact` (CLS 0,161). Lighthouse-LCP nur mit Spanne und Chrome-Gegenmessung bewerten (§26.9).
- **PT25.1: `PASS` (2026-09-14) → Next: PT25.2.** Uebergabe vollstaendig in
  `building-docs/PERFORMANCE-CONTRACT.md`: §3 Messumgebungen + Reproduktion, §5–§11 Baseline,
  §21 Bottlenecks (P1: B01–B05), §22 Drift, **§23 exakte Write Sets PT25.2/PT25.3/PT25.4**, §24 Proven.
  PT25.2 startet mit B01 (i18n vor Hydration), B02 (Entry-Chunk), B03 (Musterbefund-Locales) und misst
  vorher/nachher mit `npm run perf:*` gegen einen frischen LAB-Build; PREVIEW-Vergleiche erst nach einem
  Preview-Image vom selben Stand (Drift §22.1).

- **AP18-CLOSURE: `PASS` (2026-09-01).** Unabhängige Reverification bestätigt EVT 40/40 und
  C18 50/50: 5 aktuelle + 4 historische stabile IDs, x10 i18n-Parität, harte Negativvalidierung,
  sichere Date-only-/Europe-Berlin-Semantik, inklusive Multi-Day-Endtage, automatische ID-basierte
  Archivdeduplizierung und ein nicht-stales reales Highlight. Fixed-clock Production SSR/Client
  ist 10/10, Unit/Validation/Schema/Consent 55/55 und der breite production-like Browserlauf 23/23;
  G1/G3/G4, Search/Sitemap, Build, A11y/Responsive/Performance und Consent-Network-Gate sind PASS.
  Event Schema, Calendar und eventbezogenes Outbound Tracking bleiben für die aktuelle belegte
  Daten-/Aktionslage `NOT_REQUIRED`; es wurden keine Felder oder Aktionen erfunden. AP18 ist
  COMPLETE; AP19 ist das nächste Arbeitspaket und bleibt NOT STARTED.

- **AP15-CLOSURE: `PASS` (2026-09-01).** Unabhängige Reverification bestätigt EPI 40/40 und
  C15 50/50, die x10 Kernmatrix 100/100, G1/G3/G4/Search/Sitemap, Claim-/Resource-Hard-Gates,
  reale SQLite-Persistenz vor Handoff, Retry/Audit/Idempotenz, zentrales CRM-Routing sowie den
  nicht gemockten Produktions-Golden-Path. Foundation 13/13, Inquiry 12/12, fokussierte Units 15/15,
  finale AP15-Browsersuite 34/34 und separater Fresh/Denied/Granted-Consent-Networklauf 3/3 sind
  PASS; Axe serious/critical 0, Visual/Overflow und Production Client/SSR Build PASS. Ein im ersten
  Closure-Lauf sichtbarer SSR-Hydrationstest-Race wurde durch Warten auf den settled Network-State
  im Test deterministisch geschlossen; Produktnavigation und Gates blieben unverändert. AP15 ist
  COMPLETE; AP16 ist das nächste Arbeitspaket und bleibt NOT STARTED. AP22 bleibt NOT STARTED mit
  der früh innerhalb AP15 gelieferten Shared Foundation; seine volle Plattformarbeit bleibt offen.

- **PT15.7: `PASS` (2026-09-01).** Die finalen AP15-Primärtasks sind als zusammenhängendes
  Produktionssystem verifiziert: explizite Hub-/Deep-/Report-Matrix 100/100 für HTTP, Canonical,
  hreflang und Sitemap; reale Search-/Findability-Ziele; Claim-/Resource-Gates ohne Hard Finding;
  x10 Inquiry sowie ein nicht gemockter Full-Stack-Golden-Path mit SQLite-Persistenz, Outbox, Audit,
  zentralem CRM-Routing und genau einem HTTP-Handoff. Die frische Produktions-Browsersuite ist
  34/34 PASS, Typecheck/Lint/Prettier und Production Build sind PASS, Axe serious/critical
  repräsentativ 0 und fünf Responsive-/Visual-Smokes sind PASS. Die optionale repo-weite
  Sitemap-Browserprobe reproduziert ausschließlich die bekannte `/de/articles` Cold-SSR-Baseline
  `RD-11` (AP25/AP27); AP15 ist nicht verschlechtert. AP15 bleibt IN_PROGRESS, AP15-CLOSURE ist der
  nächste Task; AP16/AP22 bleiben NOT STARTED.

- **PT15.6 RERUN: `PASS` (2026-09-01).** Die eigene x10 Epigenetics Inquiry bindet genau
  `epigenetics_inquiry` an die vorhandene Shared Lead Foundation. Der dedizierte Endpoint validiert
  serverseitig, persistiert Identität, Locale/Source/Campaign/Panel/Focus/Origin Route und versionierte
  Processing-Consent-Evidence vor dem durable CRM-Outbox-Handoff und nutzt serverseitige Idempotenz.
  Transiente Fehler bleiben retryfähig, unbekannte Providerergebnisse terminal; ohne konfigurierten
  CRM-Provider bleibt `NO_PROVIDER_CONFIGURED` sichtbar ein Nicht-Erfolg. SendGrid ist nicht Source
  of Truth, Analytics-Consent ist keine Business-Voraussetzung. Journey-/HTTP-/Context-Tests 12/12,
  x10 Browser-/Network-/Axe-Fast-Delta 2/2, Typecheck/Lint/Prettier PASS. AP15 bleibt IN_PROGRESS;
  PT15.7 ist RELEASED, AP16/AP22 bleiben NOT STARTED.

- **AP15-LEAD-FOUNDATION-UNBLOCK: `PASS` (2026-09-01).** Die minimal notwendige gemeinsame Foundation
  ist früh innerhalb AP15 implementiert: persistenter SQLite-Lead-Store mit Compose-Volume,
  Journey-/Statusmodell, transaktionales persist-before-handoff, durable Outbox mit Retry und
  terminalem Zustand, Unique-Idempotenz, Audit-/Attempt-State, Consent Evidence, strukturierter
  Journey-Kontext sowie CRM-Adaptergrenze und zentrales Routing. Provider-unconfigured und
  Provider-result-unknown bleiben explizite Nicht-Erfolgszustände; Logs enthalten keine Payload-/PII-
  Felder. 13/13 Foundation-Tests, Migration/Compose, Typecheck/Lint und Node-20-Backendbuild sind PASS.
  Keine Epigenetics Inquiry UI, kein Journey-Endpunkt und keine Cross-Journey-Migration wurden
  gebaut. AP22 bleibt NOT STARTED und späterer Vollowner; PT15.6 ist RELEASED FOR RERUN, PT15.7 bleibt
  NOT RELEASED, AP16 bleibt NOT STARTED.

- **PT15.6: `BLOCKED_DEPENDENCY` (2026-09-01), Owner AP22 Lead Platform.** Read-only Capability-
  Discovery gegen Runtime, Dependencies, Daten-/API-/Delivery-/CRM-Verträge und Tests bestätigt die
  zwingenden Lücken: Persistenz, persist-before-handoff, Queue/Outbox/Retry/Dead-Letter,
  Audit-/Statusmodell, serverseitige Idempotenz und CRM-Adapter/Routing existieren nicht. Der heutige
  Contact-Endpunkt sendet synchron über SendGrid und verliert den Vorgang bei Providerfehler; Source,
  Locale und begrenzter Journey-Kontext werden nur in Mailtext übernommen, nicht dauerhaft
  gespeichert. Kein Produktivcode und keine Epigenetics-Sonderplattform wurden hinzugefügt. AP15
  bleibt IN_PROGRESS; PT15.7 und AP15 Closure sind nicht freigegeben; AP16 bleibt NOT STARTED.

- **PT15.5: `PASS` (2026-09-01).** Der reproduzierbare Resource-Guard bestätigt 29/29 physische und
  sichtbare Assets, 26 PDFs, drei ZIPs, 19 DE-/10 EN-Dateien, 10/10 ehrliche Locale-Disclosure,
  0 Broken Links und exakt 29 technisch wahre `FREE_PUBLIC`-Klassen. Der erweiterte ReportLab-Sweep
  prüft nun 26/26 PDF-Bodies ohne harte Claim-Findings. Typecheck/Lint/Prettier, G1/G3/G4/Search/
  Assets, Production Client/SSR Build, 5/5 task-eigene und 12/12 angrenzende No-Retry-Browserfälle
  sind PASS; DE/EN/CS Axe serious/critical, eager Dokumentrequests und Pre-Consent-Providerrequests
  sind 0. AP19-Kandidaten sind nur als zukünftiger Handoff dokumentiert, keine Gate-/Delivery-/CRM-
  Plattform wurde gebaut. Nächster Task ausschließlich PT15.6 mit AP22 Dependency Gate; AP16 bleibt
  NOT STARTED.

- **PT15.4: `PASS` (2026-09-01).** Der reproduzierbare Claim-/Regulatory-Guard bestätigt 40/40
  x10 Pflichttexte, vier sichtbare Rechtshinweise in 60/60 Reports, reale Quellenanker und 29/29
  Downloadziele; unsubstantiated medical/scientific, Guarantee-, CE/IVDR-Misclassification-,
  unapproved-partner-, numeric-price-, turnaround- und Schema-Amplification-Findings sind 0. Die
  Production-SSR-/Axe-Suite ist 3/3 ohne Retry, Typecheck/Lint/Prettier, 25/25 Unit-/Schema-Tests und
  G1/G3/G4/Search sind PASS. Acht PDF-Bodies bleiben ohne False-Ready-Behauptung im PT15.5 Asset-Gate.
  Nächster Task ausschließlich PT15.5; AP16 bleibt NOT STARTED.

- **PT15.3: `PASS` (2026-09-01).** Sechs x10 differenzierte Panelkarten führen mit kanonischem
  Panel-Slug auf sechs reale Reports; die 6×10 Zielmatrix liefert 60/60 HTTP 200. `panel` und
  `focus` sind allowlist-validiert, direkte URLs rekonstruieren Auswahl nach Reload und erhalten den
  Kontext über Report-Rückwege und die bestehende Contact-Inquiry, ohne Canonical/SEO oder Registry
  zu duplizieren. Typecheck/Lint/Prettier, 20/20 fokussierte Tests, G1/G3/G4/Search/Findability/Nav,
  Production Client/SSR Build, 4/4 task-eigene und 7/7 angrenzende No-Retry-Browserfälle sind PASS;
  Mobile Overflow <= 1 px, Axe serious/critical 0, eager Report-Chunks 0. Nächster Task ausschließlich
  PT15.4; AP16 bleibt NOT STARTED.

- **PT15.2: `PASS` (2026-09-01).** Drei Registry-Familien Grundlagen, Studienlage und Unterlagen
  liefern 30/30 locale-aware HTTP-200-Seiten mit echter x10 Webcopy, Self-Canonical, hreflang x10 +
  x-default de, Sitemap, Search, OG/Twitter und Breadcrumb JSON-LD. Die selektive A1–A4-
  Reimplementierung bleibt ohne Legacy-Shell/Wholesale-Merge; `EpiSubpage` konsumiert die AP10-
  Registry, reale Assetsprachen sind sichtbar und Unknown-Slugs echte 404. Typecheck/Lint/Prettier,
  G1/G3/G4/Search/Findability/Assets, 17/17 fokussierte Tests, Production Client/SSR Build und 5/5
  No-Retry-Browserfälle sind PASS. Nächster Task ausschließlich PT15.3; AP16 bleibt NOT STARTED.

- **AP13: `COMPLETE` · AP13-CLOSURE: `PASS` (C13 50/50 · SERV 40/40, 2026-08-31).** Die unabhängige
  Closure bestätigt neun kanonische, differenzierte Service Families auf einem gemeinsamen
  Template, 90/90 direkte locale-aware HTTP-200-Routen, echte Unknown-Slug-404, x10 Content,
  Self-Canonical/hreflang/Sitemap/OG/Schema, Hub/Search 9/9, GENERAL_SALES, Claim-/Parameter-Findings
  0 und keine AP14+-Vorziehung. Frische Gates: Typecheck, scoped Lint/Prettier, Unit/Component/Server
  356/356, G1/G3/G4/Search/Findability, Production Client/SSR Build und serielle No-Retry-
  Playwright-Suite 249/249. Axe über alle neun Families sowie Visual QA DE/EN/PL/FR/CS bei
  360/768/1024/1440/1920 px sind PASS. Nächstes Arbeitspaket AP14; AP14 bleibt `NOT STARTED`.

- **PT13.10: `PASS` (2026-08-31).** Kompatibilität & Integration rendert in allen zehn Locales aus
  dem gemeinsamen strukturierten Template: eigenständiger Anforderungs-/Verifikations-Hero, drei
  professionelle Integrationskontexte, drei Auswahlfragen, vier technische/organisatorische
  Prüfthemen, drei Workflow-Schritte und drei sichtbare FAQ mit identischem FAQPage-Schema. Proof und
  unbelegte Crosslinks sind ausgelassen; ein realer Registry-Artikel ist integriert. Alte universelle
  Kompatibilitäts-, automatische Schnittstellen-/Transfer-, Protokoll-, Volumen-, Setup-Zeit-,
  Security-, SLA-, Performance-, Zertifizierungs- und Garantieclaims werden nicht gerendert.
  G1/G4/G3/Search/Findability, Node-22-Typecheck, scoped Lint/Prettier, vollständige Tests 356/356,
  Production Client/SSR Build, fokussierte Browsermatrix 24/24 und finale serielle No-Retry-
  Integrationsmatrix 99/99 mit 90/90 kanonischen URLs sowie family-spezifische Browsermatrix 126/126
  sind PASS. Nächster Task ausschließlich AP13-CLOSURE; AP14 bleibt `NOT STARTED`.

- **PT13.9: `PASS` (2026-08-31).** Hormon-Tests rendert in allen zehn Locales aus dem gemeinsamen
  strukturierten Template: eigenständiger Hormon-Kontext-Hero, drei professionelle Einsatzkontexte,
  drei Auswahlfragen, die bereits kanonisch benannten Parameter TSH/AMH, drei Workflow-Schritte und
  drei sichtbare FAQ mit identischem FAQPage-Schema. Proof, Related Content und unbelegte Crosslinks
  sind bewusst ausgelassen. Alte Cortisol-/Testosteron-/Progesteron-/FSH-/fT3-/fT4-, Diagnose-,
  Therapie-, Medikations-, Dosierungs-, Fertilitäts-, PCOS-, Geschwindigkeits-, Genauigkeits-,
  Laborvergleichs-, IVDR- und Garantieclaims werden nicht gerendert. G1/G4/G3/Search/Findability,
  Node-22-Typecheck, scoped Lint/Prettier, gezielte Tests 29/29 und finale Production-Browsermatrix
  24/24 sind PASS. Nächster Task ausschließlich PT13.10; AP14 bleibt `NOT STARTED`.

- **PT13.8: `PASS` (2026-08-31).** Stoffwechsel & Herz rendert in allen zehn Locales aus dem
  gemeinsamen strukturierten Template: eigenständiger Stoffwechsel-/Herz-Kontext-Hero, drei
  professionelle Einsatzkontexte, drei Auswahlfragen, drei bereits benannte Messwerte, drei
  Workflow-Schritte und drei sichtbare FAQ mit identischem FAQPage-Schema. Proof, Related Content
  und unbelegte Crosslinks sind bewusst ausgelassen. Alte Referenzbereichs-, Akut-Ausschluss-,
  Troponin-/NT-proBNP-, Prognose-, Therapie-, Outcome-, Geschwindigkeits-, Genauigkeits-,
  Laborvergleichs-, Multiplex-, Abrechnungs- und Umsatzclaims werden nicht gerendert. G1/G4/G3/
  Search/Findability, Node-22-Typecheck, scoped Lint/Prettier, gezielte Tests 28/28 und finale
  Production-Browsermatrix 24/24 sind PASS. Nächster Task ausschließlich PT13.9; AP14 bleibt
  `NOT STARTED`.

- **PT13.7: `PASS` (2026-08-31).** Infektion & Entzündung rendert in allen zehn Locales aus dem
  gemeinsamen strukturierten Template: eigenständiger Marker-/Kontext-Hero, drei professionelle
  Versorgungskontexte, drei Auswahlfragen, vier bereits benannte Marker, drei Workflow-Schritte und
  drei sichtbare FAQ mit identischem FAQPage-Schema. Ein real veröffentlichter Artikel wird aus der
  kanonischen Zuordnung projiziert; Proof und unbelegte Crosslinks sind bewusst ausgelassen. Alte
  Schwellenwert-, viral/bakteriell-, Sepsis-, Therapie-, Antibiotika-, Echtzeit-, Geschwindigkeits-,
  Laborvergleichs-, Integrations-, Setup- und Supportclaims werden nicht gerendert. G1/G4/G3/Search/
  Findability, Node-22-Typecheck, scoped Lint/Prettier, gezielte Tests 27/27 und finale
  Production-Browsermatrix 24/24 sind PASS. Nächster Task ausschließlich PT13.8; AP14 bleibt
  `NOT STARTED`.

- **PT13.6: `PASS` (2026-08-31).** Präventions-Checks rendert in allen zehn Locales aus dem
  gemeinsamen strukturierten Template: eigenständiger diagnostischer Informationsbasis-Hero, drei
  professionelle Einsatzkontexte, drei Auswahlfragen, sechs bereits belegte Messwerte, drei
  Check-Schritte und drei sichtbare FAQ mit identischem FAQPage-Schema. Zwei real veröffentlichte
  Artikel werden aus der kanonischen Zuordnung projiziert; Proof, erfundene Check-Pakete und
  unbelegte Crosslinks sind bewusst ausgelassen. Alte Diagnose-, Ausschluss-, Früherkennungs-,
  Präventions-, Effizienz-, Umsatz-, Abrechnungs-, Geschwindigkeits- und Genauigkeitsclaims werden
  nicht gerendert. G1/G4/G3/Search/Findability, Typecheck, scoped Lint/Prettier, Node-22-Tests 18/18
  und finale Production-Browsermatrix 24/24 sind PASS. Nächster Task ausschließlich PT13.7; AP14
  bleibt `NOT STARTED`.

- **PT13.5: `PASS` (2026-08-31).** POC-Systemlösungen rendert in allen zehn Locales aus dem
  gemeinsamen strukturierten Template: eigenständiger System-/Workflow-Hero, drei professionelle
  Einsatzkontexte, drei Auswahlfragen, vier nicht-medizinische Systembausteine, drei
  Einführungs-Schritte und drei sichtbare FAQ mit identischem FAQPage-Schema. Drei real veröffentlichte
  Artikel werden aus der kanonischen Zuordnung projiziert; der IglooPro-Crosslink wird über die
  Registry auf die eigenständige Produktseite aufgelöst. AP14-Produktspezifikationen und AP22-Runtime
  wurden nicht dupliziert. Alte Turnkey-, nahtlose/automatische Integrations-, feste Setup-Zeit-,
  SLA-, Verfügbarkeits-, Geschwindigkeits-, Zertifizierungs- und Garantieclaims werden nicht mehr
  gerendert. G1/G4/G3/Search/Findability, Typecheck, scoped Lint/Prettier, Node-22-Tests 17/17 und
  finale Production-Browsermatrix 24/24 sind PASS. Nächster Task ausschließlich PT13.6; AP14 bleibt
  `NOT STARTED`.

- **PT13.4: `PASS` (2026-08-31).** Longevity rendert in allen zehn Locales aus dem gemeinsamen
  strukturierten Template: eigenständiger präventiver Hero, sichere Verlaufs-/Zielgruppen-/
  Fragestellungs-Copy, fünf bereits belegte Messwerte, drei Monitoring-Schritte und drei sichtbare FAQ
  mit identischem FAQPage-Schema. Der bestehende Artikel ist real und der Epigenetik-Crosslink wird
  über die Registry auf die eigenständige Säule aufgelöst; AP15-Fachcontent, Musterbefund und Inquiry
  wurden nicht dupliziert. Alte Lebensverlängerungs-, Outcome-, Risiko-, Interventionswirkungs-,
  Abrechnungs- und Geschwindigkeitsclaims werden nicht mehr gerendert. G1/G4/G3/Search/Findability,
  Typecheck, scoped Lint/Prettier, Node-22-Tests 16/16 und finale Production-Browsermatrix 24/24 sind
  PASS. Nächster Task ausschließlich PT13.5; AP14 bleibt `NOT STARTED`.

- **PT13.3: `PASS` (2026-08-31).** Beauty rendert in allen zehn Locales aus dem gemeinsamen
  strukturierten Template: eigenständiger professioneller Hero, sichere Problem-/Zielgruppen-/
  Fragestellungs-Copy, vier bereits belegte Messwerte, drei Workflow-Schritte und drei sichtbare FAQ
  mit identischem FAQPage-Schema. Der einzige Kontextlink ist Registry-resolviert auf IglooPro;
  Produktdetails, Proof und Related Content wurden nicht erfunden oder vorgezogen. Alte Ergebnis-,
  Anti-Aging-, Abrechnungs-, Geschwindigkeits- und Zahlungsbereitschaftsclaims werden nicht mehr
  gerendert. G1/G4/G3/Search/Findability, Typecheck, scoped Lint/Prettier, Node-22-Tests 15/15 und
  finale Production-Browsermatrix 24/24 sind PASS. Nächster Task ausschließlich PT13.4; AP14 bleibt
  `NOT STARTED`.

- **PT13.2: `PASS` (2026-08-31).** Dental rendert in allen zehn Locales aus dem gemeinsamen
  strukturierten Template: eigenständiger Hero, sichere Problem-/Zielgruppen-/Fragestellungs-Copy,
  vier bereits belegte Parameterlabels, drei Workflow-Schritte, drei sichtbare FAQ mit identischem
  FAQPage-Schema, reale veröffentlichte Artikel sowie Registry-resolvierte Crosslinks auf
  Implantologie und IglooPro. Der lange Legacy-Rich-Content wird für Dental nicht mehr ausgegeben;
  Proof sowie Umsatz-/Outcome-/Garantieaussagen wurden nicht übernommen. G1/G4/G3/Search/
  Findability, Typecheck, scoped Lint/Prettier, Node-22-Tests 16/16 und finale Production-Browsermatrix
  24/24 sind PASS. Nächster Task ausschließlich PT13.3; AP14 bleibt `NOT STARTED`.

- **PT13.1: `PASS` (2026-08-31).** `ServicePage` ist ein dünner Resolver auf die neun Records aus
  `services.tsx` und die Registry-Familie `service-detail`. Das gemeinsame Template unterstützt
  Breadcrumb, einen H1, Problem/Nutzen, Zielgruppen, Fragestellungen, optionale Marker, geordneten
  Workflow, optionalen Proof/FAQ, reale Related/Crosslinks, Disclaimer und Registry-backed
  `GENERAL_SALES`; undefinierte Slots bleiben leer. G1/G4/Search/Findability, Typecheck, scoped
  Lint/Prettier, Node-22 Unit/Component/SEO/Registry 28/28, Production Build und gezielte
  Browsermatrix sind PASS. Dental bleibt bis
  PT13.2 ausdrücklich im bestehenden x10 Legacy-Rich-Content-Slot; keine medizinische Ersatzcopy,
  keine PT13.2+-Fachseite und keine AP14-Arbeit wurde erzeugt. Nächster Task ausschließlich PT13.2.

- **AP11: `COMPLETE` · PT11.1–PT11.6 `PASS` · AP11-CLOSURE `PASS (50/50, 2026-08-28)`.** Hero, ROI-Kontext und
  Final CTA bilden genau drei x10-`GENERAL_SALES`-Einstiege. Alle führen locale-aware auf das reale
  Kontaktformular und tragen `source=homepage`, `journey=general_sales` sowie die feste Section
  deterministisch bis in den allowlisted bestehenden Mail-Payload; direkte Analytics-/Marketing-
  Calls 0. Der reale nutzereingabe-basierte ROI-Rechner bleibt unverbindlich und consent-gated; drei
  reale Article-Teaser und der Registry-validierte Article-Hub bilden den Knowledge-Einstieg.
  Response-/Delivery-Garantien wurden aus dem Final CTA entfernt. `DG11-01` ist
  `READY_FOR_OWNER` für AP19; AP22-/AP23-Plattformarbeit wurde nicht vorgezogen. Unit/Component/Server
  19/19, Typecheck/Lint/Prettier, Production Build und Browsermatrix 11/11 PASS. PT11.6 ergänzt vier
  sichtbare claim-sichere FAQ je Locale mit exakter AP09-Schema-Parität, locale-aware Homepage-Meta,
  Self-Canonical/hreflang x10/`x-default=de`, OG/Twitter-Parität, genau ein H1, page-level a11y/
  performance und durch Closure erweiterte visuelle Prüfung über sechs Viewports/DE+PL. G4/G3,
  Unit 39/39 und die breite
  AP11/SEO-Playwright-Matrix 79/79 sind PASS. Die unabhängige Closure bestätigt zusätzlich Full Unit
  319/319, G1/G3/G4/Search/Findability/Assets, Production Build, No-Retry-Browsermatrix 144/144,
  x10-SSR 200/H1/Self-Canonical 10/10, Homepage-main Axe serious/critical 0 und Visual QA 6/6.
  Claim Register `HCL-001`–`HCL-014` ist aktuell; `DG11-01` bleibt AP19-ownergebunden und AP12 bleibt
  `NOT STARTED`.

- **PT11.3 Handoff (historisch, durch PT11.4 fortgeschrieben): `PASS` (2026-08-28).** Direkt nach
  Trust/Proof stehen Diagnostik, IglooPro und Epigenetik als drei visuell gleichgewichtete, semantisch
  eigenständige Karten. Alle drei Ziele sowie Dental, Beauty und Longevity werden aus der zentralen
  Registry bzw. deren realer `services.tsx`-Quelle abgeleitet und antworten in allen zehn Locales 200;
  Broken Links und Homepage-`/services*`-Ziele sind 0. Die drei priorisierten Diagnostics-Einstiege
  zeigen nur Titel, bestehende Biomarkerzeile und CTA; neun Services, IglooPro-Detailcontent und
  Epigenetics-Fachjourney wurden nicht dupliziert. Die frühere ungleichgewichtete Kombination aus
  IglooPro-Performance-Setup, Specialty-Widget und großem Epigenetics-Teaser wird nicht mehr gerendert.
  Unit 4/4, G4 und Production-Browsermatrix 11/11 inklusive x10, 200-Zielen, Fokus und Mobile-Overflow
  PASS; Desktop/Mobile visuell geprüft. Claim Register `HCL-001`–`HCL-009` und Deep-Link-Matrix sind
  aktuell. Keine PT11.4+, AP12- oder spätere Owner-Arbeit wurde vorgezogen.

- **PT11.2 Handoff (historisch, durch PT11.3 fortgeschrieben): `PASS` (2026-08-28).** Die Homepage-TrustBar
  zeigt x10 vier source-gebundene Produktsignale mit Claim IDs `HCL-002`–`HCL-005`; der frühere
  globale Nobel-Biocare-Partnerclaim, die quantitative LFA-Behauptung und Logos werden dort nicht
  ausgegeben. Proof zeigt genau die bereits produktive namentliche Bastian-Wessing-/MVZ-Referenz mit
  realem 300×300-WebP und nur dem vorhandenen Schulungs-/Support-Satz (`HCL-006`). Vier weitere
  Quelldatensätze bleiben mangels gleich starker Freigabeevidenz aus dem Homepage-Output; Sterne,
  Rating/Review-Zahlen, Carousel/Autoplay und Proof-CTA sind 0. Unit 3/3, G4 und Production-
  Browsermatrix 11/11 inklusive x10, Semantik und Mobile-Overflow PASS. Claim Register und
  Content-Matrix waren damit aktuell. Keine damalige spätere Owner-Arbeit wurde vorgezogen.

- **PT11.1 Handoff (historisch, durch PT11.2 fortgeschrieben): `PASS` (2026-08-28).** Der Hero liefert SSR-first in
  allen zehn Locales eine konkrete PolarisDX-B2B-Positionierung, einen dominanten `GENERAL_SALES`
  Link zum realen locale-aware Kontaktformular (`Angebot anfragen` in DE) und einen getrennten
  Diagnostics-Discovery-Link. Der frühere Vierfach-Slider, seine Autoplay-Logik und unbelegten
  Hero-Stat-/Availability-Claims sind entfernt. Ein einziges vorhandenes 18,512-Byte-IglooPro-WebP
  ist dimensioniert, eager/high geladen und exakt dasselbe Preload-Medium. Unit 5/5 und Production-
  Browsermatrix 11/11 inklusive SSR/x10, Mobile-Reihenfolge, Fokus, Bildload und Overflow PASS.
  `HOMEPAGE-CONTRACT.md` ist initial und im Context Index registriert. Keine damalige spätere
  Owner-Runtime wurde vorgezogen; AP12 blieb `NOT STARTED`.

- **AP10: `COMPLETE` · PT10.1–PT10.4 `PASS` · AP10-CLOSURE `PASS (50/50, 2026-08-28)`.** Bekannte
  unpräfixierte Seiten, `/services*`, Terms/S3-Aliase, sechs Article-ID-Wechsel und sechs alte
  Service-Unterstrich-Slugs besitzen echte locale-aware HTTP 301 in genau einem Hop mit Query-Erhalt
  und realem 200-Ziel. Alle aktuell repository-bekannten Altpfade tragen genau eine der vier
  PT10.2-Entscheidungen; ersatzlose Artikel/Backlog-Pfade liefern direkt 404 ohne Home-Softmigration.
  Befund-Fragmente bleiben realistisch clientseitig kompatibel; externe Discovery gehört AP29.
  Redirect-Loops und unnötige Chains: 0. Die zentrale typisierte Registry speist App, Known Paths,
  Sitemap, Search, SEOHead-Indexability, Redirect-Targets, Navigation-Validierung und Testmatrix;
  G1 PASS / CI ACTIVE, stale Mirrors 0, DG09-01 `RESOLVED`. Die Production-SSR-Matrix bestätigt
  430/430 kanonische x10-Routen mit 200, alle Migrationen mit 301 sowie unbekannte statische und
  dynamische Pfade mit 404; Soft-404/Loops/Chains 0, 404 SEO korrekt. G2/G9 PASS / CI ACTIVE;
  `ROUTING-CONTRACT.md` §2.1–§2.5 ist aktuell. `ROUTE-01`–`ROUTE-40` sind 40/40 PASS; alle 12 Risiken
  sind mitigiert oder AP29-ownergebunden; offene AP10-Blocker 0. **Next work package: AP11. AP11
  bleibt NOT STARTED.**
- **AP09: `COMPLETE` · AP09 Closure: `PASS (50/50, 2026-08-28)` · PT09.1–PT09.5 `PASS`.** SEOHead
  ist konsolidiert;
  Canonical Host
  `https://polarisdx.net`; x10-hreflang und `x-default=de`; OG/Twitter und 404-SEO-Vertrag PASS;
  Sitemap 39 Families/390 eindeutige x10-URLs, Consumer 3×10, Epigenetics/Befunde x10, dynamische
  Slugs source-derived, honest `lastmod`, XML/G3/CI PASS und Sitemap/noindex-Widersprüche 0.
  Consumer SEO 3×10/30 von 30 mit Self-Canonical, hreflang, Sitemap, index/follow, produktbezogenem
  Social Meta, lokalem Alt, claim-safe Product-Schema und realen Inlinks PASS; Consumer-Hub bewusst
  NOT_REQUIRED. Structured Data ist zentral konsistent: Organization/WebSite, reale Breadcrumbs,
  selektives Product, visible-only FAQ, Article/Event-Datenintegrität und Medical-/Claim-Safety PASS;
  Claim Amplification und Preview-/Dev-Host-Leakage jeweils 0, Coverage Matrix aktuell. `DG09-01` ist
  `READY_FOR_OWNER` für AP10 PT10.3 (kein AP09-Closure-Blocker, Launch-Blocker). Keine zentrale Route
  Registry gebaut. Robots/Sitemap/API-/Asset-/Consumer-Crawlregeln sind technisch konsistent, der
  bestehende Allow-Intent für 39 spezifische Bots ist erhalten; Meta-Guard 290/290 ohne Hard Finding,
  OG-/Twitter-Alt und produktive Hosts sind über 390/390 Sitemap-Seiten grün. G3 und Relaunch-CI sind
  aktiv. Der unabhängige Closure-Lauf bestätigt zusätzlich 40/40 SEO-Invarianten, 390/390 direkte
  Produktionsziele, vier 404-Fälle und 0 False-ready Claims. **Next work package: AP10. AP10 bleibt
  bis zu seinem seriellen Start NOT STARTED.**
- **AP07: `COMPLETE` · AP07 Closure: `PASS` (43/43, `C07-01`–`C07-43`)**. PT07.1–PT07.3 alle
  `PASS`; Search Index, SearchModal und Internal Findability sind ready. Die sieben offenen
  `DSI-01`–`DSI-04`/`DLI-01`–`DLI-03` bleiben ownergebunden und ohne False Ready erhalten.
- **Next work package: AP08 — Internationalisierung / 10 Sprachen — NOT STARTED.**
- **AP04: `COMPLETE`** · **AP04 closure: `PASS` (32/32, `C04-01`–`C04-32`)**. PT04.1–PT04.4 alle `PASS`,
  AP04-RECOVERY `PASS`. Content audit: recorded · Content types: standardized · Launch content: recorded ·
  Asset readiness: recorded · Content matrix: final (`CONTENT-MATRIX.md`) · Deferred gates: carried forward.
- **Next work package: AP05 — Sales-Machine Design-System und Light-Theme-Grundlage — NICHT gestartet.**
- **Branch-Zusammenführung 2026-08-25 — `main` trägt jetzt die Relaunch-Linie.** Merge `e9e32be`
  (`-s ours`, Baum unverändert = AP04-Stand) nimmt `main` als zweiten Elternteil auf; die vollständige
  `main`-Historie bleibt erreichbar und ist zusätzlich als Branch **`archive/main-pre-relaunch`**
  (auf `origin`) und Tag `backup/main-f2d5da4` gesichert. **Offener selektiver Import:** `f2d5da4`
  („Future Forum Berlin 2026") ist der einzige `main`-Commit nach `d0fdf29` und wurde **nicht**
  übernommen — Cherry-Pick konfliktiert auf 13 Dateien, weil die Event-Datenmodelle divergiert sind.
  Geführt als **`A26`** in `BRANCH-RECONCILIATION-MAP.md` §19, Owner **AP18**.
- **Betriebsbefund aus dem Preview-Deployment (2026-08-25) — gehört AP28, nicht AP05:**
  `server.ts:775` bindet hart auf `127.0.0.1`. Die Relaunch-Linie ist damit **nicht containerfähig** —
  der Container meldet `healthy` und liefert trotzdem `502`, weil der Prozess hinter dem Docker-Portmapping
  unerreichbar ist. `main` bindet `0.0.0.0`, das Backend nutzt bereits `LISTEN_HOST || '0.0.0.0'`.
  Zusätzlich kollidiert der fest verdrahtete Compose-Port `127.0.0.1:2026` mit dem produktiven
  `polarisdx.net`-vhost. Festgehalten als **`DD-18`/`DD-19`** mit Belegen in
  `DEPLOYMENT-CONTRACT.md` §6.1 und den Nachweisen **`D-T23`–`D-T25`**. Owner **AP28 PT28.2/PT28.4**.
  **`server.ts` ist G3** — nicht nebenbei ändern.
  Der Preview auf `preview.polarisdx.net` läuft als Zwischenlösung mit `network_mode: host` über einen
  Override außerhalb des Repositories; das ist ausdrücklich **kein** Zielzustand (verletzt `DEP-37`).
- **AP05-Handoff — verbindlich:** AP05 darf starten. Die **10 offenen Deferred Gates** `DG-01`–`DG-09`
  sind **nicht** AP05-Aufgaben und dürfen von AP05 weder übernommen noch geschlossen noch als erledigt
  behandelt werden. Ihre Owner sind AP08, AP15, AP16, AP17, AP19, AP20, AP21, AP22 sowie externe
  Fachfreigaben; sie werden vor den Launch-Gates 1, 3, 4 und 6 abgenommen. Das Design-System hängt an
  keinem dieser Gates (`C04-32`, `MASTER-SCOPE.md` §7 führt keine Abhängigkeit „Content x10 →
  Design-Fundament").
- **AP04 darf weiterhin nicht auf `COMPLETE` gesetzt werden**, solange PT04.3, PT04.4 und die Closure
  nicht gelaufen sind. Die Recovery hat **kein** PT-Ergebnis vorweggenommen.
- **AP05: NOT STARTED.** AP04-Closure ist nicht gelaufen und AP04 ist nicht `COMPLETE`.
- **AP06: NOT STARTED.** Vorgänger AP05 ist `COMPLETE`, Closure `PASS` — AP06 ist freigegeben, aber nicht begonnen.
- **AP03: `COMPLETE`** · **AP03 closure: `PASS` (24/24, `C03-01`–`C03-24`)** · Last completed PT of AP03:
  **PT03.4**. Alle vier Primärtasks PT03.1–PT03.4 sind `PASS`.
- **AP02: `COMPLETE`** · **AP02 closure: `PASS` (23/23, `C02-01`–`C02-23`)** — unverändert erhalten.
- **AP01: `COMPLETE`** · AP01 closure: `PASS` (43/43) · **AP00: `COMPLETE`**, Closure `PASS` — beide
  unverändert erhalten
- Decision Locks: **18/18 `LOCKED`**, durch PT02.1–PT02.5, den AP02-Closure-Lauf, PT03.1–PT03.4 und
  **PT04.1**, **PT04.2** und **PT04.3** unverändert;
  `MASTER-SCOPE.md`, `DECISIONS.md`, `PROJECT-CONSTRAINTS.md` und `SCOPE-CHANGELOG.md` sind im gesamten
  AP02-Delta **unberührt**. Baseline
  `feat/home-leadmagnet@961f65d` bleibt gesperrt und ist Ancestor des HEAD.

Kanonische Ausführungsevidenz AP01: **`building-docs/AP01-RECONCILIATION-RESULT.md`** (§1–§9).
Kanonische Ausführungsevidenz PT02.1: **`building-docs/RUNTIME-CONTRACT.md`** · PT02.2:
**`building-docs/ROUTING-CONTRACT.md`** · PT02.3: **`building-docs/CONTENT-ASSET-CONTRACT.md`** ·
PT02.4: **`LEAD-DATA-CONTRACT.md`** (Hub, §2.1/§3.1) mit `BACKEND-API-CONTRACT.md`,
`LEAD-DELIVERY-CONTRACT.md` und `CRM-INTEGRATION.md` · PT02.5: **`DEPLOYMENT-CONTRACT.md`** · PT03.1–PT03.4:
**`building-docs/IA-INVENTORY.md`** · **PT04.1: `building-docs/CONTENT-MATRIX.md`** — das jeweilige
Artefakt ist der Nachweis; ein zweiter Report wird dafür nicht angelegt.

Was PT02.1 hergestellt hat:

- **Ist/Soll getrennt:** §3.1 hält den gemessenen Rendering-Ist-Zustand fest (SSR-Entry, Hydration,
  Express-SSR-Pfad, Head-Injektion, Code-Splitting, Cold-Render-Verhalten, 404-Handshake,
  Runtime-Error-Pfad, Consumer, Epigenetik) — als Evidenz, ausdrücklich **nicht** als Ziel.
- **Zielvertrag RT-38–RT-70:** SSR als Standard für jede indexierbare Seite, Hydration-Determinismus,
  Lazy-Loading-Grenzen, saubere Trennung 404 vs. Runtime Error, ein kanonischer Head-/SEO-Pfad,
  Consumer × 10 und Epigenetik im normalen SSR-Vertrag.
- **Testbarkeit:** Zielmodell §5.4/§5.5 (Rendering-Pfad und Antwortklassen-Tabelle), Nachweise
  `RT-T14`–`RT-T22`, Modifikationsregeln `M-08`–`M-11`, Owner-Grenzen §11.1.
- **Schulden statt Reparaturen:** `RD-11`–`RD-16`, jede mit Owner-AP. **Keine** wurde behoben.

Was PT02.2 hergestellt hat:

- **Ist/Soll getrennt:** §3.1 klassifiziert die reale Routing-Wahrheit in acht Handspiegel (React Router ·
  Known Paths/Status · drei Sitemap-Tabellen · Search · Redirects · Canonical/hreflang · Navigation ·
  Tests) — als Evidenz, ausdrücklich nicht als Ziel.
- **Zielvertrag R-17–R-53:** zehn Locales aus der URL, unpräfixierte URLs nur als Redirect-Einstieg,
  13 Route-Klassen, eine kanonische Routing-Wahrheit mit 14 konzeptionellen Metadatenfeldern, klare
  Grenze Registry ↔ Content-Datenquelle, dynamische Slug-Auflösung mit echter 404, Redirect-Klassen
  A–E, verbindliche Statusmatrix, Canonical-/hreflang-Ableitung, Sitemap/Search/Navigation als
  **Konsumenten**, Consumer × 10, Epigenetik als eigenständige Säule.
- **Testbarkeit:** Nachweise `T-11`–`T-20`, Zuordnung der geforderten `RTG-01`–`RTG-14` auf die
  bestehende `R-`/`T-`-Konvention (§8.2), Modifikationsregeln `M-06`–`M-08`, Owner-Grenzen §10.1.
- **Schulden statt Reparaturen:** `RD-8`–`RD-14`, jede mit Owner-AP. **Keine** wurde behoben; `RD-2`
  (`/services*`) und `RD-6` (Consumer-`/en/`-Zwang) sind nun ausdrücklich als Zielverletzung benannt.

Verbindlicher Rahmen für PT02.3:

- **`ROUTING-CONTRACT.md` ist die einzige kanonische Routing-Wahrheit.** PT02.3 legt keinen zweiten
  Routing-, URL- oder Status-Contract an und verschiebt keine Routing-Entscheidung in die
  Content-Ebene.
- **R-28/R-33 sind die Schnittstelle:** die Registry kennt Existenz und Policy, die fachliche
  Datenquelle besitzt die gültigen Slugs. PT02.3 modelliert diese Quellen, ohne die Routing-Wahrheit zu
  duplizieren.
- AP02 bleibt Zielbild-Arbeit: es beschreibt die Architektur, es implementiert sie nicht.

Weiterhin gültiger AP01-Rahmen (nicht dupliziert, nur gezeigt, wo er steht):

- Baseline `feat/home-leadmagnet@961f65d` gesperrt; `main@d0fdf29` und `redesign/preview@5673b61` bleiben
  **ausschließlich selektive Quellen**, keiner ist Ancestor der Linie
  (`AP01-RECONCILIATION-RESULT.md` §1, §3, §4).
- **`BG-01`–`BG-12` gelten weiter** und sind vor jedem Merge in die Relaunch-Linie erneut zu prüfen
  (§2; Nachweismethodik §3.4, §4.5, §7.6, §9.5).
- **Toolchain:** npm, ein `package-lock.json` je Paket, Clean Install `npm ci` **im Root und in
  `server/`**; der Node-Vertrag ist dokumentiert, aber **nicht gepinnt** (`D-11`, AP28 PT28.7) — §7.
- **30 dokumentierte Schulden `D-01`–`D-30`** mit Evidenz und Owner-AP, keine AP01-blockierend (§8);
  die schwerste bleibt `D-25` (vier externe Hosts vor jeder Einwilligung, AP06/AP22/AP23/AP26).

Was PT02.3 hergestellt hat:

- **Ist/Soll getrennt:** §3.1 klassifiziert den realen Content-/Asset-Bestand (A–H) samt fünf
  strukturell entscheidenden Befunden — Asset-Identität in Übersetzungsdateien, kein Gating, zwei
  Download-Kataloge, lokalisierte Datums-Strings, fehlende Consumer-OG-Bilder.
- **Zielvertrag CA-01–CA-40:** vier Schichten mit getrennter Verantwortung, stabile fachliche Identität
  getrennt vom Slug, strukturierte Werte statt vorformatierter Texte, i18n-Grenze, route-spezifisch
  ladbare Spezialinhalte, prüfbare Asset-Referenzen, explizit modellierte Sprachvarianten,
  PUBLIC/GATED, Security-/Privacy-Grenzen und eine klare CMS-Abgrenzung.
- **Domänenmodelle §5:** Musterbefund, Artikel, Service, Event und Resource/Download, dazu die Grenze
  Content ↔ Route Registry (§5.1) und Content ↔ SEO (§5.7). `events.ts` ist als Vorbild benannt.
- **Testbarkeit:** `CA-T1`–`CA-T14`, Zuordnung der geforderten `CONTENT-01`–`CONTENT-16` auf die
  `CA-`-Konvention (§9.1), Regeln `CM-01`–`CM-06`, Owner-Grenzen §11.
- **Schulden statt Reparaturen:** `CD-1`–`CD-10`, jede mit Owner-AP. **Keine** wurde behoben; sprachliche
  Lücken bleiben in `I18N-CONTRACT.md` §5 geführt statt dupliziert.

Was PT02.4 hergestellt hat:

- **Kein fünftes Dokument.** Die Lead-/Backend-Domäne besaß bereits vier kanonische Verträge; PT02.4 hat
  sie gegen den realen Stand geprüft, die Lücken geschlossen und mit **§2.1 (Vertragslandkarte)** einen
  eindeutigen Einstieg geschaffen.
- **Ist/Soll getrennt:** §3.1 misst den Backend-Ist-Zustand (A–K) — fünf Endpunkte, keine Persistenz,
  kein CRM, keine Queue, Erfolg = „SendGrid hat angenommen". Die Messung bestätigt die dokumentierte
  Schuld und fand **keine neue**.
- **Geschlossene Lücken:** LD-27 (Systemgrenzen inkl. Browser-Speicher), LD-28 (Deduplication ≠
  Idempotenz), LD-29 (`TBD_OWNER_LEGAL` statt erfundener Frist), LD-30 (Löschkonsistenz über Jobs,
  Dead-Letter und Sicherungen), LD-31 (kein Chat im Zielmodell), LD-32/LD-33 (Anbieterneutralität),
  API-21–API-23 (keine sensiblen Daten in der URL, Origin-/CORS-/CSRF-Entscheidung je Endpunkt, kein
  offener Relay).
- **Testbarkeit:** §9.1 ordnet die geforderten `LEAD-01`–`LEAD-22` auf die vier bestehenden
  ID-Systematiken zu, ohne eine fünfte einzuführen.

Was PT03.3 hergestellt hat:

- **Sieben Kernjourneys `J-01`–`J-07`** (§9.2) mit Zielgruppe, Startpunkten, Zwischenstationen,
  Seitenfamilien, primärer und sekundärer Conversion, AP02-Lead-Typ, Success-/Failure-State,
  Crosslinks, Sprachumfang und Owner-APs.
- **Gemeinsame Journey-Regeln** (§9.1): Lead-Ziel Persistenz + CRM statt Mail-only, Consent-Grenze ohne
  Tracking-Vorgriff, zehn Locales, CTA-Naming, konzeptionelle Failure-Zustände.
- **Sackgassenanalyse** (§9.4): `J-05` existiert heute gar nicht (kein Gate), `J-03` ist im Einstieg
  verengt und ohne eigene Inquiry, `J-04` endet im Einheits-CTA, `J-06` ist sprachlich blockiert.
  Jede Lücke mit Debt-ID und Owner-AP, keine behoben.

Was PT03.4 hergestellt hat:

- **Header-IA** (§10.3) mit sieben Slots plus Sales-CTA, Search und Language Switcher; **Epigenetik als
  eigener Hauptnavigationspunkt** (§10.5), Diagnostik davon getrennt (§10.4).
- **Footer-IA** (§10.7) mit verbindlichem Epigenetik- und Support-Einstieg.
- **Consumer-Findability** (§10.8): bewusst kein B2B-Hauptmenüpunkt, dafür vier benannte Kanäle.
- **Search-, Breadcrumb-, ChapterNav- und Crosslink-Policy** (§10.9–§10.12) inklusive
  Ergebniskategorien, fachlicher Breadcrumb-Hierarchien, ChapterNav-Eignungskriterien und einer
  ausdrücklichen Absage an SEO-Linkfarmen.
- **Finale Klassifikationsmatrix §10.15** über alle 27 Seitenfamilien — sieben Spalten, keine offene
  Klassifikation; sie löst die vorläufigen Werte aus §8.6 ab.
- **Locale-sichere Verlinkung** (§10.14) und Redirect-/404-Findability (§10.16).

Was AP03 an AP04 und die späteren Owner übergibt (`AP03.md` §19):

- vollständiges kanonisches IA-Inventar · Seitentyp-Taxonomie · Zielgruppen-/Aufgaben-/CTA-Matrix ·
  Sprachumfang je Seitenfamilie · Navigations-/Findability-Matrix · sieben Kernjourneys · Epigenetik als
  eigene Säule · Consumer als 10-sprachigen SEO-Bereich · gated Secondary-Conversion-Journey ·
  allgemeines CTA-Naming · Breadcrumb-/ChapterNav-Regeln · Search-/Crosslink-Zielrollen ·
  `IAD-01`–`IAD-19` mit Owner-AP.
- **AP03 übergibt keine** implementierte Navigation, keine neuen Routen, keine Search-Änderung, keine
  Übersetzung und keine umgebaute Seite.
- Spätere Owner: AP04 (Content), AP06 (Navigation), AP07 (Search), AP08 (10 Sprachen), AP09 (SEO),
  AP10 (Routing), AP11–AP21 (Seiten), AP22 (Lead), AP27 (Guards).

Was PT03.2 hergestellt hat:

- **Zehn primäre Seitentypen** `T1`–`T10` aus `MASTER-SCOPE.md` AP03 PT03.2, plus eine getrennte
  technische Klassifikation für Redirect Sources, 404 und technische Pfade (§8.1/§8.5).
- **Rollenmodell je Typ** (§8.2): Zielgruppe, Absicht, Aufgabe, primärer und zulässige sekundäre CTAs,
  typische Einstiege und nächste Schritte, Conversion-Rolle, Owner-AP.
- **Rollenmatrix über alle 27 logischen Seiten** (§8.4): genau ein primärer Typ je Seite, keine
  `UNCLASSIFIED`; dazu Zielgruppe, Absicht, Aufgabe, primärer und sekundärer CTA sowie Conversion-Rolle
  mit AP02-Lead-Typ.
- **Kontrollierte Vokabulare** (§8.3) statt Ad-hoc-Begriffen: 5 Zielgruppen, 11 Absichten, 9 Aufgaben,
  12 CTA-Rollen, 4 Conversion-Rollen.
- **Bewusste Entscheidungen statt URL-Automatik:** S3-Leitlinie und Vitamin-D3-Implantologie sind
  `knowledge-landing` und **keine** Service-Details; der B2B-Vitamin-D3-Spray ist `T4` und **nicht**
  die Consumer-Familie; Support trägt **keinen** Sales-CTA; Legal trägt bewusst `NONE`.
- **Schulden statt Reparaturen:** `IAD-12`–`IAD-14`, jede mit Owner-AP und Gate-Bezug. **Keine**
  wurde behoben.

Was PT03.1 hergestellt hat:

- **Ein kanonisches IA-Artefakt**, weil keines existierte (`AP03.md` §5.1/§5.2): `IA-INVENTORY.md`.
  Es ersetzt die Route Registry **nicht** — Pfade, Locale-Policy und Status bleiben
  `ROUTING-CONTRACT.md` (§5.3 dort).
- **Vollständiges Inventar (§4–§7):** 27 Seitenfamilien und Rollen `P-01`–`P-27`, dazu 6 Redirect
  Sources `X-01`–`X-06`, der Not-Found-Zustand `N-01` und 6 technische Pfadklassen `T-01`–`T-06`.
  Pflichtabdeckung erfüllt: 10 Hauptseiten · 9 Diagnostik-Services · IglooPro · Epigenetik-Hub +
  3 Vertiefungen · 6 Musterbefunde · 6 Artikel · Events · Downloads/Resources · 3 Consumer-Familien ·
  About/Contact/Support/Legal · 3 Spezialseiten · Legacy/Redirects · 404 · technische Abgrenzung.
- **CURRENT und TARGET getrennt** über `PRESENT`/`PARTIAL`/`PLANNED`/`LEGACY`/`REDIRECT_SOURCE`/
  `TECHNICAL`/`NOT_FOUND`; aus keinem Ist-Mangel wurde eine Product Decision abgeleitet.
- **Route Pattern und Ressource getrennt** (§2.3): 9 Services, 6 Musterbefunde, 6 Artikel als
  Ressourcen ihrer fachlichen Quelle; Events sind Inhalt der Seite, keine eigene Route.
- **Schulden statt Reparaturen:** `IAD-01`–`IAD-11`, jede mit Owner-AP und Launch-Gate-Bezug. **Keine**
  wurde behoben.

Verbindlicher Rahmen für PT03.2:

- **PT03.2 erweitert `IA-INVENTORY.md` §8**, es legt kein zweites IA-Dokument an.
- Zu füllen sind `IA-03`–`IA-07`; die Arbeitsliste sind die Zeilen mit `TO_BE_FINALIZED_PT03.2`.
- Journeys (PT03.3) und Navigation/Findability (PT03.4) bleiben unberührt.

Was PT02.5 hergestellt hat:

- **Ist/Soll getrennt:** §3.1 misst den Betriebs-Ist-Zustand ohne Dienststart und ohne Secret-Zugriff.
  Von `REST-01` sind heute Docker/Compose, Reverse Proxy davor, Restart Policies und Secrets außerhalb
  des Images erfüllt — **nicht** Persistenz, Backupfähigkeit, vollständige Healthchecks, Monitoring und
  image-basiertes Rollback.
- **Geschlossene Lücken:** DEP-37–DEP-40 (privates Netz, keine unnötige Exposition), DEP-41–DEP-45
  (Proxy-Detailvertrag inkl. Forwarded-Header und `no-store`-Verträglichkeit, keine SPA-Konfiguration als
  Produktionswahrheit), DEP-46–DEP-49 (anwendungsnahe Gesundheit, Readiness ≠ Startreihenfolge, keine
  Nebenwirkungen), DEP-50–DEP-53 (strukturierte, datensparsame, korrelierbare Logs), DEP-54–DEP-57
  (Legacy ist keine Wahrheit, Docker/Compose-Grenze, Anbieterneutralität, Allowlist-Bezug).
- **Ausfallmodi §5.6:** zwölf Fälle vom Web-Ausfall bis zum überfälligen Restore-Test, jeweils mit
  Erkennung und erwarteter Antwort der Architektur.
- **Schulden statt Reparaturen:** `DD-15`–`DD-17` neu, `DD-1`–`DD-14` bestätigt. **Keine** behoben.

Verbindlicher Rahmen für `AP02-CLOSURE`:

- Die Closure ist **Validator, kein Primärtask**: sie prüft den realen Repository-Zustand, nicht die
  Reports — Vorbild ist `AP01-RECONCILIATION-RESULT.md` §9.
- **AP02 darf erst durch die Closure `COMPLETE` werden.** Bis dahin bleibt der Status `IN_PROGRESS`.
- **AP03 bleibt gesperrt**, bis die Closure `PASS` meldet.

- **Die Content-/Lead-Grenze aus PT02.3 ist eingelöst:** die Ressource kennt Zugangsklasse und
  Resource-ID (`CONTENT-ASSET-CONTRACT.md` CA-30/CA-33/CA-34), die Lead-Seite kennt Entitlement,
  Persistenz und Zustellung (`LEAD-DELIVERY-CONTRACT.md` LDV-24, `BACKEND-API-CONTRACT.md` §5.1).
  `DEC-RL-014` verlangt weiterhin mindestens einen gated Pfad; gebaut ist keiner.
- AP02 bleibt Zielbild-Arbeit: es beschreibt die Architektur, es implementiert sie nicht.

Durchgehend gültig: `BG-01`–`BG-12` gelten weiter; `REST-03`, `DEC-RL-005` und `DEC-RL-006` sind durch
PT02.1–PT02.3 bestätigt und nicht aufgeweicht. Der SSR-Vertrag verlangt eine **renderunabhängige**
Routenwahrheit (`RUNTIME-CONTRACT.md` RT-52/RT-56); PT02.2 weist sie der Route Registry zu (R-32, R-40).

---

## Status dieses Dokuments

**Dies ist operativer Zustand, keine Projektautorität.**

Diese Datei darf `building-docs/scope/MASTER-SCOPE.md` oder `building-docs/PROJECT-CONSTRAINTS.md`
**niemals** überschreiben, einschränken oder umdeuten. Sie hält ausschließlich fest, wo die Arbeit
gerade steht — nicht, was gilt.

Bei jedem Widerspruch zwischen diesem Dokument und dem Master-Scope oder den Project Constraints
gewinnen Master-Scope und Project Constraints; dieser Zustand ist dann falsch und wird korrigiert.

## Benutzung

- Zu Beginn eines AP: `Current` neu setzen, `Baseline` und `Current HEAD` aus `git rev-parse HEAD` eintragen,
  `Files Changed by Current AP` leeren.
- Nach jedem abgeschlossenen Primärtask: `Completed Work`, `Files Changed by Current AP`, `Open Blockers`,
  `Required Context for Next PT`, `Handoff` und `Last updated` fortschreiben.
- `Current Invariants` hält fest, welche architektonischen Verträge verbindlich geworden sind — daran hängen spätere APs.
- **Kompakt halten.** Keine vollständigen Abschlussreports, keine Endloschronik. Nur was ein späterer
  Agent-Lauf wirklich benötigt; alles andere gehört in das jeweilige kanonische Dokument.
- Weicht `Current HEAD` unerwartet vom hier vermerkten Stand ab: vollständigen Context Bootstrap neu laden
  (siehe `building-docs/CONTEXT-INDEX.md`), bevor weitergearbeitet wird.
