/* ============================================================
   CTestEngine — motor reutilizable para renderizar y corregir
   cualquier ejercicio de tipo ctest definido en js/data/exercises.js
   ============================================================ */
window.CTestEngine = (function () {

  function localizedTip(seg) {
    const lang = I18n.getLang();
    if (lang === 'es') return seg.tip;
    return (seg.tipI18n && seg.tipI18n[lang]) || seg.tip;
  }
  // Abzeichen «Nivel A2 · Fácil» (Daten sind spanisch) → je nach Sprache: «Niveau A2 · Leicht», «Level A2 · Easy», …
  function levelLabelText(lbl) {
    const m = /^Nivel\s+(\S+)\s+·\s+(\S+)$/.exec(lbl || '');
    const diff = { 'Fácil': 'eng.ctest.diff.facil', 'Medio': 'eng.ctest.diff.medio', 'Avanzado': 'eng.ctest.diff.avanzado' };
    if (!m || !diff[m[2]]) return lbl;
    return I18n.tf('eng.ctest.levelLabel', { lv: m[1], d: I18n.t(diff[m[2]]) });
  }


  function render(mountEl, testData) {
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="margin-line"></div>

          <div class="sheet-topbar">
            <div class="pin-note">
              <div class="pin-dot"></div>
              Recuerda: usa <b>ä ö ü</b>, nunca "ae, oe, ue".
            </div>
          </div>

          <div class="head">
            <h1>C-Test · ${testData.topic}</h1>
            <div class="meta">
              <span>${I18n.t('engine.formato')} <b>onSET</b></span>
              <span>${levelLabelText(testData.levelLabel)}</span>
              <span id="timer" class="timer">05:00</span>
            </div>
          </div>

          <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>

          <div class="instructions">${I18n.getLang() === 'es' ? testData.introEs : ((testData.introI18n && testData.introI18n[I18n.getLang()]) || testData.introEs)} ${I18n.tf('content.ctest.minutes', { n: Math.round((testData.timeSeconds || 300) / 60) })}</div>

          <div class="hint-toggle-row">
            <label class="switch">
              <input type="checkbox" id="hideHintsToggle">
              <span class="switch-track"><span class="switch-thumb"></span></span>
            </label>
            <div class="hint-toggle-label">
              <b>${I18n.t('eng.ctest.modeExam')}</b>
              <span>${I18n.t('eng.ctest.modeExamDesc')}</span>
            </div>
          </div>

          <div class="test-text" id="testText"></div>

          <div class="actions">
            <button class="btn-check" id="checkBtn">${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
            <span class="progress-note" id="progressNote">${I18n.tf('eng.ctest.progress', { f: 0, t: 0 })}</span>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row">
              <div class="stamp">
                <div class="score" id="scoreText">–</div>
                <div class="level" id="levelText">–</div>
              </div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="tips-title">${I18n.t('eng.explprofesor')}</div>
            <div id="tipsList"></div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>
    `;

    const container = mountEl.querySelector('#testText');
    const blanks = [];

    testData.segments.forEach(seg => {
      if (seg.t === 'text') {
        container.appendChild(document.createTextNode(seg.v));
      } else {
        const wrap = document.createElement('span');
        wrap.className = 'blank-wrap';

        const prefixSpan = document.createElement('span');
        prefixSpan.className = 'prefix';
        prefixSpan.textContent = seg.prefix;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'blank';
        input.autocomplete = 'off';
        input.autocapitalize = 'off';
        input.spellcheck = false;

        const suffixLen = seg.answer.length - seg.prefix.length;
        input.size = Math.max(suffixLen + 1, 2);

        const hintBtn = document.createElement('button');
        hintBtn.type = 'button';
        hintBtn.className = 'hint-btn';
        hintBtn.textContent = '?';
        hintBtn.setAttribute('aria-label', I18n.t('engine.verpista'));

        const hintBubble = document.createElement('div');
        hintBubble.className = 'hint-bubble';
        hintBubble.textContent = localizedTip(seg);

        hintBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const isOpen = hintBubble.classList.contains('show');
          mountEl.querySelectorAll('.hint-bubble.show').forEach(el => el.classList.remove('show'));
          if (!isOpen) hintBubble.classList.add('show');
        });

        wrap.appendChild(prefixSpan);
        wrap.appendChild(input);
        wrap.appendChild(hintBtn);
        wrap.appendChild(hintBubble);
        container.appendChild(wrap);

        blanks.push({ ...seg, input, wrap });

        input.addEventListener('input', updateProgress);
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      }
    });

    function updateProgress() {
      const filled = blanks.filter(b => b.input.value.trim().length > 0).length;
      mountEl.querySelector('#progressNote').textContent = I18n.tf('eng.ctest.progress', { f: filled, t: blanks.length });
      const pct = Math.round((filled / blanks.length) * 100);
      mountEl.querySelector('#progressFill').style.width = pct + '%';
    }
    updateProgress();

    let timeLeft = testData.timeSeconds || 300;
    let timerId = null;
    let graded = false;

    function formatTime(t) {
      const m = String(Math.floor(t / 60)).padStart(2, '0');
      const s = String(t % 60).padStart(2, '0');
      return `${m}:${s}`;
    }

    function tick() {
      timeLeft--;
      const timerEl = mountEl.querySelector('#timer');
      timerEl.textContent = formatTime(Math.max(timeLeft, 0));
      if (timeLeft <= 30) timerEl.classList.add('low');
      if (timeLeft <= 0) { clearInterval(timerId); check(); }
    }
    function startTimer() {
      clearInterval(timerId);
      timeLeft = testData.timeSeconds || 300;
      const timerEl = mountEl.querySelector('#timer');
      timerEl.textContent = formatTime(timeLeft);
      timerEl.classList.remove('low');
      timerId = setInterval(tick, 1000);
    }
    startTimer();

    function check() {
      if (graded) return;
      graded = true;
      clearInterval(timerId);
      mountEl.querySelector('#checkBtn').disabled = true;

      let correctCount = 0;
      const tipsList = mountEl.querySelector('#tipsList');
      tipsList.innerHTML = '';

      blanks.forEach((b, idx) => {
        const suffix = b.answer.slice(b.prefix.length);
        const userVal = b.input.value.trim();
        const isCorrect = userVal.toLowerCase() === suffix.toLowerCase();
        b.input.disabled = true;

        if (isCorrect) {
          correctCount++;
          b.wrap.classList.add('correct');
        } else {
          b.wrap.classList.add('wrong');
          const corr = document.createElement('span');
          corr.className = 'correction';
          corr.textContent = suffix;
          b.wrap.appendChild(corr);

          const tipEl = document.createElement('div');
          tipEl.className = 'tip';
          tipEl.innerHTML = `<span class="num">${idx + 1}</span><span><span class="word">${b.answer}</span> — <span class="es">${localizedTip(b)}</span></span>`;
          tipsList.appendChild(tipEl);
        }
      });

      const pct = Math.round((correctCount / blanks.length) * 100);
      let level = 'A2';
      if (pct >= 90) level = 'C1';
      else if (pct >= 75) level = 'B2';
      else if (pct >= 50) level = 'B1';

      mountEl.querySelector('#scoreText').textContent = `${correctCount}/${blanks.length}`;
      mountEl.querySelector('#levelText').textContent = level;
      mountEl.querySelector('#resultSummary').innerHTML =
        I18n.tf('eng.ctest.score', { c: correctCount, t: blanks.length, p: pct, level: level });

      if (tipsList.children.length === 0) {
        tipsList.innerHTML = `<div class="tip"><span class="word" style="color:var(--correct)">${I18n.t('eng.excellent')}</span> ${I18n.t('eng.noErrors')}</div>`;
      }

      mountEl.querySelector('#results').classList.add('show');
      mountEl.querySelector('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Aviso a quien escuche (Progress, Player): se corrigió este ejercicio
      document.dispatchEvent(new CustomEvent('exercise:graded', {
        detail: { id: testData.id, correct: correctCount, total: blanks.length }
      }));
    }

    function reset() {
      graded = false;
      mountEl.querySelector('#checkBtn').disabled = false;
      mountEl.querySelector('#results').classList.remove('show');
      blanks.forEach(b => {
        b.input.value = '';
        b.input.disabled = false;
        b.input.classList.remove('correct', 'wrong');
        b.wrap.classList.remove('correct', 'wrong');
        const corr = b.wrap.querySelector('.correction');
        if (corr) corr.remove();
      });
      updateProgress();
      startTimer();
    }

    mountEl.querySelector('#checkBtn').addEventListener('click', check);
    mountEl.querySelector('#resetBtn').addEventListener('click', reset);
    document.addEventListener('click', () => {
      mountEl.querySelectorAll('.hint-bubble.show').forEach(el => el.classList.remove('show'));
    });

    // ---- Modo examen: mostrar/ocultar botones de pista ----
    const hideHintsToggle = mountEl.querySelector('#hideHintsToggle');
    const HINT_PREF_KEY = 'ondaf_hide_hints';

    function applyHintVisibility(hide) {
      mountEl.querySelectorAll('.hint-btn').forEach(btn => {
        btn.style.display = hide ? 'none' : 'inline-flex';
      });
      if (hide) {
        mountEl.querySelectorAll('.hint-bubble.show').forEach(el => el.classList.remove('show'));
      }
    }

    let storedPref = null;
    try { storedPref = localStorage.getItem(HINT_PREF_KEY); } catch (e) {}
    const initialHide = storedPref === '1';
    hideHintsToggle.checked = initialHide;
    applyHintVisibility(initialHide);

    hideHintsToggle.addEventListener('change', () => {
      applyHintVisibility(hideHintsToggle.checked);
      try { localStorage.setItem(HINT_PREF_KEY, hideHintsToggle.checked ? '1' : '0'); } catch (e) {}
    });

    // expose a hook so the page can add a "next test" button
    return {
      onGraded(callback) {
        mountEl.querySelector('#checkBtn').addEventListener('click', () => setTimeout(callback, 0));
      },
      nextRowEl: mountEl.querySelector('#nextRow'),
      resultsEl: mountEl.querySelector('#results'),
      stampRowEl: mountEl.querySelector('.stamp-row')
    };
  }

  return { render };
})();
