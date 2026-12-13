/* ============================================================
   ABSCHNITTE-ENGINE — Textabschnitte in die richtige Reihenfolge bringen
   (digitaler TestDaF · Lesen Aufgabentyp 2 «Textabschnitte ordnen»)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Format laut Demo-Version (TestDaF-Institut, 2020): Ein Text ist in 5 Abschnitte zerlegt, die in gemischter Reihenfolge
   erscheinen. Man bringt sie in die richtige Reihenfolge («Ziehen Sie dafür die Textteile von rechts nach links»);
   es gibt genau eine richtige Reihenfolge; feste Bearbeitungszeit (5 Minuten).

   ex.sections   = [{ key, text }]  die Abschnitte in der ANGEZEIGTEN (gemischten) Reihenfolge
   ex.solution   = [key, key, …]    die Schlüssel in der richtigen Reihenfolge (Position 1 bis n)
   ex.explain    = [{ es, i18n:{de,en,tr,pl,hi} }]  Begründung je Position (Index = Position − 1; ex.explain[0] erklärt den Anfang)
   ex.timerSec   (optional)         Bearbeitungszeit in Sekunden: Anzeige + Knopf «Zeit starten»; nach Ablauf werden die Felder
                                    gesperrt und die Reihenfolge ausgewertet (nicht platzierte Abschnitte zählen als falsch).
   ex.instructions, ex.title, ex.pinLabel, ex.exam, ex.level wie bei den anderen Engines.

   Bedienung (der Drag & Drop der Prüfung ist hier um Klicken und Pfeilknöpfe ergänzt, damit es auch ohne Maus und auf dem Handy geht):
     - Ziehen: ein Abschnitt aus dem Vorrat auf ein Feld (1–n) ziehen; platzierte Abschnitte lassen sich auf ein anderes Feld
       (tauscht) oder zurück in den Vorrat ziehen.
     - Klicken: ein Abschnitt im Vorrat wird ins erste freie Feld gelegt (oder ins zuvor angeklickte leere Feld); ein Klick auf
       den Text eines platzierten Abschnitts legt ihn zurück.
     - Knöpfe ↑ und ↓ an jedem platzierten Abschnitt tauschen ihn mit dem Nachbarfeld.
   «Prüfen» ist erst aktiv, wenn alle Felder belegt sind. Bewertung: richtig platzierte Abschnitte von n; ab 60 % «bestanden».
   ============================================================ */
window.AbschnitteEngine = (function () {

  // Bearbeitungszeit (ex.timerSec), 6 Sprachen — wie in der Lückentext-Engine
  const TIMER_T = {
    de: { label: 'Bearbeitungszeit:', start: 'Zeit starten', end: 'Die Zeit ist abgelaufen; die Reihenfolge wurde ausgewertet.' },
    es: { label: 'Tiempo de trabajo:', start: 'Empezar el tiempo', end: 'Se acabó el tiempo; el orden se corrigió.' },
    en: { label: 'Working time:', start: 'Start the clock', end: 'Time is up; the order has been marked.' },
    tr: { label: 'Çalışma süresi:', start: 'Süreyi başlat', end: 'Süre doldu; sıralama değerlendirildi.' },
    pl: { label: 'Czas pracy:', start: 'Włącz czas', end: 'Czas minął; kolejność została sprawdzona.' },
    hi: { label: 'कार्य का समय:', start: 'समय शुरू करें', end: 'समय समाप्त; क्रम की जाँच हो गई।' }
  };
  // Texte der Oberfläche, 6 Sprachen
  const UI_T = {
    de: { pool: 'Textabschnitte', slots: 'Richtige Reihenfolge', empty: 'Hier ablegen', hint: 'Ziehen Sie die Textabschnitte in die Felder 1 bis {n} (oder klicken Sie sie an). Mit ↑ und ↓ ändern Sie die Reihenfolge; ein Klick auf einen platzierten Abschnitt legt ihn zurück.', up: 'nach oben', down: 'nach unten', back: 'zurücklegen', slot: 'Feld', sum: 'Richtig platziert: {c} von {t} Abschnitten ({p} %).', right: 'richtig', wrong: 'falsch', rightHere: 'Hier gehört dieser Abschnitt hin:' },
    es: { pool: 'Párrafos del texto', slots: 'Orden correcto', empty: 'Soltá acá un párrafo', hint: 'Arrastrá los párrafos a los casilleros 1 a {n} (o hacé clic en ellos). Con ↑ y ↓ cambiás el orden; un clic en un párrafo ya colocado lo devuelve.', up: 'subir', down: 'bajar', back: 'devolver', slot: 'Casillero', sum: 'Bien ubicados: {c} de {t} párrafos ({p} %).', right: 'bien', wrong: 'mal', rightHere: 'Acá va este párrafo:' },
    en: { pool: 'Text sections', slots: 'Correct order', empty: 'Drop a section here', hint: 'Drag the text sections into boxes 1 to {n} (or click them). Use ↑ and ↓ to change the order; clicking a placed section puts it back.', up: 'move up', down: 'move down', back: 'put back', slot: 'Box', sum: 'Correctly placed: {c} of {t} sections ({p} %).', right: 'right', wrong: 'wrong', rightHere: 'This section belongs here:' },
    tr: { pool: 'Metin bölümleri', slots: 'Doğru sıra', empty: 'Bölümü buraya bırak', hint: 'Metin bölümlerini 1 ile {n} arasındaki kutulara sürükleyin (ya da tıklayın). ↑ ve ↓ ile sırayı değiştirirsiniz; yerleştirilmiş bir bölüme tıklamak onu geri koyar.', up: 'yukarı', down: 'aşağı', back: 'geri koy', slot: 'Kutu', sum: 'Doğru yerleştirilen: {t} bölümden {c} ({p} %).', right: 'doğru', wrong: 'yanlış', rightHere: 'Bu bölümün yeri burası:' },
    pl: { pool: 'Fragmenty tekstu', slots: 'Właściwa kolejność', empty: 'Upuść fragment tutaj', hint: 'Przeciągnij fragmenty tekstu do pól od 1 do {n} (albo kliknij je). Strzałkami ↑ i ↓ zmieniasz kolejność; kliknięcie umieszczonego fragmentu odkłada go z powrotem.', up: 'w górę', down: 'w dół', back: 'odłóż', slot: 'Pole', sum: 'Poprawnie umieszczone: {c} z {t} fragmentów ({p} %).', right: 'dobrze', wrong: 'źle', rightHere: 'Ten fragment należy tutaj:' },
    hi: { pool: 'पाठ के अनुच्छेद', slots: 'सही क्रम', empty: 'अनुच्छेद यहाँ छोड़ें', hint: 'पाठ के अनुच्छेदों को खाना 1 से {n} में खींचें (या उन पर क्लिक करें)। ↑ और ↓ से क्रम बदलें; रखे हुए अनुच्छेद पर क्लिक करने से वह वापस चला जाता है।', up: 'ऊपर', down: 'नीचे', back: 'वापस रखें', slot: 'खाना', sum: 'सही जगह पर: {t} में से {c} अनुच्छेद ({p} %)।', right: 'सही', wrong: 'गलत', rightHere: 'यह अनुच्छेद यहाँ आता है:' }
  };
  function lang() { return (window.I18n && I18n.getLang && I18n.getLang()) || 'de'; }
  function tt(k) { const t = TIMER_T[lang()] || TIMER_T.de; return t[k]; }
  function ut(k, vars) {
    let s = (UI_T[lang()] || UI_T.de)[k];
    Object.keys(vars || {}).forEach(v => { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function fmtTime(sec) { sec = Math.max(0, sec); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function localizedText(es, i18n) {
    const l = lang();
    if (l === 'es') return es;
    return (i18n && i18n[l]) || es;
  }

  function render(mountEl, ex) {
    const n = ex.solution.length;
    const byKey = {};
    ex.sections.forEach((s, i) => { byKey[s.key] = i; });
    const solIdx = ex.solution.map(k => byKey[k]);          // Position → Index in ex.sections
    const brand = examBrand(ex.exam, ex.level);

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} · <b>${esc(ex.pinLabel || 'Textabschnitte ordnen')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level || 'B2')}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions || 'Bringen Sie die Textabschnitte in die richtige Reihenfolge.')}</div>
          ${ex.timerSec ? `<div class="progress-note" id="timerBar" style="margin:6px 0 10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;"><span>${tt('label')}</span> <b id="timerClock">${fmtTime(ex.timerSec)}</b> <button class="btn-check" id="timerBtn" type="button">${tt('start')}</button> <span id="timerNote"></span></div>` : ''}
          <div class="progress-note ab-hint">${esc(ut('hint', { n }))}</div>
          <div class="ab-board">
            <div class="ab-col">
              <div class="ab-coltitle">${esc(ut('slots'))}</div>
              <div class="ab-slots" id="abSlots"></div>
            </div>
            <div class="ab-col">
              <div class="ab-coltitle">${esc(ut('pool'))}</div>
              <div class="ab-pool" id="abPool"></div>
            </div>
          </div>

          <div class="actions">
            <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
            <span class="progress-note" id="progressNote">0 / ${n}</span>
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
    let slots = new Array(n).fill(null);     // Feld → Index in ex.sections (oder null)
    let activeSlot = null;                   // zuletzt angeklicktes leeres Feld
    let graded = false;
    let dragging = null;                     // { from: 'pool'|'slot', idx (Abschnitt), slot (Feld) }

    const placed = () => slots.filter(v => v !== null).length;
    const poolList = () => ex.sections.map((s, i) => i).filter(i => slots.indexOf(i) < 0);

    function cardHtml(i, where, slotNo) {
      const s = ex.sections[i];
      const ctrl = where === 'slot' ? `
        <span class="ab-ctrl">
          <button type="button" class="ab-btn" data-act="up" data-slot="${slotNo}" aria-label="${esc(ut('up'))}" title="${esc(ut('up'))}"${graded || slotNo === 0 ? ' disabled' : ''}>↑</button>
          <button type="button" class="ab-btn" data-act="down" data-slot="${slotNo}" aria-label="${esc(ut('down'))}" title="${esc(ut('down'))}"${graded || slotNo === n - 1 ? ' disabled' : ''}>↓</button>
          <button type="button" class="ab-btn" data-act="back" data-slot="${slotNo}" aria-label="${esc(ut('back'))}" title="${esc(ut('back'))}"${graded ? ' disabled' : ''}>×</button>
        </span>` : '';
      return `<div class="ab-card" data-idx="${i}" data-where="${where}"${graded ? '' : ' draggable="true"'}><div class="ab-text" data-act="${where === 'slot' ? 'back' : 'take'}" data-idx="${i}" data-slot="${slotNo == null ? '' : slotNo}">${esc(s.text)}</div>${ctrl}</div>`;
    }

    function draw() {
      $('#abSlots').innerHTML = slots.map((v, k) => `
        <div class="ab-slot${v === null ? ' is-empty' : ''}${activeSlot === k && v === null ? ' is-active' : ''}" data-slot="${k}">
          <span class="ab-no" aria-label="${esc(ut('slot'))} ${k + 1}">${k + 1}</span>
          ${v === null ? `<span class="ab-placeholder" data-act="pick" data-slot="${k}">${esc(ut('empty'))}</span>` : cardHtml(v, 'slot', k)}
        </div>`).join('');
      $('#abPool').innerHTML = poolList().map(i => cardHtml(i, 'pool', null)).join('');
      $('#progressNote').textContent = placed() + ' / ' + n;
      $('#checkBtn').disabled = graded || placed() < n;
    }

    function putBack(slotNo) { if (graded || slots[slotNo] === null) return; slots[slotNo] = null; activeSlot = null; draw(); }
    function place(idx, slotNo) {                // Abschnitt idx auf Feld slotNo (belegtes Feld: bisheriger Abschnitt geht zurück in den Vorrat)
      if (graded) return;
      const old = slots.indexOf(idx);
      if (old >= 0) slots[old] = null;
      slots[slotNo] = idx;
      activeSlot = null; draw();
    }
    function swap(a, b) {
      if (graded || a < 0 || b < 0 || a >= n || b >= n) return;
      const t = slots[a]; slots[a] = slots[b]; slots[b] = t; activeSlot = null; draw();
    }
    function takeFromPool(idx) {
      if (graded) return;
      let target = (activeSlot !== null && slots[activeSlot] === null) ? activeSlot : slots.indexOf(null);
      if (target < 0) return;
      place(idx, target);
    }

    // Klicks (delegiert)
    mountEl.addEventListener('click', ev => {
      if (graded) return;
      const btn = ev.target.closest('[data-act]');
      if (!btn || !mountEl.contains(btn)) return;
      const act = btn.dataset.act, slotNo = btn.dataset.slot === '' || btn.dataset.slot == null ? null : Number(btn.dataset.slot);
      if (act === 'take') takeFromPool(Number(btn.dataset.idx));
      else if (act === 'back') putBack(slotNo);
      else if (act === 'up') swap(slotNo, slotNo - 1);
      else if (act === 'down') swap(slotNo, slotNo + 1);
      else if (act === 'pick') { activeSlot = (activeSlot === slotNo) ? null : slotNo; draw(); }
    });

    // Ziehen (HTML5 Drag & Drop; der Zustand wird in «dragging» gehalten, damit es in allen Browsern funktioniert)
    mountEl.addEventListener('dragstart', ev => {
      const card = ev.target.closest && ev.target.closest('.ab-card');
      if (!card || graded) { ev.preventDefault && ev.preventDefault(); return; }
      const slotEl = card.closest('.ab-slot');
      dragging = { idx: Number(card.dataset.idx), from: card.dataset.where, slot: slotEl ? Number(slotEl.dataset.slot) : null };
      try { ev.dataTransfer.setData('text/plain', String(dragging.idx)); ev.dataTransfer.effectAllowed = 'move'; } catch (e) { /* ältere Browser / Tests */ }
      card.classList.add('is-drag');
    });
    mountEl.addEventListener('dragend', () => { dragging = null; $$('.ab-card.is-drag').forEach(c => c.classList.remove('is-drag')); $$('.is-over').forEach(c => c.classList.remove('is-over')); });
    mountEl.addEventListener('dragover', ev => {
      if (!dragging || graded) return;
      const tgt = ev.target.closest && (ev.target.closest('.ab-slot') || ev.target.closest('#abPool'));
      if (tgt) { ev.preventDefault(); $$('.is-over').forEach(c => c.classList.remove('is-over')); tgt.classList.add('is-over'); }
    });
    mountEl.addEventListener('drop', ev => {
      if (!dragging || graded) return;
      const slotEl = ev.target.closest && ev.target.closest('.ab-slot');
      const poolEl = ev.target.closest && ev.target.closest('#abPool');
      const d = dragging; dragging = null;
      if (slotEl) {
        ev.preventDefault();
        const to = Number(slotEl.dataset.slot);
        if (d.from === 'slot') { if (d.slot !== to) swap(d.slot, to); }
        else place(d.idx, to);
      } else if (poolEl) {
        ev.preventDefault();
        if (d.from === 'slot') putBack(d.slot);
      }
    });

    function check() {
      if (graded) return;
      graded = true;
      let correct = 0;
      const rows = [];
      for (let k = 0; k < n; k++) {
        const ok = slots[k] === solIdx[k];
        if (ok) correct++;
        const ex_ = ex.explain && ex.explain[k];
        rows.push(`
          <div class="qa-item">
            <div class="qa-q"><b>${k + 1}. ${ok ? '✓ ' + esc(ut('right')) : '✗ ' + esc(ut('wrong'))}</b></div>
            <div class="qa-a" style="margin-top:0;"><i>${esc(ex.sections[solIdx[k]].text)}</i></div>
            ${ex_ ? `<div class="qa-a" style="margin-top:4px;">${esc(localizedText(ex_.es, ex_.i18n))}</div>` : ''}
          </div>`);
      }
      draw();                                    // sperrt die Karten (graded) und blendet die Knöpfe aus
      $$('.ab-slot').forEach((el, k) => {
        el.classList.remove('is-empty', 'is-active');
        el.classList.add(slots[k] === solIdx[k] ? 'is-correct' : 'is-wrong');
      });
      $('#checkBtn').disabled = true;
      const pct = Math.round((correct / n) * 100);
      $('#scoreText').textContent = `${correct}/${n}`;
      $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      $('#resultSummary').textContent = ut('sum', { c: correct, t: n, p: pct });
      $('#explainList').innerHTML = rows.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total: n } }));
    }
    let resetTimer = function () {};   // wird unten gesetzt, wenn ex.timerSec vorhanden ist
    function reset() {
      resetTimer();
      graded = false; slots = new Array(n).fill(null); activeSlot = null; dragging = null;
      $('#results').classList.remove('show');
      draw();
    }

    let stopTimer = function () {};
    if (ex.timerSec) {     // Bearbeitungszeit: läuft erst nach «Zeit starten»; danach sperren und auswerten
      let left = ex.timerSec, iv = null;
      const clock = $('#timerClock'), btn = $('#timerBtn'), note = $('#timerNote');
      stopTimer = function () { if (iv) { clearInterval(iv); iv = null; } };
      resetTimer = function () { stopTimer(); left = ex.timerSec; clock.textContent = fmtTime(left); btn.disabled = false; note.textContent = ''; };
      btn.addEventListener('click', () => {
        if (iv) return; btn.disabled = true;
        iv = setInterval(() => {
          left--; clock.textContent = fmtTime(left);
          if (left <= 0) { stopTimer(); note.textContent = tt('end'); check(); }
        }, 1000);
      });
    }
    $('#checkBtn').addEventListener('click', () => { stopTimer(); check(); });
    $('#resetBtn').addEventListener('click', reset);
    draw();

    return { finish() { stopTimer(); check(); },   // Abgabe auch mit nicht platzierten Abschnitten (Prüfungsmodus)
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  return { render };
})();
