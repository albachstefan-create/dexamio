/* Einstufung (Mini-Test, Prototyp): kostenlos, ohne Konto, 3 Stufen / 18 Fragen, adaptiv.
   Stufe 1: 6 Fragen gemischt A2 + B1 → Startniveau.  Stufe 2: 6 Fragen (4 Grammatik/Wortschatz + 1 Lesetext mit 2 Fragen) auf dem Startniveau → eine Stufe hoch/runter/gleich.
   Stufe 3: 6 Fragen auf dem neuen Niveau → Ergebnis «sicher» / «Grundlagen». Fragen kommen aus js/data/einstufung-pool.js (tools/einstufung-pool.js).
   Schwellen stehen in CFG. Keine offizielle Einstufung. Oberfläche: es/de/en (andere Sprachen zeigen Englisch). */
(function () {
  'use strict';
  const LV = ['A1', 'A2', 'B1', 'B2'];
  const CFG = { s1A2: 3, s1B1: 3, gram: 4, readQs: 2, up: 5, down: 2, sureRate: 0.75, basicRate: 0.5, key: 'nivelo_einstufung_v1' };
  const STR = {
    es: { planCal: 'Crear mi plan de estudio por calendario (Día 1, 2, 3 …)', planTitle: 'Tu plan de estudio', planStrong: 'Punto débil: {m}', planStrongD: 'En el test te fue mejor en {o}. Empezá por {m} en el nivel {l}.', planOpen: 'Abrir {m} {l}', planErr: 'Errores del test: {n} ejercicios', planErrD: 'Agregá los ejercicios donde fallaste a tu plan de repaso: aparecen como «hoy toca repasar».', planAdd: 'Agregar mis errores al plan de repaso ({n})', planAdded: 'Listo: {n} ejercicios agregados.', planAlready: 'Ya estaban en tu plan.', planGo: 'Ir al plan de repaso', planNoErr: 'Sin errores en el test: pasá al siguiente nivel o repetí el test más adelante.', planRhythm: 'Ritmo: 10–15 minutos por día — un ejercicio del punto débil y lo que toque repasar. Repetí el test en unas 4 semanas.', planGram: 'gramática y vocabulario', planRead: 'lectura', ext: 'primeras bases de {l}', eyebrow: 'Test de nivel · gratis', title: '¿Qué nivel de alemán tenés?', lead: 'Un minitest de unos 10–12 minutos, sin cuenta y sin costo. Las preguntas se adaptan a tus respuestas: si te va bien, suben de nivel; si no, bajan.',
      b1: '18 preguntas en 3 etapas: gramática, vocabulario y una lectura corta.', b2: 'Podés responder «No sé» en cualquier pregunta (mejor que adivinar: el resultado es más exacto).', b3: 'No hay corrección durante el test; al final ves tu nivel y tus errores con explicación.',
      official: 'Es una estimación orientativa, no una certificación oficial.', start: 'Empezar el test', q: 'Pregunta {n} de {m}', idk: 'No sé', result: 'Tu nivel estimado', sure: 'seguro', basic: 'bases', startBand: 'inicio',
      next: 'Próxima meta: {l}', top: 'Ya estás en el nivel más alto de la plataforma.', prof: 'Tu perfil', gram: 'Gramática y vocabulario', read: 'Lectura', of: '{c} de {t} correctas', rec: 'Dónde seguir', recText: 'Empezá con «Vocabulario y gramática» de tu nivel:', open: 'Abrir ejercicios {l}',
      review: 'Ver mis errores', hide: 'Ocultar errores', yours: 'Tu respuesta', correct: 'Correcta', none: 'Sin respuesta («No sé»)', again: 'Repetir el test', allOk: '¡Sin errores!', saved: 'Resultado guardado en este navegador.', stage: 'Etapa {s} de 3' },
    de: { planCal: 'Meinen Lernplan nach Kalender erstellen (Tag 1, 2, 3 …)', planTitle: 'Dein Lernplan', planStrong: 'Schwerpunkt: {m}', planStrongD: 'Im Test lief es bei {o} besser. Beginne mit {m} auf Niveau {l}.', planOpen: '{m} {l} öffnen', planErr: 'Fehler aus dem Test: {n} Übungen', planErrD: 'Nimm die Übungen, bei denen du Fehler gemacht hast, in deinen Wiederholungsplan auf: Sie erscheinen als «heute fällig».', planAdd: 'Meine Fehler in den Wiederholungsplan aufnehmen ({n})', planAdded: 'Erledigt: {n} Übungen aufgenommen.', planAlready: 'Waren schon in deinem Plan.', planGo: 'Zum Wiederholungsplan', planNoErr: 'Keine Fehler im Test: Gehe zum nächsten Niveau oder wiederhole den Test später.', planRhythm: 'Rhythmus: 10–15 Minuten pro Tag – eine Übung zum Schwerpunkt und das, was zum Wiederholen fällig ist. Wiederhole den Test in etwa 4 Wochen.', planGram: 'Grammatik und Wortschatz', planRead: 'Lesen', ext: 'erste Grundlagen von {l}', eyebrow: 'Einstufungstest · kostenlos', title: 'Welches Deutschniveau hast du?', lead: 'Ein Mini-Test von etwa 10–12 Minuten, ohne Konto und kostenlos. Die Fragen passen sich deinen Antworten an: Läuft es gut, werden sie schwerer, sonst leichter.',
      b1: '18 Fragen in 3 Stufen: Grammatik, Wortschatz und ein kurzer Lesetext.', b2: 'Bei jeder Frage kannst du «Ich weiß nicht» wählen (besser als raten – das Ergebnis wird genauer).', b3: 'Während des Tests gibt es keine Korrektur; am Ende siehst du dein Niveau und deine Fehler mit Erklärung.',
      official: 'Das ist eine Orientierung, keine offizielle Einstufung.', start: 'Test starten', q: 'Frage {n} von {m}', idk: 'Ich weiß nicht', result: 'Dein geschätztes Niveau', sure: 'sicher', basic: 'Grundlagen', startBand: 'Einstieg',
      next: 'Nächstes Ziel: {l}', top: 'Du bist schon auf dem höchsten Niveau der Plattform.', prof: 'Dein Profil', gram: 'Grammatik und Wortschatz', read: 'Lesen', of: '{c} von {t} richtig', rec: 'Wo es weitergeht', recText: 'Beginne mit «Wortschatz & Grammatik» auf deinem Niveau:', open: 'Übungen {l} öffnen',
      review: 'Meine Fehler ansehen', hide: 'Fehler ausblenden', yours: 'Deine Antwort', correct: 'Richtig', none: 'Keine Antwort («Ich weiß nicht»)', again: 'Test wiederholen', allOk: 'Keine Fehler!', saved: 'Ergebnis in diesem Browser gespeichert.', stage: 'Stufe {s} von 3' },
    en: { planCal: 'Create my study plan by calendar (day 1, 2, 3 …)', planTitle: 'Your study plan', planStrong: 'Focus: {m}', planStrongD: 'You did better on {o} in the test. Start with {m} at level {l}.', planOpen: 'Open {m} {l}', planErr: 'Mistakes from the test: {n} exercises', planErrD: 'Add the exercises where you made mistakes to your review plan: they show up as “due today”.', planAdd: 'Add my mistakes to the review plan ({n})', planAdded: 'Done: {n} exercises added.', planAlready: 'Already in your plan.', planGo: 'Go to the review plan', planNoErr: 'No mistakes in the test: move on to the next level or repeat the test later.', planRhythm: 'Rhythm: 10–15 minutes a day — one exercise on your focus area plus whatever is due for review. Repeat the test in about 4 weeks.', planGram: 'grammar and vocabulary', planRead: 'reading', ext: 'first basics of {l}', eyebrow: 'Level check · free', title: 'What is your German level?', lead: 'A mini test of about 10–12 minutes, free and without an account. The questions adapt to your answers: if you do well they get harder, otherwise easier.',
      b1: '18 questions in 3 stages: grammar, vocabulary and one short reading text.', b2: 'You can answer “I don’t know” to any question (better than guessing – the result is more accurate).', b3: 'There is no feedback during the test; at the end you see your level and your mistakes with explanations.',
      official: 'This is a rough guide, not an official placement.', start: 'Start the test', q: 'Question {n} of {m}', idk: 'I don’t know', result: 'Your estimated level', sure: 'solid', basic: 'basics', startBand: 'beginner',
      next: 'Next goal: {l}', top: 'You are already at the highest level on the platform.', prof: 'Your profile', gram: 'Grammar and vocabulary', read: 'Reading', of: '{c} of {t} correct', rec: 'Where to continue', recText: 'Start with “Vocabulary & grammar” at your level:', open: 'Open {l} exercises',
      review: 'Show my mistakes', hide: 'Hide mistakes', yours: 'Your answer', correct: 'Correct', none: 'No answer (“I don’t know”)', again: 'Take the test again', allOk: 'No mistakes!', saved: 'Result saved in this browser.', stage: 'Stage {s} of 3' } };
  const REC = { A1: ['telc', 'A1'], A2: ['goethe', 'A2'], B1: ['goethe', 'B1'], B2: ['goethe', 'B2'] };
  const POOL = window.EINSTUFUNG_POOL || {};
  const mount = () => document.getElementById('einMount');
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const S = () => STR[lang()] || STR.en;
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  // ---------- Entscheidungslogik (rein, testbar) ----------
  const startLevel = s1 => s1 <= 1 ? 0 : s1 <= 3 ? 1 : s1 <= 5 ? 2 : 3;                   // Index in LV
  const stepLevel = (L, r) => r >= CFG.up ? Math.min(L + 1, 3) : r <= CFG.down ? Math.max(L - 1, 0) : L;
  // Ergebnis aus ALLEN beantworteten Fragen je Niveau: «sicher» = höchstes Niveau mit ≥ 75 % richtig (mind. 3 Fragen); «Grundlagen» = höchstes Niveau mit ≥ 50 %.
  function estimate(answers) {
    const per = LV.map(() => ({ c: 0, t: 0 })); answers.forEach(a => { const i = LV.indexOf(a.lv); per[i].t++; if (a.ok) per[i].c++; });
    const rate = i => per[i].t >= 3 ? per[i].c / per[i].t : -1; let sure = -1, basic = -1;
    LV.forEach((_, i) => { if (rate(i) >= CFG.sureRate) sure = i; if (rate(i) >= CFG.basicRate) basic = i; });
    if (sure >= 0) return { lv: LV[sure], band: 'sure', ext: basic > sure ? LV[basic] : (sure < 3 && rate(sure + 1) >= CFG.basicRate ? LV[sure + 1] : '') };
    if (basic >= 0) return { lv: LV[basic], band: 'basic', ext: '' };
    return { lv: 'A1', band: 'start', ext: '' };
  }
  // ---------- Fragen ziehen ----------
  function make(src, lv, kind, stage, rnd, text) {
    const idx = src.o.map((_, i) => i); const order = src.fix ? idx : shuffle(idx, rnd);
    return { id: src.id, lv, kind, stage, instr: src.instr, q: src.q, text: text || '', o: order.map(i => src.o[i]), c: order.indexOf(src.c), ex: src.ex, x: src.x };
  }
  function takeG(st, lv, n, stage) {
    const pool = (POOL[lv] || { g: [] }).g.filter(x => !st.used.has(x.id.split('#')[0]) && !st.usedQ.has(x.id));
    const pick = shuffle(pool, st.rnd).slice(0, n);
    return pick.map(x => { st.used.add(x.id.split('#')[0]); st.usedQ.add(x.id); return make(x, lv, 'g', stage, st.rnd); });
  }
  function takeR(st, lv, stage) {
    const texts = (POOL[lv] || { r: [] }).r.filter(t => !st.used.has(t.id)); const t = shuffle(texts, st.rnd)[0] || (POOL[lv].r[0]);
    st.used.add(t.id); return shuffle(t.items, st.rnd).slice(0, CFG.readQs).map(it => make(it, lv, 'r', stage, st.rnd, t.text));
  }
  const block = (st, lvIdx, stage) => takeG(st, LV[lvIdx], CFG.gram, stage).concat(takeR(st, LV[lvIdx], stage));
  function newState(rnd) {
    const st = { rnd: rnd || Math.random, used: new Set(), usedQ: new Set(), stage: 1, i: 0, answers: [], screen: 'intro', level: null, review: false };
    st.qs = shuffle(takeG(st, 'A2', CFG.s1A2, 1).concat(takeG(st, 'B1', CFG.s1B1, 1)), st.rnd); return st;
  }
  const stageAnswers = (st, s) => st.answers.filter(a => a.stage === s);
  const score = (st, s) => stageAnswers(st, s).filter(a => a.ok).length;
  function advance(st) {                                   // nach dem letzten Fragenblock einer Stufe die nächste Stufe aufbauen
    if (st.i < st.qs.length) return;
    if (st.stage === 1) { st.L = startLevel(score(st, 1)); st.stage = 2; st.qs = st.qs.concat(block(st, st.L, 2)); }
    else if (st.stage === 2) { st.L2 = stepLevel(st.L, score(st, 2)); st.stage = 3; st.qs = st.qs.concat(block(st, st.L2, 3)); }
    else { st.level = estimate(st.answers); st.screen = 'result'; save(st); if (window.track) track('einstufung_fertig', { niveau: st.level.lv }); }
  }
  function answer(st, choice) {
    const q = st.qs[st.i]; st.answers.push({ id: q.id, stage: q.stage, lv: q.lv, kind: q.kind, choice, ok: choice === q.c, q }); st.i++; advance(st);
  }
  // Lernplan aus dem Ergebnis: Schwerpunkt = schwächere Fähigkeit (bei Gleichstand Grammatik), Fehler als Wiederholungs-Vormerkungen, Rhythmus
  function plan(st) {
    const lv = st.level.lv, g = st.answers.filter(a => a.kind === 'g'), r = st.answers.filter(a => a.kind === 'r');
    const rate = a => a.length ? a.filter(x => x.ok).length / a.length : 1, rg = rate(g), rr = rate(r);
    const weak = rr < rg ? 'lesen' : 'wortschatz-grammatik', rec = REC[lv], seen = {}, errs = [];
    st.answers.filter(a => !a.ok && a.q && a.q.x).forEach(a => { const id = String(a.q.id).split('#')[0]; if (seen[id]) return; seen[id] = 1; const x = a.q.x; errs.push({ id, meta: { t: x[2], e: x[0], l: a.q.lv, m: x[1] } }); });
    return { level: lv, weak, exam: rec[0], examLevel: rec[1], errs: errs.slice(0, 8), rates: { g: rg, r: rr } };
  }
  function save(st) {
    try { const g = st.answers.filter(a => a.kind === 'g'), r = st.answers.filter(a => a.kind === 'r');
      localStorage.setItem(CFG.key, JSON.stringify({ ts: Date.now(), level: st.level.lv, band: st.level.band, s1: score(st, 1), s2: score(st, 2), s3: score(st, 3), g: [g.filter(a => a.ok).length, g.length], r: [r.filter(a => a.ok).length, r.length] })); } catch (e) { /* ohne Speicher: Ergebnis wird nur angezeigt */ }
  }
  // ---------- Darstellung ----------
  let ST = null;
  const exTxt = q => { const l = lang(); return (q.ex && (q.ex[l] || (l === 'es' ? q.ex.es : '') || q.ex.en || q.ex.de)) || ''; };
  function viewIntro(t) {
    return '<div class="ein-card"><div class="ein-eyebrow">' + esc(t.eyebrow) + '</div><h1>' + esc(t.title) + '</h1><p>' + esc(t.lead) + '</p><ul class="ein-list"><li>' + esc(t.b1) + '</li><li>' + esc(t.b2) + '</li><li>' + esc(t.b3) + '</li></ul><p class="ein-note">' + esc(t.official) + '</p><button class="ein-btn" data-act="start">' + esc(t.start) + '</button></div>';
  }
  function viewQ(t, st) {
    const q = st.qs[st.i], total = 18, n = st.i + 1;
    return '<div class="ein-card"><div class="ein-meta"><span>' + esc(fmt(t.q, { n, m: total })) + '</span><span>' + esc(fmt(t.stage, { s: q.stage })) + '</span></div><div class="ein-bar"><i style="width:' + Math.round(st.i / total * 100) + '%"></i></div>' +
      (q.instr ? '<div class="ein-instr">' + esc(q.instr) + '</div>' : '') + (q.text ? '<div class="ein-text">' + esc(q.text) + '</div>' : '') + '<div class="ein-q">' + esc(q.q) + '</div><div class="ein-opts">' +
      q.o.map((o, i) => '<button class="ein-opt" data-act="opt" data-i="' + i + '">' + esc(o) + '</button>').join('') + '<button class="ein-opt ein-opt--idk" data-act="opt" data-i="-1">' + esc(t.idk) + '</button></div></div>';
  }
  function viewPlan(t, st) {
    const p = plan(st), c = window.LEVELS_CONFIG || { label: {}, modules: {} };
    const mname = (c.modules && c.modules[p.weak]) || p.weak, other = p.weak === 'lesen' ? t.planGram : t.planRead, exam = (c.label && c.label[p.exam]) || p.exam;
    const open = 'modul.html?exam=' + p.exam + '&level=' + p.examLevel + '&module=' + p.weak;
    let h = '<div class="ein-plan"><b>' + esc(t.planTitle) + '</b><ol>';
    h += '<li><b>' + esc(fmt(t.planStrong, { m: mname })) + '</b><br>' + esc(fmt(t.planStrongD, { m: mname, o: other, l: p.level })) + '<br><a class="ein-btn ein-btn--ghost" data-plan="open" href="' + open + '">' + esc(fmt(t.planOpen, { m: exam + ' ' + mname, l: p.examLevel })) + '</a></li>';
    if (p.errs.length) {
      h += '<li><b>' + esc(fmt(t.planErr, { n: p.errs.length })) + '</b><br>' + esc(t.planErrD) + '<br>' +
        (st.seeded != null ? '<span class="ein-ok">' + esc(st.seeded > 0 ? fmt(t.planAdded, { n: st.seeded }) : t.planAlready) + '</span> <a data-plan="go" href="wiederholen.html">' + esc(t.planGo) + '</a>' : '<button class="ein-btn ein-btn--ghost" data-act="seed">' + esc(fmt(t.planAdd, { n: p.errs.length })) + '</button>') + '</li>';
    } else h += '<li>' + esc(t.planNoErr) + '</li>';
    return h + '<li>' + esc(t.planRhythm) + '<br><a class="ein-btn ein-btn--ghost" data-plan="cal" href="cuenta.html#plan">' + esc(t.planCal) + '</a></li></ol></div>';
  }
  function viewResult(t, st) {
    const lv = st.level.lv, band = st.level.band === 'sure' ? t.sure : st.level.band === 'basic' ? t.basic : t.startBand, idx = LV.indexOf(lv);
    const g = st.answers.filter(a => a.kind === 'g'), r = st.answers.filter(a => a.kind === 'r'), gc = g.filter(a => a.ok).length, rc = r.filter(a => a.ok).length;
    const bar = (c, n) => '<div class="ein-bar"><i style="width:' + (n ? Math.round(c / n * 100) : 0) + '%"></i></div>';
    const wrong = st.answers.filter(a => !a.ok), rec = REC[lv];
    const rev = st.review ? (wrong.length ? wrong.map(a => '<div class="ein-rev"><b>' + esc(a.q.q) + '</b><span class="ein-bad">' + esc(t.yours) + ': ' + esc(a.choice < 0 ? t.none : a.q.o[a.choice]) + '</span><br><span class="ein-ok">' + esc(t.correct) + ': ' + esc(a.q.o[a.q.c]) + '</span>' + (exTxt(a.q) ? '<br><span class="ein-note">' + esc(exTxt(a.q)) + '</span>' : '') + '</div>').join('') : '<p>' + esc(t.allOk) + '</p>') : '';
    return '<div class="ein-card"><div class="ein-eyebrow">' + esc(t.result) + '</div><div class="ein-level">' + esc(lv) + '</div><div class="ein-band">' + esc(band) + (st.level.ext ? ' · ' + esc(fmt(t.ext, { l: st.level.ext })) : '') + '</div><p>' + esc(idx < 3 ? fmt(t.next, { l: LV[idx + 1] }) : t.top) + '</p>' +
      '<div class="ein-prof"><b>' + esc(t.prof) + '</b><div>' + esc(t.gram) + ' · ' + esc(fmt(t.of, { c: gc, t: g.length })) + bar(gc, g.length) + '</div><div>' + esc(t.read) + ' · ' + esc(fmt(t.of, { c: rc, t: r.length })) + bar(rc, r.length) + '</div></div>' +
      viewPlan(t, st) + '<div class="ein-actions"><button class="ein-btn ein-btn--ghost" data-act="review">' + esc(st.review ? t.hide : t.review) + '</button><button class="ein-btn ein-btn--ghost" data-act="again">' + esc(t.again) + '</button></div>' + rev + '<p class="ein-note" style="margin-top:14px">' + esc(t.official) + ' ' + esc(t.saved) + '</p></div>';
  }
  function render() { const t = S(), el = mount(); if (!el || !ST) return; el.innerHTML = ST.screen === 'intro' ? viewIntro(t) : ST.screen === 'q' ? viewQ(t, ST) : viewResult(t, ST); if (el.firstChild && el.firstChild.scrollIntoView && ST.screen !== 'intro') window.scrollTo({ top: 0 }); }
  function init() {
    ST = newState(); render();
    mount().addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
      if (a === 'start') { ST.screen = 'q'; if (window.track) track('einstufung_start'); } else if (a === 'opt') { answer(ST, +b.dataset.i); } else if (a === 'review') { ST.review = !ST.review; } else if (a === 'seed') { ST.seeded = window.Progress && Progress.addReviewSeeds ? Progress.addReviewSeeds(plan(ST).errs, 'einstufung') : 0; if (window.track) track('einstufung_plan', { fehler: ST.seeded }); } else if (a === 'again') { ST = newState(); }
      render();
    });
    document.addEventListener('i18n:applied', render);
  }
  window.Einstufung = { CFG, LV, startLevel, stepLevel, estimate, newState, answer, score, plan };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
