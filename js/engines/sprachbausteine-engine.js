/* ============================================================
   SPRACHBAUSTEINE ENGINE — ÖIF A1 Fit für Österreich
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   exercise.segments: mezcla de {t:'text', v:'...'} y {t:'gap', number, options:[a,b],
   correct: 0|1, explanationEs, explanationI18n}. Cada gap se muestra inline dentro
   del texto como dos botones (a/b) — no es texto libre como en ctest, es opción
   múltiple, igual que el examen real (cartas con huecos a/b).

   EXTENSIONES (telc Deutsch B1 · Sprachbausteine; sin cambiar el comportamiento de ÖIF A1):
     - ex.layout = 'below'   (Teil 1: Lücken 21–30, a/b/c): en el texto solo hay huecos numerados; las opciones (hasta 3) están DEBAJO del texto,
                             agrupadas por número, como en la hoja del examen; la palabra elegida aparece en el hueco.
     - ex.bank = ['besonders', 'da', …] (Teil 2: Lücken 31–40, banco de palabras a–o): cada gap {t:'gap', number, correct: índice en el banco, explanationEs, explanationI18n}
                             se muestra como lista desplegable; arriba hay un cuadro con las palabras (a–o, en mayúsculas); cada palabra vale una sola vez
                             (se marca si se usa dos veces; las palabras usadas se atenúan en el cuadro).
     - ex.bankMode = 'sentences' (Goethe B2 Lesen Teil 2: Lücken 10–15, 8 Sätze a–h, zwei passen nicht): bank = ganze Sätze; sie stehen untereinander mit Buchstaben (nicht in Großbuchstaben),
                             das Auswahlfeld in der Lücke zeigt nur den Buchstaben; ex.notes = [{title, es, i18n}] erscheinen nach den Lücken-Erklärungen (z. B. warum ein Satz nirgends passt).
     - ex.contextText        (opcional) texto de partida mostrado antes de la carta (p. ej. el anuncio al que responde la carta de Teil 2).
   EXTENSION (digitaler TestDaF · Lesen Aufgabentyp 1 «Lückentext ergänzen»; ändert das Verhalten der übrigen Aufgaben nicht):
     - ex.layout = 'select'  (4 Optionen je Lücke): jede Lücke im Text ist ein Auswahlfeld mit den Optionen a) bis d); die Optionen (seg.options, alphabetisch) und seg.correct wie sonst.
     - ex.timerSec           (Bearbeitungszeit in Sekunden, z. B. 240): Anzeige + Knopf «Zeit starten»; nach Ablauf werden die Auswahlfelder gesperrt und die Antworten ausgewertet (nicht beantwortete Lücken zählen als falsch).
   Los textos de resultados están localizados (eng.huecos, eng.explicaciones, eng.sbbank, eng.sbdup).
   ============================================================ */
window.SprachbausteineEngine = (function () {

  // Bearbeitungszeit (ex.timerSec), 6 Sprachen
  const TIMER_T = {
    de: { label: 'Bearbeitungszeit:', start: 'Zeit starten', end: 'Die Zeit ist abgelaufen; die Antworten wurden ausgewertet.' },
    es: { label: 'Tiempo de trabajo:', start: 'Empezar el tiempo', end: 'Se acabó el tiempo; las respuestas se corrigieron.' },
    en: { label: 'Working time:', start: 'Start the clock', end: 'Time is up; the answers have been marked.' },
    tr: { label: 'Çalışma süresi:', start: 'Süreyi başlat', end: 'Süre doldu; yanıtlar değerlendirildi.' },
    pl: { label: 'Czas pracy:', start: 'Włącz czas', end: 'Czas minął; odpowiedzi zostały sprawdzone.' },
    hi: { label: 'कार्य का समय:', start: 'समय शुरू करें', end: 'समय समाप्त; उत्तरों की जाँच हो गई।' }
  };
  function tt(k) { const t = TIMER_T[I18n.getLang()] || TIMER_T.de; return t[k]; }
  function fmtTime(sec) { sec = Math.max(0, sec); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function getSprachbausteineTimerSec(ex) {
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

  function render(mountEl, ex) {
    const gaps = ex.segments.filter(s => s.t === 'gap');
    const total = gaps.length;
    const bank = Array.isArray(ex.bank) ? ex.bank : null;
    const sent = !!(bank && ex.bankMode === 'sentences');
    const bankBlank = !!(bank && !sent);
    const splitBank = !!(bankBlank || sent);
    const below = !bank && ex.layout === 'below';
    const selMode = !bank && ex.layout === 'select';      // 4 Optionen als Auswahlfeld (TestDaF digital)
    const LET = 'abcdefghijklmnopqrstuvwxyz';
    const optButtons = seg => seg.options.map((o, i) => `
          <button type="button" class="sb-opt" data-number="${seg.number}" data-idx="${i}">
            <span class="sb-opt-letter">${'abcd'[i]}</span>${esc(o)}
          </button>`).join('');

    const bodyHtml = ex.segments.map(seg => {
      if (seg.t === 'text') {
        const html = nl(seg.v);
        return sent ? html.replace(/\(0\s*[–-]\s*Beispiel\)/g, '<span class="sb-beispiel-pill">0 · Beispiel</span>') : html;
      }
      if (bankBlank || below) return `<span class="sb-blank" data-number="${seg.number}">${seg.number}</span>`;
      if (bank) {
        return `<span class="sb-gap sb-gap--sel" data-number="${seg.number}"><select class="sb-sel" data-number="${seg.number}" aria-label="${seg.number}">
          <option value="">${seg.number}</option>${bank.map((w, i) => `<option value="${i}">${LET[i]}${sent ? '' : ' · ' + esc(String(w).toUpperCase())}</option>`).join('')}</select></span>`;
      }
      if (selMode) {
        return `<span class="sb-gap sb-gap--sel" data-number="${seg.number}"><select class="sb-sel" data-number="${seg.number}" aria-label="${seg.number}">
          <option value="">${seg.number}</option>${seg.options.map((o, i) => `<option value="${i}">${'abcd'[i]}) ${esc(o)}</option>`).join('')}</select></span>`;
      }
      return `<span class="sb-gap" data-number="${seg.number}">${optButtons(seg)}
      </span>`;
    }).join('');

    const bankHtml = sent ? `
          <div class="sb-bank sb-bank--sent"><div class="sb-bank-title">${I18n.tf('eng.sbsent', { z: LET[bank.length - 1] })}</div>
            <div class="sb-bank-words sb-bank-words--sent">${bank.map((w, i) => `<span class="sb-bank-word" data-i="${i}"><b>${LET[i]}</b> ${esc(String(w))}</span>`).join('')}</div>
            <div class="sb-bank-empty" id="sbBankEmpty" style="display:none;" data-i18n="eng.sbsentempty">${I18n.t('eng.sbsentempty')}</div>
            <div class="sb-dup-note" id="dupNote" hidden>${I18n.t('eng.sbsentdup')}</div></div>` : bank ? `
          <div class="sb-bank"><div class="sb-bank-title">${I18n.tf('eng.sbbank', { z: LET[bank.length - 1] })}</div>
            <div class="sb-bank-words">${bank.map((w, i) => `<span class="sb-bank-word" data-i="${i}"><b>${LET[i]}</b> ${esc(String(w).toUpperCase())}</span>`).join('')}</div>
            <div class="sb-bank-empty" id="sbBankEmpty" style="display:none;" data-i18n="eng.sbbankempty">${I18n.t('eng.sbbankempty')}</div>
            <div class="sb-dup-note" id="dupNote" hidden>${I18n.t('eng.sbdup')}</div></div>` : '';
    // Die Liste unter dem Text bleibt als unsichtbarer Speicher der Auswahl im DOM (die Blase an der Lücke löst ihre Klicks aus); sichtbar ist nur die Blase.
    const belowHtml = below ? `
          <div class="sb-options-grid" hidden>${gaps.map(g => `<div class="sb-opt-group" data-number="${g.number}"><b class="sb-opt-no">${g.number}</b>${optButtons(g)}</div>`).join('')}</div>` : '';

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet${splitBank ? ' sheet--wide' : ''}">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} · <b>${esc(ex.pinLabel || 'Sprachbausteine')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level || 'A1')}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions || 'Lesen Sie den Text und wählen Sie die richtige Lösung (a oder b).')}</div>
          ${getSprachbausteineTimerSec(ex) ? `
          <div class="schreiben-timer-bar" id="timerBar">
            <div class="st-left">
              <span class="st-icon">⏱️</span>
              <span class="st-label">${tt('label')}</span>
              <b class="st-clock" id="timerClock">${fmtTime(getSprachbausteineTimerSec(ex))}</b>
              <span class="st-official-hint">(${Math.round(getSprachbausteineTimerSec(ex) / 60)} Min. Prüfungszeit)</span>
            </div>
            <div class="st-right">
              <button class="btn-check st-start-btn" id="timerBtn" type="button">▶️ ${tt('start')}</button>
              <span class="st-note" id="timerNote"></span>
            </div>
          </div>` : ''}
          ${splitBank ? `
          <div class="fmc-split-layout sb-split-layout${sent ? ' sb-split-layout--sent' : ''}">
            <div class="fmc-split-left">
              ${ex.contextText ? `<article class="ltext ltext--note sb-context"><div class="ltext-body">${nl(ex.contextText)}</div></article>` : ''}
              ${bankHtml}
            </div>
            <div class="fmc-split-right">
              <div class="progress-note sb-hint">${sent ? 'Klicke links auf einen Satz oder wähle in der Lücke a–h.' : I18n.t('eng.sbhint')}</div>
              <article class="ltext ltext--note sb-letter"><div class="ltext-body">${bodyHtml}</div></article>
              <div class="actions">
                <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
                <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
                <span class="progress-note" id="progressNote">0 / ${total}</span>
              </div>
            </div>
          </div>` : `
          ${ex.contextText ? `<article class="ltext ltext--note sb-context"><div class="ltext-body">${nl(ex.contextText)}</div></article>` : ''}
          ${bankHtml}
          ${below ? `<div class="progress-note sb-hint">${I18n.t('eng.sbhint')}</div>` : ''}
          <article class="ltext ltext--note sb-letter"><div class="ltext-body">${bodyHtml}</div></article>
          ${belowHtml}

          <div class="actions">
            <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
            <span class="progress-note" id="progressNote">0 / ${total}</span>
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
    const selected = {};
    let graded = false;

    function updateProgress() {
      const done = Object.keys(selected).length;
      $('#progressNote').textContent = `${done} / ${total}`;
      $('#checkBtn').disabled = done !== total;
    }

    const blank = num => mountEl.querySelector(`.sb-blank[data-number="${num}"]`);
    function refreshBank() {
      if (!bank) return;
      const counts = {};
      Object.values(selected).forEach(v => { counts[v] = (counts[v] || 0) + 1; });
      $$('.sb-bank-word').forEach(el => el.classList.toggle('is-used', !!counts[el.dataset.i]));

      const emptyEl = $('#sbBankEmpty');
      if (emptyEl) {
        const remaining = bank.length - Object.keys(counts).length;
        emptyEl.style.display = (remaining <= 0 && !graded) ? 'block' : 'none';
      }

      // Rebuild options in each select: words used in other selects disappear!
      const selects = $$('.sb-sel');
      selects.forEach(sel => {
        const num = sel.dataset.number;
        const currentVal = selected[num];

        const usedInOthers = new Set();
        Object.entries(selected).forEach(([k, v]) => {
          if (k !== num && v !== undefined) usedInOthers.add(v);
        });

        const opts = [`<option value="">${num}</option>`];
        bank.forEach((w, i) => {
          if (!usedInOthers.has(i)) {
            const isCur = (currentVal === i);
            const label = `${LET[i]}${sent ? '' : ' · ' + esc(String(w).toUpperCase())}`;
            opts.push(`<option value="${i}"${isCur ? ' selected' : ''}>${label}</option>`);
          }
        });
        sel.innerHTML = opts.join('');
        if (currentVal !== undefined && !usedInOthers.has(currentVal)) {
          sel.value = String(currentVal);
        } else if (currentVal === undefined) {
          sel.value = '';
        }
      });

      $$('.sb-sel').forEach(sel => sel.classList.toggle('is-dup', sel.value !== '' && counts[sel.value] > 1));
      if ($('#dupNote')) $('#dupNote').hidden = !Object.values(counts).some(c => c > 1);
    }

    $$('.sb-opt').forEach(btn => btn.addEventListener('click', () => {
      if (graded) return;
      startTimer();
      const num = btn.dataset.number;
      selected[num] = Number(btn.dataset.idx);
      $$(`.sb-opt[data-number="${num}"]`).forEach(b => {
        b.classList.toggle('is-selected', b === btn);
        b.classList.toggle('is-unselected', b !== btn);
      });
      const gapEl = mountEl.querySelector(`.sb-gap[data-number="${num}"]`);
      if (gapEl) gapEl.classList.add('has-selection');
      const bl = blank(num);
      if (bl) { bl.textContent = btn.textContent.replace(/^\s*[a-d]/, '').trim(); bl.classList.add('is-filled'); }
      updateProgress();
    }));
    // Blase an der Lücke (nur Layout «below»): Hover, Tipp, Klick oder Tastatur zeigen die Optionen direkt an der Lücke,
    // damit man nicht zur Liste unter dem Text scrollen muss. Die Liste unten bleibt unverändert (Prüfungsformat, Tastatur, Rückfall);
    // die Blase löst denselben Klick auf die Listenschaltfläche aus, beide Ansichten bleiben also immer gleich.
    if (below || bankBlank) {
      const wrap = mountEl.querySelector('.sheet-wrap') || mountEl;
      const pop = document.createElement('div');
      pop.className = 'sb-pop' + (bankBlank ? ' sb-pop--bank' : ''); pop.setAttribute('role', 'listbox'); pop.hidden = true; wrap.appendChild(pop);
      let cur = null, hideT = null, mode = 'hover';   // 'hover': schließt beim Verlassen; 'click': angeheftet (Klick/Tippen/Tastatur), schließt per Klick daneben, Escape oder Auswahl
      const clearHide = () => { clearTimeout(hideT); hideT = null; };
      const closePop = () => { clearHide(); pop.hidden = true; if (cur) cur.setAttribute('aria-expanded', 'false'); cur = null; };
      const scheduleHide = () => { clearHide(); if (mode === 'click') return; hideT = setTimeout(closePop, 220); };
      function place(bl) {
        const r = bl.getBoundingClientRect(), pr = pop.getBoundingClientRect();
        let left = r.left + r.width / 2 - pr.width / 2; left = Math.max(8, Math.min(left, window.innerWidth - pr.width - 8));
        let top = r.bottom + 8, above = false;
        if (top + pr.height > window.innerHeight - 8 && r.top - pr.height - 8 > 8) { top = r.top - pr.height - 8; above = true; }
        pop.style.left = left + 'px'; pop.style.top = top + 'px'; pop.classList.toggle('is-above', above);
      }
      function openPop(bl, how, focusFirst) {
        if (graded) return;
        clearHide(); mode = how || 'hover'; if (cur && cur !== bl) cur.setAttribute('aria-expanded', 'false');
        cur = bl; bl.setAttribute('aria-expanded', 'true');
        const num = bl.dataset.number;
        if (bankBlank) {
          const usedElsewhere = new Set();
          Object.entries(selected).forEach(([k, v]) => { if (k !== num && v !== undefined) usedElsewhere.add(v); });
          pop.innerHTML = '<div class="sb-pop-no">' + esc(num) + '</div><div class="sb-pop-grid">' + bank.map((w, i) => {
            const isSel = selected[num] === i;
            const isTaken = usedElsewhere.has(i);
            return '<button type="button" class="sb-pop-opt' + (isSel ? ' is-selected' : '') + (isTaken ? ' is-taken' : '') + '" data-idx="' + i + '"' + (isTaken ? ' disabled' : '') + ' role="option" aria-selected="' + isSel + '"><span class="sb-opt-letter">' + LET[i] + '</span>' + esc(String(w)) + '</button>';
          }).join('') + '</div>';
        } else {
          const g = gaps.find(x => String(x.number) === num);
          pop.innerHTML = '<div class="sb-pop-no">' + esc(num) + '</div>' + g.options.map((o, i) =>
            '<button type="button" class="sb-pop-opt' + (selected[num] === i ? ' is-selected' : '') + '" data-idx="' + i + '" role="option" aria-selected="' + (selected[num] === i) + '"><span class="sb-opt-letter">' + 'abcd'[i] + '</span>' + esc(o) + '</button>').join('');
        }
        pop.hidden = false; place(bl);
        if (focusFirst) { const f = pop.querySelector('.sb-pop-opt:not(:disabled)'); if (f) f.focus(); }
      }
      $$('.sb-blank').forEach(bl => {
        bl.setAttribute('tabindex', '0'); bl.setAttribute('role', 'button'); bl.setAttribute('aria-haspopup', 'listbox'); bl.setAttribute('aria-expanded', 'false');
        bl.addEventListener('mouseenter', () => { if (window.matchMedia && window.matchMedia('(hover: hover)').matches && !(mode === 'click' && cur === bl && !pop.hidden)) openPop(bl, 'hover'); });
        bl.addEventListener('mouseleave', scheduleHide);
        bl.addEventListener('click', e => { e.stopPropagation(); if (cur === bl && !pop.hidden && mode === 'click') closePop(); else openPop(bl, 'click'); });
        bl.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); openPop(bl, 'click', true); }
          else if (e.key === 'Escape') closePop();
        });
      });
      pop.addEventListener('mouseenter', clearHide);
      pop.addEventListener('mouseleave', scheduleHide);
      pop.addEventListener('click', e => {
        const b = e.target.closest('.sb-pop-opt'); if (!b || !cur || b.disabled) return; e.stopPropagation();
        const num = cur.dataset.number, bl = cur, idx = Number(b.dataset.idx);
        if (bankBlank) {
          startTimer();
          if (selected[num] === idx) {
            delete selected[num];
            bl.textContent = num;
            bl.classList.remove('is-filled');
          } else {
            selected[num] = idx;
            bl.textContent = String(bank[idx]);
            bl.classList.add('is-filled');
          }
          refreshBank();
          updateProgress();
        } else {
          const list = mountEl.querySelector(`.sb-opt[data-number="${num}"][data-idx="${idx}"]`);
          if (list) list.click();
        }
        closePop(); bl.focus();
      });
      pop.addEventListener('keydown', e => {
        const items = Array.from(pop.querySelectorAll('.sb-pop-opt:not(:disabled)')), i = items.indexOf(document.activeElement);
        if (!items.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        else if (e.key === 'Escape') { const bl = cur; closePop(); if (bl) bl.focus(); }
      });
      document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && !(cur && cur.contains(e.target))) closePop(); });
      window.addEventListener('scroll', () => { if (!pop.hidden && cur) place(cur); }, { passive: true });
      window.addEventListener('resize', () => { if (!pop.hidden && cur) place(cur); });
      if (bankBlank) {
        $$('.sb-bank-word').forEach(wEl => wEl.addEventListener('click', () => {
          if (graded || wEl.classList.contains('is-used')) return;
          const nextGap = gaps.find(g => selected[g.number] === undefined);
          if (!nextGap) return;
          const bl = blank(nextGap.number);
          const idx = Number(wEl.dataset.i);
          if (!bl) return;
          startTimer();
          selected[nextGap.number] = idx;
          bl.textContent = String(bank[idx]);
          bl.classList.add('is-filled');
          refreshBank();
          updateProgress();
        }));
      }
    }
    if (sent && bank) {
      $$('.sb-bank-word').forEach(wEl => wEl.addEventListener('click', () => {
        if (graded || wEl.classList.contains('is-used')) return;
        const nextSel = Array.from($$('.sb-sel')).find(s => s.value === '');
        if (!nextSel) return;
        nextSel.value = wEl.dataset.i;
        nextSel.dispatchEvent(new Event('change'));
      }));
    }
    $$('.sb-sel').forEach(sel => sel.addEventListener('change', () => {
      if (graded) return;
      startTimer();
      const num = sel.dataset.number;
      if (sel.value === '') { delete selected[num]; sel.title = ''; }
      else {
        selected[num] = Number(sel.value);
        if (sent && bank && bank[selected[num]]) sel.title = bank[selected[num]];
      }
      refreshBank();
      updateProgress();
    }));

    function check() {
      if (graded) return; graded = true;
      const sheet = mountEl.querySelector('.sheet');
      if (sheet) sheet.classList.add('is-graded');
      const emptyEl = $('#sbBankEmpty');
      if (emptyEl) emptyEl.style.display = 'none';
      const popEl = mountEl.querySelector('.sb-pop'); if (popEl) popEl.hidden = true;
      $('#checkBtn').disabled = true;
      let correct = 0;
      const explainHtml = [];
      gaps.forEach(g => {
        const chosen = selected[g.number];
        const ok = chosen === g.correct;
        if (ok) correct++;
        const answer = bank ? (sent ? LET[g.correct] + ' · ' + String(bank[g.correct]) : String(bank[g.correct])) : g.options[g.correct];
        if (bankBlank) {
          const bl = blank(g.number);
          if (bl) { bl.classList.add(ok ? 'is-correct' : 'is-wrong'); if (!ok) bl.textContent = chosen === undefined ? g.number : String(bank[chosen]); }
        } else if (bank || selMode) {
          const sel = mountEl.querySelector(`.sb-sel[data-number="${g.number}"]`);
          sel.disabled = true; sel.classList.add(ok ? 'is-correct' : 'is-wrong');
        } else {
          $$(`.sb-opt[data-number="${g.number}"]`).forEach((b, i) => {
            b.disabled = true;
            if (i === g.correct) {
              b.classList.remove('is-unselected');
              b.classList.add('is-correct');
            } else if (i === chosen) {
              b.classList.remove('is-unselected');
              b.classList.add('is-wrong');
            }
          });
          const bl = blank(g.number);
          if (bl) { bl.classList.add(ok ? 'is-correct' : 'is-wrong'); if (!ok) bl.textContent = chosen === undefined ? g.number : g.options[chosen]; }
        }
        explainHtml.push(`
          <div class="qa-item">
            <div class="qa-q"><b>${g.number}. ${ok ? '✓' : '✗'} ${esc(answer)}</b></div>
            <div class="qa-a" style="margin-top:0;">${esc(localizedText(g.explanationEs, g.explanationI18n))}</div>
          </div>`);
      });
      (ex.notes || []).forEach(n => explainHtml.push(`
          <div class="qa-item">
            <div class="qa-q"><b>${esc(n.title)}</b></div>
            <div class="qa-a" style="margin-top:0;">${esc(localizedText(n.es, n.i18n))}</div>
          </div>`));
      const pct = Math.round((correct / total) * 100);
      $('#scoreText').textContent = `${correct}/${total}`;
      $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      $('#resultSummary').innerHTML = I18n.tf('eng.huecos', { c: correct, t: total, p: pct });
      $('#explainList').innerHTML = explainHtml.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    }
    let resetTimer = function () {};   // wird unten gesetzt, wenn ex.timerSec vorhanden ist
    function reset() {
      resetTimer();
      graded = false;
      const sheet = mountEl.querySelector('.sheet');
      if (sheet) sheet.classList.remove('is-graded');
      Object.keys(selected).forEach(k => delete selected[k]);
      $$('.sb-opt').forEach(b => { b.disabled = false; b.classList.remove('is-selected', 'is-unselected', 'is-correct', 'is-wrong'); });
      $$('.sb-gap').forEach(g => g.classList.remove('has-selection'));
      $$('.sb-sel').forEach(sel => { sel.disabled = false; sel.value = ''; sel.classList.remove('is-correct', 'is-wrong', 'is-dup'); });
      $$('.sb-blank').forEach(bl => { bl.textContent = bl.dataset.number; bl.classList.remove('is-filled', 'is-correct', 'is-wrong'); });
      refreshBank();
      $('#results').classList.remove('show');
      updateProgress();
    }
    let stopTimer = function () {}, startTimer = function () {};
    const timerSec = getSprachbausteineTimerSec(ex);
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
          if (left <= 0) { stopTimer(); if (note) note.textContent = tt('end'); check(); }
        }, 1000);
      };
      if (btn) btn.addEventListener('click', startTimer);
    }
    $('#checkBtn').addEventListener('click', () => { stopTimer(); check(); });
    $('#resetBtn').addEventListener('click', reset);
    updateProgress();

    return { finish() { stopTimer(); check(); },   // Abgabe auch mit offenen Lücken (Prüfungsmodus)
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  return { render };
})();
