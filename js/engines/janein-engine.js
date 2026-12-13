/* ============================================================
   JANEIN-ENGINE — Anzeigen + Fragen mit JA / NEIN (ÖSD A1 Lesen Aufgabe 2)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Formato (como en el ÖSD Modellsatz): se leen 3 anuncios/avisos y a cada uno le corresponden
   2 preguntas; se responde JA o NEIN. Corrección conjunta con un botón. Puntos según tabla
   (6 correctas = 10, 5 = 8, 4 = 6, 3 = 4, 2 = 2, 0–1 = 0).

   ex.ads[{key,label,text}], ex.items[{number,adKey,frage,answer:'ja'|'nein',tipEs}],
   ex.pointsTable (opcional, indexada por cantidad de aciertos), ex.instructions.
   ============================================================ */
window.JaNeinEngine = (function () {

  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }


  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }

  // adWord: Bezeichnung des Textes im Kopf («Anzeige» für ÖSD A1; «Leserbrief» für Goethe B1 Lesen Teil 4). ad.exampleAnswer: Beispiel mit vorgegebener Lösung (ohne Aufgabe).
  function adHtml(ad, adWord) {
    return `<div class="flashcard" style="text-align:left; padding:16px;">
      <div class="flash-thema">${esc(adWord || 'Anzeige')} ${esc(ad.key)}${ad.label ? ' · ' + esc(ad.label) : ''}</div>
      <div style="font-size:15px; color:var(--ink); margin-top:6px; line-height:1.55;">${nl(ad.text)}</div>
      ${ad.exampleAnswer ? `<div class="jn-example" style="margin-top:10px; font-weight:600;">Beispiel: ${esc(String(ad.exampleAnswer).toUpperCase())}</div>` : ''}
    </div>`;
  }
  function itemHtml(it, idx) {
    return `
      <div class="jn-item" style="margin:10px 0 4px;">
        <div class="instructions" style="margin:4px 0 6px;"><b>${esc(it.number)}.</b> ${esc(it.frage)}</div>
        <div class="hoeren-options" data-item="${idx}" style="flex-wrap:wrap;">
          ${['ja', 'nein'].map(k => `
            <label class="hoeren-option" data-item="${idx}" data-letter="${k}" style="min-width:90px; flex:0 0 auto;">
              <span class="hoeren-radio"></span>
              <span class="hoeren-option-text"><b>${k.toUpperCase()}</b></span>
            </label>`).join('')}
        </div>
      </div>`;
  }

  function render(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} Lesen · <b>${esc(ex.group || ex.title)}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>

          ${ex.ads.map(ad => `
            <div style="margin-top:22px;">
              ${adHtml(ad, ex.adWord)}
              ${ex.items.map((it, i) => it.adKey === ad.key ? itemHtml(it, i) : '').join('')}
            </div>`).join('')}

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
    const selected = new Array(ex.items.length).fill(null);
    let graded = false;

    function updateCheckBtn() { $('#checkBtn').disabled = selected.some(s => s === null); }
    $$('.hoeren-option').forEach(opt => opt.addEventListener('click', () => {
      if (graded) return;
      const i = Number(opt.dataset.item);
      selected[i] = opt.dataset.letter;
      $$(`.hoeren-option[data-item="${i}"]`).forEach(o => o.classList.toggle('is-selected', o === opt));
      updateCheckBtn();
    }));

    function check() {
      if (graded || selected.some(s => s === null)) return;
      graded = true;
      let correctCount = 0;
      const rows = [];
      ex.items.forEach((it, i) => {
        const ok = selected[i] === it.answer;
        if (ok) correctCount++;
        $$(`.hoeren-option[data-item="${i}"]`).forEach(o => {
          if (o.dataset.letter === it.answer) o.classList.add('is-correct');
          else if (o.dataset.letter === selected[i]) o.classList.add('is-wrong');
        });
        rows.push(`<div class="qa-item"><b>${esc(it.number)}. ${ok ? '✓' : '✗ (richtig: ' + it.answer.toUpperCase() + ')'}</b> ${esc(localizedText(it.tipEs, it.tipI18n) || '')}</div>`);
      });
      $('#checkBtn').disabled = true;
      const total = ex.items.length;
      const pts = ex.pointsTable ? ex.pointsTable[correctCount] : null;
      $('#scoreText').textContent = `${correctCount}/${total}`;
      $('#levelText').textContent = pts == null ? (correctCount === total ? 'perfekt' : '') : `${pts}/${ex.pointsTable[ex.pointsTable.length - 1]} Punkte`;
      $('#explainList').innerHTML = rows.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correctCount, total } }));
    }
    function reset() {
      graded = false; selected.fill(null);
      $('#checkBtn').disabled = true;
      $$('.hoeren-option').forEach(o => o.classList.remove('is-selected', 'is-correct', 'is-wrong'));
      $('#results').classList.remove('show');
    }
    $('#checkBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', reset);

    return {
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render };
})();
