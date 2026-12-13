/* ============================================================
   RAND ENGINE — ÖSD B2 Lesen Aufgabe 3 «Text mit abgeschnittenem rechten Rand»
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Un artículo está impreso en líneas; en cada línea falta el final (1–3 letras o una palabra corta, con guion si la palabra continúa en la línea siguiente).
   El alumno escribe lo que falta en el margen derecho. Las 3 primeras líneas son ejemplos (a, b, c) ya resueltos; siguen 20 líneas numeradas; al final puede haber líneas completas.
   ex.rows = [ { kind:'ex',   text, answer, label:'a' },                                  ejemplo resuelto
               { kind:'gap',  text, answer, alts:[…], number, explanationEs, explanationI18n },   línea con hueco (se corrige)
               { kind:'text', text } ]                                                    línea completa sin hueco
   ex.pointsTable = [[18,5],[15,4],[11,3],[7,2],[4,1],[0,0]]   (opcional): [mínimo de aciertos, puntos]; se muestra «x/20» y «y/5 Punkte».
   Corrección: sin distinguir mayúsculas/minúsculas; ß = ss; se ignoran espacios, guiones y signos de puntuación; vale la solución o cualquiera de ex.rows[].alts.
   Un solo botón corrige todo (los huecos vacíos cuentan como incorrectos). Dispara 'exercise:graded' { id, correct, total }.
   ============================================================ */
window.RandEngine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/ß/g, 'ss').replace(/[\s\-–—.,;:!?'"„“”]/g, '');
  }
  function pointsFor(table, n) {
    for (const [min, pts] of table) if (n >= min) return pts;
    return 0;
  }

  function rowHtml(r, idx) {
    const cut = 'border-right:2px dashed var(--accent, #999); padding-right:10px;';
    if (r.kind === 'gap') {
      return `
        <div class="rand-row" style="display:flex; align-items:baseline; gap:12px; padding:3px 0;">
          <span class="rand-text" style="flex:1 1 auto; text-align:right; ${cut}">${esc(String(r.text).replace(/\s+$/, ''))}</span>
          <span class="rand-cell" style="flex:0 0 11em; display:flex; align-items:baseline; gap:6px;">
            <input type="text" class="rand-input" data-row="${idx}" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${r.number}"
              style="width:6em; font:inherit; color:var(--ink); background:transparent; border:none; border-bottom:2px solid var(--accent, #999); padding:0 2px 1px; outline:none;">
            <b class="rand-no" style="font-size:13px; color:var(--muted, #777);">${r.number}</b>
            <span class="rand-fix" data-row="${idx}" style="font-weight:700; color:var(--correct, #2a7a3b);"></span>
          </span>
        </div>`;
    }
    if (r.kind === 'ex') {
      return `
        <div class="rand-row rand-row--ex" style="display:flex; align-items:baseline; gap:12px; padding:3px 0;">
          <span class="rand-text" style="flex:1 1 auto; text-align:right; ${cut}">${esc(String(r.text).replace(/\s+$/, ''))}</span>
          <span class="rand-cell" style="flex:0 0 11em; display:flex; align-items:baseline; gap:6px;">
            <b class="rand-ex-answer" style="min-width:6em; border-bottom:2px solid var(--muted, #aaa); padding:0 2px 1px; color:var(--muted, #777);">${esc(r.answer)}</b>
            <span class="rand-no" style="font-size:13px; color:var(--muted, #777);">(${esc(r.label)})</span>
          </span>
        </div>`;
    }
    return `
        <div class="rand-row rand-row--text" style="display:flex; padding:3px 0;">
          <span class="rand-text" style="flex:1 1 auto; text-align:right; padding-right:12px;">${esc(r.text)}</span>
          <span style="flex:0 0 11em;"></span>
        </div>`;
  }

  function render(mountEl, ex) {
    const gaps = ex.rows.map((r, i) => ({ r, i })).filter(x => x.r.kind === 'gap');
    const total = gaps.length;
    const table = ex.pointsTable || null;
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Lesen · <b>${esc(ex.group || ex.title)}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          <div class="rand-sheet" style="margin:16px 0 6px; padding:14px 12px; border:1px solid var(--border, #ccc); border-radius:10px; line-height:1.5; font-size:15px; overflow-x:auto;">
            ${ex.rows.map((r, i) => rowHtml(r, i)).join('')}
          </div>

          <div class="actions" style="margin-top:22px;">
            <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="kv-form-title">${I18n.t('eng.explicaciones')}</div>
            <div class="qa-list" id="explainList"></div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    const inputs = $$('.rand-input');
    let graded = false;

    function updateCheckBtn() { $('#checkBtn').disabled = graded || !inputs.some(inp => inp.value.trim().length > 0); }
    inputs.forEach((inp, k) => {
      inp.addEventListener('input', updateCheckBtn);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (inputs[k + 1]) inputs[k + 1].focus(); } });
    });

    function check() {
      if (graded || $('#checkBtn').disabled) return;
      graded = true;
      let correctCount = 0;
      const explainRows = [];
      gaps.forEach(({ r, i }, k) => {
        const inp = inputs[k];
        const val = inp.value.trim();
        const accepted = [r.answer].concat(r.alts || []).map(norm);
        const ok = val.length > 0 && accepted.includes(norm(val));
        if (ok) correctCount++;
        inp.disabled = true;
        inp.style.color = ok ? 'var(--correct, #2a7a3b)' : 'var(--wrong, #b3261e)';
        inp.style.borderBottomColor = ok ? 'var(--correct, #2a7a3b)' : 'var(--wrong, #b3261e)';
        inp.classList.add(ok ? 'correct' : 'wrong');
        if (!ok) mountEl.querySelector(`.rand-fix[data-row="${i}"]`).textContent = '→ ' + r.answer;
        const mine = (!ok && val) ? ` (${esc(val)})` : '';
        explainRows.push(`<div class="qa-item"><b>${r.number}. ${ok ? '✓' : '✗' + mine}</b> ${esc(localizedText(r.explanationEs, r.explanationI18n) || '')}</div>`);
      });
      $('#checkBtn').disabled = true;
      $('#scoreText').textContent = `${correctCount}/${total}`;
      $('#levelText').textContent = table ? `${pointsFor(table, correctCount)}/${table[0][1]} Punkte` : (correctCount === total ? 'perfekt' : '');
      $('#explainList').innerHTML = explainRows.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correctCount, total } }));
    }

    function reset() {
      graded = false;
      inputs.forEach(inp => {
        inp.value = ''; inp.disabled = false; inp.classList.remove('correct', 'wrong');
        inp.style.color = 'var(--ink)'; inp.style.borderBottomColor = 'var(--accent, #999)';
      });
      $$('.rand-fix').forEach(s => { s.textContent = ''; });
      $('#checkBtn').disabled = true;
      $('#results').classList.remove('show');
    }

    $('#checkBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', reset);

    return {
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render, _norm: norm };
})();
