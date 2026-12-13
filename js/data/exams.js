/* ============================================================
   EXAMS — taxonomía de exámenes y sus módulos.
   status: 'available' | 'soon'
   Cada módulo declara los tipos de ejercicio que acepta, así el
   player sabe qué motor(es) pueden aparecer dentro de ese módulo.
   ============================================================ */
window.EXAMS = [
  {
    id: 'ondaf',
    name: 'onSET',
    shortName: 'onSET',
    status: 'available',
    market: ['latam', 'europe'],
    descriptionEs: 'Examen online de admisión universitaria en Alemania. Se basa casi por completo en C-Tests.',
    levels: ['A2', 'B1', 'B2', 'C1'],
    modules: [
      { id: 'ctest', name: 'C-Test', types: ['ctest'], timeSeconds: 300 }
    ]
  },
  {
    id: 'allgemein',
    name: 'Allgemein',
    shortName: 'Allgemein',
    status: 'available',   // contenido por NIVEL, válido para todos los exámenes (hoy: solo Wortschatz A1)
    market: ['latam', 'europe'],
    descriptionEs: 'Contenido que sirve para todos los exámenes de un nivel, no para uno solo: vocabulario A1 por temas (A1).',
    levels: ['A1'],
    modules: [
      { id: 'wortschatz', name: 'Wortschatz', types: ['fide-mc', 'sprachbausteine'] }   // nur A1: Wortschatz nach Themenfeldern (ersetzt dort die Grammatik)
    ]
  },
  {
    id: 'goethe',
    name: 'Goethe-Zertifikat',
    shortName: 'Goethe',
    status: 'available',   // Hören, Lesen, Schreiben y Sprechen; Wortschatz & Grammatik: eigener Teil für Goethe A2 (sonst por nivel: ver exam 'allgemein')
    market: ['latam', 'europe'],
    descriptionEs: 'El certificado más reconocido en Latinoamérica. Cuatro módulos: Lesen, Hören, Schreiben, Sprechen.',
    levels: ['A1', 'A2', 'B1', 'B2', 'C1'],
    modules: [
      { id: 'lesen',     name: 'Lesen',     types: ['lesen', 'mc', 'zuordnung', 'janein', 'richtig-falsch', 'fide-mc', 'sprachbausteine'] },
      { id: 'hoeren',    name: 'Hören',     types: ['mc', 'richtig-falsch'], needsAudio: true },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen',  types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // Goethe A2 (nach dem Wortschatz- und Strukturenteil eines A2-Übungsbuchs), Goethe B1 (nach dem Wortschatz- und Grammatiktraining eines B1-Prüfungstrainings) und Goethe B2 (nach dem Wortschatz- und Grammatikteil des B2-Übungsbuchs)
    ]
  },
  {
    id: 'telc',
    name: 'telc Deutsch A1',
    shortName: 'telc',
    status: 'available',   // A1: copia 1:1 de Goethe A1 con ids propios y orden invertido (Wortschatz & Grammatik: eigener Teil für telc A1, A2 und B1)
    // B2 (Übungstest 1): Lesen 1–2 y Sprechen 2 derivados de los artículos/discusiones B2 (Goethe/ÖSD) con títulos nuevos y orden cambiado; Lesen 3, Sprachbausteine 1–2 y Sprechen 3 copiados de telc B1 (marcados B1); Schreiben de Goethe/ÖSD B2; Sprechen 1 nuevo; Hören falta.
    market: ['europe'],
    descriptionEs: 'Muy usado en Alemania para trabajo e integración. Mismo nivel A1 que el Goethe-Zertifikat.',
    levels: ['A1', 'A2', 'B1', 'B2', 'C1'],
    modules: [
      { id: 'lesen',     name: 'Lesen',     types: ['lesen', 'mc', 'zuordnung', 'richtig-falsch', 'fide-mc'] },
      { id: 'sprachbausteine', name: 'Sprachbausteine', types: ['sprachbausteine'] },   // telc A2 und B1: Teil 1 (Brief, a/b/c) und Teil 2 (Brief mit Wortbank)
      { id: 'hoeren',    name: 'Hören',     types: ['mc', 'richtig-falsch'], needsAudio: true },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen',  types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // telc B1 (dieselben Aufgaben wie Goethe B1), telc A1 (ohne Sternwörter und A2-Grammatik) und telc A2 (Sternwörter, A2-Grammatik), nach Themen und Kapiteln des Übungsbuchs «Mit Erfolg zu Start Deutsch»
    ]
  },
  {
    id: 'dtz',
    name: 'DTZ (Deutsch-Test für Zuwanderer)',
    shortName: 'DTZ',
    status: 'available',
    market: ['europe'],
    descriptionEs: 'El examen del curso de integración en Alemania. Niveles A2–B1.',
    levels: ['A2', 'B1'],
    modules: [
      { id: 'hoeren',    name: 'Hören',    types: ['hoeren', 'mc'], needsAudio: true },
      { id: 'lesen',     name: 'Lesen',    types: ['mc', 'zuordnung', 'richtig-falsch', 'fide-mc', 'sprachbausteine'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen',  types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // A1: Aufgaben von telc A1, A2: Aufgaben von Goethe A2, B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'lid',
    name: 'Einbürgerungstest (Leben in Deutschland)',
    shortName: 'Einbürgerung',
    status: 'available',   // Wissenstest (kein Sprachtest), Fragen auf Deutsch; amtlicher BAMF-Katalog, Stand 07.05.2025; Lösungen nicht amtlich (selbst zusammengestellt)
    market: ['europe'],
    descriptionEs: 'Test de conocimientos cívicos para la nacionalización en Alemania (Einbürgerungstest = test «Leben in Deutschland»): 33 preguntas, 17 aciertos para aprobar. Catálogo oficial del BAMF (300 generales + 160 de los Länder), en alemán.',
    levels: ['B1'],
    modules: [
      { id: 'lesen', name: 'Fragen', types: ['fide-mc'] }
    ]
  },
  {
    id: 'dtb',
    name: 'Deutsch-Test für den Beruf (telc, BAMF)',
    shortName: 'DTB',
    status: 'available',   // Lesen Teil 1 verfügbar; weitere Teile folgen; Hören und «Hören und Schreiben» brauchen Audio
    market: ['europe'],
    // Abschlussprüfung des Spezialberufssprachkurses B1 (berufsbezogene Deutschsprachförderung, §45a AufenthG), von telc für BMAS/BAMF entwickelt.
    // Allgemein berufsbezogenes Deutsch (kein Fachwortschatz). 240 Punkte, je 25 % Lesen/Hören/Schreiben/Sprechen; bestanden ab 144 Punkten.
    descriptionEs: 'Examen final del curso de alemán profesional (Berufssprachkurs) en Alemania, elaborado por telc para el BAMF. Alemán general del mundo laboral: anuncios, correos de clientes, instrucciones, conversaciones entre colegas. Niveles B1 (Basiskurs) y B2 (Spezialkurs, u. a. für Pflegeberufe).',
    levels: ['B1', 'B2'],
    modules: [
      { id: 'lesen',           name: 'Lesen',               types: ['mc', 'zuordnung', 'richtig-falsch', 'fide-mc', 'sprachbausteine'] },
      { id: 'lesen-schreiben', name: 'Lesen & Schreiben',   types: ['fide-mc', 'schreiben'] },
      { id: 'hoeren',          name: 'Hören',               types: ['mc', 'richtig-falsch', 'zuordnung'], needsAudio: true },
      { id: 'hoeren-schreiben', name: 'Hören & Schreiben',  types: ['mc', 'schreiben'], needsAudio: true },
      { id: 'sprachbausteine', name: 'Sprachbausteine',     types: ['sprachbausteine'] },
      { id: 'schreiben',       name: 'Schreiben',           types: ['schreiben', 'sprachbausteine'] },
      { id: 'sprechen',        name: 'Sprechen',            types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'pflege',
    name: 'telc Deutsch B1·B2 Pflege',
    shortName: 'telc Pflege',
    status: 'available',   // bisher Sprachbausteine Teil 1 (30 Berichte) und Teil 2 (20 Berichte) sowie Schreiben: Aufnahmebericht (40 Anamnesebögen) und Biographiebericht (40 Fragebögen) und Lesen Teil 1 (20 Aufgaben mit E-Mails) und Teil 2 (20 Aufgaben zur Pflegeplanung) Teil 3 (20 Aufgaben mit Lesetexten, Engine fide-mc) und Teil 4 (20 Aufgaben mit Rundschreiben, Engine richtig-falsch; damit sind alle vier Lesen-Teile vorhanden) und Sprechen Teil 3 (30 Diskussionsaufgaben) und Sprechen Teil 2 (50 Aufgabenblätter mit je zwei Themen) und Sprechen Teil 1 (75 Übungen mit Bild, Engine sprechen-engine.js Modus pflegeSprechen); Sprechen Teil 2–3 und Hören folgen; Hören braucht Audio
    market: ['europe'],
    language: 'de',
    // Berufsbezogener telc-Test für Pflegekräfte (Deutschland): EIN Test, Zertifikat B1 oder B2 je nach Punkten. Aufbau laut telc-Übungstest 1 (2014) und KOMPAKT-Inhaltsverzeichnis (2020):
    // Hören (4 Teile, 25 Min.), Lesen (4 Teile) + Sprachbausteine (2 Teile) zusammen 60 Min., Schreiben (Aufnahme- oder Biographiebericht, 30 Min.), Sprechen (Paarprüfung, ca. 16 Min. + 20 Min. Vorbereitung, Teil 1–3).
    // Hören/Lesen/Sprachbausteine = 59 Aufgaben (B2 ab 43 Punkten). Alle Übungen sind selbst geschrieben und folgen nur dem Format; hier wird das Niveau B2 geübt.
    descriptionEs: 'Examen telc para personal de enfermería (Pflege) en Alemania: un solo examen con certificado B1 o B2 según el puntaje; acá se practica el nivel B2. Hören, Lesen, Sprachbausteine, Schreiben (informe de ingreso o biográfico) y Sprechen (en pareja), con ejercicios originales basados en informes de enfermería.',
    levels: ['B2'],
    modules: [
      { id: 'hoeren',          name: 'Hören',           types: ['mc', 'richtig-falsch', 'zuordnung'], needsAudio: true },
      { id: 'lesen',           name: 'Lesen',           types: ['zuordnung', 'mc', 'richtig-falsch', 'fide-mc'] },
      { id: 'sprachbausteine', name: 'Sprachbausteine', types: ['sprachbausteine'] },
      { id: 'schreiben',       name: 'Schreiben',       types: ['schreiben'] },
      { id: 'sprechen',        name: 'Sprechen',        types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // B2: Aufgaben von Goethe B2 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'testdafp',
    name: 'TestDaF (Papierversion)',
    shortName: 'TestDaF Papier',
    status: 'available',   // bisher Schreiben (Schriftlicher Ausdruck: 30 Aufgaben mit zwei Grafiken, Engine schreiben, teil 2) sowie Lesen Teil 1 (Lesetext 1: 30 Aufgaben, Texte A–H den Personen zuordnen, Engine zuordnung) und Teil 2 (Lesetext 2: 30 Zeitungstexte mit je 10 Multiple-Choice-Aufgaben, Engine fide-mc) und Teil 3 (Lesetext 3: 30 Wissenschaftstexte mit je 10 Aussagen Ja/Nein/Text sagt dazu nichts, Engine fide-mc; damit ist Lesen vollständig); Hören, Schriftlicher Ausdruck und Mündlicher Ausdruck folgen; Hören braucht Audio; dazu Prüfungsmodus (js/exam-mode.js) und Auswahlseite testdaf.html (digital oder Papier; digital noch ohne Übungen)
    market: ['europe'],
    language: 'de',
    // TestDaF = Test Deutsch als Fremdsprache für den Hochschulzugang (g.a.s.t., TestDaF-Institut, Bochum); Ergebnis je Prüfungsteil als TDN 3–5 (etwa B2–C1), keine Gesamtnote. PAPIERVERSION (es gibt auch eine digitale Version mit anderen Aufgabentypen, die separat folgt).
    // Aufbau laut Modelltest 01 und «Hinweise und Tipps zu Modelltest 01»: Leseverstehen 60 Min. (inkl. 10 Min. Übertragen; 3 Lesetexte, 30 Aufgaben), Hörverstehen 40 Min. (inkl. 10 Min. Übertragen; 3 Hörtexte, 25 Aufgaben),
    // Schriftlicher Ausdruck 60 Min. (1 Aufgabe: Grafiken beschreiben + argumentieren), Mündlicher Ausdruck ca. 30 Min. (7 Aufgaben, aufgenommen). Alle Übungen sind selbst geschrieben und folgen nur dem Format; Niveau in der App: B2.
    descriptionEs: 'TestDaF en su versión en papel (examen de alemán para acceder a la universidad; resultado por parte en los niveles TDN 3–5, aprox. B2–C1): Lesen, Hören, Schriftlicher Ausdruck y Mündlicher Ausdruck. Ejercicios originales que siguen solo el formato de los modelos oficiales. La versión digital tiene otro formato y se ofrece aparte.',
    levels: ['B2'],
    modules: [
      { id: 'hoeren',    name: 'Hören',    types: ['hoeren', 'richtig-falsch'], needsAudio: true },
      { id: 'lesen',     name: 'Lesen',    types: ['zuordnung', 'fide-mc', 'janein'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen', types: ['testdaf-sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // B2: Aufgaben von Goethe B2 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'testdafd',
    name: 'TestDaF (digital)',
    shortName: 'TestDaF digital',
    status: 'available',   // bisher Sprechen Aufgabe 1 bis 7 (je 30 Übungen, Engine testdaf-sprechen) und Schreiben Aufgabe 1 «Argumentativen Text schreiben» und 2 «Informationen aus Lesetext und Grafik zusammenfassen» (je 30 Übungen, Engine schreiben, teil 2 mit Wortzähler, Stichwort-Check und Bearbeitungszeit; damit ist Schreiben vollständig); Lesen Aufgabentyp 1 «Lückentext ergänzen» (30 Übungen, Engine sprachbausteine, layout select mit 4 Optionen und Bearbeitungszeit) und 2 «Textabschnitte ordnen» (30 Übungen, Engine abschnitte mit Bearbeitungszeit); Lesen Aufgabentyp 3 «Multiple-Choice» (30 Übungen, Engine fide-mc mit Bearbeitungszeit); Lesen Aufgabentyp 4 «Sprachhandlungen zuordnen» (30 Übungen, Engine zuordnung mit Bearbeitungszeit); Lesen Aufgabentyp 5 «Aussagen Kategorien zuordnen» (30 Übungen, Engine fide-mc mit Bearbeitungszeit); Lesen Aufgabentyp 6 «Aussagen einem Begriffspaar zuordnen» (30 Übungen, Engine fide-mc mit Bearbeitungszeit); Lesen Aufgabentyp 7 «Fehler in Zusammenfassung erkennen» (30 Übungen, Engine satzfehler mit Text, Grafik und Bearbeitungszeit); Hören folgt und braucht Audio und Video
    market: ['europe'],
    language: 'de',
    // Digitaler TestDaF (TestDaF-Institut, Bochum): am Computer, vier Prüfungsteile, ca. 3 Std. 10 Min. plus Pausen; 7 Lese-, 7 Hör-, 2 Schreib- und 7 Sprechaufgaben; feste Zeit je Aufgabe, kein Zurück; Ergebnis TDN 3–5 je Teil.
    // Format laut Demo-Version des TestDaF-Instituts (2020). Alle Übungen sind selbst geschrieben und folgen nur dem Format; Niveau in der App: B2.
    descriptionEs: 'TestDaF en su versión digital (en computadora): Lesen, Hören, Schreiben y Sprechen con otros tipos de tareas que la versión en papel. Por ahora disponible: Lesen, tipos 1 a 7, Schreiben, tareas 1 y 2, y Sprechen, tareas 1 a 7. Ejercicios originales que siguen solo el formato de la demo oficial.',
    levels: ['B2'],
    modules: [
      { id: 'hoeren',    name: 'Hören',    types: ['hoeren'], needsAudio: true },
      { id: 'lesen',     name: 'Lesen',    types: ['sprachbausteine', 'abschnitte', 'fide-mc', 'zuordnung', 'satzfehler'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen', types: ['testdaf-sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // B2: Aufgaben von Goethe B2 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'dtoe',
    name: 'DTÖ (Deutsch-Test für Österreich)',
    shortName: 'DTÖ',
    status: 'available',   // Lesen, Schreiben, Sprechen verfügbar; Hören braucht Audio (Hörtexte als Transkript im Modelltest, S. 46–48)
    market: ['austria'],
    // Von telc für den Österreichischen Integrationsfonds (ÖIF) überarbeitete Version des DTZ: gleiches Format
    // (Hören 4 Teile, Lesen 5 Teile, Schreiben A/B, Sprechen 1A/1B/2A/2B/3), Inhalte mit Österreich-Bezug.
    descriptionEs: 'El examen de alemán del ÖIF para Austria en nivel B1 (versión austriaca del DTZ, elaborada por telc). Mismo formato que el DTZ, con contenidos de la vida en Austria.',
    levels: ['B1'],
    modules: [
      { id: 'hoeren',    name: 'Hören',    types: ['hoeren', 'mc'], needsAudio: true },
      { id: 'lesen',     name: 'Lesen',    types: ['mc', 'zuordnung', 'richtig-falsch', 'fide-mc', 'sprachbausteine'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen',  types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'fide',
    name: 'fide (Suiza)',
    shortName: 'fide',
    status: 'available',   // Sprechen (Aufgabe 1 Bildbeschreibung + Aufgabe 2 Interaktion) A1 disponible; Lesen & Schreiben en preparación
    market: ['switzerland'],
    // ATENCIÓN: fide es trilingüe (DE/FR/IT según cantón). Este registro cubre
    // solo la variante en alemán. Ginebra/Lausana requerirían 'fide-fr'.
    language: 'de',
    descriptionEs: 'Examen de integración suizo. Escenarios de la vida cotidiana en Suiza, niveles A1–B1. Variante en alemán.',
    levels: ['A1', 'A2', 'B1'],
    modules: [
      { id: 'sprechen-verstehen', name: 'Sprechen & Verstehen', types: ['sprechen', 'fide-sprechen', 'fide-sprechen-a2', 'fide-sprechen-b1', 'mc'], needsAudio: true },
      { id: 'hoeren',            name: 'Hören',                types: ['hoeren'], needsAudio: true },
      { id: 'lesen-schreiben',    name: 'Lesen & Schreiben',    types: ['mc', 'fide-mc', 'schreiben'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // A1: Aufgaben von telc A1, A2: Aufgaben von Goethe A2, B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'kde',
    name: 'KDE (Kantonaler Deutschtest im Einbürgerungsverfahren, Kanton Zürich)',
    shortName: 'KDE',
    status: 'available',   // Lesen komplett (Aufgabe 1 Programm, 2 Anzeige, 3 Situationen ↔ Anzeigen, 4 Informationen Ja/Nein; A2) und Schreiben (Einladung, A2); Sprechen B1 komplett: Teil 1 (Sich vorstellen), Teil 2 (Alltag, Beschreiben und Erzählen), Teil 3 (Meinung sagen und reagieren); nur Hören (B1) folgt
    market: ['switzerland'],
    language: 'de',
    // Verlangt (Kanton Zürich, zh.ch): Hören und Sprechen Niveau B1, Lesen und Schreiben Niveau A2 (Bürgerrechtsverordnung: mündlich B1.1, Schreiben A2.1, Lesen A2.2).
    // Aufbau: mündlicher Test (sich vorstellen, über ein Alltagsthema sprechen) + schriftlicher Test mit Hören (4 Aufgaben, 15 Min.), Lesen (4 Aufgaben, 35 Min.),
    // Schreiben (1 Aufgabe, 25 Min.) laut Modelltest des Gemeindeamts. Lesen/Schreiben liegen daher auf A2, Hören/Sprechen auf B1 (wie beim DTZ A2/B1 sind
    // die Niveaus pro Modul verschieden). Alle Übungen sind selbst geschrieben und folgen nur dem Format des Modelltests.
    descriptionEs: 'Test de alemán del procedimiento de naturalización en el cantón de Zúrich: Hören y Sprechen en nivel B1, Lesen y Schreiben en nivel A2. Temas de la vida en la comuna suiza, variante en alemán, ortografía suiza.',
    levels: ['A2', 'B1'],
    modules: [
      { id: 'hoeren',    name: 'Hören',    types: ['richtig-falsch'], needsAudio: true },
      { id: 'lesen',     name: 'Lesen',    types: ['fide-mc', 'zuordnung', 'richtig-falsch'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen',  types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // A1: Aufgaben von telc A1, A2: Aufgaben von Goethe A2, B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'oif',
    name: 'Fit für Österreich (ÖIF)',
    shortName: 'ÖIF',
    status: 'available',   // Sprachbausteine, Lesen, Schreiben, Sprechen disponibles; Hören/Hören und antworten en preparación (necesitan audio propio)
    market: ['austria'],
    // Examen propio de telc gGmbH encargado por el Österreichischer Integrationsfonds (ÖIF)
    // para Austria — NO es lo mismo que "telc Deutsch A1" genérico. Formato propio con dos
    // módulos que Goethe/telc no tienen: Sprachbausteine (huecos de opción múltiple dentro
    // de una carta real) y Hören und antworten (frase oída → respuesta escrita a emparejar).
    descriptionEs: 'Examen específico para la integración en Austria (Rot-Weiß-Rot-Karte, Integrationsvereinbarung). Desarrollado por telc para el ÖIF — no es igual al telc Deutsch A1 genérico. Nivel A1 («Fit für Österreich») y nivel A2 (ÖIF-Test Neu: Lesen, Schreiben y Sprechen disponibles; Hören en preparación). En A1 y A2 también hay Werte- und Orientierungswissen (conocimientos sobre la vida en Austria).',
    levels: ['A1', 'A2'],
    modules: [
      { id: 'sprachbausteine', name: 'Sprachbausteine', types: ['sprachbausteine'] },
      { id: 'hoeren',          name: 'Hören',           types: ['mc', 'richtig-falsch'], needsAudio: true },
      { id: 'hoeren-antworten', name: 'Hören und antworten', types: ['zuordnung'], needsAudio: true },
      { id: 'lesen',           name: 'Lesen',           types: ['mc', 'zuordnung', 'richtig-falsch'] },
      { id: 'schreiben',       name: 'Schreiben',       types: ['schreiben'] },
      { id: 'sprechen',        name: 'Sprechen',        types: ['sprechen'] },
      { id: 'werte',          name: 'Werte- und Orientierungswissen', types: ['fide-mc'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // A1: Aufgaben von telc A1, A2: Aufgaben von Goethe A2, B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind),   // A1 und A2: 20 Testsätze je Niveau (selbst geschrieben), 18 Fragen, 2/3 Punkte, bestanden ab 25 von 45
    ]
  },
  {
    id: 'oesd',
    name: 'ÖSD Zertifikat (Österreich)',
    shortName: 'ÖSD',
    status: 'available',   // hoy: Schreiben; Lesen, Hören y Sprechen en preparación
    market: ['austria'],
    // Examen oficial del Österreichisches Sprachdiplom Deutsch (ÖSD), versión Österreich (ZA1/Ö).
    // Formato (A1): Lesen (3 Aufgaben), Hören (3), Schreiben (2: Formular + E-Mail), Sprechen (3). B2 (ZB2, NICHT identisch mit Goethe B2): Lesen 4 Aufgaben (20 Punkte), Hören 2 (20), Schreiben 2 (30), Sprechen 3 (30); hoy Lesen Aufgabe 1 a 4 (Lesen completo) y Schreiben Aufgabe 1 y 2 (Schreiben completo) y Sprechen Aufgabe 1, 2 (Fotos aus DTZ Sprechen Teil 2) y 3 (Sprechen completo); falta solo Hören.
    descriptionEs: 'Examen oficial del Österreichisches Sprachdiplom Deutsch (ÖSD), niveles A1, A2 y B1, versión Austria: Lesen, Hören, Schreiben y Sprechen. Disponible: A1 Lesen, Hören (Aufgabe 1: textos y fotos), Schreiben y Sprechen; A2 Lesen, Sprechen y Schreiben; B1 Lesen, Schreiben y Sprechen (Hören en preparación).',
    levels: ['A1', 'A2', 'B1', 'B2', 'C1'],
    modules: [
      { id: 'hoeren',    name: 'Hören',     types: ['hoeren'], needsAudio: true },
      { id: 'lesen',     name: 'Lesen',     types: ['zuordnung', 'janein', 'richtig-falsch', 'fide-mc', 'rand', 'luecke'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen',  name: 'Sprechen',  types: ['sprechen'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['fide-mc', 'sprachbausteine'] }   // A1: Aufgaben von telc A1, A2: Aufgaben von Goethe A2, B1: Aufgaben von Goethe B1 (nur dort sichtbar, wo Aufgaben vorhanden sind)
    ]
  },
  {
    id: 'telchs',
    name: 'telc Deutsch C1 Hochschule',
    shortName: 'telc C1 Hochschule',
    status: 'available',
    market: ['europe', 'latam'],
    descriptionEs: 'Examen telc Deutsch C1 Hochschule para el acceso universitario en Alemania: Leseverstehen, Sprachbausteine, Schreiben y Sprechen.',
    levels: ['C1'],
    modules: [
      { id: 'hoeren', name: 'Hören', types: ['hoeren'], needsAudio: true },
      { id: 'lesen', name: 'Lesen', types: ['sprachbausteine', 'fide-mc'] },
      { id: 'sprachbausteine', name: 'Sprachbausteine', types: ['sprachbausteine'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen', name: 'Sprechen', types: ['sprechen'] }
    ]
  },
  {
    id: 'dsh',
    name: 'DSH (Deutsche Sprachprüfung für den Hochschulzugang)',
    shortName: 'DSH',
    status: 'available',
    market: ['europe', 'latam'],
    descriptionEs: 'Examen DSH (Deutsche Sprachprüfung für den Hochschulzugang) para el ingreso universitario en Alemania: Leseverstehen (Aufgaben 1–8).',
    levels: ['C1'],
    modules: [
      { id: 'hoeren', name: 'Hören', types: ['hoeren'], needsAudio: true },
      { id: 'lesen', name: 'Lesen', types: ['richtig-falsch', 'fide-mc', 'sprachbausteine', 'luecke'] },
      { id: 'wortschatz-grammatik', name: 'Wortschatz & Grammatik', types: ['sprachbausteine'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] },
      { id: 'sprechen', name: 'Sprechen', types: ['sprechen'] }
    ]
  },
  {
    id: 'telcb',
    name: 'telc Deutsch C1 Beruf',
    shortName: 'telc C1 Beruf',
    status: 'available',
    market: ['europe', 'latam'],
    descriptionEs: 'Examen telc Deutsch C1 Beruf para el ámbito profesional y empresarial: Leseverstehen (Teil 1–3).',
    levels: ['C1'],
    modules: [
      { id: 'hoeren', name: 'Hören', types: ['hoeren'], needsAudio: true },
      { id: 'lesen', name: 'Lesen', types: ['sprachbausteine', 'fide-mc'] },
      { id: 'sprachbausteine', name: 'Sprachbausteine', types: ['sprachbausteine'] },
      { id: 'schreiben', name: 'Schreiben', types: ['schreiben'] }
    ]
  }
];
