/* ============================================================
   MOCKTEST (mocktest.html) — Ablauf eines kompletten Mocktests am Stück mit Uhr («Grand Finale» des Lernplans).
   Aufruf: mocktest.html?exam=telc&level=B1&n=1&ids=id1,id2,…  (die Übungen wählt der Lernplan, js/mocktest-core.js).
   Ablauf wie der digitale Prüfungsmodus (js/exam-mode.js, runDigital): eine Übung nach der anderen, Uhr je Teil (Richtzeit, NICHT die offizielle Prüfungszeit), kein Zurück,
   keine Lösungen bis zum Ende; bei Zeitablauf oder «Teil abgeben» ruft der Ablauf finish() der Engine auf. Am Ende: Ergebnis je Teil (Punkte, wo die Engine bewertet; Schreiben/Sprechen
   zur Selbstbewertung), Gesamtzeit und die Lösungen/Erklärungen je Teil. Jede bewertete Übung geht über Progress.recordGraded in Verlauf und Wiederholungsplan.
   Das Ergebnis wird im Lernplan gespeichert (nivelo_lernplan_v1[Nutzer].mocks[n-1].result).
   Test-Hooks: window.__mtSeconds (Sekunden je Teil), window.__mtPauseMs (Pause zwischen den Teilen, Standard 1800 ms).
   Texte de/en/es (andere Sprachen zeigen Englisch).
   ============================================================ */
(function () {
  'use strict';
  const STR = {
    de: { title: 'Mocktest {n}', finale: 'Grand Finale', parts: 'Bestandteile', part: 'Teil', time: 'Richtzeit', total: 'Gesamt', rules: 'So läuft es ab', r1: 'Alle Teile hintereinander, am Stück – ohne Zurück.', r2: 'Jeder Teil hat eine Uhr. Läuft sie ab, geht es automatisch weiter; du kannst auch früher abgeben.', r3: 'Lösungen und Erklärungen siehst du erst am Ende.', r4: 'Es sind Übungen, die in deinem Plan nicht vorkamen.', note: 'Die Zeiten sind Richtzeiten, nicht die offiziellen Prüfungszeiten.', noteOff: 'Die Dauer jedes Prüfungsteils entspricht der Angabe des Prüfungsanbieters; die Aufteilung auf die einzelnen Teile ist geschätzt.', start: 'Mocktest starten', abort: 'Abbrechen', confirmAbort: 'Mocktest wirklich abbrechen? Das Ergebnis geht verloren.', task: 'Teil {k} von {n}', submit: 'Teil abgeben', submitLast: 'Mocktest abgeben', confirm: 'Teil jetzt abgeben? Es bleiben noch {t}.', elapsed: 'Gesamtzeit', timeup: 'Zeit abgelaufen.', handed: 'Teil abgegeben.', nextIn: 'Weiter mit Teil {k} von {n}: {label}', soonH: 'Hören: folgt (Audio) – dieser Teil fehlt noch.', result: 'Ergebnis', col: { part: 'Teil', points: 'Punkte', used: 'Zeit genutzt / Richtzeit', end: 'Ende' }, self: 'Selbstbewertung', ended: { timeup: 'Zeit', submit: 'abgegeben' }, scored: 'Bewertete Teile', totalTime: 'Gesamtzeit', review: 'Lösungen und Erklärungen', back: 'Zurück zum Lernplan', retry: 'Noch einmal starten', noData: 'Dieser Mocktest konnte nicht geladen werden (Übungen fehlen).', saved: 'Ergebnis im Lernplan gespeichert.' },
    en: { title: 'Mock test {n}', finale: 'Grand finale', parts: 'Parts', part: 'Part', time: 'Guide time', total: 'Total', rules: 'How it works', r1: 'All parts one after another, in one sitting – no going back.', r2: 'Each part has a clock. When it runs out you move on automatically; you can also hand in early.', r3: 'You only see solutions and explanations at the end.', r4: 'These are exercises that did not appear in your plan.', note: 'The times are guide times, not the official exam times.', noteOff: 'The length of each exam part follows the exam provider’s information; the split between individual parts is estimated.', start: 'Start mock test', abort: 'Cancel', confirmAbort: 'Really cancel the mock test? The result will be lost.', task: 'Part {k} of {n}', submit: 'Hand in part', submitLast: 'Hand in mock test', confirm: 'Hand in this part now? {t} left.', elapsed: 'Total time', timeup: 'Time is up.', handed: 'Part handed in.', nextIn: 'Next: part {k} of {n}: {label}', soonH: 'Listening: coming (audio) – this part is still missing.', result: 'Result', col: { part: 'Part', points: 'Points', used: 'Time used / guide time', end: 'End' }, self: 'Self-assessment', ended: { timeup: 'time', submit: 'handed in' }, scored: 'Scored parts', totalTime: 'Total time', review: 'Solutions and explanations', back: 'Back to the study plan', retry: 'Start again', noData: 'This mock test could not be loaded (exercises missing).', saved: 'Result saved in your study plan.' },
    es: { title: 'Mocktest {n}', finale: 'Gran final', parts: 'Partes', part: 'Parte', time: 'Tiempo orientativo', total: 'Total', rules: 'Cómo funciona', r1: 'Todas las partes seguidas, de una vez, sin volver atrás.', r2: 'Cada parte tiene un reloj. Cuando termina, pasás automáticamente a la siguiente; también podés entregar antes.', r3: 'Las soluciones y explicaciones las ves recién al final.', r4: 'Son ejercicios que no aparecieron en tu plan.', note: 'Los tiempos son orientativos, no los tiempos oficiales del examen.', noteOff: 'La duración de cada parte del examen sigue lo que indica el organizador; el reparto entre las partes individuales es estimado.', start: 'Empezar el mocktest', abort: 'Cancelar', confirmAbort: '¿Cancelar el mocktest? Se pierde el resultado.', task: 'Parte {k} de {n}', submit: 'Entregar parte', submitLast: 'Entregar mocktest', confirm: '¿Entregar esta parte ahora? Quedan {t}.', elapsed: 'Tiempo total', timeup: 'Se acabó el tiempo.', handed: 'Parte entregada.', nextIn: 'Sigue la parte {k} de {n}: {label}', soonH: 'Comprensión auditiva: próximamente (audio) – esta parte todavía falta.', result: 'Resultado', col: { part: 'Parte', points: 'Puntos', used: 'Tiempo usado / orientativo', end: 'Fin' }, self: 'Autoevaluación', ended: { timeup: 'tiempo', submit: 'entregada' }, scored: 'Partes evaluadas', totalTime: 'Tiempo total', review: 'Soluciones y explicaciones', back: 'Volver al plan de estudio', retry: 'Empezar de nuevo', noData: 'No se pudo cargar este mocktest (faltan ejercicios).', saved: 'Resultado guardado en tu plan de estudio.' }
  };
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const S = () => STR[lang()] || STR.en;
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o && o[k] != null ? o[k] : ''));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const mmss = sec => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };
  const Q = new URLSearchParams(location.search), exam = Q.get('exam'), level = Q.get('level'), N = +Q.get('n') || 1, ids = (Q.get('ids') || '').split(',').filter(Boolean), secsQ = (Q.get('secs') || '').split(',').map(Number);
  const mname = m => (window.LEVELS_CONFIG && LEVELS_CONFIG.modules && LEVELS_CONFIG.modules[m]) || m;
  const CSS = '.xm-bar{position:sticky;top:0;z-index:30;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:var(--surface,#fff);border-bottom:2px solid var(--accent,#2563eb);padding:10px 16px;box-shadow:0 2px 8px rgba(0,0,0,.06)}' +
    '.xm-clock{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums}.xm-clock.xm-low{color:#c62828}.xm-sub{font-size:14px;color:var(--ink-secondary,#555)}' +
    '.xm-pane{margin:0 auto}.xm-pane[hidden]{display:none}.xm-pane #checkBtn,.xm-pane #resetBtn,.xm-pane #solutionBtn,.xm-pane #factBtn,.xm-pane #progressNote{display:none!important}' +
    '.xm-wrap{max-width:var(--max,960px);margin:14px auto 56px;padding:0 24px;box-sizing:border-box}.xm-box{border:1px solid var(--border,#ddd);border-radius:12px;padding:16px 18px;margin:14px 0;background:var(--surface,#fff)}' +
    '.xm-table{border-collapse:collapse;width:100%}.xm-table th,.xm-table td{border-bottom:1px solid var(--border,#ddd);padding:8px 6px;text-align:left}.xm-big{font-size:34px;font-weight:700}' +
    '.xm-dots{display:flex;gap:6px}.xm-dot{width:12px;height:12px;border-radius:50%;background:#d0d4dc}.xm-dot.on{background:var(--accent,#2563eb)}.xm-dot.cur{outline:2px solid var(--accent,#2563eb);outline-offset:2px}' +
    '.xm-dseq .results{display:none!important}.xm-dseq #timerBar{display:none!important}.xm-rev h3{margin:22px 0 4px;font-size:16px}.xm-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}';
  (async function () {
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const mount = document.getElementById('mtMount'), back = 'cuenta.html#plan', t = () => S();
    const state = await Auth.init(); Auth.renderHeader(state);
    if (!state.user) { location.href = 'login.html'; return; }
    mount.innerHTML = '<div class="xm-wrap"><div class="xm-box">…</div></div>';
    DataLoader.load(exam, start);
    function start() {
      const byId = {}; (window.EXERCISES || []).forEach(e => { byId[e.id] = e; });
      const picks = ids.map((id, i) => ({ ex: byId[id], i })).filter(x => x.ex && x.ex.title !== undefined).map(({ ex, i }) => ({ ex, m: ex.module, label: mname(ex.module) + (ex.group ? ' · ' + String(ex.group).replace(/^[^·]*·\s*/, '').slice(0, 60) : ''), sec: window.__mtSeconds > 0 ? +window.__mtSeconds : (secsQ[i] > 0 ? secsQ[i] : MocktestCore.secOf(exam, level, ex.module)) }));
      if (!picks.length) { mount.innerHTML = '<div class="xm-wrap"><div class="xm-box">' + esc(t().noData) + ' <a href="' + back + '">' + esc(t().back) + '</a></div></div>'; return; }
      document.title = fmt(t().title, { n: N }) + ' — Dexamio';
      intro(picks);
    }
    function intro(picks) {
      const T = t(), total = picks.reduce((a, p) => a + p.sec, 0), fin = N === 4;
      mount.innerHTML = '<div class="xm-wrap"><div class="xm-box"><h1 style="margin:0 0 6px;font-size:26px;">🏁 ' + esc(fmt(T.title, { n: N })) + (fin ? ' · ' + esc(T.finale) : '') + '</h1>' +
        '<h2 style="font-size:16px;margin:14px 0 6px;">' + esc(T.rules) + '</h2><ul><li>' + [T.r1, T.r2, T.r3, T.r4].map(esc).join('</li><li>') + '</li></ul>' +
        '<h2 style="font-size:16px;margin:14px 0 6px;">' + esc(T.parts) + '</h2><table class="xm-table"><thead><tr><th>' + esc(T.part) + '</th><th>' + esc(T.time) + '</th></tr></thead><tbody>' +
        picks.map((p, i) => '<tr><td>' + (i + 1) + '. ' + esc(p.label) + '<br><span class="xm-sub">' + esc(p.ex.title) + '</span></td><td>' + mmss(p.sec) + '</td></tr>').join('') +
        '<tr><td><b>' + esc(T.total) + '</b></td><td><b>' + mmss(total) + '</b></td></tr></tbody></table><p class="xm-sub">' + esc(Q.get('off') === '1' ? T.noteOff : T.note) + '</p>' +
        '<div class="xm-actions"><button class="btn-check" id="mtStart">' + esc(T.start) + '</button> <a class="btn-reset" style="text-decoration:none;display:inline-block;" href="' + back + '">' + esc(T.abort) + '</a></div></div></div>';
      document.getElementById('mtStart').addEventListener('click', () => run(picks));
    }
    function run(picks) {
      const T = t(), t0 = Date.now(), n = picks.length, done = [], results = {}, pause = window.__mtPauseMs != null ? +window.__mtPauseMs : 1800;
      let k = -1, cur = null, iv = null, nextT = null, ended = true, aborted = false;
      const $ = id => document.getElementById(id);
      const onGraded = ev => { const d = ev.detail || {}; if (cur && cur.pick.ex.id === d.id) { results[d.id] = { c: d.correct, t: d.total }; try { Progress.recordGraded(d.id, d.correct, d.total, { t: cur.pick.ex.title, e: exam, l: level, m: cur.pick.m }); } catch (e) { /* Protokoll darf den Test nicht stoppen */ } } };
      document.addEventListener('exercise:graded', onGraded);
      const left = () => cur ? Math.max(0, Math.ceil((cur.endAt - Date.now()) / 1000)) : 0;
      function bar() {
        const p = picks[k], last = k === n - 1;
        return '<div class="xm-bar"><div><div class="xm-clock" id="mtClock">' + mmss(cur.secs) + '</div><div class="xm-sub">' + esc(T.time) + '</div></div>' +
          '<div><b>' + esc(fmt(T.task, { k: k + 1, n })) + '</b> · ' + esc(p.label) + '<div class="xm-dots" style="margin-top:6px;">' + picks.map((q, i) => '<span class="xm-dot' + (i < k ? ' on' : '') + (i === k ? ' cur' : '') + '"></span>').join('') + '</div></div>' +
          '<div class="xm-sub">' + esc(T.elapsed) + ': <span id="mtElapsed">00:00</span></div>' +
          '<div><button class="btn-check" id="mtSubmit">' + esc(last ? T.submitLast : T.submit) + '</button> <button class="btn-reset" id="mtAbort">' + esc(T.abort) + '</button></div></div>';
      }
      function abortAll() { aborted = true; clearInterval(iv); clearTimeout(nextT); document.removeEventListener('exercise:graded', onGraded); }
      function wireAbort() { const b = $('mtAbort'); if (b) b.addEventListener('click', () => { if (confirm(T.confirmAbort)) { abortAll(); location.href = back; } }); }
      function next() {
        if (aborted) return;
        k++; if (k >= n) return finishAll();
        const p = picks[k], eng = window.getEngine(p.ex.type), ex = JSON.parse(JSON.stringify(p.ex)); delete ex.timerSec;   // keine Engine-Uhr: die Uhr gehört dem Mocktest
        cur = { pick: p, secs: p.sec };
        mount.innerHTML = bar() + '<div id="mtPane" class="xm-pane xm-dseq"></div>';
        cur.pane = $('mtPane'); cur.h = eng.render(cur.pane, ex);
        cur.startedAt = Date.now(); cur.endAt = cur.startedAt + p.sec * 1000; ended = false;
        $('mtSubmit').addEventListener('click', () => { if (ended) return; if (confirm(fmt(T.confirm, { t: mmss(left()) }))) endTask('submit'); });
        wireAbort(); window.scrollTo(0, 0); tick(); clearInterval(iv); iv = setInterval(tick, 250);
      }
      function tick() {
        if (ended || aborted || !cur) return;
        const l = left(), c = $('mtClock'); if (c) { c.textContent = mmss(l); c.classList.toggle('xm-low', l <= 60); }
        const el = $('mtElapsed'); if (el) el.textContent = mmss((Date.now() - t0) / 1000);
        if (l <= 0) endTask('timeup');
      }
      function endTask(reason) {
        if (ended || aborted) return; ended = true; clearInterval(iv);
        const used = Math.min(cur.secs, Math.round((Date.now() - cur.startedAt) / 1000));
        try { cur.h.finish && cur.h.finish(); } catch (e) { /* manche Engines bewerten nicht */ }
        done[k] = { pick: cur.pick, pane: cur.pane, secs: cur.secs, used, reason };
        if (k >= n - 1) return finishAll();
        mount.innerHTML = '<div class="xm-wrap"><div class="xm-box"><p><b>' + esc(reason === 'timeup' ? T.timeup : T.handed) + '</b></p><p>' + esc(fmt(T.nextIn, { k: k + 2, n, label: picks[k + 1].label })) + '</p><div class="xm-actions"><button class="btn-reset" id="mtAbort">' + esc(T.abort) + '</button></div></div></div>';
        wireAbort(); window.scrollTo(0, 0);
        if (pause > 0) nextT = setTimeout(next, pause); else next();
      }
      function finishAll() {
        clearInterval(iv); clearTimeout(nextT); document.removeEventListener('exercise:graded', onGraded);
        const used = Math.round((Date.now() - t0) / 1000); let c = 0, tt = 0;
        const rows = done.map((d, i) => { const r = results[d.pick.ex.id]; if (r) { c += r.c; tt += r.t; }
          return '<tr><td>' + (i + 1) + '. ' + esc(d.pick.label) + '</td><td><b>' + (r ? r.c + ' / ' + r.t : esc(T.self)) + '</b></td><td>' + mmss(d.used) + ' / ' + mmss(d.secs) + '</td><td>' + esc(T.ended[d.reason]) + '</td></tr>'; }).join('');
        const pct = tt ? Math.round(c / tt * 100) : null;
        mount.innerHTML = '<div class="xm-wrap"><div class="xm-box"><h2 style="margin:0 0 8px;font-size:20px;">' + esc(T.result) + ' · ' + esc(fmt(T.title, { n: N })) + '</h2>' +
          '<table class="xm-table"><thead><tr><th>' + esc(T.col.part) + '</th><th>' + esc(T.col.points) + '</th><th>' + esc(T.col.used) + '</th><th>' + esc(T.col.end) + '</th></tr></thead><tbody>' + rows +
          '<tr><td><b>' + esc(T.scored) + '</b></td><td colspan="3"><b id="mtTotal">' + (tt ? c + ' / ' + tt + ' (' + pct + ' %)' : '–') + '</b></td></tr></tbody></table>' +
          '<p class="xm-sub">' + esc(T.totalTime) + ': ' + mmss(used) + '</p><p class="acc-ok" id="mtSaved">' + esc(T.saved) + '</p>' +
          '<div class="xm-actions"><a class="btn-check" style="text-decoration:none;display:inline-block;" href="' + back + '">' + esc(T.back) + '</a> <a class="btn-reset" style="text-decoration:none;display:inline-block;" href="' + location.pathname + location.search + '">' + esc(T.retry) + '</a></div>' +
          '<h2 style="font-size:18px;margin:22px 0 0;">' + esc(T.review) + '</h2><div id="mtReview" class="xm-rev"></div></div></div>';
        done.forEach(d => { const h = document.createElement('h3'); h.textContent = d.pick.label + ' · ' + d.pick.ex.title; $('mtReview').appendChild(h); d.pane.hidden = false; d.pane.className = 'xm-pane'; $('mtReview').appendChild(d.pane); });
        // Ergebnis im Lernplan speichern
        try {
          const uid = state.user.id || state.user.email, all = JSON.parse(localStorage.getItem('nivelo_lernplan_v1') || '{}'), plan = all[uid];
          if (plan && plan.mocks && plan.mocks[N - 1]) { plan.mocks[N - 1].result = { pct, c, t: tt, at: new Date().toISOString(), secs: used }; localStorage.setItem('nivelo_lernplan_v1', JSON.stringify(all)); }
        } catch (e) { /* ohne Speicher: Ergebnis nur auf dieser Seite */ }
        window.scrollTo(0, 0);
      }
      next();
    }
  })();
  window.Mocktest = { mmss };
})();
