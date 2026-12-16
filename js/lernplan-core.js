/* ============================================================
   LERNPLAN-CORE — Tagesplan nach Kalender (Tag 1, 2, 3 …), reine Funktionen ohne Seite (testbar).
   Ziele:
   · Beginn mit der Schwäche, aber ABWECHSELND: nie zweimal dasselbe Modul hintereinander (solange es mehr als ein Modul gibt).
     Beispiel: Schreiben → Grammatik → Sprachbausteine → Lesen → Hören → Sprechen → Schreiben …; die Schwäche kommt öfter dran (Gewicht 3), das zweitschwächste Modul Gewicht 2, die übrigen 1.
   · Jeder 7. Tag ist ein Wiederholungstag (fällige Übungen aus dem Wiederholungsplan, js/review-core.js).
   · Aufgaben je Tag: 1–4 (Zeit pro Tag). Jede Aufgabe ist eine konkrete, noch nicht gelöste Übung der gewählten Prüfung und des Niveaus.
   Reihenfolge: die Person ordnet beim Anlegen des Kontos selbst alle Module vom schwächsten zum stärksten (rank); der Plan folgt genau dieser Reihenfolge (nicht verfügbare Module werden ausgelassen).
   Ohne rank (nur noch für Tests/Altpläne): gewählte Schwäche (weak), Einstufungs-Profil (prof), sonst Standardreihenfolge.
   ============================================================ */
window.LernplanCore = (function () {
  const DEFAULT_ORDER = ['schreiben', 'wortschatz-grammatik', 'sprachbausteine', 'lesen', 'hoeren', 'sprechen'];
  const WEIGHTS = [3, 2];                                   // danach 1
  const DAY = 86400000;
  // Richtwerte in Minuten je Aufgabe (Brief schreiben dauert länger als eine Lückenübung); Tagesbudget in Minuten statt fester Aufgabenzahl
  const MINUTES = { schreiben: 30, sprechen: 20, lesen: 15, hoeren: 15, sprachbausteine: 10, 'wortschatz-grammatik': 10 };
  const minOf = m => MINUTES[m] || 15;
  // Teil für Teil: erst jeden Teil (group) einmal kennenlernen, dann gemischt weiter: [T1a, T2a, T3a, T1b, T2b, …] statt alle Aufgaben von Teil 1 zuerst
  function interleaveGroups(list) {
    const groups = [], by = {}; list.forEach(e => { const g = e.g || ''; if (!by[g]) { by[g] = []; groups.push(g); } by[g].push(e); });
    if (groups.length < 2) return list.slice();
    const out = []; for (let i = 0; groups.some(g => by[g][i]); i++) groups.forEach(g => { if (by[g][i]) out.push(by[g][i]); });
    return out;
  }
  function priority(avail, weak, prof) {
    const order = [], add = m => { if (avail.indexOf(m) >= 0 && order.indexOf(m) < 0) order.push(m); };
    add(weak || 'schreiben');
    if (prof) [['wortschatz-grammatik', prof.g], ['lesen', prof.r]].filter(x => x[1] != null).sort((a, b) => a[1] - b[1]).forEach(x => add(x[0]));
    DEFAULT_ORDER.forEach(add); avail.forEach(add);
    return order;
  }
  // Reihenfolge aus der Selbsteinschätzung der Person: rank = Module vom schwächsten zum stärksten; nicht verfügbare werden ausgelassen, nicht genannte hinten angehängt
  function priorityFromRank(avail, rank) {
    const order = [], add = m => { if (avail.indexOf(m) >= 0 && order.indexOf(m) < 0) order.push(m); };
    (rank || []).forEach(add); DEFAULT_ORDER.forEach(add); avail.forEach(add);
    return order;
  }
  // Reihenfolge der Aufgaben: gewichtetes Abwechseln («stride scheduling»); first = erste Runde in Prioritätsreihenfolge
  function sequence(order, n, remaining) {
    const w = order.map((m, i) => WEIGHTS[i] || 1), t = order.map((m, i) => i * 0.01), left = Object.assign({}, remaining || {}), out = [];
    for (let k = 0; k < n; k++) {
      let best = -1;
      for (let i = 0; i < order.length; i++) {
        if (left[order[i]] === 0) continue;
        // nie zweimal hintereinander, und (ab 3 Modulen) auch nicht schon innerhalb der letzten zwei Aufgaben — so entsteht kein Hin-und-Her zwischen nur zwei Modulen
        const recent = out.slice(-(order.filter(m => left[m] !== 0).length >= 3 ? 2 : 1));
        if (recent.indexOf(order[i]) >= 0 && order.some((m, j) => j !== i && left[m] !== 0 && recent.indexOf(m) < 0)) continue;
        if (best < 0 || t[i] < t[best]) best = i;
      }
      if (best < 0) break;
      out.push(order[best]); t[best] += 1 / w[best]; if (left[order[best]] != null) left[order[best]]--;
    }
    return out;
  }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const dateOf = (start, n) => { const d = parse(start); d.setDate(d.getDate() + n - 1); return iso(d); };
  // Tage bis zum Prüfungsdatum (yyyy-mm-dd), heute = 0; Planlänge daraus: mindestens 7, höchstens 84 Tage
  const daysUntil = (examDate, now) => Math.round((parse(examDate) - parse(iso(now || new Date()))) / DAY);
  const todayIndex = (start, now) => { const a = parse(start), b = parse(iso(now || new Date())); return Math.round((b - a) / DAY) + 1; };
  const isReviewDay = n => n % 7 === 0;
  // avail: { modul: [{id, title}] } (Reihenfolge = Reihenfolge im Pfad, nur noch nicht gelöste Übungen)
  // expected: Module, die die Prüfung vorsieht, zu denen es aber noch KEINE Übungen gibt (z. B. Hören, bis die Audios fertig sind). Sie bekommen Platzhalter-Aufgaben
  function isTeil1(ex) {
    return !!(ex && (ex.teil === 1 || /\bteil\s*1\b/i.test(String(ex.g || ex.group || ex.title || ''))));
  }
  // Sprechen Teil 1 (z. B. Sich vorstellen bei telc B1 / Goethe A1) kommt oft nur 1× im Datensatz vor,
  // soll im Lernplan aber mehrfach wiederholt werden (alle ~4 Sprechen-Einheiten, bis zu 3× extra).
  function expandSprechenTeil1(list) {
    if (!Array.isArray(list) || list.length <= 1) return list;
    const t1 = list.filter(isTeil1);
    if (!t1.length || t1.length === list.length) return list;
    const out = [];
    let extra = 0;
    for (let i = 0; i < list.length; i++) {
      out.push(list[i]);
      if (i > 0 && (i + 1) % 4 === 0 && extra < 3) {
        out.push(t1[extra % t1.length]);
        extra++;
      }
    }
    return out;
  }
  // {m, pending: true}, die später automatisch durch echte Übungen ersetzt werden (fillPending) — der Plan muss dafür nicht neu erstellt werden.
  function buildPlan(o) {
    const rawAvail = o.avail || {}, avail = Object.assign({}, rawAvail);
    if (Array.isArray(avail.sprechen) && avail.sprechen.length > 1) {
      avail.sprechen = expandSprechenTeil1(avail.sprechen);
    }
    const expected = (o.expected || []).filter(m => !(avail[m] && avail[m].length));
    const mods = Object.keys(avail).filter(m => avail[m].length).concat(expected), order = o.rank ? priorityFromRank(mods, o.rank) : priority(mods, o.weak, o.prof);
    const days = Math.max(7, Math.min(84, Math.round(o.days || (o.weeks || 4) * 7))), perDay = Math.max(1, Math.min(4, o.perDay || 2)), budget = o.minutes || 0;
    const workDays = days - Math.floor(days / 7), counts = {}; order.forEach(m => { if (expected.indexOf(m) < 0) counts[m] = avail[m].length; });   // Platzhalter-Module: unbegrenzt
    const seq = sequence(order, workDays * (budget ? 6 : perDay), counts), ptr = {}, list = [];
    for (let n = 1, k = 0; n <= days; n++) {
      if (isReviewDay(n)) { list.push({ n, review: true }); continue; }
      const tasks = [];
      // Tagesbudget in Minuten (Toleranz +5): mindestens eine Aufgabe; ohne Budget feste Zahl je Tag
      for (let j = 0, used = 0; k < seq.length && (budget ? (tasks.length === 0 || used + minOf(seq[k]) <= budget + 5) : j < perDay); j++, k++) {
        const m = seq[k]; used += minOf(m);
        if (expected.indexOf(m) >= 0) { tasks.push({ m, pending: true, min: minOf(m) }); continue; }
        const e = avail[m][ptr[m] = (ptr[m] || 0)]; ptr[m]++; tasks.push({ id: e.id, m, t: e.title, min: minOf(m) });
      }
      list.push({ n, tasks });
    }
    let last = list.length - 1; while (last >= 0 && (list[last].review || !(list[last].tasks || []).length)) last--;   // Tage nach der letzten Aufgabe (leere Tage, Wiederholungstage) weglassen
    if (list[last + 1] && list[last + 1].review) last++;   // ein Wiederholungstag direkt nach der letzten Aufgabe bleibt
    list.length = last + 1;
    return { v: 1, exam: o.exam, level: o.level, weak: order[0], rank: o.rank || null, order, perDay, minutes: budget || null, examDate: o.examDate || null, expected, weeks: Math.round(list.length / 7 * 10) / 10, start: o.start, days: list, reviewDone: {}, created: new Date().toISOString() };
  }
  // Platzhalter durch echte Übungen ersetzen, sobald es welche gibt: avail = { modul: [{id, title}] } (alle Übungen des Niveaus); schon im Plan vorkommende werden nicht doppelt vergeben.
  // Gibt die Zahl der ersetzten Platzhalter zurück (0 = nichts geändert).
  function fillPending(plan, avail) {
    const used = new Set(); plan.days.forEach(d => (d.tasks || []).forEach(t => { if (t.id) used.add(t.id); }));
    const ptr = {}; let n = 0;
    plan.days.forEach(d => (d.tasks || []).forEach(t => {
      if (!t.pending) return; const list = avail[t.m] || [];
      while ((ptr[t.m] || 0) < list.length && used.has(list[ptr[t.m] || 0].id)) ptr[t.m] = (ptr[t.m] || 0) + 1;
      const e = list[ptr[t.m] || 0]; if (!e) return;
      ptr[t.m] = (ptr[t.m] || 0) + 1; used.add(e.id); t.id = e.id; t.t = e.title; delete t.pending; n++;
    }));
    return n;
  }
  const realTasks = day => (day.tasks || []).filter(t => !t.pending);
  // Tagesstatus: review | done | today | missed | open  (Platzhalter zählen nicht: ein Tag nur mit Platzhaltern bleibt «open», nie «missed»)
  function dayState(plan, day, isDone, todayN) {
    if (day.review) return plan.reviewDone && plan.reviewDone[day.n] ? 'done' : (day.n === todayN ? 'review-today' : 'review');
    const real = realTasks(day), done = real.length > 0 && real.every(t => isDone(t.id));
    if (done) return 'done';
    if (!real.length) return 'open';
    return day.n === todayN ? 'today' : day.n < todayN ? 'missed' : 'open';
  }
  const dayMinutes = day => realTasks(day).reduce((a, t) => a + (t.min || minOf(t.m)), 0);
  const dayProgress = (day, isDone) => { if (day.review) return null; const real = realTasks(day); return { done: real.filter(t => isDone(t.id)).length, total: real.length, pending: (day.tasks || []).length - real.length }; };
  return { DEFAULT_ORDER, WEIGHTS, MINUTES, minOf, interleaveGroups, dayMinutes, priority, priorityFromRank, sequence, buildPlan, fillPending, dayState, dayProgress, dateOf, todayIndex, daysUntil, isReviewDay, iso };
})();
