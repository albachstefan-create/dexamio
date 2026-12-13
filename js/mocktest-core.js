/* ============================================================
   MOCKTEST-CORE — «Grand Finale» am Ende des Lernplans: vier komplette Mocktests am Stück mit Uhr, aus Übungen, die im Plan NICHT vorkommen. Reine Funktionen (testbar).
   · Ein Mocktest = je Prüfungsteil (Gruppe, z. B. «Lesen Teil 1») eine Übung, in der Reihenfolge Lesen → Sprachbausteine → Hören → Schreiben → Sprechen.
     Grammatik & Wortschatz ist Üben, kein Prüfungsteil und fehlt im Mocktest.
   · Die Übungen sind aus dem noch unbenutzten Rest gewählt (nicht im Plan, in keinem anderen Mocktest; bevorzugt nie gelöste), also ungesehen.
   · Freischaltung nach Fortschritt im Plan (Anteil erledigter Aufgaben): Mocktest 1 ab 1/3, 2 ab 1/2, 3 ab 3/4, 4 (Finale) bei allem erledigt.
   · Zeiten: Wo die Prüfungsanbieter die Dauer eines Prüfungsteils nennen, gilt sie (OFFICIAL, Minuten für den ganzen Teil, gleichmäßig auf die Übungen des Teils im Mocktest verteilt); sonst RICHTZEITEN je Übung (SECONDS).
     Quellen und Stand siehe OFFICIAL_SOURCES. Die Verteilung auf einzelne Teile (z. B. Lesen Teil 1/2/3) ist eine Annahme, nur die Gesamtdauer je Prüfungsteil ist angegeben.
   · Hören: Fehlt es noch (Audio folgt), steht in jedem Mocktest ein Platzhalter, der später durch eine ungesehene Hör-Übung ersetzt wird (fillMocks).
   ============================================================ */
window.MocktestCore = (function () {
  const UNLOCK = [1 / 3, 1 / 2, 3 / 4, 1];
  const ORDER = ['lesen', 'sprachbausteine', 'hoeren', 'schreiben', 'sprechen'];
  // Richtzeit in Sekunden je Teil (eine Übung)
  const SECONDS = { lesen: 900, sprachbausteine: 600, hoeren: 900, schreiben: 1800, sprechen: 600 };
  // Offizielle Dauer je Prüfungsteil in MINUTEN (ganzer Teil), je 'Prüfung|Niveau'. Stand 21.11.2026, siehe OFFICIAL_SOURCES.
  //   Nur eintragen, was ein Prüfungsanbieter (oder dessen Material) nennt. Fehlt ein Bereich, gilt die Richtzeit je Übung.
  const OFFICIAL = {
    'goethe|A2': { lesen: 30, hoeren: 30, schreiben: 30, sprechen: 15 },
    'goethe|B1': { lesen: 65, hoeren: 40, schreiben: 60, sprechen: 15 },
    'goethe|B2': { lesen: 65, hoeren: 40, schreiben: 75, sprechen: 15 },
    'oesd|B1': { lesen: 65, hoeren: 40, schreiben: 60 },                       // gleiche Prüfung wie Goethe-Zertifikat B1; Sprechen: nicht im gefundenen Auszug
    'telc|B1': { lesen: 70, sprachbausteine: 20, hoeren: 30, schreiben: 30, sprechen: 15 }   // Lesen + Sprachbausteine zusammen 90 Min.; Aufteilung 70/20 nach Verlagsangabe (Lesen «circa 70 Minuten»); mündlich ca. 15 Min. plus 20 Min. Vorbereitung
  };
  const OFFICIAL_SOURCES = {
    'goethe|A2': 'goethe.de, Goethe-Zertifikat A2, «Weitere Informationen» (Lesen, Hören, Schreiben je etwa 30 Min., Sprechen 15 Min.)',
    'goethe|B1': 'goethe.de, Goethe-Zertifikat B1, «Weitere Informationen» (Lesen 65, Schreiben 60, Hören 40, Sprechen etwa 15 Min.)',
    'goethe|B2': 'goethe.de, Goethe-Zertifikat B2, «Weitere Informationen» (Lesen 65, Schreiben 75, Hören etwa 40, Sprechen 15 Min.)',
    'oesd|B1': 'osd.at, Folder ÖSD Zertifikat B1 (Lesen 65, Hören ca. 40, Schreiben 60 Min.)',
    'telc|B1': 'telc-Prüfungsmaterial und Verlagsseiten (Klett, Hueber): Leseverstehen + Sprachbausteine 90, Hörverstehen 30, Schriftlicher Ausdruck 30, mündlich ca. 15 Min. + 20 Min. Vorbereitung — die telc-Seite selbst bitte gegenprüfen'
  };
  const officialMin = (exam, level, m) => (OFFICIAL[exam + '|' + level] || {})[m] || 0;
  const isOfficial = (exam, level, m) => officialMin(exam, level, m) > 0;
  const secOf = (exam, level, m) => SECONDS[m] || 600;       // Richtzeit je Übung (ohne offizielle Angabe)
  // avail: { modul: [{id, title, g}] } alle Übungen des Niveaus; used: Set von IDs (Plan); done: Funktion id → bereits gelöst; expected: Bereiche ohne Übungen (Platzhalter)
  function buildMocks(o) {
    const used = new Set(o.used || []), done = o.done || (() => false), count = o.count || 4, taken = new Set(), out = [];
    const parts = [];   // [{m, g, list:[freie Übungen]}] in Prüfungsreihenfolge
    ORDER.forEach(m => {
      const list = (o.avail[m] || []).filter(e => !used.has(e.id)), groups = [], by = {};
      list.forEach(e => { const g = e.g || ''; if (!by[g]) { by[g] = []; groups.push(g); } by[g].push(e); });
      groups.forEach(g => parts.push({ m, g, list: by[g].slice().sort((a, b) => (done(a.id) ? 1 : 0) - (done(b.id) ? 1 : 0)) }));   // nie gelöste zuerst, sonst Reihenfolge der Daten
    });
    for (let n = 1; n <= count; n++) {
      const tasks = [];
      parts.forEach(p => { const e = p.list.find(x => !taken.has(x.id)); if (e) { taken.add(e.id); tasks.push({ id: e.id, m: p.m, g: p.g, t: e.title, sec: secOf(o.exam, o.level, p.m) }); } });
      (o.expected || []).filter(m => ORDER.indexOf(m) >= 0 && !(o.avail[m] && o.avail[m].length)).forEach(m => tasks.push({ m, pending: true, sec: secOf(o.exam, o.level, m) }));
      tasks.sort((a, b) => ORDER.indexOf(a.m) - ORDER.indexOf(b.m));
      // Offizielle Dauer des Prüfungsteils gleichmäßig auf seine Übungen im Mocktest verteilen
      ORDER.forEach(m => { const mine = tasks.filter(t => t.m === m && !t.pending), om = officialMin(o.exam, o.level, m); if (om && mine.length) mine.forEach(t => { t.sec = Math.round(om * 60 / mine.length); t.official = true; }); });
      const present = [...new Set(tasks.filter(t => !t.pending).map(t => t.m))];
      out.push({ n, unlock: UNLOCK[n - 1], tasks, result: null, official: present.length > 0 && present.every(m => isOfficial(o.exam, o.level, m)) });
    }
    return out.filter(mk => mk.tasks.some(t => !t.pending));
  }
  // Hören-Platzhalter in den Mocktests durch ungesehene Übungen ersetzen (nicht im Plan, nicht in einem anderen Mocktest); Rückgabe: Zahl der ersetzten
  function fillMocks(plan, avail) {
    const used = new Set(); plan.days.forEach(d => (d.tasks || []).forEach(t => { if (t.id) used.add(t.id); })); (plan.mocks || []).forEach(mk => mk.tasks.forEach(t => { if (t.id) used.add(t.id); }));
    let n = 0;
    (plan.mocks || []).forEach(mk => mk.tasks.forEach(t => {
      if (!t.pending) return; const e = (avail[t.m] || []).find(x => !used.has(x.id)); if (!e) return;
      used.add(e.id); t.id = e.id; t.t = e.title; t.g = e.g || ''; delete t.pending; n++;
    }));
    return n;
  }
  // Anteil erledigter Aufgaben im Plan (nur echte Aufgaben, Platzhalter zählen nicht); isDone: id → bool
  function ratioDone(plan, isDone) {
    let total = 0, done = 0; plan.days.forEach(d => (d.tasks || []).forEach(t => { if (t.pending) return; total++; if (isDone(t.id)) done++; }));
    return total ? done / total : 0;
  }
  const unlocked = (mock, ratio) => ratio + 1e-9 >= mock.unlock;
  const totalSeconds = mock => mock.tasks.filter(t => !t.pending).reduce((a, t) => a + t.sec, 0);
  return { UNLOCK, ORDER, SECONDS, OFFICIAL, OFFICIAL_SOURCES, officialMin, secOf, isOfficial, buildMocks, fillMocks, ratioDone, unlocked, totalSeconds };
})();
