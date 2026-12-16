/* ============================================================
   KONTO (cuenta.html) — Bereich für angemeldete Personen: Mein Konto · Rabatte · Abonnements · Meine Tests · Lernplan · Abmelden.
   Der Lernplan (Tag 1, 2, 3 … nach Kalender) ist das Herzstück: Plan-Logik in js/lernplan-core.js (abwechselnd ab der Schwäche, jeder 7. Tag Wiederholungstag).
   Gespeichert wird lokal (localStorage, je Nutzer-ID): Plan (nivelo_lernplan_v1), Namens-/Newsletter-Angaben (nivelo_konto_v1). Fortschritt kommt aus Progress.
   Noch ohne Server: Rabatte (Empfehlungsprogramm), Rechnungen/Geräte, Newsletter — als Oberfläche vorhanden, aber ausdrücklich als «noch nicht aktiv» gekennzeichnet.
   Texte: de/en/es (andere Sprachen zeigen Englisch).
   ============================================================ */
(function () {
  'use strict';
  const CFG = window.APP_CONFIG || {};
  const STR = {
    de: { finTitle: 'Grand Finale: vier Mocktests', finLead: 'Komplette Prüfungsdurchläufe am Stück mit Uhr, aus Übungen, die in deinem Plan nicht vorkommen. Du schaltest sie frei, indem du 1/3, 1/2, 3/4 und zuletzt alle Aufgaben des Plans erledigst.', mockN: 'Mocktest {n}', mockFin: 'Finale', lockedAt: '🔒 ab {p} %', openTxt: 'Freigeschaltet', mockDoneTxt: '✓ {p} %', mockDoneNo: '✓ erledigt', mockReq: 'Freigeschaltet ab {p} % deines Plans. Du bist bei {d} %.', mockUnl: 'Freigeschaltet – dein Plan ist zu {d} % erledigt.', mockParts: 'Das erwartet dich', mockTime: 'Richtzeit insgesamt: {m} Min.', mockNote: 'Richtzeiten, nicht die offiziellen Prüfungszeiten. Die Übungen kamen in deinem Plan nicht vor.', mockNoteOff: 'Dauer je Prüfungsteil wie vom Prüfungsanbieter angegeben, auf die Übungen verteilt (die Verteilung ist geschätzt). Die Übungen kamen in deinem Plan nicht vor.', mockStart: 'Mocktest starten', mockAgain: 'Noch einmal starten', mockLast: 'Letztes Ergebnis: {p} % am {d}', mockSelf: 'Letzter Durchlauf am {d} (Schreiben/Sprechen zur Selbstbewertung)', mockSoon: 'Hören: folgt (Audio)', manualBtn: 'Habe ich erledigt – selbst abhaken', manualPaper: 'Lieber auf Papier? Dann hier selbst abhaken.', manualDone: 'Selbst als erledigt markiert', manualUndo: 'Rückgängig', stSelf: 'Selbst bestätigt', accFixed: 'Dein Zugang: {x}. Dein Plan richtet sich nach dem, was du gekauft hast.', accPick: 'Für welches Produkt soll der Plan sein?', accAll: 'Voller Zugang (Premium)', accProducts: 'Dein Zugang: {x}', weekTitle: 'Deine Woche', weekDays: '{d} von 7 Tagen geübt', weekAttempts: '{n} Versuche', weekAvg: 'Ø {a} %', weekVs: '{s}{d} Punkte gegenüber der Vorwoche', weekBest: 'Stärkster Bereich: {m} (Ø {a} %)', weekWeak: 'Zum Üben: {m} (Ø {a} %)', weekNone: 'Diese Woche noch nichts geübt – heute ist ein guter Tag für den Anfang.', avgTitle: 'Durchschnitt je Bereich (30 Tage)', avgN: '{n} Versuche', histTitle: 'Verlauf', histToday: 'Heute', histYesterday: 'Gestern', histNone: 'Der Verlauf beginnt mit deinem nächsten Versuch. Ältere Ergebnisse stehen unten bei «Alle Übungen».', allBest: 'Alle Übungen mit letztem Ergebnis', histNote: 'Der Verlauf zeigt die letzten 300 Versuche auf diesem Gerät.', exportBtn: 'Meine Daten herunterladen (.json)', exportNote: 'Enthält nur die Daten dieses Geräts: Reihenfolge, Plan, Ergebnisse, Verlauf.', minN: '{n} Min.', examDate: 'Wann ist deine Prüfung? (freiwillig)', examDateHint: 'Mit Datum wird der Plan so lang, wie dir bis zur Prüfung bleibt (7 bis 84 Tage).', examIn: 'Noch {n} Tage bis zur Prüfung.', examFar: 'Die Prüfung ist mehr als 84 Tage entfernt – der Plan deckt die ersten 12 Wochen ab.', examNear: 'Die Prüfung ist in weniger als 7 Tagen – der Plan dauert mindestens 7 Tage.', examPast: 'Das Datum liegt in der Vergangenheit – bitte ein anderes wählen oder leer lassen.', sumMin: '{x} · Schwerpunkt {w} · ca. {p} Min. pro Tag · Start {d}', sumExam: ' · Prüfung am {e} (noch {n} Tage)', todayTitle: 'Heute dran', todayDay: 'Tag {n} von {t}', todayDone: 'Heute geschafft – morgen geht es weiter.', todayReview: 'Heute ist Wiederholungstag.', todayReviewN: '{n} Übung(en) zum Wiederholen fällig.', todayFinished: 'Dein Plan ist abgeschlossen. Erstelle einen neuen oder wiederhole den Einstufungstest.', todayStart: 'Zum Lernplan', todayMissed: 'Noch offen aus früheren Tagen: {n}', formatTitle: 'Format und Prüfung: {m}', icsBtn: 'In Kalender übernehmen (.ics)', icsDay: 'Deutsch lernen: Tag {n}', hintDiff: 'Deine Ergebnisse zeigen: {w} ist aktuell am schwächsten (Ø {x} %). Du hast {r} an erste Stelle gesetzt.', hintBtn: 'Reihenfolge ändern', soonTitle: 'Hören-Übungen folgen bald', soonStatus: 'In Vorbereitung', soonText: 'Diese Aufgabe wird automatisch durch eine Hör-Übung ersetzt, sobald sie online ist – dein Plan bleibt dabei gleich.', goalSoon: 'Für diesen Tag sind noch keine Übungen online ({m}). Nutze die Zeit zum Wiederholen oder höre kurze deutsche Audios.', soonWord: 'kommt bald', goal: 'Ziel des Tages', goalTxt: 'Schließe {n} Aufgabe(n) ab, in dieser Reihenfolge: {m}.', goalDone: 'Geschafft – alle Aufgaben von heute sind erledigt. Gut gemacht!', stNone: 'Nicht gestartet', stBegun: 'Begonnen – noch einmal üben', stPass: 'Bestanden (≥ 60 %)', howTo: 'So gehst du vor', vocabTitle: 'Dein Wortschatz-Heft', vocabTxt: 'Lege ein leeres Heft an. Schreibe jedes Wort hinein, das du nicht verstehst, mit der Übersetzung in deiner Sprache daneben – auch wenn es sich wiederholt. Auswendig lernen musst du es nicht; wichtig ist, dass du jedes unbekannte Wort aufschreibst.', reviewGoal: 'Heute wiederholst du in kleinen Portionen, was noch nicht sitzt – und machst danach Pause.', reviewRest: 'Wenn nichts fällig ist: Ruhe dich aus. Pausen gehören zum Lernen.',
      steps: { schreiben: ['Lies die Aufgabe und markiere alle Leitpunkte – jeder muss in deinem Text vorkommen.', 'Schreibe zuerst frei auf Papier, mit festen Redemitteln und ohne nachzuschauen.', 'Gib deinen Text in der Übung ein und vergleiche ihn mit den Hinweisen dort.', 'Schreibe neue Wörter und Wendungen in dein Wortschatz-Heft.'],
        sprechen: ['Lies die Situation und die Leitpunkte genau durch.', 'Sprich laut und ohne Pause – am besten mit der Aufnahme-Funktion deines Handys.', 'Höre dich an und vergleiche mit den Redemitteln und Beispielen in der Übung.', 'Schreibe neue Wörter und Wendungen in dein Wortschatz-Heft.'],
        lesen: ['Lies zuerst die Fragen, dann den Text – und suche gezielt die Stellen.', 'Beantworte alle Fragen, ohne ein Wörterbuch zu benutzen.', 'Lies nach der Korrektur die Erklärung zu jedem Fehler.', 'Schreibe neue Wörter in dein Wortschatz-Heft.'],
        hoeren: ['Lies vor dem Hören die Aufgaben und überlege, worauf du achten musst.', 'Höre zuerst ohne zu stoppen und löse die Aufgaben.', 'Höre bei Fehlern die Stelle noch einmal und lies die Erklärung.', 'Schreibe neue Wörter in dein Wortschatz-Heft.'],
        sprachbausteine: ['Lies den ganzen Text einmal, ohne Lücken zu füllen.', 'Entscheide bei jeder Lücke anhand des Satzes: Welche Wortart und welche Form passt?', 'Lies nach der Korrektur die Erklärung zu jeder Lücke.', 'Schreibe neue Wörter in dein Wortschatz-Heft.'],
        'wortschatz-grammatik': ['Lies die Aufgabe und die Beispiele genau.', 'Löse die Aufgabe ohne Hilfe – raten ist erlaubt.', 'Lies bei Fehlern die Erklärung und schreibe die Regel mit eigenen Worten auf.', 'Schreibe neue Wörter in dein Wortschatz-Heft.'] }, rankMine: 'Meine Reihenfolge (schwächster Bereich zuerst)', rankEdit: 'Ändern', rankSaved: 'Reihenfolge gespeichert. Ein bestehender Plan ändert sich nicht – erstelle bei Bedarf einen neuen.', rankWelcome: 'Willkommen! Eine Frage vorab', crumbHome: 'Startseite', konto: 'Mein Konto', rabatte: 'Rabatte', abos: 'Abonnements', tests: 'Meine Tests', plan: 'Lernplan', planOf: 'Lernplan {x}', logout: 'Abmelden',
      toEx: 'Zu den Übungen', tilePlan: 'Lernplan', tilePlanNo: 'Plan erstellen · kostenlos', tilePlanDay: 'Tag {n} von {t} · heute {d}/{a} erledigt', tileRev: 'Wiederholen', tileRevN: '{n} fällig', tileRevNone: 'nichts fällig', tileTest: 'Einstufungstest', tileTestNone: 'noch nicht gemacht', tileTestLvl: 'Zuletzt: {l}', tileAll: 'Alle Übungen', tileAllSub: 'Prüfung und Niveau wählen',
      tarif: 'Dein Tarif', upgrade: 'Zu Premium', newsletter: 'Ich möchte einen Newsletter mit neuen Übungen und Angeboten erhalten.', newsletterOff: 'Noch nicht verfügbar: Der Newsletter wird mit der Anbindung eines Versanddienstes aktiviert.', personal: 'Persönliche Daten', name: 'Name', email: 'E-Mail-Adresse', save: 'Speichern', saved: 'Gespeichert (nur auf diesem Gerät).',
      refTitle: 'Vorteile und Rabatte', refCode: 'Rabattcode', refCopy: 'Kopieren', refLead: 'Lade 3 Freunde ein und erhalte einen Monat gratis.', refSteps: ['1. Freund', '2. Freund', '3. Freund'], refNone: 'Du hast noch keine eingeladenen Freunde.', refActivate: 'Zugang aktivieren', refOff: 'Noch nicht aktiv: Das Empfehlungsprogramm startet, sobald die Abrechnung angebunden ist. Dann findest du hier deinen persönlichen Code.',
      aboTitle: 'Abonnements', aboActive: 'Aktiv', aboFree: 'Kostenlos', aboPremium: 'Premium', aboFreeD: 'Dein Konto ist kostenlos: täglich {n} Übungen.', aboPremiumD: 'Alle Übungen ohne Tageslimit.', aboNote: 'Start- und Enddatum, Rechnungen und Geräte erscheinen hier, sobald die Abrechnung angebunden ist.',
      testsTitle: 'Meine Tests', testsLead: 'Hier findest du deine Ergebnisse.', testEin: 'Einstufungstest', testEinNone: 'Noch kein Einstufungstest gemacht.', testEinGo: 'Test machen', testEinRes: '{l} ({b}) · {d}', testsEmpty: 'Noch keine korrigierten Übungen. Löse eine Übung, dann erscheint sie hier.', testsGo: 'Zu den Übungen', best: 'bestes Ergebnis', tries: '{n}×',
      planTitle: 'Lernplan', planLead: 'Ein Plan nach Kalender: Tag 1, 2, 3 … Du beginnst mit deiner Schwäche, aber abwechselnd – nie dreimal dasselbe Modul hintereinander. Jeder 7. Tag ist ein Wiederholungstag.',
      s1: 'Schritt 1 von 2: Prüfung und Niveau', exam: 'Prüfung', level: 'Niveau', next: 'Weiter', loading: 'Übungen werden geladen …', s2: 'Schritt 2 von 2: Zeit und Prüfungsdatum', weak: 'Was fällt dir am schwersten?', weakD: 'Damit beginnt dein Plan; die anderen Module kommen abwechselnd dazu.', perDay: 'Zeit pro Tag', perDayN: { 1: 'ca. 15 Min.', 2: 'ca. 30 Min.', 3: 'ca. 45 Min.', 4: 'ca. 60 Min.' }, weeks: 'Dauer', weeksN: '{n} Wochen', create: 'Plan erstellen', back: 'Zurück', noData: 'Für diese Auswahl gibt es noch keine Übungen.', prefillEin: 'Vorausgewählt nach deinem Einstufungstest.',
      sum: '{x} · Schwerpunkt {w} · {p} Aufgaben pro Tag · Start {d}', newPlan: 'Neuen Plan erstellen', confirmNew: 'Den bisherigen Plan ersetzen? Dein Fortschritt in den Übungen bleibt erhalten.',
      day: 'Tag {n}', dayDate: '{d}', done: 'Fertig', needTime: 'Heute brauchst du ca. {m} Minuten.', todayIs: 'Heute ist Tag {n}.', missed: 'Du hast {n} Tag(e) verpasst – kein Problem. Mach einfach beim ersten offenen Tag weiter.', gotoOpen: 'Zum ersten offenen Tag', finished: 'Plan abgeschlossen – gut gemacht! Erstelle einen neuen Plan oder wiederhole den Einstufungstest.',
      intro1: 'Willkommen bei deinem Plan! Heute startest du mit deiner Schwäche. Arbeite die Aufgaben der Reihe nach ab – auch wenn eine schwer ist, du bekommst nach der Korrektur Erklärungen.', intro: 'Heute wechseln sich die Module ab. Wenn du einen Tag nicht schaffst – kein Problem. Mach einfach am nächsten Tag weiter.',
      reviewDay: 'Wiederholungstag', reviewLead: 'Heute wiederholst du, was noch nicht sitzt. So bleibt das Gelernte hängen.', reviewNone: 'Heute gibt es nichts zu wiederholen – gut gemacht!', reviewMark: 'Als erledigt markieren', reviewDone: 'Wiederholungstag erledigt.', reviewAll: 'Alle fälligen Übungen', go: 'Los', open: 'Öffnen', legend: { done: 'erledigt', today: 'heute', missed: 'offen', review: 'Wiederholung', open: 'kommt noch' } },
    en: { finTitle: 'Grand finale: four mock tests', finLead: 'Complete exam runs in one sitting with a clock, made of exercises that do not appear in your plan. You unlock them by finishing 1/3, 1/2, 3/4 and finally all tasks of the plan.', mockN: 'Mock test {n}', mockFin: 'Finale', lockedAt: '🔒 from {p} %', openTxt: 'Unlocked', mockDoneTxt: '✓ {p} %', mockDoneNo: '✓ done', mockReq: 'Unlocked from {p} % of your plan. You are at {d} %.', mockUnl: 'Unlocked – your plan is {d} % done.', mockParts: 'What to expect', mockTime: 'Guide time in total: {m} min', mockNote: 'Guide times, not the official exam times. These exercises did not appear in your plan.', mockNoteOff: 'Length of each exam part as stated by the exam provider, split across the exercises (the split is estimated). These exercises did not appear in your plan.', mockStart: 'Start mock test', mockAgain: 'Start again', mockLast: 'Last result: {p} % on {d}', mockSelf: 'Last run on {d} (writing/speaking self-assessed)', mockSoon: 'Listening: coming (audio)', manualBtn: 'I did it – tick it off myself', manualPaper: 'Prefer paper? Then tick it off here yourself.', manualDone: 'Marked as done by you', manualUndo: 'Undo', stSelf: 'Confirmed by you', accFixed: 'Your access: {x}. Your plan follows what you bought.', accPick: 'Which product is the plan for?', accAll: 'Full access (Premium)', accProducts: 'Your access: {x}', weekTitle: 'Your week', weekDays: '{d} of 7 days practised', weekAttempts: '{n} attempts', weekAvg: 'avg. {a} %', weekVs: '{s}{d} points compared with last week', weekBest: 'Strongest area: {m} (avg. {a} %)', weekWeak: 'To practise: {m} (avg. {a} %)', weekNone: 'Nothing practised this week yet – today is a good day to start.', avgTitle: 'Average per area (30 days)', avgN: '{n} attempts', histTitle: 'History', histToday: 'Today', histYesterday: 'Yesterday', histNone: 'The history starts with your next attempt. Older results are listed below under “All exercises”.', allBest: 'All exercises with latest result', histNote: 'The history shows the last 300 attempts on this device.', exportBtn: 'Download my data (.json)', exportNote: 'Contains only the data on this device: order, plan, results, history.', minN: '{n} min', examDate: 'When is your exam? (optional)', examDateHint: 'With a date the plan is as long as the time you have left (7 to 84 days).', examIn: '{n} days until the exam.', examFar: 'The exam is more than 84 days away – the plan covers the first 12 weeks.', examNear: 'The exam is in less than 7 days – the plan lasts at least 7 days.', examPast: 'The date is in the past – please choose another or leave it empty.', sumMin: '{x} · focus {w} · about {p} min per day · start {d}', sumExam: ' · exam on {e} ({n} days left)', todayTitle: 'Up today', todayDay: 'Day {n} of {t}', todayDone: 'Done for today – see you tomorrow.', todayReview: 'Today is a review day.', todayReviewN: '{n} exercise(s) due for review.', todayFinished: 'Your plan is finished. Create a new one or repeat the level test.', todayStart: 'Go to the study plan', todayMissed: 'Still open from earlier days: {n}', formatTitle: 'Format and exam: {m}', icsBtn: 'Add to calendar (.ics)', icsDay: 'Learn German: day {n}', hintDiff: 'Your results show: {w} is currently your weakest area (avg. {x} %). You put {r} first.', hintBtn: 'Change order', soonTitle: 'Listening exercises coming soon', soonStatus: 'In preparation', soonText: 'This task is replaced automatically by a listening exercise as soon as it is online – your plan stays the same.', goalSoon: 'There are no exercises online for this day yet ({m}). Use the time to review or listen to short German audio clips.', soonWord: 'coming soon', goal: 'Goal of the day', goalTxt: 'Finish {n} task(s), in this order: {m}.', goalDone: 'Done – all of today’s tasks are finished. Well done!', stNone: 'Not started', stBegun: 'Begun – practise again', stPass: 'Passed (≥ 60 %)', howTo: 'How to go about it', vocabTitle: 'Your vocabulary notebook', vocabTxt: 'Start an empty notebook. Write down every word you do not understand, with the translation in your language next to it – even if it repeats. You do not have to learn it by heart; what matters is that you write down every unknown word.', reviewGoal: 'Today you review, in small portions, what has not stuck yet – and then take a break.', reviewRest: 'If nothing is due: rest. Breaks are part of learning.',
      steps: { schreiben: ['Read the task and mark all the bullet points – each one must appear in your text.', 'First write freely on paper, using fixed phrases and without looking anything up.', 'Enter your text in the exercise and compare it with the hints there.', 'Write new words and phrases in your vocabulary notebook.'],
        sprechen: ['Read the situation and the bullet points carefully.', 'Speak out loud without pausing – ideally recording yourself with your phone.', 'Listen back and compare with the phrases and examples in the exercise.', 'Write new words and phrases in your vocabulary notebook.'],
        lesen: ['Read the questions first, then the text – and look for the right passages.', 'Answer all the questions without a dictionary.', 'After checking, read the explanation for every mistake.', 'Write new words in your vocabulary notebook.'],
        hoeren: ['Before listening, read the tasks and think about what to look out for.', 'Listen first without stopping and solve the tasks.', 'For mistakes, listen to the passage again and read the explanation.', 'Write new words in your vocabulary notebook.'],
        sprachbausteine: ['Read the whole text once without filling any gap.', 'For each gap decide from the sentence: which word type and which form fits?', 'After checking, read the explanation for every gap.', 'Write new words in your vocabulary notebook.'],
        'wortschatz-grammatik': ['Read the task and the examples carefully.', 'Solve the task without help – guessing is allowed.', 'For mistakes, read the explanation and write the rule in your own words.', 'Write new words in your vocabulary notebook.'] }, rankMine: 'My order (weakest area first)', rankEdit: 'Change', rankSaved: 'Order saved. An existing plan does not change – create a new one if you like.', rankWelcome: 'Welcome! One question first', crumbHome: 'Home', konto: 'My account', rabatte: 'Discounts', abos: 'Subscriptions', tests: 'My tests', plan: 'Study plan', planOf: 'Study plan {x}', logout: 'Log out',
      toEx: 'Go to exercises', tilePlan: 'Study plan', tilePlanNo: 'Create a plan · free', tilePlanDay: 'Day {n} of {t} · today {d}/{a} done', tileRev: 'Review', tileRevN: '{n} due', tileRevNone: 'nothing due', tileTest: 'Level test', tileTestNone: 'not taken yet', tileTestLvl: 'Latest: {l}', tileAll: 'All exercises', tileAllSub: 'Choose exam and level',
      tarif: 'Your plan', upgrade: 'Go Premium', newsletter: 'I would like to receive a newsletter with new exercises and offers.', newsletterOff: 'Not available yet: the newsletter will be switched on once a mailing service is connected.', personal: 'Personal details', name: 'Name', email: 'Email address', save: 'Save', saved: 'Saved (on this device only).',
      refTitle: 'Benefits and discounts', refCode: 'Discount code', refCopy: 'Copy', refLead: 'Invite 3 friends and get one month free.', refSteps: ['Friend 1', 'Friend 2', 'Friend 3'], refNone: 'You have not invited any friends yet.', refActivate: 'Activate access', refOff: 'Not active yet: the referral programme starts once billing is connected. Your personal code will appear here then.',
      aboTitle: 'Subscriptions', aboActive: 'Active', aboFree: 'Free', aboPremium: 'Premium', aboFreeD: 'Your account is free: {n} exercises per day.', aboPremiumD: 'All exercises without a daily limit.', aboNote: 'Start and end dates, invoices and devices will appear here once billing is connected.',
      testsTitle: 'My tests', testsLead: 'Here are your results.', testEin: 'Level test', testEinNone: 'You have not taken the level test yet.', testEinGo: 'Take the test', testEinRes: '{l} ({b}) · {d}', testsEmpty: 'No checked exercises yet. Solve an exercise and it will show up here.', testsGo: 'Go to exercises', best: 'best result', tries: '{n}×',
      planTitle: 'Study plan', planLead: 'A plan by calendar: day 1, 2, 3 … You start with your weak spot, but alternating – never the same module three times in a row. Every 7th day is a review day.',
      s1: 'Step 1 of 2: exam and level', exam: 'Exam', level: 'Level', next: 'Next', loading: 'Loading exercises …', s2: 'Step 2 of 2: time and exam date', weak: 'What is hardest for you?', weakD: 'Your plan starts with it; the other modules join in alternating.', perDay: 'Time per day', perDayN: { 1: 'about 15 min', 2: 'about 30 min', 3: 'about 45 min', 4: 'about 60 min' }, weeks: 'Length', weeksN: '{n} weeks', create: 'Create plan', back: 'Back', noData: 'There are no exercises for this choice yet.', prefillEin: 'Preselected from your level test.',
      sum: '{x} · focus {w} · {p} tasks per day · start {d}', newPlan: 'Create a new plan', confirmNew: 'Replace your current plan? Your progress in the exercises is kept.',
      day: 'Day {n}', dayDate: '{d}', done: 'Done', needTime: 'Today you need about {m} minutes.', todayIs: 'Today is day {n}.', missed: 'You missed {n} day(s) – no problem. Just continue with the first open day.', gotoOpen: 'Go to the first open day', finished: 'Plan finished – well done! Create a new plan or repeat the level test.',
      intro1: 'Welcome to your plan! Today you start with your weak spot. Work through the tasks in order – even if one is hard, you get explanations after checking.', intro: 'Today the modules alternate. If you miss a day – no problem. Just continue the next day.',
      reviewDay: 'Review day', reviewLead: 'Today you review what has not stuck yet. That is how learning lasts.', reviewNone: 'Nothing to review today – well done!', reviewMark: 'Mark as done', reviewDone: 'Review day done.', reviewAll: 'All due exercises', go: 'Go', open: 'Open', legend: { done: 'done', today: 'today', missed: 'open', review: 'review', open: 'upcoming' } },
    es: { finTitle: 'Gran final: cuatro mocktests', finLead: 'Exámenes completos de una vez con reloj, con ejercicios que no aparecen en tu plan. Los desbloqueás al terminar 1/3, 1/2, 3/4 y por último todas las tareas del plan.', mockN: 'Mocktest {n}', mockFin: 'Final', lockedAt: '🔒 desde {p} %', openTxt: 'Desbloqueado', mockDoneTxt: '✓ {p} %', mockDoneNo: '✓ hecho', mockReq: 'Se desbloquea al {p} % de tu plan. Vas en {d} %.', mockUnl: 'Desbloqueado: tu plan va al {d} %.', mockParts: 'Qué te espera', mockTime: 'Tiempo orientativo total: {m} min', mockNote: 'Tiempos orientativos, no los oficiales del examen. Estos ejercicios no aparecieron en tu plan.', mockNoteOff: 'Duración de cada parte del examen según el organizador, repartida entre los ejercicios (el reparto es estimado). Estos ejercicios no aparecieron en tu plan.', mockStart: 'Empezar el mocktest', mockAgain: 'Empezar de nuevo', mockLast: 'Último resultado: {p} % el {d}', mockSelf: 'Última vez el {d} (escribir/hablar con autoevaluación)', mockSoon: 'Comprensión auditiva: próximamente (audio)', manualBtn: 'Ya lo hice – marcar yo mismo', manualPaper: '¿Preferís papel? Entonces marcalo acá vos mismo.', manualDone: 'Marcado como hecho por vos', manualUndo: 'Deshacer', stSelf: 'Confirmado por vos', accFixed: 'Tu acceso: {x}. Tu plan sigue lo que compraste.', accPick: '¿Para qué producto es el plan?', accAll: 'Acceso completo (Premium)', accProducts: 'Tu acceso: {x}', weekTitle: 'Tu semana', weekDays: '{d} de 7 días practicados', weekAttempts: '{n} intentos', weekAvg: 'prom. {a} %', weekVs: '{s}{d} puntos respecto de la semana pasada', weekBest: 'Área más fuerte: {m} (prom. {a} %)', weekWeak: 'Para practicar: {m} (prom. {a} %)', weekNone: 'Esta semana todavía no practicaste: hoy es un buen día para empezar.', avgTitle: 'Promedio por área (30 días)', avgN: '{n} intentos', histTitle: 'Historial', histToday: 'Hoy', histYesterday: 'Ayer', histNone: 'El historial empieza con tu próximo intento. Los resultados anteriores están abajo en «Todos los ejercicios».', allBest: 'Todos los ejercicios con el último resultado', histNote: 'El historial muestra los últimos 300 intentos en este dispositivo.', exportBtn: 'Descargar mis datos (.json)', exportNote: 'Incluye solo los datos de este dispositivo: orden, plan, resultados, historial.', minN: '{n} min', examDate: '¿Cuándo es tu examen? (opcional)', examDateHint: 'Con fecha, el plan dura lo que te queda hasta el examen (7 a 84 días).', examIn: 'Faltan {n} días para el examen.', examFar: 'El examen está a más de 84 días: el plan cubre las primeras 12 semanas.', examNear: 'El examen es en menos de 7 días: el plan dura al menos 7 días.', examPast: 'La fecha ya pasó: elegí otra o dejalo vacío.', sumMin: '{x} · foco {w} · unos {p} min por día · inicio {d}', sumExam: ' · examen el {e} (faltan {n} días)', todayTitle: 'Hoy toca', todayDay: 'Día {n} de {t}', todayDone: 'Listo por hoy: mañana seguimos.', todayReview: 'Hoy es día de repaso.', todayReviewN: '{n} ejercicio(s) para repasar.', todayFinished: 'Tu plan terminó. Creá uno nuevo o repetí el test de nivel.', todayStart: 'Ir al plan de estudio', todayMissed: 'Todavía abiertos de días anteriores: {n}', formatTitle: 'Formato y examen: {m}', icsBtn: 'Agregar al calendario (.ics)', icsDay: 'Estudiar alemán: día {n}', hintDiff: 'Tus resultados muestran: {w} es hoy tu área más débil (prom. {x} %). Vos pusiste {r} primero.', hintBtn: 'Cambiar el orden', soonTitle: 'Ejercicios de comprensión auditiva, muy pronto', soonStatus: 'En preparación', soonText: 'Esta tarea se reemplaza automáticamente por un ejercicio de audio apenas esté en línea; tu plan no cambia.', goalSoon: 'Para este día todavía no hay ejercicios en línea ({m}). Aprovechá el tiempo para repasar o escuchar audios cortos en alemán.', soonWord: 'muy pronto', goal: 'Objetivo del día', goalTxt: 'Terminá {n} tarea(s), en este orden: {m}.', goalDone: '¡Listo! Terminaste todas las tareas de hoy. ¡Muy bien!', stNone: 'Sin empezar', stBegun: 'Empezado – practicá de nuevo', stPass: 'Aprobado (≥ 60 %)', howTo: 'Cómo hacerlo', vocabTitle: 'Tu cuaderno de vocabulario', vocabTxt: 'Armá un cuaderno vacío. Anotá cada palabra que no entendés, con la traducción a tu idioma al lado, aunque se repita. No hace falta memorizarlas; lo importante es anotar cada palabra desconocida.', reviewGoal: 'Hoy repasás en porciones chicas lo que todavía no se fijó, y después descansás.', reviewRest: 'Si no hay nada pendiente: descansá. Las pausas son parte del aprendizaje.',
      steps: { schreiben: ['Leé la consigna y marcá todos los puntos: cada uno tiene que aparecer en tu texto.', 'Escribí primero libremente en papel, con frases hechas y sin mirar nada.', 'Cargá tu texto en el ejercicio y compará con las pistas que hay ahí.', 'Anotá palabras y expresiones nuevas en tu cuaderno de vocabulario.'],
        sprechen: ['Leé con atención la situación y los puntos.', 'Hablá en voz alta y sin pausas; lo ideal es grabarte con el celular.', 'Escuchate y compará con las frases y los ejemplos del ejercicio.', 'Anotá palabras y expresiones nuevas en tu cuaderno de vocabulario.'],
        lesen: ['Leé primero las preguntas y después el texto, buscando los pasajes justos.', 'Respondé todas las preguntas sin diccionario.', 'Después de corregir, leé la explicación de cada error.', 'Anotá palabras nuevas en tu cuaderno de vocabulario.'],
        hoeren: ['Antes de escuchar, leé las tareas y pensá en qué tenés que fijarte.', 'Escuchá primero sin parar y resolvé las tareas.', 'Si te equivocás, escuchá de nuevo el pasaje y leé la explicación.', 'Anotá palabras nuevas en tu cuaderno de vocabulario.'],
        sprachbausteine: ['Leé todo el texto una vez sin completar ningún hueco.', 'En cada hueco decidí según la oración: ¿qué clase de palabra y qué forma encaja?', 'Después de corregir, leé la explicación de cada hueco.', 'Anotá palabras nuevas en tu cuaderno de vocabulario.'],
        'wortschatz-grammatik': ['Leé la consigna y los ejemplos con atención.', 'Resolvé sin ayuda; adivinar está permitido.', 'Si te equivocás, leé la explicación y escribí la regla con tus palabras.', 'Anotá palabras nuevas en tu cuaderno de vocabulario.'] }, rankMine: 'Mi orden (primero el área más débil)', rankEdit: 'Cambiar', rankSaved: 'Orden guardado. Un plan existente no cambia: creá uno nuevo si querés.', rankWelcome: '¡Bienvenido! Una pregunta antes', crumbHome: 'Inicio', konto: 'Mi cuenta', rabatte: 'Descuentos', abos: 'Suscripciones', tests: 'Mis tests', plan: 'Plan de estudio', planOf: 'Plan de estudio {x}', logout: 'Cerrar sesión',
      toEx: 'Ir a los ejercicios', tilePlan: 'Plan de estudio', tilePlanNo: 'Crear un plan · gratis', tilePlanDay: 'Día {n} de {t} · hoy {d}/{a} hechos', tileRev: 'Repasar', tileRevN: '{n} pendientes', tileRevNone: 'nada pendiente', tileTest: 'Test de nivel', tileTestNone: 'todavía no lo hiciste', tileTestLvl: 'Último: {l}', tileAll: 'Todos los ejercicios', tileAllSub: 'Elegí examen y nivel',
      tarif: 'Tu plan', upgrade: 'Pasar a Premium', newsletter: 'Quiero recibir un boletín con ejercicios nuevos y ofertas.', newsletterOff: 'Todavía no disponible: el boletín se activa cuando se conecte un servicio de envío.', personal: 'Datos personales', name: 'Nombre', email: 'Correo electrónico', save: 'Guardar', saved: 'Guardado (solo en este dispositivo).',
      refTitle: 'Ventajas y descuentos', refCode: 'Código de descuento', refCopy: 'Copiar', refLead: 'Invitá a 3 amigos y recibí un mes gratis.', refSteps: ['Amigo 1', 'Amigo 2', 'Amigo 3'], refNone: 'Todavía no invitaste a ningún amigo.', refActivate: 'Activar acceso', refOff: 'Todavía no activo: el programa de referidos empieza cuando se conecte el cobro. Entonces vas a ver acá tu código personal.',
      aboTitle: 'Suscripciones', aboActive: 'Activo', aboFree: 'Gratis', aboPremium: 'Premium', aboFreeD: 'Tu cuenta es gratuita: {n} ejercicios por día.', aboPremiumD: 'Todos los ejercicios sin límite diario.', aboNote: 'Las fechas de inicio y fin, las facturas y los dispositivos aparecerán acá cuando se conecte el cobro.',
      testsTitle: 'Mis tests', testsLead: 'Acá están tus resultados.', testEin: 'Test de nivel', testEinNone: 'Todavía no hiciste el test de nivel.', testEinGo: 'Hacer el test', testEinRes: '{l} ({b}) · {d}', testsEmpty: 'Todavía no hay ejercicios corregidos. Resolvé uno y aparece acá.', testsGo: 'Ir a los ejercicios', best: 'mejor resultado', tries: '{n}×',
      planTitle: 'Plan de estudio', planLead: 'Un plan por calendario: día 1, 2, 3 … Empezás por tu punto débil, pero alternando: nunca el mismo módulo tres veces seguidas. Cada 7.º día es de repaso.',
      s1: 'Paso 1 de 2: examen y nivel', exam: 'Examen', level: 'Nivel', next: 'Siguiente', loading: 'Cargando ejercicios …', s2: 'Paso 2 de 2: tiempo y fecha del examen', weak: '¿Qué te cuesta más?', weakD: 'Tu plan empieza por eso; los demás módulos se suman alternando.', perDay: 'Tiempo por día', perDayN: { 1: 'unos 15 min', 2: 'unos 30 min', 3: 'unos 45 min', 4: 'unos 60 min' }, weeks: 'Duración', weeksN: '{n} semanas', create: 'Crear plan', back: 'Volver', noData: 'Todavía no hay ejercicios para esta elección.', prefillEin: 'Preseleccionado según tu test de nivel.',
      sum: '{x} · foco {w} · {p} tareas por día · inicio {d}', newPlan: 'Crear un plan nuevo', confirmNew: '¿Reemplazar tu plan actual? Tu progreso en los ejercicios se conserva.',
      day: 'Día {n}', dayDate: '{d}', done: 'Hecho', needTime: 'Hoy necesitás unos {m} minutos.', todayIs: 'Hoy es el día {n}.', missed: 'Te salteaste {n} día(s): no pasa nada. Seguí por el primer día abierto.', gotoOpen: 'Ir al primer día abierto', finished: '¡Plan terminado, muy bien! Creá un plan nuevo o repetí el test de nivel.',
      intro1: '¡Bienvenido a tu plan! Hoy empezás por tu punto débil. Hacé las tareas en orden: aunque una sea difícil, después de corregir recibís explicaciones.', intro: 'Hoy se alternan los módulos. Si un día no llegás, no pasa nada: seguí al día siguiente.',
      reviewDay: 'Día de repaso', reviewLead: 'Hoy repasás lo que todavía no se fijó. Así lo aprendido se queda.', reviewNone: 'Hoy no hay nada para repasar: ¡muy bien!', reviewMark: 'Marcar como hecho', reviewDone: 'Día de repaso hecho.', reviewAll: 'Todos los ejercicios pendientes', go: 'Ir', open: 'Abrir', legend: { done: 'hecho', today: 'hoy', missed: 'abierto', review: 'repaso', open: 'próximo' } }
  };
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const S = () => STR[lang()] || STR.en;
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o && o[k] != null ? o[k] : ''));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const LC = () => window.LEVELS_CONFIG || { label: {}, modules: {}, menu: {}, levels: ['A1', 'A2', 'B1', 'B2'] };
  const PLAN_KEY = 'nivelo_lernplan_v1', KONTO_KEY = 'nivelo_konto_v1', TABS = ['konto', 'plan', 'tests', 'abos'];
  let state = null, tab = 'konto', selDay = null, selMock = null, wiz = { step: 1 }, flash = '', rankDraft = [], rankEditing = false;
  // ---------- Speicher ----------
  const uid = () => (state && state.user && (state.user.id || state.user.email)) || 'anon';
  function readJson(k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } }
  const getPlan = () => (readJson(PLAN_KEY, {}))[uid()] || null;
  function setPlan(p) { const all = readJson(PLAN_KEY, {}); if (p) all[uid()] = p; else delete all[uid()]; try { localStorage.setItem(PLAN_KEY, JSON.stringify(all)); } catch (e) {} }
  const getKonto = () => (readJson(KONTO_KEY, {}))[uid()] || {};
  function setKonto(o) { const all = readJson(KONTO_KEY, {}); all[uid()] = Object.assign(getKonto(), o); try { localStorage.setItem(KONTO_KEY, JSON.stringify(all)); } catch (e) {} }
  const isDone = id => !!(window.Progress && Progress.isCompleted(id));
  const dateTxt = iso => { try { return new Date(iso).toLocaleDateString(lang() === 'es' ? 'es-AR' : lang() === 'de' ? 'de-DE' : 'en-GB'); } catch (e) { return iso; } };
  const dayTxt = iso => { const [y, m, d] = iso.split('-'); return lang() === 'de' ? `${d}.${m}.${y}` : lang() === 'es' ? `${d}/${m}/${y}` : `${d}/${m}/${y}`; };
  // Farbe je Bereich: im Kalender sieht man auf einen Blick, was an welchem Tag drankommt (Schreiben rot, Hören gelb, Lesen blau, Sprechen grün, Sprachbausteine violett, Grammatik türkis)
  const MODCOL = { schreiben: '#e53935', hoeren: '#f9a825', lesen: '#1e88e5', sprechen: '#43a047', sprachbausteine: '#8e24aa', 'wortschatz-grammatik': '#00897b' };
  const modColor = m => MODCOL[m] || '#6b7280';
  const colorAttr = m => ` style="--mc:${modColor(m)}"`;
  const mname = m => (LC().modules && LC().modules[m]) || m;
  const examLabel = e => (LC().label && LC().label[e]) || e;
  const einResult = () => readJson('nivelo_einstufung_v1', null);
  // Alle lokal gespeicherten Daten dieses Kontos als Datei (Datenübertragbarkeit; nur dieses Gerät)
  function exportData() {
    const read = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    const all = k => (read(k) || {})[uid()] || null;
    return { exportiert: new Date().toISOString(), hinweis: 'Nur Daten von diesem Gerät.', konto: { email: state && state.user ? state.user.email : null, einstellungen: all('nivelo_konto_v1') }, lernplan: all('nivelo_lernplan_v1'), einstufung: read('nivelo_einstufung_v1'), fortschritt: read('nivelo_progress_v1') };
  }
  const MODS = () => RankWidget.MODS;
  const getRank = () => { const r = getKonto().rank; return RankWidget.valid(r) ? r : null; };
  // Auswahl der Reihenfolge (js/rank-widget.js): Antippen in der Reihenfolge «schwächster zuerst»
  const rankWidget = t => `<div class="acc-card acc-rank">${RankWidget.html(rankDraft, { save: true })}</div>`;
  const rankLine = (t, r) => `<p><b>${esc(t.rankMine)}</b><br>${r.map((m, i) => `${i + 1}. ${esc(mname(m))}`).join(' › ')} <button class="acc-link" data-act="rankEdit">${esc(t.rankEdit)}</button></p>`;
  // ---------- Ansichten ----------
  const stampSvg = (sz = 14, col = 'currentColor') => `<svg class="passport-stamp-icon" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;display:inline-block;"><path d="M5 22h14"/><path d="M5 17h14v5H5z"/><path d="M12 17V8"/><path d="M9 8h6a3 3 0 0 0 0-6H9a3 3 0 0 0 0 6z"/></svg>`;
  function tile(href, title, sub, extra, icon, badge) {
    return `<a class="action-quick-tile" href="${href}"${extra || ''}>
      <div class="aq-top">
        <span class="aq-icon">${icon || '📌'}</span>
        ${badge ? `<span class="aq-badge">${esc(badge)}</span>` : ''}
      </div>
      <b class="aq-title">${esc(title)}</b>
      <span class="aq-sub">${esc(sub)}</span>
    </a>`;
  }
  function redeemBoxHtml(t) {
    const l = lang();
    const lbl = l === 'de' ? 'Zugangscode einlösen' : l === 'es' ? 'Canjear código de acceso' : l === 'fr' ? 'Utiliser un code d’accès' : 'Redeem access code';
    const ph = 'TELC-B1-XXXXXXXXXX';
    const btn = l === 'de' ? 'Einlösen' : l === 'es' ? 'Canjear' : l === 'fr' ? 'Activer' : 'Redeem';
    const grants = (window.Auth && Auth.getGrants && state && state.profile) ? Auth.getGrants(state.profile) : [];
    const activeHtml = grants.length
      ? '<div style="margin-top:8px;font-size:12.5px;color:#059669;font-weight:700;">' +
          grants.map(g => '✓ ' + esc(prodLabel({ exam: g.product.split('-')[0].toLowerCase(), level: g.product.split('-')[1].toUpperCase() })) + ' · ' + (l === 'de' ? 'bis ' : l === 'es' ? 'hasta ' : 'until ') + esc(dayTxt(String(g.expires_at).slice(0, 10)))).join('<br>') +
        '</div>'
      : '';
    return `<div id="codeRedeemBox" style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--border,#cbd5e1);">
      <label for="accCodeInput" style="display:block;font-size:13px;font-weight:700;margin-bottom:6px;">🎟️ ${esc(lbl)}</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <input id="accCodeInput" type="text" placeholder="${ph}" autocomplete="off" style="flex:1 1 180px;min-width:0;padding:8px 10px;border-radius:10px;border:1.5px solid var(--border,#cbd5e1);background:var(--surface,#fff);color:var(--ink,#0f172a);font:600 13.5px/1.3 Inter,sans-serif;text-transform:uppercase;">
        <button type="button" class="acc-btn" data-act="redeemCode" style="padding:8px 14px;font-size:13px;white-space:nowrap;">${esc(btn)}</button>
      </div>
      <div id="accCodeMsg" style="margin-top:6px;font-size:12.5px;font-weight:600;" hidden></div>
      ${activeHtml}
    </div>`;
  }
  function viewKonto(t) {
    if (!getRank() || rankEditing) return `<h1>${esc(t.rankWelcome)}</h1>` + rankWidget(t);
    const plan = getPlan(), ein = einResult(), due = window.Progress ? Progress.reviewDueCount() : 0, access = Auth.getAccess(state.user, state.profile), k = getKonto();
    let planSub = t.tilePlanNo;
    if (plan) { const n = Math.min(LernplanCore.todayIndex(plan.start), plan.days.length), day = plan.days[n - 1], pr = day && LernplanCore.dayProgress(day, doneFn(plan)); planSub = fmt(t.tilePlanDay, { n: Math.max(1, n), t: plan.days.length, d: pr ? pr.done : 0, a: pr ? pr.total : 0 }); if (pr == null) planSub = fmt(t.tilePlanDay, { n: Math.max(1, n), t: plan.days.length, d: '–', a: '–' }).replace(/ · .*/, ''); }
    const E = ent(), isProductPaid = E.mode === 'products' && E.list.length > 0;
    const premium = access.status === 'premium' || isProductPaid;
    const quota = window.Progress ? Progress.getQuota(CFG.DAILY_REGISTERED_LIMIT) : null;
    const swissAcct = !!(window.Auth && Auth.isSwissOnlyAccount && Auth.isSwissOnlyAccount(state.user, state.profile));
    const prodNames = E.list.map(prodLabel).join(', ');
    const stamps = window.Progress && Progress.getStempiStamps ? Progress.getStempiStamps() : { total: 0, byModule: {} };
    const stampMods = [
      { id: 'hoeren', label: mname('hoeren'), file: 'stempi-listener.svg', desc: (lang() === 'de' ? 'Audios & Dialoge' : lang() === 'es' ? 'Audios y diálogos' : 'Audio & dialogs'), color: '#7c3aed', tint: '#f5f3ff', target: 30 },
      { id: 'lesen', label: mname('lesen'), file: 'stempi-reader.svg', desc: (lang() === 'de' ? 'Texte & Anzeigen' : lang() === 'es' ? 'Textos y avisos' : 'Texts & ads'), color: '#2563eb', tint: '#eff6ff', target: 30 },
      { id: 'schreiben', label: mname('schreiben'), file: 'stempi-writer.svg', desc: (lang() === 'de' ? 'Nachrichten & Briefe' : lang() === 'es' ? 'Mensajes y cartas' : 'Messages & letters'), color: '#059669', tint: '#ecfdf5', target: 20 },
      { id: 'sprechen', label: mname('sprechen'), file: 'stempi-speaker.svg', desc: (lang() === 'de' ? 'Mündlicher Ausdruck' : lang() === 'es' ? 'Expresión oral' : 'Speaking & dialog'), color: '#d97706', tint: '#fffbeb', target: 25 },
      { id: 'wortschatz-grammatik', label: mname('wortschatz-grammatik'), file: 'stempi-grammar.svg', desc: (lang() === 'de' ? 'Strukturen & Wortschatz' : lang() === 'es' ? 'Estructuras y vocabulario' : 'Grammar & vocabulary'), color: '#e11d48', tint: '#fff1f2', target: 30 },
      { id: 'sprachbausteine', label: mname('sprachbausteine'), file: 'stempi-puzzle.svg', desc: (lang() === 'de' ? 'Lückentexte & Bindeglieder' : lang() === 'es' ? 'Textos con huecos' : 'Cloze & linking words'), color: '#0891b2', tint: '#ecfeff', target: 20 }
    ];
    return `<h1>${esc(t.konto)}</h1>
      ${todayCard(t)}

      <!-- Konto-Status & Schnellstart (klar nach Tarif: Gratis / Code-Produkt / All-Access) -->
      <div class="acc-settings-grid" style="margin-bottom:20px;">
        <div class="acc-card">
          <h2>${esc(t.tarif)}</h2>
          <span class="plan-badge ${premium ? 'premium' : 'trial'}">${esc(isProductPaid ? `${I18n.t('account.badge.premium')} · ${prodNames}` : I18n.t(premium ? 'account.badge.premium' : 'account.badge.free'))}</span>
          <p style="margin-top:8px;">${isProductPaid
            ? (lang() === 'de' ? `Vollzugang ohne Tageslimit für <b>${esc(prodNames)}</b> (alle Aufgaben &amp; Prüfungssimulationen).`
              : lang() === 'es' ? `Acceso completo sin límite diario para <b>${esc(prodNames)}</b> (todos los ejercicios y simulacros).`
              : lang() === 'fr' ? `Accès complet sans limite pour <b>${esc(prodNames)}</b>.`
              : `Full unlimited access for <b>${esc(prodNames)}</b> (all exercises &amp; mock exams).`)
            : (premium ? I18n.t('account.status.premium') : esc(fmt(t.aboFreeD, { n: CFG.DAILY_REGISTERED_LIMIT })) + (quota ? ' ' + esc(I18n.tf('account.status.free.used', { used: quota.used, limit: quota.limit })) : ''))}</p>
          ${premium ? '' : `<a class="acc-btn" href="${esc(CFG.PAYMENT_LINK || 'index.html#precios')}" target="_blank" rel="noopener">${esc(t.upgrade)}</a>`}
          ${redeemBoxHtml(t)}
          ${(window.Progress && Progress.isDevUnlimited && Progress.isDevUnlimited()) ? `
          <div style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--border,#cbd5e1);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <div>
                <b style="font-size:13px;">🛠️ Dev Unlimited aktiv</b>
                <p class="acc-note" style="margin:2px 0 0;font-size:12px;">Tageslimit lokal aufgehoben</p>
              </div>
              <button class="acc-btn acc-btn--ghost" data-act="toggleDevMode" style="padding:5px 12px;font-size:12px;">Ausschalten</button>
            </div>
          </div>` : ''}
        </div>
        <div class="acc-card">
          <h2>${esc(t.personal)}</h2>
          ${rankLine(t, getRank())}
          <div class="acc-form">
            <label>${esc(t.name)}<input id="accName" type="text" value="${esc(k.name || '')}" autocomplete="name"></label>
            <label>${esc(t.email)}<input type="email" value="${esc(state.user.email || '')}" readonly></label>
            <button class="acc-btn" data-act="saveName">${esc(t.save)}</button>
          </div>
          <p><button class="acc-link" data-act="export">${esc(t.exportBtn)}</button><br><span class="acc-note">${esc(t.exportNote)}</span></p>
          ${flash ? `<p class="acc-ok">${esc(flash)}</p>` : ''}
        </div>
      </div>

      <!-- Schnellstart zu deinen Übungen -->
      <div class="action-bar-section" style="margin-bottom:20px;">
        <div class="action-bar-head">
          <span class="action-bar-title">🚀 ${esc(t.toEx)}</span>
        </div>
        <div class="action-bar-grid">
          ${premium
            ? tile('#plan', t.tilePlan, planSub, ' data-tab="plan"', '🎯', plan ? (lang() === 'de' ? 'Aktiv' : 'Activo') : null)
            : tile('#abos', t.tilePlan, (lang() === 'de' ? 'Mit Paket oder Code freischalten' : lang() === 'es' ? 'Desbloqueá con pack o código' : 'Unlock with Pack or Code'), ' data-tab="abos"', '🔒', lang() === 'de' ? 'Pro' : 'Pro')}
          ${tile('wiederholen.html', t.tileRev, due ? fmt(t.tileRevN, { n: due }) : t.tileRevNone, '', '🔄', due ? `${due}!` : null)}
          ${isProductPaid ? '' : tile('einstufung.html', t.tileTest, ein ? fmt(t.tileTestLvl, { l: ein.level }) : t.tileTestNone, '', '📊', ein ? ein.level : null)}
          ${isProductPaid
            ? tile(`pruefung.html?exam=${encodeURIComponent(E.list[0].exam)}&level=${encodeURIComponent(E.list[0].level)}`, prodNames, lang() === 'de' ? 'Direkt zu deinen Übungen' : lang() === 'es' ? 'Ir directo a tus ejercicios' : lang() === 'fr' ? 'Accéder à vos exercices' : 'Go straight to your exercises', '', '📚', lang() === 'de' ? 'Freigeschaltet' : lang() === 'es' ? 'Activo' : 'Unlocked')
            : tile('index.html#examenes', t.tileAll, premium ? t.tileAllSub : (lang() === 'de' ? 'Tagesvorschau (15/Tag)' : lang() === 'es' ? 'Vista previa (15/día)' : 'Daily preview (15/day)'), '', '📚', null)}
        </div>
      </div>

      <!-- Offizieller Stempi-Stempelpass -->
      <div class="passport-container">
        <div class="passport-header">
          <div class="passport-brand-left">
            <div class="passport-mascot-frame">
              <img src="${swissAcct ? 'assets/stempi-swiss.svg?v=20261216-flat2' : 'assets/stempi-happy.svg?v=20261216-flat2'}" alt="Stempi Pass Mascot">
            </div>
            <div class="passport-titles">
              <span class="passport-emblem-label">★ ${lang() === 'de' ? 'Offizieller Nachweis · Dexamio' : lang() === 'es' ? 'Documento oficial · Dexamio' : 'Official Record · Dexamio'} ★</span>
              <h2 class="passport-title">Stempi-Stempelpass</h2>
              <span class="passport-sub">${lang() === 'de' ? 'Dein persönliches Nachweisheft für absolvierte Übungen & Zertifikatsreife' : lang() === 'es' ? 'Tu pasaporte personal para certificar ejercicios y preparación de examen' : 'Your personal passport for completed exercises and exam readiness'}</span>
            </div>
          </div>
          <div class="passport-official-seal">
            <span class="seal-stamp-icon">${stampSvg(24, '#fbbf24')}</span>
            <div class="seal-text-col">
              <span class="seal-num">${stamps.total}</span>
              <span class="seal-lbl">${stamps.total === 1 ? (lang() === 'de' ? 'Bestandene Aufgabe' : lang() === 'es' ? 'Tarea aprobada' : 'Passed task') : (lang() === 'de' ? 'Bestandene Aufgaben' : lang() === 'es' ? 'Tareas aprobadas' : 'Passed tasks')}</span>
            </div>
          </div>
        </div>

        <div class="passport-pages">
          <div class="passport-grid">
            ${stampMods.map(sm => {
              const val = stamps.byModule[sm.id] || 0;
              const pct = Math.min(100, Math.round((val / sm.target) * 100));
              const tier = val >= sm.target ? (lang() === 'de' ? '🏆 Gemeistert' : lang() === 'es' ? '🏆 Dominado' : '🏆 Mastered')
                : val >= Math.round(sm.target * 0.6) ? (lang() === 'de' ? '🥇 Prüfungsbereit' : lang() === 'es' ? '🥇 Listo para examen' : '🥇 Exam ready')
                : val >= 5 ? (lang() === 'de' ? '🥈 Auf gutem Weg' : lang() === 'es' ? '🥈 En camino' : '🥈 On track')
                : (lang() === 'de' ? '🥉 Am Anfang' : lang() === 'es' ? '🥉 Empezando' : '🥉 Beginner');
              const stampWord = lang() === 'de' ? 'Gestempelt' : lang() === 'es' ? 'Sellados' : 'Stamped';
              return `
                <div class="passport-visa-card" style="--mod-col:${sm.color}; --tint:${sm.tint};">
                  <div class="visa-top">
                    <div class="visa-mascot-name">
                      <div class="visa-stempi-wrap">
                        <img src="assets/${sm.file}" class="visa-stempi-img" alt="${esc(sm.label)}">
                      </div>
                      <div class="visa-title-group">
                        <span class="visa-title">${esc(sm.label)}</span>
                        <span class="visa-meta">${esc(sm.desc)}</span>
                      </div>
                    </div>
                    <div class="visa-ink-stamp">${stampSvg(14, sm.color)} ${val}</div>
                  </div>
                  <div class="visa-track">
                    <div class="visa-fill" style="width:${pct}%; background:${sm.color};"></div>
                  </div>
                  <div class="visa-bot">
                    <span class="visa-tier-badge">${tier}</span>
                    <span class="visa-target-pct">${val} / ${sm.target} ${stampWord}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>`;
  }
  function viewRabatte(t) {
    return `<h1>${esc(t.refTitle)}</h1><div class="acc-grid"><div class="acc-card"><h2>${esc(t.refCode)}</h2><div class="acc-code"><span>—</span><button class="acc-btn acc-btn--ghost" disabled>${esc(t.refCopy)}</button></div></div>
      <div class="acc-card acc-dim"><h2>${esc(t.refLead)}</h2><div class="acc-steps">${t.refSteps.map(x => `<span>${esc(x)}</span>`).join('')}</div><p class="acc-empty">${esc(t.refNone)}</p><button class="acc-btn" disabled>${esc(t.refActivate)}</button></div></div><p class="acc-note">${esc(t.refOff)}</p>`;
  }
  function viewAbos(t) {
    const access = Auth.getAccess(state.user, state.profile), E = ent(), isProductPaid = E.mode === 'products' && E.list.length > 0, premium = access.status === 'premium' || isProductPaid;
    return `<h1>${esc(t.aboTitle)}</h1><div class="acc-card"><h2><span class="acc-dot"></span>${esc(t.aboActive)}</h2><p><b>${esc(isProductPaid ? `${t.aboPremium} · ${E.list.map(prodLabel).join(', ')}` : (premium ? t.aboPremium : t.aboFree))}</b> — ${esc(isProductPaid ? fmt(t.accProducts, { x: E.list.map(prodLabel).join(', ') }) : (premium ? t.aboPremiumD : fmt(t.aboFreeD, { n: CFG.DAILY_REGISTERED_LIMIT })))}</p>
      ${E.mode === 'products' ? '' : E.mode === 'all' ? `<p id="aboAccess"><b>${esc(t.accAll)}</b></p>` : ''}${premium ? '' : `<a class="acc-btn" href="${esc(CFG.PAYMENT_LINK || '#')}" target="_blank" rel="noopener">${esc(t.upgrade)}</a>`}${redeemBoxHtml(t)}<p class="acc-note">${esc(t.aboNote)}</p></div>`;
  }
  const MODNAME_ORDER = ['schreiben', 'sprechen', 'lesen', 'hoeren', 'sprachbausteine', 'wortschatz-grammatik'];
  function dayLabel(t, day) { const today = VerlaufCore.iso(new Date()); return day === today ? t.histToday : day === VerlaufCore.shift(today, -1) ? t.histYesterday : dayTxt(day); }
  function viewTests(t) {
    const ein = einResult(), log = window.Progress ? Progress.getLog() : [];
    const q = (function () { const out = []; try { const st = JSON.parse(localStorage.getItem('nivelo_progress_v1') || '{}'); for (const id in (st.completed || {})) { const e = st.completed[id]; out.push({ id, pct: e.last ? e.last.pct : e.pct, at: (e.last && e.last.at) || e.at, tries: e.tries || 1, meta: e.meta || {} }); } } catch (x) {} return out.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 60); })();
    const einHtml = ein ? `<div class="acc-row"><span class="acc-ring" style="--p:${100}">${esc(ein.level)}</span><div><small>${esc(t.testEin)} · ${esc(dateTxt(ein.ts))}</small><b>${esc(fmt(t.testEinRes, { l: ein.level, b: ein.band === 'sure' ? (lang() === 'de' ? 'sicher' : lang() === 'es' ? 'seguro' : 'solid') : ein.band === 'basic' ? (lang() === 'de' ? 'Grundlagen' : lang() === 'es' ? 'bases' : 'basics') : '–', d: dateTxt(ein.ts) }).replace(/ \(–\)/, ''))}</b></div><a class="acc-go" href="einstufung.html" aria-label="${esc(t.testEinGo)}">›</a></div>` : `<div class="acc-row"><div><b>${esc(t.testEin)}</b><small>${esc(t.testEinNone)}</small></div><a class="acc-btn" href="einstufung.html">${esc(t.testEinGo)}</a></div>`;
    // Wochenbericht
    const wr = VerlaufCore.weekReport(log), maxN = Math.max(1, ...wr.perDay.map(x => x.n));
    const sign = wr.delta > 0 ? '+' : wr.delta < 0 ? '−' : '±';
    const weekHtml = wr.attempts ? `<div class="acc-card" id="accWeek"><h2>${esc(t.weekTitle)}</h2><div class="acc-bars" aria-hidden="true">${wr.perDay.map(x => `<span class="acc-bar" title="${esc(dayTxt(x.day))}: ${x.n}"><i style="height:${Math.round(x.n / maxN * 100)}%"></i></span>`).join('')}</div>
        <p><b>${esc(fmt(t.weekDays, { d: wr.days }))}</b> · ${esc(fmt(t.weekAttempts, { n: wr.attempts }))} · ${esc(fmt(t.weekAvg, { a: wr.avg }))}${wr.delta != null ? ` <span class="acc-delta ${wr.delta > 0 ? 'up' : wr.delta < 0 ? 'down' : ''}">${esc(fmt(t.weekVs, { s: sign, d: Math.abs(wr.delta) }))}</span>` : ''}</p>
        ${wr.best ? `<p>${esc(fmt(t.weekBest, { m: mname(wr.best.m), a: wr.best.avg }))}<br>${wr.weak && wr.weak.m !== wr.best.m ? esc(fmt(t.weekWeak, { m: mname(wr.weak.m), a: wr.weak.avg })) : ''}</p>` : ''}</div>`
      : `<div class="acc-card" id="accWeek"><h2>${esc(t.weekTitle)}</h2><p>${esc(t.weekNone)}</p></div>`;
    // Durchschnitt je Bereich (30 Tage)
    const avgs = VerlaufCore.moduleAverages(log, 30), am = MODNAME_ORDER.filter(m => avgs[m]);
    const avgHtml = am.length ? `<div class="acc-card" id="accAvg"><h2>${esc(t.avgTitle)}</h2>${am.map(m => `<div class="acc-meter"><span>${esc(mname(m))} <small>${esc(fmt(t.avgN, { n: avgs[m].n }))}</small></span><div class="acc-track"><i style="width:${avgs[m].avg}%"></i></div><b>${avgs[m].avg}%</b></div>`).join('')}</div>` : '';
    // Verlauf nach Tagen
    const groups = VerlaufCore.groupByDay(log, 60);
    const histHtml = `<div class="acc-card" id="accHist"><h2>${esc(t.histTitle)}</h2>` + (groups.length ? groups.map(g => `<h3 class="acc-day">${esc(dayLabel(t, g.day))}</h3>` + g.items.map(r => `<a class="acc-row" href="uebung.html?id=${encodeURIComponent(r.id)}"><span class="acc-ring" style="--p:${r.pct}">${r.pct}%</span><div><small>${esc(r.e ? examLabel(r.e) + ' ' + (r.l || '') + (r.m ? ' · ' + mname(r.m) : '') : '')}</small><b>${esc(r.t || r.id)}</b></div>${r.delta == null ? '' : `<span class="acc-delta ${r.delta > 0 ? 'up' : r.delta < 0 ? 'down' : ''}">${r.delta > 0 ? '▲ +' : r.delta < 0 ? '▼ −' : '= '}${Math.abs(r.delta)}</span>`}<span class="acc-go">›</span></a>`).join('')).join('') + `<p class="acc-note">${esc(t.histNote)}</p>` : `<p class="acc-empty">${esc(t.histNone)}</p>`) + '</div>';
    const list = q.length ? `<details class="acc-card" id="accAll"><summary><b>${esc(t.allBest)}</b></summary>${q.map(r => `<a class="acc-row" href="uebung.html?id=${encodeURIComponent(r.id)}"><span class="acc-ring" style="--p:${r.pct}">${r.pct}%</span><div><small>${esc(r.meta.e ? examLabel(r.meta.e) + ' ' + (r.meta.l || '') + (r.meta.m ? ' · ' + mname(r.meta.m) : '') : '')} · ${esc(dateTxt(r.at))}</small><b>${esc(r.meta.t || r.id)}</b></div><span class="acc-go">›</span></a>`).join('')}</details>` : `<div class="acc-card"><p class="acc-empty">${esc(t.testsEmpty)}</p><a class="acc-btn" href="index.html#examenes">${esc(t.testsGo)}</a></div>`;
    return `<h1>${esc(t.testsTitle)}</h1>${weekHtml}${avgHtml}<div class="acc-card"><h2>${esc(t.testEin)}</h2>${einHtml}</div>${histHtml}${list}`;
  }
  // «Erledigt» im Plan: korrigierte Übung ODER selbst abgehakt (z. B. auf Papier geschrieben); Selbst-Abhaken zählt nur für den Plan (kein Ergebnis, kein Verlauf)
  const doneFn = plan => id => isDone(id) || !!(plan && plan.manual && plan.manual[id]);
  const ent = () => Auth.getEntitlements(state.user, state.profile);
  const prodLabel = p => examLabel(p.exam) + ' ' + p.level;
  // Lernplan
  function availFor(exam, level) {
    const out = {}; (window.EXERCISES || []).filter(e => e.exam === exam && e.level === level && e.module).forEach(e => { (out[e.module] = out[e.module] || []).push({ id: e.id, title: e.title || e.id, g: e.group || '' }); });
    Object.keys(out).forEach(m => { out[m] = LernplanCore.interleaveGroups(out[m]); });   // jeden Teil erst einmal kennenlernen, dann gemischt
    return out;
  }
  // Bereiche, die die Prüfung vorsieht, zu denen es aber noch keine Übungen gibt (z. B. Hören auf B2): bekommen Platzhalter im Plan (siehe LernplanCore.buildPlan/fillPending)
  function expectedFor(exam, avail) {
    const info = (window.EXAMS || []).find(e => e.id === exam);
    if (!info) return [];
    // Nur Module, die Audio benötigen (needsAudio) und noch keine Übungen haben, sind legitime Platzhalter-Module.
    // Module ohne Übungen und ohne needsAudio (z. B. Sprachbausteine bei telc A1) existieren auf dieser Stufe gar nicht.
    return (info.modules || [])
      .filter(m => m.needsAudio && MODS().indexOf(m.id) >= 0 && !(avail[m.id] && avail[m.id].length))
      .map(m => m.id);
  }
  let fillTried = {};
  // Gibt es inzwischen Übungen für Platzhalter-Aufgaben (z. B. neue Hör-Übungen in den Daten), werden sie eingesetzt — der Plan bleibt sonst unverändert
  function maybeFill() {
    const plan = getPlan(); if (!plan) return;
    const key = plan.exam + '|' + plan.level;
    if (fillTried[key]) return; fillTried[key] = true;
    DataLoader.load(plan.exam, () => {
      const av = availFor(plan.exam, plan.level), free = {}; Object.keys(av).forEach(m => { free[m] = av[m].filter(e => !isDone(e.id)); });
      const exp = expectedFor(plan.exam, av);
      let repaired = false;
      // Phantom-Platzhalter bereinigen (Module ohne Audio-Bedarf, die auf dieser Stufe nicht existieren):
      (plan.days || []).forEach(d => {
        if (!d.tasks) return;
        const origLen = d.tasks.length;
        d.tasks = d.tasks.filter(t => !t.pending || exp.indexOf(t.m) >= 0);
        if (d.tasks.length !== origLen) repaired = true;
      });
      if (plan.mocks) {
        plan.mocks.forEach(mk => {
          if (!mk.tasks) return;
          const origLen = mk.tasks.length;
          mk.tasks = mk.tasks.filter(t => !t.pending || exp.indexOf(t.m) >= 0);
          if (mk.tasks.length !== origLen) repaired = true;
        });
      }
      if (plan.expected) {
        const cleanExp = plan.expected.filter(m => exp.indexOf(m) >= 0);
        if (cleanExp.length !== plan.expected.length) { plan.expected = cleanExp; repaired = true; }
      }
      if (plan.weak && !Object.keys(av).includes(plan.weak) && exp.indexOf(plan.weak) < 0) {
        plan.weak = Object.keys(av).includes('wortschatz-grammatik') ? 'wortschatz-grammatik' : (Object.keys(av)[0] || 'lesen');
        repaired = true;
      }
      const n = LernplanCore.fillPending(plan, free) + MocktestCore.fillMocks(plan, free);
      if (n || repaired) { setPlan(plan); render(); }
    });
  }
  // Ältere Pläne ohne Mocktests: nachträglich aus den ungenutzten Übungen zusammenstellen (lädt dazu die Daten der Prüfung)
  let mocksTried = {};
  function maybeMocks() {
    const plan = getPlan(); if (!plan || plan.mocks || mocksTried[plan.exam + '|' + plan.level]) return; mocksTried[plan.exam + '|' + plan.level] = true;
    DataLoader.load(plan.exam, () => {
      const p = getPlan(); if (!p || p.mocks) return;
      p.mocks = MocktestCore.buildMocks({ exam: p.exam, level: p.level, avail: availFor(p.exam, p.level), used: p.days.flatMap(d => (d.tasks || []).map(x => x.id).filter(Boolean)), done: isDone, expected: p.expected || [] });
      setPlan(p); render();
    });
  }
  function examsFor(level) { const C = LC(); return (C.menu[level] || []).filter(e => e !== C.generalExam && e !== 'lid' && C.label[e]); }
  // Format- und Prüfungshinweis (vorhandene Modulhinweise) beim ersten Auftreten eines Bereichs im Plan
  function formatCard(t, plan, k, n) {
    if (plan.days.some(d => d.n < n && (d.tasks || []).some(x => !x.pending && x.m === k.m))) return '';
    const raw = (LC().moduleNotes || {})[plan.exam + '|' + plan.level + '|' + k.m]; if (!raw) return '';
    const note = typeof raw === 'object' ? (raw[lang()] || raw.en || raw.de) : raw; if (!note) return '';
    return `<details class="acc-format"><summary>${esc(fmt(t.formatTitle, { m: mname(k.m) }))}</summary><div>${note}</div></details>`;
  }
  // Selbsteinschätzung gegen Ergebnisse: ab 3 Ergebnissen in mindestens 2 Bereichen; Hinweis, wenn der schwächste gemessene Bereich unter 60 % liegt und nicht der erstgenannte ist
  function resultHint(t, plan) {
    let st; try { st = JSON.parse(localStorage.getItem('nivelo_progress_v1') || '{}'); } catch (e) { return ''; }
    const sum = {}, cnt = {};
    for (const id in (st.completed || {})) { const e = st.completed[id], m = e.meta && e.meta.m; if (!m || RankWidget.MODS.indexOf(m) < 0) continue; const p = e.last ? e.last.pct : e.pct; sum[m] = (sum[m] || 0) + p; cnt[m] = (cnt[m] || 0) + 1; }
    const ms = Object.keys(cnt).filter(m => cnt[m] >= 3); if (ms.length < 2) return '';
    const avg = m => Math.round(sum[m] / cnt[m]), w = ms.sort((a, b) => avg(a) - avg(b))[0], first = (getRank() || [plan.weak])[0];
    if (w === first || avg(w) >= 60) return '';
    return `<div class="acc-banner" id="plHint">${esc(fmt(t.hintDiff, { w: mname(w), x: avg(w), r: mname(first) }))} <button class="acc-link" data-act="rankEdit">${esc(t.hintBtn)}</button></div>`;
  }
  // Kalenderdatei (.ics, RFC 5545): ein Ganztagstermin je Plantag mit den Aufgaben; Zeilen nach 73 Byte umgebrochen
  function icsFor(plan, t) {
    const e2 = x => String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'), dt = d => d.replace(/-/g, '');
    const fold = line => { const enc = new TextEncoder(); let out = '', cur = '', bytes = 0; for (const ch of line) { const b = enc.encode(ch).length; if (bytes + b > 73) { out += cur + '\r\n '; cur = ''; bytes = 1; } cur += ch; bytes += b; } return out + cur; };
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dexamio//Lernplan//DE', 'CALSCALE:GREGORIAN'], stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    plan.days.forEach(d => {
      const title = fmt(t.icsDay, { n: d.n }) + ' – ' + (d.review ? t.reviewDay : [...new Set((d.tasks || []).map(x => mname(x.m)))].join(', '));
      const desc = d.review ? t.reviewLead : (d.tasks || []).map(x => '• ' + mname(x.m) + (x.pending ? ' (' + t.soonStatus + ')' : ': ' + x.t)).join('\n');
      L.push('BEGIN:VEVENT', 'UID:nivelo-' + String(plan.created).replace(/\W/g, '') + '-' + d.n + '@nivelo', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dt(LernplanCore.dateOf(plan.start, d.n)), 'DTEND;VALUE=DATE:' + dt(LernplanCore.dateOf(plan.start, d.n + 1)), 'SUMMARY:' + e2(title), 'DESCRIPTION:' + e2(desc), 'END:VEVENT');
    });
    L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
  }
  // «Heute dran»: die heutigen Aufgaben direkt im Konto starten
  function todayCard(t) {
    const plan = getPlan(); if (!plan) return '';
    const pd = doneFn(plan);
    const total = plan.days.length, n = LernplanCore.todayIndex(plan.start), states = plan.days.map(d => LernplanCore.dayState(plan, d, pd, n)), missed = states.filter(x => x === 'missed').length;
    let inner = '';
    if (n > total) inner = `<p class="acc-ok">${esc(t.todayFinished)}</p>`;
    else {
      const day = plan.days[Math.max(1, n) - 1];
      if (day.review) inner = `<p>${esc(t.todayReview)} ${esc(fmt(t.todayReviewN, { n: window.Progress ? Progress.reviewDueCount() : 0 }))}</p><a class="acc-btn" href="wiederholen.html">${esc(t.tileRev)}</a>`;
      else {
        const pr = LernplanCore.dayProgress(day, pd);
        inner = (pr.total && pr.done === pr.total ? `<p class="acc-ok">${esc(t.todayDone)}</p>` : '') + day.tasks.map(k => k.pending
          ? `<div class="acc-task is-soon"><span class="acc-tag"${colorAttr(k.m)}>${esc(mname(k.m))}</span><b>${esc(k.m === 'hoeren' ? t.soonTitle : mname(k.m))}</b><span class="acc-status soon">${esc(t.soonStatus)}</span></div>`
          : (r => { const man = !r && plan.manual && plan.manual[k.id]; return `<a class="acc-task${r || man ? ' is-done' : ''}" href="uebung.html?id=${encodeURIComponent(k.id)}"><span class="acc-tag"${colorAttr(k.m)}>${esc(mname(k.m))}</span><b>${esc(k.t)}</b>${r ? `<span class="acc-pct">✓ ${r.pct}%</span>` : man ? `<span class="acc-pct">✓</span>` : `<span class="acc-go">${esc(t.go)} ›</span>`}</a>`; })(window.Progress ? Progress.getResult(k.id) : null)).join('');
      }
    }
    return `<div class="acc-card acc-today" id="accToday"><h2>${esc(t.todayTitle)} · ${esc(fmt(t.todayDay, { n: Math.min(Math.max(1, n), total), t: total }))}</h2>${inner}${missed ? `<p class="acc-note">${esc(fmt(t.todayMissed, { n: missed }))}</p>` : ''}<p><a class="acc-link" href="#plan" data-tab="plan">${esc(t.todayStart)}</a></p></div>`;
  }
  // Grand Finale: vier Mocktests, freigeschaltet nach Fortschritt im Plan (1/3, 1/2, 3/4, alles)
  function finaleHtml(t, plan, pd) {
    if (!plan.mocks || !plan.mocks.length) return '';
    const ratio = MocktestCore.ratioDone(plan, pd), dpct = Math.round(ratio * 100), pc = x => Math.round(x * 100);
    const tiles = plan.mocks.map(mk => { const un = MocktestCore.unlocked(mk, ratio), r = mk.result, cls = r ? 'done' : un ? 'open' : 'locked';
      return `<button type="button" class="pl-mock ${cls}${selMock === mk.n ? ' sel' : ''}" data-act="selMock" data-n="${mk.n}"><b>${esc(fmt(t.mockN, { n: mk.n }))}${mk.n === 4 ? ' · ' + esc(t.mockFin) : ''}</b><small>${esc(r ? (r.pct != null ? fmt(t.mockDoneTxt, { p: r.pct }) : t.mockDoneNo) : un ? t.openTxt : fmt(t.lockedAt, { p: pc(mk.unlock) }))}</small><span class="pl-segs pl-segs--static" aria-hidden="true">${[...new Set(mk.tasks.map(x => x.m))].map(m => `<span class="pl-seg" data-m="${m}"${colorAttr(m)}></span>`).join('')}</span></button>`; }).join('');
    let det = '';
    const mk = plan.mocks.find(x => x.n === selMock);
    if (mk) {
      const un = MocktestCore.unlocked(mk, ratio), real = mk.tasks.filter(x => !x.pending), mins = Math.round(MocktestCore.totalSeconds(mk) / 60);
      det = `<div id="mockDetail" class="pl-mockdet"><h3>${esc(fmt(t.mockN, { n: mk.n }))}${mk.n === 4 ? ' · ' + esc(t.mockFin) : ''}</h3><p>${esc(un ? fmt(t.mockUnl, { d: dpct }) : fmt(t.mockReq, { p: pc(mk.unlock), d: dpct }))}</p>
        <p><b>${esc(t.mockParts)}</b></p><ol class="acc-parts">${mk.tasks.map(x => x.pending ? `<li class="soon">${esc(mname(x.m))} – ${esc(t.mockSoon)}</li>` : `<li>${esc(mname(x.m))}${x.g ? ' · ' + esc(String(x.g).replace(/^[^·]*·\s*/, '').slice(0, 60)) : ''} <small>(${Math.round(x.sec / 60)} min)</small></li>`).join('')}</ol>
        <p>${esc(fmt(t.mockTime, { m: mins }))}<br><span class="acc-note">${esc(mk.official ? t.mockNoteOff : t.mockNote)}</span></p>
        ${mk.result ? `<p class="acc-ok">${esc(mk.result.pct != null ? fmt(t.mockLast, { p: mk.result.pct, d: dateTxt(mk.result.at) }) : fmt(t.mockSelf, { d: dateTxt(mk.result.at) }))}</p>` : ''}
        ${un ? `<a class="acc-btn" id="mockStart" href="mocktest.html?exam=${encodeURIComponent(plan.exam)}&level=${encodeURIComponent(plan.level)}&n=${mk.n}&ids=${real.map(x => encodeURIComponent(x.id)).join(',')}&secs=${real.map(x => x.sec).join(',')}${mk.official ? '&off=1' : ''}">${esc(mk.result ? t.mockAgain : t.mockStart)}</a>` : `<button class="acc-btn" disabled>${esc(fmt(t.lockedAt, { p: pc(mk.unlock) }))}</button>`}</div>`;
    }
    return `<div class="acc-card" id="plFinale"><h2>🏁 ${esc(t.finTitle)}</h2><p class="acc-note">${esc(t.finLead)}</p><div class="pl-mocks">${tiles}</div>${det}</div>`;
  }
  const examDays = () => wiz.examDate ? LernplanCore.daysUntil(wiz.examDate) : -1;
  function examNote(t) {
    if (!wiz.examDate) return '';
    const n = examDays(); if (n < 0) return `<p class="acc-empty">${esc(t.examPast)}</p>`;
    return `<p class="acc-note">${esc(fmt(t.examIn, { n }))}${n > 84 ? ' ' + esc(t.examFar) : n < 7 ? ' ' + esc(t.examNear) : ''}</p>`;
  }
  function viewPlanWizard(t) {
    if (!getRank() || rankEditing) return `<h1>${esc(t.planTitle)}</h1>` + rankWidget(t);
    const C = LC(), ein = einResult(), REC = { A1: 'telc', A2: 'goethe', B1: 'goethe', B2: 'goethe' };
    if (!wiz.level) { wiz.level = ein ? ein.level : 'B1'; wiz.pre = !!ein; }
    const exams = examsFor(wiz.level); if (!wiz.exam || exams.indexOf(wiz.exam) < 0) wiz.exam = exams.indexOf(REC[wiz.level]) >= 0 ? REC[wiz.level] : exams[0];
    let h = `<h1>${esc(t.planTitle)}</h1><p>${esc(t.planLead)}</p><div class="acc-card">`;
    const E = ent();
    if (wiz.step === 1 && E.mode === 'products') {
      // Gekauft = festgelegt: die Person wählt nicht frei Prüfung und Niveau, der Plan richtet sich nach ihrem Zugang
      const cur = E.list.find(p => p.exam === wiz.exam && p.level === wiz.level) || E.list[0];
      wiz.exam = cur.exam; wiz.level = cur.level;
      if (E.list.length === 1 && !wiz.avail && !wiz.loading && !wiz.err) {
        wiz.loading = true;
        DataLoader.load(wiz.exam, () => {
          wiz.loading = false;
          wiz.avail = availFor(wiz.exam, wiz.level);
          if (Object.keys(wiz.avail).length) wiz.step = 2;
          else wiz.err = t.noData;
          render();
        });
      }
      h += `<h2>${esc(t.s1)}</h2>` + (E.list.length === 1 ? `<p id="wzFixed"><b>${esc(fmt(t.accFixed, { x: prodLabel(cur) }))}</b></p>`
        : `<p><b>${esc(t.accPick)}</b></p><div class="acc-form"><label><select id="wzProd">${E.list.map(p => `<option value="${p.exam}|${p.level}"${p === cur ? ' selected' : ''}>${esc(prodLabel(p))}</option>`).join('')}</select></label></div>`) +
        `<div class="acc-form"><button class="acc-btn" data-act="wzNext">${esc(wiz.loading ? t.loading : t.next)}</button></div>${wiz.err ? `<p class="acc-empty">${esc(wiz.err)}</p>` : ''}`;
    } else if (wiz.step === 1) {
      h += `<h2>${esc(t.s1)}</h2>${wiz.pre ? `<p class="acc-note">${esc(t.prefillEin)}</p>` : ''}<div class="acc-form"><label>${esc(t.level)}<select id="wzLevel">${C.levels.map(l => `<option${l === wiz.level ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>${esc(t.exam)}<select id="wzExam">${exams.map(e => `<option value="${e}"${e === wiz.exam ? ' selected' : ''}>${esc(examLabel(e))}</option>`).join('')}</select></label>
        <button class="acc-btn" data-act="wzNext">${esc(wiz.loading ? t.loading : t.next)}</button></div>${wiz.err ? `<p class="acc-empty">${esc(wiz.err)}</p>` : ''}`;
    } else {
      const exp = expectedFor(wiz.exam, wiz.avail), mods = Object.keys(wiz.avail).concat(exp), order = LernplanCore.priorityFromRank(mods, getRank());
      wiz.minutes = wiz.minutes || 30; wiz.weeks = wiz.weeks || 4; wiz.examDate = wiz.examDate || '';
      h += (E.mode === 'products' ? `<p class="acc-ok" style="margin-bottom:10px;">✓ <b>${esc(prodLabel({ exam: wiz.exam, level: wiz.level }))}</b></p>` : '') +
        `<h2>${esc(t.s2)}</h2><p><b>${esc(t.rankMine)}</b><br>${order.map((m, i) => `${i + 1}. ${esc(mname(m))} <small>(${exp.indexOf(m) >= 0 ? esc(t.soonWord) : wiz.avail[m].length})</small>`).join(' › ')} <button class="acc-link" data-act="rankEdit">${esc(t.rankEdit)}</button></p>
        <p><b>${esc(t.perDay)}</b></p><div class="acc-chips">${[15, 30, 45, 60, 90].map(n => `<button type="button" class="acc-chip${n === wiz.minutes ? ' on' : ''}" data-act="wzMin" data-n="${n}">${esc(fmt(t.minN, { n }))}</button>`).join('')}</div>
        <p><b>${esc(t.examDate)}</b><br><span class="acc-note">${esc(t.examDateHint)}</span></p><div class="acc-form"><label><input type="date" id="wzDate" min="${LernplanCore.iso(new Date())}" value="${esc(wiz.examDate)}"></label></div>${examNote(t)}
        ${wiz.examDate && examDays() >= 0 ? '' : `<p><b>${esc(t.weeks)}</b></p><div class="acc-chips">${[2, 4, 6, 8].map(n => `<button type="button" class="acc-chip${n === wiz.weeks ? ' on' : ''}" data-act="wzWeeks" data-n="${n}">${esc(fmt(t.weeksN, { n }))}</button>`).join('')}</div>`}
        <div class="acc-form"><button class="acc-btn acc-btn--ghost" data-act="wzBack">${esc(t.back)}</button><button class="acc-btn" data-act="wzCreate">${esc(t.create)}</button></div>`;
    }
    return h + '</div>';
  }
  function viewPlan(t) {
    const E = ent(), access = Auth.getAccess(state.user, state.profile);
    const hasPaid = access.status === 'premium' || (E.mode === 'products' && E.list.length > 0);
    if (!hasPaid) {
      const l = lang();
      const gateTitle = l === 'de' ? 'Lernplan & Prüfungssimulationen freischalten' : l === 'es' ? 'Desbloqueá tu plan de estudio y simulacros' : l === 'fr' ? 'Débloquez votre plan d’étude' : 'Unlock your Study Plan & Mock Exams';
      const gateBody = l === 'de' ? 'Im kostenlosen Konto kannst du täglich 15 Übungen testen. Der persönliche 90-Tage-Lernplan und die kompletten Mocktests sind mit einem Prüfungspaket oder Zugangscode freigeschaltet.'
        : l === 'es' ? 'Con la cuenta gratis podés probar 15 ejercicios por día. El plan de estudio personalizado y los simulacros completos se desbloquean con un pack de examen o código de acceso.'
        : 'With a free account you can preview 15 exercises per day. The personalized 90-day study plan and full mock exams unlock with an Exam Pack or Access Code.';
      return `<h1>${esc(t.planTitle)}</h1><div class="acc-card"><h2>🔒 ${esc(gateTitle)}</h2><p>${esc(gateBody)}</p><p style="display:flex;gap:10px;flex-wrap:wrap;"><a class="acc-btn" href="index.html#precios">${esc(t.upgrade)}</a><a class="acc-btn acc-btn--ghost" href="#abos" data-tab="abos">${esc(l === 'de' ? 'Code einlösen' : l === 'es' ? 'Canjear código' : 'Redeem code')}</a></p></div>`;
    }
    const plan = getPlan(); if (!plan) return viewPlanWizard(t);
    const pd = doneFn(plan);
    const n = LernplanCore.todayIndex(plan.start), total = plan.days.length;
    const states = plan.days.map(d => LernplanCore.dayState(plan, d, pd, n));
    const firstOpen = plan.days.findIndex((d, i) => states[i] === 'today' || states[i] === 'missed') + 1;
    if (selDay == null) selDay = Math.min(Math.max(1, n), total);
    const missed = states.filter(s => s === 'missed').length, finished = states.every(s => s === 'done' || s === 'review' || s === 'review-today') && n > total;
    const day = plan.days[selDay - 1], st = states[selDay - 1];
    const cls = s => ({ done: 'done', today: 'today', missed: 'missed', open: 'open', review: 'review', 'review-today': 'review today' }[s]);
    let det;
    if (day.review) {
      const due = window.Progress ? Progress.reviewQueue().filter(x => x.due).slice(0, 8) : [];
      det = `<div class="acc-goal"><b>🎯 ${esc(t.goal)}</b><br>${esc(t.reviewGoal)}</div><h3>${esc(t.reviewDay)}</h3><p>${esc(t.reviewLead)}</p>` + (due.length ? due.map(x => `<a class="acc-task" href="uebung.html?id=${encodeURIComponent(x.id)}"><span class="acc-tag">${esc(x.meta && x.meta.m ? mname(x.meta.m) : '')}</span><b>${esc((x.meta && x.meta.t) || x.id)}</b><span class="acc-go">›</span></a>`).join('') + `<p><a href="wiederholen.html">${esc(t.reviewAll)}</a></p>` : `<p class="acc-ok">${esc(t.reviewNone)}</p><p class="acc-note">${esc(t.reviewRest)}</p>`) +
        (st === 'done' ? `<p class="acc-ok">${esc(t.reviewDone)}</p>` : `<button class="acc-btn" data-act="reviewMark">${esc(t.reviewMark)}</button>`);
    } else {
      const pr = LernplanCore.dayProgress(day, pd), allDone = pr && pr.total && pr.done === pr.total, real = day.tasks.filter(k => !k.pending), pend = day.tasks.filter(k => k.pending);
      const stat = r => !r ? ['none', t.stNone] : r.pct >= 60 ? ['pass', t.stPass] : ['begun', t.stBegun];
      det = `<div class="acc-goal"><b>🎯 ${esc(t.goal)}</b><br>${esc(!real.length ? fmt(t.goalSoon, { m: [...new Set(pend.map(k => mname(k.m)))].join(', ') }) : allDone ? t.goalDone : fmt(t.goalTxt, { n: real.length, m: real.map(k => mname(k.m)).join(' → ') }))}</div>` +
        (selDay === 1 ? `<div class="acc-vocab"><b>📓 ${esc(t.vocabTitle)}</b><br>${esc(t.vocabTxt)}</div>` : '') +
        `<p class="acc-intro">${esc(selDay === 1 ? t.intro1 : t.intro)}</p>${real.length ? `<p class="acc-time">⏱ ${esc(fmt(t.needTime, { m: LernplanCore.dayMinutes(day) }))}</p>` : ''}` +
        day.tasks.map(k => { if (k.pending) return `<div class="acc-taskbox"><div class="acc-task is-soon"><span class="acc-tag"${colorAttr(k.m)}>${esc(mname(k.m))}</span><b>${esc(k.m === 'hoeren' ? t.soonTitle : mname(k.m))}</b><span class="acc-status soon">${esc(t.soonStatus)}</span></div><p class="acc-note">${esc(t.soonText)}</p></div>`;
          const r = window.Progress ? Progress.getResult(k.id) : null, man = !r && plan.manual && plan.manual[k.id], [sk, sl] = man ? ['self', t.stSelf] : stat(r), steps = (t.steps && t.steps[k.m]) || [];
          return `<div class="acc-taskbox"><a class="acc-task${r || man ? ' is-done' : ''}" href="uebung.html?id=${encodeURIComponent(k.id)}"><span class="acc-tag"${colorAttr(k.m)}>${esc(mname(k.m))}</span><b>${esc(k.t)}</b><span class="acc-status ${sk}">${esc(sl)}</span>${r ? `<span class="acc-pct">✓ ${r.pct}%</span>` : man ? `<span class="acc-pct">✓</span>` : `<span class="acc-go">${esc(t.go)} ›</span>`}</a>
            ${r ? '' : `<p class="acc-manual">${man ? `<span class="acc-ok">${esc(t.manualDone)}</span> <button class="acc-link" data-act="manual" data-id="${esc(k.id)}">${esc(t.manualUndo)}</button>` : `${k.m === 'schreiben' || k.m === 'sprechen' ? `<span class="acc-note">${esc(t.manualPaper)}</span> ` : ''}<button class="acc-link" data-act="manual" data-id="${esc(k.id)}">${esc(t.manualBtn)}</button>`}</p>`}
            ${formatCard(t, plan, k, selDay)}
            ${steps.length ? `<details class="acc-howto"${r ? '' : ' open'}><summary>${esc(t.howTo)}</summary><ol>${steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>` : ''}</div>`; }).join('');
    }
    const pr = day.review ? null : LernplanCore.dayProgress(day, pd), pct = pr && pr.total ? Math.round(pr.done / pr.total * 100) : (st === 'done' ? 100 : 0);
    const dueRevCount = window.Progress ? Progress.reviewDueCount() : 0;
    const reviewCardHtml = `
      <div class="acc-card acc-review-plan-banner" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;background:linear-gradient(135deg,rgba(99,102,241,0.08),rgba(59,130,246,0.06));border:1.5px solid #cbd5e1;border-radius:12px;padding:14px 18px;margin-bottom:16px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="width:42px;height:42px;border-radius:10px;background:#6366f1;color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;box-shadow:0 2px 6px rgba(99,102,241,0.3);">🔄</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;">
              <h3 style="margin:0;font-size:15px;font-weight:700;color:var(--text,#1e293b);">${esc(t.tileRev || 'Wiederholen (Spaced Repetition)')}</h3>
              ${dueRevCount > 0 ? `<span style="background:#ef4444;color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:12px;">${dueRevCount} fällig</span>` : `<span style="background:#10b981;color:#fff;font-size:11px;font-weight:600;padding:2px 8px;border-radius:12px;">Alles wiederholt ✓</span>`}
            </div>
            <p class="acc-note" style="margin:2px 0 0;font-size:12.5px;">
              ${dueRevCount > 0 ? (lang() === 'de' ? `Du hast ${dueRevCount} Übung(en) zur gezielten Wiederholung für dein Langzeitgedächtnis.` : lang() === 'es' ? `Tienes ${dueRevCount} ejercicio(s) pendientes de repaso espaciado.` : `You have ${dueRevCount} exercise(s) due for spaced repetition.`) : (lang() === 'de' ? 'Aktuell keine fälligen Wiederholungen. Absolvierte Übungen erscheinen hier automatisch zur Festigung.' : lang() === 'es' ? 'No hay repasos pendientes en este momento.' : 'No reviews due at the moment.')}
            </p>
          </div>
        </div>
        <div>
          <a href="wiederholen.html" class="acc-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;font-weight:600;font-size:13px;">
            <span>${dueRevCount > 0 ? (lang() === 'de' ? 'Jetzt wiederholen' : lang() === 'es' ? 'Repasar ahora' : 'Review now') : (lang() === 'de' ? 'Wiederholungen öffnen' : lang() === 'es' ? 'Ver repasos' : 'Open reviews')}</span>
            <span aria-hidden="true">›</span>
          </a>
        </div>
      </div>`;
    return `<h1>${esc(t.planTitle)}</h1><p class="acc-note" id="plSum">${esc(plan.minutes ? fmt(t.sumMin, { x: examLabel(plan.exam) + ' ' + plan.level, w: mname(plan.weak), p: plan.minutes, d: dayTxt(plan.start) }) : fmt(t.sum, { x: examLabel(plan.exam) + ' ' + plan.level, w: mname(plan.weak), p: plan.perDay, d: dayTxt(plan.start) }))}${plan.examDate ? esc(fmt(t.sumExam, { e: dayTxt(plan.examDate), n: Math.max(0, LernplanCore.daysUntil(plan.examDate)) })) : ''} · <button class="acc-link" data-act="newPlan">${esc(t.newPlan)}</button> · <button class="acc-link" data-act="ics">${esc(t.icsBtn)}</button></p>
      ${resultHint(t, plan)}
      ${finished ? `<p class="acc-ok">${esc(t.finished)}</p>` : `<p class="acc-note">${esc(fmt(t.todayIs, { n: Math.min(n, total) }))}</p>`}
      ${missed && !finished ? `<div class="acc-banner">${esc(fmt(t.missed, { n: missed }))} <button class="acc-link" data-act="gotoOpen" data-n="${firstOpen}">${esc(t.gotoOpen)}</button></div>` : ''}
      ${reviewCardHtml}
      <div class="acc-card" id="plDayDetail"><div class="pl-head"><div><h2>${esc(fmt(t.day, { n: selDay }))}</h2><small>${esc(dayTxt(LernplanCore.dateOf(plan.start, selDay)))}${day.review ? ' · ' + esc(t.reviewDay) : ''}</small></div>
        ${pr ? `<div class="pl-prog"><span class="acc-ring" style="--p:${pct}">${pct}%</span><b>${pr.done} / ${pr.total}</b><small>${esc(t.done)}</small></div>` : ''}</div>${det}</div>
      <div class="acc-card"><div class="pl-days" id="plDays">${plan.days.map((d, i) => `<button type="button" class="pl-day ${cls(states[i])}${d.n === selDay ? ' sel' : ''}" data-act="selDay" data-n="${d.n}" aria-label="${esc(fmt(t.day, { n: d.n }) + (d.review ? ': ' + t.reviewDay : ': ' + [...new Set((d.tasks || []).map(x => mname(x.m)))].join(', ')))}" title="${esc(d.review ? t.reviewDay : [...new Set((d.tasks || []).map(x => mname(x.m)))].join(', '))}">${d.n}${states[i] === 'done' ? '<i>✓</i>' : ''}${d.review ? '' : `<span class="pl-segs" aria-hidden="true">${(d.tasks || []).map(x => `<span class="pl-seg${x.pending ? ' pend' : ''}" data-m="${x.m}"${colorAttr(x.m)}></span>`).join('')}</span>`}</button>`).join('')}</div>
        <div class="pl-legend">${Object.keys(t.legend).map(k => `<span class="pl-key ${k}"></span>${esc(t.legend[k])}`).join(' ')}</div>
        <div class="pl-modleg" id="plModLeg">${[...new Set(plan.days.flatMap(d => (d.tasks || []).map(x => x.m)))].sort((a, b) => RankWidget.MODS.indexOf(a) - RankWidget.MODS.indexOf(b)).map(m => `<span class="pl-mod"><span class="pl-dot" data-m="${m}"${colorAttr(m)}></span>${esc(mname(m))}</span>`).join('')}</div></div>
      ${finaleHtml(t, plan, pd)}`;
  }
  const VIEWS = { konto: viewKonto, rabatte: viewRabatte, abos: viewAbos, tests: viewTests, plan: viewPlan };
  // ---------- Rahmen ----------
  function render() {
    const t = S(), plan = getPlan();
    document.getElementById('accCrumbs').innerHTML = `<a href="index.html">${esc(t.crumbHome)}</a> › <a href="#konto" data-tab="konto">${esc(t.konto)}</a>${tab !== 'konto' ? ' › ' + esc(tab === 'plan' && plan ? fmt(t.planOf, { x: examLabel(plan.exam) + ' ' + plan.level }) : t[tab]) : ''}`;
    const label = k => k === 'plan' && plan ? fmt(t.planOf, { x: examLabel(plan.exam) + ' ' + plan.level }) : t[k];
    document.getElementById('accNav').innerHTML = TABS.map(k => `<a href="#${k}" data-tab="${k}" class="${k === tab ? 'on' : ''}">${esc(label(k))}</a>`).join('') + `<button type="button" id="accLogout">${esc(t.logout)}</button>`;
    document.getElementById('accMain').innerHTML = VIEWS[tab](t);
    if (tab === 'plan' || tab === 'konto') { maybeFill(); if (tab === 'plan') maybeMocks(); }
  }
  function go(k) { tab = TABS.indexOf(k) >= 0 ? k : 'konto'; flash = ''; if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab); render(); window.scrollTo({ top: 0 }); }
  function createPlan() {
    const start = LernplanCore.iso(new Date());
    const avail = {}; Object.keys(wiz.avail).forEach(m => { const l = wiz.avail[m].filter(e => !isDone(e.id)); if (l.length) avail[m] = l; });
    const dUntil = examDays(), useDate = wiz.examDate && dUntil >= 0;
    const plan = LernplanCore.buildPlan({ exam: wiz.exam, level: wiz.level, rank: getRank(), weeks: wiz.weeks, days: useDate ? dUntil : undefined, minutes: wiz.minutes, examDate: useDate ? wiz.examDate : null, start, avail, expected: expectedFor(wiz.exam, wiz.avail) });
    plan.mocks = MocktestCore.buildMocks({ exam: wiz.exam, level: wiz.level, avail: wiz.avail, used: plan.days.flatMap(d => (d.tasks || []).map(x => x.id).filter(Boolean)), done: isDone, expected: plan.expected });
    setPlan(plan); selDay = null; selMock = null; wiz = { step: 1 }; if (window.track) track('lernplan_erstellt', { niveau: plan.level }); render();
  }
  function bind() {
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-tab]'); if (a && a.closest('#accMain, #accNav, #accCrumbs')) { e.preventDefault(); go(a.dataset.tab); return; }
      if (e.target.closest('#accLogout')) { Auth.logout().then(() => { window.location.href = 'index.html'; }); return; }
      const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act;
      if (act === 'saveName') { setKonto({ name: document.getElementById('accName').value.trim() }); flash = S().saved; render(); }
      else if (act === 'redeemCode') {
        const inp = document.getElementById('accCodeInput'), msgEl = document.getElementById('accCodeMsg');
        const code = inp ? inp.value.trim() : '';
        const l = lang();
        if (!code) { if (msgEl) { msgEl.hidden = false; msgEl.style.color = '#dc2626'; msgEl.textContent = l === 'de' ? 'Bitte Code eingeben.' : l === 'es' ? 'Ingresá un código.' : 'Please enter a code.'; } return; }
        b.disabled = true;
        Auth.redeemCode(code).then(async r => {
          b.disabled = false;
          if (r && r.ok) {
            state = await Auth.init();
            Auth.renderHeader(state);
            flash = (l === 'de' ? '✓ Code eingelöst: ' : l === 'es' ? '✓ Código canjeado: ' : '✓ Code redeemed: ') + r.product;
            render();
          } else {
            if (msgEl) {
              msgEl.hidden = false; msgEl.style.color = '#dc2626';
              msgEl.textContent = r && r.error === 'not_logged_in'
                ? (l === 'de' ? 'Bitte zuerst anmelden.' : 'Please log in first.')
                : (l === 'de' ? 'Code ungültig oder bereits eingelöst.' : l === 'es' ? 'Código inválido o ya utilizado.' : 'Invalid or already redeemed code.');
            }
          }
        });
      }
      else if (act === 'toggleDevMode') {
        const cur = window.Progress && Progress.isDevUnlimited && Progress.isDevUnlimited();
        if (window.Progress && Progress.setDevUnlimited) {
          Progress.setDevUnlimited(!cur);
        }
        render();
      }
      else if (act === 'selMock') { selMock = selMock === +b.dataset.n ? null : +b.dataset.n; render(); const d = document.getElementById('mockDetail'); if (d && d.scrollIntoView && window.innerWidth < 800) d.scrollIntoView({ block: 'center' }); }
      else if (act === 'selDay') {
        const clickedDay = +b.dataset.n;
        if (selDay === clickedDay) {
          const p = getPlan(), dayObj = p && p.days && p.days[clickedDay - 1];
          if (dayObj && dayObj.review) { window.location.href = 'wiederholen.html'; return; }
          const firstTask = dayObj && (dayObj.tasks || []).find(x => !x.pending && !isDone(x.id)) || (dayObj && (dayObj.tasks || []).find(x => !x.pending));
          if (firstTask && firstTask.id) { window.location.href = 'uebung.html?id=' + encodeURIComponent(firstTask.id); return; }
        }
        selMock = null; selDay = clickedDay; render();
        const d = document.getElementById('plDayDetail'); if (d && d.scrollIntoView) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      else if (act === 'gotoOpen') { selDay = +b.dataset.n; render(); }
      else if (act === 'newPlan') { if (window.confirm(S().confirmNew)) { setPlan(null); selDay = null; wiz = { step: 1 }; render(); } }
      else if (act === 'reviewMark') { const p = getPlan(); p.reviewDone = p.reviewDone || {}; p.reviewDone[selDay] = true; setPlan(p); render(); }
      else if (act === 'wzNext') {
        const E = ent();
        if (E.mode === 'products') { const sel = document.getElementById('wzProd'), v = sel ? sel.value.split('|') : [E.list[0].exam, E.list[0].level]; wiz.exam = v[0]; wiz.level = v[1]; }
        else { wiz.level = document.getElementById('wzLevel').value; wiz.exam = document.getElementById('wzExam').value; }
        wiz.loading = true; wiz.err = ''; render();
        DataLoader.load(wiz.exam, () => { wiz.loading = false; wiz.avail = availFor(wiz.exam, wiz.level); if (!Object.keys(wiz.avail).length) { wiz.err = S().noData; } else wiz.step = 2; render(); });
      }
      else if (act === 'rankPick') { rankDraft = RankWidget.pick(rankDraft, b.dataset.m); render(); }
      else if (act === 'rankReset') { rankDraft = []; render(); }
      else if (act === 'rankSave') { if (rankDraft.length === MODS().length) { setKonto({ rank: rankDraft.slice() }); rankEditing = false; rankDraft = []; flash = S().rankSaved; if (window.track) track('selbsteinschaetzung'); render(); } }
      else if (act === 'rankEdit') { rankEditing = true; rankDraft = []; render(); }
      else if (act === 'export') { const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'meine-daten-' + VerlaufCore.iso(new Date()) + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
      else if (act === 'manual') { const p = getPlan(); if (p) { p.manual = p.manual || {}; if (p.manual[b.dataset.id]) delete p.manual[b.dataset.id]; else p.manual[b.dataset.id] = { at: new Date().toISOString() }; setPlan(p); render(); } }
      else if (act === 'ics') { const p = getPlan(); if (p) { const blob = new Blob([icsFor(p, S())], { type: 'text/calendar;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lernplan-' + p.exam + '-' + p.level + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); } }
      else if (act === 'wzMin') { wiz.minutes = +b.dataset.n; render(); } else if (act === 'wzWeeks') { wiz.weeks = +b.dataset.n; render(); }
      else if (act === 'wzBack') { wiz.step = 1; render(); } else if (act === 'wzCreate') createPlan();
    });
    document.addEventListener('change', e => { if (e.target.id === 'wzDate') { wiz.examDate = e.target.value; render(); } if (e.target.id === 'wzLevel') { wiz.level = e.target.value; wiz.pre = false; wiz.exam = null; render(); } });
    window.addEventListener('hashchange', () => { const k = location.hash.replace('#', ''); if (TABS.indexOf(k) >= 0 && k !== tab) { tab = k; render(); } });
    document.addEventListener('i18n:applied', () => { render(); if (state) Auth.renderHeader(state); });
  }
  (async function init() {
    state = await Auth.init();
    if (!state.user) { window.location.href = 'login.html'; return; }
    // Vorgemerkte Zugangscodes aus login.html automatisch einlösen (z. B. ?code=TELC-B1-XXXX)
    try {
      const pendCodes = JSON.parse(localStorage.getItem('dexamio_pending_codes_v1') || 'null');
      if (Array.isArray(pendCodes) && pendCodes.length) {
        localStorage.removeItem('dexamio_pending_codes_v1');
        const redeemed = [];
        for (const c of pendCodes) {
          const res = await Auth.redeemCode(c);
          if (res && res.ok && res.product) redeemed.push(res.product);
        }
        if (redeemed.length) {
          state = await Auth.init();
          const l = lang();
          flash = (l === 'de' ? '✓ Zugang freigeschaltet: ' : l === 'es' ? '✓ Acceso activado: ' : '✓ Access unlocked: ') + redeemed.join(', ');
        }
      }
    } catch (e) {}
    // Reihenfolge, die im Anmeldefenster beim Konto-Erstellen angegeben wurde (js/rank-widget.js, login.html): übernehmen, wenn noch keine gespeichert ist
    try { const pend = JSON.parse(localStorage.getItem('nivelo_pending_rank_v1') || 'null'); if (pend) { if (!getRank() && RankWidget.valid(pend.rank)) setKonto({ rank: pend.rank }); localStorage.removeItem('nivelo_pending_rank_v1'); } } catch (e) { /* ohne Speicher: Abfrage im Konto */ }
    const h = location.hash.replace('#', ''); if (TABS.indexOf(h) >= 0) tab = h;
    bind(); render(); Auth.renderHeader(state);
    if (CFG.DEMO_MODE) { const p = document.getElementById('demoPanel'); if (p) { p.hidden = false; document.getElementById('demoUpgrade').addEventListener('click', async () => { Auth.demo.upgrade(); state = await Auth.init(); render(); });
      [['demoBuyTelc', 'telc-B1'], ['demoBuyGoethe', 'goethe-A2']].forEach(([id, prod]) => document.getElementById(id).addEventListener('click', async () => { Auth.demo.buy(prod); wiz = { step: 1 }; state = await Auth.init(); render(); })); } }
  })();
  window.Konto = { getPlan, setPlan, go, ics: () => icsFor(getPlan(), S()), exportData, refill: () => { fillTried = {}; maybeFill(); } };
})();
