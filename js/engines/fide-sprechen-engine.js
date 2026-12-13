/* ============================================================
   FIDE-SPRECHEN ENGINE — fide A1 (Schweiz) · Sprechen
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }
   (mismo contrato que los demás motores; ver sprechen-engine.js)

   Aufgabe 1 (Situationsbeschreibung) se muestra de entrada: ya consumió
   1 apertura del cupo diario al abrir el ejercicio (eso lo hace player.js
   como con cualquier otro ejercicio, sin cambios acá).

   Aufgabe 2 (Interaktion) arranca oculta detrás de un botón. Al hacer
   click, el motor hace SU PROPIA verificación de cupo (igual lógica que
   player.js: Auth.init() -> Auth.getAccess() -> Progress.limitFor() ->
   Progress.getQuota()) contra un id "virtual" propio (`${ex.id}--aufgabe2`,
   que no existe en window.EXERCISES, así no aparece como tarjeta aparte
   en el hub). Si hay cupo, se registra la apertura y se revela; si no,
   se muestra el mismo paywall que usa el player, pero inline.
   Sin tocar player.js/hub.js/progress.js.
   ============================================================ */
window.FideSprechenEngine = (function () {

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
      <div class="qa-tip" style="margin:12px 0;"><b>💡 Hilfe für A1:</b> Kurze, einfache Sätze genügen! Zum Beispiel: <i>„Auf dem Bild sehe ich …“</i> · <i>„Die Personen sind …“</i> · <i>„Sie / Er …“</i></div>
      <div id="fideRec1Mount"></div>
      <div class="actions">
        <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
      </div>`;
  }

  function aufgabe2GateHtml() {
    return `
      <div class="aufgabe-label" style="margin-top:34px;">${I18n.t('fide.aufgabe2.title')}</div>
      <div class="aufgabe2-gate" id="aufgabe2Gate">
        <div class="lock"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>
        <p>${I18n.t('fide.aufgabe2.gate.text')}</p>
        <button class="btn-check" id="unlockAufgabe2Btn">${I18n.t('fide.aufgabe2.gate.button')}</button>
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

  function aufgabe2ContentHtml(ex) {
    return `
      <div class="aufgabe-sub">${I18n.t('fide.aufgabe2.context')}</div>
      <div class="fide-prompt"><div class="fide-prompt-examiner">« ${esc(ex.aufgabe2.context)} »</div></div>
      <div class="fide-prompt-list" style="margin-top:12px;">
        ${ex.aufgabe2.prompts.map((p, i) => `
          <div class="fide-prompt" data-i="${i}">
            <div class="fide-prompt-examiner"><b>Prüfer/in</b>« ${esc(p.examiner)} »</div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(p.model)}<div class="qa-tip">${esc(localizedText(p.tipEs, p.tipI18n))}</div></div>
          </div>`).join('')}
      </div>
      <div id="fideRec2Mount"></div>
      <div class="actions">
        <button class="btn-check" id="finishAufgabe2Btn">${I18n.t('engine.marcarpracticado')}</button>
      </div>`;
  }

  async function unlockAufgabe2(mountEl, ex, gateBox) {
    const btn = mountEl.querySelector('#unlockAufgabe2Btn');
    if (btn) { btn.disabled = true; }
    const CFG = window.APP_CONFIG;
    const virtualId = `${ex.id}--aufgabe2`;
    try {
      const state = await Auth.init();
      const access = Auth.getAccess(state.user, state.profile, ex.exam, ex.level);
      const tierInfo = Progress.limitFor(access, CFG);
      if (!tierInfo.unlimited) {
        const quota = Progress.getQuota(tierInfo.limit);
        if (!quota.alreadyOpened(virtualId) && quota.remaining <= 0) {
          gateBox.outerHTML = `<div id="aufgabe2Gate">${paywallHtml(tierInfo, CFG)}</div>`;
          return;
        }
      }
      Progress.recordOpen(virtualId);
      gateBox.outerHTML = `<div id="aufgabe2Gate">${aufgabe2ContentHtml(ex)}</div>`;
      wireAufgabe2(mountEl, ex, virtualId);
    } catch (e) {
      if (btn) btn.disabled = false;
    }
  }

  function wireAufgabe2(mountEl, ex, virtualId) {
    const box = mountEl.querySelector('#aufgabe2Gate');
    if (!box) return;
    Array.from(box.querySelectorAll('.qa-reveal-btn')).forEach(b => b.addEventListener('click', () => {
      const item = b.closest('.fide-prompt');
      item.querySelector('.qa-a').hidden = false;
      b.hidden = true;
    }));
    const finishBtn = box.querySelector('#finishAufgabe2Btn');
    if (finishBtn) finishBtn.addEventListener('click', () => {
      if (finishBtn.disabled) return;
      finishBtn.disabled = true;
      finishBtn.textContent = '✓';
      Progress.recordGraded(virtualId, ex.aufgabe2.prompts.length, ex.aufgabe2.prompts.length);
    });
    const rec2 = box.querySelector('#fideRec2Mount');
    if (rec2 && window.SprechenEngine && window.SprechenEngine.mountRecordingPanel) {
      window.SprechenEngine.mountRecordingPanel(rec2, { id: virtualId, exam: ex.exam, level: ex.level }, {
        stampSub: 'AUFGABE 2',
        instruction: 'Tippe auf das Mikrofon und antworte auf die Fragen',
        subNote: 'Reagiere frei auf alle Fragen der Prüferin / des Prüfers',
        metricLabel: 'Fragen',
        getSampleText: () => ex.aufgabe2.prompts.map(p => p.model).filter(Boolean).join(' '),
        evaluate: (text) => {
          const t = text.toLowerCase();
          let count = 0;
          const results = ex.aufgabe2.prompts.map((p, idx) => {
            const kws = String(p.model || '').toLowerCase().replace(/[.,!?„"“”]/g, '').split(/\s+/).filter(w => w.length > 3);
            const hit = kws.some(w => t.includes(w));
            if (hit) count++;
            return {
              label: `${idx + 1}. ${String(p.examiner).slice(0, 48)}${String(p.examiner).length > 48 ? '…' : ''}`,
              status: hit ? 'done' : 'warn',
              user: hit ? 'Antwort erkannt' : 'Noch nicht erkannt',
              tip: hit ? 'Gut geantwortet!' : `Musterantwort: „${p.model}“`
            };
          });
          return { count, total: ex.aufgabe2.prompts.length, results };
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
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam).formato}</b></span><span>${I18n.t('hub.nivel')} A1</span></div>
          </div>

          ${aufgabe1Html(ex)}
          ${aufgabe2GateHtml()}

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

    $('#unlockAufgabe2Btn').addEventListener('click', () => {
      unlockAufgabe2(mountEl, ex, $('#aufgabe2Gate'));
    });

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
    });

    const rec1 = $('#fideRec1Mount');
    if (rec1 && window.SprechenEngine && window.SprechenEngine.mountRecordingPanel) {
      window.SprechenEngine.mountRecordingPanel(rec1, ex, {
        stampSub: 'AUFGABE 1',
        instruction: 'Tippe auf das Mikrofon und beschreibe die Bilder',
        subNote: `Thema: ${ex.thema || ex.title} — beantworte beide Fragen`,
        metricLabel: 'Punkte',
        getSampleText: () => `Auf den Bildern geht es um ${ex.thema || 'diese Situation'}. Eine Person fragt und eine andere Person hilft. Sie sprechen zusammen und lösen die Situation.`,
        evaluate: (text) => {
          const t = text.toLowerCase();
          const words = t.trim().split(/\s+/).filter(Boolean).length;
          const hasBild = /bild|bilder|sehe|sieht|es gibt|hier|da ist|da sind|auf dem/i.test(t);
          const hasWo = /\b(in|im|auf|an|am|bei|vor|neben|hinter|schule|laden|büro|straße|haus|zimmer|empfang)\b/i.test(t) || words >= 8;
          const hasAction = words >= 10 && (/fragen|fragt|helfen|hilft|anmelden|kaufen|sprechen|spricht|machen|macht|arbeiten|sagen|sagt|möchte|möchten/i.test(t) || words >= 14);
          const checks = [
            { label: '1. Was sehen Sie auf den Bildern?', ok: hasBild, okTxt: 'Bildbeschreibung erkannt', noTxt: 'Beginne z. B. mit „Auf den Bildern sehe ich ...“' },
            { label: '2. Wo sind die Personen?', ok: hasWo, okTxt: 'Ort / Situation genannt', noTxt: 'Sag, wo die Personen sind (z. B. „in der Sprachschule“, „am Empfang“).' },
            { label: '3. Was passiert hier?', ok: hasAction, okTxt: 'Handlung beschrieben', noTxt: 'Beschreibe, was passiert (z. B. „Sie melden sich an / sprechen miteinander“).' }
          ];
          const count = checks.filter(c => c.ok).length;
          return {
            count,
            total: checks.length,
            results: checks.map(c => ({ label: c.label, status: c.ok ? 'done' : 'warn', user: c.ok ? c.okTxt : 'Noch nicht erkannt', tip: c.ok ? 'Gut beschrieben!' : c.noTxt }))
          };
        },
        onGraded: () => { graded = true; $('#gradeBtn').disabled = true; }
      });
    }

    return {
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render };
})();
