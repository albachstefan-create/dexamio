/* ============================================================
   RICHTIG-FALSCH-ENGINE — Texto + afirmaciones Richtig (+) / Falsch (–)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Formato: 1 texto (artículo) + N afirmaciones, cada una con dos
   opciones fijas "+" (richtig) y "–" (falsch). Corrección conjunta con
   un botón, mismo patrón que fide-mc-engine.js / zuordnung-engine.js.
   ex.sharedText, ex.items[{number, statement, correct: true|false, explanationEs}]
   Optional: ex.pointsPerItem → Stempel «n/m Punkte» (telc Pflege Lesen Teil 4); ohne das Feld unverändert («perfekt» oder leer).
   Optionale Erweiterungen (KDE Lesen Aufgabe 4 «Steht das in den Informationen? Ja/Nein»); ohne sie ändert sich nichts:
     ex.labels = {true:'Ja', false:'Nein'}  → Antwortbeschriftung statt «+ richtig» / «– falsch»
     ex.itemsTitle                          → Überschrift über den Aussagen (Standard: «Aussagen — richtig (+) oder falsch (–)?»)
     ex.sharedBlocks                        → geordnete Informationsblöcke statt ex.sharedText: {head, sub} | {title, text} |
                                              {title, columns, rows} (Tabelle mit Kopfzeile) | {title, kv:[[Thema, Information], …]} (Tabelle ohne Kopfzeile)
   ============================================================ */
window.RichtigFalschEngine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }

  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }


  // Antwortbeschriftung: Standard «+ richtig» / «– falsch»; mit ex.labels z. B. «Ja» / «Nein»
  function answerLabel(ex, val) {
    if (ex.labels && ex.labels[String(val)]) return `<b>${esc(ex.labels[String(val)])}</b>`;
    return val ? '<b>+</b> richtig' : '<b>–</b> falsch';
  }
  function answerName(ex, val) { return (ex.labels && ex.labels[String(val)]) ? ex.labels[String(val)] : (val ? '+' : '–'); }

  // ex.sharedBlocks (siehe Kopfkommentar). Hinweis: gleiche Logik wie blocksHtml in fide-mc-engine.js, zusätzlich mit dem Blocktyp «kv».
  function blocksHtml(blocks) {
    const inner = blocks.map(b => {
      if (b.head) return `<div class="fmc-head"><div class="fmc-h1">${esc(b.head)}</div>${b.sub ? `<div class="fmc-sub">${esc(b.sub)}</div>` : ''}</div>`;
      if (b.kv) return `<div class="fmc-block">${b.title ? `<div class="fmc-h2">${esc(b.title)}</div>` : ''}<div class="fmc-table-wrap"><table class="fmc-table fmc-kv"><tbody>${b.kv.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table></div></div>`;
      if (b.columns) return `<div class="fmc-block">${b.title ? `<div class="fmc-h2">${esc(b.title)}</div>` : ''}<div class="fmc-table-wrap"><table class="fmc-table"><thead><tr>${b.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
      return `<div class="fmc-block">${b.title ? `<div class="fmc-h2">${esc(b.title)}</div>` : ''}<div>${nl(b.text)}</div></div>`;
    }).join('');
    return `<article class="ltext ltext--note fmc-prog"><div class="ltext-body">${inner}</div></article>`;
  }

  function itemHtml(item, idx, ex, isSlider) {
    return `
      <div class="rf-item-card" data-item="${idx}">
        <div class="kv-form-title" style="margin-top:${isSlider ? '0' : '22px'};">${item.number}.</div>
        <div class="instructions" style="margin:4px 0 8px;">${esc(item.statement)}</div>
        <div class="hoeren-options" data-item="${idx}">
          <label class="hoeren-option" data-item="${idx}" data-value="true">
            <span class="hoeren-radio"></span>
            <span class="hoeren-option-text">${answerLabel(ex, true)}</span>
          </label>
          <label class="hoeren-option" data-item="${idx}" data-value="false">
            <span class="hoeren-radio"></span>
            <span class="hoeren-option-text">${answerLabel(ex, false)}</span>
          </label>
        </div>
      </div>`;
  }

  function render(mountEl, ex) {
    const isDtzSplit = ex.exam === 'dtz' || ex.exam === 'telc' || ex.exam === 'kde' || ex.exam === 'pflege' || ((ex.exam === 'goethe' || ex.exam === 'oesd') && ex.level === 'B1' && ex.teil === 1);
    const textHtml = ex.sharedBlocks
      ? blocksHtml(ex.sharedBlocks)
      : `<article class="ltext ltext--note"><div class="ltext-body">${nl(ex.sharedText)}</div></article>`;
    const sliderNavHtml = isDtzSplit ? `
      <div class="fmc-slider-bar" id="rfSliderBar">
        <button type="button" class="fmc-slider-arrow" id="rfPrevBtn" aria-label="Vorherige Aufgabe">←</button>
        <div class="fmc-slider-dots">
          ${ex.items.map((it, i) => `<button type="button" class="fmc-slider-dot${i === 0 ? ' is-active' : ''}" data-slide="${i}">${esc(it.number || (i + 1))}</button>`).join('')}
        </div>
        <button type="button" class="fmc-slider-arrow" id="rfNextBtn" aria-label="Nächste Aufgabe">→</button>
        <button type="button" class="fmc-slider-all" id="rfAllBtn">Alle</button>
      </div>` : '';

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet${isDtzSplit ? ' sheet--wide' : ''}">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Lesen · <b>${esc(ex.group || ex.title)}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          ${isDtzSplit ? `
          <div class="fmc-split-layout">
            <div class="fmc-split-left zu-dtz-ads-col">${textHtml}</div>
            <div class="fmc-split-right">
              <div class="kv-form-title" style="margin-top:0;">${esc(ex.itemsTitle || 'Aussagen — richtig (+) oder falsch (–)?')}</div>
              ${sliderNavHtml}
              <div class="rf-items-list is-slider" id="rfItemsList">
                ${ex.items.map((it, i) => itemHtml(it, i, ex, true)).join('')}
              </div>
              <div class="actions" style="margin-top:22px;">
                <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
                <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
              </div>
            </div>
          </div>` : `
          ${textHtml}

          <div class="kv-form-title" style="margin-top:18px;">${esc(ex.itemsTitle || 'Aussagen — richtig (+) oder falsch (–)?')}</div>
          ${ex.items.map((it, i) => itemHtml(it, i, ex, false)).join('')}

          <div class="actions" style="margin-top:22px;">
            <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
          </div>`}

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
    let slideIdx = 0;
    let showAll = false;

    function updateSlider() {
      if (!isDtzSplit) return;
      const listEl = $('#rfItemsList');
      if (listEl) listEl.classList.toggle('is-slider', !showAll);
      $$('.rf-item-card').forEach((c, i) => {
        c.classList.toggle('is-slide-active', showAll || i === slideIdx);
      });
      $$('#rfSliderBar .fmc-slider-dot').forEach((d, i) => {
        d.classList.toggle('is-active', !showAll && i === slideIdx);
        d.classList.toggle('is-answered', selected[i] !== null);
        if (graded) {
          d.classList.toggle('is-correct', selected[i] === ex.items[i].correct);
          d.classList.toggle('is-wrong', selected[i] !== ex.items[i].correct);
        } else {
          d.classList.remove('is-correct', 'is-wrong');
        }
      });
      const prev = $('#rfPrevBtn'), next = $('#rfNextBtn'), allBtn = $('#rfAllBtn');
      if (prev) prev.disabled = showAll || slideIdx === 0;
      if (next) next.disabled = showAll || slideIdx === ex.items.length - 1;
      if (allBtn) allBtn.classList.toggle('is-active', showAll);
    }
    if (isDtzSplit) {
      updateSlider();
      $$('#rfSliderBar .fmc-slider-dot').forEach(d => d.addEventListener('click', () => {
        showAll = false;
        slideIdx = Number(d.dataset.slide);
        updateSlider();
      }));
      const prev = $('#rfPrevBtn'), next = $('#rfNextBtn'), allBtn = $('#rfAllBtn');
      if (prev) prev.addEventListener('click', () => { if (slideIdx > 0) { slideIdx--; updateSlider(); } });
      if (next) next.addEventListener('click', () => { if (slideIdx < ex.items.length - 1) { slideIdx++; updateSlider(); } });
      if (allBtn) allBtn.addEventListener('click', () => { showAll = !showAll; updateSlider(); });
    }

    function updateCheckBtn() { $('#checkBtn').disabled = selected.some(s => s === null); }

    $$('.hoeren-option').forEach(opt => opt.addEventListener('click', () => {
      if (graded) return;
      const i = Number(opt.dataset.item);
      selected[i] = opt.dataset.value === 'true';
      $$(`.hoeren-option[data-item="${i}"]`).forEach(o => o.classList.toggle('is-selected', o === opt));
      updateCheckBtn();
      updateSlider();
    }));

    function check() {
      if (graded || selected.some(s => s === null)) return;
      graded = true;
      let correctCount = 0;
      const explainRows = [];
      ex.items.forEach((item, i) => {
        const ok = selected[i] === item.correct;
        if (ok) correctCount++;
        $$(`.hoeren-option[data-item="${i}"]`).forEach(o => {
          const val = o.dataset.value === 'true';
          if (val === item.correct) o.classList.add('is-correct');
          else if (val === selected[i]) o.classList.add('is-wrong');
        });
        explainRows.push(`<div class="qa-item"><b>${item.number}. ${ok ? '✓' : '✗ (richtig: ' + answerName(ex, item.correct) + ')'}</b> ${esc(localizedText(item.explanationEs, item.explanationI18n) || '')}</div>`);
      });
      $('#checkBtn').disabled = true;
      const total = ex.items.length;
      $('#scoreText').textContent = `${correctCount}/${total}`;
      $('#levelText').textContent = ex.pointsPerItem ? `${correctCount * ex.pointsPerItem}/${total * ex.pointsPerItem} Punkte` : (correctCount === total ? 'perfekt' : '');
      $('#explainList').innerHTML = explainRows.join('');
      $('#results').classList.add('show');
      updateSlider();
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correctCount, total } }));
    }

    function reset() {
      graded = false;
      selected.fill(null);
      $('#checkBtn').disabled = true;
      $$('.hoeren-option').forEach(o => o.classList.remove('is-selected', 'is-correct', 'is-wrong'));
      $('#results').classList.remove('show');
      slideIdx = 0;
      showAll = false;
      updateSlider();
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
