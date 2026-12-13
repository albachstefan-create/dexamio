/* ============================================================
   LÜCKE ENGINE — ÖSD B2 Lesen Aufgabe 4 «Brief mit fehlenden Wörtern»
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Una carta con huecos numerados dentro del texto; en cada hueco se escribe UNA palabra (texto libre). El hueco (0) es el ejemplo ya resuelto.
   ex.segments = [ { t:'text', v:'…' },                                                       texto (los saltos de línea \n se respetan)
                   { t:'example', answer:'geehrte' },                                          hueco 0 ya resuelto
                   { t:'gap', number:1, answer:'uns', alts:['…'], kind, explanationEs, explanationI18n } ]
   ex.pointsTable = [[9,5],[7,4],[5,3],[3,2],[1,1],[0,0]]   (opcional): [mínimo de aciertos, puntos]; se muestra «x/10» y «y/5 Punkte».
   Corrección: sin distinguir mayúsculas/minúsculas; ß = ss; se ignoran espacios, guiones y signos de puntuación (no se toleran ä/a, ö/o, ü/u); vale la solución o cualquiera de alts.
   Un solo botón corrige todo (los huecos vacíos cuentan como incorrectos). Dispara 'exercise:graded' { id, correct, total }.
   ============================================================ */
window.LueckeEngine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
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

  function render(mountEl, ex) {
    const gaps = ex.segments.filter(s => s.t === 'gap');
    const total = gaps.length;
    const table = ex.pointsTable || null;
    let gi = -1;
    const letter = ex.segments.map(seg => {
      if (seg.t === 'text') return nl(seg.v);
      if (seg.t === 'example') {
        return `<span class="lk-ex" style="white-space:nowrap;"><span style="font-size:12px; color:var(--muted, #777);">(0)</span> <b style="border-bottom:2px solid var(--muted, #aaa); padding:0 4px; color:var(--muted, #777);">${esc(seg.answer)}</b></span>`;
      }
      gi++;
      return `<span class="lk-gap" style="white-space:nowrap;"><span class="lk-no" style="font-size:12px; color:var(--muted, #777);">(${seg.number})</span> <input type="text" class="lk-input" data-gap="${gi}" maxlength="18" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${seg.number}" style="width:6.2em; font:inherit; color:var(--ink); background:transparent; border:none; border-bottom:2px solid var(--accent, #999); padding:0 2px 1px; outline:none;"><span class="lk-fix" data-gap="${gi}" style="font-weight:700; color:var(--correct, #2a7a3b); margin-left:4px;"></span></span>`;
    }).join('');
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
          <article class="ltext ltext--note"><div class="ltext-body lk-letter" style="line-height:2;">${letter}</div></article>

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
    const inputs = $$('.lk-input');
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
      gaps.forEach((g, k) => {
        const inp = inputs[k];
        const val = inp.value.trim();
        const accepted = [g.answer].concat(g.alts || []).map(norm);
        const ok = val.length > 0 && accepted.includes(norm(val));
        if (ok) correctCount++;
        inp.disabled = true;
        inp.style.color = ok ? 'var(--correct, #2a7a3b)' : 'var(--wrong, #b3261e)';
        inp.style.borderBottomColor = ok ? 'var(--correct, #2a7a3b)' : 'var(--wrong, #b3261e)';
        inp.classList.add(ok ? 'correct' : 'wrong');
        if (!ok) mountEl.querySelector(`.lk-fix[data-gap="${k}"]`).textContent = '→ ' + g.answer;
        const mine = (!ok && val) ? ` (${esc(val)})` : '';
        explainRows.push(`<div class="qa-item"><b>${g.number}. ${ok ? '✓' : '✗' + mine}</b> ${esc(localizedText(g.explanationEs, g.explanationI18n) || '')}</div>`);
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
      $$('.lk-fix').forEach(s => { s.textContent = ''; });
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
