/* ============================================================
   ZUORDNUNG-ENGINE — Personen ↔ Anzeigen (Goethe A2 Lesen Teil 4 style)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Formato: un pool de anuncios con letra (a-f), más personas/situaciones
   que hay que emparejar con el anuncio correcto. SIEMPRE hay más
   anuncios que preguntas reales (uno ya se usa en el Beispiel, uno queda
   sin usar) y UNA de las preguntas no tiene solución entre los anuncios
   restantes (se marca con "X"). Corrección conjunta con un botón, como
   fide-mc-engine.js, pero con 7 opciones por ítem (a-f + X) en vez de 3.
   ex.notes = [{title, es, i18n}] (opcional: explicaciones adicionales tras los ítems, p. ej. por qué una opinión no corresponde a ningún título — Goethe B2 Lesen Teil 4).
   ex.exampleText (opcional, solo informativo), ex.contextTitle/ex.contextText (opcional: texto de contexto con título propio, p. ej. telc Pflege Lesen Teil 2: Aufnahmebericht), ex.ads[{key,url,text}],
   ex.items[{number,person,correct}] (correct: 'a'..'f' o 'X').
   ex.timerSec (optional, digitaler TestDaF · Lesen Aufgabentyp 4): Bearbeitungszeit in Sekunden — Anzeige + Knopf «Zeit starten»; nach Ablauf werden die Antworten gesperrt und ausgewertet (unbeantwortet = falsch); «Prüfen» beendet den Timer; «Nochmal» setzt ihn zurück. Ohne ex.timerSec ändert sich nichts. Schlüssel der Auswahl kommen aus ex.ads (a–h möglich); ex.noX blendet «X» aus.
   ============================================================ */
window.ZuordnungEngine = (function () {

  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }


  // Bearbeitungszeit (ex.timerSec), 6 Sprachen — wie in fide-mc-, Lückentext- und Abschnitte-Engine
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
  function getZuordnungTimerSec(ex) {
    if (ex && ex.timerSec) return ex.timerSec;
    if (ex && ex.exam === 'oif') return 600;
    return 0;
  }

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }

  function adCardHtml(ad, ex, isCompact) {
    if (ad.image) {
      return `<div class="flashcard zu-ad" data-ad-key="${esc(ad.key)}" style="text-align:left; padding:12px;">
      <span class="zu-ad-used">✓ gewählt</span>
      <div class="flash-thema">Bild ${esc(ad.key)}</div>
      <img src="${esc(ad.image)}" alt="${esc(ad.alt || 'Bild ' + ad.key)}" style="display:block; width:100%; height:auto; margin-top:8px; border-radius:12px;">
    </div>`;
    }
    if (isCompact) {
      return `<div class="flashcard zu-ad zu-ad--compact" data-ad-key="${esc(ad.key)}">
      <span class="zu-ad-key">${esc(ad.key)}</span>
      <div class="zu-ad-text">${nl(ad.text)}</div>
      <span class="zu-ad-used"></span>
    </div>`;
    }
    return `<div class="flashcard zu-ad" data-ad-key="${esc(ad.key)}" style="text-align:left; padding:16px;">
      <span class="zu-ad-used">✓ gewählt</span>
      <div class="flash-thema">${ad.url ? esc(ad.key) + ' · ' + esc(ad.url) : esc((ex && ex.adLabel) || 'Anzeige') + ' ' + esc(ad.key)}</div>
      <div class="zu-ad-text" style="font-size:14px; color:var(--ink); margin-top:6px; line-height:1.5;">${nl(ad.text)}</div>
    </div>`;
  }

  // noneKey: Bezeichnung der Antwort «keine Anzeige passt» (Standard «X» wie Goethe A2; Goethe B1 Lesen Teil 3 verwendet «0»)
  function itemHtml(item, idx, keys, withX, noneKey) {
    const audioHtml = item.audio
      ? `<div class="hoeren-qaudio" data-src="${esc(item.audio)}" style="margin:6px 0 8px;"><button type="button" class="hoeren-qaudio-btn">▶ Text anhören</button><span class="hoeren-qaudio-count"></span></div>`
      : '';
    return `
      <div class="zu-item" data-item="${idx}">
        <div class="zu-item-head">
          <span class="zu-item-num">${esc(item.number)}</span>
          <span class="zu-item-pick" data-pick="${idx}">Noch keine Antwort gewählt</span>
        </div>
        ${item.person ? `<div class="zu-item-text">${nl(item.person)}</div>` : ''}
        ${audioHtml}
        <div class="zu-chips" data-item="${idx}">
          ${keys.concat(withX ? [noneKey || 'X'] : []).map(k => `
            <button type="button" class="zu-chip hoeren-option${k === (noneKey || 'X') && withX ? ' zu-chip--none' : ''}" data-item="${idx}" data-letter="${esc(k)}">${esc(k)}</button>`).join('')}
        </div>
      </div>`;
  }

  function render(mountEl, ex) {
    const keys = ex.ads.map(a => a.key).filter(k => k !== ex.exampleUsedKey);
    const hasAudio = ex.items.some(it => !!it.audio);
    const isDtzSplit = !hasAudio;
    const isCompactAds = !hasAudio && ex.ads.length > 0 && ex.ads.every(a => !a.image && !a.url && (a.text || '').length <= 130);
    const sliderNavHtml = isDtzSplit ? `
      <div class="fmc-slider-bar" id="zuSliderBar">
        <button type="button" class="fmc-slider-arrow" id="zuPrevBtn" aria-label="Vorherige Aufgabe">←</button>
        <div class="fmc-slider-dots">
          ${ex.items.map((it, i) => `<button type="button" class="fmc-slider-dot${i === 0 ? ' is-active' : ''}" data-slide="${i}">${esc(it.number || (i + 1))}</button>`).join('')}
        </div>
        <button type="button" class="fmc-slider-arrow" id="zuNextBtn" aria-label="Nächste Aufgabe">→</button>
        <button type="button" class="fmc-slider-all" id="zuAllBtn">Alle</button>
      </div>` : '';

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet${(hasAudio || isDtzSplit) ? ' sheet--wide' : ''}">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} ${hasAudio ? 'Hören' : 'Lesen'} · <b>${esc(ex.group || ex.title)}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          ${getZuordnungTimerSec(ex) ? `
          <div class="schreiben-timer-bar" id="timerBar">
            <div class="st-left">
              <span class="st-icon">⏱️</span>
              <span class="st-label">${tt('label')}</span>
              <b class="st-clock" id="timerClock">${fmtTime(getZuordnungTimerSec(ex))}</b>
              <span class="st-official-hint">(${Math.round(getZuordnungTimerSec(ex) / 60)} Min. Prüfungszeit)</span>
            </div>
            <div class="st-right">
              <button class="btn-check st-start-btn" id="timerBtn" type="button">▶️ ${tt('start')}</button>
              <span class="st-note" id="timerNote"></span>
            </div>
          </div>` : ''}
          ${ex.exampleText ? `<article class="ltext ltext--note"><div class="ltext-body"><b>Beispiel:</b> ${nl(ex.exampleText)}</div></article>` : ''}
          ${ex.contextText ? `<article class="ltext ltext--note"><div class="ltext-body">${ex.contextTitle ? `<b>${esc(ex.contextTitle)}</b> ` : ''}${nl(ex.contextText)}</div></article>` : ''}

          ${hasAudio ? `
          <div class="zu-ha-layout">
            <div class="zu-ha-sticky">
              <div class="kv-form-title" style="margin-top:0;">${esc(ex.adsTitle || 'Antworten (a–e)')}</div>
              <div class="zu-ha-answers">${ex.ads.map(a => adCardHtml(a, ex)).join('')}</div>
            </div>
            <div>
              <div class="kv-form-title" style="margin-top:0;">${esc(ex.itemsTitle || 'Texte — welche Antwort passt?')}</div>
              ${ex.items.map((it, i) => itemHtml(it, i, keys, !ex.noX, ex.noneKey)).join('')}
            </div>
          </div>
          <div class="actions" style="margin-top:22px;">
            <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
          </div>` : isDtzSplit ? `
          <div class="fmc-split-layout">
            <div class="fmc-split-left zu-dtz-ads-col">
              <div class="kv-form-title" style="margin-top:0;">${esc(ex.adsTitle || 'Anzeigen')}</div>
              <div class="zu-ha-answers${isCompactAds ? ' zu-ha-answers--compact' : ''}">${ex.ads.map(a => adCardHtml(a, ex, isCompactAds)).join('')}</div>
            </div>
            <div class="fmc-split-right">
              <div class="kv-form-title" style="margin-top:0;">${esc(ex.itemsTitle || 'Personen — welche Anzeige passt?')}</div>
              ${sliderNavHtml}
              <div class="zu-items-list is-slider" id="zuItemsList">
                ${ex.items.map((it, i) => itemHtml(it, i, keys, !ex.noX, ex.noneKey)).join('')}
              </div>
              <div class="actions" style="margin-top:22px;">
                <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
                <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
              </div>
            </div>
          </div>` : `
          <div class="kv-form-title" style="margin-top:18px;">${esc(ex.adsTitle || 'Anzeigen')}</div>
          <div class="flashcard-grid">${ex.ads.map(a => adCardHtml(a, ex)).join('')}</div>

          <div class="kv-form-title" style="margin-top:24px;">${esc(ex.itemsTitle || 'Personen — welche Anzeige passt?')}</div>
          ${ex.items.map((it, i) => itemHtml(it, i, keys, !ex.noX, ex.noneKey)).join('')}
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
      const listEl = $('#zuItemsList');
      if (listEl) listEl.classList.toggle('is-slider', !showAll);
      $$('.zu-item').forEach((c, i) => {
        c.classList.toggle('is-slide-active', showAll || i === slideIdx);
      });
      $$('#zuSliderBar .fmc-slider-dot').forEach((d, i) => {
        d.classList.toggle('is-active', !showAll && i === slideIdx);
        d.classList.toggle('is-answered', selected[i] !== null);
        if (graded) {
          d.classList.toggle('is-correct', selected[i] === ex.items[i].correct);
          d.classList.toggle('is-wrong', selected[i] !== ex.items[i].correct);
        } else {
          d.classList.remove('is-correct', 'is-wrong');
        }
      });
      const prev = $('#zuPrevBtn'), next = $('#zuNextBtn'), allBtn = $('#zuAllBtn');
      if (prev) prev.disabled = showAll || slideIdx === 0;
      if (next) next.disabled = showAll || slideIdx === ex.items.length - 1;
      if (allBtn) allBtn.classList.toggle('is-active', showAll);
    }
    if (isDtzSplit) {
      updateSlider();
      $$('#zuSliderBar .fmc-slider-dot').forEach(d => d.addEventListener('click', () => {
        showAll = false;
        slideIdx = Number(d.dataset.slide);
        updateSlider();
      }));
      const prev = $('#zuPrevBtn'), next = $('#zuNextBtn'), allBtn = $('#zuAllBtn');
      if (prev) prev.addEventListener('click', () => { if (slideIdx > 0) { slideIdx--; updateSlider(); } });
      if (next) next.addEventListener('click', () => { if (slideIdx < ex.items.length - 1) { slideIdx++; updateSlider(); } });
      if (allBtn) allBtn.addEventListener('click', () => { showAll = !showAll; updateSlider(); });
    }

    const noneK = String(ex.noneKey || 'X');
    function refreshUsed() {
      const usedBy = new Map();
      selected.forEach((v, idx) => {
        if (v && v !== noneK) usedBy.set(v, ex.items[idx].number || (idx + 1));
      });
      $$('.zu-ad').forEach(a => {
        const key = a.dataset.adKey;
        const owner = usedBy.get(key);
        const isUsed = owner !== undefined;
        a.classList.toggle('is-used', isUsed);
        const badge = a.querySelector('.zu-ad-used');
        if (badge) badge.textContent = isUsed ? `✓ Nr. ${owner}` : '✓ gewählt';
      });
      ex.items.forEach((it, i) => {
        const cur = selected[i];
        const card = mountEl.querySelector(`.zu-item[data-item="${i}"]`);
        if (card) card.classList.toggle('has-selection', !!cur);
        const pick = mountEl.querySelector(`[data-pick="${i}"]`);
        const adLbl = (ex && ex.adLabel) || 'Anzeige';
        if (pick) { pick.classList.toggle('is-chosen', !!cur); pick.textContent = cur ? (cur === noneK ? 'Keine ' + adLbl + ' passt (' + noneK + ')' : adLbl + ' ' + cur) : 'Noch keine ' + adLbl + ' gewählt'; }
        $$(`.zu-chip[data-item="${i}"]`).forEach(o => {
          const l = o.dataset.letter;
          const owner = usedBy.get(l);
          const taken = cur !== l && l !== noneK && owner !== undefined;
          o.classList.toggle('is-selected', cur === l);
          o.classList.toggle('is-unselected', !!cur && cur !== l);
          o.classList.toggle('is-taken', taken);
          o.disabled = graded || taken;
          o.title = taken ? `Bereits bei Nr. ${owner} gewählt` : (cur === l ? 'Klicken zum Abwählen' : '');
        });
      });
    }
    function updateCheckBtn() { $('#checkBtn').disabled = selected.some(s => s === null); }

    $$('.hoeren-option').forEach(opt => opt.addEventListener('click', () => {
      if (graded || opt.disabled) return;
      startTimer();
      const i = Number(opt.dataset.item);
      const l = opt.dataset.letter;
      selected[i] = (selected[i] === l) ? null : l;
      refreshUsed();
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
        const zc = mountEl.querySelector(`.zu-item[data-item="${i}"]`);
        if (zc) zc.classList.add(ok ? 'is-correct' : 'is-wrong');
        $$(`.zu-chip[data-item="${i}"]`).forEach(o => {
          o.disabled = true;
          o.classList.remove('is-unselected', 'is-taken');
          if (o.dataset.letter === item.correct) o.classList.add('is-correct');
          else if (o.dataset.letter === selected[i]) o.classList.add('is-wrong');
        });
        explainRows.push(`<div class="qa-item"><b>${item.number}. ${ok ? '✓' : '✗ (richtig: ' + item.correct + ')'}</b> ${esc(localizedText(item.explanationEs, item.explanationI18n) || '')}</div>`);
      });
      (ex.notes || []).forEach(n => explainRows.push(`<div class="qa-item"><b>${esc(n.title)}</b> ${esc(localizedText(n.es, n.i18n) || '')}</div>`));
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

    let stopTimer = function () {}, resetTimer = function () {}, startTimer = function () {};
    const timerSec = getZuordnungTimerSec(ex);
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

    function reset() {
      resetTimer();
      graded = false;
      selected.fill(null);
      $('#checkBtn').disabled = true;
      $$('.zu-chip').forEach(o => { o.disabled = false; o.classList.remove('is-selected', 'is-unselected', 'is-taken', 'is-correct', 'is-wrong'); });
      $$('.zu-item').forEach(c => c.classList.remove('has-selection', 'is-correct', 'is-wrong'));
      refreshUsed();
      $('#results').classList.remove('show');
      slideIdx = 0;
      showAll = false;
      updateSlider();
    }

    $('#checkBtn').addEventListener('click', () => { stopTimer(); check(); });
    $('#resetBtn').addEventListener('click', reset);

    // Optionales Einzel-Audio pro Aufgabe (z. B. ÖIF Hören und antworten)
    const maxPlays = ex.maxPlays !== undefined ? ex.maxPlays : null;
    const qAudios = $$('.hoeren-qaudio');
    if (qAudios.length) {
      let activeBox = null;
      const qa = document.createElement('audio');
      qa.preload = 'metadata';
      const boxState = new WeakMap();
      function updateQBox(box) {
        const st = boxState.get(box);
        const btn = box.querySelector('.hoeren-qaudio-btn');
        const cnt = box.querySelector('.hoeren-qaudio-count');
        const playing = activeBox === box && !qa.paused;
        btn.textContent = playing ? '⏸ Pause' : '▶ Text anhören';
        btn.disabled = st.locked;
        box.classList.toggle('is-playing', playing);
        box.classList.toggle('is-locked', st.locked);
        cnt.textContent = maxPlays ? `${st.plays}/${maxPlays} gehört` : `${st.plays}× gehört`;
      }
      qAudios.forEach(box => {
        boxState.set(box, { plays: 0, inProgress: false, locked: false });
        updateQBox(box);
        box.querySelector('.hoeren-qaudio-btn').addEventListener('click', () => {
          const st = boxState.get(box);
          if (st.locked) return;
          if (activeBox === box && !qa.paused) { qa.pause(); return; }
          if (activeBox !== box) {
            const prev = activeBox;
            qa.pause();
            if (prev) {
              const pst = boxState.get(prev);
              if (pst && maxPlays && pst.inProgress && pst.plays >= maxPlays) { pst.locked = true; }
              if (pst) pst.inProgress = false;
              updateQBox(prev);
            }
            activeBox = box;
            qa.src = box.dataset.src;
          }
          if (!maxPlays) st.plays++;
          else if (!st.inProgress) { st.inProgress = true; st.plays++; }
          qa.play().catch(() => {});
          updateQBox(box);
        });
      });
      qa.addEventListener('pause', () => { if (activeBox) updateQBox(activeBox); });
      qa.addEventListener('ended', () => {
        if (!activeBox) return;
        const st = boxState.get(activeBox);
        st.inProgress = false;
        if (maxPlays && st.plays >= maxPlays) st.locked = true;
        updateQBox(activeBox);
      });
    }

    return {
      // Prüfungsmodus: Abgabe auch mit unbeantworteten Aufgaben (zählen als falsch)
      finish() { stopTimer(); check(true); },
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render };
})();
