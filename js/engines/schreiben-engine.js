/* ============================================================
   SCHREIBEN ENGINE — Goethe A1 Schreiben (Teil 1, Teil 2)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }
   Dispara 'exercise:graded' { id, correct, total } al corregir / autoevaluar.

   exercise.teil = 1: Formular ausfüllen — contextText + fields[{number,label,
     expectedAnswer,acceptedAnswers,explanation}] → corrección automática (texto libre,
     comparado sin mayúsculas/tildes de más ni espacios).
   exercise.teil = 2: E-Mail/Brief — situation + points[] + sampleSolution + explanationEs.
     OPTIONAL (telc Pflege · Aufnahme-/Biographiebericht): ex.bogen (Anamnesebogen als Tabelle) oder ex.bio (Biographiefragebogen), ex.facts (Stichwort-Check mit Punkte-Orientierung), ex.wordRange ([120, 170]) — siehe bogenHtml/bioHtml/runFacts.
     OPTIONAL ex.timerSec (digitaler TestDaF · Schreiben: «Sie haben 30 Minuten Zeit»): Bearbeitungszeit mit Anzeige und Knopf «Zeit starten»; nach Ablauf wird das Schreibfeld gesperrt und die Musterlösung gezeigt.
     No hay corrección automática de texto libre: el alumno escribe, mira la solución modelo
     y se autoevalúa punto por punto (rúbrica simple).
   ============================================================ */
window.SchreibenEngine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }
  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }
  function norm(s) {
    return String(s || '').trim().toLowerCase()
      .replace(/\s+/g, ' ')
      .replace(/[.,;!?]+$/g, '');
  }
  // Bearbeitungszeit (ex.timerSec), 6 Sprachen
  const TIMER_T = {
    de: { label: 'Bearbeitungszeit:', start: 'Zeit starten', end: 'Die Zeit ist abgelaufen; der Text ist gesperrt.' },
    es: { label: 'Tiempo de trabajo:', start: 'Empezar el tiempo', end: 'Se acabó el tiempo; el texto ya no se puede editar.' },
    en: { label: 'Working time:', start: 'Start the clock', end: 'Time is up; the text is now locked.' },
    tr: { label: 'Çalışma süresi:', start: 'Süreyi başlat', end: 'Süre doldu; metin kilitlendi.' },
    pl: { label: 'Czas pracy:', start: 'Włącz czas', end: 'Czas minął; tekst jest zablokowany.' },
    hi: { label: 'कार्य का समय:', start: 'समय शुरू करें', end: 'समय समाप्त; पाठ अब बंद है।' }
  };
  function tt(k) { const t = TIMER_T[I18n.getLang()] || TIMER_T.de; return t[k]; }
  function fmtTime(sec) { sec = Math.max(0, sec); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }

  function getSchreibenTimerSec(ex) {
    if (ex && ex.timerSec) return ex.timerSec;
    const lvl = (ex && ex.level || '').toUpperCase();
    const teil = Number(ex && ex.teil) || 0;
    if (lvl === 'A1') {
      if (teil === 1) return 600;  // 10 Minuten für Formular (Teil 1)
      if (teil === 2) return 900;  // 15 Minuten für E-Mail / Brief (Teil 2)
      return 900;
    }
    if (lvl === 'A2') {
      if (teil === 1) return 900;  // 15 Minuten
      if (teil === 2) return 900;  // 15 Minuten
      return 1200; // 20 Minuten
    }
    if (lvl === 'B1') {
      if (teil === 1) return 1200; // 20 Minuten
      if (teil === 2) return 1500; // 25 Minuten
      if (teil === 3) return 900;  // 15 Minuten
      return 1800; // 30 Minuten
    }
    if (lvl === 'B2') {
      return 1800; // 30 Minuten
    }
    return 900; // 15 Min fallback
  }
  // Imagen decorativa OPCIONAL (ex.image): misma idea visual que en Sprechen
  // (persona + burbuja de pensamiento con la situación), aquí solo de apoyo
  // para Lesen/Schreiben — si no hay imagen, no se muestra nada.
  function imageBlockHtml(ex) {
    if (!ex.image) return '';
    return `<div class="storycard" style="margin:14px 0;"><img src="${esc(ex.image)}" alt="${esc(ex.title)}"></div>`;
  }

  // ---------------- Teil 1: Formular ----------------
  function renderTeil1(mountEl, ex) {
    const total = ex.fields.length;
    const timerSec = getSchreibenTimerSec(ex);

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Schreiben · <b>${esc(ex.group || 'Teil 1')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          ${imageBlockHtml(ex)}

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
          </div>

          <div class="schreiben-context-card">
            <div class="schreiben-card-head"><span>📄 Information</span></div>
            <div class="schreiben-card-body">${nl(ex.contextText)}</div>
          </div>

          <div class="kv-form schreiben-form-card">
            <div class="schreiben-form-head">
              <span class="schreiben-form-icon">📝</span>
              <span>${esc(ex.formTitle)}</span>
            </div>
            <div class="schreiben-form-body">
              ${ex.fields.map(f => `
                <div class="kv-field" data-n="${f.number}">
                  <label class="kv-label"><span class="kv-num">${f.number}</span><span>${esc(f.label)}</span></label>
                  <input class="kv-input" type="text" autocomplete="off" placeholder="Ihre Antwort …">
                  <div class="kv-explain" hidden></div>
                </div>`).join('')}
            </div>
          </div>

          <div class="actions">
            <button class="btn-check" id="checkBtn">${I18n.t('engine.corregir')}</button>
            <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
            <span class="progress-note" id="progressNote">0 / ${total} completados</span>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    let left = timerSec, iv = null, timerStarted = false;
    const clock = $('#timerClock'), btn = $('#timerBtn'), note = $('#timerNote'), bar = $('#timerBar');

    function stopTimer() {
      if (iv) { clearInterval(iv); iv = null; }
      if (bar) bar.classList.remove('is-running');
    }

    function startTimer() {
      if (iv || graded) return;
      timerStarted = true;
      if (btn) { btn.disabled = true; btn.textContent = '⏱️ Läuft ...'; }
      if (bar) bar.classList.add('is-running');
      iv = setInterval(() => {
        left--;
        if (clock) clock.textContent = fmtTime(left);
        if (left <= 120 && bar) bar.classList.add('is-warning');
        if (left <= 0) {
          stopTimer();
          if (note) note.textContent = tt('end');
        }
      }, 1000);
    }

    if (btn) btn.addEventListener('click', startTimer);

    function updateProgress() {
      const done = $$('.kv-input').filter(i => i.value.trim().length > 0).length;
      $('#progressNote').textContent = `${done} / ${total} completados`;
    }
    $$('.kv-input').forEach(inp => {
      inp.addEventListener('input', updateProgress);
      inp.addEventListener('keydown', () => {
        if (!timerStarted && !graded) startTimer();
      }, { once: true });
    });

    function check() {
      if (graded) return; graded = true;
      stopTimer();
      $('#checkBtn').disabled = true;
      let correct = 0;
      ex.fields.forEach((f, i) => {
        const wrap = $$('.kv-field')[i];
        const input = wrap.querySelector('.kv-input');
        const accepted = (f.acceptedAnswers || [f.expectedAnswer]).map(norm);
        const ok = accepted.includes(norm(input.value));
        if (ok) correct++;
        wrap.classList.add(ok ? 'is-correct' : 'is-wrong');
        input.disabled = true;
        const explain = wrap.querySelector('.kv-explain');
        explain.innerHTML = `<b>${ok ? '✓' : '✗'} Antwort: ${esc(f.expectedAnswer)}</b> — ${esc(localizedText(f.explanation, f.explanationI18n))}`;
        explain.hidden = false;
      });
      const pct = Math.round((correct / total) * 100);
      if ($('#scoreText')) $('#scoreText').textContent = `${correct}/${total}`;
      if ($('#levelText')) $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      if ($('#resultSummary')) $('#resultSummary').innerHTML = I18n.tf('eng.schreiben.score', { c: correct, t: total, p: pct });
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    }
    function reset() {
      stopTimer();
      left = timerSec;
      timerStarted = false;
      if (clock) clock.textContent = fmtTime(left);
      if (btn) { btn.disabled = false; btn.textContent = '▶️ ' + tt('start'); }
      if (bar) bar.classList.remove('is-running', 'is-warning');
      if (note) note.textContent = '';
      graded = false; $('#checkBtn').disabled = false;
      $$('.kv-input').forEach(i => {
        i.value = '';
        i.disabled = false;
        i.addEventListener('keydown', () => {
          if (!timerStarted && !graded) startTimer();
        }, { once: true });
      });
      $$('.kv-field').forEach(w => { w.classList.remove('is-correct', 'is-wrong'); w.querySelector('.kv-explain').hidden = true; });
      $('#results').classList.remove('show');
      updateProgress();
    }
    $('#checkBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', reset);
    updateProgress();

    return { onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- Teil 2: E-Mail / Brief ----------------
  // ---------------- Hilfsfunktionen für Anamnesebögen (telc Pflege · Schreiben: Aufnahmebericht) ----------------
  // ex.bogen = { kopf: [[Label, Wert], …], spalten: [Ja, Nein, Hilfebedarf 1–4], hilfe: 'Hilfebedarf', gruppen: [{ titel, zeilen: [{ t, ja: true|false|undefined, h: 0–3|undefined, einzug: bool, kopf: bool }] }] }
  // ex.facts = [{ label, hint, base: [Regex-Quellen], level?: [Regex-Quellen], strip?: [Regex-Quellen], scope?: 'text' }] — Stichwort-Check: eine Angabe gilt als vorhanden, wenn in EINEM Satz (scope 'text': im ganzen Text)
  //   eine base-Regex UND (falls level vorhanden) eine level-Regex passt, nachdem die strip-Muster entfernt wurden. Nur Orientierungshilfe, keine Bewertung. ex.wordRange = [min, max] für den Wortzähler.
  function bogenHtml(b) {
    const mark = on => on ? '×' : '';
    const sp = b.spalten || ['Ja', 'Nein', 'Beaufsichtigung', 'Anleitung', 'Teilübernahme', 'vollständige Übernahme'];
    const kopf = (b.kopf || []).map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('');
    const rows = (b.gruppen || []).map(g => `
        <tr class="bogen-gruppe"><th colspan="${sp.length + 1}">${nl(g.titel)}</th></tr>
        ${g.zeilen.map(z => z.kopf ? `<tr class="bogen-einzug"><td colspan="${sp.length + 1}"><i>${esc(z.t)}</i></td></tr>` : `
        <tr class="${z.einzug ? 'bogen-einzug' : ''}"><td>${esc(z.t)}</td><td class="bogen-x">${mark(z.ja === true)}</td><td class="bogen-x">${mark(z.ja === false)}</td>${[0, 1, 2, 3].map(k => `<td class="bogen-x">${mark(z.h === k)}</td>`).join('')}</tr>`).join('')}`).join('');
    return `<div class="bogen-wrap">
        <table class="bogen bogen-kopf"><tbody>${kopf}</tbody></table>
        <table class="bogen"><thead>
          <tr><th rowspan="2">${esc(b.titel || 'Gewohnheiten · Wünsche · Ressourcen')}</th><th rowspan="2">${esc(sp[0])}</th><th rowspan="2">${esc(sp[1])}</th><th colspan="4">${esc(b.hilfe || 'Hilfebedarf')}</th></tr>
          <tr>${sp.slice(2).map(c => `<th>${esc(c)}</th>`).join('')}</tr>
        </thead><tbody>${rows}</tbody></table></div>`;
  }
  // ex.bio = { kopf: [[Label, Wert], …], bloecke: [ { typ: 'checks', label, opts: [[Text, angekreuzt]] } | { typ: 'abschnitt', titel, hinweis?, zeilen: [Text] } | { typ: 'ort', label, wert, opts: [[Text, angekreuzt]] } | { typ: 'migration', label, checked, wert } ] }
  // (telc Pflege · Schreiben: Biographiefragebogen; der Stichwort-Check arbeitet wie beim Anamnesebogen über ex.facts)
  function bioHtml(b) {
    const box = on => `<span class="bio-box${on ? ' is-on' : ''}" aria-label="${on ? 'angekreuzt' : 'nicht angekreuzt'}">${on ? '×' : ''}</span>`;
    const opts = o => o.map(x => `<span class="bio-opt">${box(x[1])} ${esc(x[0])}</span>`).join('');
    const kopf = (b.kopf || []).map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('');
    const blocks = (b.bloecke || []).map(k => {
      if (k.typ === 'checks') return `<div class="bio-row"><span class="bio-label">${esc(k.label)}</span>${opts(k.opts)}</div>`;
      if (k.typ === 'ort') return `<div class="bio-row"><span class="bio-label">${esc(k.label)}</span><span class="bio-hand">${esc(k.wert)}</span>${opts(k.opts)}</div>`;
      if (k.typ === 'migration') return `<div class="bio-row"><span class="bio-opt">${box(k.checked)} ${esc(k.label)}</span>${k.wert ? `<span class="bio-hand">${esc(k.wert)}</span>` : ''}</div>`;
      return `<div class="bio-abschnitt"><div class="bio-titel">${esc(k.titel)}${k.hinweis ? ` <span class="bio-hinweis">(${esc(k.hinweis)})</span>` : ''}</div>${k.zeilen.map(z => `<div class="bio-zeile bio-hand">${esc(z)}</div>`).join('')}<div class="bio-zeile"></div></div>`;
    }).join('');
    return `<div class="bio-wrap"><table class="bogen bogen-kopf"><tbody>${kopf}</tbody></table><div class="bio-form">${blocks}</div></div>`;
  }
  function runFacts(facts, text) {
    const sents = text.split(/[.!?\n]+/);
    return facts.map(f => {
      let bases, levels, strips;
      try { bases = f.base.map(x => new RegExp(x, 'i')); levels = (f.level || []).map(x => new RegExp(x, 'i')); strips = (f.strip || []).map(x => new RegExp(x, 'gi')); } catch (e) { return false; }
      return (f.scope === 'text' ? [text] : sents).some(u0 => {
        let u = u0; strips.forEach(r => { u = u.replace(r, ' '); });
        return bases.some(r => r.test(u)) && (!levels.length || levels.some(r => r.test(u)));
      });
    });
  }

  const COMMON_A1_NOUNS = {
    deutschkurs: 'Deutschkurs', deutschkurses: 'Deutschkurses', deutsch: 'Deutsch',
    kurs: 'Kurs', lehrer: 'Lehrer', lehrerin: 'Lehrerin', lehrerinnen: 'Lehrerinnen',
    prüfung: 'Prüfung', prüfungen: 'Prüfungen', test: 'Test', aufgabe: 'Aufgabe', aufgaben: 'Aufgaben',
    unterricht: 'Unterricht', schule: 'Schule', universität: 'Universität', uni: 'Uni',
    zeit: 'Zeit', uhr: 'Uhr', stunde: 'Stunde', stunden: 'Stunden', minute: 'Minute', minuten: 'Minuten',
    tag: 'Tag', tage: 'Tage', woche: 'Woche', wochen: 'Wochen', wochenende: 'Wochenende',
    monat: 'Monat', monate: 'Monate', jahr: 'Jahr', jahre: 'Jahre',
    montag: 'Montag', dienstag: 'Dienstag', mittwoch: 'Mittwoch', donnerstag: 'Donnerstag',
    freitag: 'Freitag', samstag: 'Samstag', sonntag: 'Sonntag',
    morgen: 'Morgen', abend: 'Abend', nachmittag: 'Nachmittag', vormittag: 'Vormittag',
    zug: 'Zug', züge: 'Züge', bus: 'Bus', busse: 'Busse', bahn: 'Bahn', 'u-bahn': 'U-Bahn', 's-bahn': 'S-Bahn',
    auto: 'Auto', autos: 'Autos', fahrrad: 'Fahrrad', fahrräder: 'Fahrräder',
    bahnhof: 'Bahnhof', flughafen: 'Flughafen', haltestelle: 'Haltestelle',
    arbeit: 'Arbeit', büro: 'Büro', kollege: 'Kollege', kollegin: 'Kollegin', kollegen: 'Kollegen',
    chef: 'Chef', chefin: 'Chefin', termin: 'Termin', termine: 'Termine',
    arzt: 'Arzt', ärztin: 'Ärztin', krankenhaus: 'Krankenhaus', praxis: 'Praxis', medikament: 'Medikament',
    geburtstag: 'Geburtstag', party: 'Party', fest: 'Fest', feier: 'Feier', geschenk: 'Geschenk',
    einladung: 'Einladung', essen: 'Essen', trinken: 'Trinken', kuchen: 'Kuchen', kaffee: 'Kaffee', tee: 'Tee',
    restaurant: 'Restaurant', hotel: 'Hotel', wohnung: 'Wohnung', haus: 'Haus', zimmer: 'Zimmer',
    stadt: 'Stadt', straße: 'Straße', strasse: 'Straße', hausnummer: 'Hausnummer', postleitzahl: 'Postleitzahl',
    telefonnummer: 'Telefonnummer', handy: 'Handy', email: 'E-Mail', 'e-mail': 'E-Mail',
    nachricht: 'Nachricht', brief: 'Brief', antwort: 'Antwort', frage: 'Frage', fragen: 'Fragen',
    hilfe: 'Hilfe', dank: 'Dank', verspätung: 'Verspätung', problem: 'Problem', probleme: 'Probleme',
    grund: 'Grund', gründe: 'Gründe', geld: 'Geld', ticket: 'Ticket', fahrkarte: 'Fahrkarte',
    familie: 'Familie', vater: 'Vater', mutter: 'Mutter', eltern: 'Eltern', sohn: 'Sohn', tochter: 'Tochter',
    kind: 'Kind', kinder: 'Kinder', bruder: 'Bruder', schwester: 'Schwester',
    freund: 'Freund', freundin: 'Freundin', freunde: 'Freunde',
    grüße: 'Grüße', gruss: 'Gruß'
  };

  function analyzeWritingText(text, ex) {
    const trimmed = String(text || '').trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;

    if (wordCount < 3) {
      return { isEmpty: true, wordCount };
    }

    const lines = trimmed.split('\n').map(l => l.trim()).filter(Boolean);
    const firstLine = lines[0] || '';
    const lastLine = lines[lines.length - 1] || '';
    const secondToLast = lines.length > 1 ? lines[lines.length - 2] : '';

    const greetingRe = /^(hallo|liebe\s+[a-zäöüß]+|lieber\s+[a-zäöüß]+|sehr\s+geehrte\s+damen\s+und\s+herren|sehr\s+geehrte\s+frau\s+[a-zäöüß]+|sehr\s+geehrter\s+herr\s+[a-zäöüß]+|guten\s+tag|guten\s+morgen|guten\s+abend)/i;
    const closingRe = /(viele\s+grüße|liebe\s+grüße|herzliche\s+grüße|schöne\s+grüße|beste\s+grüße|mit\s+freundlichen\s+grüßen|mit\s+freundlichem\s+gruß|bis\s+bald|bis\s+morgen|bis\s+später|tschüss|tschuss|auf\s+wiedersehen)/i;

    const hasGreeting = greetingRe.test(firstLine);
    const hasClosing = closingRe.test(lastLine) || closingRe.test(secondToLast);

    const praise = [];
    const errors = [];
    const annotatedErrors = [];

    // 1. Structure
    if (hasGreeting) {
      praise.push('Passende Begrüßung / Anrede am Textanfang vorhanden.');
    } else {
      errors.push('Anrede fehlt: Beginnen Sie Ihre E-Mail/Nachricht immer mit einer Begrüßung (z. B. „Liebe/r [Name],“ oder förmlich „Sehr geehrte/r Frau/Herr [Name],“).');
    }

    if (hasGreeting && !firstLine.endsWith(',')) {
      if (firstLine.endsWith('.')) {
        errors.push(`Interpunktion nach Anrede: Im Deutschen steht nach der Begrüßung meist ein Komma («${firstLine.replace(/\.$/, ',')}»), kein Punkt.`);
      } else {
        errors.push(`Interpunktion: Setzen Sie nach der Begrüßung ein Komma («${firstLine},»).`);
      }
    }

    if (firstLine.endsWith(',') && lines.length > 1) {
      const nextWord = lines[1].split(/\s+/)[0].replace(/[^a-zA-ZäöüÄÖÜß]/g, '');
      if (nextWord.toLowerCase() === 'ich' && nextWord === 'Ich') {
        errors.push('Groß-/Kleinschreibung: Nach dem Komma der Anrede geht der Satz klein weiter («..., ich möchte...»). Im Deutschen wird «ich» im Satz klein geschrieben.');
        annotatedErrors.push({ word: 'Ich', hint: 'Nach Komma klein: „ich“' });
      }
    }

    if (hasClosing) {
      praise.push('Höfliche Grußformel am Textende vorhanden.');
    } else {
      errors.push('Grußformel am Ende fehlt: Schließen Sie Ihren Text mit einem Gruß ab (z. B. „Viele Grüße“ oder „Mit freundlichen Grüßen“).');
    }

    // 2. Length assessment
    const defaultMin = ex.level === 'A1' ? 20 : (ex.level === 'B1' ? 45 : 25);
    const defaultMax = ex.level === 'A1' ? 45 : (ex.level === 'B1' ? 85 : 60);
    const defaultLabel = ex.level === 'A1' ? 'ca. 30' : (ex.level === 'B1' ? 'ca. 60' : 'ca. 40');
    const targetMin = ex.wordRange ? ex.wordRange[0] : (ex.minWords || defaultMin);
    const targetMax = ex.wordRange ? ex.wordRange[1] : (ex.targetWords ? ex.targetWords + 15 : defaultMax);
    const targetLabel = ex.wordRange ? `${ex.wordRange[0]}–${ex.wordRange[1]}` : (ex.minWords ? `mindestens ${ex.minWords}` : (ex.targetWords ? `ca. ${ex.targetWords}` : defaultLabel));
    const totalPts = (ex && ex.points && ex.points.length) || 3;

    if (wordCount >= targetMin && wordCount <= targetMax) {
      praise.push(`Optimale Textlänge (${wordCount} Wörter – die Vorgabe von ${targetLabel} Wörtern wurde bestens erfüllt).`);
    } else if (wordCount < targetMin) {
      errors.push(`Der Text ist mit ${wordCount} Wörtern noch etwas kurz (Vorgabe: ${targetLabel} Wörter). Formulieren Sie zu allen ${totalPts} Punkten ganze Sätze.`);
    } else {
      praise.push(`Ausführlicher Text (${wordCount} Wörter – für ${ex.level || 'A1'} genügen bereits ${targetLabel} Wörter).`);
    }

    // 3. Sentence order / Inversion
    const invRe = /\b(heute|morgen|gestern|jetzt|leider|danach|dann|am\s+[a-zäöüß]+)\s+(ich|du|er|sie|wir|ihr)\b/gi;
    let invMatch;
    while ((invMatch = invRe.exec(trimmed)) !== null) {
      const adv = invMatch[1];
      const pron = invMatch[2];
      errors.push(`Satzbau (Verb an Position 2): Nach der Zeit-/Ortsangabe «${adv}» muss das Verb vor dem Subjekt stehen (z. B. «${adv} kann ${pron} ...», nicht «${adv} ${pron} ...»).`);
      annotatedErrors.push({ phrase: invMatch[0], hint: `Verb an Pos. 2: „${adv} [Verb] ${pron}“` });
    }

    // 4. Lowercase nouns check
    const rawWords = trimmed.split(/\s+/);
    const seenNouns = new Set();
    rawWords.forEach(w => {
      const clean = w.replace(/^[^a-zA-ZäöüÄÖÜß]+|[^a-zA-ZäöüÄÖÜß]+$/g, '');
      if (COMMON_A1_NOUNS[clean] && !seenNouns.has(clean)) {
        seenNouns.add(clean);
        errors.push(`Großschreibung: Nomen werden im Deutschen immer großgeschrieben: «${clean}» → «${COMMON_A1_NOUNS[clean]}».`);
        annotatedErrors.push({ word: clean, hint: `Nomen: „${COMMON_A1_NOUNS[clean]}“` });
      }
    });

    // 5. Prepositions
    if (/\b(in\s+montag|im\s+montag|in\s+dienstag|in\s+mittwoch|in\s+donnerstag|in\s+freitag|in\s+samstag|in\s+sonntag)\b/i.test(trimmed)) {
      errors.push('Präposition bei Wochentagen: Bei Wochentagen verwendet man «am» (z. B. «am Montag», nicht «in/im Montag»).');
    }
    if (/\b(in\s+\d{1,2}\s*uhr|an\s+\d{1,2}\s*uhr|im\s+\d{1,2}\s*uhr)\b/i.test(trimmed)) {
      errors.push('Präposition bei Uhrzeiten: Bei Uhrzeiten verwendet man «um» (z. B. «um 18 Uhr», nicht «in/an 18 Uhr»).');
    }
    if (/\bhabe\s+nicht\s+(zeit|geld|auto|fahrrad|zimmer)\b/i.test(trimmed)) {
      errors.push('Verneinung: Bei Nomen ohne Artikel verneint man mit «kein/keine» (z. B. «ich habe keine Zeit», nicht «habe nicht Zeit»).');
    }

    // 6. Content points matching
    const sentences = trimmed.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean);
    const pointsReport = (ex && ex.points ? ex.points : []).map(pt => {
      const cleanPt = pt.toLowerCase().replace(/[^a-zäöüß\s]/g, ' ');
      const ptWords = cleanPt.split(/\s+/).filter(w => w.length > 2 && !['für', 'fuer', 'das', 'sie', 'und', 'oder', 'der', 'die', 'ein', 'eine', 'beim', 'nach', 'vom'].includes(w));
      const stems = ptWords.map(w => {
        const unp = w.replace(/^(an|ab|mit|aus|ein|vor|nach|bei|zu|auf)/, '');
        return [w.slice(0, 4), unp.slice(0, 4)];
      }).flat().filter(Boolean);

      let matched = false;
      let snippet = '';
      for (const sent of sentences) {
        const lSent = sent.toLowerCase();
        if (stems.some(s => s.length >= 3 && lSent.includes(s))) {
          matched = true;
          snippet = sent;
          break;
        }
      }
      return { point: pt, matched, snippet };
    });

    // 7. Annotated text with HTML marks
    let annotatedText = esc(trimmed);
    annotatedErrors.forEach(item => {
      if (item.word) {
        const re = new RegExp(`\\b(${item.word})\\b`, 'g');
        annotatedText = annotatedText.replace(re, `<mark class="err-mark" title="${esc(item.hint)}">$1</mark>`);
      } else if (item.phrase) {
        const re = new RegExp(`\\b(${item.phrase})\\b`, 'gi');
        annotatedText = annotatedText.replace(re, `<mark class="err-mark" title="${esc(item.hint)}">$1</mark>`);
      }
    });

    return {
      isEmpty: false,
      wordCount,
      targetLabel,
      hasGreeting,
      hasClosing,
      praise,
      errors,
      pointsReport,
      annotatedText
    };
  }

  function renderAnalysisHtml(res, ex, targetMin, targetMax, targetDisplay) {
    if (res.isEmpty) {
      return `
        <div class="write-analysis-card" style="background:#fffbeb;border-color:#fde68a;">
          <div class="wac-stempi-tutor" style="background:rgba(245, 158, 11, 0.08);border-color:rgba(245, 158, 11, 0.25);margin-bottom:0;">
            <div class="wac-stempi-avatar-wrap">
              <img src="assets/stempi-writer-soso.svg" class="wac-stempi-avatar" alt="Stempi Tutor" width="64" height="76">
              <span class="wac-stempi-mood">✍️</span>
            </div>
            <div class="wac-stempi-speech">
              <div class="wac-stempi-header">
                <span class="wac-stempi-name">Stempi · Dein Schreib-Tutor</span>
                <span class="wac-stempi-rating is-soso">Bereit zum Schreiben</span>
              </div>
              <div class="wac-stempi-msg">„Du hast oben noch keinen Text geschrieben. Tippe zuerst deinen Entwurf in das Textfeld und klicke dann erneut auf <b>„Text analysieren“</b>, damit ich deinen Text prüfen kann!“</div>
            </div>
          </div>
        </div>
      `;
    }

    const matchedPoints = res.pointsReport ? res.pointsReport.filter(p => p.matched).length : 0;
    const totalPoints = res.pointsReport ? res.pointsReport.length : 3;

    let tutorMood = 'happy';
    let moodIcon = '🌟';
    let ratingText = 'Ausgezeichnet!';
    let ratingClass = 'is-happy';
    let tutorSpeech = '';

    if (res.wordCount < targetMin) {
      tutorMood = 'soso';
      moodIcon = '✍️';
      ratingText = 'Guter Entwurf';
      ratingClass = 'is-soso';
      tutorSpeech = `Guter Anfang! Dein Text ist mit ${res.wordCount} Wörtern noch etwas kurz für ${ex.level || 'A1'} (Ziel: ${targetDisplay} Wörter). Beantworte am besten alle ${totalPoints} Aufgabenpunkte mit je 1–2 Sätzen, dann erreichst du die ideale Wortanzahl ganz leicht!`;
    } else if (res.errors.length >= 3 || matchedPoints < Math.max(2, totalPoints - 1)) {
      tutorMood = 'soso';
      moodIcon = '💡';
      ratingText = 'Ausbaufähig';
      ratingClass = 'is-soso';
      tutorSpeech = `Gut geschrieben! Achte noch auf die Aufgabenpunkte (${matchedPoints} von ${totalPoints} erkannt) und meine Korrekturhinweise unten. Mit Anrede, Gruß und Nomen-Großschreibung holst du in der Prüfung maximale Punkte!`;
    } else if (!res.hasGreeting || !res.hasClosing) {
      tutorMood = 'soso';
      moodIcon = '📝';
      ratingText = 'Fast perfekt';
      ratingClass = 'is-soso';
      tutorSpeech = `Klasse Text! Der Inhalt und die Wortanzahl (${res.wordCount} Wörter) passen prima. Vergiss aber nicht die typische Anrede (z. B. „Liebe...“ oder „Sehr geehrte/r...“) oder den Gruß am Ende (z. B. „Viele Grüße“ oder „Mit freundlichen Grüßen“) – dafür gibt es leichte Zusatzpunkte!`;
    } else {
      tutorMood = 'happy';
      moodIcon = '🎉';
      ratingText = 'Ausgezeichnet!';
      ratingClass = 'is-happy';
      tutorSpeech = `Fantastisch gemacht! Dein Text hat eine super Länge (${res.wordCount} Wörter), Anrede und Grußformel sitzen und die Aufgabenpunkte sind beantwortet. Mit so einem Text bestehst du das Schreiben mit Bravour!`;
    }

    return `
      <div class="write-analysis-card">
        <div class="wac-stempi-tutor">
          <div class="wac-stempi-avatar-wrap">
            <img src="assets/stempi-writer-${tutorMood}.svg" class="wac-stempi-avatar" alt="Stempi Tutor" width="64" height="76">
            <span class="wac-stempi-mood">${moodIcon}</span>
          </div>
          <div class="wac-stempi-speech">
            <div class="wac-stempi-header">
              <span class="wac-stempi-name">Stempi · Dein Schreib-Tutor</span>
              <span class="wac-stempi-rating ${ratingClass}">${ratingText}</span>
            </div>
            <div class="wac-stempi-msg">„${esc(tutorSpeech)}“</div>
          </div>
        </div>

        <div class="wac-head">
          <div class="wac-title">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
            <span>Automatische Text-Analyse</span>
          </div>
          <div class="wac-badges">
            <span class="wac-chip ${res.wordCount >= targetMin && res.wordCount <= targetMax ? 'wac-chip--good' : 'wac-chip--warn'}">${res.wordCount} Wörter</span>
            <span class="wac-chip ${res.errors.length === 0 ? 'wac-chip--good' : 'wac-chip--warn'}">${res.errors.length === 0 ? '✓ Keine typischen Fehler' : `${res.errors.length} Hinweis${res.errors.length === 1 ? '' : 'e'}`}</span>
          </div>
        </div>

        <div class="wac-user-text-wrap">
          <div class="wac-user-label">Ihr geschriebener Text (mit Markierungen):</div>
          <div class="wac-user-text">${res.annotatedText}</div>
        </div>

        <div class="wac-sections">
          ${res.praise.length > 0 ? `
            <div class="wac-section-block">
              <div class="wac-section-title is-ok">✓ Das ist schon sehr gut:</div>
              <ul class="wac-items-list">
                ${res.praise.map(p => `<li>${esc(p)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          ${res.errors.length > 0 ? `
            <div class="wac-section-block">
              <div class="wac-section-title is-notice">⚠️ Gefundene Fehler & Tipps:</div>
              <ul class="wac-items-list">
                ${res.errors.map(e => `<li>${esc(e)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          <div class="wac-section-block">
            <div class="wac-section-title">🎯 Leitpunkte-Check:</div>
            <div class="wac-points-grid">
              ${res.pointsReport.map(pr => `
                <div class="wac-point-row ${pr.matched ? 'is-matched' : ''}">
                  <span class="wac-point-icon">${pr.matched ? '✓' : '○'}</span>
                  <div>
                    <strong>${esc(pr.point)}</strong>
                    ${pr.matched && pr.snippet ? `<span class="wac-point-quote">Erkannt in: „${esc(pr.snippet)}“</span>` : `<span class="wac-point-quote" style="color:#b45309;">Prüfen Sie, ob Sie diesen Punkt im Text erwähnt haben.</span>`}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTeil2(mountEl, ex) {
    const total = ex.points.length;
    const timerSec = getSchreibenTimerSec(ex);

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Schreiben · <b>${esc(ex.group || 'Teil 2 · E-Mail schreiben')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="oif-scenario-card">
            <span class="oif-scenario-badge">🎯 Situation</span>
            <div class="oif-scenario-text">${esc(ex.situation)}</div>
          </div>
          ${imageBlockHtml(ex)}
          ${ex.contextText ? `<article class="ltext ltext--note"><div class="ltext-body">${nl(ex.contextText)}</div></article>` : ''}
          ${ex.bogen ? bogenHtml(ex.bogen) : ''}
          ${ex.bio ? bioHtml(ex.bio) : ''}

          <div class="schreiben-points-card">
            <div class="schreiben-points-head">✍️ ${I18n.t('eng.puntosincluir')}</div>
            <div class="schreiben-points-list">
              ${ex.points.map((p, i) => `
                <div class="schreiben-point-item">
                  <span class="schreiben-point-num">${i + 1}</span>
                  <span class="schreiben-point-text">${esc(p)}</span>
                </div>`).join('')}
            </div>
          </div>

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
          </div>
          <textarea class="write-area" id="writeArea" rows="${ex.replyStart ? 10 : 7}" placeholder="Schreiben Sie hier Ihren Text …">${esc(ex.replyStart || '')}</textarea>

          <div class="write-counter-bar" id="wordCounterBar">
            <div class="write-counter-left">
              <span class="write-count-badge" id="wordCountBadge">0 Wörter</span>
              <span class="write-count-target" id="wordCountTarget">${ex.wordRange ? `${ex.wordRange[0]}–${ex.wordRange[1]} Wörter` : ex.minWords ? `mind. ${ex.minWords} Wörter` : ex.targetWords ? `ca. ${ex.targetWords} Wörter` : (ex.level === 'A1' ? 'ca. 30 Wörter' : 'Textlänge')}</span>
            </div>
            <span class="write-count-note" id="wordCountNote">Tippen Sie Ihren Text ...</span>
          </div>

          <div class="actions">
            ${ex.facts ? `<button class="btn-check" id="factBtn">Stichwort-Check</button>` : ''}
            <button class="btn-check btn-check--primary" id="solutionBtn">${I18n.t('engine.analyzetext') || 'Text analysieren & Musterlösung'}</button>
            <span class="progress-note" id="progressNote">${I18n.t('eng.escribiintento')}</span>
          </div>

          ${ex.facts ? `<div class="fact-box" id="factResult" hidden></div>` : ''}

          <div class="results" id="results" aria-live="polite">
            <div id="textAnalysisContainer"></div>
            <div class="tips-title" style="margin-top:16px;">${I18n.t('engine.solucionmodelo') || 'Musterlösung'}</div>
            <article class="ltext ltext--note"><div class="ltext-body">${nl(ex.sampleSolution)}</div></article>
            <div class="tips-title">${I18n.t('eng.explprofesor')}</div>
            <div class="tip"><span class="es">${esc(localizedText(ex.explanationEs, ex.explanationI18n))}</span></div>

            <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
            <div class="checklist">
              ${ex.points.map((p, i) => `
                <label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(p)}</label>`).join('')}
            </div>
            <div class="actions">
              <button class="btn-check btn-check--primary" id="gradeBtn" style="font-size:15px;padding:12px 24px;">✨ Als geübt markieren & Stempi-Stempel abholen</button>
            </div>
            <div class="stamp-row" id="stampRow" hidden>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    const ta = $('#writeArea');
    const wcBadge = $('#wordCountBadge');
    const wcNote = $('#wordCountNote');

    const targetMin = ex.wordRange ? ex.wordRange[0] : (ex.minWords || (ex.level === 'A1' ? 20 : 25));
    const targetMax = ex.wordRange ? ex.wordRange[1] : (ex.targetWords ? ex.targetWords + 15 : (ex.level === 'A1' ? 45 : 60));
    const targetDisplay = ex.wordRange ? `${ex.wordRange[0]}–${ex.wordRange[1]}` : (ex.minWords ? `mindestens ${ex.minWords}` : (ex.targetWords ? `ca. ${ex.targetWords}` : 'ca. 30'));

    function updateWordCounter() {
      if (!ta || !wcBadge || !wcNote) return;
      const val = ta.value.trim();
      const n = val ? val.split(/\s+/).filter(Boolean).length : 0;
      wcBadge.textContent = `${n} ${n === 1 ? 'Wort' : 'Wörter'}`;

      wcBadge.classList.remove('is-good', 'is-short', 'is-long');
      if (n === 0) {
        wcNote.textContent = 'Tippen Sie Ihren Text ...';
      } else if (n < targetMin) {
        wcBadge.classList.add('is-short');
        wcNote.textContent = `noch etwas kurz (Ziel: ${targetDisplay} Wörter)`;
      } else if (n <= targetMax) {
        wcBadge.classList.add('is-good');
        wcNote.textContent = `✓ Optimale Länge für ${ex.level || 'A1'}`;
      } else {
        wcBadge.classList.add('is-long');
        wcNote.textContent = `ausführlich (${targetDisplay} Wörter genügen)`;
      }
    }
    ta.addEventListener('input', updateWordCounter);
    updateWordCounter();

    function renderAnalysis(userText) {
      const container = $('#textAnalysisContainer');
      if (!container) return;

      const res = analyzeWritingText(userText, ex);
      if (!res.isEmpty && res.pointsReport) {
        res.pointsReport.forEach((pr, i) => {
          const cb = mountEl.querySelector(`.pt-check[data-i="${i}"]`);
          if (cb && pr.matched) cb.checked = true;
        });
      }
      container.innerHTML = renderAnalysisHtml(res, ex, targetMin, targetMax, targetDisplay);
    }

    let left = timerSec, iv = null, timerStarted = false;
    const clock = $('#timerClock'), btn = $('#timerBtn'), note = $('#timerNote'), bar = $('#timerBar');
    const stopTimer = function () {
      if (iv) { clearInterval(iv); iv = null; }
      if (bar) bar.classList.remove('is-running');
    };
    function startTimer() {
      if (iv || graded) return;
      timerStarted = true;
      if (btn) { btn.disabled = true; btn.textContent = '⏱️ Läuft ...'; }
      if (bar) bar.classList.add('is-running');
      iv = setInterval(() => {
        left--;
        if (clock) clock.textContent = fmtTime(left);
        if (left <= 120 && bar) bar.classList.add('is-warning');
        if (left <= 0) {
          stopTimer();
          if (ta) ta.readOnly = true;
          if (note) note.textContent = tt('end');
          renderAnalysis(ta.value);
          $('#results').classList.add('show');
        }
      }, 1000);
    }
    if (btn) btn.addEventListener('click', startTimer);
    if (ta) ta.addEventListener('keydown', () => {
      if (!timerStarted && !graded) startTimer();
    }, { once: true });

    if (ex.facts) $('#factBtn').addEventListener('click', () => {
      const box = $('#factResult'); const txt = $('#writeArea').value;
      box.hidden = false;
      if (!txt.trim()) { box.innerHTML = '<div class="fact-title">Stichwort-Check</div><p class="fact-note">Schreiben Sie zuerst Ihren Text; danach prüft der Stichwort-Check, ob alle Angaben des Bogens vorkommen.</p>'; return; }
      const res = runFacts(ex.facts, txt), found = res.filter(Boolean).length, miss = res.length - found;
      const pts = miss > res.length / 2 ? 0 : miss === 0 ? 5 : miss === 1 ? 4 : miss <= 3 ? 3 : miss <= 5 ? 2 : 1;
      box.innerHTML = `<div class="fact-title">Stichwort-Check</div>
        <ul class="fact-list">${ex.facts.map((f, k) => res[k] ? `<li class="fact-ok">✓ ${esc(f.label)}</li>` : `<li class="fact-miss">✗ ${esc(f.label)} <span class="fact-hint">— ${esc(f.hint)}</span></li>`).join('')}</ul>
        <p class="fact-sum"><b>${found} von ${res.length} Angaben gefunden</b> · Aufgabenbewältigung (Orientierung, Kriterium I): <b>${pts} von 5 Punkten</b></p>
        <p class="fact-note">Der Check sucht nur Schlüsselwörter im Satz. Er erkennt keine Fehler in Grammatik, Wortschatz oder Stil und ersetzt keine Bewertung; Umschreibungen mit anderen Wörtern kann er verpassen. Vergleichen Sie Ihren Text mit der Musterlösung.</p>`;
    });

    $('#solutionBtn').addEventListener('click', () => {
      stopTimer();
      renderAnalysis(ta.value);
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      $('#gradeBtn').disabled = true;
      const correct = $$('.pt-check').filter(c => c.checked).length;
      const pct = Math.round((correct / total) * 100);
      $('#stampRow').hidden = false;
      if ($('#scoreText')) $('#scoreText').textContent = `${correct}/${total}`;
      if ($('#levelText')) $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      if ($('#resultSummary')) $('#resultSummary').innerHTML = I18n.tf('eng.marcaste', { c: correct, t: total });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    });

    return { finish() { stopTimer(); $('#writeArea').readOnly = true; $('#results').classList.add('show'); }, getText() { return $('#writeArea').value; },
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- Teil 3: Formular (eigene Angaben) — Autoevaluación ----------------
  // A diferencia de Teil 1, acá NO hay "respuesta correcta" (son datos propios del
  // candidato: nombre, dirección, teléfono...). Se revela un EJEMPLO de respuesta
  // por campo (no correcto/incorrecto) y se autoevalúa al final, como en Sprechen
  // Teil 1. `remarkPoints` (opcional) son renglones de texto libre con viñetas
  // (ej. fide Aufgabe 4: "Fragen und Bemerkungen").
  function renderTeil3(mountEl, ex) {
    const total = ex.fields.length + (ex.remarkPoints ? ex.remarkPoints.length : 0);

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Schreiben · <b>${esc(ex.group || 'Formular')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          ${imageBlockHtml(ex)}
          ${ex.contextText ? `<article class="ltext ltext--note"><div class="ltext-body">${nl(ex.contextText)}</div></article>` : ''}

          <div class="kv-form">
            <div class="kv-form-title">${esc(ex.formTitle)}</div>
            ${ex.fields.map((f, i) => `
              <div class="qa-item" data-i="${i}">
                <div class="qa-q"><b>${f.number}.</b> ${esc(f.label)}</div>
                <input class="kv-input" type="text" autocomplete="off" placeholder="${esc(f.placeholder || 'Ihre Antwort …')}">
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${esc(f.sampleAnswer)}<div class="qa-tip">${esc(localizedText(f.explanationEs, f.explanationI18n))}</div></div>
              </div>`).join('')}
          </div>

          ${ex.remarkPoints ? `
          <div class="kv-form-title" style="margin-top:18px;">Fragen und Bemerkungen</div>
          <div class="qa-list">
            ${ex.remarkPoints.map((r, i) => `
              <div class="qa-item" data-i="r${i}">
                <div class="qa-q"><b>${r.number}.</b> ${esc(r.instruction)}</div>
                <textarea class="write-area" rows="2" placeholder="Schreiben Sie hier …"></textarea>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
                <div class="qa-a" hidden>${esc(r.sampleAnswer)}<div class="qa-tip">${esc(localizedText(r.explanationEs, r.explanationI18n))}</div></div>
              </div>`).join('')}
          </div>` : ''}

          <div class="actions">
            <button class="btn-check btn-check--primary" id="gradeBtn" style="font-size:15px;padding:12px 24px;">✨ Als geübt markieren & Stempi-Stempel abholen</button>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="result-text">${I18n.t('eng.datospropios')}</div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    $$('.qa-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
      const item = btn.closest('.qa-item');
      item.querySelector('.qa-a').hidden = false;
      btn.hidden = true;
    }));

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: total, total } }));
    });

    return { onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- DTZ Schreiben: Aufgabe A oder B wählen ----------------
  // Formato DTZ: DOS situaciones completas e independientes (Aufgabe A /
  // Aufgabe B), cada una con su propia situación + 4 puntos. El candidato
  // elige UNA entera (no mezcla puntos de ambas) y escribe solo esa.
  // Reutiliza el mismo patrón de reveal+checklist de renderTeil2, pero
  // duplicado para dos opciones paralelas con selector.
  // ex.instructions, ex.optionA{situation,points[4],sampleSolution,explanationEs},
  // ex.optionB{...mismo shape...}
  // Optional (additiv, ÖSD B2 Schreiben Aufgabe 2 «Meinungstext»): opt.contextText (Äußerungen/Schlagzeilen,
  // als Notiz-Artikel), opt.task (Auftrag nach dem Kontext), ex.targetWords (Wortzähler «circa N Wörter»,
  // nur wenn kein minWords), ex.optionNames {A:'Variante A',B:'Variante B'} (gab es schon).
  function renderTeilAB(mountEl, ex) {
    const NAME = l => (ex.optionNames && ex.optionNames[l]) || ('Aufgabe ' + l);
    const timerSec = getSchreibenTimerSec(ex);
    const defaultMin = ex.level === 'A1' ? 20 : (ex.level === 'B1' ? 45 : 25);
    const defaultMax = ex.level === 'A1' ? 45 : (ex.level === 'B1' ? 85 : 60);
    const defaultDisplay = ex.level === 'A1' ? 'ca. 30' : (ex.level === 'B1' ? 'ca. 60' : 'ca. 40');
    const targetMin = ex.wordRange ? ex.wordRange[0] : (ex.minWords || defaultMin);
    const targetMax = ex.wordRange ? ex.wordRange[1] : (ex.targetWords ? ex.targetWords + 15 : defaultMax);
    const targetDisplay = ex.wordRange ? `${ex.wordRange[0]}–${ex.wordRange[1]}` : (ex.minWords ? `mindestens ${ex.minWords}` : (ex.targetWords ? `ca. ${ex.targetWords}` : defaultDisplay));

    let choice = null;
    function optionBlockHtml(letter, opt) {
      return `
        <div class="schreiben-opt-block" data-opt-block="${letter}" style="transition:opacity .2s,filter .2s;">
          <div class="kv-form-title" style="margin-top:18px;">${esc(NAME(letter))}</div>
          <div class="instructions">${esc(opt.situation)}</div>
          ${opt.contextText ? `<article class="ltext ltext--note"><div class="ltext-body">${nl(opt.contextText)}</div></article>` : ''}
          ${opt.task ? `<div class="instructions">${esc(opt.task)}</div>` : ''}
          <ul class="points-list">${opt.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
        </div>`;
    }
    function optionResultHtml(letter, opt) {
      return `
        <div class="schreiben-opt-res" data-opt-res="${letter}" style="transition:opacity .2s,filter .2s;">
          <div class="kv-form-title" style="margin-top:18px;">Musterlösung ${esc(NAME(letter))}</div>
          <article class="ltext ltext--note"><div class="ltext-body">${nl(opt.sampleSolution)}</div></article>
          <div class="tip"><span class="es">${esc(localizedText(opt.explanationEs, opt.explanationI18n))}</span></div>
          <div class="checklist" style="margin-top:10px;">
            ${opt.points.map((p, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-opt="${letter}" data-i="${i}"> ${esc(p)}</label>`).join('')}
          </div>
        </div>`;
    }

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Schreiben · <b>${esc(ex.group || 'Aufgabe A oder B')}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>

          <div class="hoeren-options" role="radiogroup" style="margin:10px 0;">
            <label class="hoeren-option" data-choice="A" tabindex="0" role="radio" aria-checked="false"><span class="hoeren-radio"></span><span class="hoeren-option-text"><b>${esc(NAME('A'))}</b> wählen</span></label>
            <label class="hoeren-option" data-choice="B" tabindex="0" role="radio" aria-checked="false"><span class="hoeren-radio"></span><span class="hoeren-option-text"><b>${esc(NAME('B'))}</b> wählen</span></label>
            ${ex.optionC ? `<label class="hoeren-option" data-choice="C" tabindex="0" role="radio" aria-checked="false"><span class="hoeren-radio"></span><span class="hoeren-option-text"><b>${esc(NAME('C'))}</b> wählen</span></label>` : ''}
          </div>

          ${optionBlockHtml('A', ex.optionA)}
          ${optionBlockHtml('B', ex.optionB)}
          ${ex.optionC ? optionBlockHtml('C', ex.optionC) : ''}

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
          </div>

          <textarea class="write-area" id="writeArea" rows="8" placeholder="${esc(ex.placeholder || 'Schreiben Sie hier Ihren Text (Aufgabe A oder B) …')}"></textarea>

          <div class="write-counter-bar" id="wordCounterBar">
            <div class="write-counter-left">
              <span class="write-count-badge" id="wordCountBadge">0 Wörter</span>
              <span class="write-count-target" id="wordCountTarget">${targetDisplay} Wörter</span>
            </div>
            <span class="write-count-note" id="wordCountNote">Tippen Sie Ihren Text ...</span>
          </div>

          <div class="actions">
            <button class="btn-check btn-check--primary" id="solutionBtn">${I18n.t('engine.analyzetext') || 'Text analysieren & Musterlösung'}</button>
            <span class="progress-note" id="progressNote">${I18n.t('eng.escribiintento')}</span>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div id="textAnalysisContainer"></div>
            ${optionResultHtml('A', ex.optionA)}
            ${optionResultHtml('B', ex.optionB)}
            ${ex.optionC ? optionResultHtml('C', ex.optionC) : ''}
            <div class="actions" style="margin-top:18px;">
              <button class="btn-check btn-check--primary" id="gradeBtn" style="font-size:15px;padding:12px 24px;">✨ Als geübt markieren & Stempi-Stempel abholen</button>
            </div>
            <div class="stamp-row" id="stampRow" hidden>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    const ta = $('#writeArea');
    const wcBadge = $('#wordCountBadge');
    const wcNote = $('#wordCountNote');

    $$('.hoeren-option[data-choice]').forEach(opt => {
      opt.addEventListener('click', () => {
        choice = opt.dataset.choice;
        $$('.hoeren-option[data-choice]').forEach(o => {
          const isSel = o === opt;
          o.classList.toggle('is-selected', isSel);
          o.setAttribute('aria-checked', String(isSel));
        });
        $$('[data-opt-block]').forEach(b => {
          const dim = b.dataset.optBlock !== choice;
          b.style.opacity = dim ? '0.38' : '1';
          b.style.filter = dim ? 'grayscale(0.85)' : 'none';
        });
        $$('[data-opt-res]').forEach(r => {
          const dim = r.dataset.optRes !== choice;
          r.style.opacity = dim ? '0.38' : '1';
          r.style.filter = dim ? 'grayscale(0.85)' : 'none';
        });
        if (ta) ta.placeholder = `Schreiben Sie hier Ihren Text (${NAME(choice)}) …`;
      });
      opt.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opt.click(); }
      });
    });

    function updateWordCounter() {
      if (!ta || !wcBadge || !wcNote) return;
      const val = ta.value.trim();
      const n = val ? val.split(/\s+/).filter(Boolean).length : 0;
      wcBadge.textContent = `${n} ${n === 1 ? 'Wort' : 'Wörter'}`;
      wcBadge.classList.remove('is-good', 'is-short', 'is-long');
      if (n === 0) {
        wcNote.textContent = 'Tippen Sie Ihren Text ...';
      } else if (n < targetMin) {
        wcBadge.classList.add('is-short');
        wcNote.textContent = `noch etwas kurz (Ziel: ${targetDisplay} Wörter)`;
      } else if (n <= targetMax) {
        wcBadge.classList.add('is-good');
        wcNote.textContent = `✓ Optimale Länge für ${ex.level || 'B1'}`;
      } else {
        wcBadge.classList.add('is-long');
        wcNote.textContent = `ausführlich (${targetDisplay} Wörter genügen)`;
      }
    }
    ta.addEventListener('input', updateWordCounter);
    updateWordCounter();

    function detectChosenOption(userText) {
      if (choice) return choice;
      const resA = analyzeWritingText(userText, { ...ex, points: ex.optionA.points });
      const resB = analyzeWritingText(userText, { ...ex, points: ex.optionB.points });
      const mA = resA.pointsReport ? resA.pointsReport.filter(p => p.matched).length : 0;
      const mB = resB.pointsReport ? resB.pointsReport.filter(p => p.matched).length : 0;
      return mB > mA ? 'B' : 'A';
    }

    function renderAnalysis(userText) {
      const container = $('#textAnalysisContainer');
      if (!container) return;
      const activeChoice = detectChosenOption(userText);
      const chosenOpt = activeChoice === 'B' ? ex.optionB : ex.optionA;
      const exForAnalysis = { ...ex, points: chosenOpt.points };
      const res = analyzeWritingText(userText, exForAnalysis);
      if (!res.isEmpty && res.pointsReport) {
        res.pointsReport.forEach((pr, i) => {
          const cb = mountEl.querySelector(`.pt-check[data-opt="${activeChoice}"][data-i="${i}"]`);
          if (cb && pr.matched) cb.checked = true;
        });
      }
      container.innerHTML = renderAnalysisHtml(res, exForAnalysis, targetMin, targetMax, targetDisplay);
    }

    let left = timerSec, iv = null, timerStarted = false;
    const clock = $('#timerClock'), btn = $('#timerBtn'), note = $('#timerNote'), bar = $('#timerBar');
    function stopTimer() {
      if (iv) { clearInterval(iv); iv = null; }
      if (bar) bar.classList.remove('is-running');
    }
    function startTimer() {
      if (iv || graded) return;
      timerStarted = true;
      if (btn) { btn.disabled = true; btn.textContent = '⏱️ Läuft ...'; }
      if (bar) bar.classList.add('is-running');
      iv = setInterval(() => {
        left--;
        if (clock) clock.textContent = fmtTime(left);
        if (left <= 120 && bar) bar.classList.add('is-warning');
        if (left <= 0) {
          stopTimer();
          if (ta) ta.readOnly = true;
          if (note) note.textContent = tt('end');
          renderAnalysis(ta.value);
          $('#results').classList.add('show');
        }
      }, 1000);
    }
    if (btn) btn.addEventListener('click', startTimer);
    if (ta) ta.addEventListener('keydown', () => {
      if (!timerStarted && !graded) startTimer();
    }, { once: true });

    $('#solutionBtn').addEventListener('click', () => {
      stopTimer();
      renderAnalysis(ta.value);
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      stopTimer();
      $('#gradeBtn').disabled = true;
      const checks = $$('.pt-check');
      // gezählt wird nur das gewählte Thema/die gewählte Aufgabe (ohne Wahl: die Option mit mehr Haken)
      const nA = checks.filter(c => c.dataset.opt === 'A' && c.checked).length, nB = checks.filter(c => c.dataset.opt === 'B' && c.checked).length;
      const chosen = choice || (nB > nA ? 'B' : 'A');
      const own = checks.filter(c => c.dataset.opt === chosen);
      const checked = own.filter(c => c.checked).length;
      $('#stampRow').hidden = false;
      if ($('#scoreText')) $('#scoreText').textContent = `${checked}/${own.length}`;
      if ($('#levelText')) $('#levelText').textContent = I18n.t('eng.practicado');
      if ($('#resultSummary')) $('#resultSummary').innerHTML = I18n.tf('eng.marcaste', { c: checked, t: own.length });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
    });

    return { finish() { stopTimer(); if (ta) ta.readOnly = true; $('#results').classList.add('show'); }, getText() { return ta ? ta.value : ''; },
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  function render(mountEl, ex) {
    if (ex.optionA && ex.optionB) return renderTeilAB(mountEl, ex);   // DTZ (Aufgabe A/B) und ÖIF A2 (Thema 1/2)
    if (ex.teil === 4) return renderTeilAB(mountEl, ex);
    if (ex.teil === 3) return renderTeil3(mountEl, ex);
    return ex.teil === 1 ? renderTeil1(mountEl, ex) : renderTeil2(mountEl, ex);
  }

  return { render };
})();
