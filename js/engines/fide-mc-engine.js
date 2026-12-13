/* ============================================================
   FIDE-MC ENGINE — fide (Schweiz) · Lesen, Multiple Choice (3 Optionen)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Cubre los DOS formatos de opción múltiple de fide Lesen que todavía
   no existían en el proyecto (Modul 5 Aufgabe 9, Modul 6 Aufgabe 11):
     - ex.sharedText (opcional): un texto largo compartido, mostrado una
       sola vez arriba (Aufgabe 9: "2-mal aus 3 Optionen die zutreffende
       Zusammenfassung auswählen" — mismo texto, 2 preguntas).
     - ex.items[]: cada item puede traer su PROPIO texto corto (ex.text,
       Aufgabe 11: "4 kurze Texte, zu jedem 3 Aussagen") o ninguno (usa
       sharedText). Cada item = 1 pregunta con 3 opciones (a/b/c).
   Reutiliza las clases .hoeren-option/.hoeren-radio ya definidas en
   css/style.css (mismo estilo que ÖIF Lesen Teil 3) — sin CSS nuevo.
   Corrección conjunta con un solo botón (como Goethe Lesen Teil 1).
   ex.timerSec (opcional, digitaler TestDaF · Lesen Aufgabentyp 3): Bearbeitungszeit in Sekunden — Anzeige + Knopf «Zeit starten»;
   nach Ablauf werden die Antworten gesperrt und ausgewertet (unbeantwortet = falsch); «Prüfen» beendet den Timer; «Nochmal» setzt ihn zurück.
   Ohne ex.timerSec ändert sich nichts.
   ============================================================ */
window.FideMcEngine = (function () {

  // Bearbeitungszeit (ex.timerSec), 6 Sprachen — wie in der Lückentext- und der Abschnitte-Engine
  const TIMER_T = {
    de: { label: 'Bearbeitungszeit:', start: 'Zeit starten', end: 'Die Zeit ist abgelaufen; die Antworten wurden ausgewertet (unbeantwortet = falsch).' },
    es: { label: 'Tiempo de trabajo:', start: 'Empezar el tiempo', end: 'Se acabó el tiempo; las respuestas se corrigieron (sin responder = incorrecta).' },
    en: { label: 'Working time:', start: 'Start the clock', end: 'Time is up; the answers have been marked (unanswered = wrong).' },
    tr: { label: 'Çalışma süresi:', start: 'Süreyi başlat', end: 'Süre doldu; cevaplar değerlendirildi (cevapsız = yanlış).' },
    pl: { label: 'Czas pracy:', start: 'Włącz czas', end: 'Czas minął; odpowiedzi zostały sprawdzone (bez odpowiedzi = błąd).' },
    hi: { label: 'कार्य का समय:', start: 'समय शुरू करें', end: 'समय समाप्त; उत्तरों की जाँच हो गई (बिना उत्तर = गलत)।' }
  };
  function tlang() { return (window.I18n && I18n.getLang && I18n.getLang()) || 'de'; }
  function tt(k) { const t = TIMER_T[tlang()] || TIMER_T.de; return t[k]; }
  function fmtTime(sec) { const m = Math.floor(Math.max(0, sec) / 60), r = Math.max(0, sec) % 60; return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'); }
  function getFideMcTimerSec(ex) {
    if (ex && ex.timerSec) return ex.timerSec;
    if (ex && ex.exam === 'oif') return ex.module === 'wortschatz-grammatik' ? 300 : 600;
    return 0;
  }

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }
  function imageBlockHtml(ex) {
    if (!ex.image) return '';
    return `<div class="storycard" style="margin:14px 0;"><img src="${esc(ex.image)}" alt="${esc(ex.title)}"></div>`;
  }

  // item.images = [Pfad, …] (z. B. 4 Wappen, nummeriert 1–4, oder 1 Foto/Karte), item.imageAlt, item.imageCredit (Bildnachweis). Eingeführt für den Einbürgerungstest.
  function itemImagesHtml(item) {
    if (!item.images || !item.images.length) return '';
    const many = item.images.length > 1;
    return `<div class="fmc-images" style="display:flex; flex-wrap:wrap; gap:12px; margin:10px 0;">${item.images.map((src, k) => `
      <figure style="margin:0; text-align:center;"><img src="${esc(src)}" alt="${esc(item.imageAlt || '')}${many ? ' ' + (k + 1) : ''}" loading="lazy" style="max-width:100%; max-height:${many ? 190 : 420}px; border:1px solid #ddd; border-radius:6px; background:#fff;">${many ? `<figcaption><b>${k + 1}</b></figcaption>` : ''}</figure>`).join('')}</div>${item.imageCredit ? `<div style="font-size:12px; opacity:.7; margin:-4px 0 8px;">${esc(item.imageCredit)}</div>` : ''}`;
  }

  // ex.sharedBlocks (optional, KDE Lesen Aufgabe 1): geordnete Blöcke eines Programms/Aushangs.
  //   {head, sub}                       → Überschrift (+ Datumszeile)
  //   {title, text}                     → Abschnitt mit Fliesstext (z. B. «Anreise», «Festende»)
  //   {title, columns:[…], rows:[[…]]}  → Tabelle (z. B. «Zeit | Veranstaltung | Organisator»)
  // Wird zusätzlich zu / statt ex.sharedText angezeigt; ohne sharedBlocks ändert sich nichts.
  function blocksHtml(blocks) {
    if (!blocks || !blocks.length) return '';
    const inner = blocks.map(b => {
      if (b.head) return `<div class="fmc-head"><div class="fmc-h1">${esc(b.head)}</div>${b.sub ? `<div class="fmc-sub">${esc(b.sub)}</div>` : ''}</div>`;
      if (b.columns) return `<div class="fmc-block">${b.title ? `<div class="fmc-h2">${esc(b.title)}</div>` : ''}<div class="fmc-table-wrap"><table class="fmc-table"><thead><tr>${b.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
      return `<div class="fmc-block">${b.title ? `<div class="fmc-h2">${esc(b.title)}</div>` : ''}<div>${nl(b.text)}</div></div>`;
    }).join('');
    return `<article class="ltext ltext--note fmc-prog"><div class="ltext-body">${inner}</div></article>`;
  }

  function itemHtml(item, idx, hideText) {
    const num = item.number || (idx + 1);
    const hasMeta = item.area || item.points;
    return `
      <div class="fmc-question-card" data-item="${idx}">
        <div class="fmc-q-head">
          <div class="fmc-q-title-left">
            <span class="fmc-q-num">${num}</span>
            ${item.label ? `<span class="fmc-q-label">${esc(item.label)}</span>` : ''}
          </div>
          ${hasMeta ? `
            <div class="fmc-q-meta">
              ${item.area ? `<span class="fmc-q-area">${esc(item.area)}</span>` : ''}
              ${item.points ? `<span class="fmc-q-pts">${item.points} ${item.points === 1 ? 'Punkt' : 'Punkte'}</span>` : ''}
            </div>` : ''}
        </div>
        ${!hideText && item.text ? `<div class="fmc-q-text-box">${nl(item.text)}</div>` : ''}
        ${item.question ? `<div class="fmc-q-prompt">${esc(item.question)}</div>` : ''}
        ${itemImagesHtml(item)}
        <div class="fmc-options" data-item="${idx}">
          ${item.options.map(o => {
            const keyText = o.display !== undefined ? o.display : o.key;
            return `
            <button type="button" class="fmc-opt" data-item="${idx}" data-letter="${o.key}">
              <span class="fmc-opt-key">${esc(keyText)}</span>
              <span class="fmc-opt-label">${esc(o.label)}</span>
              <span class="fmc-opt-radio" aria-hidden="true"></span>
            </button>`;
          }).join('')}
        </div>
      </div>`;
  }

  // ex.example = { question, options:[{key,label}], correct } (optional): gelöstes Beispiel vor den Aufgaben (ÖSD B2 Lesen Aufgabe 1: «siehe Beispiel»). Nicht anklickbar, zählt nicht mit.
  function exampleHtml(exm) {
    if (!exm) return '';
    return `
      <div class="fmc-example" style="margin:18px 0 6px; padding:12px 14px; border:1px dashed var(--border, #bbb); border-radius:10px;">
        <div class="kv-form-title" style="margin:0 0 6px;">Beispiel</div>
        <div class="instructions" style="margin:6px 0;">${esc(exm.question)}</div>
        ${exm.options.map(o => `<div class="fmc-ex-opt" style="margin:4px 0;${o.key === exm.correct ? ' font-weight:700;' : ''}">${esc(o.display !== undefined ? o.display : o.key + ')')} ${esc(o.label)}${o.key === exm.correct ? ' ✓' : ''}</div>`).join('')}
      </div>`;
  }

  function render(mountEl, ex) {
    const timerSec = getFideMcTimerSec(ex);
    const isItemTextSplit = !ex.sharedText && !(ex.sharedBlocks && ex.sharedBlocks.length) && ex.items.some(it => !!it.text);
    const isDtzSplit = (!!ex.sharedText || !!(ex.sharedBlocks && ex.sharedBlocks.length)) || isItemTextSplit;
    const itemTextOwner = [];
    let lastTextIdx = -1;
    ex.items.forEach((it, i) => {
      if (it.text) lastTextIdx = i;
      itemTextOwner.push(lastTextIdx);
    });
    const itemTextsHtml = isItemTextSplit
      ? ex.items.map((it, i) => it.text ? `<article class="ltext ltext--note fmc-split-text-block" data-text-idx="${i}" style="margin-bottom:14px;"><div class="ltext-body">${nl(it.text)}</div></article>` : '').join('')
      : '';
    const sharedHtml = `
      ${imageBlockHtml(ex)}
      ${blocksHtml(ex.sharedBlocks)}
      ${ex.sharedText ? `<article class="ltext ltext--note"><div class="ltext-body">${nl(ex.sharedText)}</div></article>` : ''}
      ${itemTextsHtml}
    `;
    const sliderNavHtml = isDtzSplit ? `
      <div class="fmc-slider-bar" id="fmcSliderBar">
        <button type="button" class="fmc-slider-arrow" id="fmcPrevBtn" aria-label="Vorherige Aufgabe">←</button>
        <div class="fmc-slider-dots">
          ${ex.items.map((it, i) => `<button type="button" class="fmc-slider-dot${i === 0 ? ' is-active' : ''}" data-slide="${i}">${it.number || (i + 1)}</button>`).join('')}
        </div>
        <button type="button" class="fmc-slider-arrow" id="fmcNextBtn" aria-label="Nächste Aufgabe">→</button>
        <button type="button" class="fmc-slider-all" id="fmcAllBtn">Alle</button>
      </div>` : '';
    const questionsBlockHtml = `
      ${exampleHtml(ex.example)}
      ${sliderNavHtml}
      <div class="fmc-questions-list${isDtzSplit ? ' is-slider' : ''}" id="fmcQuestionsList">
        ${ex.items.map((it, i) => itemHtml(it, i, isItemTextSplit)).join('')}
      </div>
      <div class="actions" style="margin-top:22px;">
        <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
        <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
      </div>`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet${isDtzSplit ? ' sheet--wide' : ''}">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} ${esc(ex.pinLabel || 'Lesen')} · <b>${esc(ex.group || ex.title)}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          ${timerSec ? `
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
          </div>` : ''}
          ${isDtzSplit ? `
          <div class="fmc-split-layout">
            <div class="fmc-split-left zu-dtz-ads-col">${sharedHtml}</div>
            <div class="fmc-split-right">${questionsBlockHtml}</div>
          </div>` : `${sharedHtml}${questionsBlockHtml}`}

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
      const listEl = $('#fmcQuestionsList');
      if (listEl) listEl.classList.toggle('is-slider', !showAll);
      $$('.fmc-question-card').forEach((c, i) => {
        c.classList.toggle('is-slide-active', showAll || i === slideIdx);
      });
      $$('.fmc-slider-dot').forEach((d, i) => {
        d.classList.toggle('is-active', !showAll && i === slideIdx);
        d.classList.toggle('is-answered', selected[i] !== null);
        if (graded) {
          d.classList.toggle('is-correct', selected[i] === ex.items[i].correct);
          d.classList.toggle('is-wrong', selected[i] !== ex.items[i].correct);
        } else {
          d.classList.remove('is-correct', 'is-wrong');
        }
      });
      const prev = $('#fmcPrevBtn'), next = $('#fmcNextBtn'), allBtn = $('#fmcAllBtn');
      if (prev) prev.disabled = showAll || slideIdx === 0;
      if (next) next.disabled = showAll || slideIdx === ex.items.length - 1;
      if (allBtn) allBtn.classList.toggle('is-active', showAll);
      if (isItemTextSplit) {
        const ownerIdx = itemTextOwner[slideIdx];
        $$('.fmc-split-text-block').forEach(blk => {
          const bIdx = Number(blk.dataset.textIdx);
          blk.style.display = (showAll || bIdx === ownerIdx) ? '' : 'none';
        });
      }
    }
    if (isDtzSplit) {
      updateSlider();
      $$('.fmc-slider-dot').forEach(d => d.addEventListener('click', () => {
        showAll = false;
        slideIdx = Number(d.dataset.slide);
        updateSlider();
      }));
      const prev = $('#fmcPrevBtn'), next = $('#fmcNextBtn'), allBtn = $('#fmcAllBtn');
      if (prev) prev.addEventListener('click', () => { if (slideIdx > 0) { slideIdx--; updateSlider(); } });
      if (next) next.addEventListener('click', () => { if (slideIdx < ex.items.length - 1) { slideIdx++; updateSlider(); } });
      if (allBtn) allBtn.addEventListener('click', () => { showAll = !showAll; updateSlider(); });
    }

    function updateCheckBtn() {
      $('#checkBtn').disabled = selected.some(s => s === null);
    }

    let stopTimer = function () {}, resetTimer = function () {}, startTimer = function () {};
    if (timerSec) {
      let left = timerSec, iv = null;
      const clock = $('#timerClock'), btn = $('#timerBtn'), note = $('#timerNote'), bar = $('#timerBar');
      stopTimer = function () { if (iv) { clearInterval(iv); iv = null; } if (bar) bar.classList.remove('is-running'); };
      resetTimer = function () {
        stopTimer(); left = timerSec;
        if (clock) clock.textContent = fmtTime(left);
        if (btn) { btn.disabled = false; btn.textContent = '▶️ ' + tt('start'); }
        if (bar) bar.classList.remove('is-running', 'is-warning');
        if (note) note.textContent = '';
      };
      startTimer = function () {
        if (iv || graded) return;
        if (btn) { btn.disabled = true; btn.textContent = '⏱️ Läuft ...'; }
        if (bar) bar.classList.add('is-running');
        iv = setInterval(() => {
          left--;
          if (clock) clock.textContent = fmtTime(left);
          if (left <= 120 && bar) bar.classList.add('is-warning');
          if (left <= 0) { stopTimer(); if (note) note.textContent = tt('end'); check(true); }
        }, 1000);
      };
      if (btn) btn.addEventListener('click', startTimer);
    }

    $$('.fmc-opt').forEach(opt => opt.addEventListener('click', () => {
      if (graded) return;
      startTimer();
      const i = Number(opt.dataset.item);
      selected[i] = opt.dataset.letter;
      const card = mountEl.querySelector(`.fmc-question-card[data-item="${i}"]`);
      if (card) card.classList.add('has-selection');
      $$(`.fmc-opt[data-item="${i}"]`).forEach(o => {
        o.classList.toggle('is-selected', o === opt);
        o.classList.toggle('is-unselected', o !== opt);
      });
      updateCheckBtn();
      updateSlider();
    }));

    function check(force) {
      if (graded || (force !== true && selected.some(s => s === null))) return;
      graded = true;
      let correctCount = 0;
      const explainRows = [];
      ex.items.forEach((item, i) => {
        const ok = selected[i] === item.correct;
        if (ok) correctCount++;
        const card = mountEl.querySelector(`.fmc-question-card[data-item="${i}"]`);
        if (card) card.classList.add(ok ? 'is-correct' : 'is-wrong');
        $$(`.fmc-opt[data-item="${i}"]`).forEach(o => {
          o.disabled = true;
          if (o.dataset.letter === item.correct) {
            o.classList.remove('is-unselected');
            o.classList.add('is-correct');
          } else if (o.dataset.letter === selected[i]) {
            o.classList.remove('is-unselected');
            o.classList.add('is-wrong');
          }
        });
        explainRows.push(`<div class="qa-item"><b>${item.number ? item.number + '. ' : ''}${ok ? '✓' : '✗ (richtig: ' + item.correct + ')'}</b> ${esc(localizedText(item.explanationEs, item.explanationI18n))}</div>`);
      });
      $('#checkBtn').disabled = true;
      const total = ex.items.length;
      $('#scoreText').textContent = `${correctCount}/${total}`;
      $('#levelText').textContent = ex.pointsPerItem ? `${correctCount * ex.pointsPerItem}/${total * ex.pointsPerItem} Punkte` : (correctCount === total ? 'perfekt' : '');
      // ex.items[].points / ex.passPoints: gewichtete Fragen (ÖIF Werte- und Orientierungswissen: 2 bzw. 3 Punkte, bestanden ab 25 von 45)
      if (ex.items.some(it => it.points)) {
        let earned = 0, max = 0;
        ex.items.forEach((it, i) => { const p = it.points || 1; max += p; if (selected[i] === it.correct) earned += p; });
        $('#levelText').textContent = `${earned}/${max} Punkte` + (ex.passPoints ? (earned >= ex.passPoints ? ' · Bestanden' : ' · Nicht bestanden') + ` (≥ ${ex.passPoints})` : '');
      }
      // ex.passScore: Bestehensgrenze (Einbürgerungstest: 17 von 33 Fragen)
      if (ex.passScore) $('#levelText').textContent = correctCount >= ex.passScore ? `Bestanden (≥ ${ex.passScore})` : `Nicht bestanden (nötig: ${ex.passScore})`;
      $('#explainList').innerHTML = explainRows.join('');
      $('#results').classList.add('show');
      updateSlider();
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correctCount, total } }));
    }

    function reset() {
      resetTimer();
      graded = false;
      selected.fill(null);
      $('#checkBtn').disabled = true;
      $$('.fmc-question-card').forEach(c => c.classList.remove('has-selection', 'is-correct', 'is-wrong'));
      $$('.fmc-opt').forEach(o => {
        o.disabled = false;
        o.classList.remove('is-selected', 'is-unselected', 'is-correct', 'is-wrong');
      });
      $('#results').classList.remove('show');
      slideIdx = 0;
      showAll = false;
      updateSlider();
    }

    $('#checkBtn').addEventListener('click', () => { stopTimer(); check(); });
    $('#resetBtn').addEventListener('click', reset);

    return {
      // Prüfungsmodus: Abgabe auch mit unbeantworteten Aufgaben (zählen als falsch)
      finish() { stopTimer(); check(true); },
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render };
})();
