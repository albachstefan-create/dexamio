/* ============================================================
   SATZFEHLER-ENGINE — Fehler in einer Zusammenfassung erkennen
   (digitaler TestDaF · Lesen Aufgabentyp 7 «Fehler in Zusammenfassung erkennen»)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }

   Format laut Demo-Version (TestDaF-Institut, 2020): Ein Lesetext, eine Grafik und eine Zusammenfassung (9 Sätze). Genau drei Sätze der
   Zusammenfassung sind inhaltlich falsch (sie widersprechen dem Text oder der Grafik); man klickt sie an, ein zweiter Klick löscht die
   Auswahl. Die Zusammenfassung folgt nicht dem Textverlauf. Feste Bearbeitungszeit (7 Minuten).

   ex.sharedText   Überschrift, Leerzeile, dann die Absätze (jeweils durch eine Leerzeile getrennt)
   ex.chart        { title, unit, categories:[…], series:[{ name, values:[…] }, { name, values:[…] }] }  waagerechtes Balkendiagramm (SVG)
   ex.summary      [{ text, wrong:boolean, explanationEs, explanationI18n:{de,en,tr,pl,hi} }]  Sätze in der ANGEZEIGTEN Reihenfolge
   ex.timerSec     (optional) Bearbeitungszeit in Sekunden: Anzeige + Knopf «Zeit starten»; nach Ablauf werden die Sätze gesperrt und ausgewertet
   ex.instructions, ex.title, ex.pinLabel, ex.exam, ex.level wie bei den anderen Engines.

   Bedienung: Klick (oder Enter/Leertaste) auf einen Satz markiert ihn, ein zweiter Klick löscht die Markierung. Es sind höchstens drei Markierungen
   möglich; «Prüfen» ist erst bei genau drei aktiv. Bewertung: Zahl der richtig erkannten falschen Sätze von 3 (nach Zeitablauf zählt die
   aktuelle Auswahl). Wegen falsch markierter Sätze gibt es keinen weiteren Abzug: Mit drei Markierungen ist jede falsche Markierung zugleich ein
   übersehener falscher Satz.
   ============================================================ */
window.SatzfehlerEngine = (function () {

  const TIMER_T = {
    de: { label: 'Bearbeitungszeit:', start: 'Zeit starten', end: 'Die Zeit ist abgelaufen; die Auswahl wurde ausgewertet.' },
    es: { label: 'Tiempo de trabajo:', start: 'Empezar el tiempo', end: 'Se acabó el tiempo; la selección se corrigió.' },
    en: { label: 'Working time:', start: 'Start the clock', end: 'Time is up; the selection has been marked.' },
    tr: { label: 'Çalışma süresi:', start: 'Süreyi başlat', end: 'Süre doldu; seçim değerlendirildi.' },
    pl: { label: 'Czas pracy:', start: 'Włącz czas', end: 'Czas minął; wybór został sprawdzony.' },
    hi: { label: 'कार्य का समय:', start: 'समय शुरू करें', end: 'समय समाप्त; चयन की जाँच हो गई।' }
  };
  const UI_T = {
    de: { text: 'Text', chart: 'Grafik', summary: 'Zusammenfassung', hint: 'Klicken Sie auf die drei Sätze der Zusammenfassung, die inhaltlich falsch sind. Ein zweiter Klick löscht die Auswahl.', count: '{n} / 3 markiert', limit: 'Es sind höchstens drei Sätze möglich. Klicken Sie einen markierten Satz an, um die Auswahl zu löschen.',
          found: 'Falscher Satz erkannt', missed: 'Falscher Satz nicht markiert', fp: 'Fälschlich markiert: Der Satz stimmt', ok: 'Der Satz stimmt (nicht markiert)', sum: 'Sie haben {c} von 3 falschen Sätzen gefunden ({p} %).', unit: 'Einheit', legend: 'Legende', desc: 'Balkendiagramm' },
    es: { text: 'Texto', chart: 'Gráfico', summary: 'Resumen', hint: 'Hacé clic en las tres oraciones del resumen que son falsas según el contenido. Un segundo clic borra la selección.', count: '{n} / 3 marcadas', limit: 'Como máximo se pueden marcar tres oraciones. Hacé clic en una oración marcada para borrar la selección.',
          found: 'Oración falsa reconocida', missed: 'Oración falsa sin marcar', fp: 'Marcada por error: la oración es correcta', ok: 'La oración es correcta (sin marcar)', sum: 'Encontraste {c} de 3 oraciones falsas ({p} %).', unit: 'Unidad', legend: 'Leyenda', desc: 'Gráfico de barras' },
    en: { text: 'Text', chart: 'Chart', summary: 'Summary', hint: 'Click the three sentences in the summary that are wrong in terms of content. A second click clears the selection.', count: '{n} / 3 marked', limit: 'At most three sentences can be marked. Click a marked sentence to clear the selection.',
          found: 'Wrong sentence found', missed: 'Wrong sentence not marked', fp: 'Marked by mistake: the sentence is correct', ok: 'The sentence is correct (not marked)', sum: 'You found {c} of 3 wrong sentences ({p} %).', unit: 'Unit', legend: 'Legend', desc: 'Bar chart' },
    tr: { text: 'Metin', chart: 'Grafik', summary: 'Özet', hint: 'Özetteki içerik bakımından yanlış olan üç cümleye tıklayın. İkinci tıklama seçimi siler.', count: '{n} / 3 işaretlendi', limit: 'En fazla üç cümle işaretlenebilir. Seçimi silmek için işaretli bir cümleye tıklayın.',
          found: 'Yanlış cümle bulundu', missed: 'Yanlış cümle işaretlenmedi', fp: 'Yanlışlıkla işaretlendi: Cümle doğru', ok: 'Cümle doğru (işaretlenmedi)', sum: '3 yanlış cümleden {c} tanesini buldunuz (%{p}).', unit: 'Birim', legend: 'Açıklama', desc: 'Çubuk grafik' },
    pl: { text: 'Tekst', chart: 'Wykres', summary: 'Streszczenie', hint: 'Kliknij trzy zdania streszczenia, które są nieprawdziwe pod względem treści. Drugie kliknięcie usuwa wybór.', count: 'Zaznaczono {n} / 3', limit: 'Można zaznaczyć najwyżej trzy zdania. Kliknij zaznaczone zdanie, aby usunąć wybór.',
          found: 'Znaleziono błędne zdanie', missed: 'Błędne zdanie nie zostało zaznaczone', fp: 'Zaznaczone omyłkowo: zdanie jest prawdziwe', ok: 'Zdanie jest prawdziwe (niezaznaczone)', sum: 'Znalazłeś {c} z 3 błędnych zdań ({p} %).', unit: 'Jednostka', legend: 'Legenda', desc: 'Wykres słupkowy' },
    hi: { text: 'पाठ', chart: 'ग्राफ़', summary: 'सारांश', hint: 'सारांश के उन तीन वाक्यों पर क्लिक करें जो विषय-वस्तु के अनुसार गलत हैं। दूसरा क्लिक चयन हटा देता है।', count: '{n} / 3 चिह्नित', limit: 'अधिकतम तीन वाक्य चिह्नित हो सकते हैं। चयन हटाने के लिए चिह्नित वाक्य पर क्लिक करें।',
          found: 'गलत वाक्य पहचाना गया', missed: 'गलत वाक्य चिह्नित नहीं हुआ', fp: 'गलती से चिह्नित: वाक्य सही है', ok: 'वाक्य सही है (चिह्नित नहीं)', sum: 'आपने 3 गलत वाक्यों में से {c} खोजे ({p} %)।', unit: 'इकाई', legend: 'संकेत', desc: 'बार चार्ट' }
  };
  function lang() { return (window.I18n && I18n.getLang && I18n.getLang()) || 'de'; }
  function tt(k) { const t = TIMER_T[lang()] || TIMER_T.de; return t[k]; }
  function ut(k, vars) {
    let s = (UI_T[lang()] || UI_T.de)[k];
    Object.keys(vars || {}).forEach(v => { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function fmtTime(sec) { sec = Math.max(0, sec); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function explText(it) {
    const l = lang();
    if (l === 'es') return it.explanationEs || '';
    return (it.explanationI18n && it.explanationI18n[l]) || it.explanationEs || '';
  }
  function niceMax(v) {
    const steps = [20, 40, 60, 80, 100, 120, 160, 200, 240, 280, 320, 400, 480, 560, 640, 800, 1000, 1200];   // durch 4 teilbar: ganze Zahlen an den Teilstrichen
    for (let i = 0; i < steps.length; i++) if (v <= steps[i]) return steps[i];
    return Math.ceil(v / 400) * 400;
  }
  function wrapLabel(s, max) {            // höchstens zwei Zeilen
    if (s.length <= max) return [s];
    const w = s.split(' '); let a = '', b = '';
    w.forEach(x => { if ((a + ' ' + x).trim().length <= max && !b) a = (a + ' ' + x).trim(); else b = (b + ' ' + x).trim(); });
    return b ? [a, b] : [a];
  }
  function chartSvg(ch) {
    const cats = ch.categories, S = ch.series, nC = cats.length;
    const maxV = niceMax(Math.max.apply(null, S[0].values.concat(S[1].values)));
    const W = 560, L = 168, R = 44, top = 34, barH = 13, gap = 4, grp = 2 * barH + gap + 16;
    const H = top + nC * grp + 30, pw = W - L - R;
    const x = v => L + (v / maxV) * pw;
    let g = '';
    for (let t = 0; t <= 4; t++) {
      const v = maxV * t / 4, xx = x(v);
      g += `<line class="sf-grid" x1="${xx}" y1="${top - 6}" x2="${xx}" y2="${H - 26}"/><text class="sf-tick" x="${xx}" y="${H - 10}" text-anchor="middle">${Math.round(v * 10) / 10}</text>`;
    }
    cats.forEach((c, i) => {
      const y0 = top + i * grp + 4, lines = wrapLabel(c, 24);
      lines.forEach((ln, k) => { g += `<text class="sf-cat" x="${L - 8}" y="${y0 + barH + 4 + (k - (lines.length - 1) / 2) * 13}" text-anchor="end">${esc(ln)}</text>`; });
      S.forEach((s, j) => {
        const v = s.values[i], y = y0 + j * (barH + gap);
        g += `<rect class="sf-bar sf-bar${j}" x="${L}" y="${y}" width="${Math.max(1, x(v) - L)}" height="${barH}"/><text class="sf-val" x="${x(v) + 5}" y="${y + barH - 2}">${v}</text>`;
      });
    });
    const lx = [L, L + 17 + S[0].name.length * 6.4 + 26];
    const leg = S.map((s, j) => `<rect class="sf-bar sf-bar${j}" x="${lx[j]}" y="6" width="12" height="12"/><text class="sf-legtxt" x="${lx[j] + 17}" y="16">${esc(s.name)}</text>`).join('');
    const aria = ut('desc') + ': ' + ch.title + ' (' + ch.unit + '). ' + cats.map((c, i) => c + ': ' + S.map(s => s.name + ' ' + s.values[i]).join(', ')).join('; ') + '.';
    return `<svg class="sf-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}" xmlns="http://www.w3.org/2000/svg"><title>${esc(ch.title)}</title>${leg}${g}</svg>`;
  }

  function render(mountEl, ex) {
    const parts = String(ex.sharedText || '').split('\n\n'), head = parts[0], paras = parts.slice(1);
    const N = ex.summary.length, MAX = 3;
    const brand = examBrand(ex.exam, ex.level);

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} · <b>${esc(ex.pinLabel || 'Fehler in Zusammenfassung erkennen')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level || 'B2')}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions || '')}</div>
          ${ex.timerSec ? `<div class="progress-note" id="timerBar" style="margin:6px 0 10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;"><span>${tt('label')}</span> <b id="timerClock">${fmtTime(ex.timerSec)}</b> <button type="button" class="btn-reset" id="timerBtn">${tt('start')}</button> <span id="timerNote"></span></div>` : ''}
          <div class="sf-grid2">
            <div class="sf-left">
              <div class="sf-title">${esc(ut('text'))}</div>
              <div class="ltext-body sf-text"><h2 class="sf-h">${esc(head)}</h2>${paras.map(p => `<p>${esc(p)}</p>`).join('')}</div>
              <div class="sf-title">${esc(ut('chart'))}</div>
              <div class="sf-chart" id="sfChartCard" style="cursor:zoom-in;" title="Klicken zum Vergrößern"><div class="sf-chart-title">${esc(ex.chart.title)} <span class="sf-unit">(${esc(ex.chart.unit)})</span></div>${chartSvg(ex.chart)}<button type="button" class="acc-link" id="sfZoomBtn" style="display:block;margin:6px auto 0;font-size:12px;">🔍 Grafik vergrößern</button></div>
            </div>
            <div class="sf-right">
              <div class="sf-title">${esc(ut('summary'))}</div>
              <div class="progress-note ab-hint">${esc(ut('hint'))}</div>
              <div class="sf-list" id="sfList"></div>
              <div class="progress-note sf-msg" id="sfMsg" aria-live="polite"></div>
            </div>
          </div>

          <div class="actions">
            <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
            <span class="progress-note" id="progressNote">${esc(ut('count', { n: 0 }))}</span>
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
    let sel = [];            // markierte Sätze (Indizes)
    let graded = false;

    function draw() {
      $('#sfList').innerHTML = ex.summary.map((it, i) => {
        const on = sel.indexOf(i) >= 0;
        let cls = on ? ' is-selected' : '';
        if (graded) { if (it.wrong && on) cls += ' is-correct'; else if (it.wrong) cls += ' is-missed'; else if (on) cls += ' is-wrong'; }
        return `<button type="button" class="sf-sent${cls}" data-i="${i}" aria-pressed="${on ? 'true' : 'false'}"${graded ? ' disabled' : ''}><span class="sf-no">${i + 1}</span><span class="sf-st">${esc(it.text)}</span></button>`;
      }).join('');
      $('#progressNote').textContent = ut('count', { n: sel.length });
      $('#checkBtn').disabled = graded || sel.length !== MAX;
    }
    mountEl.addEventListener('click', ev => {
      const b = ev.target.closest && ev.target.closest('.sf-sent');
      if (!b || graded || !mountEl.contains(b)) return;
      const i = Number(b.dataset.i), at = sel.indexOf(i);
      if (at >= 0) { sel.splice(at, 1); $('#sfMsg').textContent = ''; }
      else if (sel.length >= MAX) { $('#sfMsg').textContent = ut('limit'); return; }
      else { sel.push(i); $('#sfMsg').textContent = ''; }
      draw();
    });

    function check() {
      if (graded) return;
      graded = true;
      let correct = 0;
      const rows = ex.summary.map((it, i) => {
        const on = sel.indexOf(i) >= 0;
        if (it.wrong && on) correct++;
        let mark, label;
        if (it.wrong && on) { mark = '✓'; label = ut('found'); }
        else if (it.wrong) { mark = '✗'; label = ut('missed'); }
        else if (on) { mark = '✗'; label = ut('fp'); }
        else { mark = '✓'; label = ut('ok'); }
        return `
          <div class="qa-item">
            <div class="qa-q"><b>${i + 1}. ${mark} ${esc(label)}</b></div>
            <div class="qa-a" style="margin-top:0;"><i>${esc(it.text)}</i></div>
            <div class="qa-a" style="margin-top:4px;">${esc(explText(it))}</div>
          </div>`;
      });
      draw();
      $('#checkBtn').disabled = true;
      const pct = Math.round((correct / 3) * 100);
      $('#scoreText').textContent = `${correct}/3`;
      $('#levelText').textContent = correct === 3 ? 'perfekt' : (correct === 2 ? 'bestanden' : 'üben');
      $('#resultSummary').textContent = ut('sum', { c: correct, p: pct });
      $('#explainList').innerHTML = rows.join('');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total: 3 } }));
    }
    let stopTimer = function () {};
    let resetTimer = function () {};
    function reset() {
      graded = false; sel = [];
      resetTimer();
      $('#sfMsg').textContent = '';
      $('#results').classList.remove('show');
      draw();
    }

    if (ex.timerSec) {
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

    let onEscKey = null;
    const sfChartCard = $('#sfChartCard');
    if (sfChartCard) {
      let lb = null;
      function closeLb() { if (lb) { lb.remove(); lb = null; } if (onEscKey) { document.removeEventListener('keydown', onEscKey); onEscKey = null; } }
      function openLb() {
        if (lb) return;
        lb = document.createElement('div');
        lb.id = 'sfImgLightbox';
        lb.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.78);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out;';
        lb.innerHTML = `<div style="background:#fff;border-radius:16px;padding:22px;width:min(960px,92vw);max-height:90vh;overflow:auto;position:relative;box-shadow:0 24px 60px rgba(0,0,0,0.35);cursor:default;"><button type="button" id="sfLbCloseBtn" aria-label="Schließen" style="position:sticky;top:0;float:right;background:#f1f5f9;border:none;border-radius:999px;width:32px;height:32px;font-size:16px;font-weight:700;cursor:pointer;color:#0f172a;">✕</button><div class="sf-chart-title" style="font-size:17px;margin-bottom:12px;">${esc(ex.chart.title)} <span class="sf-unit">(${esc(ex.chart.unit)})</span></div><div style="width:100%;">${chartSvg(ex.chart)}</div></div>`;
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        lb.querySelector('#sfLbCloseBtn').addEventListener('click', closeLb);
        onEscKey = (e) => { if (e.key === 'Escape') closeLb(); };
        document.addEventListener('keydown', onEscKey);
        document.body.appendChild(lb);
      }
      sfChartCard.addEventListener('click', openLb);
    }

    return { finish() { stopTimer(); check(); },   // Abgabe auch mit weniger als drei Markierungen (Prüfungsmodus)
      abort() { stopTimer(); if (onEscKey) document.removeEventListener('keydown', onEscKey); const lb = document.getElementById('sfImgLightbox'); if (lb) lb.remove(); },
      onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  return { render };
})();
