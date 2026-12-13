/* ============================================================
   LESEN ENGINE — Goethe A1 Lesen (Teil 1, 2, 3) + ÖIF A1 Lesen (Teil 1, 2, 3)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }
   Dispara 'exercise:graded' { id, correct, total } al corregir.

   Goethe A1 — exercise.teil = 1 | 2 | 3
     Teil 1: texts[] (email/note/sms) + items[{stmt, answer:'r'|'f', tipEs}]
     Teil 2: items[{situation, a:{title,body}, b:{title,body}, answer:'a'|'b', tipEs}]
     Teil 3: items[{where, sign, stmt, answer:'r'|'f', tipEs}]

   ÖIF A1 — exercise.exam === 'oif', ramas separadas más abajo (renderOif*), con
   su propia forma de datos porque el formato real de ÖIF Lesen no coincide con
   el de Goethe (ver ARCHITECTURE.md):
     Teil 1: headlines[{letter,text}] (4, una de más) + texts[{number,body,correctLetter}] (3)
     Teil 2: email{from,to,subject,body} + items[{stmt,answer:'r'|'f'}] (3)
     Teil 3: scenario + notices[{title,body,phone}] (2) + correct:'a'|'b'
   ============================================================ */
window.LesenEngine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }

  const TIMER_T = {
    de: { label: 'Bearbeitungszeit:', start: 'Zeit starten', end: 'Die Zeit ist abgelaufen.' },
    es: { label: 'Tiempo de trabajo:', start: 'Empezar el tiempo', end: 'Se acabó el tiempo.' },
    en: { label: 'Working time:', start: 'Start the clock', end: 'Time is up.' },
    tr: { label: 'Çalışma süresi:', start: 'Süreyi başlat', end: 'Süre doldu.' },
    pl: { label: 'Czas pracy:', start: 'Włącz czas', end: 'Czas minął.' },
    hi: { label: 'कार्य का समय:', start: 'समय शुरू करें', end: 'समय समाप्त।' }
  };
  function tt(k) { const l = (window.I18n && I18n.getLang && I18n.getLang()) || 'de'; return (TIMER_T[l] || TIMER_T.de)[k]; }
  function fmtTime(sec) { sec = Math.max(0, sec); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function getOifLesenTimerSec(ex) { return (ex && ex.timerSec) || 600; }
  function timerBarHtml(timerSec) {
    return `
      <div class="schreiben-timer-bar" id="timerBar">
        <div class="st-left">
          <span class="st-icon">⏱️</span>
          <span class="st-label">${tt('label')}</span>
          <b class="st-clock" id="timerClock">${fmtTime(timerSec)}</b>
          <span class="st-official-hint">(${Math.round(timerSec / 60)} Min. Prüfungszeit)</span>
        </div>
        <div class="st-right">
          <button class="btn-check st-start-btn" id="timerBtn" type="button">▶️ ${tt('start')}</button>
          <span class="st-note" id="timerNote"></span>
        </div>
      </div>`;
  }
  function wireTimer(mountEl, timerSec, isGradedFn) {
    let left = timerSec, iv = null, started = false;
    const clock = mountEl.querySelector('#timerClock');
    const btn = mountEl.querySelector('#timerBtn');
    const note = mountEl.querySelector('#timerNote');
    const bar = mountEl.querySelector('#timerBar');
    function stop() { if (iv) { clearInterval(iv); iv = null; } if (bar) bar.classList.remove('is-running'); }
    function start() {
      if (iv || isGradedFn()) return;
      started = true;
      if (btn) { btn.disabled = true; btn.textContent = '⏱️ Läuft ...'; }
      if (bar) bar.classList.add('is-running');
      iv = setInterval(() => {
        left--;
        if (clock) clock.textContent = fmtTime(left);
        if (left <= 120 && bar) bar.classList.add('is-warning');
        if (left <= 0) {
          stop();
          if (note) note.textContent = tt('end');
        }
      }, 1000);
    }
    function reset() {
      stop();
      left = timerSec;
      started = false;
      if (clock) clock.textContent = fmtTime(left);
      if (btn) { btn.disabled = false; btn.textContent = '▶️ ' + tt('start'); }
      if (bar) bar.classList.remove('is-running', 'is-warning');
      if (note) note.textContent = '';
    }
    if (btn) btn.addEventListener('click', start);
    return { start, stop, reset, isStarted: () => started };
  }

  function oifShell(ex, bodyHtml) {
    return `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam).pin} Lesen · <b>Teil ${ex.teil}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam).formato}</b></span><span>${I18n.t('hub.nivel')} A1</span></div>
          </div>
          ${bodyHtml}
        </div>
      </div>`;
  }

  function resultsBlock() {
    return `
      <div class="results" id="results" aria-live="polite">
        <div class="stamp-row" id="stampRow">
          <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
          <div class="result-text" id="resultSummary"></div>
        </div>
        <div class="kv-form-title">Explicaciones</div>
        <div class="qa-list" id="explainList"></div>
        <div class="next-row" id="nextRow"></div>
      </div>`;
  }

  function wireGrading(mountEl, ex, check, reset) {
    const $ = sel => mountEl.querySelector(sel);
    $('#checkBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', reset);
    return { onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- ÖIF Teil 1: Zuordnung Überschrift <-> Text ----------------
  function renderOifTeil1(mountEl, ex) {
    const letters = ex.headlines.map(h => h.letter);
    const hlMap = {};
    ex.headlines.forEach(h => { hlMap[h.letter] = h.text; });

    mountEl.innerHTML = oifShell(ex, `
      <div class="instructions">Lesen Sie die Überschriften a–${letters[letters.length - 1]} und die Texte. Welche Überschrift passt zu welchem Text?</div>
      ${timerBarHtml(getOifLesenTimerSec(ex))}
      <div class="oif-headlines-card">
        <div class="oif-headlines-head">
          <span>Überschriften</span>
          <span class="oif-headlines-hint">Eine Überschrift bleibt übrig</span>
        </div>
        <div class="oif-headlines-grid">
          ${ex.headlines.map(h => `
            <div class="oif-headline" data-letter="${h.letter}">
              <span class="oif-hl-badge">${h.letter}</span>
              <span class="oif-hl-text">${esc(h.text)}</span>
            </div>`).join('')}
        </div>
      </div>
      <div class="oif-texts-list">
        ${ex.texts.map(t => `
          <article class="oif-text-card" data-number="${t.number}">
            <div class="oif-tc-head">
              <span class="oif-tc-num">Text ${t.number}</span>
              <span class="oif-tc-preview" data-preview="${t.number}">Noch nicht gewählt</span>
            </div>
            <div class="oif-tc-body">${nl(t.body)}</div>
            <div class="oif-tc-foot">
              <span class="oif-tc-label">Überschrift wählen:</span>
              <div class="sb-gap sb-gap--letters" data-number="${t.number}">
                ${letters.map(l => `<button type="button" class="sb-opt sb-opt--letter-only" data-number="${t.number}" data-letter="${l}"><span class="sb-opt-letter">${l}</span></button>`).join('')}
              </div>
            </div>
          </article>`).join('')}
      </div>
      <div class="actions">
        <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
        <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
        <span class="progress-note" id="progressNote">0 / ${ex.texts.length}</span>
      </div>
      ${resultsBlock()}`);

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    const selected = {};
    let graded = false;
    const timer = wireTimer(mountEl, getOifLesenTimerSec(ex), () => graded);

    function refreshMatchingUI() {
      const usedLetters = new Set(Object.values(selected));
      $$('.oif-headline').forEach(el => {
        el.classList.toggle('is-used', usedLetters.has(el.dataset.letter));
      });
      ex.texts.forEach(t => {
        const num = String(t.number);
        const cur = selected[num];
        const cardEl = mountEl.querySelector(`.oif-text-card[data-number="${num}"]`);
        if (cardEl) cardEl.classList.toggle('has-selection', !!cur);
        const prevEl = mountEl.querySelector(`[data-preview="${num}"]`);
        if (prevEl) {
          prevEl.classList.toggle('is-chosen', !!cur);
          prevEl.textContent = cur ? `${cur}) ${hlMap[cur] || ''}` : 'Noch nicht gewählt';
        }
        const gapEl = mountEl.querySelector(`.sb-gap[data-number="${num}"]`);
        if (gapEl) gapEl.classList.toggle('has-selection', !!cur);
        $$(`.sb-opt[data-number="${num}"]`).forEach(b => {
          const l = b.dataset.letter;
          const isSel = cur === l;
          const isOtherInSame = !!cur && !isSel;
          const isUsedElsewhere = !cur && usedLetters.has(l);
          b.classList.toggle('is-selected', isSel);
          b.classList.toggle('is-unselected', isOtherInSame || isUsedElsewhere);
        });
      });
    }

    function updateProgress() {
      const done = Object.keys(selected).length;
      $('#progressNote').textContent = `${done} / ${ex.texts.length}`;
      $('#checkBtn').disabled = done !== ex.texts.length;
    }
    $$('.sb-opt').forEach(btn => btn.addEventListener('click', () => {
      if (graded) return;
      timer.start();
      const num = btn.dataset.number;
      const letter = btn.dataset.letter;
      if (selected[num] === letter) {
        delete selected[num];
      } else {
        // Falls dieser Buchstabe schon bei einem anderen Text gewählt war, dort freigeben
        Object.keys(selected).forEach(k => {
          if (selected[k] === letter) delete selected[k];
        });
        selected[num] = letter;
      }
      refreshMatchingUI();
      updateProgress();
    }));

    function check() {
      if (graded) return; graded = true;
      timer.stop();
      $('#checkBtn').disabled = true;
      $$('.oif-headline').forEach(el => el.classList.remove('is-used'));
      let correct = 0;
      const explainHtml = [];
      ex.texts.forEach(t => {
        const chosen = selected[t.number];
        const ok = chosen === t.correctLetter;
        if (ok) correct++;
        const cardEl = mountEl.querySelector(`.oif-text-card[data-number="${t.number}"]`);
        if (cardEl) cardEl.classList.add(ok ? 'is-correct' : 'is-wrong');
        $$(`.sb-opt[data-number="${t.number}"]`).forEach(b => {
          b.disabled = true;
          if (b.dataset.letter === t.correctLetter) {
            b.classList.remove('is-unselected');
            b.classList.add('is-correct');
          } else if (b.dataset.letter === chosen) {
            b.classList.remove('is-unselected');
            b.classList.add('is-wrong');
          }
        });
        explainHtml.push(`<div class="qa-item"><div class="qa-q"><b>Text ${t.number}. ${ok ? '✓' : '✗'} ${t.correctLetter})</b></div><div class="qa-a" style="margin-top:0;">${esc(localizedText(t.explanationEs, t.explanationI18n))}</div></div>`);
      });
      const total = ex.texts.length;
      const pct = Math.round((correct / total) * 100);
      $('#scoreText').textContent = `${correct}/${total}`;
      $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      $('#resultSummary').innerHTML = I18n.tf('eng.lesen.score', { c: correct, t: total, p: pct });
      $('#explainList').innerHTML = explainHtml.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    }
    function reset() {
      timer.reset();
      graded = false;
      Object.keys(selected).forEach(k => delete selected[k]);
      $$('.sb-opt').forEach(b => { b.disabled = false; b.classList.remove('is-selected', 'is-unselected', 'is-correct', 'is-wrong'); });
      $$('.sb-gap').forEach(g => g.classList.remove('has-selection'));
      $$('.oif-text-card').forEach(c => c.classList.remove('has-selection', 'is-correct', 'is-wrong'));
      $$('.oif-tc-preview').forEach(p => { p.classList.remove('is-chosen'); p.textContent = 'Noch nicht gewählt'; });
      $$('.oif-headline').forEach(el => el.classList.remove('is-used'));
      $('#results').classList.remove('show');
      updateProgress();
    }
    updateProgress();
    return wireGrading(mountEl, ex, check, reset);
  }

  // ---------------- ÖIF Teil 2: E-Mail + Richtig/Falsch ----------------
  function renderOifTeil2(mountEl, ex) {
    mountEl.innerHTML = oifShell(ex, `
      <div class="instructions">Lesen Sie die E-Mail. Sind die Aussagen richtig oder falsch?</div>
      ${timerBarHtml(getOifLesenTimerSec(ex))}
      <article class="oif-email-card">
        <div class="oif-email-head">
          <div class="oif-email-subject">
            <span class="oif-email-icon" aria-hidden="true">✉️</span>
            <span>${esc(ex.email.subject)}</span>
          </div>
          <div class="oif-email-meta">
            <span class="oif-email-chip"><b>Von:</b> ${esc(ex.email.from)}</span>
            <span class="oif-email-chip"><b>An:</b> ${esc(ex.email.to)}</span>
          </div>
        </div>
        <div class="oif-email-body">${nl(ex.email.body)}</div>
      </article>
      <div class="oif-rf-list">
        ${ex.items.map((it, i) => `
        <div class="litem oif-rf-card" data-i="${i}">
          <div class="oif-rf-left">
            <span class="oif-rf-num">${i + 1}</span>
            <span class="oif-rf-stmt">${esc(it.stmt)}</span>
          </div>
          <div class="rf oif-rf-switch" data-i="${i}">
            <button type="button" class="rf-btn oif-rf-btn" data-v="r">Richtig</button>
            <button type="button" class="rf-btn oif-rf-btn" data-v="f">Falsch</button>
          </div>
        </div>`).join('')}
      </div>
      <div class="actions">
        <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
        <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
        <span class="progress-note" id="progressNote">0 / ${ex.items.length}</span>
      </div>
      ${resultsBlock()}`);

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    const answers = new Array(ex.items.length).fill(null);
    let graded = false;
    const timer = wireTimer(mountEl, getOifLesenTimerSec(ex), () => graded);

    function updateProgress() {
      const done = answers.filter(a => a !== null).length;
      $('#progressNote').textContent = `${done} / ${ex.items.length}`;
      $('#checkBtn').disabled = done !== ex.items.length;
    }
    $$('.rf-btn').forEach(btn => btn.addEventListener('click', () => {
      if (graded) return;
      timer.start();
      const li = btn.closest('.litem');
      const i = Number(li.dataset.i);
      answers[i] = btn.dataset.v;
      li.classList.add('has-selection');
      $$(`.litem[data-i="${i}"] .rf-btn`).forEach(b => {
        b.classList.toggle('is-selected', b === btn);
        b.classList.toggle('is-unselected', b !== btn);
      });
      updateProgress();
    }));

    function check() {
      if (graded) return; graded = true;
      timer.stop();
      $('#checkBtn').disabled = true;
      let correct = 0;
      const explainHtml = [];
      ex.items.forEach((it, i) => {
        const ok = answers[i] === it.answer;
        if (ok) correct++;
        const card = mountEl.querySelector(`.litem[data-i="${i}"]`);
        if (card) card.classList.add(ok ? 'is-correct' : 'is-wrong');
        $$(`.litem[data-i="${i}"] .rf-btn`).forEach(b => {
          b.disabled = true;
          if (b.dataset.v === it.answer) {
            b.classList.remove('is-unselected');
            b.classList.add('is-correct');
          } else if (b.dataset.v === answers[i]) {
            b.classList.remove('is-unselected');
            b.classList.add('is-wrong');
          }
        });
        explainHtml.push(`<div class="qa-item"><div class="qa-q"><b>${i + 1}. ${ok ? '✓' : '✗'} ${it.answer === 'r' ? 'Richtig' : 'Falsch'}</b></div><div class="qa-a" style="margin-top:0;">${esc(localizedText(it.explanationEs, it.explanationI18n))}</div></div>`);
      });
      const total = ex.items.length;
      const pct = Math.round((correct / total) * 100);
      $('#scoreText').textContent = `${correct}/${total}`;
      $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      $('#resultSummary').innerHTML = I18n.tf('eng.lesen.score', { c: correct, t: total, p: pct });
      $('#explainList').innerHTML = explainHtml.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    }
    function reset() {
      timer.reset();
      graded = false;
      answers.fill(null);
      $$('.litem').forEach(c => c.classList.remove('has-selection', 'is-correct', 'is-wrong'));
      $$('.rf-btn').forEach(b => { b.disabled = false; b.classList.remove('is-selected', 'is-unselected', 'is-correct', 'is-wrong'); });
      $('#results').classList.remove('show');
      updateProgress();
    }
    updateProgress();
    return wireGrading(mountEl, ex, check, reset);
  }

  // ---------------- ÖIF Teil 3: richtige Telefonnummer wählen ----------------
  function renderOifTeil3(mountEl, ex) {
    mountEl.innerHTML = oifShell(ex, `
      <div class="instructions">Lesen Sie die Situation und die zwei Anzeigen. Welche Telefonnummer rufen Sie an?</div>
      ${timerBarHtml(getOifLesenTimerSec(ex))}
      <div class="oif-scenario-card">
        <span class="oif-scenario-badge">🎯 Situation</span>
        <div class="oif-scenario-text">${esc(ex.scenario)}</div>
      </div>
      <div class="oif-notices-grid" id="noticeOptions">
        ${ex.notices.map((n, i) => {
          const letter = i === 0 ? 'a' : 'b';
          return `
          <button type="button" class="oif-notice-card" data-letter="${letter}">
            <div class="oif-notice-head">
              <span class="oif-notice-badge">${letter}</span>
              <span class="oif-notice-title">${esc(n.title)}</span>
              <span class="oif-notice-radio" aria-hidden="true"></span>
            </div>
            <div class="oif-notice-body">${nl(n.body)}</div>
            <div class="oif-notice-foot">
              <span class="oif-notice-phone">📞 ${esc(n.phone)}</span>
            </div>
          </button>`;
        }).join('')}
      </div>
      <div class="actions">
        <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
        <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
      </div>
      ${resultsBlock()}`);

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let selected = null, graded = false;
    const timer = wireTimer(mountEl, getOifLesenTimerSec(ex), () => graded);

    $$('.oif-notice-card').forEach(card => card.addEventListener('click', () => {
      if (graded) return;
      timer.start();
      selected = card.dataset.letter;
      $$('.oif-notice-card').forEach(c => {
        c.classList.toggle('is-selected', c === card);
        c.classList.toggle('is-unselected', c !== card);
      });
      $('#checkBtn').disabled = false;
    }));

    function check() {
      if (graded || !selected) return; graded = true;
      timer.stop();
      const ok = selected === ex.correct;
      $('#checkBtn').disabled = true;
      $$('.oif-notice-card').forEach(c => {
        c.disabled = true;
        if (c.dataset.letter === ex.correct) {
          c.classList.remove('is-unselected');
          c.classList.add('is-correct');
        } else if (c.dataset.letter === selected) {
          c.classList.remove('is-unselected');
          c.classList.add('is-wrong');
        }
      });
      $('#scoreText').textContent = ok ? '✓' : '✗';
      $('#levelText').textContent = ok ? 'richtig' : '';
      $('#explainList').innerHTML = `<div class="qa-item">${esc(localizedText(ex.explanationEs, ex.explanationI18n))}</div>`;
      $('#resultSummary').innerHTML = ok ? '' : `<b>Richtig wäre: ${ex.correct})</b>`;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: ok ? 1 : 0, total: 1 } }));
    }
    function reset() {
      timer.reset();
      graded = false; selected = null; $('#checkBtn').disabled = true;
      $$('.oif-notice-card').forEach(c => {
        c.disabled = false;
        c.classList.remove('is-selected', 'is-unselected', 'is-correct', 'is-wrong');
      });
      $('#results').classList.remove('show');
    }
    return wireGrading(mountEl, ex, check, reset);
  }

  function renderOif(mountEl, ex) {
    if (ex.teil === 1) return renderOifTeil1(mountEl, ex);
    if (ex.teil === 2) return renderOifTeil2(mountEl, ex);
    if (ex.teil === 3) return renderOifTeil3(mountEl, ex);
  }

  function textCard(t) {
    if (t.kind === 'email') {
      return `<article class="ltext ltext--email">
        <div class="ltext-head"><span><b>Von:</b> ${esc(t.from)}</span><span><b>An:</b> ${esc(t.to)}</span><span><b>Betreff:</b> ${esc(t.subject)}</span></div>
        <div class="ltext-body">${nl(t.body)}</div></article>`;
    }
    if (t.kind === 'sms') {
      return `<article class="ltext ltext--sms"><div class="ltext-head"><span><b>${esc(t.from)}</b></span></div><div class="ltext-body">${nl(t.body)}</div></article>`;
    }
    return `<article class="ltext ltext--note"><div class="ltext-head"><span><b>${esc(t.title)}</b></span></div><div class="ltext-body">${nl(t.body)}</div></article>`;
  }

  function rfChoice(i) {
    return `<div class="rf" data-i="${i}">
      <button type="button" class="rf-btn" data-v="r">Richtig</button>
      <button type="button" class="rf-btn" data-v="f">Falsch</button>
    </div>`;
  }

  function itemsTeil1(items) {
    return `<ol class="litems">${items.map((it, i) => `
      <li class="litem" data-i="${i}">
        <div class="litem-row"><span class="litem-num">${i + 1}</span><span class="litem-stmt">${esc(it.stmt)}</span></div>
        ${rfChoice(i)}
        <div class="litem-tip" hidden></div>
      </li>`).join('')}</ol>`;
  }

  function itemsTeil2(items) {
    return `<ol class="litems">${items.map((it, i) => `
      <li class="litem" data-i="${i}">
        <div class="litem-row"><span class="litem-num">${i + 1}</span><span class="litem-stmt">${esc(it.situation)}</span></div>
        <div class="ads">
          <button type="button" class="ad" data-v="a"><span class="ad-key">a</span><b>${esc(it.a.title)}</b><p>${nl(it.a.body)}</p></button>
          <button type="button" class="ad" data-v="b"><span class="ad-key">b</span><b>${esc(it.b.title)}</b><p>${nl(it.b.body)}</p></button>
        </div>
        <div class="litem-tip" hidden></div>
      </li>`).join('')}</ol>`;
  }

  function itemsTeil3(items) {
    return `<ol class="litems">${items.map((it, i) => `
      <li class="litem" data-i="${i}">
        <div class="litem-where">${esc(it.where)}</div>
        <div class="sign">${nl(it.sign)}</div>
        <div class="litem-row"><span class="litem-num">${i + 1}</span><span class="litem-stmt">${esc(it.stmt)}</span></div>
        ${rfChoice(i)}
        <div class="litem-tip" hidden></div>
      </li>`).join('')}</ol>`;
  }

  function render(mountEl, ex) {
    if (ex.exam === 'oif') return renderOif(mountEl, ex);
    const answers = new Array(ex.items.length).fill(null);
    const total = ex.items.length;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam).pin} Lesen · <b>Teil ${ex.teil}</b> · ${ex.lesson ? esc(ex.lesson) : ''}</div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta">
              <span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam).formato}</b></span>
              <span>${esc(ex.levelLabel || (I18n.t('hub.nivel') + ' A1'))}</span>
              <span id="timer" class="timer">--:--</span>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>
          <div class="instructions">${esc(localizedText(ex.introEs, ex.introI18n))}</div>

          ${ex.teil === 1 ? `<div class="ltexts">${ex.texts.map(textCard).join('')}</div>` : ''}
          ${ex.teil === 1 ? itemsTeil1(ex.items) : ex.teil === 2 ? itemsTeil2(ex.items) : itemsTeil3(ex.items)}

          <div class="actions">
            <button class="btn-check" id="checkBtn">${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
            <span class="progress-note" id="progressNote">0 / ${total} respondidas</span>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="tips-title">${I18n.t('eng.lesen.tips')}</div>
            <div id="tipsList"></div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));

    function updateProgress() {
      const done = answers.filter(a => a !== null).length;
      $('#progressNote').textContent = `${done} / ${total} respondidas`;
      $('#progressFill').style.width = Math.round((done / total) * 100) + '%';
    }

    // selección
    $$('.rf-btn, .ad').forEach(btn => btn.addEventListener('click', () => {
      if (graded) return;
      const li = btn.closest('.litem'); const i = Number(li.dataset.i);
      li.querySelectorAll('.rf-btn, .ad').forEach(b => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      answers[i] = btn.dataset.v;
      updateProgress();
    }));

    // timer
    let timeLeft = ex.timeSeconds || 480, timerId = null, graded = false;
    const fmt = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    function startTimer() {
      clearInterval(timerId); timeLeft = ex.timeSeconds || 480;
      $('#timer').textContent = fmt(timeLeft); $('#timer').classList.remove('low');
      timerId = setInterval(() => {
        timeLeft--; $('#timer').textContent = fmt(Math.max(timeLeft, 0));
        if (timeLeft <= 30) $('#timer').classList.add('low');
        if (timeLeft <= 0) { clearInterval(timerId); check(); }
      }, 1000);
    }
    startTimer();

    function check() {
      if (graded) return; graded = true; clearInterval(timerId);
      $('#checkBtn').disabled = true;
      let correct = 0; const tips = $('#tipsList'); tips.innerHTML = '';
      ex.items.forEach((it, i) => {
        const li = $$('.litem')[i];
        if (!li) return;
        const ok = answers[i] === it.answer;
        if (ok) correct++;
        li.classList.add(ok ? 'is-correct' : 'is-wrong');
        li.querySelectorAll('.rf-btn, .ad').forEach(b => {
          if (b.dataset.v === it.answer) b.classList.add('is-answer');
          if (b.classList.contains('is-selected') && !ok) b.classList.add('is-wrong');
        });
        const tip = li.querySelector('.litem-tip');
        const label = it.answer === 'r' ? 'Richtig' : it.answer === 'f' ? 'Falsch' : it.answer;
        tip.innerHTML = `<b>${ok ? '✓' : '✗'} ${I18n.t('eng.respuesta')}: ${esc(label)}</b> — ${esc(localizedText(it.tipEs, it.tipI18n))}`;
        tip.hidden = false;
        if (!ok) {
          const t = document.createElement('div'); t.className = 'tip';
          t.innerHTML = `<span class="num">${i + 1}</span><span><span class="word">${I18n.t('eng.respuesta')}: ${esc(label)}</span> — <span class="es">${esc(localizedText(it.tipEs, it.tipI18n))}</span></span>`;
          tips.appendChild(t);
        }
      });
      const pct = Math.round((correct / total) * 100);
      $('#scoreText').textContent = `${correct}/${total}`;
      $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      $('#resultSummary').innerHTML = I18n.tf('eng.lesen.scoreExam', { c: correct, t: total, p: pct, verdict: I18n.t(pct >= 60 ? 'eng.lesen.passOk' : 'eng.lesen.passKo') });
      if (!tips.children.length) tips.innerHTML = `<div class="tip"><span class="word" style="color:var(--correct)">${esc(I18n.t('eng.perfect'))}</span> ${esc(I18n.t('eng.allCorrect'))}</div>`;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    }

    function reset() {
      graded = false; $('#checkBtn').disabled = false;
      answers.fill(null);
      $$('.litem').forEach(li => { li.classList.remove('is-correct', 'is-wrong'); li.querySelector('.litem-tip').hidden = true; });
      $$('.rf-btn, .ad').forEach(b => b.classList.remove('is-selected', 'is-answer', 'is-wrong'));
      $('#results').classList.remove('show'); $('#tipsList').innerHTML = '';
      updateProgress(); startTimer();
    }

    $('#checkBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', reset);
    updateProgress();

    return {
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('.stamp-row')
    };
  }

  return { render };
})();
