# HANDOVER — Nivelo/Onset-App · TestDaF digital (Stand: Lesen Aufgabentyp 1 bis 7 fertig, Lesen vollständig)

Dieses Dokument ist für einen neuen Claude-Chat. Zuerst lesen, dann `ARCHITECTURE.md` (Detailprotokoll jeder Etappe, ganz unten die neuesten) und `tools/tests/README_TESTS.md`.

## 1. Projekt in einem Absatz
Lern-App für Deutschprüfungen (Prüfungsvorbereitung, 6 Oberflächensprachen: es, de, en, tr, pl, hi; Niveau-Anzeige A1–B2). Übungen liegen als `js/data/exercises-*.js`, erzeugt von Python-Generatoren `tools/*.py` aus Daten in `tools/data/*.py`. Aktuell **8806 Übungen**. Aufgabe der Session: den **digitalen TestDaF** (TestDaF-Institut, Bochum) nach der offiziellen Demo-Version nachzubauen (Prüfungsteile Lesen, Hören, Schreiben, Sprechen). Alle Inhalte sind selbst geschrieben und frei erfunden (Format folgt der Demo, keine Originaltexte).

## 2. Stand (Zahlen)
| Teil | Aufgaben | Übungen | Ausgangsdaten / Engine |
|---|---|---|---|
| Sprechen A1–A7 (je 30) | 7 Typen | 210 | `testdafd-sprechen1..7.py`, Engine `testdaf-sprechen-engine.js` |
| Schreiben A1 «Argumentativen Text schreiben» | 30 | 30 | `testdafd-schreiben1.py`, Engine `schreiben-engine.js` (teil 2) |
| Schreiben A2 «Lesetext + Grafik zusammenfassen» | 30 | 30 | `testdafd-schreiben2.py` (Lesetexte aus Sprechen A3) |
| Lesen Typ 1 «Lückentext ergänzen» | 30 | 30 | `testdafd-lesen1.py`, Engine `sprachbausteine-engine.js` (layout `select`) |
| Lesen Typ 2 «Textabschnitte ordnen» | 30 | 30 | `testdafd-lesen2.py`, Engine `abschnitte-engine.js` (Ziehen, Klicken, ↑/↓, `timerSec 300`) |
| Lesen Typ 3 «Multiple-Choice» | 30 | 30 | `testdafd-lesen3.py`, Engine `fide-mc-engine.js` (4 Optionen, `timerSec 900`) |
| Lesen Typ 4 «Sprachhandlungen zuordnen» | 30 | 30 | `testdafd-lesen4.py`, Engine `zuordnung-engine.js` (Buchstaben a–h, `timerSec 360`) |
| Lesen Typ 5 «Aussagen Kategorien zuordnen» | 30 | 30 | `testdafd-lesen5.py`, Engine `fide-mc-engine.js` (Optionen mit Seitenbezeichnung, `timerSec 540`) |
| Lesen Typ 6 «Aussagen einem Begriffspaar zuordnen» | 30 | 30 | `testdafd-lesen6.py`, Engine `fide-mc-engine.js` (3 Optionen: linke Spalte / rechte Spalte / stimmt nicht, `timerSec 420`) |
| Lesen Typ 7 «Fehler in Zusammenfassung erkennen» | 30 | 30 | `testdafd-lesen7.py`, Engine `satzfehler-engine.js` (Text, SVG-Diagramm, 9 anklickbare Sätze, `timerSec 420`) |
| **testdafd gesamt** | | **480** | |
| TestDaF Papier (separat) | | 330 | Lesen 90, Schreiben 30, Sprechen 210 |
Prüfungsmodus (`pruefungsmodus.html`, `js/exam-mode.js`) gibt es für TestDaF Papier und für TestDaF digital (Lesen, Schreiben, Sprechen; feste Zeit je Aufgabe, kein Zurück; nur angemeldet, kostenlos einmal je Prüfungsteil, Premium unbegrenzt); es fehlen Hören (Audio) und eine Gesamtprüfung über alle Teile.

## 3. Was noch zu tun ist (in dieser Reihenfolge empfohlen)
1. **Lesen ist vollständig** (alle 7 Aufgabentypen, je 30 Aufgaben; Typ 1 bis 7 sind das Muster: Generator + Daten + Test + Verdrahtung + Doku, s. ARCHITECTURE.md ganz unten).
2. **Hören** (braucht Audio; nur nach Klärung, wie Audio entsteht — nicht erfinden). Laut Goethe-Kursprogramm vermutlich Kurzantwort/Übersicht ergänzen, Textstellen zu Begriffspaaren, Aussagen Personen zuordnen, Gliederungspunkte zum Vortrag ergänzen, Multiple-Choice; **Typenzahl zuerst in der Demo «Prüfungsteil Hören» prüfen** (App-Text sagt «7 Hör-Aufgaben», unbestätigt).
3. **Gesamtprüfung über alle Teile** (digitaler Prüfungsmodus gibt es je Teil; Hören folgt mit Audio). Entschieden: digitaler Prüfungsmodus nur angemeldet, kostenlos einmal je Prüfungsteil, Premium unbegrenzt (Abschnitt «nur angemeldet …» in ARCHITECTURE.md); das Tageslimit gilt weiter.
4. Kleinkram: `ex.pflege.d` zeigt noch einen rohen Schlüssel (nicht angefasst); Befund `goethe_b1_lesen3_test` (s. u.).

## 4. Arbeitsweise, die sich bewährt hat (bitte beibehalten)
- **Immer zuerst die offizielle Demo lesen** (web_search nach «Demo-Version digitaler TestDaF Prüfungsteil …», dann `web_fetch` der PDF-URL `https://www.testdaf.de/fileadmin/testdaf/downloads/Demo_Version_digitaler_TestDaF/Beispielaufgaben_Demo-Version_digitaler_TestDaF_<Lesen|Hoeren|Schreiben|Sprechen>.pdf`; `web_fetch` nimmt nur URLs aus vorherigen Suchergebnissen). Format, Zeiten, Items und Arbeitsanweisungen wörtlich übernehmen, Inhalte neu schreiben.
- Je Etappe: Daten (`tools/data/testdafd_<teil>_a/b/c.py`, je 10 Aufgaben) → Generator mit **Prüfungen, die bei Verstoß abbrechen** (Wortzahl, Eigenformulierung per 6-Wort-Überlappung, Eindeutigkeit, Verteilung) → generierte JS-Datei → **Verdrahtung** → eigener Offline-Test → Player-Test erweitern → `ARCHITECTURE.md` + `README_TESTS.md` → Regression → Zip.
- **Ehrlich berichten:** Was nicht geprüft werden kann (z. B. «genau eine richtige Option je Lücke», Muttersprachler-Prüfung) klar sagen; Fehler und Korrekturen im Doku-Nachtrag festhalten; nichts als erledigt melden, was nicht gelaufen ist. Beim ersten Generatorlauf sind Texte fast immer zu kurz; Längenprüfung nicht lockern, sondern ergänzen.
- Antwortsprache = Sprache des Nutzers (bisher Deutsch, zuletzt Spanisch). Dokumentation im Projekt ist deutsch.

## 5. Wo man anfassen muss (Verdrahtung einer neuen Aufgabe)
- `js/data-manifest.js` (Liste `testdafd`), `test.html` (Script-Tag; Reihenfolge wie Manifest).
- `js/data/exams.js` → Block `id: 'testdafd'` → `modules[].types` (Lesen: `['sprachbausteine','abschnitte','fide-mc']`, Schreiben: `['schreiben']`, Sprechen: `['testdaf-sprechen']`); Typen müssen zur Engine passen, sonst erscheint das Modul nicht.
- `js/nav.js`: `moduleNotes['testdafd|B2|lesen'|'…|schreiben'|'…|sprechen']` (6 Sprachen), `notes['testdafd|B2']` und `ex.testdafd.d` (je 6 Sprachen; die Aufzählung «Bisher: …» in beiden anpassen).
- `js/i18n.js`: Startseite «digital: bisher …» (kommt je Sprache **2×** vor); `js/exam-mode.js`: `td.digitalDesc`, `td.digitalMeta` (Zahl der Übungen!).
- **Tests mit festen Zahlen:** Gesamtzahl App (jetzt **8806**) und testdafd (**480**; testdafp bleibt 330) stehen in ~35 Tests in `tools/tests/` → per Suchen/Ersetzen anpassen; ebenso die Manifest-Regexe (`…lesen-t4.js')?` am Ende) und `testdafd_pages_test.js` (erwartet jetzt 3 verlinkte Module Lesen/Schreiben/Sprechen und 1 gesperrtes: Hören).
- `node tools/check-wiring.js` muss «Todo coherente» melden.

## 6. Engines und ihre in dieser Session ergänzten Funktionen
- `testdaf-sprechen-engine.js`: Sprechen-Aufgaben (Vorbereitungs-/Sprechzeit, `readText`, `readText.kind='hear'`, `hearSec`, Bild/Grafik, Prüfungsmodus-Hook).
- `schreiben-engine.js` (teil 2): `contextText`, `image`, `minWords`/`wordRange`, `facts` (Stichwort-Check, **`scope:'text'`** bei Zahlen mit Tausenderpunkt, sonst zerreißt der Satz-Split «15.000»), **`timerSec`** (Zeitanzeige, «Zeit starten», danach Feld gesperrt + Musterlösung).
- `sprachbausteine-engine.js`: **`layout:'select'`** (4 Optionen a–d als Auswahlfeld), **`timerSec`** (nach Ablauf Felder sperren und auswerten; unbeantwortet = falsch). Andere Varianten (ab, below, bank, sentences) unverändert (Test prüft 12 Varianten).

## 7. Tests ausführen (Fallstricke!)
- `cd tools/tests && npm init -y && npm i jsdom@30` (vor dem Zippen wieder löschen: `node_modules`, `package*.json`, `__pycache__`).
- Server für Seitentests: `cd tools/tests && (setsid nohup python3 srv.py >/dev/null 2>&1 </dev/null &); sleep 3; node <test>.js` — **im selben Tool-Aufruf starten**; Server stirbt zwischen Aufrufen.
- **Nie `pkill -f srv.py`** (tötet die eigene Shell).
- Offline-Tests (kein Server): `testdafd_sprechen1..7_test.js`, `testdafd_schreiben1_test.js`, `testdafd_schreiben2_test.js`, `testdafd_lesen1_test.js`, `testdafp_*`. Mit Server: `testdafd_player_test.js` (Aufgabe 1–7 Sprechen, Schreiben 1–2, Lesen 1), `testdafd_pages_test.js`.
- Einzeltests geben eine Zeile `PROBLEME: keine` aus. Die Seitentests laden `test.html` mit 240+ Skripten über einen einthreadigen Server und **flackern** («Progress is not defined», TypeError beim Warten); wiederholen, bei Pflege-Seitentests in Teilen laufen lassen.
- **Regressionsliste** (85 Tests): alle Tests mit der Gesamtzahl, **alle** `*schreiben*`/`*lesen*`/`*sprachbaust*`-Tests, Sprechen-/Seitentests; bei Änderungen an einer Engine alle Tests mitlaufen lassen, die sie benutzen (früher wurden dadurch veraltete Menü-Erwartungen übersehen).

## 8. Offene Befunde (nicht von diesen Etappen)
- `goethe_b1_lesen3_test`: meldet `dtb-lesen-b2-t3-01…12 zuordnung-Altbestand verändert`; besteht schon im Zip davor; ungeklärt, ob Test oder DTB-Daten veraltet sind.
- `pflege_pages_test` und `pflege_lesen_pages_test` wurden zuletzt wegen Serverlast **nicht sauber** durchgespielt (weder bestanden noch widerlegt).
- Digitaler Prüfungsmodus, Zugang: «1 Mal» als einmal **je Prüfungsteil** ausgelegt (Rückfrage offen); Sperre nur im Browser/Konto, nicht serverseitig; Zeilen «xm:…» in `user_progress` nicht gegen echtes Supabase/RLS getestet; Testzeit (24 h) zählt als kostenlos.
- Digitaler Prüfungsmodus: nicht im echten Browser angesehen (nur jsdom-Tests, Optik/Handy ungeprüft); Lesen und Sprechen digital brauchen 7 Übungen vom Tageslimit (anonym gesperrt); Sprechen-Dauer «ca. 25 Min.» und die 2,2-s-Übergangsmeldung sind meine Annahmen.
- Lesen Typ 7: Alle Zahlen der Grafiken sind erfunden; «eindeutig falsch/richtig» ist bei Text-Aussagen nicht maschinell beweisbar und nicht durch Muttersprachler geprüft; die Seite wurde nicht im echten Browser angesehen (nur SVG-Bilder und jsdom-Tests); Verhalten der echten Prüfung bei weniger/mehr als 3 Markierungen unbekannt. Der Timer-Reset-Fehler bei Typ 1 und 2 (Uhr blieb nach «Nochmal» tot) ist erst ab dem Zip mit Typ 7 behoben.
- Lesen Typ 6: Es werden 8 statt 4 Entscheidungen bewertet (Demo: 4 Aussagen in Tabelle ziehen); «eindeutig richtig/falsch» nicht durch Muttersprachler geprüft; in einzelnen Aufgaben stehen eine richtige und eine falsche Aussage zum selben Sachverhalt.
- Lesen Typ 5: «genau eine richtige Kategorie je Aussage» ist nicht durch Muttersprachler geprüft; die Absätze gehören je einer Seite (regelmäßiger als in der Demo), Texte Ø 271 statt ca. 330 Wörter.
- Lesen Typ 4: «genau eine richtige Lösung je Textstelle» ist nicht durch Muttersprachler geprüft; Signale deutlicher als in der Demo; die Typ-4-Dateien lagen unerklärt im Arbeitsverzeichnis (siehe ARCHITECTURE.md) und wurden geprüft und korrigiert.
- Bekannte Test-Altlasten: `lid_b1_test` (erwartet fest 3832 Übungen, schon im Original rot), `oesd_i18n_test` (stürzt im Original ebenso ab).
- Lesen Typ 3: «genau eine richtige Lösung je Frage» ist nicht durch Muttersprachler geprüft; Texte kürzer als in der Demo (Ø 364 statt ca. 560 Wörter).
- Lesen Typ 2: «genau eine richtige Reihenfolge» ist nicht durch Muttersprachler geprüft; die Demo wertet 4 Items, hier werden 5 Positionen gewertet.
- Lesen Typ 1: «genau eine richtige Option je Lücke» ist **nicht** durch Muttersprachler geprüft (150 Lücken); Texte kürzer als in der Demo (107 statt ca. 140 Wörter).
- Bekannte Grenzen aller digitalen Teile: Zeit startet man selbst und kann sie überspringen (in der Prüfung läuft sie automatisch); keine automatische Bewertung von Sprechen/Schreiben (Selbstbewertung + Musterlösung).

## 9. Dateien (Auswahl)
`ARCHITECTURE.md` · `HANDOVER.md` · `tools/testdafd-{sprechen1..7,schreiben1,schreiben2,lesen1}.py` · `tools/data/testdafd_*` · `js/data/exercises-testdafd-*.js` · `assets/testdafd-sprechen/*.svg` (Grafiken/Folien), `assets/testdafd-schreiben/aufgabe2-NN.svg` · `js/engines/{testdaf-sprechen,schreiben,sprachbausteine}-engine.js` · `tools/tests/README_TESTS.md`.

## 10. Vorschlag für die erste Nachricht im neuen Chat
«Lies HANDOVER.md und die letzten Abschnitte von ARCHITECTURE.md im Projekt (Zip entpacken). Danach kläre zuerst, wie Audio für den Teil Hören entsteht, und prüfe die Typenzahl in der Demo (nichts erfinden) für den digitalen TestDaF (30 Aufgaben). Lies zuerst die Demo, prüfe, ob eine vorhandene Engine reicht, und halte dich an die Arbeitsweise in Abschnitt 4.»
- Goethe A1 Hören: jetzt 160 Aufgaben (Teil 1: 1–50 a/b/c, Teil 2: 60 Aufgaben Nr. 1–60 Richtig/Falsch, lückenlos; **Teil 3: 50 kurze Nachrichten a/b/c, Nr. 1–50, Daten `tools/data/goethe_hoeren_a1_t3.py`; das Audio enthält den Text nur einmal**; Menüerklärung in `js/nav.js` für `goethe|A1|hoeren` und `telc|A1|hoeren`, einmal gehört; aus PDFs und MP3 des Lehrers, Generator `tools/goethe-hoeren-a1.py`, Daten `tools/data/goethe_hoeren_a1_b.py` (11–50) und `goethe_hoeren_a1_t2.py`), telc A1 Hören 160 (Kopien, Reihenfolge je Teil umgekehrt). **Offen/Entscheidung:** Lösungen sind zu oft «b» (a/b/c = 3/31/16; Optionen könnten ohne neue Aufnahme gemischt werden), bei Aufgabe 18 sagt die Frage «Deutschbuch», das Gespräch «Arbeitsbuch», bei Aufgabe 28 die Frage «Anna», das Gespräch «Anas». Audio fehlt weiterhin für ÖIF A1 (Hören, Hören und antworten), ÖSD A1 (Hören), fide A1 (Verstehen).
- Goethe B1 Hören Teil 1: 30 Aufgaben (2 Fragen je Audio: Richtig/Falsch + a/b/c, Wertung n/2), Audio `assets/hoeren-b1-teil1/` (Text nur einmal im Audio), Daten `tools/data/goethe_hoeren_b1_t1.py`, Generator `tools/goethe-hoeren-b1.py`, Engine `hoeren-engine.js` kennt jetzt `ex.questions` (A1/A2 unverändert), Test `goethe_hoeren_b1_test.js`; Goethe B1 gesamt/App: aktueller Stand in der Teil-3-Zeile. Gesamtregression gelaufen (siehe ARCHITECTURE.md): 12 Tests auf «Goethe B1 = 305» angepasst, 49 Tests schlagen mit und ohne B1 gleich fehl (heredet).
- Goethe B1 Hören Teil 2: 30 Aufgaben (ein längerer Text einer Stimme, einmal gespielt, 5 Fragen a/b/c, Wertung n/5), Audio `assets/hoeren-b1-teil2/`, Daten `tools/data/goethe_hoeren_b1_t2.py`, Generator `tools/goethe-hoeren-b1-t2.py`, Test `goethe_hoeren_b1_teil2_test.js`; (Stand nach Teil 2: Goethe B1 Hören 60, Goethe B1 gesamt 355, App 8758; aktueller Stand in der Teil-3-Zeile). 55 zahlenabhängige Tests gelaufen (grün); volle Suite zuletzt bei B1 Teil 1 (49 heredete Fehlschläge).
- Goethe B1 Hören Teil 3: 10 Aufgaben (Gespräch zweier Personen, einmal gespielt, 7 Aussagen Richtig/Falsch, Wertung n/7), Audio `assets/hoeren-b1-teil3/`, Daten `tools/data/goethe_hoeren_b1_t3.py`, Generator `tools/goethe-hoeren-b1-t3.py`, Test `goethe_hoeren_b1_teil3_test.js` (Engine unverändert); Goethe B1 Hören gesamt 70 (30 + 30 + 10), Goethe B1 gesamt 365, App 8806 (aktueller Stand). Material-Auffälligkeiten (Aufgabe 7 «Sophie» vs. «Anja», Aufgabe 3 «ihr Mann») siehe ARCHITECTURE.md. 56 zahlenabhängige Tests gelaufen (grün); volle Suite zuletzt bei B1 Teil 1 (49 heredete Fehlschläge).
- Goethe A2 Hören Teil 1, Ergänzung Aufgabe 21–60 (kurze Texte einer Stimme, 1 Frage a/b/c; Audio `assets/hoeren-a2-teil1/aufgabe-21…60.mp3`, Text einmal im Audio; Daten `tools/data/goethe_hoeren_a2_t1_ext.py`, Generator `tools/goethe-hoeren-a2-t1-ext.py`, neue Datei `js/data/exercises-goethe-hoeren-a2-teil1-b.js`, Test `goethe_hoeren_a2_teil1_b_test.js`; Engine unverändert): Goethe A2 Hören jetzt 58 (20 + 38), App 8806 (aktueller Stand); **Aufgabe 51 und 52 warten auf ihre richtigen MP3** (Text 31 und 32 kamen als identische Datei; Daten liegen bereit, siehe ARCHITECTURE.md). Vorhandene Unstimmigkeit: A2 11–20 sagen «zweimal», Audio nur einmal (siehe ARCHITECTURE.md). 61 zahlenabhängige Tests + a2-Tests gelaufen (grün); volle Suite zuletzt bei B1 Teil 1 (49 heredete Fehlschläge).
- Hören-Player: **Wiedergabe-Limit**. Sagt die (wirksame) Anweisung «zweimal», darf nur zweimal abgespielt werden (Start von vorn = 1, Pause/Weiter zählt nicht, Spulen gesperrt, danach Knöpfe gesperrt, Zurücksetzen entsperrt); sonst unbegrenzt. Betroffen 240 von 448 Hören-Übungen (A1 Teil 1 und 3, telc A1 Teil 1 und 3, A2 11–20, B1 Teil 1). `ex.maxPlays` überschreibt. Datei `js/engines/hoeren-engine.js`, Test `goethe_hoeren_playlimit_test.js`. Offen: «einmal»-Aufgaben bleiben unbegrenzt; A1 Teil 1 hat im Audio schon zwei Durchgänge (Limit 2 = bis zu 4 Hörvorgänge). Details in ARCHITECTURE.md.
- i18n A1 abgeschlossen, A2 vollständig (en, de, tr, pl, hi): A1-Lesen-Überschrift und Sprechen-Hinweis aus dem Wörterbuch; C-Test-Abzeichen sprachabhängig; 31 A2-Fehltexte per Overlays `js/data/i18n-<dtz|telc|fide|oesd|oif>-a2fixes.js` (Quelle `tools/data/i18n_a2_fixes.py`, Generator `tools/i18n-a2-fixes.py`); 280 DTZ/ÖIF-A2-Vokabelglossen in en/tr/pl/hi (`tools/data/gloss_a2_i18n.txt`, Generator `tools/i18n-glossar.py`, `js/data/i18n-dtz-glossar.js`/`i18n-oif-glossar.js`, `glossParen` in `sprechen-engine.js`); neuer Test `i18n_a2_b1_complete_test.js`. Vorher hatte ein anderer Prozess die A1–B1-Abdeckung der …Es/…I18n-Felder, Menütexte und Engine-Meldungen erledigt. Volle Suite gelaufen: keine neuen Fehlschläge gegenüber vorher. Übersetzungen nicht von Muttersprachlern geprüft. Details in ARCHITECTURE.md.
- i18n B1 vollständig (en, de, tr, pl, hi): fide-Sprechen-B1-Engine zeigt den Tipp jetzt in der gewählten Sprache (`tipText`); 503 neue DTZ/DTÖ-B1-Vokabelglossen (`tools/data/gloss_b1_i18n.txt`, Generator `tools/i18n-glossar.py`, Overlays `js/data/i18n-dtz-glossar.js`, `i18n-dtoe-glossar.js` neu, `i18n-oif-glossar.js`; Variable `window.GLOSSAR_I18N`, Dateien führen zusammen statt zu überschreiben); Test `i18n_a2_b1_complete_test.js` (A1+A2+B1). Alle `X`/`XI18n`-Paare (auch `resultNote`, `tip`, `explanation`) vollständig. Volle Suite gelaufen: keine neuen Fehlschläge gegenüber vorher. Übersetzungen nicht von Muttersprachlern geprüft. Details in ARCHITECTURE.md.
- fide A1 Hören (Bildaufgaben): 24 Aufgaben aus dem PDF des Lehrers, je Text + Frage + 3 Bilder; 72 Optionsbilder + 3 Reserve-Bilder in `assets/hoeren-fide-a1/bilder/`; Daten `tools/data/fide_hoeren_a1.py`, Generator `tools/fide-hoeren-a1.py` → `js/data/exercises-fide-hoeren-a1.js` (+ `tools/data/fide_hoeren_a1_alle.json`); HoerenEngine kann Optionen mit `image`; neues fide-Modul «hoeren»; Test `fide_hoeren_a1_test.js`. **Audio fehlt noch:** MP3 als `assets/hoeren-fide-a1/aufgabe-01.mp3 … 24.mp3` ablegen und `python3 tools/fide-hoeren-a1.py` ausführen — erst dann erscheinen die Aufgaben in der App (aktuell 0 von 24). Alle 24 stehen unter A1 (PDF: 13 A1, 9 A1–A2, 2 A2). Kein Wiedergabe-Limit gesetzt. Details in ARCHITECTURE.md.

- fide A2 Hören (Bildaufgaben, Teil 2): 30 Aufgaben (Format fide «Verstehen» A2, Modellversion Juli 2023), Daten `tools/data/fide_hoeren_a2.py`, Generator `tools/fide-hoeren-a2.py`, 90 Bilder in `assets/hoeren-fide-a2/bilder/`, Test `fide_hoeren_a2_test.js`. **Audio:** Alle 30 Aufgaben sind eingebaut (App jetzt 8836 Übungen). Details und offene Punkte in ARCHITECTURE.md (letzter Abschnitt).
- fide A1 Hören Teil 1: 30 neue Aufgaben nach den Audios Ü 1–30 (`tools/fide-hoeren-a1-audio.py`, `assets/hoeren-fide-a1-audio/`); App jetzt 8866 Übungen. 18 Bilder selbst gezeichnet, ersetzbar. Details in ARCHITECTURE.md (letzter Abschnitt).
- fide B1 Hören Teil 3: 30 Dialoge + je 2 mündliche Prüferfragen (Frageart `oral` in der Hören-Engine, Selbstbewertung). Alle 30 Aufgaben haben Audio (B1 komplett) (assets/hoeren-fide-b1/); bei B1_10 (0:22–0:33) widerspricht die Transkription der Nutzerinnenbestätigung (siehe ARCHITECTURE.md). App jetzt 8896 Übungen. Weitere Audios: Aufnahme «Dialog + F1 + F2» mit `tools/split-b1-audio.py` schneiden, als aufgabe-NN.mp3 / -f1 / -f2 ablegen, `python3 tools/fide-hoeren-b1.py`, Zahl in den Tests anpassen. Details: ARCHITECTURE.md (letzter Abschnitt).
- ÖSD A1 Hören Aufgabe 1 (Texte und Fotos): neue Frageart `foto` in der Hören-Engine; 20 Sätze geplant (120 Fotos, 100 Dialoge in `tools/data/oesd_hoeren_a1_t1.py`), Satz 1–12 haben Audio (assets/oesd-hoeren-a1-t1/); App jetzt 8908 Übungen. Weitere Audios als sNN-tN.mp3 ablegen, `python3 tools/oesd-hoeren-a1.py` ausführen, Zahl in den Tests anpassen. Details: ARCHITECTURE.md (letzter Abschnitt).
- ÖIF Zusatzübungen (37): Lesen A2 +4, Schreiben A2 +30, Sprechen A1 +1, Sprechen A2 +2 in `js/data/exercises-oif-zusatz.js` (Generator `tools/oif-zusatz.py`, Daten `tools/data/oif_zusatz*.py`); App jetzt 8945 Übungen. Startseite (Hören-Abdeckung, `exam.lead`/`faq4.a`) aktualisiert, `index_aktuell_test` grün (braucht Testserver `tools/tests/srv.py`). Offen/rot, nicht von dieser Änderung: `i18n_a2_b1_complete_test` (Goethe-B1-Text spanisch sichtbar), `player_test` (Ursache ungeklärt). Details: ARCHITECTURE.md (letzter Abschnitt).
- telc A2 Sprachbausteine: Teil 1 (30) und Teil 2 (30) neu (`tools/telc-sprachbausteine-a2.py`, Daten `tools/data/telc_a2_sb_t1.py`/`_t2.py`, Test `telc_a2_sb_test.js`); App jetzt 9005 Übungen. Teil 2 aus drei Gerüsten gebaut, daher ähnliche Briefe; Texte nicht von Muttersprachlern geprüft. Details: ARCHITECTURE.md (letzter Abschnitt).
- ÖIF Werte- und Orientierungswissen A1/A2: je 10 Testsätze à 18 Fragen (Generator `tools/oif-werte.py`, Pools `tools/data/oif_werte_a1.py`/`_a2.py`, selbst geschrieben, nicht aus dem ÖIF-Katalog), Engine `fide-mc` mit Punkten je Frage und Bestehensgrenze 25/45; App jetzt 9025 Übungen. onSET: nicht mehr nötig; A2-Bilder mit Euro/«DE»: bleiben. Details: ARCHITECTURE.md (letzter Abschnitt).
- QA-Runde: Browser- und Datenprüfung sauber; ÖSD-Hören Satz 2/7 Ablenker getauscht, 4 Textkorrekturen (telc A2 Sprachbausteine ×3, ÖIF Werte A2 ×1), zwei Tests an neue Hören-Übungen angepasst; 25 weitere auffällige Tests waren schon im Original rot (Liste in ARCHITECTURE.md, letzter Abschnitt). Details dort.
- ÖIF Werte jetzt 20 Testsätze je Niveau (zweiter Pool, Generator führt beide zusammen); App 9045 Übungen. Altlasten-Durchsicht begonnen (Einzelbesprechung mit der Nutzerin): Liste und Ursachen in ARCHITECTURE.md, letzter Abschnitt.
- Startseite neu gestaltet (`index.html`, `css/landing.css`, 49 neue `lp.*`-Texte in 6 Sprachen, Prüfungsraster mit 13 Karten, Schritte 01–04, Zugang); Zahlen auf den Karten werden von `index_aktuell_test` gegen die Daten geprüft. Details: ARCHITECTURE.md (letzter Abschnitt).
- Sprachprüfung: kein Spanisch mehr in en/de/tr/pl/hi (4 Fehler behoben: fide-Modulhinweise, Login-Platzhalter, Glossen-Rückfall ÖSD; Platzhalter-Übersetzung neu); neue Tests `i18n_no_spanish_data_test.js` und `i18n_no_spanish_pages_test.js`. Details: ARCHITECTURE.md (letzter Abschnitt).
- Wortschatz A1 (Bereich allgemein, Modul wortschatz): 78 Aufgaben in 13 Themenfeldern ersetzen die A1-Grammatik (alt in `_archiv/`); Generator `tools/wortschatz-a1.py`, Daten `tools/data/wortschatz_a1.py`; App jetzt 9074 Übungen. Details: ARCHITECTURE.md (letzter Abschnitt).
- Goethe A1 Hören (und telc A1): Wiedergabe-Limit wie im Examen: Teil 1 = 1 Wiedergabe (Aufnahme enthält beide Wiederholungen), Teil 2 = 1, Teil 3 = 2; Hinweis unter dem Player (`playNote`, Schlüssel `hoeren.note.*`). Details: ARCHITECTURE.md (letzter Abschnitt). Bitte Teil-1-Aufnahmen stichprobenhaft nachhören.
- telc A1 · Wortschatz & Grammatik (Modul `wortschatz-grammatik`, nur A1): 23 Wortschatz-Themen + 18 Grammatik-Kapitel × 3 Aufgaben = 123 (nach dem Übungsbuch «Mit Erfolg zu Start Deutsch», nur A1: Sternwörter und A2-Grammatik ausgeschlossen); Generator `tools/wortschatz-telc-a1.py`, Daten `tools/data/telc_wortschatz_a1.py`; App jetzt 9197 Übungen. Details: ARCHITECTURE.md (letzter Abschnitt).
- telc A2 · Wortschatz & Grammatik (Modul `wortschatz-grammatik` auch bei A2): 23 Wortschatz-Themen + 16 Grammatik-Kapitel × 3 Aufgaben = 117 (Wortliste Goethe A2 + Sternwörter des Übungsbuchs); Generator `tools/wortschatz-telc-a2.py`, Daten `tools/data/telc_wortschatz_a2.py`; App jetzt 9314 Übungen; telc-Karte auf der Startseite 1900+. Details: ARCHITECTURE.md (letzter Abschnitt).
- Goethe A2 · Wortschatz & Grammatik (Modul `wortschatz-grammatik` bei Goethe, nur A2): 24 Themen + 32 Kapitel × 2 Aufgaben = 112 (nach dem Wortschatz-/Strukturenteil von «Mit Erfolg zum Goethe-Zertifikat A2»); **ersetzt die allgemeine Grammatik A2 (alt in `_archiv/`)**; 98 Aufgaben aus den telc-Teilen wiederverwendet, 14 neu; Generator `tools/wortschatz-goethe-a2.py`; App jetzt 9377 Übungen. Details: ARCHITECTURE.md (letzter Abschnitt).
- Goethe B1 · Wortschatz & Grammatik (Modul `wortschatz-grammatik` auch bei Goethe B1): 15 Themen + 15 Kapitel × 3 Aufgaben = 90 (Cornelsen-Prüfungstraining B1 + Wortliste Goethe B1, alles selbst geschrieben); **ersetzt die allgemeine Grammatik B1 (alt in `_archiv/`; es gibt jetzt keine allgemeine Grammatik mehr, 5 zugehörige Tests in `_archiv/tests-allgemeine-grammatik/`)**; Generator `tools/wortschatz-goethe-b1.py`; App jetzt 9369 Übungen; Goethe-Karte 1850+. Details: ARCHITECTURE.md (letzter Abschnitt).
- telc B1 · Wortschatz & Grammatik: dieselben 90 Aufgaben wie Goethe B1 mit eigenen IDs (`telc-wg-b1-…`); Generator `tools/wortschatz-telc-b1.py` (zieht die Daten aus dem Goethe-B1-Generator – nach Änderungen beide Generatoren laufen lassen); App jetzt 9459 Übungen; telc-Karte 2000+. Details: ARCHITECTURE.md (letzter Abschnitt).
- Wortschatz & Grammatik für die übrigen A1-/A2-Prüfungen: A1 (fide, ÖIF, ÖSD) = Aufgaben von telc A1 (123), A2 (DTZ, fide, KDE, ÖIF, ÖSD) = Aufgaben von Goethe A2 (112), nur mit eigenen IDs (+929 Aufgaben); Generator `tools/wortschatz-uebernahme.py`; App jetzt 10388 Übungen. Details: ARCHITECTURE.md (letzter Abschnitt).
- B1: Wortschatz & Grammatik (Goethe-B1-Aufgaben, 90) jetzt auch bei DTZ, DTB, DTÖ, fide, KDE, ÖSD (nicht Einbürgerung/onSET); allgemeine Grammatik komplett entfernt (Modul, Engine, Kacheltext; alles in `_archiv/`); Generator `tools/wortschatz-uebernahme.py` (jetzt 1469 Aufgaben); App jetzt 10928 Übungen. Details: ARCHITECTURE.md (letzter Abschnitt).
- Goethe B2 · Wortschatz & Grammatik: 9 Wortschatz-Einheiten + 6 Grammatik-Kapitel × 3 = 45 Aufgaben (Übungsbuch B2 + Wortliste B2, selbst geschrieben); es gab keine allgemeine B2-Grammatik zu ersetzen; Generator `tools/wortschatz-goethe-b2.py`; App jetzt 10973 Übungen; Goethe-Karte 1900+. Details: ARCHITECTURE.md (letzter Abschnitt).
- Runde Zahlen (Vielfache von 5): Wortschatz & Grammatik A1 = 125, A1-Sprechen Goethe/telc = 305, ÖSD A1 Lesen = 75; App 11256 Übungen. Offene Soll-Zahlen siehe ARCHITECTURE.md (Abschnitt «Runde Zahlen»). Testserver vor Testläufen neu starten.
- Runde Zahlen, Schritt 2: ÖSD A1 Sprechen 50, Goethe A2 Wortschatz & Grammatik 115 (damit auch DTZ/fide/KDE/ÖIF/ÖSD A2), Goethe A2 Sprechen 105; App 11282 Übungen. Offene Soll-Zahlen: siehe ARCHITECTURE.md (Abschnitt «Runde Zahlen, zweiter Schritt»).
- Runde Zahlen, Schritt 3: telc A2 Wortschatz & Grammatik 120 und Sprechen 105; App 11289 Übungen. Offen: ÖSD A2 Lesen, B1 (telc, DTZ, DTÖ, KDE Sprechen; Einbürgerung Lesen), B2 telc Sprechen — siehe ARCHITECTURE.md.
- Runde Zahlen, Schritt 4: DTZ B1 Sprechen 255, DTÖ B1 Sprechen 65, telc B1 Sprechen 145, telc B2 Sprechen 180; App 11303 Übungen. Offen: KDE B1 Sprechen, Einbürgerung Lesen, ÖSD A2 Lesen (und Hören nur mit Audio) — siehe ARCHITECTURE.md.
- Runde Zahlen, Schritt 5: KDE B1 Sprechen 65, Einbürgerung Lesen 65 (3 weitere Probetests), ÖSD A2 Lesen 45; App 11313 Übungen. Nur Hören bei ÖSD A1 (12) und Goethe A2 (58) ist nicht rund (Audio nötig).
- Runde Zahlen, Abschluss: Allgemein Wortschatz A1 = 80; alle Module außer Hören (ÖSD A1 12, Goethe A2 58) sind Vielfache von 5; App 11315 Übungen.
- Einstufung (Prototyp): `einstufung.html` + `js/einstufung.js` + `js/data/einstufung-pool.js` (Generator `tools/einstufung-pool.js`); Test `tools/tests/einstufung_test.js`. Noch nicht verlinkt; Details in ARCHITECTURE.md.
- Einstufungstest prominent: Eintrag ganz links in der Navigation, erster Hero-Button und Teaser auf der Startseite; onSET zurückgestellt (Details in ARCHITECTURE.md).
- Sprachbausteine «below»: Auswahl-Blase an der Lücke (Hover/Tippen/Tastatur), Test `sb_bubble_test.js`; Details in ARCHITECTURE.md.
- Lese-Hilfe (`js/reading-assist.js`): langer Text neben den Fragen (Desktop) bzw. «Text anzeigen»-Blatt (Handy); Navigation unter 600 px umbrechbar (Seite war auf Handys zu breit); Test `reading_assist_test.js`.
- Ladezeit: Übungen öffnen jetzt auf `uebung.html` (lädt nur die Daten der Prüfung; erzeugt von `tools/build-uebung.js` + `tools/build-data-index.js`, Pflege siehe ARCHITECTURE.md); Sprachbausteine «below»: Optionsliste unten ausgeblendet.
- Plattform für alle (nicht nur Spanischsprachige), Standardsprache Englisch (statt Spanisch; Browsersprache wird berücksichtigt), Modulseite mit klebenden Teil-Karten und eingeklapptem Hinweis; Test `part_nav_test.js`. Tests ohne gesetzte Sprache erwarten nicht mehr Spanisch.
- Ladegröße Teil 1: schlanke Datenpakete `js/data-lite/` (Basis + eine Sprache je Prüfung), Bau `node tools/build-data-lite.js`, Test `data_lite_test.js`; Testserver schaltet sie ab (`lite=1` schaltet ein). Nach Datenänderungen neu bauen (Details in ARCHITECTURE.md).
- Ladegröße Teil 2: Datenpakete je Prüfung/Modul/Sprache + Katalog-Platzhalter (`DataLoader.load(exam, cb, {modules|id})`), Cache-Version `?v=`, `_headers` und `HOSTING.md` (Hoster noch offen). Nach Datenänderungen drei Bauschritte (siehe ARCHITECTURE.md).
- Auffindbarkeit: statische SEO-Seiten de/en/es (`tools/build-seo.js`, SITE_URL beim Bau setzen!), Blog (2 Artikel), sitemap.xml/robots.txt, noindex für App-Seiten, `?lang=`, optionale Statistik (aus). Test `seo_test.js`. Domain und onSET-Artikel offen.
- Lernwirkung: Wiederholen (Leitner-Plan: `review-core.js`, `wiederholen.html`, Pille in der Navigation, Plan nur lokal) und Erklär-Hilfe (`explain-assist.js`); Tests `review_test.js`, `explain_assist_test.js`. Details und Grenzen in ARCHITECTURE.md.
- Einstufung → Lernplan: Schwerpunkt, Fehler als Vormerkungen im Wiederholungsplan (`Progress.addReviewSeeds`, zählen nicht als erledigt), Rhythmus; Tests `einstufung_test.js`, `review_test.js`.
- Konto-Bereich (`cuenta.html`, `js/cuenta.js`) mit Lernplan nach Kalender (`js/lernplan-core.js`): abwechselnd ab der Schwäche (Standard Schreiben), jeder 7. Tag Wiederholung; Rabatte/Abos-Details/Newsletter nur als Oberfläche «noch nicht aktiv». Test `lernplan_test.js`. Tagesinhalte folgen mit der PDF des Nutzers.
- Lernplan-Reihenfolge: nicht mehr «Schreiben zuerst», sondern Selbsteinschätzung beim ersten Besuch des Kontos (alle sechs Bereiche vom schwächsten zum stärksten antippen); Plan folgt dieser Reihenfolge. Test `lernplan_test.js`.
- Anmeldefenster: «Neu hier» fragt zuerst die Selbsteinschätzung (alle Bereiche ordnen), dann E-Mail/Google; Konto übernimmt sie (`nivelo_pending_rank_v1`). Gemeinsames Modul `js/rank-widget.js`. Test `login_rank_test.js`.
- Lernplan-Tagesansicht nach der PDF des Nutzers: Ziel des Tages, Wortschatz-Heft (Tag 1), Status je Aufgabe, «So gehst du vor»-Schritte je Bereich (eigene Texte, Inhalte des Mitbewerbers nicht übernommen). Test `lernplan_test.js` (44).
- Hören im Plan: Platzhalter «Hören-Übungen folgen bald» (ersetzt sich automatisch, sobald Übungen existieren); `tools/hoeren-offen.py` → `hoeren-auftragsliste.csv` (64 fehlende MP3), `tools/hoeren-einsetzen.sh`, Anleitung `tools/HOEREN_EINSETZEN.md`. Für die meisten Prüfungen fehlen die Hör-Texte selbst noch.
- Konto ohne Server: «Heute dran», Prüfungsdatum, Tagesbudget in Minuten, Teil-für-Teil-Reihenfolge, Format-Hinweis, Ergebnis-Hinweis, .ics-Export (Test `lernplan_test.js`, 67). Server (Supabase) später mit Programmierer.
- Verlauf/Wochenbericht/Daten-Export im Konto (Versuchsprotokoll letzte 300, `js/verlauf-core.js`, Test `verlauf_test.js` 22). Plan-/Fortschritt-Server weiter später.
- Plan nach Gekauftem (`Auth.getEntitlements`, `profile.products`, Demo-Kauf), Selbst-Abhaken im Plan, Grand Finale (4 Mocktests, `js/mocktest-core.js`, `mocktest.html`; Richtzeiten, nicht offiziell). Backend muss `products` eintragen; Sperre außerhalb des Produkts nicht gebaut. Tests `mocktest_test.js`, `lernplan_test.js`.
- Mocktest: offizielle Prüfungszeiten (Goethe A2/B1/B2, ÖSD B1, telc B1 — Quellen in `MocktestCore.OFFICIAL_SOURCES`; telc bitte auf telc.net gegenprüfen), übrige Prüfungen Richtzeiten. Kalender: Farben je Bereich (Schreiben rot, Hören gelb, Lesen blau, Sprechen grün, Sprachbausteine violett, Grammatik türkis).
- Rebranding zu Dexamio & Modernisierung: Name der Plattform von Nivelo auf Dexamio geändert (HTML-Titel, Meta, Brand-Logo mit neuem SVG-Chevron-D, Fußzeile, i18n, SEO-Generator). Modernisierung des UI-Designs nach frontend-design (Anti-Slop), design-taste-frontend (tasteskill 2.5) und ui-ux-pro-max: sauberes Farbsystem (Slate/Cobalt/Emerald), Sticky Frosted-Glass-Header, verbesserte Kontraste, Fokus-Zustände (:focus-visible), barrierefreie Tastaturnavigation. Alle 13 Prüfungen und 11.315 Übungen intakt (check-wiring und index_aktuell_test grün).
- Offizielles Maskottchen «Stempi» (der Prüfungs-Stempel): Bild-Asset `assets/stempi.jpg` (3D-Render), Vektor-Asset `assets/stempi.svg` (deutscher Holz- und Farbschichten-Stempel mit Gesicht). Integration in allen 16 HTML-Seiten als Brand-Icon in der Kopfzeile (`.brand-mascot`) mit Hover-Animation. Auf der Startseite (`index.html`) prominente Begrüßungskarte (`.stempi-card`) mit interaktivem Stempel-Knopf («¡Estampar mi sello!» → «✓ BESTANDEN! / SEHR GUT!» mit Stempel-Animation). Übersetzungen in 6 Sprachen (`js/i18n.js`: `stempi.badge`, `stempi.speech`, `stempi.btn`). Alle Regressionstests unverändert grün.
- Stempi-Emotionen, deutsches Notensystem (1–6) & Stempi-Sterne: Drei SVG-Emotions-Zustände erstellt (`assets/stempi-happy.svg`, `assets/stempi-soso.svg`, `assets/stempi-sad.svg`). Nach jeder Übungskorrektur (`js/player.js` & `js/progress.js`) bewertet Stempi das Ergebnis mit dem offiziellen deutschen Schulnotensystem (1: sehr gut, 2: gut, 3: befriedigend, 4: ausreichend [Bestanden], 5: mangelhaft, 6: ungenügend) samt 1–6 Sternen, animiertem Stempel, aufmunterndem Spruch in der gewählten Nutzersprache und Gutschrift von Stempi-Sternen. Erfassung der gesammelten Stempi-Sterne je Modul (Hören, Wortschatz & Grammatik, Lesen, Schreiben, Sprechen, Sprachbausteine) in `Progress.stempiStars` und Anzeige in `cuenta.html` (Konto-Übersicht).
- Stempi-Begleiter auf jeder Übungsseite & animierter Stempel: Auf allen Übungsseiten (`uebung.html`) begleitet Stempi den Lernenden nun kontinuierlich über ein `.stempi-exercise-companion`-Banner (freundliche Begrüßung, Sterne-Zähler des Moduls, Tages-Streak). Bei Korrektur reagiert Stempi mit passender Emotion (happy/soso/sad) und Sprachblase, während die Seite automatisch zum amtlichen Stempel mit taktiler Aufschlag-Animation (`@keyframes stampImpact`) scrollt.
- Behebung spanischer Texte auf der Modulseite (`modul.html` & `js/hub.js`): Hardcodierte spanische Gruppenbezeichnungen (z. B. «Teil 1 · Correos y notas», «Teil 2 · Anuncios», «Teil 3 · Carteles») werden nun dynamisch über `I18n.localizeGroup` und `I18n.localizeGroupDesc` in Deutsch («Teil 1 · E-Mails und Notizen (Richtig/Falsch)», «Teil 2 · Anzeigen (a/b)», «Teil 3 · Schilder und Aushänge (Richtig/Falsch)») und alle weiteren Zielsprachen übersetzt. Anker-Links für Teil-Karten bleiben uneingeschränkt intakt.
- Farbliche Differenzierung der Blöcke (`modul.html` & `pruefung.html`): Auf `pruefung.html` erhalten alle Modulkarten (`.test-card[data-module]`) individuelle Akzentfarben (Lesen blau, Hören violett, Schreiben smaragdgrün, Sprechen bernstein/warm, Wortschatz rubinrot, Sprachbausteine türkis), farbige Badges, obere Farbbalken und ein Stempi-Hero-Banner. Auf `modul.html` sind die Teil-Navigationskarten (`.part-card`) und die Übungs-Abschnitte (`.level-path[data-teil]`) durch harmonische Themen (Teil 1 Mint/Emerald, Teil 2 Gold/Amber, Teil 3 Blau/Indigo, Teil 4 Violett) klar und übersichtlich voneinander unterscheidbar. Alle 11.315 Übungen und Verdrahtungstests zu 100% grün.
- Großes Stempi-Feiermodal & Live-Sterne-Fortschrittsbalken: Nach jeder beendeten Aufgabe (`uebung.html`) öffnet sich nun sofort ein prominentes Feier-Overlay (`.stempi-celeb-overlay`). Stempi erscheint groß (80px), der amtliche Stempel schlägt mit Wucht auf, 1 bis 6 Sterne leuchten nacheinander mit Pop-Effekt auf und der Modul-Fortschrittsbalken füllt sich flüssig vor den Augen des Nutzers auf. Sterne werden in Echtzeit im Gesamtkonto gesammelt und sind überall sichtbar: in der Navigationsleiste aller Seiten (`.nav-star-pill`), als Modulbalken auf `pruefung.html` und `modul.html`, je Teil-Karte in `modul.html`, sowie im Konto (`cuenta.html`) mit eigenen Fortschrittsbalken und Rängen (Bronze, Silber, Gold, Meister) für Hören, Lesen, Schreiben, Sprechen, Grammatik und Sprachbausteine.
- Grammatikalische Singular/Plural-Präzision bei Sternen: Sämtliche Sterne-Anzeigen im gesamten System prüfen jetzt strikt auf Singular (`count === 1 ? 'Stern' : 'Sterne'` bzw. `'Stempi-Stern' : 'Stempi-Sterne'`). Dies gilt für das Feier-Modal (`+1 NEUER STERN` vs. `+X NEUE STERNE`, `1 Stern von 6`), die Aufgaben-Kompagnon-Chips, die Prüfungsseite (`pruefung.html`), die Modulseite (`modul.html`), den Header-Stern-Pill-Tooltip (`js/nav.js`) und die Kontoübersicht (`cuenta.html`). Präpositionales Dativ-Plural ("von 6 Sternen") bleibt dabei korrekt erhalten.
- Entschlackung der Sterne & Farbige Übungsblöcke unten (`modul.html`, `js/hub.js`, `js/player.js`):
  1. Sterne-Anzeige radikal entschlackt („nur im Konto sehen“): Alle aufdringlichen Sterne-Fortschrittsbalken aus den Teil-Karten (`.part-card` in `modul.html`), Modulkarten (`pruefung.html`), Kopfzeile (`.nav-star-pill`) und dem Aufgaben-Kompagnon entfernt. Die Sterne werden weiterhin im Hintergrund gesammelt und ausschließlich im Benutzerkonto (`cuenta.html`) mit Fortschrittsbalken und Rängen (Bronze, Silber, Gold, Meister) übersichtlich präsentiert.
  2. Nicht-invasives Feedback in Übungen (`js/player.js`): Das bildschirmfüllende, invasive Feier-Overlay (`.stempi-celeb-overlay`) wurde entfernt. Nach Klick auf „Prüfen“ erscheint Stempis Bewertung mit dem animierten amtlichen Stempel (Noten 1–6) ruhig und harmonisch direkt im Dokumentfluss unter der Aufgabe (`.stempi-eval-card`), mit sanftem automatischem Hinscrollen.
  3. Vollständig farbige Blöcke unten (`.level-path` in `js/hub.js` & `css/style.css`): Die Übungsabschnitte unten (`.level-path`) erhalten nun unabhängig von der Benennung (auch für Themenbereiche wie „Person und Familie“, „Wohnen“ etc.) eigene harmonische Farbthemen (`data-theme="1-5"`): sanft getönter Hintergrund (`--path-tint`), sichtbarer Farbrand (`--path-border`), kräftige Akzentleiste (`--path-accent`), farbige Überschrift, farbige Badges und weiße Aufgabenkarten mit Akzentstreifen. Die Farben entsprechen exakt den oberen Navigationskarten. Alle 11.315 Übungen und Verdrahtungstests zu 100% grün.
- Kachelgitter (`#partNav` / `.part-card`) auf Modulseite eliminiert: Das riesige, klebrige Kartengitter, das vor allem bei Wortschatz und Modulen mit vielen Themengruppen den gesamten Bildschirm blockierte, wurde vollständig entfernt (`modul.html` & `css/style.css`). Die Modulseite startet nun direkt sauber und aufgeräumt mit den farbigen, thematisch sortierten Übungsblöcken (`.level-path`), ohne visuelles Rauschen oder verdeckte Inhalte. Alle 11.315 Übungen intakt.
- Idee 1 vollständig umgesetzt — Der amtliche Stempi-Stempelpass (Stempel statt Sterne):
  1. Künstliches Sternesystem eliminiert: Keine künstlichen Sterne, Multiplikatoren oder Sternleisten mehr auf Stempeln, Bannern oder Navigationsleisten.
  2. Echtes Stempelpass-Prinzip: Jede erfolgreich bestandene Übung (≥ 50–60%) verleiht genau 1 amtlichen Stempi-Stempel (`🖃`). Bei 100% erhält der Stempel den Zusatz «✓ MIT AUSZEICHNUNG», bei < 50% «✗ NICHT BESTANDEN» (kein Stempel im Pass bis zum Bestehen).
  3. Neuer Stempi-Stempelpass im Konto (`cuenta.html` & `js/cuenta.js`): Ersetzt das Sternesystem vollständig durch den übersichtlichen amtlichen Stempelpass mit Gesamtzahl bestandener Übungen (`🖃 X bestandene Aufgaben gestempelt`), Modul-Aufschlüsselung (Hören, Wortschatz, Lesen, Schreiben, Sprechen, Sprachbausteine) mit Ziel-Soll und Fortschrittsbalken sowie klaren Prüfungsbereitschafts-Stufen («Am Anfang», «Auf gutem Weg», «Prüfungsbereit», «Gemeistert»).
  4. Fortschritts-Engine (`js/progress.js`): Neue Kernfunktionen `getStempiStamps()`, `getStampsForModule(m)`, `isExerciseStamped(id)` zählen dynamisch reale bestandene Aufgaben. Abwärtskompatible Aliase erhalten.
  5. Übungsauswertung (`js/player.js` & `css/style.css`): Amtlicher Rundstempel mit Note und Status frei von Sternen-Ballast; dezentes Stempelpass-Bestätigungsbanner («🖃 Offizieller Stempi-Stempel erteilt! Im Stempelpass deines Kontos eingetragen»).
  6. Alle 11.315 Übungen und 265 Datendateien zu 100% konsistent und fehlerfrei.
- Sterne-Aussage oben eliminiert & Stempelverteilung für alle Aufgaben gesichert:
  1. Sterne oben eliminiert (`js/i18n.js`): Stempis Begrüßung oben (`stempi.companion.intro`) kündigt in allen 6 Sprachen jetzt Note und Stempel an («Hallo! Lies die Aufgabe in Ruhe durch. Am Ende gebe ich dir deine Note und deinen Stempel!») statt Noten und Sterne. Sämtliche verbliebenen Stern-Texte in `i18n.js` wurden bereinigt.
  2. Robuste Stempel-Erteilung (`js/player.js`): `renderBadge` und `wireGraded` verfügen über defensive DOM-Fallbacks für Zielfelder und Weiterschalt-Links (`#stampRow`, `.stamp-row`, `#results`, `#nextRow`), sodass der amtliche Stempi-Stempel mit Animation bei jeder Übung garantiert aufschlägt und sanft ins Blickfeld zentriert wird.
  3. Vollständige telc A1 Abdeckung (alle 735 Übungen): Alle Aufgabentypen von telc A1 (75 Lesen, 70 Schreiben, 305 Sprechen, 160 Hören, 125 Wortschatz & Grammatik) erfolgreich verifiziert. Jede Aufgabe erteilt nach Auswertung Note, Status und Stempi-Stempel für das Konto.
- Modernisierung der Hören-Übungen (Beginn mit telc A1) & Stempi-Audio-Studio (`js/engines/hoeren-engine.js` & `css/style.css`):
  1. Korrigieren-Button nach unten verlegt: `#checkBtn` aus der oberen Leiste entfernt und zusammen mit `#resetBtn` und Beantwortet-Zähler prominent unter den Aufgabenblock (`.hoeren-actions-row`) platziert.
  2. Generische Blobs eliminiert & Stempi Hör-Studio integriert: Statt der unspezifischen unscharfen Farbkreise besitzt der Audioplayer nun eine dunkle Studio-Bühne im modernen Look, Stempi mit DJ-Studio-Kopfhörern (`🎧`), der sich bei laufender Wiedergabe im Takt mitbewegt (`@keyframes stempiGroove`), konzentrische Schallwellen-Ringe und einen 7-bändigen Live-Equalizer.
  3. Live-Status-Chip: Interaktive Statuspille im Player signalisiert Zustand («Hörstation bereit · Play drücken» → «▶ Audio läuft · Stempi hört mit dir zu!» → «✓ Audio beendet · Kreuz deine Antwort an!»).
  4. Moderne Fragen-Karten: Antwortoptionen (`.hoeren-option`) von einfachen Radio-Punkten zu interaktiven Auswahlkarten mit sanften Hover-Zuständen, kräftiger Selektionshervorhebung und animierter Richtig/Falsch-Rückmeldung aufgewertet. Alle 160 telc A1 Höraufgaben und 11.315 Gesamtaufgaben intakt.
- Feinjustierung Hören-Engine & Audioplayer-Erlebnis (`js/engines/hoeren-engine.js` & `css/style.css`):
  1. Zentrierter, harmonischer Fluss (Audio oben mittig, Aufgaben darunter, Prüfen ganz unten): Das 2-Spalten-Gitter wurde durch ein zentriertes Layout (`max-width: 680px; margin: 24px auto;`) ersetzt. Die Audio-Station sitzt zentriert in der Mitte, darunter folgen direkt die Aufgabenkarten und zentriert darunter der Korrigieren-/Prüfen-Button (`#checkBtn`).
  2. Direkter Klick auf Stempi ohne störenden blauen Badge: Der blaue Play-Button auf Stempis Brust wurde vollständig entfernt. Stempi mit DJ-Studio-Kopfhörern (`🎧`) ist nun vollkommen unüberdeckt und dient selbst als direkte Klickfläche (`#bigPlayBtn`). Der Nutzer kann wahlweise direkt auf Stempi oder unten auf den runden Play-Button in der Steuerleiste klicken.
  3. Kreisrunder Kontroll-Button: Strikt kreisrunder 36×36px Mini-Play-Button links ohne Oval-Verzerrung mit solidem Play-Dreieck.
  4. Null-Cache-Devserver & Script-Versionierung: Neuer `tools/dev-server.py` mit `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` verhindert veraltete Browser-Caches auf `localhost:3000`. `tools/check-wiring.js` unterstützt Versionierungs-Parameter (`?v=...`) für Script-Tags.
  5. Vollständiges Redesign aller 362 Hören-A1-Übungen: Über die universelle `hoeren-engine.js` gilt dieses Design nun für sämtliche Hörverstehens-Aufgaben auf Stufe A1: telc A1 (Teil 1 [50], Teil 2 [60], Teil 3 [50] = 160), Goethe A1 (Teil 1 [50], Teil 2 [60], Teil 3 [50] = 160), fide A1 (30) und ÖSD A1 (12). Alle Aufgabentypen (a/b/c Multiple-Choice, Richtig/Falsch, Bildauswahl) besitzen dieselbe zentrierte Anordnung mit Stempi oben mittig und Korrigieren-Button direkt unter der Aufgabe.
- Vollständiges Redesign aller 88 Hören-A2-Übungen (Goethe A2 & fide A2):
  1. Umfassende Abdeckung aller A2-Hörübungen: Über die gemeinsame Engine `hoeren-engine.js` und das Styling in `css/style.css` profitieren alle 88 A2-Hörverstehensaufgaben auf der Plattform vom neuen zentrierten Layout, der Stempi-Audio-Station mit DJ-Kopfhörern (ohne blauen Badge), direktem Klick auf Stempi oder den kreisrunden 36×36px Play-Button sowie dem zentriert unter den Aufgaben platzierten Korrigieren-/Prüfen-Button.
  2. Goethe-Zertifikat A2 Hören (58 Übungen): Ansagen und Mitteilungen (`goethe-hoeren-a2-t1-01` bis `goethe-hoeren-a2-t1-60`) mit multiple choice a/b/c Optionen und dynamischem `Goethe A2`-Branding.
  3. fide A2 Hören (30 Übungen): Bildaufgaben (`fide-hoeren-a2-01` bis `fide-hoeren-a2-30`) mit 3 Bildauswahl-Karten (`.hoeren-option--img`), eleganten Bildrahmen, Buchstaben-Badges und zentriertem Prüfen-Button.
  4. telc A2 Struktur-Klarstellung: telc A2 umfasst im Datenbestand Lesen, Schreiben, Sprechen und Sprachbausteine/Wortschatz-Grammatik, jedoch keine separaten Höraufgaben (Hören existiert auf A1 und B1). Alle 11.315 Übungen der Plattform bleiben zu 100% konsistent.
- Vollständiges Redesign aller 100 Hören-B1-Übungen (Goethe B1 Teil 1, 2, 3 & fide B1):
  1. Universelle Übernahme für alle B1-Hörverstehensaufgaben: Alle 100 B1-Hörübungen laufen über `hoeren-engine.js` und besitzen das einheitliche zentrierte Design mit Stempi-Audio-Station (DJ-Kopfhörer, direkter Klick auf Stempi oder 36×36px Mini-Play-Button) oben, Aufgabenkarten direkt darunter und dem Korrigieren-/Prüfen-Button (`#checkBtn`) zentriert unter allen Fragen.
  2. Goethe-Zertifikat B1 Hören Teil 1 (30 Übungen, `goethe-hoeren-b1-t1-01` bis `30`): Kurze Texte/Mitteilungen mit 2 Fragen je Audio (Frage 1: Richtig/Falsch, Frage 2: Multiple Choice a/b/c). Beide Fragen werden gemeinsam ausgewertet, Prüfen-Button sitzt unter beiden Karten.
  3. Goethe-Zertifikat B1 Hören Teil 2 (30 Übungen, `goethe-hoeren-b1-t2-01` bis `30`): Längere Informationstexte (Führungen, Vorträge) mit 5 Multiple-Choice-Fragen (a/b/c) unter dem Audio-Player und zentriertem Prüfen-Button unter allen 5 Karten.
  4. Goethe-Zertifikat B1 Hören Teil 3 (10 Übungen, `goethe-hoeren-b1-t3-01` bis `10`): Ausführliche Alltags- und Arbeitsgespräche mit 7 Richtig/Falsch-Aussagen und zentriertem Prüfen-Button unter allen 7 Aussagen.
  5. fide B1 Hören Teil 3 (30 Übungen, `fide-hoeren-b1-01` bis `30`): Dialoge mit 2 mündlichen Prüferfragen, eigenen Audio-Buttons für jede Prüferfrage (`.hoeren-qaudio-btn`), «Musterlösung anzeigen»-Knopf (`.hoeren-reveal-btn`), formatierter Musterlösung (`.hoeren-model`) und Selbstbewertungs-Karten (richtig/falsch).
  6. Modernisierung fide B1 Oral-Styles & Bereinigung: Alte CSS-Styles für Prüferfragen aufgewertet (Pill-Buttons mit Schatten, sanfte Hover-Animation, grüne Musterlösungs-Karten mit dezentem Rahmen) und veraltete duplizierte `.hoeren-play-note`-Regel entfernt. Cache-Versionierung auf `v=20261123-4` angehoben.
- Status Hören B2:
  1. Datenbestand-Befund B2: Im aktuellen Datenbestand der App (11.315 Übungen) existieren auf Niveau B2 Module für *Lesen*, *Schreiben*, *Sprechen* und *Wortschatz & Grammatik* (bzw. *Sprachbausteine*) für Goethe B2, telc B2, TestDaF digital B2, TestDaF papier B2, ÖSD B2, DTB B2 und telc Pflege B2. Hörverstehensübungen mit Audio existieren auf B2 noch für keine Prüfung (im Modulkatalog mit «Hören braucht Audio / folgt bald» markiert, wie in `HOEREN_EINSETZEN.md` dokumentiert).
  2. Zukunftssichere Engine & Vorbereitung: Die universelle `hoeren-engine.js` und das gesamte Stylesheet in `css/style.css` sind bereits zu 100% für B2 vorbereitet. Sobald B2-Hördateien über die Pipeline (`tools/hoeren-einsetzen.sh`) hinzugefügt werden, greifen sofort das zentrierte Stempi-DJ-Layout, der kreisrunde Play-Button, die Statuspille, das B2-Branding (`Goethe B2`, `telc B2`, `TestDaF digital B2`) sowie der zentrierte Prüfen-Button unter den Fragen.

- Entfernung der dekorativen Header-Sticker (`.hub-stickers`):
  1. Auf allen 6 Hub- und Modulseiten (`pruefung.html`, `modul.html`, `pruefungsmodus.html`, `nivel.html`, `testdaf.html`, `onset.html`) wurden die beiden dekorativen Floating-Sticker oben rechts im Seitenkopf (grünes Badge mit Strichen und orangefarbenes Badge mit Haken, `<svg class="hub-stickers">`) restlos entfernt.
  2. In `css/style.css` wurde `.hub-stickers` mit `display: none !important;` abgesichert.
  3. Die Seitenköpfe (`.hub-head`) sind nun überall aufgeräumt, übersichtlich und frei von störenden Zeichen in der rechten oberen Ecke.
  4. Alle 11.315 Übungen, Modulseiten und Verdrahtungstests bleiben zu 100% grün und konsistent.

- Bereinigung spanischer Begrüßungen & Prüfung aller A1-Texte:
  1. Spanische Anreden in den A1-Leseübungen eliminiert: In `l1-25` und `telc-l1-25` (Umzug nach Deutschland) wurden die spanischen Begrüßungen „Hola Paula!“ durch das korrekte deutsche „Hallo Paula,“ und „Hermano!“ durch „Hallo Julián,“ ersetzt. In `l1-04` und `telc-l1-04` (Mein Tag in Deutschland) wurde „Hola Valentina!“ durch „Hallo Valentina,“ ersetzt.
  2. Umfassende Fehlerprüfung aller 2.572 A1-Übungen: Über sämtliche 5 Prüfungen und Allgemein (Goethe 610, telc 735, ÖSD 352, ÖIF 600, fide 195, Allgemein 80) wurden alle deutschen Texte, E-Mails, Dialoge, Aufgabenstellungen, Aussagesätze und Antwortoptionen geprüft. Es wurden keine weiteren Sprachvermischungen, Grammatik- oder Zuordnungsfehler gefunden. Satzanfänge, Interpunktion, Großschreibung deutscher Substantive und Lösungsindizes sind 100% konsistent.
  3. `js/data-lite` neu gebaut (`node tools/build-data-lite.js`) und alle Verdrahtungs- und Vollständigkeitstests (`node tools/check-wiring.js`) zu 100% bestanden (11.315 Übungen intakt).

- Universelle Fehler-Melden-Funktion («Fehler gefunden?») bei allen Aufgaben (`js/player.js`, `css/style.css`, `js/i18n.js`):
  1. Zentrierter Trigger-Button («Fehler gefunden?»): Direkt unter jeder Aufgabenkarte (`.sheet`) in `uebung.html` platziert (`.exercise-report-bar`). Gilt universal für alle 11.315 Übungen der Plattform (Lesen, Hören, Sprachbausteine, Schreiben, Sprechen, C-Test usw.).
  2. Modal-Dialog («Beschreiben Sie kurz den Fehler»):
     - Modernes modales Fenster mit sanftem Blur-Backdrop, abgerundeten Ecken (20px Radius) und dezentem Schatten.
     - Kreisförmiger Schließen-Knopf (`✕`) oben rechts, Schließen per Klick außerhalb oder Escape-Taste.
     - 5 interaktive Kategorie-Chips: «Übersetzung», «Bug / Technischer Fehler», «Inhalt oder Lösung», «Tippfehler», «Sonstiges» mit aktiver Hervorhebung in Markenorange.
     - Textfeld mit Platzhalter «Beschreibung des Fehlers» und Validierung gegen leere Eingaben.
     - Metadaten-Leiste mit Prüfungskürzel, Niveau und exakter Aufgaben-ID.
     - Breiter oranger Aktions-Button: «Melden Sie einen Fehler».
     - Erfolgszustand: Grünes Häkchen und Bestätigungsmeldung («Vielen Dank! Ihre Meldung wurde übermittelt und hilft uns, die Aufgaben zu verbessern.»).
  3. Vollständige Internationalisierung (i18n): Sämtliche Texte, Kategorien und Meldungen in allen 6 Oberflächensprachen (`de`, `es`, `en`, `tr`, `pl`, `hi`) in `js/i18n.js` hinterlegt.
  4. Speicherung & Tracking: Meldungen werden lokal in `localStorage` unter `dexamio_reported_errors_v1` gespeichert und über `window.track('error_reported', ...)` an das Analyse-System gemeldet.

- Dynamisches Ausblenden bereits benutzter Wörter bei Lückentexten (`js/engines/sprachbausteine-engine.js` & `css/style.css`):
  1. Verschwinden aus der Wortbank oben: Sobald ein Wort in einer Lücke gewählt wird, verschwindet es komplett aus der Wort-Liste oben (`.sb-bank-word.is-used { display: none; }`).
  2. Verschwinden aus den anderen Dropdowns: In allen anderen Lücken-Dropdowns (`<select>`) wird das benutzte Wort dynamisch aus den Optionen entfernt, sodass nur noch die tatsächlich verfügbaren Wörter zur Auswahl stehen (keine versehentlichen Doppelbelegungen mehr).
  3. Reaktivität bei Änderung: Wird eine Lücke geändert oder geleert, kehrt das freigewordene Wort sofort an seine alphabetische Stelle in der Wortliste oben sowie in allen anderen Dropdowns zurück.
  4. Nachbesprechung & Reset: Nach Klick auf «Prüfen» (`is-graded`) werden die benutzten Wörter zur Korrektur dezent durchgestrichen eingeblendet; bei «Nochmal» wird der Anfangszustand sauber wiederhergestellt.

- Live-Wortzähler & Automatische Text-Analyse bei Schreiben A1 Teil 2 (`js/engines/schreiben-engine.js`, `css/style.css`, `js/i18n.js`):
  1. Universeller Live-Wortzähler beim Tippen (`#wordCounterBar`): Direkt unter dem Textfeld mit aktiver Wortzählung, Zielangabe (z. B. `ca. 30 Wörter` bei A1) und dynamischer Farb- und Statusanzeige (gelb bei zu kurzem Text, grün bei optimalen 20–45 Wörtern, blau/grau bei langen Texten).
  2. Automatische Text-Analyse & Fehlerprüfung (`analyzeWritingText`):
     - Visuelle Fehlermarkierung im geschriebenen Text des Lerners (`<mark class="err-mark">`).
     - Begrüßung / Anrede: Prüft Vorhandensein, Kommasetzung und Kleinschreibung nach dem Komma (z. B. `..., ich möchte...` statt `..., Ich`).
     - Verabschiedung / Grußformel: Prüft Vorhandensein höflicher Schlussformeln (z. B. `Viele Grüße`, `Mit freundlichen Grüßen`).
     - Großschreibung deutscher Nomen: Erkennt typische A1-Nomen, die klein geschrieben wurden (z. B. `zug` → `Zug`, `verspätung` → `Verspätung`, `arbeit` → `Arbeit`, `uhr` → `Uhr`, `deutschkurs` → `Deutschkurs`).
     - Satzbau (Inversion / Verb auf Position 2): Erkennt falsche Wortstellung nach temporalen/lokalen Adverbien (z. B. `heute ich kann` → `heute kann ich`).
     - Typische Präpositionsfehler (`in Montag` → `am Montag`, `in 18 Uhr` → `um 18 Uhr`, `habe nicht Zeit` → `habe keine Zeit`).
     - Leitpunkte-Abgleich: Prüft, ob die 3 geforderten Leitpunkte der Aufgabe im Text erwähnt wurden, zitiert die erkannten Textstellen und kreuzt sie in der Selbsteinschätzungs-Checkliste automatisch an.
  3. Musterlösung & Auswertung: Neben der automatischen Analyse bleibt die originale Musterlösung des Lehrers mit didaktischer Erklärung und Stempel-Auswertung erhalten.

- Stempi-Integration & Beseitigung des alten Platzhalter-Vierecks beim Schreiben (`js/engines/schreiben-engine.js`, `css/style.css`):
  1. Entfernung des kryptischen Vierecks («das viereck unten braucht man nicht»):
     - Das blasse 96×96px Quadrat mit Strichen (`– / -`), das unter «Als geübt markieren» erschien, wurde vollständig eliminiert.
     - Ursache behoben: Die CSS-Klasse `.stamp-row` hatte `display: flex;`, wodurch das HTML-Attribut `[hidden]` überschrieben wurde. In `css/style.css` erzwingt nun `.stamp-row[hidden] { display: none !important; }` und `.stamp { display: none !important; }`, dass kein leeres Vorab-Quadrat mehr gerendert wird.
     - Veraltetes `<div class="stamp">` aus allen Schreiben-Teilen (Teil 1, 2, 3, AB) entfernt.
  2. Stempi als persönlicher Schreib-Tutor in der Text-Analyse:
     - Direkt oben auf der Analyse-Karte begrüßt Stempi (`assets/stempi-happy.svg` bzw. `stempi-soso.svg`) den Lerner mit animiertem Avatar, Stimmungs-Badge (🎉, 🌟, ✍️, 💡) und didaktischer Sprechblase.
     - Personalisiertes Feedback: Stempi lobt gute Textlängen und passende Anreden/Grüße und gibt gezielte Ratschläge zur Beantwortung der Aufgabenpunkte sowie zur Nomen-Großschreibung.
     - Auch bei leerem Textfeld gibt Stempi freundliche Einstiegshilfe und motiviert zum Schreiben.
  3. Offizieller Stempi-Stempel & Zertiﬁkat beim Abschließen:
     - Button klar und motivierend beschriftet: `✨ Als geübt markieren & Stempi-Stempel abholen`.
     - Bei Klick erscheint sauber und ohne störendes Viereck die offizielle Stempi-Auswertungskarte (`DEXAMIO · AMTLICHER STEMPEL`, deutsche Schulnote 1–6, Sterne, Stempelpass und hüpfender Begleiter-Mascot).

- Modulspezifische Stempi-Accessoires: Stift beim Schreiben & Lesebrille beim Lesen (`assets/stempi-writer*.svg`, `assets/stempi-reader*.svg`, `js/player.js`, `js/engines/schreiben-engine.js`):
  1. Schreiben mit Stift («mach bei den Schreibteilen Stempi mit einem stift»):
     - Stempi hält in der Hand einen detaillierten Bleistift/Schreibstift mit Radiergummi, Graphitspitze und zieht eine schwungvolle blaue Tintenlinie auf dem Boden.
     - Vektorgrafiken für alle Emotionen erstellt: `stempi-writer.svg`, `stempi-writer-happy.svg`, `stempi-writer-soso.svg`, `stempi-writer-sad.svg`.
     - Erscheint universell in allen Schreib-Übungen: im oberen Begleiter-Banner (`Stempi · Schreib-Begleiter ✍️`), in der automatischen Analyse-Karte als Schreib-Tutor und in der offiziellen Stempel-Auswertungskarte.
  2. Lesen mit Lesebrille («bei Lesen mit einer lese brille»):
     - Stempi trägt eine schicke runde Gelehrten-Lesebrille mit dunklem Azetat-Rahmen, Goldakzenten, Nasensteg, Bügeln und transparenten Gläsern mit Lichtreflexen.
     - Vektorgrafiken für alle Emotionen erstellt: `stempi-reader.svg`, `stempi-reader-happy.svg`, `stempi-reader-soso.svg`, `stempi-reader-sad.svg`.
     - Erscheint universell in allen Lese-Übungen: im oberen Begleiter-Banner (`Stempi · Lese-Begleiter 👓`) und in der Abschluss-Auswertungskarte.
  3. Vollständige Modulharmonisierung:
     - Hören 🎧: DJ Stempi mit Kopfhörern
     - Lesen 👓: Gelehrten-Stempi mit Lesebrille
     - Schreiben ✏️: Autoren-Stempi mit Stift

- Neue A1-spezifische Stempi-Accessoires für Sprechen, Sprachbausteine und Wortschatz & Grammatik («für Sprechen / Sprachbausteine und Wortschat und Grammatik was wäre eine option für stempi ? - das passt bau sie also und mach sie erstmal nur in a1 level aufgaben rein»):
  1. Sprechen 🎙️ (Studio-Mikrofon):
     - Stempi mit silbernem Studio-Mikrofon auf Dreibein-Stativ, metallischem Gitterkopf, Klangwellen und Audiokabel.
     - Vektordateien: `stempi-speaker.svg`, `stempi-speaker-happy.svg`, `stempi-speaker-soso.svg`, `stempi-speaker-sad.svg`.
     - Rolle: `Stempi · Sprech-Begleiter 🎙️`.
     - Exklusiv aktiv für A1 Sprechen (`level === 'A1'`), höhere Stufen nutzen den neutralen Stempi.
  2. Sprachbausteine 🧩 (Leuchtender Baustein / Puzzleteil):
     - Stempi hält ein leuchtendes cyan-blaues Steckbaustein- / Puzzlestück mit Noppen und sanftem Farbverlauf.
     - Vektordateien: `stempi-puzzle.svg`, `stempi-puzzle-happy.svg`, `stempi-puzzle-soso.svg`, `stempi-puzzle-sad.svg`.
     - Rolle: `Stempi · Baustein-Begleiter 🧩`.
     - Exklusiv aktiv für A1 Sprachbausteine (`level === 'A1'`).
  3. Wortschatz & Grammatik 🔍 (Detektiv-Lupe):
     - Stempi hält eine goldgerahmte Vergrößerungsglas-Lupe, durch die vergrößert ein grünes Häkchen und Buchstabe `A✓` zu sehen sind.
     - Vektordateien: `stempi-grammar.svg`, `stempi-grammar-happy.svg`, `stempi-grammar-soso.svg`, `stempi-grammar-sad.svg`.
     - Rolle: `Stempi · Grammatik-Begleiter 🔍`.
     - Exklusiv aktiv für A1 Wortschatz & Grammatik (`level === 'A1'`).
  4. Technische Umsetzung & Level-Filterung in `js/player.js`:
     - `getStempiAvatarSrc(module, emotion, level)` prüft `level === 'A1'` für Sprechen, Sprachbausteine und Wortschatz-Grammatik, während Schreiben und Lesen niveauübergreifend ihre Stift- und Brillen-Accessoires behalten.
     - `getCompanionRoleLabel(module, level)` liefert die passenden Begleiter-Titel für Banner und Stempel-Zertifikat.

- Rote Buttons & Stempi mit Error-Zeichen bei „Fehler gefunden?“ («bei fehler gefunden die buttons bitte eher rot und auch ein Stempi mit ein errorzeichen»):
  1. Stempi mit Error-Zeichen (`assets/stempi-error*.svg`):
     - Neuer Vektor-Avatar: Stempi hält ein offizielles rotes Error-Schild auf einem silbernen Standstab mit weißem Error-Kreuz `✕` (universelles Fehlersymbol) sowie rotem Glow und Alarmstrahlen (`\ | /`).
     - Vollständige Emotions-Palette generiert: `stempi-error.svg`, `stempi-error-soso.svg`, `stempi-error-happy.svg`, `stempi-error-sad.svg` (sowie Exclamation-Varianten `stempi-error-exclamation*.svg`).
  2. Rotes Button-Design («die buttons bitte eher rot»):
     - Trigger-Button (`.btn-report-bug`): Neuer Signal-Look mit zartrotem Hintergrund (`#fff5f5`), rotem Rand (`#fca5a5`), kräftig roter Schrift (`#dc2626`), dezentem Schatten und integriertem Mini-Stempi mit Error-Zeichen (`.report-btn-stempi`). Beim Hover weicher roter Schein (`#fee2e2`), satterer Rand (`#ef4444`) und sanftes Neigen des Begleiters.
     - Kategorie-Chips (`.report-chip.is-active`): Im ausgewählten Zustand roter Rand (`#ef4444`), hellroter Hintergrund (`#fef2f2`) und rote Schrift (`#dc2626`).
     - Absende-Button (`.report-submit-btn`): Kräftiges, lebendiges Signalrot (`#dc2626` / `#b91c1c`) mit passendem roten Tiefenschatten statt des vormaligen Marken-Oranges.
     - Textfeld-Fokus (`.report-textarea:focus`): Roter Fokus-Ring (`#ef4444`, `rgba(239, 68, 68, 0.15)`).
  3. Dialog-Integration & Begrüßung durch Stempi:
     - Im Header des Melde-Modals erscheint Stempi mit Error-Zeichen (`.report-modal-stempi`, 46×55px) mit sanfter Schwebe-Animation neben Titel und didaktischem Untertitel («Stempi hilft bei der Prüfung und Behebung.»).
     - Im Erfolgszustand (`#reportSuccessState`) jubelt der glückliche Stempi mit sanftem Sprung (`stempiSuccessJump`) und bedankt sich herzlich («Vielen Dank für deine Hilfe!»).
  4. Vollständige Mehrsprachigkeit:
     - Neue i18n-Schlüssel `report.subtitle` und `report.successTitle` in allen 6 Sprachen (`de`, `es`, `en`, `tr`, `pl`, `hi`) in `js/i18n.js` integriert.

- Modulkarten-Harmonisierung mit Stempi & Elementen statt generischer Icons («hier not the generic book letc but stempi with his element in each one»):
  1. Neuer Stempi mit Kopfhörern (`assets/stempi-listener*.svg`):
     - Stempi trägt stylische Over-Ear-Kopfhörer mit ergonomischem Kopfbügel, lila-blauem Akzent, weichen Polstern, metallischen Gelenken und schwebenden Noten 🎧.
     - In allen 4 Gemütszuständen erstellt: `stempi-listener.svg`, `stempi-listener-happy.svg`, `stempi-listener-soso.svg`, `stempi-listener-sad.svg`.
  2. Modul-Zuweisung auf den Modulkarten (`pruefung.html`, `nivel.html`, `modul.html`):
     - **Lesen** 👓: Stempi mit Gelehrten-Lesebrille (`stempi-reader.svg`) statt generischem Buch-Icon.
     - **Hören** 🎧: Stempi mit DJ-Kopfhörern (`stempi-listener.svg`) statt generischem Kopfhörer-Strich-Icon.
     - **Schreiben** ✍️: Stempi mit Schreibstift & frischer Tintenlinie (`stempi-writer.svg`) statt Dokumenten-Rechteck.
     - **Sprechen** 🎙️: Stempi mit Studio-Mikrofon auf Stativ (`stempi-speaker.svg`) statt Sprechblase.
     - **Sprachbausteine & Werte** 🧩: Stempi mit leuchtendem Steckbaustein / Puzzleteil (`stempi-puzzle.svg`).
     - **Wortschatz & Grammatik** 🔍: Stempi mit Detektiv-Lupe (`stempi-grammar.svg`).
  3. Badge-Design & Animation (`css/style.css`):
     - `.icon-badge` vergrößert auf 48×48px mit 14px Radius und modulbezogener Pastell-Tönung (`var(--mod-tint)`).
     - SVG-Grafik durch hochaufgelöste Vektor-Bilder `.mod-stempi-icon` (38×44px) mit feinem Schlagschatten ersetzt.
     - Hover-Interaktion: Badge vergrößert sich dynamisch (`scale(1.1) translateY(-2px)`) und Stempi federt sanft mit.








### Update 23.11.2026 (Sprechen Mascot Microphone Centering & High Contrast)
- **Überarbeitung des Sprechen-Mikrofons (`stempi-speaker*.svg`)**:
  - Das Mikrofon wurde von der rechten Flanke direkt **in die Mitte** vor Stempi verlegt.
  - Klassisches Studio-Mikrofon (Shure 55SH Style) mit Tischstativ, verchromtem Gehäuse, blauer Innenbespannung und strahlend weißen Chrom-Rippen.
  - Beide Pfötchen stützen das Stativ links und rechts ab.
  - Blaue Schallwellen und Voice-Aura an beiden Seiten für maximale Erkennbarkeit auch bei kleinen Icon-Größen (48x48px).
  - Alle 4 Emotionsvarianten (`stempi-speaker.svg`, `stempi-speaker-happy.svg`, `stempi-speaker-soso.svg`, `stempi-speaker-sad.svg`) aktualisiert und mit Export-Ordner & ZIP synchronisiert.

### Update 24.11.2026 (Stempelpass Authentic Passport Design & Harmonized Action Bar)
- **Authentisches Pass-Design für den Stempelpass (`cuenta.html`, `js/cuenta.js`, `css/style.css`)**:
  - Volle Breite für das Haupt-Feature (`.passport-container`) mit edlem, offiziellem dunkelblauem/goldenem Passkopf (`.passport-header`).
  - Offizielles Emblem: `★ OFFIZIELLER NACHWEIS · DEXAMIO ★`, Wappenrahmen mit Stempi, goldenes amtliches Siegel mit Stempelanzahl.
  - Guilloche-/Punktraster-Hintergrund für echte Pass-Atmosphäre (`.passport-pages`).
  - **Individuelle Stempi-Mascots** statt generischer Emojis für alle 6 Module:
    - Hören: `stempi-listener.svg` 🎧
    - Lesen: `stempi-reader.svg` 👓
    - Schreiben: `stempi-writer.svg` ✍️
    - Sprechen: `stempi-speaker.svg` 🎙️ (mit neuem zentrierten Vintage-Mikrofon)
    - Grammatik & Wortschatz: `stempi-grammar.svg` 🔍
    - Sprachbausteine: `stempi-puzzle.svg` 🧩
  - Jedes Modul verfügt über ein authentisches, rotierendes Tinten-Stempelsiegel mit Vektor-Stempel-Icon (`.visa-ink-stamp`) und Fortschrittsbalken.
- **Harmonisierung der Übungsnavigation ("Zu den Übungen")**:
  - Das klobige 2-Spalten-Layout, das den Pass zusammenquetschte und die rechte Box überladen wirken ließ, wurde aufgelöst.
  - "Zu den Übungen" ist jetzt als schlanke, 4-teilige **Schnellstart-Leiste** (`.action-bar-section`) direkt unter dem Stempelpass platziert.
  - Übersichtliche Kacheln für Lernplan, Wiederholen, Einstufungstest und Alle Übungen mit Badges und Icons.
  - Die Kontoeinstellungen (Tarif, Persönliche Daten) folgen aufgeräumt im unteren Bereich.
- Synchronisiert nach `/Users/stefanalbach/Downloads/onset-app-11-38-14-31-4-4-16-16` und aktualisiert in `onset-app-11-38-14-31-4-4-16-16.zip`.
