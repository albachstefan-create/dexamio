/* ============================================================
   HÖREN ENGINE — Goethe A1 Hören Teil 1 (Gespräche, a/b/c) + A2 Teil 2
   (Richtig/Falsch, mismo reproductor, audio reutilizado de Teil 1)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }
   Layout de dos columnas (reproductor propio + pregunta), inspirado en la
   barra superior fija "Erledigt/Prüfen" de la plataforma de referencia.
   Si ex.statement existe -> Richtig/Falsch (2 botones). Si no, ex.options
   (a/b/c) -> opción múltiple clásica. Resto del reproductor es idéntico.
   Si ex.questions existe (Goethe B1 Teil 1: 2 preguntas por audio; Teil 2: 5) -> una
   tarjeta por pregunta, en este orden: { statement, correct:'richtig'|'falsch' }
   (Richtig/Falsch) o { question, options:[{label,text}], correctLabel } (a/b/c).
   Se corrige todo junto (n/N); con una sola pregunta el HTML y los textos son
   los de siempre (A1/A2 no cambian).
   Opciones con imagen (fide A1 Hören): si una opción trae `image` (ruta), se muestra la imagen con su letra; `text` queda como texto
   para lectores de pantalla (clase hoeren-sr-only). Todo lo demás (una pregunta, corrección 1/1) es igual que con texto.
   Preguntas orales (fide B1 Hören Teil 3): { question, model, nopoints:[…], audio } → pregunta del examinador (opcional con audio, mismo límite que el
   diálogo), el alumno responde en voz alta; «Musterlösung anzeigen» muestra la solución modelo y habilita la autoevaluación (richtig / falsch), que cuenta 1/0 al corregir.
   Texto↔foto (ÖSD A1 Hören Aufgabe 1): ex.photos = [{label:'A', image, alt}…] (tablero de fotos a la izquierda, sin reproductor principal) y
   ex.questions = [{ question:'Text 1 …', audio, letter:'C' }…]: cada texto tiene su propio audio (límite ex.maxPlays, normalmente 1) y se elige la letra de la foto.
   Límite de reproducciones: si la consigna (ex.instructions o la por defecto) dice «zweimal», el audio
   solo se puede reproducir 2 veces (un inicio desde cero = 1; pausar/seguir no cuenta; sin adelantar ni
   rebobinar); ex.maxPlays lo sobrescribe (número o null = ilimitado); ex.playNote ('once' | 'twice' | 'twiceInFile') muestra una nota bajo el reproductor (claves hoeren.note.*). Sin «zweimal» el reproductor no cambia.
   ============================================================ */
window.HoerenEngine = (function () {

  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }


  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fmtTime(sec) {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  const ORAL_OPTS = [
    { label: 'richtig', text: 'Meine Antwort enthielt die richtige Information.' },
    { label: 'falsch', text: 'Meine Antwort war falsch oder unvollständig.' }
  ];
  // Lista normalizada de preguntas: A1/A2 -> 1 pregunta; B1 Teil 1 -> ex.questions
  function questionList(ex) {
    if (ex.questions) {
      return ex.questions.map(q => q.statement !== undefined
        ? { kind: 'rf', text: q.statement, correct: q.correct }
        : q.letter !== undefined
        ? { kind: 'foto', text: q.question, audio: q.audio, options: (ex.photos || []).map(p => ({ label: p.label, text: p.label })), correct: q.letter }
        : q.model !== undefined
        ? { kind: 'oral', text: q.question, model: q.model, nopoints: q.nopoints || [], audio: q.audio, options: ORAL_OPTS, correct: 'richtig' }
        : { kind: 'mc', text: q.question, options: q.options, correct: q.correctLabel });
    }
    if (ex.statement) return [{ kind: 'rf', text: ex.statement, correct: ex.correctAnswer }];
    return [{ kind: 'mc', text: ex.question, options: ex.options, correct: ex.correctLabel }];
  }

  // Audio-Knopf einer einzelnen Frage/eines einzelnen Textes (Limit = ex.maxPlays; Zählregel wie beim Haupt-Player)
  function qAudioHtml(q, label) {
    return q.audio ? `<div class="hoeren-qaudio" data-src="${esc(q.audio)}"><button type="button" class="hoeren-qaudio-btn">${label}</button><span class="hoeren-qaudio-count"></span></div>` : '';
  }
  function photoBoardHtml(photos) {
    return `<div class="hoeren-photo-board">${photos.map(p => `<figure class="hoeren-photo"><img src="${esc(p.image)}" alt="${esc(p.alt || '')}" loading="lazy"><figcaption class="hoeren-photo-letter">${esc(p.label)}</figcaption></figure>`).join('')}</div>`;
  }
  function oralExtraHtml(q) {
    return `
        ${qAudioHtml(q, '▶ Frage anhören')}
        <p class="hoeren-oral-hint">Antworten Sie laut, mit eigenen Worten. Es zählt die richtige Information, nicht ein perfekter Satz.</p>
        <button type="button" class="hoeren-reveal-btn">Musterlösung anzeigen</button>
        <div class="hoeren-model is-hidden">
          <div><b>Musterlösung:</b> ${esc(q.model)}</div>
          ${q.nopoints.length ? `<div class="hoeren-nopoints">Keine Punkte: ${q.nopoints.map(n => '«' + esc(n) + '»').join(' · ')}</div>` : ''}
          <div class="hoeren-rate-title">Wie war Ihre Antwort?</div>
        </div>`;
  }

  function questionCardHtml(q, idx, multi) {
    const opts = q.kind === 'rf'
      ? [{ label: 'richtig', text: 'Richtig' }, { label: 'falsch', text: 'Falsch' }]
      : q.options;
    return `
      <div class="hoeren-question-card" data-q="${idx}">
        <div class="hoeren-q-title"><span class="hoeren-q-num">${idx + 1}</span>${esc(q.text)}</div>
        ${q.kind === 'oral' ? oralExtraHtml(q) : q.kind === 'foto' ? qAudioHtml(q, '▶ Text anhören') : ''}
        <div class="hoeren-options${q.kind === 'oral' ? ' hoeren-options--rating is-hidden' : q.kind === 'foto' ? ' hoeren-options--letters' : ''}" role="radiogroup"${multi ? '' : ' id="mcOptions"'}>
          ${opts.map(o => o.image ? `
            <label class="hoeren-option hoeren-option--img" data-label="${esc(o.label)}" tabindex="0" role="radio" aria-checked="false">
              <span class="hoeren-radio"></span>
              <span class="hoeren-option-letter">${esc(o.label)}</span>
              <img class="hoeren-option-img" src="${esc(o.image)}" alt="" loading="lazy">
              <span class="hoeren-option-text hoeren-sr-only">${esc(o.text || '')}</span>
            </label>` : `
            <label class="hoeren-option" data-label="${esc(o.label)}" tabindex="0" role="radio" aria-checked="false">
              <span class="hoeren-radio"></span>
              <span class="hoeren-option-text">${esc(o.text)}</span>
            </label>`).join('')}
        </div>
      </div>`;
  }

  function notizHtml(n) {
    return `
      <div class="oesd-notiz-card">
        <div class="oesd-notiz-rings" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="oesd-notiz-body">
          <div class="oesd-notiz-title">✏️ Notizen ✏️</div>
          <div class="oesd-notiz-row">
            <span class="oesd-notiz-lbl">Was:</span>
            <span class="oesd-notiz-prefill">${esc(n.was)}</span>
          </div>
          <div class="oesd-notiz-row">
            <span class="oesd-notiz-lbl">Wann:</span>
            <span>am</span>
            <input type="text" class="oesd-notiz-inp" data-field="day" placeholder="Tag" autocomplete="off" />
            <span>,</span>
          </div>
          <div class="oesd-notiz-row">
            <span>den</span>
            <input type="text" class="oesd-notiz-inp oesd-notiz-inp--sm" data-field="date" placeholder="Datum" autocomplete="off" />
            <span>${esc(n.month)}, um</span>
            <input type="text" class="oesd-notiz-inp oesd-notiz-inp--sm" data-field="time" placeholder="Uhrzeit" autocomplete="off" />
            <span>Uhr</span>
          </div>
          <div class="oesd-notiz-row">
            <span class="oesd-notiz-lbl">Wo:</span>
            <input type="text" class="oesd-notiz-inp" data-field="street" placeholder="Straße" autocomplete="off" />
            <span>${esc(n.streetSuffix)} ${esc(n.houseNr)}</span>
          </div>
          <div class="oesd-notiz-row">
            <span class="oesd-notiz-lbl">Telefonnummer:</span>
            <span>0650 /</span>
            <input type="text" class="oesd-notiz-inp" data-field="phone" placeholder="Nummer" autocomplete="off" />
          </div>
          <div class="oesd-notiz-solutions is-hidden" id="notizSolutions"></div>
        </div>
      </div>`;
  }

  function matrixHtml(m) {
    const ths = m.columns.map(c => `<th><span class="oesd-mx-key">${esc(c.key)}</span>${esc(c.label)}</th>`).join('');
    const trs = m.rows.map((r, ri) => {
      const tds = m.columns.map(c => `
        <td>
          <button type="button" class="oesd-mx-box" data-row="${ri}" data-key="${esc(c.key)}" aria-label="${esc(r.question)} — ${esc(c.label)}"></button>
        </td>`).join('');
      const lblHtml = r.audio
        ? `<div class="oesd-mx-lbl">${esc(r.question)}</div><div class="hoeren-qaudio" data-src="${esc(r.audio)}"><button type="button" class="hoeren-qaudio-btn">▶ Anhören</button><span class="hoeren-qaudio-count"></span></div>`
        : `<div class="oesd-mx-lbl oesd-mx-lbl--num"><span class="hoeren-q-num">${ri + 1}</span><span>${esc(r.question)}</span></div>`;
      return `
        <tr data-mx-row="${ri}">
          <td class="oesd-mx-person">${lblHtml}</td>
          ${tds}
        </tr>`;
    }).join('');
    return `
      <div class="oesd-mx-wrap">
        ${m.situation ? `<div class="hoeren-mx-sit">${esc(m.situation)}</div>` : ''}
        <div class="oesd-mx-question">${esc(m.question)}</div>
        <div class="oesd-mx-scroll">
          <table class="oesd-mx-table">
            <thead><tr><th></th>${ths}</tr></thead>
            <tbody>${trs}</tbody>
          </table>
        </div>
      </div>`;
  }

  function render(mountEl, ex) {
    const isNotiz = !!ex.notiz;
    const isMatrix = !!ex.matrix;
    const Q = isNotiz ? [] : isMatrix
      ? ex.matrix.rows.map(r => ({ kind: 'mx', text: r.question, correct: r.correct }))
      : questionList(ex);
    const N = isNotiz ? 5 : Q.length;
    const multi = !!ex.questions || isMatrix;
    const defaultInstructions = multi
      ? 'Sie hören einen kurzen Text. Wählen Sie bei jeder Aufgabe die richtige Lösung.'
      : ex.statement
      ? 'Hören Sie die Durchsage. Sie hören den Text einmal. Kreuzen Sie danach an: Richtig oder Falsch.'
      : 'Hören Sie den Dialog. Sie hören den Text zweimal. Kreuzen Sie danach die richtige Antwort an.';
    // Wiedergabe-Limit: Sagt die Anweisung «zweimal», darf der Text höchstens zweimal abgespielt werden
    // (1 Wiedergabe = 1 Start von vorn; Pause/Weiter zählt nicht; Vor-/Zurückspulen ist gesperrt).
    // ex.maxPlays überschreibt die Regel (Zahl = Limit, null = unbegrenzt). Sonst bleibt der Player unbegrenzt.
    const maxPlays = ex.maxPlays !== undefined ? ex.maxPlays : (/zweimal/i.test(ex.instructions || defaultInstructions) ? 2 : null);
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet sheet--wide">
          <div class="hoeren-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Hören · <b>${esc(ex.group || 'Teil 1 · Gespräche')}</b></div>
            <div class="hoeren-topbar-actions">
              <span class="hoeren-done" id="doneCount">Erledigt: <b>0</b>/${N}</span>
            </div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions || defaultInstructions)}</div>

          <div class="hoeren-grid${isMatrix && ex.audio ? ' hoeren-grid--split' : ''}">
            <div class="hoeren-player-card"${ex.audio ? '' : ' style="display:none"'}>
              <div class="hoeren-player-art">
                <div class="hoeren-stage-ambient"></div>
                <div class="hoeren-soundwave-ring ring--1"></div>
                <div class="hoeren-soundwave-ring ring--2"></div>
                <div class="hoeren-soundwave-ring ring--3"></div>

                <!-- Stempi als interaktiver Play-Button zentriert -->
                <button type="button" class="hoeren-stempi-btn" id="bigPlayBtn" aria-label="Audio abspielen / pausieren">
                  <div class="stempi-headphones-wrap">
                    <img src="assets/stempi-happy.svg" alt="Stempi" class="hoeren-stempi-dj" width="104" height="124">
                    <svg class="stempi-dj-headphones" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 54 C20 16, 80 16, 78 54" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>
                      <path d="M25 54 C23 20, 77 20, 75 54" stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
                      <rect x="14" y="44" width="14" height="26" rx="7" fill="#1e40af" stroke="#93c5fd" stroke-width="2"/>
                      <rect x="17" y="48" width="7" height="18" rx="3.5" fill="#3b82f6"/>
                      <rect x="72" y="44" width="14" height="26" rx="7" fill="#1e40af" stroke="#93c5fd" stroke-width="2"/>
                      <rect x="76" y="48" width="7" height="18" rx="3.5" fill="#3b82f6"/>
                    </svg>
                  </div>
                </button>

                <!-- Status-Chip unten zentriert -->
                <div class="hoeren-status-chip" id="hoerenStempiStatus">
                  <span class="status-pulse-dot"></span>
                  <span class="status-chip-text">🎧 Klicke auf Stempi oder unten auf Play</span>
                </div>
              </div>
              <div class="hoeren-controls">
                <button type="button" class="hoeren-ctrl-btn" id="smallPlayBtn" aria-label="Play/Pause">
                  <span id="smallPlayIcon">
                    <svg viewBox="0 0 24 24" width="16" height="16" style="display:block;margin:auto;">
                      <polygon points="8,5 19,12 8,19" fill="#1e293b"/>
                    </svg>
                  </span>
                </button>
                <span class="hoeren-time" id="timeLabel">0:00 / 0:00</span>
                <input type="range" class="hoeren-seek" id="seekBar" min="0" max="100" value="0" step="0.1">
                <button type="button" class="hoeren-ctrl-btn hoeren-speed-btn" id="speedBtn">1×</button>
              </div>
              <div class="hoeren-meta-row">
                <span id="playCount">${maxPlays ? `0/${maxPlays} gehört` : '0× gehört'}</span>
                <span class="hoeren-ai-note">Audio erstellt mit KI (ElevenLabs)</span>
              </div>
              <div class="hoeren-audio-status" id="hoerenAudioStatus" aria-live="polite">
                <span class="hoeren-audio-status-text">${ex.audio ? '⏳ Audio wird geladen…' : '⚠️ Keine Audiodatei hinterlegt'}</span>
                <button type="button" class="hoeren-audio-retry" id="audioRetryBtn" hidden>↺ Erneut laden</button>
              </div>
              ${ex.playNote ? `<div class="hoeren-play-note" data-i18n="hoeren.note.${esc(ex.playNote)}">${esc(I18n.t('hoeren.note.' + ex.playNote))}</div>` : ''}
              <audio preload="metadata" id="audioEl" src="${esc(ex.audio || '')}"></audio>
            </div>

            ${ex.photos ? photoBoardHtml(ex.photos) : ''}

            <!-- Rechte Spalte: Aufgabe + Check-Button direkt unter der Aufgabe -->
            <div class="hoeren-task-col">
              ${isNotiz
                ? notizHtml(ex.notiz)
                : isMatrix
                ? matrixHtml(ex.matrix)
                : multi
                ? `<div class="hoeren-questions" style="display:flex;flex-direction:column;gap:16px;min-width:0">${Q.map((q, i) => questionCardHtml(q, i, true)).join('')}</div>`
                : questionCardHtml(Q[0], 0, false)}

              <!-- Korrigieren-Button direkt unter der Aufgabe -->
              <div class="actions hoeren-actions-row">
                <button class="btn-check" id="checkBtn" disabled>${I18n.t('engine.corregir')}</button>
                <button class="btn-reset" id="resetBtn">${I18n.t('engine.reintentar')}</button>
                <span class="progress-note" id="progressNote">0 / ${N} ${isNotiz ? 'ausgefüllt' : 'beantwortet'}</span>
              </div>
            </div>
          </div>

          <div class="results hoeren-results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="kv-form-title">Transkript zur Kontrolle</div>
            <article class="ltext ltext--note"><div class="ltext-body">${ex.transcript.map(l => esc(l)).join('<br><br>')}</div></article>
            ${ex.explanationEs ? `<div class="kv-form-title">${I18n.t('eng.explicaciones')}</div>
            <div class="tip"><span class="es">${esc(localizedText(ex.explanationEs, ex.explanationI18n))}</span></div>` : ''}
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    const selected = new Array(N).fill(null);
    let graded = false;
    let plays = 0;
    const speeds = [1, 1.25, 1.5, 0.75];
    let speedIdx = 0;

    const audio = $('#audioEl');
    const seek = $('#seekBar');
    const timeLabel = $('#timeLabel');

    function setPlayIcons(playing) {
      const smallSvg = playing
        ? `<svg viewBox="0 0 24 24" width="16" height="16" style="display:block;margin:auto;">
             <rect x="6" y="5" width="4" height="14" rx="1.5" fill="#1e293b"/>
             <rect x="14" y="5" width="4" height="14" rx="1.5" fill="#1e293b"/>
           </svg>`
        : `<svg viewBox="0 0 24 24" width="16" height="16" style="display:block;margin:auto;">
             <polygon points="8,5 19,12 8,19" fill="#1e293b"/>
           </svg>`;
      $('#smallPlayIcon').innerHTML = smallSvg;
    }
    let inProgress = false;   // ein gezählter Durchgang läuft oder ist pausiert (nur bei Limit)
    let locked = false;       // Limit erreicht und letzter Durchgang beendet
    function playLabel() {
      return maxPlays ? `${plays}/${maxPlays} gehört${locked ? ' · keine weitere Wiedergabe' : ''}` : `${plays}× gehört`;
    }
    function setLocked(v) {
      locked = v;
      ['#bigPlayBtn', '#smallPlayBtn'].forEach(sel => { $(sel).disabled = v; $(sel).classList.toggle('is-locked', v); });
      $('#playCount').textContent = playLabel();
    }
    function togglePlay() { if (locked) return; audio.paused ? audio.play() : audio.pause(); }
    $('#bigPlayBtn').addEventListener('click', togglePlay);
    $('#smallPlayBtn').addEventListener('click', togglePlay);

    audio.addEventListener('play', () => {
      if (maxPlays && locked) { audio.pause(); return; }   // z. B. Medientaste: Limit erreicht → sofort wieder anhalten, nicht zählen
      if (!maxPlays) plays++;                              // ohne Limit: wie bisher jeder Start/Weiter-Klick
      else if (!inProgress) { inProgress = true; plays++; } // mit Limit: nur ein Start von vorn zählt
      $('#playCount').textContent = playLabel();
      setPlayIcons(true);
      const card = mountEl.querySelector('.hoeren-player-card');
      if (card) card.classList.add('is-playing');
      const st = mountEl.querySelector('#hoerenStempiStatus .status-chip-text');
      if (st) st.textContent = '▶ Audio läuft · Stempi hört mit dir zu! 🎧';
    });
    audio.addEventListener('pause', () => {
      setPlayIcons(false);
      const card = mountEl.querySelector('.hoeren-player-card');
      if (card) card.classList.remove('is-playing');
      const st = mountEl.querySelector('#hoerenStempiStatus .status-chip-text');
      if (st) st.textContent = '⏸ Pausiert · Klicke Play zum Weiterhören';
    });
    audio.addEventListener('ended', () => {
      setPlayIcons(false);
      const card = mountEl.querySelector('.hoeren-player-card');
      if (card) card.classList.remove('is-playing');
      const st = mountEl.querySelector('#hoerenStempiStatus .status-chip-text');
      if (st) st.textContent = '✓ Audio beendet · Kreuz deine Antwort an!';
      if (maxPlays) { inProgress = false; if (plays >= maxPlays) setLocked(true); }
    });
    const audioStatusEl = $('#hoerenAudioStatus');
    const audioStatusText = audioStatusEl ? audioStatusEl.querySelector('.hoeren-audio-status-text') : null;
    const audioRetryBtn = $('#audioRetryBtn');
    function setAudioStatus(state, msg) {
      if (!audioStatusEl || !audioStatusText) return;
      audioStatusEl.classList.toggle('is-ready', state === 'ready');
      audioStatusEl.classList.toggle('is-error', state === 'error');
      audioStatusText.textContent = msg;
      if (audioRetryBtn) audioRetryBtn.hidden = state !== 'error';
    }
    if (!ex.audio) setAudioStatus('error', '⚠️ Keine Audiodatei hinterlegt');
    else if (audio.readyState >= 1) setAudioStatus('ready', '✓ Audio bereit');

    audio.addEventListener('loadstart', () => { if (ex.audio) setAudioStatus('loading', '⏳ Audio wird geladen…'); });
    audio.addEventListener('waiting', () => setAudioStatus('loading', '⏳ Audio wird gepuffert…'));
    audio.addEventListener('canplay', () => setAudioStatus('ready', '✓ Audio bereit'));
    audio.addEventListener('error', () => setAudioStatus('error', '⚠️ Audio konnte nicht geladen werden'));
    audio.addEventListener('stalled', () => {
      if (audio.readyState < 2) setAudioStatus('error', '⚠️ Verbindung unterbrochen');
    });
    if (audioRetryBtn) {
      audioRetryBtn.addEventListener('click', () => {
        setAudioStatus('loading', '⏳ Audio wird neu geladen…');
        audio.load();
      });
    }

    audio.addEventListener('loadedmetadata', () => {
      seek.max = audio.duration;
      timeLabel.textContent = `${fmtTime(0)} / ${fmtTime(audio.duration)}`;
      setAudioStatus('ready', '✓ Audio bereit');
    });
    audio.addEventListener('timeupdate', () => {
      seek.value = audio.currentTime;
      timeLabel.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
    });
    if (maxPlays) seek.disabled = true;   // mit Limit kein Vor-/Zurückspulen (sonst ließe sich das Limit umgehen)
    seek.addEventListener('input', () => { audio.currentTime = Number(seek.value); });
    $('#speedBtn').addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % speeds.length;
      audio.playbackRate = speeds[speedIdx];
      $('#speedBtn').textContent = `${speeds[speedIdx]}×`;
    });

    // Mündliche Prüferfragen: Musterlösung aufdecken → Selbstbewertung freigeben
    $$('.hoeren-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
      const card = btn.closest('.hoeren-question-card');
      card.querySelector('.hoeren-model').classList.remove('is-hidden');
      card.querySelector('.hoeren-options').classList.remove('is-hidden');
      btn.hidden = true;
    }));
    // Audio der Prüferfrage: gleiche Zählregel wie beim Dialog (Limit = maxPlays; Start von vorn = 1 Wiedergabe)
    const qAudios = $$('.hoeren-qaudio').map(box => {
      const a = new Audio(box.dataset.src); a.preload = 'none';
      const btn = box.querySelector('.hoeren-qaudio-btn'), cnt = box.querySelector('.hoeren-qaudio-count');
      const lbl = btn.textContent;
      const st = { a, btn, lbl, n: 0, prog: false, locked: false };
      st.lab = () => { cnt.textContent = maxPlays ? `${st.n}/${maxPlays} gehört` : `${st.n}× gehört`; };
      st.lab();
      btn.addEventListener('click', () => { if (st.locked) return; a.paused ? a.play() : a.pause(); });
      a.addEventListener('play', () => {
        if (maxPlays && st.locked) { a.pause(); return; }
        if (!maxPlays) st.n++; else if (!st.prog) { st.prog = true; st.n++; }
        st.lab(); btn.textContent = '❚❚ Pause';
      });
      a.addEventListener('pause', () => { btn.textContent = lbl; });
      a.addEventListener('ended', () => {
        btn.textContent = lbl;
        if (maxPlays) { st.prog = false; if (st.n >= maxPlays) { st.locked = true; btn.disabled = true; st.lab(); } }
      });
      return st;
    });

    function updateDone() {
      if (isNotiz) {
        const filled = $$('.oesd-notiz-inp').filter(i => i.value.trim().length > 0).length;
        $('#doneCount').innerHTML = `Erledigt: <b>${filled}</b>/${N}`;
        const pn = $('#progressNote');
        if (pn) pn.textContent = `${filled} / ${N} ausgefüllt`;
        $('#checkBtn').disabled = filled === 0;
        return;
      }
      const n = selected.filter(Boolean).length;
      if (multi) $('#doneCount').innerHTML = `Erledigt: <b>${n}</b>/${N}`;
      else $('#doneCount').innerHTML = `Erledigt: <b>${n}</b>/${N}`;
      const pn = $('#progressNote');
      if (pn) pn.textContent = `${n} / ${N} beantwortet`;
      $('#checkBtn').disabled = n < N;
    }
    if (isNotiz) {
      $$('.oesd-notiz-inp').forEach(inp => inp.addEventListener('input', () => { if (!graded) updateDone(); }));
    }
    if (isMatrix) {
      $$('.oesd-mx-box').forEach(box => box.addEventListener('click', () => {
        if (graded) return;
        const ri = Number(box.dataset.row);
        selected[ri] = box.dataset.key;
        const rowEl = mountEl.querySelector(`tr[data-mx-row="${ri}"]`);
        if (rowEl) rowEl.querySelectorAll('.oesd-mx-box').forEach(b => {
          const sel = b === box;
          b.classList.toggle('is-selected', sel);
          b.textContent = sel ? '✕' : '';
        });
        updateDone();
      }));
    }
    function updateUsedPhotos() {
      const used = new Set(selected.filter(Boolean));
      $$('.hoeren-photo').forEach((fig, idx) => {
        const lbl = (ex.photos && ex.photos[idx] && ex.photos[idx].label) || '';
        fig.classList.toggle('is-used', used.has(lbl));
      });
      Q.forEach((q, qi) => {
        if (q.kind !== 'foto') return;
        const card = mountEl.querySelector(`.hoeren-question-card[data-q="${qi}"]`);
        if (!card) return;
        card.querySelectorAll('.hoeren-option').forEach(o => {
          const l = o.dataset.label;
          o.classList.toggle('is-taken', selected[qi] !== l && used.has(l));
        });
      });
    }
    $$('.hoeren-option').forEach(opt => {
      opt.addEventListener('click', () => {
        if (graded) return;
        const card = opt.closest('.hoeren-question-card');
        const qi = Number(card.dataset.q);
        selected[qi] = opt.dataset.label;
        card.querySelectorAll('.hoeren-option').forEach(o => {
          const isSel = o === opt;
          o.classList.toggle('is-selected', isSel);
          o.setAttribute('aria-checked', String(isSel));
        });
        updateUsedPhotos();
        updateDone();
      });
      opt.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          opt.click();
        }
      });
    });

    function labelText(q, label) {
      if (q.kind === 'foto') return 'Foto ' + label;
      if (q.kind === 'oral') return q.model.replace(/\.$/, '');   // kein doppelter Punkt in der Zusammenfassung
      return q.kind === 'rf' ? (label === 'richtig' ? 'Richtig' : 'Falsch') : `${label})`;
    }
    function checkNotiz() {
      if (graded) return;
      graded = true;
      $('#checkBtn').disabled = true;
      const ans = ex.notiz.answers;
      const norm = s => String(s || '').trim().toLowerCase().replace(/ß/g, 'ss').replace(/[áà]/g, 'a');
      const dayAbbr = { montag:'mo', dienstag:'di', mittwoch:'mi', donnerstag:'do', freitag:'fr', samstag:'sa', sonntag:'so' };
      function isFieldOk(field, val) {
        const v = norm(val);
        if (!v) return false;
        const exp = norm(ans[field]);
        if (field === 'day') {
          const clean = v.replace(/\.$/, '');
          return clean === exp || clean === dayAbbr[exp];
        }
        if (field === 'date') {
          return v.replace(/\.$/, '') === exp.replace(/\.$/, '');
        }
        if (field === 'time') {
          const alts = exp.split('/').map(x => x.trim());
          const vNoZero = v.replace(/^0(\d)/, '$1').replace(/:00$/, '').replace(/\.00$/, '').replace(/\s*uhr$/, '');
          return alts.some(a => v === a || vNoZero === a || v.replace(/\./g, ':') === a);
        }
        if (field === 'street') {
          const sfx = norm(ex.notiz.streetSuffix);
          return v === exp || v === exp + sfx || v === exp + ' ' + sfx;
        }
        if (field === 'phone') {
          const digits = v.replace(/\D/g, '');
          const expDigits = exp.replace(/\D/g, '');
          return digits === expDigits || digits === '0650' + expDigits;
        }
        return v === exp;
      }
      let right = 0;
      const solParts = [];
      const labels = { day: 'Wochentag', date: 'Datum', time: 'Uhrzeit', street: 'Straße', phone: 'Telefon' };
      $$('.oesd-notiz-inp').forEach(inp => {
        inp.disabled = true;
        const f = inp.dataset.field;
        const ok = isFieldOk(f, inp.value);
        if (ok) right++;
        inp.classList.add(ok ? 'is-correct' : 'is-wrong');
        solParts.push(`<span><b>${labels[f]}:</b> ${esc(ans[f])} ${ok ? '✓' : '✗'}</span>`);
      });
      const solBox = $('#notizSolutions');
      if (solBox) {
        solBox.innerHTML = '<b>Lösungen:</b> ' + solParts.join(' · ');
        solBox.classList.remove('is-hidden');
      }
      const okAll = right === N;
      $('#doneCount').innerHTML = `Erledigt: <b>${N}</b>/${N}`;
      const pn = $('#progressNote');
      if (pn) pn.textContent = `${N} / ${N} geprüft`;
      $('#scoreText').textContent = `${right}/${N}`;
      $('#levelText').textContent = right >= 3 ? 'bestanden' : 'üben';
      $('#resultSummary').innerHTML = okAll
        ? I18n.t('eng.hoeren.okN')
        : `${right} von ${N} Angaben richtig (${right * 2} / 10 Punkte).`;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: right, total: N } }));
    }
    function check() {
      if (isNotiz) { checkNotiz(); return; }
      if (graded || selected.some(x => !x)) return;
      graded = true;
      $('#checkBtn').disabled = true;
      let right = 0;
      const wrongNums = [];
      Q.forEach((q, i) => {
        if (isMatrix) {
          const rowEl = mountEl.querySelector(`tr[data-mx-row="${i}"]`);
          if (rowEl) rowEl.querySelectorAll('.oesd-mx-box').forEach(b => {
            b.disabled = true;
            if (b.dataset.key === q.correct) { b.classList.add('is-correct'); b.textContent = '✓'; }
            else if (b.dataset.key === selected[i]) { b.classList.add('is-wrong'); b.textContent = '✗'; }
          });
        } else {
          const card = mountEl.querySelector(`.hoeren-question-card[data-q="${i}"]`);
          card.querySelectorAll('.hoeren-option').forEach(o => {
            if (o.dataset.label === q.correct) o.classList.add('is-correct');
            else if (o.dataset.label === selected[i]) o.classList.add('is-wrong');
          });
        }
        if (selected[i] === q.correct) right++; else wrongNums.push(i);
      });
      const ok = right === N;
      $('#doneCount').innerHTML = `Erledigt: <b>${N}</b>/${N}`;
      const pn = $('#progressNote');
      if (pn) pn.textContent = `${N} / ${N} geprüft`;
      $('#scoreText').textContent = `${right}/${N}`;
      $('#levelText').textContent = ok ? 'richtig' : 'üben';
      if (!multi) {
        const correctLabelText = labelText(Q[0], Q[0].correct);
        $('#resultSummary').innerHTML = ok
          ? I18n.t('eng.hoeren.ok1')
          : I18n.tf('eng.hoeren.ko1', { label: esc(correctLabelText) });
      } else {
        $('#resultSummary').innerHTML = ok
          ? I18n.t('eng.hoeren.okN')
          : I18n.tf('eng.hoeren.koN', { right: right, n: N, list: Q.map((q, i) => `${i + 1}) <b>${esc(labelText(q, q.correct))}</b>`).join(' · ') });
      }
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: right, total: N } }));
    }
    function reset() {
      graded = false; selected.fill(null); plays = 0; inProgress = false;
      setLocked(false);   // setzt auch den Zähler zurück
      $('#doneCount').innerHTML = `Erledigt: <b>0</b>/${N}`;
      const pn = $('#progressNote');
      if (pn) pn.textContent = `0 / ${N} beantwortet`;
      $('#checkBtn').disabled = true;
      $$('.hoeren-option').forEach(o => o.classList.remove('is-selected', 'is-taken', 'is-correct', 'is-wrong'));
      $$('.hoeren-photo').forEach(fig => fig.classList.remove('is-used'));
      if (isMatrix) {
        $$('.oesd-mx-box').forEach(b => { b.disabled = false; b.classList.remove('is-selected', 'is-correct', 'is-wrong'); b.textContent = ''; });
      }
      $('#results').classList.remove('show');
      audio.pause(); audio.currentTime = 0;
      const card = mountEl.querySelector('.hoeren-player-card');
      if (card) card.classList.remove('is-playing');
      const st = mountEl.querySelector('#hoerenStempiStatus .status-chip-text');
      if (st) st.textContent = '🎧 Klicke auf Stempi oder unten auf Play';
      qAudios.forEach(st => { st.a.pause(); try { st.a.currentTime = 0; } catch (e) {} st.n = 0; st.prog = false; st.locked = false; st.btn.disabled = false; st.btn.textContent = st.lbl; st.lab(); });
      $$('.hoeren-model').forEach(m => m.classList.add('is-hidden'));
      $$('.hoeren-options--rating').forEach(o => o.classList.add('is-hidden'));
      $$('.hoeren-reveal-btn').forEach(b => { b.hidden = false; });
      if (isNotiz) {
        $$('.oesd-notiz-inp').forEach(inp => { inp.value = ''; inp.disabled = false; inp.classList.remove('is-correct', 'is-wrong'); });
        const solBox = $('#notizSolutions');
        if (solBox) { solBox.innerHTML = ''; solBox.classList.add('is-hidden'); }
        const pn = $('#progressNote');
        if (pn) pn.textContent = `0 / ${N} ausgefüllt`;
      }
    }
    $('#checkBtn').addEventListener('click', check);
    $('#resetBtn').addEventListener('click', reset);

    return { onGraded(cb) { $('#checkBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  return { render };
})();
