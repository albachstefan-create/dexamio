/* ============================================================
   FIDE-SPRECHEN-A2 ENGINE — fide A2 (Schweiz) · Sprechen
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   3 Aufgaben (a diferencia de A1, que tiene 2):
     Aufgabe 1 — Situationsbeschreibung (1 imagen, libre, cuenta como
       apertura normal de la Übung, igual que cualquier otro ejercicio).
     Aufgabe 2 — Telefonat (Simulation): oculta detrás de un botón,
       consume 1 apertura EXTRA propia (id virtual `${id}--aufgabe2`).
     Aufgabe 3 — Gespräch: oculta detrás de OTRO botón, consume 1
       apertura EXTRA más (id virtual `${id}--aufgabe3`).
   Misma lógica de cupo que fide-sprechen-engine.js (A1): cada motor
   hace su propia verificación (Auth.init -> Auth.getAccess ->
   Progress.limitFor -> Progress.getQuota), sin tocar player.js/hub.js.
   ============================================================ */
window.FideSprechenA2Engine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }


  function storyCardHtml(ex) {
    if (ex.image) {
      return `<div class="storycard"><img src="${esc(ex.image)}" alt="${esc(ex.title)}"></div>`;
    }
    return `<div class="storycard storycard--missing">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="9" r="1.2"/></svg>
      <div>${I18n.t('fide.image.missing')}</div>
    </div>`;
  }

  function aufgabe1Html(ex) {
    return `
      <div class="aufgabe-label">${I18n.t('fide.aufgabe1.title')}</div>
      <div class="aufgabe-sub">${I18n.t('fide.aufgabe1.sub')}</div>
      ${storyCardHtml(ex)}
      <div class="fide-prompt-list" style="margin-top:14px;">
        <div class="fide-prompt"><div class="fide-prompt-examiner">« ${esc(ex.aufgabe1.q1)} »</div></div>
        <div class="fide-prompt"><div class="fide-prompt-examiner">« ${esc(ex.aufgabe1.q2)} »</div></div>
      </div>
      <div id="fideA2Rec1Mount"></div>
      <div class="actions">
        <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
      </div>`;
  }

  function gateHtml(id, titleKey, textKey, buttonKey) {
    return `
      <div class="aufgabe-label" style="margin-top:34px;">${I18n.t(titleKey)}</div>
      <div class="aufgabe2-gate" id="${id}">
        <div class="lock"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>
        <p>${I18n.t(textKey)}</p>
        <button class="btn-check" id="unlock-${id}">${I18n.t(buttonKey)}</button>
      </div>`;
  }

  function paywallHtml(tierInfo, CFG) {
    const isAnon = tierInfo.tier === 'anon';
    return `
      <div class="paywall">
        <div class="lock lock--time"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
        <h2>${I18n.tf('player.dailylimit.title', { n: tierInfo.limit })}</h2>
        <p>${isAnon
          ? I18n.tf('player.dailylimit.anon', { n: CFG.DAILY_REGISTERED_LIMIT })
          : I18n.tf('player.dailylimit.registered', { price: CFG.PRICE_LABEL })}</p>
        <div class="actions-row">
          ${isAnon
            ? `<a href="login.html" class="btn-check">${I18n.t('player.dailylimit.createaccount')}</a>`
            : `<a href="${CFG.PAYMENT_LINK}" target="_blank" rel="noopener" class="btn-check">${I18n.t('player.dailylimit.gopremium')}</a>`}
        </div>
      </div>`;
  }

  function promptListHtml(contextTextKey, contextText, prompts, finishBtnId) {
    return `
      <div class="aufgabe-sub">${I18n.t(contextTextKey)}</div>
      <div class="fide-prompt"><div class="fide-prompt-examiner">« ${esc(contextText)} »</div></div>
      <div class="fide-prompt-list" style="margin-top:12px;">
        ${prompts.map((p, i) => `
          <div class="fide-prompt" data-i="${i}">
            <div class="fide-prompt-examiner"><b>Prüfer/in</b>« ${esc(p.examiner)} »</div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(p.model)}<div class="qa-tip">${esc(localizedText(p.tipEs, p.tipI18n))}</div></div>
          </div>`).join('')}
      </div>
      <div id="${finishBtnId}-rec"></div>
      <div class="actions">
        <button class="btn-check" id="${finishBtnId}">${I18n.t('engine.marcarpracticado')}</button>
      </div>`;
  }

  async function unlockGate(mountEl, ex, gateBox, virtualId, contentHtml, wireFn) {
    const btn = gateBox.querySelector('.btn-check');
    if (btn) btn.disabled = true;
    const CFG = window.APP_CONFIG;
    try {
      const state = await Auth.init();
      const access = Auth.getAccess(state.user, state.profile, ex.exam, ex.level);
      const tierInfo = Progress.limitFor(access, CFG);
      if (!tierInfo.unlimited) {
        const quota = Progress.getQuota(tierInfo.limit);
        if (!quota.alreadyOpened(virtualId) && quota.remaining <= 0) {
          gateBox.innerHTML = paywallHtml(tierInfo, CFG);
          return;
        }
      }
      Progress.recordOpen(virtualId);
      gateBox.innerHTML = contentHtml;
      wireFn(gateBox);
    } catch (e) {
      if (btn) btn.disabled = false;
    }
  }

  function wireRevealAndFinish(box, ex, virtualId, prompts, finishBtnId, stampSub) {
    Array.from(box.querySelectorAll('.qa-reveal-btn')).forEach(b => b.addEventListener('click', () => {
      const item = b.closest('.fide-prompt');
      item.querySelector('.qa-a').hidden = false;
      b.hidden = true;
    }));
    const finishBtn = box.querySelector('.btn-check[id^="finish-"]');
    if (finishBtn) finishBtn.addEventListener('click', () => {
      if (finishBtn.disabled) return;
      finishBtn.disabled = true;
      finishBtn.textContent = '✓';
      Progress.recordGraded(virtualId, prompts.length, prompts.length);
    });
    const recEl = box.querySelector(`#${finishBtnId}-rec`);
    if (recEl && window.SprechenEngine && window.SprechenEngine.mountRecordingPanel) {
      window.SprechenEngine.mountRecordingPanel(recEl, { id: virtualId, exam: ex.exam, level: ex.level }, {
        stampSub,
        instruction: 'Tippe auf das Mikrofon und sprich deine Antworten',
        subNote: 'Reagiere frei in ganzen Sätzen auf die Fragen',
        metricLabel: 'Fragen',
        getSampleText: () => prompts.map(p => p.model).filter(Boolean).join(' '),
        evaluate: (text) => {
          const t = text.toLowerCase();
          let count = 0;
          const results = prompts.map((p, idx) => {
            const kws = String(p.model || '').toLowerCase().replace(/[.,!?„"“”]/g, '').split(/\s+/).filter(w => w.length > 3);
            const hit = kws.some(w => t.includes(w));
            if (hit) count++;
            return {
              label: `${idx + 1}. ${String(p.examiner).slice(0, 48)}${String(p.examiner).length > 48 ? '…' : ''}`,
              status: hit ? 'done' : 'warn',
              user: hit ? 'Antwort erkannt' : 'Noch nicht erkannt',
              tip: hit ? 'Gut formuliert!' : `Musterantwort: „${p.model}“`
            };
          });
          return { count, total: prompts.length, results };
        },
        onGraded: (ev) => {
          if (finishBtn) { finishBtn.disabled = true; finishBtn.textContent = '✓'; }
          Progress.recordGraded(virtualId, ev.count, ev.total);
        }
      });
    }
  }

  function render(mountEl, ex) {
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam).pin} Sprechen · <b>${esc(ex.title)}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam).formato}</b></span><span>${I18n.t('hub.nivel')} A2</span></div>
          </div>

          ${aufgabe1Html(ex)}
          ${gateHtml('aufgabe2Gate', 'fide.aufgabe2.title', 'fide.aufgabe2.gate.text', 'fide.aufgabe2.gate.button')}
          ${gateHtml('aufgabe3Gate', 'fide.aufgabe3.title', 'fide.aufgabe3.gate.text', 'fide.aufgabe3.gate.button')}

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">✓</div><div class="level" id="levelText">${I18n.t('eng.practicado')}</div></div>
              <div class="result-text">${I18n.t('eng.fide.rep1')}</div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    let graded = false;

    $('#unlock-aufgabe2Gate').addEventListener('click', () => {
      const gateBox = $('#aufgabe2Gate');
      const virtualId = `${ex.id}--aufgabe2`;
      unlockGate(mountEl, ex, gateBox, virtualId,
        promptListHtml('fide.aufgabe2.telefonat.context', ex.aufgabe2.context, ex.aufgabe2.prompts, 'finish-aufgabe2'),
        (box) => wireRevealAndFinish(box, ex, virtualId, ex.aufgabe2.prompts, 'finish-aufgabe2', 'AUFGABE 2 · TELEFONAT'));
    });

    $('#unlock-aufgabe3Gate').addEventListener('click', () => {
      const gateBox = $('#aufgabe3Gate');
      const virtualId = `${ex.id}--aufgabe3`;
      unlockGate(mountEl, ex, gateBox, virtualId,
        promptListHtml('fide.aufgabe3.context', ex.aufgabe3.intro, ex.aufgabe3.prompts, 'finish-aufgabe3'),
        (box) => wireRevealAndFinish(box, ex, virtualId, ex.aufgabe3.prompts, 'finish-aufgabe3', 'AUFGABE 3 · GESPRÄCH'));
    });

    const rec1 = $('#fideA2Rec1Mount');
    if (rec1 && window.SprechenEngine && window.SprechenEngine.mountRecordingPanel) {
      window.SprechenEngine.mountRecordingPanel(rec1, ex, {
        stampSub: 'AUFGABE 1 · BILDBESCHREIBUNG',
        instruction: 'Beschreibe das Bild und die Situation in einfachen Sätzen',
        subNote: 'Sage, wer auf dem Bild ist, wo die Person ist und was passiert',
        metricLabel: 'Kriterien',
        getSampleText: () => `Auf diesem Bild zum Thema ${ex.thema || 'Alltag'} sieht man eine Person in einer alltäglichen Situation. Man kann gut erkennen, wo sie ist und was gerade passiert.`,
        evaluate: (text) => {
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const results = [
            { label: '1. Personen & Ort genannt', status: words >= 8 ? 'done' : 'warn', user: words >= 8 ? 'Erkannt' : 'Noch kurz', tip: 'Nenne Personen und Ort.' },
            { label: '2. Handlung beschrieben', status: words >= 16 ? 'done' : 'warn', user: words >= 16 ? 'Erkannt' : 'Noch ausbauen', tip: 'Erkläre, was auf dem Bild passiert.' },
          ];
          return { count: results.filter(r => r.status === 'done').length, total: 2, results };
        },
        onGraded: () => { if (!graded) { $('#gradeBtn').click(); } }
      });
    }

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
    });

    return {
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render };
})();
