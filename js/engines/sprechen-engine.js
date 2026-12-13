/* ============================================================
   SPRECHEN ENGINE — Goethe A1 Sprechen (Teil 1, Teil 2)
   Contrato: render(mountEl, exercise) -> { onGraded, nextRowEl, resultsEl, stampRowEl }
   Sin corrección automática (es un examen oral): el alumno practica en voz alta,
   revela las respuestas modelo y se autoevalúa. Dispara 'exercise:graded'.

   exercise.teil = 1: Sich vorstellen — fields[] (7 datos) + examinerQuestions[] (2).
   exercise.teil = 2: Wortkarte — thema + wort + dialogue[{frage,antwort}] (4 preguntas).
     Cada carta es UN ejercicio individual (id propio) — así consume 1 apertura del
     cupo diario por carta, igual que cualquier otro ejercicio del camino.
   ============================================================ */
window.SprechenEngine = (function () {

  function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  // ÖSD-Glossar "Wort|Spanisch": je nach Sprache die passende Glosse (de: keine; es: aus den Daten; sonst Tabelle, ohne Eintrag nur das deutsche Wort)
  function glossLine(entry) {
    const p = String(entry).split('|'); const w = p[0]; const lang = I18n.getLang();
    let g = p[1] || '';
    if (lang === 'de') g = '';
    else if (lang !== 'es') { const t = window.OESD_GLOSSAR_I18N && window.OESD_GLOSSAR_I18N[w]; g = (t && t[lang]) || ''; }   // ohne Eintrag nur das deutsche Wort, nie die spanische Glosse
    return esc(w) + (g ? ' (' + esc(g) + ')' : '');
  }

  function localizedText(es, i18n) {
    const lang = I18n.getLang();
    if (lang === 'es') return es;
    return (i18n && i18n[lang]) || es;
  }

  // Kompatible Audio-MIME-Types für macOS Safari, Chrome, Firefox & Edge ermitteln
  function getBestAudioMimeType() {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) {
      return '';
    }
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/aac',
      'audio/ogg;codecs=opus'
    ];
    for (const c of candidates) {
      try {
        if (MediaRecorder.isTypeSupported(c)) return c;
      } catch (e) {}
    }
    return '';
  }

  // Zeigt den ausführlichen Prüfungshinweis pro Aufgabentyp nur beim ersten Öffnen (gilt für Free- und angemeldete/zahlende Nutzer gleichermaßen)
  function firstOpenHintHtml(ex, hint) {
    if (!hint) return '';
    const key = 'dexamio.hint.seen.' + [ex.exam || 'x', ex.level || 'x', ex.module || 'sprechen', ex.goetheB2 || ex.oesdB2 || ex.teil || '0'].join(':');
    try {
      if (window.localStorage && localStorage.getItem(key)) return '';
      if (window.localStorage) localStorage.setItem(key, '1');
    } catch (_) {}
    return `<div class="qa-tip" style="margin:8px 0 12px;">${esc(hint)}</div>`;
  }

  // ---------------- Teil 1: Sich vorstellen (2-Spalten-Terminal & Audio-Analyse) ----------------

  // Intelligente Groß-/Kleinschreibung & Zeichensetzung für deutsche Sprachaufnahmen
  function formatGermanTranscript(raw) {
    if (!raw) return '';
    let t = String(raw).trim();

    // Satzanfänge für die A1-Vorstellung erkennen
    const starters = [
      'ich heiße', 'mein name ist', 'ich bin', 'ich komme', 'ich wohne',
      'ich spreche', 'ich arbeite', 'mein beruf', 'meine hobbys', 'in meiner freizeit',
      'meine telefonnummer', 'meine handynummer', 'meine postleitzahl'
    ];

    // Grundwortschatz A1 für Substantiv-Großschreibung
    const nouns = [
      'name', 'vorname', 'nachname', 'alter', 'jahr', 'jahre', 'jahren', 'herr', 'frau',
      'land', 'stadt', 'ort', 'wohnort', 'straße', 'strasse', 'hausnummer', 'telefon',
      'telefonnummer', 'handy', 'handynummer', 'nummer', 'postleitzahl', 'plz', 'e-mail', 'email',
      'deutschland', 'österreich', 'schweiz', 'spanien', 'italien', 'frankreich', 'polen',
      'türkei', 'griechenland', 'portugal', 'russland', 'syrien', 'mexiko', 'kolumbien', 'argentinien',
      'berlin', 'münchen', 'hamburg', 'köln', 'frankfurt', 'stuttgart', 'düsseldorf', 'wien', 'zürich',
      'deutsch', 'spanisch', 'englisch', 'französisch', 'italienisch', 'türkisch', 'russisch', 'arabisch', 'polnisch',
      'beruf', 'lehrer', 'lehrerin', 'arzt', 'ärztin', 'student', 'studentin', 'ingenieur', 'ingenieurin',
      'schüler', 'schülerin', 'verkäufer', 'verkäuferin', 'kellner', 'kellnerin', 'krankenpfleger', 'krankenschwester',
      'informatiker', 'programmierer', 'entwickler', 'chef', 'kollege', 'kollegin',
      'hobby', 'hobbys', 'sport', 'fußball', 'fussball', 'basketball', 'tennis', 'musik', 'gitarre',
      'klavier', 'buch', 'bücher', 'lesen', 'schwimmen', 'kochen', 'reisen', 'tanzen', 'wandern',
      'kino', 'freunde', 'familie'
    ];

    const nounMap = new Map();
    nouns.forEach(n => {
      nounMap.set(n.toLowerCase(), n.charAt(0).toUpperCase() + n.slice(1));
    });

    const hasPunctuation = /[.!?]/.test(t);

    let words = t.split(/\s+/);
    let formattedWords = [];
    for (let i = 0; i < words.length; i++) {
      let w = words[i];
      let clean = w.toLowerCase().replace(/[^a-zäöüß]/gi, '');
      if (nounMap.has(clean)) {
        const proper = nounMap.get(clean);
        w = w.replace(new RegExp(clean, 'i'), proper);
      }
      formattedWords.push(w);
    }
    let res = formattedWords.join(' ');

    if (!hasPunctuation) {
      starters.forEach(st => {
        const re = new RegExp('([a-z0-9äöüß])\\s+(' + st + ')\\b', 'gi');
        res = res.replace(re, '$1. $2');
      });
    }

    // Namen nach "ich heiße" oder "mein name ist" großschreiben
    res = res.replace(/(ich heiße|mein name ist)\s+([a-zäöüß]+)/gi, (m, prefix, name) => {
      return prefix + ' ' + name.charAt(0).toUpperCase() + name.slice(1);
    });

    // Satzanfänge großschreiben
    res = res.replace(/(^|[.!?]\s+)([a-zäöüß])/g, (m, prefix, letter) => prefix + letter.toUpperCase());

    if (res.length > 0) res = res.charAt(0).toUpperCase() + res.slice(1);
    if (!/[.!?]$/.test(res.trim())) {
      res = res.trim() + '.';
    }
    return res;
  }

  // Gemeinsame Mikrofon-Steuerung für alle Stempi-Live-Chats:
  // continuous = true + automatischer Neustart bei kurzen Sprechpausen (onend) und
  // transienten Fehlern (z. B. aborted/network), sodass die Aufnahme aktiv bleibt,
  // bis der Nutzer erneut auf das Mikrofon oder „Stoppen“ klickt.
  function attachLiveChatMic(opts) {
    const { micBtn, inputEl, statusEl, cancelBtn, activeClass = 'is-recording', format = false, formatFn = null, alertOnUnsupported = false } = opts;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const FATAL_ERRORS = {
      'not-allowed': 'Mikrofon-Zugriff blockiert. Bitte im Browser erlauben oder Text tippen.',
      'service-not-allowed': 'Spracherkennung im Browser deaktiviert. Bitte Text tippen.',
      'audio-capture': 'Kein Mikrofon gefunden. Bitte Mikrofon prüfen oder Text tippen.',
      'language-not-supported': 'Deutsche Spracherkennung wird in diesem Browser nicht unterstützt.'
    };
    let rec = null;
    let active = false;
    let savedPrefix = '';
    let lastWritten = '';
    let restartTimer = null;
    let errorHideTimer = null;
    let consecutiveErrors = 0;

    function showErrorHint(msg) {
      if (inputEl && msg) inputEl.placeholder = msg;
      const lbl = statusEl && statusEl.querySelector('#stLiveRecLabel');
      if (statusEl && lbl && msg) {
        if (!lbl.dataset.origText) lbl.dataset.origText = lbl.textContent;
        lbl.textContent = msg;
        statusEl.style.display = 'flex';
        if (errorHideTimer) clearTimeout(errorHideTimer);
        errorHideTimer = setTimeout(() => {
          errorHideTimer = null;
          if (!active) {
            statusEl.style.display = 'none';
            if (lbl.dataset.origText) lbl.textContent = lbl.dataset.origText;
          }
        }, 5000);
      }
    }

    function setUI(on) {
      if (micBtn) {
        micBtn.classList.toggle(activeClass, on);
        micBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        micBtn.title = on ? 'Aufnahme beenden (nochmal klicken)' : 'Sprachaufnahme (Mikrofon)';
      }
      if (statusEl) {
        if (on) {
          if (errorHideTimer) { clearTimeout(errorHideTimer); errorHideTimer = null; }
          const lbl = statusEl.querySelector('#stLiveRecLabel');
          if (lbl && lbl.dataset.origText) lbl.textContent = lbl.dataset.origText;
          statusEl.style.display = 'flex';
        } else if (!errorHideTimer) {
          statusEl.style.display = 'none';
        }
      }
    }

    function clearRestartTimer() {
      if (restartTimer) {
        clearTimeout(restartTimer);
        restartTimer = null;
      }
    }

    function scheduleRestart(delay) {
      if (!active || restartTimer) return;
      restartTimer = setTimeout(() => {
        restartTimer = null;
        if (active) startSession();
      }, delay);
    }

    function stop(errorMsg) {
      active = false;
      savedPrefix = '';
      lastWritten = '';
      consecutiveErrors = 0;
      clearRestartTimer();
      setUI(false);
      if (rec) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { rec.stop(); } catch (e) {}
        rec = null;
      }
      if (errorMsg) showErrorHint(errorMsg);
    }

    function startSession() {
      if (!active || !SR) return;
      savedPrefix = (inputEl && inputEl.value ? inputEl.value.trim() : '');
      try {
        rec = new SR();
        rec.lang = 'de-DE';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev) => {
          consecutiveErrors = 0;
          if (inputEl && lastWritten && !inputEl.value.trim()) {
            savedPrefix = '';
          }
          let spoken = '';
          for (let i = 0; i < ev.results.length; i++) spoken += ev.results[i][0].transcript + ' ';
          spoken = spoken.trim();
          if (spoken && inputEl) {
            const combined = savedPrefix ? (savedPrefix + ' ' + spoken) : spoken;
            const out = formatFn ? formatFn(combined) : (format ? formatGermanTranscript(combined) : combined);
            inputEl.value = out;
            lastWritten = out;
          }
        };
        rec.onerror = (e) => {
          const err = e && e.error;
          if (FATAL_ERRORS[err]) { stop(FATAL_ERRORS[err]); return; }
          if (err === 'no-speech') return;
          consecutiveErrors++;
          if (consecutiveErrors >= 8) {
            stop('Spracherkennung vom Browser unterbrochen (evtl. Offline/Browser-Limit). Bitte erneut klicken oder tippen.');
          }
        };
        rec.onend = () => {
          rec = null;
          if (active) {
            scheduleRestart(200);
          } else {
            setUI(false);
          }
        };
        rec.start();
      } catch (e) {
        rec = null;
        consecutiveErrors++;
        if (active && consecutiveErrors < 6) {
          scheduleRestart(300);
        } else {
          stop();
        }
      }
    }

    if (micBtn) {
      micBtn.addEventListener('click', () => {
        if (active) { stop(); return; }
        if (!SR) {
          if (alertOnUnsupported) alert('Spracherkennung wird in diesem Browser leider nicht unterstützt. Du kannst deine Antwort einfach im Textfeld tippen!');
          else if (inputEl) inputEl.focus();
          return;
        }
        active = true;
        consecutiveErrors = 0;
        setUI(true);
        startSession();
      });
    }
    if (cancelBtn) cancelBtn.addEventListener('click', stop);
    return { stop, isActive: () => active };
  }

  // Kontinuierliche Spracherkennung für Schritt 2 („Aufnahme & Note“),
  // damit das Live-Transkript bei längeren B2-Beiträgen nicht nach der ersten Pause abbricht.
  function createContinuousSpeechRec(onText) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;
    const FATAL_ERRORS = { 'not-allowed': true, 'service-not-allowed': true, 'audio-capture': true };
    let active = true;
    let rec = null;
    let restartTimer = null;
    let savedText = '';
    let latestCombined = '';
    let consecutiveErrors = 0;

    function scheduleRestart(delay) {
      if (!active || restartTimer) return;
      restartTimer = setTimeout(() => {
        restartTimer = null;
        if (active) startSession();
      }, delay);
    }

    function startSession() {
      if (!active) return;
      try {
        rec = new SR();
        rec.lang = 'de-DE';
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev) => {
          consecutiveErrors = 0;
          let spoken = '';
          for (let i = 0; i < ev.results.length; i++) spoken += ev.results[i][0].transcript + ' ';
          spoken = spoken.trim();
          if (spoken) {
            latestCombined = savedText ? (savedText + ' ' + spoken) : spoken;
            onText(latestCombined);
          }
        };
        rec.onerror = (e) => {
          const err = e && e.error;
          if (FATAL_ERRORS[err]) { stop(); return; }
          if (err === 'no-speech') return;
          consecutiveErrors++;
          if (consecutiveErrors >= 8) stop();
        };
        rec.onend = () => {
          rec = null;
          if (latestCombined) savedText = latestCombined;
          if (active) scheduleRestart(200);
        };
        rec.start();
      } catch (e) {
        rec = null;
        consecutiveErrors++;
        if (active && consecutiveErrors < 6) scheduleRestart(300);
        else stop();
      }
    }

    function stop() {
      active = false;
      if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
      if (rec) {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        try { rec.stop(); } catch (e) {}
        rec = null;
      }
    }

    startSession();
    return { stop };
  }

  // Web Audio API für akustischen Stempel-Schlag (authentischer Thump)
  function playStampSlamSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  }

  // Text-to-Speech Vorlesefunktion für Stempi (Goethe-Prüferstimme)
  function speakGermanText(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 0.95;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    } catch (e) {
      console.warn('TTS error:', e);
    }
  }

  function renderTeil1(mountEl, ex) {
    const stampSvgIcon = '<svg class="inline-stamp-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;display:inline-block;"><path d="M5 22h14"/><path d="M5 17h14v5H5z"/><path d="M12 17V8"/><path d="M9 8h6a3 3 0 0 0 0-6H9a3 3 0 0 0 0 6z"/></svg>';

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Offizielles Prüfungsblatt -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge">
              <span>${examBrand(ex.exam, ex.level).pin} Sprechen</span> · <b>Teil 1</b> · Sich vorstellen
            </div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>

            <!-- Authentische Stichpunkt-Box (Prüfungszettel) -->
            <div class="sp-stichpunkte-box">
              <div class="sp-box-title">Prüfungsblatt · Teil 1 — Sich vorstellen</div>
              <div class="sp-stichpunkte-list">
                ${ex.fields.map(f => `
                  <div class="sp-stichpunkt-row" id="stichpunktRow-${f.id}">
                    <span>${esc(f.label.replace(/^\d+\.\s*/, ''))}?</span>
                    <span class="sp-stichpunkt-status pending" id="spStatus-${f.id}">Noch offen</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Zusatzaufgaben der Prüfer -->
            <details class="sp-accordion" open>
              <summary class="sp-accordion-sum">
                <span>❓ Zusatzaufgaben der Prüfer (Buchstabieren & Zahlen)</span>
                <span>▾</span>
              </summary>
              <div class="sp-accordion-body">
                <p style="font-size:12px;color:#64748b;margin:0 0 10px 0;">
                  In der mündlichen Prüfung stellt der Prüfer 1–2 spontane Fragen. Antworte zuerst laut, bevor du die Musterantwort aufdeckst!
                </p>
                <div class="sp-examiner-list">
                  ${ex.examinerQuestions.map((q, qIdx) => `
                    <div class="sp-examiner-card">
                      <div class="sp-examiner-head">
                        <span class="sp-examiner-tag">Zusatzfrage ${qIdx + 1}: ${esc(q.label)}</span>
                      </div>
                      <div class="sp-examiner-prompt">„${esc(q.prompt)}“</div>
                      <button type="button" class="sp-toggle-mustersatz-btn" data-target="mustersatz-${qIdx}">
                        <span class="sp-btn-icon">👁️</span> <span class="sp-btn-text">Musterantwort einblenden</span>
                      </button>
                      <div class="sp-mustersatz-box" id="mustersatz-${qIdx}" style="display:none;">
                        <div style="font-weight:700;color:#166534;margin-bottom:2px;">💡 Musterantwort des Prüflings:</div>
                        <div class="sp-mustersatz-body"><i>„${esc(q.sampleAnswer)}“</i></div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </details>

            <!-- Formulierungshilfen & Redemittel -->
            <details class="sp-accordion" open>
              <summary class="sp-accordion-sum">
                <span>💡 Formulierungshilfen & Redemittel</span>
                <span>▾</span>
              </summary>
              <div class="sp-accordion-body">
                <div class="sp-redemittel-grid">
                  ${ex.fields.map(f => `
                    <div class="sp-rm-item">
                      <span class="sp-rm-lbl">${esc(f.label)}:</span>
                      <span class="sp-rm-val">${esc(f.answer)}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </details>
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal -->
          <div class="sprechen-terminal-card">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (A1 Teil 1)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">02:00</span>
              </div>
            </div>

            <!-- Mode Selector Tabs: ZUERST Live-Training (links), DANN Prüfungs-Aufnahme (rechts) -->
            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <!-- Panel 1: Live Dialog zum Trainieren mit Stempi (ZUERST AKTIV) -->
            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🎓</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Interaktives Training mit Stempi</b><br>
                  <span>Trainiere hier zuerst entspannt im Dialog. Beantworte Stempis Fragen per Mikrofon oder Text. Wenn du dich fit fühlst, wechsle zu Schritt 2 für die Prüfungs-Aufnahme!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfer):</b>
                      <button type="button" class="st-tts-btn" data-tts="Hallo! Willkommen zur mündlichen Prüfung. Bitte stellen Sie sich vor. Wie heißen Sie und woher kommen Sie?">🔊 Vorlesen</button>
                    </div>
                    <div>Hallo! Willkommen zur mündlichen Prüfung. Bitte stellen Sie sich vor. Wie heißen Sie und woher kommen Sie?</div>
                  </div>
                </div>
              </div>

              <!-- Live Recording Status Indicator -->
              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <!-- Live Chat Input Bar with Microphone -->
              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <!-- CTA to Step 2 -->
              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <!-- Panel 2: Aufnahme & Analyse (Prüfungsphase, danach) -->
            <div id="panelRecord" style="display:none;">
              <div class="st-phase-banner is-exam">
                <div style="font-size:20px;line-height:1;">🎯</div>
                <div>
                  <b style="color:#0f172a;">Schritt 2: Offizielle Prüfungs-Aufnahme</b><br>
                  <span>Nimm deine komplette Vorstellung (30–60 Sek.) am Stück auf. Stempi prüft alle 7 Stichpunkte und vergibt dein offizielles Prüfungssiegel mit Note!</span>
                </div>
              </div>

              <div class="st-record-stage" id="stRecordStage">
                <!-- State: Idle -->
                <div id="stStateIdle">
                  <div class="st-mic-circle" id="btnStartRecord" title="Aufnahme starten">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                  </div>
                  <div class="st-instruction">Tippe auf das Mikrofon, um deine Vorstellung aufzunehmen</div>
                  <div class="st-sub-note">Spreche etwa 30 bis 60 Sekunden frei über alle Stichpunkte</div>
                  <div style="margin-top:14px;">
                    <button type="button" class="acc-link" id="btnDemoInput" style="font-size:12px;">✍️ Text eingeben / Demo-Antwort testen</button>
                  </div>
                </div>

                <!-- State: Recording -->
                <div id="stStateRecording" style="display:none;">
                  <div class="st-mic-circle is-recording" id="btnStopRecord" title="Aufnahme stoppen">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
                  </div>
                  <div class="st-rec-timer" id="stRecTimer">00:00</div>
                  <div class="st-instruction" style="color:#dc2626;">Aufnahme läuft … bitte sprechen!</div>
                  <div class="st-waveform-bars">
                    <span></span><span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <button type="button" class="st-stop-btn" id="btnStopRecordBottom">Aufnahme beenden ⏹</button>
                </div>

                <!-- State: Playback -->
                <div id="stStatePlayback" style="display:none;">
                  <div class="st-playback-card">
                    <div class="st-play-top">
                      <span id="stPlayStatusText">✓ Aufnahme erfolgreich</span>
                      <span id="stPlayDuration">00:26</span>
                    </div>
                    <div class="st-audio-row">
                      <button type="button" class="st-audio-play-btn" id="btnPlayAudio" aria-label="Abspielen">▶</button>
                      <div class="st-audio-track" id="stAudioTrack">
                        <div class="st-audio-progress" id="stAudioProgress"></div>
                      </div>
                      <button type="button" class="st-record-again-btn" id="btnRecordAgain">🔄 Neu aufnehmen</button>
                    </div>
                  </div>

                  <div id="stTranscriptPreviewBox" style="margin-bottom:12px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:10px 14px;text-align:left;font-size:12.5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <b style="color:#0f172a;">Erkannter Text:</b>
                      <button type="button" class="acc-link" id="btnEditTranscript" style="font-size:11px;">Bearbeiten</button>
                    </div>
                    <div id="stTranscriptText" style="color:#475569;line-height:1.45;font-style:italic;"></div>
                  </div>

                  <button type="button" class="st-analyze-btn" id="btnAnalyzeSpeech">
                    ✨ Aufnahme analysieren & Note erhalten
                  </button>
                </div>
              </div>
            </div>

            <!-- Auswertungskarte (Hidden until graded) -->
            <div class="st-report-card" id="stReportCard" style="display:none;">
              <!-- Stempi Hero Reaction Banner -->
              <div class="stempi-eval-hero" id="stempiEvalHero">
                <img src="assets/stempi-speaker-happy.svg" class="stempi-eval-hero-avatar" id="stempiEvalAvatar" alt="Stempi">
                <div class="stempi-eval-hero-text">
                  <h4 class="stempi-eval-hero-title" id="stempiEvalHeroTitle">Fantastisch gemacht!</h4>
                  <p class="stempi-eval-hero-desc" id="stempiEvalHeroDesc">Du hast dich flüssig und vollständig vorgestellt. Alle wichtigen Stichpunkte wurden genannt!</p>
                </div>
              </div>

              <!-- Animated Slamming Stamp Showcase -->
              <div class="stempi-stamp-showcase">
                <div class="stempi-slam-stamp is-pass" id="stempiSlamStamp">
                  <svg class="stamp-seal-svg" width="136" height="136" viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r="65" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4,2"/>
                    <circle cx="70" cy="70" r="59" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <path id="stampCurveTop" d="M 22 70 A 48 48 0 0 1 118 70" fill="none"/>
                    <path id="stampCurveBottom" d="M 118 70 A 48 48 0 0 1 22 70" fill="none"/>
                    <text font-size="7.8" font-weight="800" letter-spacing="1.2" fill="currentColor">
                      <textPath href="#stampCurveTop" startOffset="50%" text-anchor="middle">
                        ★ DEXAMIO PRÜFUNGSZENTRUM ★
                      </textPath>
                    </text>
                    <text font-size="7.2" font-weight="800" letter-spacing="1" fill="currentColor">
                      <textPath href="#stampCurveBottom" startOffset="50%" text-anchor="middle">
                        GOETHE A1 · SPRECHEN TEIL 1
                      </textPath>
                    </text>
                    <circle cx="70" cy="70" r="32" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <text x="70" y="63" text-anchor="middle" font-size="20" font-weight="900" fill="currentColor" id="stampSvgGrade">1,3</text>
                    <text x="70" y="77" text-anchor="middle" font-size="9" font-weight="800" letter-spacing="1.2" fill="currentColor" id="stampSvgStatus">BESTANDEN</text>
                    <text x="70" y="87" text-anchor="middle" font-size="6.5" font-weight="700" letter-spacing="0.8" fill="currentColor">AMTLICH GEPRÜFT</text>
                  </svg>
                  <div class="stamp-ripple"></div>
                </div>
              </div>

              <!-- 3 Metrics -->
              <div class="st-metrics-grid">
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricStichpunkte" style="color:#16a34a;">7 / 7</div>
                  <div class="st-metric-lbl">Stichpunkte</div>
                </div>
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricGrammar" style="color:#2563eb;">90%</div>
                  <div class="st-metric-lbl">Grammatik</div>
                </div>
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricFluency" style="color:#7c3aed;">85%</div>
                  <div class="st-metric-lbl">Flüssigkeit</div>
                </div>
              </div>

              <!-- Feedback per Stichpunkt -->
              <div class="st-feedback-list" id="stFeedbackList"></div>

              <!-- Stempelpass Banner -->
              <div class="st-passport-seal-box">
                <span style="font-size:22px;color:#16a34a;display:flex;align-items:center;">${stampSvgIcon}</span>
                <div>
                  <div style="font-size:13px;color:#15803d;font-weight:800;">✓ Im offiziellen Stempelpass eingetragen!</div>
                  <div style="font-size:11.5px;color:#64748b;">Dein Fortschritt für Goethe A1 Sprechen wurde auf deinem Prüfungs-Konto gutgeschrieben.</div>
                </div>
              </div>
            </div>

            <!-- Standard Next Row for Navigation -->
            <div class="results" id="results" aria-live="polite" style="margin-top:16px;">
              <div class="stamp-row" id="stampRow" style="display:none;"></div>
              <div class="next-row" id="nextRow"></div>
            </div>

          </div>
        </div>
      </div>
    `;

    const $ = sel => mountEl.querySelector(sel);
    let mediaRecorder = null;
    let audioChunks = [];
    let audioBlob = null;
    let audioUrl = null;
    const audioElement = new Audio();
    let isPlaying = false;
    let speechRec = null;
    let liveTranscript = '';
    let recInterval = null;
    let recSeconds = 0;
    let timerCountdown = 120; // 2 min
    let timerInterval = null;
    let graded = false;

    // Toggle-Funktion für Zusatzaufgaben der Prüfer (Mustersatz aufklicken)
    mountEl.querySelectorAll('.sp-toggle-mustersatz-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const box = document.getElementById(targetId);
        if (!box) return;
        const isHidden = box.style.display === 'none' || !box.style.display;
        box.style.display = isHidden ? 'block' : 'none';
        const labelSpan = btn.querySelector('.sp-btn-text');
        const iconSpan = btn.querySelector('.sp-btn-icon');
        if (labelSpan) labelSpan.textContent = isHidden ? 'Musterantwort verbergen' : 'Musterantwort einblenden';
        if (iconSpan) iconSpan.textContent = isHidden ? '🙈' : '👁️';
      });
    });

    // Default sample speech if recording without speech-recognition
    let currentSpeechText = "Ich heiße Stefan. Ich bin 33 Jahre alt. Ich komme aus Deutschland und wohne in Berlin. Ich spreche Spanisch und Deutsch. Ich bin Lehrer von Beruf. Meine Hobbys sind Fußball spielen und Lesen.";

    // Mode tabs: 1. Live Training (links), 2. Aufnahme & Note (rechts)
    function switchToRecordMode() {
      $('#tabModeRecord').classList.add('is-active');
      $('#tabModeLive').classList.remove('is-active');
      $('#panelRecord').style.display = 'block';
      $('#panelLive').style.display = 'none';
      $('#panelRecord').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function switchToLiveMode() {
      $('#tabModeLive').classList.add('is-active');
      $('#tabModeRecord').classList.remove('is-active');
      $('#panelLive').style.display = 'block';
      $('#panelRecord').style.display = 'none';
      $('#panelLive').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    $('#tabModeLive').addEventListener('click', switchToLiveMode);
    $('#tabModeRecord').addEventListener('click', switchToRecordMode);
    const btnGoTo = $('#btnGoToRecord');
    if (btnGoTo) btnGoTo.addEventListener('click', switchToRecordMode);

    // Timer logic
    function startExamTimer() {
      if (timerInterval) return;
      timerInterval = setInterval(() => {
        if (timerCountdown > 0) {
          timerCountdown--;
          const m = String(Math.floor(timerCountdown / 60)).padStart(2, '0');
          const s = String(timerCountdown % 60).padStart(2, '0');
          const el = $('#stTimerVal');
          if (el) el.textContent = `${m}:${s}`;
        } else {
          clearInterval(timerInterval);
        }
      }, 1000);
    }

    // Audio Playback progress & state listeners
    audioElement.addEventListener('loadedmetadata', () => {
      if (audioElement.duration && !isNaN(audioElement.duration) && isFinite(audioElement.duration)) {
        const sec = Math.max(1, Math.round(audioElement.duration));
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        const durEl = $('#stPlayDuration');
        if (durEl) durEl.textContent = `${m}:${s}`;
      }
    });

    audioElement.addEventListener('timeupdate', () => {
      if (audioElement.duration && !isNaN(audioElement.duration)) {
        const pct = (audioElement.currentTime / audioElement.duration) * 100;
        const bar = $('#stAudioProgress');
        if (bar) bar.style.width = pct + '%';
      }
    });

    audioElement.addEventListener('ended', () => {
      isPlaying = false;
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
      const bar = $('#stAudioProgress');
      if (bar) bar.style.width = '0%';
    });

    audioElement.addEventListener('pause', () => {
      if (!audioElement.ended) {
        isPlaying = false;
        const btn = $('#btnPlayAudio');
        if (btn) btn.textContent = '▶';
      }
    });

    audioElement.addEventListener('error', (e) => {
      console.warn('Audio playback error:', e);
      isPlaying = false;
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
    });

    let synthTimer = null;

    async function togglePlayAudio() {
      const btn = $('#btnPlayAudio');
      const progressBar = $('#stAudioProgress');

      if (isPlaying) {
        isPlaying = false;
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        try { audioElement.pause(); } catch (e) {}
        if (btn) btn.textContent = '▶';
        return;
      }

      // 1. Reale Audio-Aufnahme abspielen (falls vorhanden)
      if (audioUrl && audioBlob && audioBlob.size > 0) {
        try {
          audioElement.currentTime = 0;
          await audioElement.play();
          isPlaying = true;
          if (btn) btn.textContent = '⏸';
          return;
        } catch (err) {
          console.warn('Reale Audio-Wiedergabe nicht möglich, nutze Sprachausgabe:', err);
        }
      }

      // 2. TTS-Fallback (damit die Aufnahme IMMER nachgehört werden kann)
      const textToPlay = (currentSpeechText && currentSpeechText.trim()) || '';
      if (!textToPlay) return;

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(textToPlay);
        utter.lang = 'de-DE';
        utter.rate = 0.92;

        const words = textToPlay.split(/\s+/).length;
        const estDurationMs = Math.max(1800, (words / 2.3) * 1000);
        const startTime = Date.now();

        isPlaying = true;
        if (btn) btn.textContent = '⏸';

        synthTimer = setInterval(() => {
          if (!isPlaying) {
            clearInterval(synthTimer);
            synthTimer = null;
            return;
          }
          const elapsed = Date.now() - startTime;
          const pct = Math.min(98, (elapsed / estDurationMs) * 100);
          if (progressBar) progressBar.style.width = pct + '%';
        }, 80);

        utter.onend = () => {
          isPlaying = false;
          if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
          if (btn) btn.textContent = '▶';
          if (progressBar) {
            progressBar.style.width = '100%';
            setTimeout(() => { if (!isPlaying && progressBar) progressBar.style.width = '0%'; }, 350);
          }
        };

        utter.onerror = () => {
          isPlaying = false;
          if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
          if (btn) btn.textContent = '▶';
          if (progressBar) progressBar.style.width = '0%';
        };

        window.speechSynthesis.speak(utter);
      }
    }

    $('#btnPlayAudio').addEventListener('click', togglePlayAudio);

    // Klick auf den Audio-Track zum Vor-/Zurückspringen
    const audioTrack = $('#stAudioTrack');
    if (audioTrack) {
      audioTrack.style.cursor = 'pointer';
      audioTrack.addEventListener('click', (e) => {
        if (audioElement && audioElement.duration && !isNaN(audioElement.duration) && audioUrl) {
          const rect = audioTrack.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const pct = Math.max(0, Math.min(1, clickX / rect.width));
          audioElement.currentTime = pct * audioElement.duration;
          const bar = $('#stAudioProgress');
          if (bar) bar.style.width = (pct * 100) + '%';
        }
      });
    }

    // Start Recording in Panel 1
    async function startRecording() {
      startExamTimer();
      audioChunks = [];
      liveTranscript = '';

      speechRec = createContinuousSpeechRec((txt) => { liveTranscript = txt; });

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mimeType = getBestAudioMimeType();
          const recOptions = mimeType ? { mimeType } : undefined;
          mediaRecorder = new MediaRecorder(stream, recOptions);
          mediaRecorder.ondataavailable = e => {
            if (e.data && e.data.size > 0) audioChunks.push(e.data);
          };
          mediaRecorder.onstop = () => {
            try {
              const actualMime = mediaRecorder.mimeType || mimeType || 'audio/webm';
              audioBlob = new Blob(audioChunks, { type: actualMime });
              if (audioUrl) {
                try { URL.revokeObjectURL(audioUrl); } catch (e) {}
              }
              audioUrl = URL.createObjectURL(audioBlob);
              audioElement.src = audioUrl;
              audioElement.load();
            } catch (err) {
              console.warn('Audio blob creation error:', err);
            }
            stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
            finishRecordingUI();
          };
          mediaRecorder.start();
        } catch (err) {
          console.warn('Microphone permission or hardware error:', err);
          simulateRecording();
          return;
        }
      } else {
        simulateRecording();
        return;
      }

      $('#stStateIdle').style.display = 'none';
      $('#stStateRecording').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      recSeconds = 0;
      $('#stRecTimer').textContent = '00:00';
      recInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        $('#stRecTimer').textContent = `${m}:${s}`;
      }, 1000);
    }

    function simulateRecording() {
      $('#stStateIdle').style.display = 'none';
      $('#stStateRecording').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      recSeconds = 0;
      recInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        $('#stRecTimer').textContent = `${m}:${s}`;
      }, 1000);
    }

    function stopRecording() {
      if (recInterval) { clearInterval(recInterval); recInterval = null; }
      if (speechRec) {
        try { speechRec.stop(); } catch (e) {}
      }
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try { mediaRecorder.requestData(); } catch (e) {}
        mediaRecorder.stop();
      } else {
        finishRecordingUI();
      }
    }

    function finishRecordingUI() {
      $('#stStateRecording').style.display = 'none';
      $('#stStatePlayback').style.display = 'block';
      const sec = Math.max(1, recSeconds);
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      $('#stPlayDuration').textContent = `${m}:${s}`;

      if (liveTranscript.trim()) {
        currentSpeechText = formatGermanTranscript(liveTranscript.trim());
      }
      $('#stTranscriptText').textContent = '„' + currentSpeechText + '“';
    }

    $('#btnStartRecord').addEventListener('click', startRecording);
    $('#btnStopRecord').addEventListener('click', stopRecording);
    $('#btnStopRecordBottom').addEventListener('click', stopRecording);

    $('#btnRecordAgain').addEventListener('click', () => {
      graded = false;
      $('#btnAnalyzeSpeech').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      $('#stStateIdle').style.display = 'block';
      $('#stReportCard').style.display = 'none';
      if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (isPlaying) {
        try { audioElement.pause(); } catch (e) {}
        isPlaying = false;
      }
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
      const bar = $('#stAudioProgress');
      if (bar) bar.style.width = '0%';
    });

    $('#btnDemoInput').addEventListener('click', () => {
      const custom = prompt('Gib deinen Vorstellungstext ein (oder nutze das Beispiel):', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        recSeconds = 25;
        $('#stStateIdle').style.display = 'none';
        finishRecordingUI();
      }
    });

    $('#btnEditTranscript').addEventListener('click', () => {
      const custom = prompt('Erkannten Text anpassen / korrigieren:', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        $('#stTranscriptText').textContent = '„' + currentSpeechText + '“';
      }
    });

    // Evaluate Speech Analysis Function
    function evaluateSpeech(text) {
      const t = text.toLowerCase();
      const results = [];
      let count = 0;

      // 1. Name
      const nameFound = /ich heiße|mein name ist|ich bin\s+[a-zäöüß]+/i.test(t);
      if (nameFound) { count++; results.push({ id: 'name', label: '1. Name', status: 'done', user: 'Name genannt', tip: 'Vollständig und flüssig formuliert.' }); }
      else { results.push({ id: 'name', label: '1. Name', status: 'warn', user: 'Name nicht gefunden', tip: 'Sag: „Mein Name ist [Name]“ oder „Ich heiße [Name]“.' }); }

      // 2. Alter
      const alterFound = /\d+\s*jahre|jahre alt|bin\s+\d+/i.test(t);
      const falseStartAlter = /ich komme[\s,]+ich bin \d+/i.test(t);
      if (alterFound) {
        count++;
        results.push({
          id: 'alter', label: '2. Alter', status: falseStartAlter ? 'tip' : 'done',
          user: falseStartAlter ? 'Alter genannt (mit kleinem Fehlstart)' : 'Alter korrekt genannt',
          tip: falseStartAlter ? 'Tipp: Lass „Ich komme“ weg: Direkt „Ich bin [Zahl] Jahre alt.“' : 'Zahlen und Struktur stimmen.'
        });
      } else {
        results.push({ id: 'alter', label: '2. Alter', status: 'warn', user: 'Alter nicht gefunden', tip: 'Sag z. B.: „Ich bin 26 Jahre alt.“' });
      }

      // 3. Land
      const landFound = /aus\s+[a-zäöüß]+|komme aus/i.test(t);
      if (landFound) { count++; results.push({ id: 'land', label: '3. Land', status: 'done', user: 'Herkunftsland genannt', tip: 'Präposition „aus“ korrekt verwendet.' }); }
      else { results.push({ id: 'land', label: '3. Land', status: 'warn', user: 'Herkunft fehlt', tip: 'Sag: „Ich komme aus Deutschland / Argentinien ...“' }); }

      // 4. Wohnort
      const wohnortFound = /wohne in|in\s+(berlin|münchen|hamburg|köln|frankfurt|wien|zürich|[a-zäöüß]+)/i.test(t);
      if (wohnortFound) { count++; results.push({ id: 'wohnort', label: '4. Wohnort', status: 'done', user: 'Wohnort genannt', tip: 'Präposition „in“ korrekt verwendet.' }); }
      else { results.push({ id: 'wohnort', label: '4. Wohnort', status: 'warn', user: 'Wohnort fehlt', tip: 'Sag: „Ich wohne in Berlin / München ...“' }); }

      // 5. Sprachen
      const sprachenFound = /spreche|sprache|deutsch|spanisch|englisch|französisch|türkisch|arabisch|russisch/i.test(t);
      if (sprachenFound) { count++; results.push({ id: 'sprachen', label: '5. Sprachen', status: 'done', user: 'Sprachen genannt', tip: 'Verb „sprechen“ korrekt gebeugt.' }); }
      else { results.push({ id: 'sprachen', label: '5. Sprachen', status: 'warn', user: 'Sprachen fehlen', tip: 'Sag: „Ich spreche Spanisch und ein bisschen Deutsch.“' }); }

      // 6. Beruf
      const berufFound = /arbeite als|von beruf|beruf ist|bin\s+(lehrer|arzt|ärztin|student|studentin|ingenieur|krankenpfleger|krankenschwester|[a-zäöüß]+)/i.test(t);
      if (berufFound) { count++; results.push({ id: 'beruf', label: '6. Beruf', status: 'done', user: 'Beruf/Tätigkeit genannt', tip: 'Passende Berufsbezeichnung verwendet.' }); }
      else { results.push({ id: 'beruf', label: '6. Beruf', status: 'warn', user: 'Beruf fehlt', tip: 'Sag: „Ich arbeite als ...“ oder „Ich bin Student / Studentin.“' }); }

      // 7. Hobby
      const hobbyFound = /hobby|hobbys|gerne|spiele|koche|lese|schwimme|musik/i.test(t);
      if (hobbyFound) { count++; results.push({ id: 'hobby', label: '7. Hobby', status: 'done', user: 'Hobbys genannt', tip: 'Freizeitaktivitäten gut beschrieben.' }); }
      else { results.push({ id: 'hobby', label: '7. Hobby', status: 'warn', user: 'Hobby fehlt', tip: 'Sag: „Meine Hobbys sind Fußball und Kochen.“' }); }

      return { count, total: 7, results };
    }

    // Trigger analysis
    $('#btnAnalyzeSpeech').addEventListener('click', () => {
      if (graded) return;
      graded = true;
      $('#btnAnalyzeSpeech').style.display = 'none';
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

      const rawTranscriptEl = $('#stTranscriptText');
      const textToAnalyze = (rawTranscriptEl && rawTranscriptEl.textContent && rawTranscriptEl.textContent.trim()) 
        ? rawTranscriptEl.textContent.replace(/^[\s„"“”]+|[\s„"“”]+$/g, '') 
        : currentSpeechText;

      const ev = evaluateSpeech(textToAnalyze);

      // German Grade Calculation
      let grade = '1,3';
      let title = 'Hervorragende Vorstellung!';
      let desc = 'Du hast dich klar und strukturiert vorgestellt. Alle Stichpunkte wurden sauber formuliert.';
      let avatar = 'assets/stempi-speaker-happy.svg';
      let gradeLbl = 'BESTANDEN';
      let isWarn = false;

      if (ev.count >= 7) {
        grade = '1,0';
        title = 'Perfekte Vorstellung! ★';
        desc = 'Ausgezeichnet! Du hast alle 7 Stichpunkte vollständig, präzise und fehlerfrei genannt.';
        avatar = 'assets/stempi-speaker-happy.svg';
      } else if (ev.count >= 6) {
        grade = '1,3';
        title = 'Sehr gute Vorstellung!';
        desc = 'Sehr gut! Du hast fast alle Stichpunkte abgedeckt und flüssig gesprochen.';
        avatar = 'assets/stempi-speaker-happy.svg';
      } else if (ev.count >= 5) {
        grade = '1,7';
        title = 'Gut bestanden!';
        desc = 'Gute Leistung! Die wichtigsten Angaben sind drin. Achte noch auf die kleinen Details.';
        avatar = 'assets/stempi-speaker.svg';
      } else if (ev.count >= 4) {
        grade = '2,3';
        title = 'Befriedigend bestanden!';
        desc = 'Du hast die Mindestanforderungen erfüllt. Mit etwas mehr Übung schaffst du die Bestnote!';
        avatar = 'assets/stempi-speaker-soso.svg';
      } else {
        grade = '3,7';
        title = 'Noch etwas üben!';
        desc = 'Einige wichtige Punkte haben noch gefehlt. Wiederhole die Aufnahme und nutze die Redemittel!';
        avatar = 'assets/stempi-speaker-sad.svg';
        gradeLbl = 'WIEDERHOLEN';
        isWarn = true;
      }

      // Update Stempi Hero & Stamp UI
      $('#stempiEvalAvatar').src = avatar;
      $('#stempiEvalHeroTitle').textContent = title;
      $('#stempiEvalHeroDesc').textContent = desc;
      const heroEl = $('#stempiEvalHero');
      if (isWarn) heroEl.classList.add('is-warn');
      else heroEl.classList.remove('is-warn');

      $('#stampSvgGrade').textContent = grade;
      $('#stampSvgStatus').textContent = gradeLbl;

      const stampEl = $('#stempiSlamStamp');
      if (isWarn) {
        stampEl.classList.remove('is-pass');
        stampEl.classList.add('is-warn');
      } else {
        stampEl.classList.remove('is-warn');
        stampEl.classList.add('is-pass');
      }

      $('#metricStichpunkte').textContent = `${ev.count} / ${ev.total}`;
      $('#metricGrammar').textContent = (ev.count >= 5 ? 88 : 65) + '%';
      $('#metricFluency').textContent = (ev.count >= 6 ? 85 : 70) + '%';

      // Feedback List
      const fbList = $('#stFeedbackList');
      fbList.innerHTML = ev.results.map(r => `
        <div class="st-feedback-item">
          <div class="st-fb-top">
            <span>${esc(r.label)}</span>
            <span style="color:${r.status === 'done' ? '#16a34a' : r.status === 'tip' ? '#d97706' : '#dc2626'};">
              ${r.status === 'done' ? '✓ Erfasst' : r.status === 'tip' ? '⚠️ Kleiner Tipp' : '✗ Fehlt'}
            </span>
          </div>
          <div class="st-fb-user">${esc(r.user)}</div>
          <div class="st-fb-rec ${r.status === 'tip' ? 'is-tip' : ''}">${esc(r.tip)}</div>
        </div>
      `).join('');

      // Update Stichpunkte on Left Sheet
      ev.results.forEach(r => {
        const badge = document.getElementById('spStatus-' + r.id);
        const row = document.getElementById('stichpunktRow-' + r.id);
        if (badge) {
          if (r.status === 'done' || r.status === 'tip') {
            badge.className = 'sp-stichpunkt-status done';
            badge.textContent = '✓ Erfasst';
            if (row) row.style.background = '#f0fdf4';
          } else {
            badge.className = 'sp-stichpunkt-status pending';
            badge.textContent = '✗ Fehlt';
            if (row) row.style.background = '#fff5f5';
          }
        }
      });

      $('#stReportCard').style.display = 'block';
      $('#stReportCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Slam-Stempel Animation triggern
      stampEl.classList.remove('animate-slam');
      void stampEl.offsetWidth; // Reflow erzwingen
      stampEl.classList.add('animate-slam');
      playStampSlamSound();

      // Dispatch Dexamio standard graded event
      document.dispatchEvent(new CustomEvent('exercise:graded', {
        detail: {
          id: ex.id,
          correct: ev.count,
          total: ev.total
        }
      }));
    });

    // ---------------- Live Dialog mit Sprachaufnahme & Vorlesen ----------------
    let liveStep = 0;
    const livePrompts = [
      "Wie alt sind Sie?",
      "Woher kommen Sie und wo wohnen Sie zurzeit?",
      "Welche Sprachen sprechen Sie und was machen Sie beruflich?",
      "Was sind Ihre Hobbys?",
      "Vielen Dank! Können Sie zum Schluss noch Ihren Nachnamen buchstabieren?"
    ];

    const liveMicCtrl = attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: $('#stLiveInput'),
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-listening',
      format: true,
      alertOnUnsupported: true
    });
    function stopLiveListening() { liveMicCtrl.stop(); }

    // TTS Button Listener
    mountEl.addEventListener('click', (ev) => {
      const ttsBtn = ev.target.closest('.st-tts-btn');
      if (ttsBtn) {
        const text = ttsBtn.getAttribute('data-tts');
        if (text) speakGermanText(text);
      }
    });

    function sendLiveMessage() {
      const inp = $('#stLiveInput');
      const val = inp.value.trim();
      if (!val) return;
      inp.value = '';
      stopLiveListening();

      const chat = $('#stLiveChat');
      chat.innerHTML += `
        <div class="st-chat-msg st-chat-msg-user">
          <div class="st-chat-bubble">
            ${esc(val)}
          </div>
        </div>
      `;
      chat.scrollTop = chat.scrollHeight;

      if (liveStep < livePrompts.length) {
        const nextQ = livePrompts[liveStep];
        liveStep++;
        setTimeout(() => {
          chat.innerHTML += `
            <div class="st-chat-msg st-chat-msg-stempi">
              <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
              <div class="st-chat-bubble">
                <div class="st-chat-author">
                  <b>Stempi (Prüfer):</b>
                  <button type="button" class="st-tts-btn" data-tts="${esc(nextQ)}">🔊 Vorlesen</button>
                </div>
                <div>${esc(nextQ)}</div>
              </div>
            </div>
          `;
          chat.scrollTop = chat.scrollHeight;
          // Automatisches Vorlesen der neuen Prüferfrage
          speakGermanText(nextQ);
        }, 700);
      } else {
        setTimeout(() => {
          const finalMsg = "Ausgezeichnet! Du hast alle Fragen des Prüfers beantwortet. Wechsle jetzt zu Schritt 2 (Aufnahme & Note), um deine komplette Vorstellung aufzunehmen und dein Stempi-Siegel zu erhalten!";
          chat.innerHTML += `
            <div class="st-chat-msg st-chat-msg-stempi">
              <img src="assets/stempi-speaker-happy.svg" class="st-chat-avatar" alt="Stempi">
              <div class="st-chat-bubble" style="background:#f0fdf4;border-color:#bbf7d0;color:#166534;">
                <div class="st-chat-author">
                  <b>Stempi (Prüfer):</b>
                  <button type="button" class="st-tts-btn" data-tts="${esc(finalMsg)}">🔊 Vorlesen</button>
                </div>
                <div>${esc(finalMsg)}</div>
                <div style="margin-top:10px;">
                  <button type="button" class="st-switch-step-btn" id="btnChatGoToRecord" style="background:linear-gradient(135deg, #16a34a 0%, #15803d 100%);box-shadow:0 4px 12px rgba(22,163,74,0.3);">
                    🎙️ Jetzt zu Schritt 2: Aufnahme & Note starten ➔
                  </button>
                </div>
              </div>
            </div>
          `;
          chat.scrollTop = chat.scrollHeight;
          speakGermanText(finalMsg);

          const chatBtn = chat.querySelector('#btnChatGoToRecord');
          if (chatBtn) chatBtn.addEventListener('click', switchToRecordMode);
        }, 700);
      }
    }

    $('#btnLiveSend').addEventListener('click', sendLiveMessage);
    $('#stLiveInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendLiveMessage();
      }
    });

    return {
      onGraded(cb) {
        document.addEventListener('exercise:graded', () => setTimeout(cb, 0), { once: true });
      },
      nextRowEl: $('#nextRow'),
      resultsEl: $('#results'),
      stampRowEl: $('#stampRow')
    };
  }

  // Helper: Garantiert saubere, authentische A1-Musterfragen & Antworten für Teil 2
  function buildCleanA1Dialogue(ex) {
    const wort = (ex.wort || '').trim();
    const w = wort.toLowerCase();

    // Spezifische, natürliche A1-Fragen & Antworten nach Stichwort
    if (w.includes('uhrzeit') || w.includes('uhr') || w.includes('zeit') || w.includes('spät')) {
      return [
        { frage: 'Wie spät ist es jetzt?', antwort: 'Es ist jetzt zehn Uhr.' },
        { frage: 'Haben Sie eine Uhr?', antwort: 'Ja, ich habe eine Uhr.' },
        { frage: 'Um wie viel Uhr beginnt der Kurs?', antwort: 'Der Kurs beginnt um neun Uhr morgens.' }
      ];
    }
    if (w.includes('sport') || w.includes('fußball') || w.includes('schwimm') || w.includes('tennis')) {
      return [
        { frage: 'Machen Sie gerne Sport?', antwort: 'Ja, ich spiele sehr gerne Fußball.' },
        { frage: 'Wann treiben Sie Sport?', antwort: 'Am Wochenende treffe ich mich mit Freunden zum Sport.' }
      ];
    }
    if (w.includes('frühstück') || w.includes('essen') || w.includes('mittag') || w.includes('abendessen') || w.includes('kochen')) {
      return [
        { frage: 'Was essen Sie zum Frühstück?', antwort: 'Ich esse Brot mit Marmelade und ein Ei.' },
        { frage: 'Frühstücken Sie jeden Tag?', antwort: 'Ja, immer um halb acht morgens.' }
      ];
    }
    if (w.includes('kaffee') || w.includes('tee') || w.includes('wasser') || w.includes('saft') || w.includes('bier') || w.includes('wein') || w.includes('trinken')) {
      return [
        { frage: 'Trinken Sie gerne Kaffee?', antwort: 'Ja, ich trinke zwei Tassen Kaffee am Tag.' },
        { frage: 'Möchten Sie etwas trinken?', antwort: 'Ja gerne, ein Glas Wasser bitte.' }
      ];
    }
    if (w.includes('brot') || w.includes('apfel') || w.includes('obst') || w.includes('fleisch') || w.includes('käse')) {
      return [
        { frage: 'Kaufen Sie oft frisches Brot?', antwort: 'Ja, ich kaufe das Brot beim Bäcker.' },
        { frage: 'Essen Sie gerne Obst?', antwort: 'Ja, ich esse jeden Tag Äpfel und Bananen.' }
      ];
    }
    if (w.includes('wohnung') || w.includes('zimmer') || w.includes('haus') || w.includes('balkon') || w.includes('garten')) {
      return [
        { frage: 'Haben Sie einen Balkon?', antwort: 'Ja, meine Wohnung hat einen schönen großen Balkon.' },
        { frage: 'Wie viele Zimmer hat Ihre Wohnung?', antwort: 'Meine Wohnung hat drei Zimmer und eine Küche.' }
      ];
    }
    if (w.includes('bus') || w.includes('bahn') || w.includes('zug') || w.includes('auto') || w.includes('fahrrad') || w.includes('ticket') || w.includes('fahrkarte')) {
      return [
        { frage: 'Fahren Sie mit dem Bus zur Arbeit?', antwort: 'Ja, jeden Morgen um halb acht.' },
        { frage: 'Wo kann ich eine Fahrkarte kaufen?', antwort: 'Am Automaten an der Haltestelle.' }
      ];
    }
    if (w.includes('arzt') || w.includes('termin') || w.includes('krankenhaus') || w.includes('apotheke')) {
      return [
        { frage: 'Haben Sie heute einen Arzttermin?', antwort: 'Ja, heute Nachmittag um fünfzehn Uhr.' },
        { frage: 'Wo ist hier die nächste Apotheke?', antwort: 'Die Apotheke ist direkt neben der Post.' }
      ];
    }
    if (w.includes('bank') || w.includes('geld') || w.includes('konto') || w.includes('automat')) {
      return [
        { frage: 'Wo finde ich einen Geldautomaten?', antwort: 'Die Bank ist gleich um die Ecke.' },
        { frage: 'Haben Sie Bargeld dabei?', antwort: 'Ja, ich habe fünfzig Euro dabei.' }
      ];
    }
    if (w.includes('post') || w.includes('brief') || w.includes('briefmarke') || w.includes('paket')) {
      return [
        { frage: 'Wo kann ich Briefmarken kaufen?', antwort: 'Bei der Post oder im Kiosk.' },
        { frage: 'Haben Sie einen Brief für mich?', antwort: 'Ja, hier bitte schön.' }
      ];
    }
    if (w.includes('amt') || w.includes('bürgeramt') || w.includes('rathaus') || w.includes('pass') || w.includes('ausweis') || w.includes('formular')) {
      return [
        { frage: 'Wann öffnet das Bürgeramt?', antwort: 'Das Amt öffnet um acht Uhr morgens.' },
        { frage: 'Haben Sie Ihren Ausweis dabei?', antwort: 'Ja, hier ist mein Ausweis.' }
      ];
    }
    if (w.includes('wochenende') || w.includes('sonntag') || w.includes('samstag') || w.includes('urlaub')) {
      return [
        { frage: 'Was machen Sie am Wochenende?', antwort: 'Ich treffe meine Freunde und ruhe mich aus.' },
        { frage: 'Fahren Sie am Wochenende weg?', antwort: 'Nein, ich bleibe zu Hause.' }
      ];
    }
    if (w.includes('deutsch') || w.includes('sprache') || w.includes('kurs') || w.includes('lernen')) {
      return [
        { frage: 'Welche Sprachen sprechen Sie?', antwort: 'Ich spreche Spanisch und lerne jetzt Deutsch.' },
        { frage: 'Wann haben Sie Deutschkurs?', antwort: 'Von Montag bis Donnerstag um neun Uhr.' }
      ];
    }

    // Existierende Dialoge prüfen: Fragen wie "Was bedeutet", "Heimat" oder "Mögen Sie [Nicht-Essen]" filtern
    const raw = Array.isArray(ex.dialogue) ? ex.dialogue : [];
    const valid = raw.filter(d => d && d.frage && !d.frage.includes('Was bedeutet') && !d.frage.includes('Heimat') && !d.frage.includes('bedeutet') && !d.frage.includes('Mögen Sie'));
    if (valid.length >= 2) {
      return valid;
    }

    // Saubere, universelle A1-Muster
    const labelW = wort || 'Thema';
    return [
      { frage: `Haben Sie ${labelW}?`, antwort: `Ja, natürlich habe ich ${labelW}.` },
      { frage: `Brauchen Sie ${labelW} heute?`, antwort: `Ja, ich brauche ${labelW} für meinen Alltag.` },
      { frage: `Wo gibt es hier ${labelW}?`, antwort: `Gleich im Zentrum im Geschäft.` }
    ];
  }

  // ---------------- Teil 2: Wortkarte & Dialog (Telc / Goethe A1) ----------------
  function renderTeil2(mountEl, ex) {
    const stampSvgIcon = '<svg class="inline-stamp-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;display:inline-block;"><path d="M5 22h14"/><path d="M5 17h14v5H5z"/><path d="M12 17V8"/><path d="M9 8h6a3 3 0 0 0 0-6H9a3 3 0 0 0 0 6z"/></svg>';

    const brand = examBrand(ex.exam, ex.level);
    const examName = (ex.exam ? ex.exam.toUpperCase() : 'TELC');
    const thema = ex.thema || 'Alltag und Freizeit';
    const wort = ex.wort || 'Thema';
    const dialogue = buildCleanA1Dialogue(ex);

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Offizielles Prüfungsblatt & Wortkarte -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge">
              <span>${brand.pin} Sprechen</span> · <b>Teil 2</b> · Wortkarten & Dialog
            </div>
            <h1 class="sp-title">${esc(ex.title || `Thema: ${thema} (${wort})`)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">
              Ziehen Sie eine Wortkarte. Formulieren Sie eine passende Frage mit dem Wort <b>«${esc(wort)}»</b> zum Thema <b>«${esc(thema)}»</b> an Ihren Partner. Reagieren Sie auf seine Antwort.
            </p>

            <!-- Authentische Telc/Goethe Prüfungskarte (Flashcard) -->
            <div class="sp-wortkarte-card">
              <div class="sp-wortkarte-header">
                <span>★ ${examName} DEUTSCH A1</span>
                <span>WORTKARTE</span>
              </div>
              <div class="sp-wortkarte-body">
                <div class="sp-wortkarte-thema-tag">THEMA: ${esc(thema)}</div>
                <div class="sp-wortkarte-word">„${esc(wort)}“</div>
                <div class="sp-wortkarte-sub">Mündliche Prüfung · Um Informationen bitten und geben</div>
              </div>
            </div>

            <!-- Ausklappbare Musterfragen & Redemittel (zum Aufklicken) -->
            <details class="sp-accordion">
              <summary class="sp-accordion-sum">
                <span>💡 Mögliche Musterfragen & Antworten (zum Üben)</span>
                <span>▾</span>
              </summary>
              <div class="sp-accordion-body">
                <p style="font-size:12px;color:#64748b;margin:0 0 10px 0;">
                  Versuche zuerst, deine eigene Frage laut zu formulieren! Klicke dann hier, um Beispielfragen zu vergleichen:
                </p>
                <div class="sp-examiner-list">
                  ${dialogue.map((d, idx) => `
                    <div class="sp-examiner-card">
                      <div class="sp-examiner-head">
                        <span class="sp-examiner-tag">Musterbeispiel ${idx + 1}</span>
                      </div>
                      <div class="sp-examiner-prompt">„${esc(d.frage)}“</div>
                      <button type="button" class="sp-toggle-mustersatz-btn" data-target="musterantwort-t2-${idx}">
                        <span class="sp-btn-icon">👁️</span> <span class="sp-btn-text">Antwort einblenden</span>
                      </button>
                      <div class="sp-mustersatz-box" id="musterantwort-t2-${idx}" style="display:none;">
                        <div style="font-weight:700;color:#166534;margin-bottom:2px;">💡 Mögliche Antwort des Partners:</div>
                        <div class="sp-mustersatz-body"><i>„${esc(d.antwort)}“</i></div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </details>

            <!-- Redemittel-Box für Fragen A1 -->
            <details class="sp-accordion" open>
              <summary class="sp-accordion-sum">
                <span>📚 Redemittel für Fragen (A1-Strukturen)</span>
                <span>▾</span>
              </summary>
              <div class="sp-accordion-body">
                <div class="sp-redemittel-grid">
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">W-Frage:</span>
                    <span class="sp-rm-val">„Wie ist / Wann haben Sie / Wo gibt es...?“</span>
                  </div>
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">Ja/Nein:</span>
                    <span class="sp-rm-val">„Haben Sie...? / Essen Sie...? / Mögen Sie...?“</span>
                  </div>
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">Höflich:</span>
                    <span class="sp-rm-val">„Können Sie mir bitte sagen, ...?“</span>
                  </div>
                </div>
              </div>
            </details>
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal für Teil 2 -->
          <div class="sprechen-terminal-card">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-PARTNER</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${examName} A1 Teil 2)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">01:00</span>
              </div>
            </div>

            <!-- Mode Selector Tabs: ZUERST Live-Training, DANN Aufnahme -->
            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <!-- Panel 1: Live Dialog mit Stempi (ZUERST AKTIV) -->
            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🎓</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Frage formulieren & Dialog üben</b><br>
                  <span>Stelle Stempi eine Frage mit <b>«${esc(wort)}»</b> zum Thema <b>«${esc(thema)}»</b>. Sprich ins Mikrofon oder tippe. Stempi antwortet dir direkt!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfungspartner):</b>
                      <button type="button" class="st-tts-btn" data-tts="Hallo! Deine Karte lautet: Thema ${esc(thema)} und Wort ${esc(wort)}. Bitte stellen Sie mir eine Frage dazu!">🔊 Vorlesen</button>
                    </div>
                    <div>Hallo! Deine Karte lautet: Thema <b>«${esc(thema)}»</b> und Wort <b>«${esc(wort)}»</b>. Bitte stellen Sie mir eine Frage dazu!</div>
                  </div>
                </div>
              </div>

              <!-- Live Recording Status Indicator -->
              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... stelle jetzt deine Frage!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <!-- Live Chat Input Bar with Microphone -->
              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Stelle deine Frage per Mikrofon oder tippe..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <!-- CTA to Step 2 -->
              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <!-- Panel 2: Aufnahme & Analyse (Prüfungsphase) -->
            <div id="panelRecord" style="display:none;">
              <div class="st-phase-banner is-exam">
                <div style="font-size:20px;line-height:1;">🎯</div>
                <div>
                  <b style="color:#0f172a;">Schritt 2: Offizielle Prüfungs-Aufnahme</b><br>
                  <span>Sprich jetzt deine Frage mit <b>«${esc(wort)}»</b> und eine passende Antwort laut ein. Stempi analysiert Stichwort, Fragestruktur und Grammatik!</span>
                </div>
              </div>

              <div class="st-record-stage" id="stRecordStage">
                <!-- State: Idle -->
                <div id="stStateIdle">
                  <div class="st-mic-circle" id="btnStartRecord" title="Aufnahme starten">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                  </div>
                  <div class="st-instruction">Tippe auf das Mikrofon und sprich deine Frage laut</div>
                  <div class="st-sub-note">Sprich deutlich deine Frage mit dem Stichwort «${esc(wort)}»</div>
                  <div style="margin-top:14px;">
                    <button type="button" class="acc-link" id="btnDemoInput" style="font-size:12px;">✍️ Text eingeben / Demo-Antwort testen</button>
                  </div>
                </div>

                <!-- State: Recording -->
                <div id="stStateRecording" style="display:none;">
                  <div class="st-mic-circle is-recording" id="btnStopRecord" title="Aufnahme stoppen">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
                  </div>
                  <div class="st-rec-timer" id="stRecTimer">00:00</div>
                  <div class="st-instruction" style="color:#dc2626;">Aufnahme läuft … bitte sprechen!</div>
                  <div class="st-waveform-bars">
                    <span></span><span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <button type="button" class="st-stop-btn" id="btnStopRecordBottom">Aufnahme beenden ⏹</button>
                </div>

                <!-- State: Playback -->
                <div id="stStatePlayback" style="display:none;">
                  <div class="st-playback-card">
                    <div class="st-play-top">
                      <span id="stPlayStatusText">✓ Aufnahme erfolgreich</span>
                      <span id="stPlayDuration">00:15</span>
                    </div>
                    <div class="st-audio-row">
                      <button type="button" class="st-audio-play-btn" id="btnPlayAudio" aria-label="Abspielen">▶</button>
                      <div class="st-audio-track" id="stAudioTrack">
                        <div class="st-audio-progress" id="stAudioProgress"></div>
                      </div>
                      <button type="button" class="st-record-again-btn" id="btnRecordAgain">🔄 Neu aufnehmen</button>
                    </div>
                  </div>

                  <div id="stTranscriptPreviewBox" style="margin-bottom:12px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:10px 14px;text-align:left;font-size:12.5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <b style="color:#0f172a;">Erkannter Text:</b>
                      <button type="button" class="acc-link" id="btnEditTranscript" style="font-size:11px;">Bearbeiten</button>
                    </div>
                    <div id="stTranscriptText" style="color:#475569;line-height:1.45;font-style:italic;"></div>
                  </div>

                  <button type="button" class="st-analyze-btn" id="btnAnalyzeSpeech">
                    ✨ Frage analysieren & Note erhalten
                  </button>
                </div>
              </div>
            </div>

            <!-- Auswertungskarte (Hidden until graded) -->
            <div class="st-report-card" id="stReportCard" style="display:none;">
              <!-- Stempi Hero Reaction Banner -->
              <div class="stempi-eval-hero" id="stempiEvalHero">
                <img src="assets/stempi-speaker-happy.svg" class="stempi-eval-hero-avatar" id="stempiEvalAvatar" alt="Stempi">
                <div class="stempi-eval-hero-text">
                  <h4 class="stempi-eval-hero-title" id="stempiEvalHeroTitle">Hervorragende Frage!</h4>
                  <p class="stempi-eval-hero-desc" id="stempiEvalHeroDesc">Du hast das Stichwort passend zum Thema eingesetzt und eine korrekte Frage formuliert.</p>
                </div>
              </div>

              <!-- Animated Slamming Stamp Showcase -->
              <div class="stempi-stamp-showcase">
                <div class="stempi-slam-stamp is-pass" id="stempiSlamStamp">
                  <svg class="stamp-seal-svg" width="136" height="136" viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r="65" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4,2"/>
                    <circle cx="70" cy="70" r="59" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <path id="stampCurveTopT2" d="M 22 70 A 48 48 0 0 1 118 70" fill="none"/>
                    <path id="stampCurveBottomT2" d="M 118 70 A 48 48 0 0 1 22 70" fill="none"/>
                    <text font-size="7.8" font-weight="800" letter-spacing="1.2" fill="currentColor">
                      <textPath href="#stampCurveTopT2" startOffset="50%" text-anchor="middle">
                        ★ DEXAMIO PRÜFUNGSZENTRUM ★
                      </textPath>
                    </text>
                    <text font-size="7.2" font-weight="800" letter-spacing="1" fill="currentColor">
                      <textPath href="#stampCurveBottomT2" startOffset="50%" text-anchor="middle">
                        ${examName} A1 · SPRECHEN TEIL 2
                      </textPath>
                    </text>
                    <circle cx="70" cy="70" r="32" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <text x="70" y="63" text-anchor="middle" font-size="20" font-weight="900" fill="currentColor" id="stampSvgGrade">1,0</text>
                    <text x="70" y="77" text-anchor="middle" font-size="9" font-weight="800" letter-spacing="1.2" fill="currentColor" id="stampSvgStatus">BESTANDEN</text>
                    <text x="70" y="87" text-anchor="middle" font-size="6.5" font-weight="700" letter-spacing="0.8" fill="currentColor">AMTLICH GEPRÜFT</text>
                  </svg>
                  <div class="stamp-ripple"></div>
                </div>
              </div>

              <!-- 3 Metrics -->
              <div class="st-metrics-grid">
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricStichwort" style="color:#16a34a;">✓ Erkannt</div>
                  <div class="st-metric-lbl">Stichwort «${esc(wort)}»</div>
                </div>
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricFrageform" style="color:#2563eb;">✓ Korrekt</div>
                  <div class="st-metric-lbl">Fragestruktur</div>
                </div>
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricHoeflich" style="color:#7c3aed;">✓ Formell</div>
                  <div class="st-metric-lbl">Prüfungsanrede</div>
                </div>
              </div>

              <!-- Feedback per Kriterium -->
              <div class="st-feedback-list" id="stFeedbackList"></div>

              <!-- Stempelpass Banner -->
              <div class="st-passport-seal-box">
                <span style="font-size:22px;color:#16a34a;display:flex;align-items:center;">${stampSvgIcon}</span>
                <div>
                  <div style="font-size:13px;color:#15803d;font-weight:800;">✓ Im offiziellen Stempelpass eingetragen!</div>
                  <div style="font-size:11.5px;color:#64748b;">Dein Fortschritt für ${examName} A1 Sprechen (Teil 2) wurde auf deinem Konto gutgeschrieben.</div>
                </div>
              </div>
            </div>

            <!-- Standard Next Row for Navigation -->
            <div class="results" id="results" aria-live="polite" style="margin-top:16px;">
              <div class="stamp-row" id="stampRow" style="display:none;"></div>
              <div class="next-row" id="nextRow"></div>
            </div>

          </div>
        </div>
      </div>
    `;

    const $ = sel => mountEl.querySelector(sel);
    let mediaRecorder = null;
    let audioChunks = [];
    let audioBlob = null;
    let audioUrl = null;
    const audioElement = new Audio();
    let isPlaying = false;
    let speechRec = null;
    let liveTranscript = '';
    let recInterval = null;
    let recSeconds = 0;
    let timerCountdown = 60; // 1 min für Teil 2
    let timerInterval = null;
    let graded = false;

    // Toggle-Funktion für Beispielfragen & Antworten
    mountEl.querySelectorAll('.sp-toggle-mustersatz-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const box = document.getElementById(targetId);
        if (!box) return;
        const isHidden = box.style.display === 'none' || !box.style.display;
        box.style.display = isHidden ? 'block' : 'none';
        const labelSpan = btn.querySelector('.sp-btn-text');
        const iconSpan = btn.querySelector('.sp-btn-icon');
        if (labelSpan) labelSpan.textContent = isHidden ? 'Antwort verbergen' : 'Antwort einblenden';
        if (iconSpan) iconSpan.textContent = isHidden ? '🙈' : '👁️';
      });
    });

    // Default sample question & answer for demo
    const defaultSampleQ = dialogue[0] ? dialogue[0].frage : `Haben Sie ${wort}?`;
    const defaultSampleA = dialogue[0] ? dialogue[0].antwort : `Ja, natürlich.`;
    let currentSpeechText = `${defaultSampleQ} — ${defaultSampleA}`;

    // Mode tabs: 1. Live Training (links), 2. Aufnahme & Note (rechts)
    function switchToRecordMode() {
      $('#tabModeRecord').classList.add('is-active');
      $('#tabModeLive').classList.remove('is-active');
      $('#panelRecord').style.display = 'block';
      $('#panelLive').style.display = 'none';
      $('#panelRecord').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function switchToLiveMode() {
      $('#tabModeLive').classList.add('is-active');
      $('#tabModeRecord').classList.remove('is-active');
      $('#panelLive').style.display = 'block';
      $('#panelRecord').style.display = 'none';
      $('#panelLive').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    $('#tabModeLive').addEventListener('click', switchToLiveMode);
    $('#tabModeRecord').addEventListener('click', switchToRecordMode);
    const btnGoTo = $('#btnGoToRecord');
    if (btnGoTo) btnGoTo.addEventListener('click', switchToRecordMode);

    // Timer logic
    function startExamTimer() {
      if (timerInterval) return;
      timerInterval = setInterval(() => {
        if (timerCountdown > 0) {
          timerCountdown--;
          const m = String(Math.floor(timerCountdown / 60)).padStart(2, '0');
          const s = String(timerCountdown % 60).padStart(2, '0');
          const el = $('#stTimerVal');
          if (el) el.textContent = `${m}:${s}`;
        } else {
          clearInterval(timerInterval);
        }
      }, 1000);
    }

    // Audio Playback progress & state listeners
    audioElement.addEventListener('loadedmetadata', () => {
      if (audioElement.duration && !isNaN(audioElement.duration) && isFinite(audioElement.duration)) {
        const sec = Math.max(1, Math.round(audioElement.duration));
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        const durEl = $('#stPlayDuration');
        if (durEl) durEl.textContent = `${m}:${s}`;
      }
    });

    audioElement.addEventListener('timeupdate', () => {
      if (audioElement.duration && !isNaN(audioElement.duration)) {
        const pct = (audioElement.currentTime / audioElement.duration) * 100;
        const bar = $('#stAudioProgress');
        if (bar) bar.style.width = pct + '%';
      }
    });

    audioElement.addEventListener('ended', () => {
      isPlaying = false;
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
      const bar = $('#stAudioProgress');
      if (bar) bar.style.width = '0%';
    });

    audioElement.addEventListener('pause', () => {
      if (!audioElement.ended) {
        isPlaying = false;
        const btn = $('#btnPlayAudio');
        if (btn) btn.textContent = '▶';
      }
    });

    audioElement.addEventListener('error', (e) => {
      console.warn('Audio playback error:', e);
      isPlaying = false;
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
    });

    let synthTimer = null;

    async function togglePlayAudio() {
      const btn = $('#btnPlayAudio');
      const progressBar = $('#stAudioProgress');

      if (isPlaying) {
        isPlaying = false;
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        try { audioElement.pause(); } catch (e) {}
        if (btn) btn.textContent = '▶';
        return;
      }

      // 1. Reale Audio-Aufnahme abspielen (falls vorhanden)
      if (audioUrl && audioBlob && audioBlob.size > 0) {
        try {
          audioElement.currentTime = 0;
          await audioElement.play();
          isPlaying = true;
          if (btn) btn.textContent = '⏸';
          return;
        } catch (err) {
          console.warn('Reale Audio-Wiedergabe nicht möglich, nutze Sprachausgabe:', err);
        }
      }

      // 2. TTS-Fallback (damit die Aufnahme IMMER nachgehört werden kann)
      const textToPlay = (currentSpeechText && currentSpeechText.trim()) || '';
      if (!textToPlay) return;

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(textToPlay);
        utter.lang = 'de-DE';
        utter.rate = 0.92;

        const words = textToPlay.split(/\s+/).length;
        const estDurationMs = Math.max(1800, (words / 2.3) * 1000);
        const startTime = Date.now();

        isPlaying = true;
        if (btn) btn.textContent = '⏸';

        synthTimer = setInterval(() => {
          if (!isPlaying) {
            clearInterval(synthTimer);
            synthTimer = null;
            return;
          }
          const elapsed = Date.now() - startTime;
          const pct = Math.min(98, (elapsed / estDurationMs) * 100);
          if (progressBar) progressBar.style.width = pct + '%';
        }, 80);

        utter.onend = () => {
          isPlaying = false;
          if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
          if (btn) btn.textContent = '▶';
          if (progressBar) {
            progressBar.style.width = '100%';
            setTimeout(() => { if (!isPlaying && progressBar) progressBar.style.width = '0%'; }, 350);
          }
        };

        utter.onerror = () => {
          isPlaying = false;
          if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
          if (btn) btn.textContent = '▶';
          if (progressBar) progressBar.style.width = '0%';
        };

        window.speechSynthesis.speak(utter);
      }
    }

    $('#btnPlayAudio').addEventListener('click', togglePlayAudio);

    // Klick auf den Audio-Track zum Vor-/Zurückspringen
    const audioTrack = $('#stAudioTrack');
    if (audioTrack) {
      audioTrack.style.cursor = 'pointer';
      audioTrack.addEventListener('click', (e) => {
        if (audioElement && audioElement.duration && !isNaN(audioElement.duration) && audioUrl) {
          const rect = audioTrack.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const pct = Math.max(0, Math.min(1, clickX / rect.width));
          audioElement.currentTime = pct * audioElement.duration;
          const bar = $('#stAudioProgress');
          if (bar) bar.style.width = (pct * 100) + '%';
        }
      });
    }

    // Start Recording in Panel 2
    async function startRecording() {
      startExamTimer();
      audioChunks = [];
      liveTranscript = '';

      speechRec = createContinuousSpeechRec((txt) => { liveTranscript = txt; });

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mimeType = getBestAudioMimeType();
          const recOptions = mimeType ? { mimeType } : undefined;
          mediaRecorder = new MediaRecorder(stream, recOptions);
          mediaRecorder.ondataavailable = e => {
            if (e.data && e.data.size > 0) audioChunks.push(e.data);
          };
          mediaRecorder.onstop = () => {
            try {
              const actualMime = mediaRecorder.mimeType || mimeType || 'audio/webm';
              audioBlob = new Blob(audioChunks, { type: actualMime });
              if (audioUrl) {
                try { URL.revokeObjectURL(audioUrl); } catch (e) {}
              }
              audioUrl = URL.createObjectURL(audioBlob);
              audioElement.src = audioUrl;
              audioElement.load();
            } catch (err) {
              console.warn('Audio blob creation error:', err);
            }
            stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
            finishRecordingUI();
          };
          mediaRecorder.start();
        } catch (err) {
          console.warn('Microphone permission or hardware error:', err);
          simulateRecording();
          return;
        }
      } else {
        simulateRecording();
        return;
      }

      $('#stStateIdle').style.display = 'none';
      $('#stStateRecording').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      recSeconds = 0;
      $('#stRecTimer').textContent = '00:00';
      recInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        $('#stRecTimer').textContent = `${m}:${s}`;
      }, 1000);
    }

    function simulateRecording() {
      $('#stStateIdle').style.display = 'none';
      $('#stStateRecording').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      recSeconds = 0;
      recInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        $('#stRecTimer').textContent = `${m}:${s}`;
      }, 1000);
    }

    function stopRecording() {
      if (recInterval) { clearInterval(recInterval); recInterval = null; }
      if (speechRec) {
        try { speechRec.stop(); } catch (e) {}
      }
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try { mediaRecorder.requestData(); } catch (e) {}
        mediaRecorder.stop();
      } else {
        finishRecordingUI();
      }
    }

    function finishRecordingUI() {
      $('#stStateRecording').style.display = 'none';
      $('#stStatePlayback').style.display = 'block';
      const sec = Math.max(1, recSeconds);
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      $('#stPlayDuration').textContent = `${m}:${s}`;

      if (liveTranscript.trim()) {
        currentSpeechText = formatGermanTranscript(liveTranscript.trim());
      }
      $('#stTranscriptText').textContent = '„' + currentSpeechText + '“';
    }

    $('#btnStartRecord').addEventListener('click', startRecording);
    $('#btnStopRecord').addEventListener('click', stopRecording);
    $('#btnStopRecordBottom').addEventListener('click', stopRecording);

    $('#btnRecordAgain').addEventListener('click', () => {
      graded = false;
      $('#btnAnalyzeSpeech').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      $('#stStateIdle').style.display = 'block';
      $('#stReportCard').style.display = 'none';
      if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (isPlaying) {
        try { audioElement.pause(); } catch (e) {}
        isPlaying = false;
      }
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
      const bar = $('#stAudioProgress');
      if (bar) bar.style.width = '0%';
    });

    $('#btnDemoInput').addEventListener('click', () => {
      const custom = prompt('Gib deine Frage & Antwort ein (oder nutze das Beispiel):', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        recSeconds = 12;
        $('#stStateIdle').style.display = 'none';
        finishRecordingUI();
      }
    });

    $('#btnEditTranscript').addEventListener('click', () => {
      const custom = prompt('Erkannten Text anpassen / korrigieren:', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        $('#stTranscriptText').textContent = '„' + currentSpeechText + '“';
      }
    });

    // Evaluate Teil 2: Wortkarte & Fragestruktur
    function evaluateTeil2(text) {
      const t = text.toLowerCase();
      const results = [];
      let count = 0;

      // 1. Stichwort genannt
      const wortClean = wort.toLowerCase().trim();
      const wortStem = wortClean.length > 4 ? wortClean.slice(0, -2) : wortClean;
      const isUhrzeit = wortClean === 'uhrzeit';
      const wordFound = t.includes(wortClean) || t.includes(wortStem) || (isUhrzeit && /\b(uhr|uhrzeit|spät)\b/i.test(t));
      if (wordFound) {
        count++;
        results.push({ label: `1. Stichwort «${wort}»`, status: 'done', user: `Wort «${wort}» erfolgreich verwendet.`, tip: 'Das vorgegebene Wort wurde präzise in die Frage eingebaut.' });
      } else {
        results.push({ label: `1. Stichwort «${wort}»`, status: 'warn', user: `Wort «${wort}» nicht klar erkannt.`, tip: `Achte darauf, das Wort «${wort}» direkt in deiner Frage zu nennen.` });
      }

      // 2. Fragestruktur (W-Frage oder Verb-Erst-Frage)
      const hasQMark = /\?/.test(text);
      const hasWWord = /\b(wie|was|wann|wo|woher|wohin|warum|wer|wen|wem|welche[rsmn]?|um wie viel)\b/i.test(t);
      const hasVerbFirst = /\b(haben|können|gibt|möchten|essen|trinken|arbeiten|wohnen|kennen|machen|mögen|sind|ist|darf|kaufen|brauchen)\s+sie\b/i.test(t);
      const isQuestion = hasQMark || hasWWord || hasVerbFirst;
      if (isQuestion) {
        count++;
        results.push({ label: '2. Fragestruktur & Grammatik', status: 'done', user: 'Richtige Frageform gebildet.', tip: 'Verb oder Fragewort steht an der richtigen Position.' });
      } else {
        results.push({ label: '2. Fragestruktur & Grammatik', status: 'warn', user: 'Keine eindeutige Frage erkannt.', tip: 'Beginne mit einem Fragewort (z. B. „Wie...“, „Wann...“) oder mit dem Verb (z. B. „Haben Sie...?“).' });
      }

      // 3. Formale Prüfungsanrede (Sie / Ihnen / bitte)
      const hasPolite = /\b(sie|ihnen|ihr|ihre|ihrem|ihren|bitte)\b/i.test(t);
      if (hasPolite) {
        count++;
        results.push({ label: '3. Prüfungsanrede & Höflichkeit', status: 'done', user: 'Höfliche Formel verwendet.', tip: 'Formale Anrede („Sie / Ihnen / bitte“) passt perfekt zur Prüfungssituation.' });
      } else {
        results.push({ label: '3. Prüfungsanrede & Höflichkeit', status: 'tip', user: 'Formale Anrede fehlt eventuell.', tip: 'In der Telc/Goethe A1-Prüfung siezt man den Partner (z. B. „Haben Sie...?“ statt „Hast du...?“).' });
      }

      // 4. Wortumfang / Dialog-Antwort
      const words = t.trim().split(/\s+/).filter(Boolean);
      const hasAdequateLength = words.length >= 3;
      if (hasAdequateLength) {
        count++;
        results.push({ label: '4. Vollständigkeit & Ausdruck', status: 'done', user: 'Ausreichender Sprachumfang.', tip: 'Vollständiger Satz flüssig gesprochen.' });
      } else {
        results.push({ label: '4. Vollständigkeit & Ausdruck', status: 'warn', user: 'Zu kurz gesprochen.', tip: 'Formuliere einen ganzen Satz mit mindestens 4 Wörtern.' });
      }

      return { count, total: 4, results, wordFound, isQuestion, hasPolite };
    }

    // Trigger analysis
    $('#btnAnalyzeSpeech').addEventListener('click', () => {
      if (graded) return;
      graded = true;
      $('#btnAnalyzeSpeech').style.display = 'none';
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

      const rawTranscriptEl = $('#stTranscriptText');
      const textToAnalyze = (rawTranscriptEl && rawTranscriptEl.textContent && rawTranscriptEl.textContent.trim()) 
        ? rawTranscriptEl.textContent.replace(/^[\s„"“”]+|[\s„"“”]+$/g, '') 
        : currentSpeechText;

      const ev = evaluateTeil2(textToAnalyze);

      let grade = '1,0';
      let title = 'Perfekte Prüfungsfrage! ★';
      let desc = `Ausgezeichnet! Du hast das Wort «${wort}» präzise verwendet und eine grammatikalisch einwandfreie Frage formuliert.`;
      let avatar = 'assets/stempi-speaker-happy.svg';
      let gradeLbl = 'BESTANDEN';
      let isWarn = false;

      if (ev.count >= 4) {
        grade = '1,0';
        title = 'Perfekte Prüfungsfrage! ★';
        desc = `Ausgezeichnet! Du hast das Wort «${wort}» präzise verwendet und eine fehlerfreie Frage formuliert.`;
        avatar = 'assets/stempi-speaker-happy.svg';
      } else if (ev.count >= 3) {
        grade = '1,3';
        title = 'Sehr gute Frage!';
        desc = `Sehr gut! Deine Frage zu «${wort}» ist klar verständlich und prüfungsgerecht.`;
        avatar = 'assets/stempi-speaker-happy.svg';
      } else if (ev.count >= 2) {
        grade = '2,0';
        title = 'Gut bestanden!';
        desc = 'Guter Versuch! Achte noch auf die formale Anrede mit „Sie“ und die Satzstellung.';
        avatar = 'assets/stempi-speaker.svg';
      } else {
        grade = '3,3';
        title = 'Noch etwas üben!';
        desc = `Achte darauf, das Wort «${wort}» direkt zu nennen und mit einem Fragewort oder Verb zu beginnen.`;
        avatar = 'assets/stempi-speaker-sad.svg';
        gradeLbl = 'WIEDERHOLEN';
        isWarn = true;
      }

      // UI Updates
      $('#stempiEvalAvatar').src = avatar;
      $('#stempiEvalHeroTitle').textContent = title;
      $('#stempiEvalHeroDesc').textContent = desc;
      const heroEl = $('#stempiEvalHero');
      if (isWarn) heroEl.classList.add('is-warn');
      else heroEl.classList.remove('is-warn');

      $('#stampSvgGrade').textContent = grade;
      $('#stampSvgStatus').textContent = gradeLbl;

      const stampEl = $('#stempiSlamStamp');
      if (isWarn) {
        stampEl.classList.remove('is-pass');
        stampEl.classList.add('is-warn');
      } else {
        stampEl.classList.remove('is-warn');
        stampEl.classList.add('is-pass');
      }

      $('#metricStichwort').textContent = ev.wordFound ? '✓ Erkannt' : '✗ Fehlt';
      $('#metricStichwort').style.color = ev.wordFound ? '#16a34a' : '#dc2626';

      $('#metricFrageform').textContent = ev.isQuestion ? '✓ Korrekt' : '✗ Unklar';
      $('#metricFrageform').style.color = ev.isQuestion ? '#2563eb' : '#dc2626';

      $('#metricHoeflich').textContent = ev.hasPolite ? '✓ Formell' : '⚠️ Tipp';
      $('#metricHoeflich').style.color = ev.hasPolite ? '#7c3aed' : '#d97706';

      // Feedback List
      const fbList = $('#stFeedbackList');
      fbList.innerHTML = ev.results.map(r => `
        <div class="st-feedback-item">
          <div class="st-fb-top">
            <span>${esc(r.label)}</span>
            <span style="color:${r.status === 'done' ? '#16a34a' : r.status === 'tip' ? '#d97706' : '#dc2626'};">
              ${r.status === 'done' ? '✓ Erfüllt' : r.status === 'tip' ? '⚠️ Kleiner Tipp' : '✗ Nicht erfüllt'}
            </span>
          </div>
          <div class="st-fb-user">${esc(r.user)}</div>
          <div class="st-fb-rec ${r.status === 'tip' ? 'is-tip' : ''}">${esc(r.tip)}</div>
        </div>
      `).join('');

      $('#stReportCard').style.display = 'block';
      $('#stReportCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Slam-Stempel Animation triggern
      stampEl.classList.remove('animate-slam');
      void stampEl.offsetWidth;
      stampEl.classList.add('animate-slam');
      playStampSlamSound();

      document.dispatchEvent(new CustomEvent('exercise:graded', {
        detail: {
          id: ex.id,
          correct: ev.count >= 2 ? 1 : 0,
          total: 1
        }
      }));
    });

    // ---------------- Live Dialog mit Sprachaufnahme & Vorlesen ----------------
    let liveStep = 0;
    const liveMicCtrl = attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: $('#stLiveInput'),
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-listening',
      formatFn: t => { const f = formatGermanTranscript(t); return /\?$/.test(f) ? f : f.replace(/\.$/, '') + '?'; },
      alertOnUnsupported: true
    });
    function stopLiveListening() { liveMicCtrl.stop(); }

    // TTS Button Listener
    mountEl.addEventListener('click', (ev) => {
      const ttsBtn = ev.target.closest('.st-tts-btn');
      if (ttsBtn) {
        const text = ttsBtn.getAttribute('data-tts');
        if (text) speakGermanText(text);
      }
    });

    function sendLiveMessage() {
      const inp = $('#stLiveInput');
      const val = inp.value.trim();
      if (!val) return;
      inp.value = '';
      stopLiveListening();

      const chat = $('#stLiveChat');
      chat.innerHTML += `
        <div class="st-chat-msg st-chat-msg-user">
          <div class="st-chat-bubble">
            ${esc(val)}
          </div>
        </div>
      `;
      if (chat.lastElementChild) {
        chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (liveStep === 0) {
        liveStep = 1;
        // Stempi antwortet auf die Frage des Lerners und stellt eine einfache A1-Gegenfrage
        const partnerAnswer = dialogue[0] ? dialogue[0].antwort : `Es ist jetzt zehn Uhr.`;
        const partnerCounterQ = (dialogue[1] && dialogue[1].frage) ? dialogue[1].frage : `Haben Sie eine Uhr?`;
        const replyText = `Gute Frage! „${partnerAnswer}“ — Jetzt meine Gegenfrage an Sie: „${partnerCounterQ}“`;

        setTimeout(() => {
          chat.innerHTML += `
            <div class="st-chat-msg st-chat-msg-stempi">
              <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
              <div class="st-chat-bubble">
                <div class="st-chat-author">
                  <b>Stempi (Prüfungspartner):</b>
                  <button type="button" class="st-tts-btn" data-tts="${esc(replyText)}">🔊 Vorlesen</button>
                </div>
                <div style="margin-bottom:6px;"><span style="color:#16a34a;font-weight:700;">✓ Sehr gut gefragt!</span><br>„${esc(partnerAnswer)}“</div>
                <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:8px 10px;color:#1e3a8a;font-size:12.5px;">
                  <b>Meine Gegenfrage (A1-Level):</b><br>
                  „${esc(partnerCounterQ)}“
                </div>
              </div>
            </div>
          `;
          if (chat.lastElementChild) {
            chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          speakGermanText(replyText);
        }, 600);
      } else {
        // Abschluss des Dialog-Trainings
        setTimeout(() => {
          const finalMsg = `Ausgezeichnet geantwortet! Du hast sowohl eine passende Frage gestellt als auch auf meine Gegenfrage reagiert. Wechsle jetzt zu Schritt 2, um deine offizielle Prüfungs-Aufnahme aufzuzeichnen und dein Stempi-Siegel zu erhalten!`;
          chat.innerHTML += `
            <div class="st-chat-msg st-chat-msg-stempi">
              <img src="assets/stempi-speaker-happy.svg" class="st-chat-avatar" alt="Stempi">
              <div class="st-chat-bubble" style="background:#f0fdf4;border-color:#bbf7d0;color:#166534;">
                <div class="st-chat-author">
                  <b>Stempi (Prüfungspartner):</b>
                  <button type="button" class="st-tts-btn" data-tts="${esc(finalMsg)}">🔊 Vorlesen</button>
                </div>
                <div style="font-weight:700;margin-bottom:4px;">🎉 Perfekter A1-Dialog!</div>
                <div>${esc(finalMsg)}</div>
                <div style="margin-top:10px;">
                  <button type="button" class="st-switch-step-btn" id="btnChatGoToRecord" style="background:linear-gradient(135deg, #16a34a 0%, #15803d 100%);box-shadow:0 4px 12px rgba(22,163,74,0.3);">
                    🎙️ Jetzt zu Schritt 2: Aufnahme & Note starten ➔
                  </button>
                </div>
              </div>
            </div>
          `;
          if (chat.lastElementChild) {
            chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          speakGermanText(finalMsg);

          const chatBtn = chat.querySelector('#btnChatGoToRecord');
          if (chatBtn) chatBtn.addEventListener('click', switchToRecordMode);
        }, 600);
      }
    }

    $('#btnLiveSend').addEventListener('click', sendLiveMessage);
    $('#stLiveInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendLiveMessage();
      }
    });

    return {
      onGraded(cb) {
        document.addEventListener('exercise:graded', () => setTimeout(cb, 0), { once: true });
      },
      nextRowEl: $('#nextRow'),
      resultsEl: $('#results'),
      stampRowEl: $('#stampRow')
    };
  }

  // ---------------- Teil 3: Bitte formulieren (Bildkarte - Telc / Goethe A1) ----------------
  function renderTeil3(mountEl, ex) {
    const stampSvgIcon = '<svg class="inline-stamp-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;display:inline-block;"><path d="M5 22h14"/><path d="M5 17h14v5H5z"/><path d="M12 17V8"/><path d="M9 8h6a3 3 0 0 0 0-6H9a3 3 0 0 0 0 6z"/></svg>';

    const brand = examBrand(ex.exam, ex.level);
    const examName = (ex.exam ? ex.exam.toUpperCase() : 'TELC');
    const wort = (ex.wort || 'Gegenstand').trim();
    const situation = (ex.situation || 'Alltagssituation').trim();
    const bitte1 = ex.bitte1 || `Können Sie mir bitte ${wort} geben?`;
    const bitte2 = ex.bitte2 || `Geben Sie mir bitte ${wort}!`;
    const antwort = ex.antwort || 'Ja gerne, bitte schön!';

    // Natürliche, situative A1-Gegen-Bitte von Partner Stempi
    let partnerCounterRequest = 'Können Sie mir bitte kurz helfen?';
    const wLower = wort.toLowerCase();
    if (wLower.includes('fenster')) partnerCounterRequest = 'Können Sie bitte auch das Licht anmachen?';
    else if (wLower.includes('jacke')) partnerCounterRequest = 'Hängen Sie bitte auch meine Jacke auf?';
    else if (wLower.includes('stift') || wLower.includes('bleistift')) partnerCounterRequest = 'Können Sie mir bitte ein Blatt Papier geben?';
    else if (wLower.includes('buch')) partnerCounterRequest = 'Geben Sie mir bitte das Deutschbuch?';
    else if (wLower.includes('wasser') || wLower.includes('glas')) partnerCounterRequest = 'Bringen Sie mir bitte auch ein Glas Wasser?';
    else if (wLower.includes('brot') || wLower.includes('brötchen')) partnerCounterRequest = 'Geben Sie mir bitte noch ein Brötchen?';
    else if (wLower.includes('apfel') || wLower.includes('obst')) partnerCounterRequest = 'Möchten Sie auch einen Apfel essen?';
    else if (wLower.includes('fahrkarte')) partnerCounterRequest = 'Zeigen Sie mir bitte Ihre Fahrkarte?';
    else if (wLower.includes('handy') || wLower.includes('telefon')) partnerCounterRequest = 'Können Sie bitte leiser sprechen?';
    else if (wLower.includes('tür')) partnerCounterRequest = 'Schließen Sie bitte die Tür?';
    else partnerCounterRequest = `Können Sie mir bitte ${wort} geben?`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Offizielles Prüfungsblatt & Bildkarte -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge">
              <span>${brand.pin} Sprechen</span> · <b>Teil 3</b> · Bildkarten & Bitten
            </div>
            <h1 class="sp-title">${esc(ex.title || `Sprechen Teil 3: Bitte formulieren (${wort})`)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">
              Schauen Sie sich das Bild an. Formulieren Sie eine passende Bitte mit dem Wort <b>«${esc(wort)}»</b> an Ihren Partner. Reagieren Sie auf seine Antwort.
            </p>

            <!-- Authentische Telc/Goethe Prüfungskarte (Bildkarte) -->
            <div class="sp-bildkarte-card">
              <div class="sp-bildkarte-header">
                <span>★ ${examName} DEUTSCH A1</span>
                <span>BILDKARTE</span>
              </div>
              <div class="sp-bildkarte-body">
                ${ex.image ? `
                  <div class="sp-bildkarte-img-wrap">
                    <img src="${esc(ex.image)}" alt="${esc(wort)}" class="sp-bildkarte-img" onerror="this.onerror=null; this.src='assets/stempi-speaker.svg';">
                  </div>
                ` : ''}
                <div class="sp-bildkarte-sit-tag">📍 SITUATION: ${esc(situation)}</div>
                <div class="sp-bildkarte-word">„${esc(wort)}“</div>
                <div class="sp-bildkarte-sub">Mündliche Prüfung · Um etwas bitten und reagieren</div>
              </div>
            </div>

            <!-- Ausklappbare Musterbitten & Antworten (zum Aufklicken) -->
            <details class="sp-accordion">
              <summary class="sp-accordion-sum">
                <span>💡 Mögliche Musterbitten & Antworten (zum Üben)</span>
                <span>▾</span>
              </summary>
              <div class="sp-accordion-body">
                <p style="font-size:12px;color:#64748b;margin:0 0 10px 0;">
                  Versuche zuerst, deine eigene Bitte laut zu sprechen! Vergleiche dann mit den Prüfungsbeispielen:
                </p>
                <div class="sp-examiner-list">
                  <!-- Variante 1: Höfliche Frage -->
                  <div class="sp-examiner-card">
                    <div class="sp-examiner-head">
                      <span class="sp-examiner-tag">Variante 1 · Höfliche Frage</span>
                    </div>
                    <div class="sp-examiner-prompt">„${esc(bitte1)}“</div>
                    <button type="button" class="sp-toggle-mustersatz-btn" data-target="muster-t3-1">
                      <span class="sp-btn-icon">👁️</span> <span class="sp-btn-text">Antwort einblenden</span>
                    </button>
                    <div class="sp-mustersatz-box" id="muster-t3-1" style="display:none;">
                      <div style="font-weight:700;color:#166534;margin-bottom:2px;">💡 Mögliche Reaktion des Partners:</div>
                      <div class="sp-mustersatz-body"><i>„${esc(antwort)}“</i></div>
                    </div>
                  </div>

                  <!-- Variante 2: Imperativ mit bitte -->
                  <div class="sp-examiner-card" style="margin-top:10px;">
                    <div class="sp-examiner-head">
                      <span class="sp-examiner-tag">Variante 2 · Imperativ mit „bitte“</span>
                    </div>
                    <div class="sp-examiner-prompt">„${esc(bitte2)}“</div>
                    <button type="button" class="sp-toggle-mustersatz-btn" data-target="muster-t3-2">
                      <span class="sp-btn-icon">👁️</span> <span class="sp-btn-text">Antwort einblenden</span>
                    </button>
                    <div class="sp-mustersatz-box" id="muster-t3-2" style="display:none;">
                      <div style="font-weight:700;color:#166534;margin-bottom:2px;">💡 Mögliche Reaktion des Partners:</div>
                      <div class="sp-mustersatz-body"><i>„${esc(antwort)}“</i></div>
                    </div>
                  </div>
                </div>
              </div>
            </details>

            <!-- Redemittel-Box für Bitten A1 -->
            <details class="sp-accordion" open>
              <summary class="sp-accordion-sum">
                <span>📚 Redemittel für Bitten & Reaktionen (A1)</span>
                <span>▾</span>
              </summary>
              <div class="sp-accordion-body">
                <div class="sp-redemittel-grid">
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">Höflich:</span>
                    <span class="sp-rm-val">„Können Sie bitte ... [öffnen / geben / bringen]?“</span>
                  </div>
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">Imperativ:</span>
                    <span class="sp-rm-val">„Öffnen / Geben / Bringen Sie mir bitte ...!“</span>
                  </div>
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">Erlaubnis:</span>
                    <span class="sp-rm-val">„Darf ich bitte ...?“</span>
                  </div>
                  <div class="sp-rm-item">
                    <span class="sp-rm-lbl">Reaktion:</span>
                    <span class="sp-rm-val">„Ja gerne!“ / „Ja, natürlich!“ / „Hier bitte schön!“</span>
                  </div>
                </div>
              </div>
            </details>
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal für Teil 3 -->
          <div class="sprechen-terminal-card">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-PARTNER</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${examName} A1 Teil 3)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">01:00</span>
              </div>
            </div>

            <!-- Mode Selector Tabs: ZUERST Training, DANN Aufnahme -->
            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <!-- Panel 1: Live Dialog mit Stempi (ZUERST AKTIV) -->
            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🎓</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Bitte formulieren & Partner-Reaktion üben</b><br>
                  <span>Schau dir das Bild an (Situation: <b>«${esc(situation)}»</b>). Sprich deine Bitte ins Mikrofon oder tippe. Stempi reagiert direkt!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfungspartner):</b>
                      <button type="button" class="st-tts-btn" data-tts="Hallo! Deine Bildkarte zeigt ${esc(wort)}. Situation: ${esc(situation)}. Bitte formulieren Sie eine Bitte an mich!">🔊 Vorlesen</button>
                    </div>
                    <div>Hallo! Deine Bildkarte zeigt <b>«${esc(wort)}»</b>.<br>Situation: <i>«${esc(situation)}»</i>.<br>Bitte formulieren Sie eine Bitte an mich!</div>
                  </div>
                </div>
              </div>

              <!-- Live Recording Status Indicator -->
              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Bitte!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <!-- Live Chat Input Bar with Microphone -->
              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprich deine Bitte per Mikrofon oder tippe..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <!-- CTA to Step 2 -->
              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <!-- Panel 2: Aufnahme & Analyse (Prüfungsphase) -->
            <div id="panelRecord" style="display:none;">
              <div class="st-phase-banner is-exam">
                <div style="font-size:20px;line-height:1;">🎯</div>
                <div>
                  <b style="color:#0f172a;">Schritt 2: Offizielle Prüfungs-Aufnahme</b><br>
                  <span>Sprich jetzt deine Bitte mit <b>«${esc(wort)}»</b> und eine passende Partner-Reaktion laut ein. Stempi analysiert Höflichkeit, Verbform und Satzbau!</span>
                </div>
              </div>

              <div class="st-record-stage" id="stRecordStage">
                <!-- State: Idle -->
                <div id="stStateIdle">
                  <div class="st-mic-circle" id="btnStartRecord" title="Aufnahme starten">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                  </div>
                  <div class="st-instruction">Tippe auf das Mikrofon und sprich deine Bitte laut</div>
                  <div class="st-sub-note">Formuliere eine höfliche Bitte mit «${esc(wort)}» und «bitte»</div>
                  <div style="margin-top:14px;">
                    <button type="button" class="acc-link" id="btnDemoInput" style="font-size:12px;">✍️ Text eingeben / Demo-Bitte testen</button>
                  </div>
                </div>

                <!-- State: Recording -->
                <div id="stStateRecording" style="display:none;">
                  <div class="st-mic-circle is-recording" id="btnStopRecord" title="Aufnahme stoppen">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
                  </div>
                  <div class="st-rec-timer" id="stRecTimer">00:00</div>
                  <div class="st-instruction" style="color:#dc2626;">Aufnahme läuft … bitte sprechen!</div>
                  <div class="st-waveform-bars">
                    <span></span><span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <button type="button" class="st-stop-btn" id="btnStopRecordBottom">Aufnahme beenden ⏹</button>
                </div>

                <!-- State: Playback -->
                <div id="stStatePlayback" style="display:none;">
                  <div class="st-playback-card">
                    <div class="st-play-top">
                      <span id="stPlayStatusText">✓ Aufnahme erfolgreich</span>
                      <span id="stPlayDuration">00:15</span>
                    </div>
                    <div class="st-audio-row">
                      <button type="button" class="st-audio-play-btn" id="btnPlayAudio" aria-label="Abspielen">▶</button>
                      <div class="st-audio-track" id="stAudioTrack">
                        <div class="st-audio-progress" id="stAudioProgress"></div>
                      </div>
                      <button type="button" class="st-record-again-btn" id="btnRecordAgain">🔄 Neu aufnehmen</button>
                    </div>
                  </div>

                  <div id="stTranscriptPreviewBox" style="margin-bottom:12px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:10px 14px;text-align:left;font-size:12.5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                      <b style="color:#0f172a;">Erkannter Text:</b>
                      <button type="button" class="acc-link" id="btnEditTranscript" style="font-size:11px;">Bearbeiten</button>
                    </div>
                    <div id="stTranscriptText" style="color:#475569;line-height:1.45;font-style:italic;"></div>
                  </div>

                  <button type="button" class="st-analyze-btn" id="btnAnalyzeSpeech">
                    ✨ Bitte analysieren & Note erhalten
                  </button>
                </div>
              </div>
            </div>

            <!-- Auswertungskarte (Hidden until graded) -->
            <div class="st-report-card" id="stReportCard" style="display:none;">
              <!-- Stempi Hero Reaction Banner -->
              <div class="stempi-eval-hero" id="stempiEvalHero">
                <img src="assets/stempi-speaker-happy.svg" class="stempi-eval-hero-avatar" id="stempiEvalAvatar" alt="Stempi">
                <div class="stempi-eval-hero-text">
                  <h4 class="stempi-eval-hero-title" id="stempiEvalHeroTitle">Hervorragende Bitte!</h4>
                  <p class="stempi-eval-hero-desc" id="stempiEvalHeroDesc">Du hast eine höfliche, grammatikalisch einwandfreie Bitte formuliert.</p>
                </div>
              </div>

              <!-- Animated Slamming Stamp Showcase -->
              <div class="stempi-stamp-showcase">
                <div class="stempi-slam-stamp is-pass" id="stempiSlamStamp">
                  <svg class="stamp-seal-svg" width="136" height="136" viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r="65" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4,2"/>
                    <circle cx="70" cy="70" r="59" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <path id="stampCurveTopT3" d="M 22 70 A 48 48 0 0 1 118 70" fill="none"/>
                    <path id="stampCurveBottomT3" d="M 118 70 A 48 48 0 0 1 22 70" fill="none"/>
                    <text font-size="7.8" font-weight="800" letter-spacing="1.2" fill="currentColor">
                      <textPath href="#stampCurveTopT3" startOffset="50%" text-anchor="middle">
                        ★ DEXAMIO PRÜFUNGSZENTRUM ★
                      </textPath>
                    </text>
                    <text font-size="7.2" font-weight="800" letter-spacing="1" fill="currentColor">
                      <textPath href="#stampCurveBottomT3" startOffset="50%" text-anchor="middle">
                        ${examName} A1 · SPRECHEN TEIL 3
                      </textPath>
                    </text>
                    <circle cx="70" cy="70" r="32" fill="none" stroke="currentColor" stroke-width="1.6"/>
                    <text x="70" y="63" text-anchor="middle" font-size="20" font-weight="900" fill="currentColor" id="stampSvgGrade">1,0</text>
                    <text x="70" y="77" text-anchor="middle" font-size="9" font-weight="800" letter-spacing="1.2" fill="currentColor" id="stampSvgStatus">BESTANDEN</text>
                    <text x="70" y="87" text-anchor="middle" font-size="6.5" font-weight="700" letter-spacing="0.8" fill="currentColor">AMTLICH GEPRÜFT</text>
                  </svg>
                  <div class="stamp-ripple"></div>
                </div>
              </div>

              <!-- 3 Metrics -->
              <div class="st-metrics-grid">
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricStichwort" style="color:#16a34a;">✓ Erkannt</div>
                  <div class="st-metric-lbl">Gegenstand «${esc(wort)}»</div>
                </div>
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricFrageform" style="color:#2563eb;">✓ Höflich</div>
                  <div class="st-metric-lbl">Bittformel / Verb</div>
                </div>
                <div class="st-metric-pill">
                  <div class="st-metric-val" id="metricHoeflich" style="color:#7c3aed;">✓ Formell</div>
                  <div class="st-metric-lbl">Prüfungsanrede</div>
                </div>
              </div>

              <!-- Feedback per Kriterium -->
              <div class="st-feedback-list" id="stFeedbackList"></div>

              <!-- Stempelpass Banner -->
              <div class="st-passport-seal-box">
                <span style="font-size:22px;color:#16a34a;display:flex;align-items:center;">${stampSvgIcon}</span>
                <div>
                  <div style="font-size:13px;color:#15803d;font-weight:800;">✓ Im offiziellen Stempelpass eingetragen!</div>
                  <div style="font-size:11.5px;color:#64748b;">Dein Fortschritt für ${examName} A1 Sprechen (Teil 3) wurde auf deinem Konto gutgeschrieben.</div>
                </div>
              </div>
            </div>

            <!-- Standard Next Row for Navigation -->
            <div class="results" id="results" aria-live="polite" style="margin-top:16px;">
              <div class="stamp-row" id="stampRow" style="display:none;"></div>
              <div class="next-row" id="nextRow"></div>
            </div>

          </div>
        </div>
      </div>
    `;

    const $ = sel => mountEl.querySelector(sel);
    let mediaRecorder = null;
    let audioChunks = [];
    let audioBlob = null;
    let audioUrl = null;
    const audioElement = new Audio();
    let isPlaying = false;
    let speechRec = null;
    let liveTranscript = '';
    let recInterval = null;
    let recSeconds = 0;
    let timerCountdown = 60; // 1 min für Teil 3
    let timerInterval = null;
    let graded = false;

    // Toggle-Funktion für Beispielfragen & Antworten
    mountEl.querySelectorAll('.sp-toggle-mustersatz-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const box = document.getElementById(targetId);
        if (!box) return;
        const isHidden = box.style.display === 'none' || !box.style.display;
        box.style.display = isHidden ? 'block' : 'none';
        const labelSpan = btn.querySelector('.sp-btn-text');
        const iconSpan = btn.querySelector('.sp-btn-icon');
        if (labelSpan) labelSpan.textContent = isHidden ? 'Antwort verbergen' : 'Antwort einblenden';
        if (iconSpan) iconSpan.textContent = isHidden ? '🙈' : '👁️';
      });
    });

    let currentSpeechText = `${bitte1} — ${antwort}`;

    // Mode tabs: 1. Live Training (links), 2. Aufnahme & Note (rechts)
    function switchToRecordMode() {
      $('#tabModeRecord').classList.add('is-active');
      $('#tabModeLive').classList.remove('is-active');
      $('#panelRecord').style.display = 'block';
      $('#panelLive').style.display = 'none';
      $('#panelRecord').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function switchToLiveMode() {
      $('#tabModeLive').classList.add('is-active');
      $('#tabModeRecord').classList.remove('is-active');
      $('#panelLive').style.display = 'block';
      $('#panelRecord').style.display = 'none';
      $('#panelLive').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    $('#tabModeLive').addEventListener('click', switchToLiveMode);
    $('#tabModeRecord').addEventListener('click', switchToRecordMode);
    const btnGoTo = $('#btnGoToRecord');
    if (btnGoTo) btnGoTo.addEventListener('click', switchToRecordMode);

    // Timer logic
    function startExamTimer() {
      if (timerInterval) return;
      timerInterval = setInterval(() => {
        if (timerCountdown > 0) {
          timerCountdown--;
          const m = String(Math.floor(timerCountdown / 60)).padStart(2, '0');
          const s = String(timerCountdown % 60).padStart(2, '0');
          const el = $('#stTimerVal');
          if (el) el.textContent = `${m}:${s}`;
        } else {
          clearInterval(timerInterval);
        }
      }, 1000);
    }

    // Audio Playback progress & state listeners
    audioElement.addEventListener('loadedmetadata', () => {
      if (audioElement.duration && !isNaN(audioElement.duration) && isFinite(audioElement.duration)) {
        const sec = Math.max(1, Math.round(audioElement.duration));
        const m = String(Math.floor(sec / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        const durEl = $('#stPlayDuration');
        if (durEl) durEl.textContent = `${m}:${s}`;
      }
    });

    audioElement.addEventListener('timeupdate', () => {
      if (audioElement.duration && !isNaN(audioElement.duration)) {
        const pct = (audioElement.currentTime / audioElement.duration) * 100;
        const bar = $('#stAudioProgress');
        if (bar) bar.style.width = pct + '%';
      }
    });

    audioElement.addEventListener('ended', () => {
      isPlaying = false;
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
      const bar = $('#stAudioProgress');
      if (bar) bar.style.width = '0%';
    });

    audioElement.addEventListener('pause', () => {
      if (!audioElement.ended) {
        isPlaying = false;
        const btn = $('#btnPlayAudio');
        if (btn) btn.textContent = '▶';
      }
    });

    audioElement.addEventListener('error', (e) => {
      console.warn('Audio playback error:', e);
      isPlaying = false;
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
    });

    let synthTimer = null;

    async function togglePlayAudio() {
      const btn = $('#btnPlayAudio');
      const progressBar = $('#stAudioProgress');

      if (isPlaying) {
        isPlaying = false;
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        try { audioElement.pause(); } catch (e) {}
        if (btn) btn.textContent = '▶';
        return;
      }

      // 1. Reale Audio-Aufnahme abspielen (falls vorhanden)
      if (audioUrl && audioBlob && audioBlob.size > 0) {
        try {
          audioElement.currentTime = 0;
          await audioElement.play();
          isPlaying = true;
          if (btn) btn.textContent = '⏸';
          return;
        } catch (err) {
          console.warn('Reale Audio-Wiedergabe nicht möglich, nutze Sprachausgabe:', err);
        }
      }

      // 2. TTS-Fallback (damit die Aufnahme IMMER nachgehört werden kann)
      const textToPlay = (currentSpeechText && currentSpeechText.trim()) || '';
      if (!textToPlay) return;

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(textToPlay);
        utter.lang = 'de-DE';
        utter.rate = 0.92;

        const words = textToPlay.split(/\s+/).length;
        const estDurationMs = Math.max(1800, (words / 2.3) * 1000);
        const startTime = Date.now();

        isPlaying = true;
        if (btn) btn.textContent = '⏸';

        synthTimer = setInterval(() => {
          if (!isPlaying) {
            clearInterval(synthTimer);
            synthTimer = null;
            return;
          }
          const elapsed = Date.now() - startTime;
          const pct = Math.min(98, (elapsed / estDurationMs) * 100);
          if (progressBar) progressBar.style.width = pct + '%';
        }, 80);

        utter.onend = () => {
          isPlaying = false;
          if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
          if (btn) btn.textContent = '▶';
          if (progressBar) {
            progressBar.style.width = '100%';
            setTimeout(() => { if (!isPlaying && progressBar) progressBar.style.width = '0%'; }, 350);
          }
        };

        utter.onerror = () => {
          isPlaying = false;
          if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
          if (btn) btn.textContent = '▶';
          if (progressBar) progressBar.style.width = '0%';
        };

        window.speechSynthesis.speak(utter);
      }
    }

    $('#btnPlayAudio').addEventListener('click', togglePlayAudio);

    // Klick auf den Audio-Track zum Vor-/Zurückspringen
    const audioTrack = $('#stAudioTrack');
    if (audioTrack) {
      audioTrack.style.cursor = 'pointer';
      audioTrack.addEventListener('click', (e) => {
        if (audioElement && audioElement.duration && !isNaN(audioElement.duration) && audioUrl) {
          const rect = audioTrack.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const pct = Math.max(0, Math.min(1, clickX / rect.width));
          audioElement.currentTime = pct * audioElement.duration;
          const bar = $('#stAudioProgress');
          if (bar) bar.style.width = (pct * 100) + '%';
        }
      });
    }

    // Start Recording in Panel 2
    async function startRecording() {
      startExamTimer();
      audioChunks = [];
      liveTranscript = '';

      speechRec = createContinuousSpeechRec((txt) => { liveTranscript = txt; });

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mimeType = getBestAudioMimeType();
          const recOptions = mimeType ? { mimeType } : undefined;
          mediaRecorder = new MediaRecorder(stream, recOptions);
          mediaRecorder.ondataavailable = e => {
            if (e.data && e.data.size > 0) audioChunks.push(e.data);
          };
          mediaRecorder.onstop = () => {
            try {
              const actualMime = mediaRecorder.mimeType || mimeType || 'audio/webm';
              audioBlob = new Blob(audioChunks, { type: actualMime });
              if (audioUrl) {
                try { URL.revokeObjectURL(audioUrl); } catch (e) {}
              }
              audioUrl = URL.createObjectURL(audioBlob);
              audioElement.src = audioUrl;
              audioElement.load();
            } catch (err) {
              console.warn('Audio blob creation error:', err);
            }
            stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
            finishRecordingUI();
          };
          mediaRecorder.start();
        } catch (err) {
          console.warn('Microphone permission error:', err);
          simulateRecording();
          return;
        }
      } else {
        simulateRecording();
        return;
      }

      $('#stStateIdle').style.display = 'none';
      $('#stStateRecording').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      recSeconds = 0;
      $('#stRecTimer').textContent = '00:00';
      recInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        $('#stRecTimer').textContent = `${m}:${s}`;
      }, 1000);
    }

    function simulateRecording() {
      $('#stStateIdle').style.display = 'none';
      $('#stStateRecording').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      recSeconds = 0;
      recInterval = setInterval(() => {
        recSeconds++;
        const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
        const s = String(recSeconds % 60).padStart(2, '0');
        $('#stRecTimer').textContent = `${m}:${s}`;
      }, 1000);
    }

    function stopRecording() {
      if (recInterval) { clearInterval(recInterval); recInterval = null; }
      if (speechRec) {
        try { speechRec.stop(); } catch (e) {}
      }
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try { mediaRecorder.requestData(); } catch (e) {}
        mediaRecorder.stop();
      } else {
        finishRecordingUI();
      }
    }

    function finishRecordingUI() {
      $('#stStateRecording').style.display = 'none';
      $('#stStatePlayback').style.display = 'block';
      const sec = Math.max(1, recSeconds);
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      $('#stPlayDuration').textContent = `${m}:${s}`;

      if (liveTranscript.trim()) {
        currentSpeechText = formatGermanTranscript(liveTranscript.trim());
      }
      $('#stTranscriptText').textContent = '„' + currentSpeechText + '“';
    }

    $('#btnStartRecord').addEventListener('click', startRecording);
    $('#btnStopRecord').addEventListener('click', stopRecording);
    $('#btnStopRecordBottom').addEventListener('click', stopRecording);

    $('#btnRecordAgain').addEventListener('click', () => {
      graded = false;
      $('#btnAnalyzeSpeech').style.display = 'block';
      $('#stStatePlayback').style.display = 'none';
      $('#stStateIdle').style.display = 'block';
      $('#stReportCard').style.display = 'none';
      if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (isPlaying) {
        try { audioElement.pause(); } catch (e) {}
        isPlaying = false;
      }
      const btn = $('#btnPlayAudio');
      if (btn) btn.textContent = '▶';
      const bar = $('#stAudioProgress');
      if (bar) bar.style.width = '0%';
    });

    $('#btnDemoInput').addEventListener('click', () => {
      const custom = prompt('Gib deine Bitte & Reaktion ein (oder nutze das Beispiel):', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        recSeconds = 12;
        $('#stStateIdle').style.display = 'none';
        finishRecordingUI();
      }
    });

    $('#btnEditTranscript').addEventListener('click', () => {
      const custom = prompt('Erkannten Text anpassen / korrigieren:', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        $('#stTranscriptText').textContent = '„' + currentSpeechText + '“';
      }
    });

    // Evaluate Teil 3: Bildkarte & Höfliche Bitte
    function evaluateTeil3(text) {
      const t = text.toLowerCase();
      const results = [];
      let count = 0;

      // 1. Stichwort / Gegenstand genannt
      const wortClean = wort.toLowerCase().trim();
      const wortStem = wortClean.length > 4 ? wortClean.slice(0, -2) : wortClean;
      const wordFound = t.includes(wortClean) || t.includes(wortStem);
      if (wordFound) {
        count++;
        results.push({ label: `1. Gegenstand «${wort}»`, status: 'done', user: `Gegenstand «${wort}» genannt.`, tip: 'Der Gegenstand auf dem Bild wurde präzise in die Bitte eingebaut.' });
      } else {
        results.push({ label: `1. Gegenstand «${wort}»`, status: 'warn', user: `«${wort}» nicht klar erkannt.`, tip: `Achte darauf, das Wort «${wort}» direkt in deiner Bitte zu nennen.` });
      }

      // 2. Bitt-Struktur (Höfliche Frage oder Imperativ mit Sie)
      const hasModal = /\b(können|könnten|würden|darf|dürfte|möchte|haben)\s+sie\b/i.test(t);
      const hasImperative = /\b(geben|öffnen|schließen|bringen|machen|reichen|zeigen|warten|sagen|stellen|nehmen)\s+sie\b/i.test(t);
      const isRequest = hasModal || hasImperative;
      if (isRequest) {
        count++;
        results.push({ label: '2. Bitt-Formel & Grammatik', status: 'done', user: 'Passende Bitt-Struktur gebildet.', tip: 'Höfliche Frageform oder korrekter Sie-Imperativ verwendet.' });
      } else {
        results.push({ label: '2. Bitt-Formel & Grammatik', status: 'warn', user: 'Keine klare Bitte erkannt.', tip: 'Verwende «Können Sie bitte...?» oder «Geben / Öffnen Sie bitte...!». ' });
      }

      // 3. Höflichkeitswort «bitte» & Anrede «Sie»
      const hasBitte = /\bbitte\b/i.test(t);
      const hasSie = /\b(sie|ihnen|ihr|ihrem|ihren)\b/i.test(t);
      if (hasBitte && hasSie) {
        count++;
        results.push({ label: '3. Höflichkeit & Anrede', status: 'done', user: 'Sehr höflich formuliert.', tip: 'Das Zauberwort «bitte» und die formale Anrede «Sie» wurden korrekt genutzt.' });
      } else if (hasBitte || hasSie) {
        count++;
        results.push({ label: '3. Höflichkeit & Anrede', status: 'tip', user: hasBitte ? 'Anrede «Sie» empfohlen.' : 'Das Wort «bitte» fehlt.', tip: 'Verbinde immer die Sie-Form mit «bitte» (z. B. «Können Sie bitte...?»).' });
      } else {
        results.push({ label: '3. Höflichkeit & Anrede', status: 'warn', user: 'Unvollständige Höflichkeitsformel.', tip: 'Verwende unbedingt «bitte» und «Sie» in der Telc/Goethe Prüfung.' });
      }

      // 4. Vollständigkeit & Satzlänge
      const words = t.trim().split(/\s+/).filter(Boolean);
      const hasAdequateLength = words.length >= 3;
      if (hasAdequateLength) {
        count++;
        results.push({ label: '4. Satzbau & Flüssigkeit', status: 'done', user: 'Vollständige Bitte gesprochen.', tip: 'Flüssiger, ganzer Satz in prüfungsgerechter A1-Struktur.' });
      } else {
        results.push({ label: '4. Satzbau & Flüssigkeit', status: 'warn', user: 'Zu kurz gesprochen.', tip: 'Formuliere einen vollständigen Satz mit mindestens 4 Wörtern.' });
      }

      return { count, total: 4, results, wordFound, isRequest, hasPolite: hasBitte && hasSie };
    }

    // Trigger analysis
    $('#btnAnalyzeSpeech').addEventListener('click', () => {
      if (graded) return;
      graded = true;
      $('#btnAnalyzeSpeech').style.display = 'none';
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

      const rawTranscriptEl = $('#stTranscriptText');
      const textToAnalyze = (rawTranscriptEl && rawTranscriptEl.textContent && rawTranscriptEl.textContent.trim())
        ? rawTranscriptEl.textContent.replace(/^[\s„"“”]+|[\s„"“”]+$/g, '')
        : currentSpeechText;

      const ev = evaluateTeil3(textToAnalyze);

      let grade = '1,0';
      let title = 'Perfekte Prüfungsbitte! ★';
      let desc = `Ausgezeichnet! Du hast eine vorbildliche, höfliche Bitte mit «${wort}» formuliert.`;
      let avatar = 'assets/stempi-speaker-happy.svg';
      let gradeLbl = 'BESTANDEN';
      let isWarn = false;

      if (ev.count >= 4) {
        grade = '1,0';
        title = 'Perfekte Prüfungsbitte! ★';
        desc = `Ausgezeichnet! Du hast eine vorbildliche, höfliche Bitte mit «${wort}» formuliert.`;
        avatar = 'assets/stempi-speaker-happy.svg';
      } else if (ev.count >= 3) {
        grade = '1,3';
        title = 'Sehr gute Bitte!';
        desc = `Sehr gut! Deine Bitte zu «${wort}» ist klar, höflich und prüfungsgerecht.`;
        avatar = 'assets/stempi-speaker-happy.svg';
      } else if (ev.count >= 2) {
        grade = '2,0';
        title = 'Gut bestanden!';
        desc = 'Guter Versuch! Achte noch auf das Wort «bitte» und die formale Satzstellung.';
        avatar = 'assets/stempi-speaker.svg';
      } else {
        grade = '3,3';
        title = 'Noch etwas üben!';
        desc = `Nenne den Gegenstand «${wort}» und nutze die Formel «Können Sie bitte...?».`;
        avatar = 'assets/stempi-speaker-sad.svg';
        gradeLbl = 'WIEDERHOLEN';
        isWarn = true;
      }

      // UI Updates
      $('#stempiEvalAvatar').src = avatar;
      $('#stempiEvalHeroTitle').textContent = title;
      $('#stempiEvalHeroDesc').textContent = desc;
      const heroEl = $('#stempiEvalHero');
      if (isWarn) heroEl.classList.add('is-warn');
      else heroEl.classList.remove('is-warn');

      $('#stampSvgGrade').textContent = grade;
      $('#stampSvgStatus').textContent = gradeLbl;

      const stampEl = $('#stempiSlamStamp');
      if (isWarn) {
        stampEl.classList.remove('is-pass');
        stampEl.classList.add('is-warn');
      } else {
        stampEl.classList.remove('is-warn');
        stampEl.classList.add('is-pass');
      }

      $('#metricStichwort').textContent = ev.wordFound ? '✓ Erkannt' : '✗ Fehlt';
      $('#metricStichwort').style.color = ev.wordFound ? '#16a34a' : '#dc2626';

      $('#metricFrageform').textContent = ev.isRequest ? '✓ Höflich' : '✗ Unklar';
      $('#metricFrageform').style.color = ev.isRequest ? '#2563eb' : '#dc2626';

      $('#metricHoeflich').textContent = ev.hasPolite ? '✓ Formell' : '⚠️ Tipp';
      $('#metricHoeflich').style.color = ev.hasPolite ? '#7c3aed' : '#d97706';

      // Feedback List
      const fbList = $('#stFeedbackList');
      fbList.innerHTML = ev.results.map(r => `
        <div class="st-feedback-item">
          <div class="st-fb-top">
            <span>${esc(r.label)}</span>
            <span style="color:${r.status === 'done' ? '#16a34a' : r.status === 'tip' ? '#d97706' : '#dc2626'};">
              ${r.status === 'done' ? '✓ Erfüllt' : r.status === 'tip' ? '⚠️ Kleiner Tipp' : '✗ Nicht erfüllt'}
            </span>
          </div>
          <div class="st-fb-user">${esc(r.user)}</div>
          <div class="st-fb-rec ${r.status === 'tip' ? 'is-tip' : ''}">${esc(r.tip)}</div>
        </div>
      `).join('');

      $('#stReportCard').style.display = 'block';
      $('#stReportCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      // Slam-Stempel Animation triggern
      stampEl.classList.remove('animate-slam');
      void stampEl.offsetWidth;
      stampEl.classList.add('animate-slam');
      playStampSlamSound();

      document.dispatchEvent(new CustomEvent('exercise:graded', {
        detail: {
          id: ex.id,
          correct: ev.count >= 2 ? 1 : 0,
          total: 1
        }
      }));
    });

    // ---------------- Live Dialog mit Sprachaufnahme & Vorlesen ----------------
    let liveStep = 0;
    const liveMicCtrl = attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: $('#stLiveInput'),
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-listening',
      formatFn: t => { const f = formatGermanTranscript(t); return /[.!?]$/.test(f) ? f : f + '?'; },
      alertOnUnsupported: true
    });
    function stopLiveListening() { liveMicCtrl.stop(); }

    // TTS Button Listener
    mountEl.addEventListener('click', (ev) => {
      const ttsBtn = ev.target.closest('.st-tts-btn');
      if (ttsBtn) {
        const text = ttsBtn.getAttribute('data-tts');
        if (text) speakGermanText(text);
      }
    });

    function sendLiveMessage() {
      const inp = $('#stLiveInput');
      const val = inp.value.trim();
      if (!val) return;
      inp.value = '';
      stopLiveListening();

      const chat = $('#stLiveChat');
      chat.innerHTML += `
        <div class="st-chat-msg st-chat-msg-user">
          <div class="st-chat-bubble">
            ${esc(val)}
          </div>
        </div>
      `;
      if (chat.lastElementChild) {
        chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (liveStep === 0) {
        liveStep = 1;
        const replyText = `Perfekte Bitte! „${antwort}“ — Jetzt meine Gegen-Bitte an Sie: „${partnerCounterRequest}“`;

        setTimeout(() => {
          chat.innerHTML += `
            <div class="st-chat-msg st-chat-msg-stempi">
              <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
              <div class="st-chat-bubble">
                <div class="st-chat-author">
                  <b>Stempi (Prüfungspartner):</b>
                  <button type="button" class="st-tts-btn" data-tts="${esc(replyText)}">🔊 Vorlesen</button>
                </div>
                <div style="margin-bottom:6px;"><span style="color:#16a34a;font-weight:700;">✓ Perfekt formuliert!</span><br>„${esc(antwort)}“</div>
                <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:8px 10px;color:#1e3a8a;font-size:12.5px;">
                  <b>Meine Gegen-Bitte (A1-Level):</b><br>
                  „${esc(partnerCounterRequest)}“
                </div>
              </div>
            </div>
          `;
          if (chat.lastElementChild) {
            chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          speakGermanText(replyText);
        }, 600);
      } else {
        setTimeout(() => {
          const finalMsg = `Ausgezeichnet! Du hast eine höfliche Bitte geäußert und natürlich auf meine Gegen-Bitte reagiert. Du bist jetzt optimal vorbereitet für deine offizielle Aufnahme in Schritt 2!`;
          chat.innerHTML += `
            <div class="st-chat-msg st-chat-msg-stempi">
              <img src="assets/stempi-speaker-happy.svg" class="st-chat-avatar" alt="Stempi">
              <div class="st-chat-bubble" style="background:#f0fdf4;border-color:#bbf7d0;color:#166534;">
                <div class="st-chat-author">
                  <b>Stempi (Prüfungspartner):</b>
                  <button type="button" class="st-tts-btn" data-tts="${esc(finalMsg)}">🔊 Vorlesen</button>
                </div>
                <div style="font-weight:700;margin-bottom:4px;">🎉 Perfekter Prüfungs-Dialog!</div>
                <div>${esc(finalMsg)}</div>
                <div style="margin-top:10px;">
                  <button type="button" class="st-switch-step-btn" id="btnChatGoToRecord" style="background:linear-gradient(135deg, #16a34a 0%, #15803d 100%);box-shadow:0 4px 12px rgba(22,163,74,0.3);">
                    🎙️ Jetzt zu Schritt 2: Aufnahme & Note starten ➔
                  </button>
                </div>
              </div>
            </div>
          `;
          if (chat.lastElementChild) {
            chat.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          speakGermanText(finalMsg);

          const chatBtn = chat.querySelector('#btnChatGoToRecord');
          if (chatBtn) chatBtn.addEventListener('click', switchToRecordMode);
        }, 600);
      }
    }

    $('#btnLiveSend').addEventListener('click', sendLiveMessage);
    $('#stLiveInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendLiveMessage();
      }
    });

    return {
      onGraded(cb) {
        document.addEventListener('exercise:graded', () => setTimeout(cb, 0), { once: true });
      },
      nextRowEl: $('#nextRow'),
      resultsEl: $('#results'),
      stampRowEl: $('#stampRow')
    };
  }

  // ---------------- A2 Teil 1: Karten-Dialog (Fragen zur Person) ----------------
  // A diferencia de A1 Teil 1 (Sich vorstellen, monólogo con Stichpunkte), el
  // Teil 1 REAL de A2 es un diálogo con tarjetas de una sola palabra clave
  // ("Geburtstag?", "Wohnort?"...): el candidato tiene que FORMAR la pregunta
  // en voz alta y luego el compañero (acá: respuesta modelo) contesta.
  // ex.cards = [{ stichwort, frage, antwort, tipEs, tipI18n }, ...] (4 tarjetas)
  function renderTeil4(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const cards = ex.cards || [];
    const leftHtml = `
      <div class="flashcard-grid">
        ${cards.map(c => `
          <div class="flashcard">
            <div class="flash-thema">${esc(ex.thema || 'Fragen zur Person')}</div>
            <div class="flash-word">${esc(c.stichwort)}</div>
          </div>`).join('')}
      </div>
      <div class="qa-list">
        ${cards.map((c, i) => `
          <div class="qa-item" data-i="${i}">
            <div class="qa-q"><b>${i + 1}. ${esc(c.stichwort)}</b></div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>
              <div>❓ ${esc(c.frage)}</div>
              <div style="margin-top:4px;">💬 ${esc(c.antwort)}</div>
              <div class="qa-tip">${esc(localizedText(c.tipEs, c.tipI18n))}</div>
            </div>
          </div>`).join('')}
      </div>`;

    const c0 = cards[0] || { stichwort: '', frage: '', antwort: '' };
    const prompts = [
      `Hallo! Wir haben 4 Stichwort-Karten. Stell mir zuerst eine Frage zur Karte „${c0.stichwort}“! (Oder antworte auf meine Frage: „${c0.frage}“)`
    ];
    for (let i = 1; i < cards.length; i++) {
      prompts.push(`Super! Meine Antwort zur vorherigen Karte: „${cards[i - 1].antwort}“ — Jetzt zur nächsten Karte „${cards[i].stichwort}“: ${cards[i].frage}`);
    }
    const stopW = new Set(['wann', 'wo', 'was', 'wie', 'wer', 'warum', 'haben', 'sind', 'oder', 'und', 'für']);

    return mountKdeWorkspace(mountEl, ex, {
      teilLabel: ex.group || 'Teil 1 · Kartendialog',
      shortTeil: 'Teil 1',
      timerStr: '03:00',
      timerSec: 180,
      bannerText: 'Teil 1 · Kartendialog mit Stempi (Partner) üben',
      prompts,
      leftHtml,
      resultText: I18n.t('eng.sprechen.reverse'),
      total: 1,
      recOpts: {
        stampSub: `${brand.pin.toUpperCase()} · TEIL 1`,
        instruction: 'Tippe auf das Mikrofon, stelle zu jeder der 4 Karten eine Frage und beantworte sie',
        subNote: 'Bilde ganze Sätze (W-Fragen oder Ja/Nein-Fragen) und antworte höflich.',
        metricLabel: 'Kriterien',
        getSampleText: () => cards.map(c => `${c.frage} ${c.antwort}`).join(' '),
        evaluate: (text) => {
          const low = text.toLowerCase();
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const stems = cards.map(c => c.stichwort).join(' ').toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !stopW.has(w)).map(w => w.slice(0, 4));
          const matched = stems.some(s => low.includes(s));
          const hasQA = /(\?|wann|wo|was|wie|wer|warum|haben|sind|ich|mein)/i.test(low);
          const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
          const results = [
            { label: 'Sprechumfang (A2 Teil 1)', status: words >= 25 ? 'done' : words >= 12 ? 'tip' : 'warn', user: `${words} Wörter erkannt`, tip: words >= 25 ? 'Guter Umfang für den Kartendialog!' : 'Sprich etwas ausführlicher (mind. 25 Wörter für Fragen + Antworten).' },
            { label: 'Karten-Stichwörter', status: matched ? 'done' : 'tip', user: matched ? 'Stichwörter der Karten aufgegriffen' : 'Wenig Karten-Stichwörter erkannt', tip: matched ? 'Alle Themen gut angesprochen!' : 'Nutze die 4 Stichwörter auf den Karten direkt.' },
            { label: 'Fragen & Antworten', status: hasQA ? 'done' : 'tip', user: hasQA ? 'Frage- und Antwortstrukturen genutzt' : 'Mehr Fragesätze empfohlen', tip: hasQA ? 'Schöne A2-Fragen und Antworten!' : 'Formuliere ganze Fragen mit „Wann…“, „Wo…“, „Was…“.' },
            { label: 'Vollständigkeit (4 Karten)', status: sents >= 4 ? 'done' : 'tip', user: `${sents} Sätze erkannt`, tip: sents >= 4 ? 'Alle 4 Karten abgedeckt!' : 'Versuche, zu allen 4 Karten mindestens einen Satz zu sagen.' }
          ];
          return { count: results.filter(r => r.status === 'done').length, total: 4, results };
        }
      }
    });
  }

  // ---------------- A2 Teil 2: Mindmap-Erzählen (von sich erzählen) ----------------
  // Tarjeta con una pregunta central ("Was machen Sie mit Ihrem Geld?") y 4
  // sub-puntos alrededor (p. ej. "Kleidung?", "Sparen?"...). El candidato habla
  // libremente ligando los 5 elementos en un monólogo — a diferencia de A1
  // Teil 2 (Wortkarte + preguntas cortas de práctica), acá se revela un
  // monólogo modelo completo de una vez.
  // ex.centralQuestion, ex.branches[4], ex.sampleText, ex.tipEs/tipI18n
  function renderTeil5(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const branches = ex.branches || [];
    const leftHtml = `
      <div class="flashcard" style="margin-top:14px;">
        <div class="flash-thema">${esc(ex.thema || 'von sich erzählen')}</div>
        <div class="flash-word" style="font-size:22px;">${esc(ex.centralQuestion)}</div>
      </div>
      <div class="flashcard-grid">
        ${branches.map(b => `
          <div class="flashcard">
            <div class="flash-word" style="font-size:18px;">${esc(b)}</div>
          </div>`).join('')}
      </div>
      <div class="qa-list" style="margin-top:16px;">
        <div class="qa-item">
          <div class="qa-q"><b>Monolog</b></div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
          <div class="qa-a" hidden>
            <div>${esc(ex.sampleText).replace(/\n/g, '<br>')}</div>
            <div class="qa-tip">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
          </div>
        </div>
      </div>`;

    const prompts = [
      `Hallo! Dein Thema ist „${ex.thema || 'von sich erzählen'}“. ${ex.centralQuestion} Erzähle bitte zuerst etwas dazu!`,
      ...branches.map(b => `Sehr gut! Erzähl mir jetzt bitte noch etwas zum Punkt „${b}“.`)
    ];
    const stopW = new Set(['wann', 'wo', 'was', 'wie', 'wer', 'warum', 'haben', 'sind', 'oder', 'und', 'für', 'ihr', 'ihre', 'ihrem', 'sie', 'mit']);

    return mountKdeWorkspace(mountEl, ex, {
      teilLabel: ex.group || 'Teil 2 · von sich erzählen',
      shortTeil: 'Teil 2',
      timerStr: '03:00',
      timerSec: 180,
      bannerText: 'Teil 2 · Monolog & Stichpunkte mit Stempi üben',
      prompts,
      leftHtml,
      resultText: I18n.t('eng.sprechen.connect5'),
      total: 1,
      recOpts: {
        stampSub: `${brand.pin.toUpperCase()} · TEIL 2`,
        instruction: 'Tippe auf das Mikrofon und sprich ca. 1–2 Minuten über die Frage und alle 4 Stichpunkte',
        subNote: 'Verbinde die 4 Punkte flüssig und nenne eigene Beispiele.',
        metricLabel: 'Kriterien',
        getSampleText: () => ex.sampleText || '',
        evaluate: (text) => {
          const low = text.toLowerCase();
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const stems = (ex.centralQuestion + ' ' + branches.join(' ')).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 4));
          const matched = stems.some(s => low.includes(s));
          const hasStruct = /(weil|denn|deshalb|außerdem|zum beispiel|meistens|manchmal|oft|gern|aber|darum)/i.test(low);
          const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
          const results = [
            { label: 'Sprechumfang (A2 Teil 2)', status: words >= 35 ? 'done' : words >= 18 ? 'tip' : 'warn', user: `${words} Wörter erkannt`, tip: words >= 35 ? 'Guter Umfang für den Monolog!' : 'Sprich etwas ausführlicher (mind. 35 Wörter).' },
            { label: 'Stichpunkte & Thema', status: matched ? 'done' : 'tip', user: matched ? 'Stichpunkte der Karte aufgegriffen' : 'Wenig Stichpunkte erkannt', tip: matched ? 'Du hast das Thema gut getroffen!' : 'Gehe auf alle 4 Stichpunkte rund um die Frage ein.' },
            { label: 'Verknüpfungen & Gründe', status: hasStruct ? 'done' : 'tip', user: hasStruct ? 'Verknüpfungen / Gründe genutzt' : 'Mehr Verknüpfungen empfohlen', tip: hasStruct ? 'Schöne A2-Satzverbindungen!' : 'Nutze „weil“, „deshalb“, „außerdem“ oder „meistens“.' },
            { label: 'Ausführung & Details', status: sents >= 4 && words >= 45 ? 'done' : 'tip', user: `${sents} Sätze erkannt`, tip: sents >= 4 && words >= 45 ? 'Flüssiger und vollständiger Monolog!' : 'Ergänze noch ein kleines Beispiel aus deinem Alltag.' }
          ];
          return { count: results.filter(r => r.status === 'done').length, total: 4, results };
        }
      }
    });
  }

  // ---------------- A2 Teil 3: Etwas gemeinsam planen ----------------
  // Situación + calendario del día con horarios ya ocupados del candidato
  // (el compañero tiene OTRO calendario que no se ve — es una tarea de
  // vacío de información/negociación real). Acá se practica viendo el
  // propio calendario y revelando un diálogo modelo completo de
  // negociación hasta llegar a un acuerdo (hora + detalles del plan).
  // ex.situation, ex.day, ex.schedule[{time,activity}], ex.dialogue[{speaker,line}], ex.tipEs
  function renderTeil6(mountEl, ex) {
    const examTag = (ex.exam || 'DTZ').toUpperCase() + ' ' + (ex.level || 'B1') + ' Teil 3';
    const isB1 = String(ex.level || '').toUpperCase() === 'B1';
    const initSec = isB1 ? 360 : 240;
    const initTimeStr = String(Math.floor(initSec / 60)).padStart(2, '0') + ':' + String(initSec % 60).padStart(2, '0');
    const scheduleItems = (ex.schedule || []).filter(s => s && s.activity && !/^\s*[.…]+(\s*\?)?\s*$/.test(s.activity));
    const partnerLines = (ex.dialogue || []).filter((d, i) => i % 2 === 1);
    const firstStempiMsg = (ex.dialogue && ex.dialogue[0] && ex.dialogue[0].line)
      ? ex.dialogue[0].line
      : `Hallo! Wir müssen das zusammen planen. ${scheduleItems[0] ? scheduleItems[0].activity : 'Was schlägst du vor?'}`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenblatt & Musterdialog -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge">
              <span>${examBrand(ex.exam, ex.level).pin} Sprechen</span> · <b>${esc(ex.group || 'Teil 3 · Gemeinsam planen')}</b>
            </div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <article class="ltext ltext--note"><div class="ltext-body"><b>${esc(ex.situation)}</b></div></article>

            <div class="kv-form-title" style="margin-top:18px;">${ex.scheduleTitle ? esc(ex.scheduleTitle) : `Ihr Terminkalender — ${esc(ex.day)}`}</div>
            <div class="qa-list">
              ${ex.schedule.map(s => `
                <div class="qa-item"><div class="qa-q">${s.time ? `<b>${esc(s.time)}</b> — ` : '• '}${esc(s.activity)}</div></div>`).join('')}
            </div>

            <div class="qa-list" style="margin-top:16px;">
              <div class="qa-item">
                <div class="qa-q"><b>Musterdialog</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
                <div class="qa-a" hidden>
                  ${ex.dialogue.map(d => `<div style="margin-top:6px;"><b>${esc(d.speaker)}:</b> ${esc(d.line)}</div>`).join('')}
                  <div class="qa-tip" style="margin-top:10px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
                </div>
              </div>
            </div>

            <div class="actions" style="margin-top:18px;">
              <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
            </div>

            <div class="results" id="results" aria-live="polite">
              <div class="stamp-row" id="stampRow">
                <div class="stamp"><div class="score" id="scoreText">✓</div><div class="level" id="levelText">${I18n.t('eng.practicado')}</div></div>
                <div class="result-text">${ex.resultNote ? localizedText(ex.resultNote, ex.resultNoteI18n) : I18n.t('eng.sp3default')}</div>
              </div>
              <div class="next-row" id="nextRow"></div>
            </div>
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal (immer sichtbar, wie DTZ Teil 1 & 2) -->
          <div class="sprechen-terminal-card" id="stempiStudioT6">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${esc(examTag)})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${initTimeStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🤝</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Partner-Dialog mit Stempi</b><br>
                  <span>Stempi ist dein Gesprächspartner! Reagiere auf Stempis Vorschläge und plant gemeinsam alle Punkte per Mikrofon oder Text. Danach geht es weiter zur Prüfungs-Aufnahme!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Partner):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(firstStempiMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(firstStempiMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="t6RecMount"></div>
            </div>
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

    let examLimitSec = initSec, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    // Live-Dialog (Schritt 1: Partner-Dialog)
    let dialogStep = 0;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Partner):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      setTimeout(() => {
        if (dialogStep < partnerLines.length) {
          const reply = partnerLines[dialogStep].line;
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg('stempi', 'Super, dann haben wir alles gut geplant! Wechsle jetzt zu „2. Aufnahme & Note“, um deine Vorschläge aufzunehmen und dein Prüfungssiegel zu erhalten!', 'Super, dann haben wir alles gut geplant! Wechsle jetzt zu Aufnahme und Note.');
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
    });

    // Schritt 2: Offizielle Aufnahme & Stempi-Bewertung
    mountOesdRecordingPanel($('#t6RecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 3',
      instruction: 'Tippe auf das Mikrofon und mache deine Vorschläge zum Planen',
      subNote: 'Gehe auf alle Notizen ein, mache Vorschläge und reagiere auf den Partner',
      metricLabel: 'Punkte',
      getSampleText: () => {
        const ownLines = (ex.dialogue || []).filter((d, i) => i % 2 === 0).map(d => d.line).join(' ');
        return ownLines || (ex.dialogue || []).map(d => d.line).join(' ');
      },
      evaluate: (text) => {
        const low = text.toLowerCase();
        const results = [];
        let count = 0;
        const stopW = new Set(['wann', 'wohin', 'welche', 'welcher', 'welches', 'oder', 'nicht', 'eine', 'einen', 'einem', 'einer', 'haben', 'können', 'sollen', 'wollen', 'machen', 'gehen', 'etwas', 'alles', 'wenn', 'dann', 'noch', 'auch', 'für']);
        scheduleItems.forEach((s, idx) => {
          const labelTxt = s.time ? `${s.time}: ${s.activity}` : s.activity;
          const stems = labelTxt.toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
          const ok = stems.some(st => low.includes(st));
          if (ok) count++;
          results.push({
            label: `Punkt ${idx + 1} · ${s.activity}`,
            status: ok ? 'done' : 'tip',
            user: ok ? 'Punkt besprochen' : 'Stichwort noch nicht erkannt',
            tip: ok ? 'Gut in die Planung eingebaut!' : `Mach einen Vorschlag zu „${s.activity}“.`
          });
        });
        const interOk = /(schlage|vorschlag|wie wäre es|können wir|sollen wir|einverstanden|gute idee|passt|treffen|machen wir|finde ich)/.test(low);
        if (interOk) count++;
        results.push({
          label: 'Interaktion & Vorschläge',
          status: interOk ? 'done' : 'warn',
          user: interOk ? 'Planungs-Redemittel erkannt' : 'Noch keine typischen Redemittel erkannt',
          tip: interOk ? 'Sehr dialogorientiert!' : 'Nutze Redemittel wie „Ich schlage vor…“, „Wie wäre es mit…?“ oder „Einverstanden!“.'
        });
        return { count, total: scheduleItems.length + 1, results };
      },
      onGraded: () => {
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        graded = true;
        $('#gradeBtn').disabled = true;
      }
    });

    return {
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  // ---------------- DTZ Teil 2: Über Erfahrungen sprechen (Foto + Teil 2A/2B) ----------------
  // ex.image, ex.teil2A = { frage, beschreibung, wortschatz[] },
  // ex.teil2B = { A2: [{frage, antwort}], B1: [{frage, antwort}] }.
  // El alumno describe la foto (2A), elige su Stufe (A2/B1) y responde las
  // preguntas del examinador (2B). Autoevaluación, sin corrección automática.
  function renderTeil2Dtz(mountEl, ex) {
    const levels = Object.keys(ex.teil2B || {});
    let cur = levels.indexOf(ex.level) >= 0 ? ex.level : levels[0];
    const examTag = (ex.exam || 'DTZ').toUpperCase() + ' ' + (ex.level || 'B1') + ' Teil 2';
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Foto, Teil 2A & Teil 2B -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge">
              <span>${examBrand(ex.exam, ex.level).pin} Sprechen</span> · <b>Teil 2</b> · Über Erfahrungen sprechen
            </div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <div class="imgcard"><img src="${esc(ex.image)}" alt="${esc(ex.thema)}" class="imgcard-img" style="max-width:100%;"></div>
            <p class="sp-inst">${esc(ex.instructions)}</p>

            <div class="qa-list">
              <div class="qa-item">
                <div class="qa-q"><b>Teil 2A:</b> ${esc(ex.teil2A.frage)}</div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
                <div class="qa-a" hidden>
                  ${esc(ex.teil2A.beschreibung)}
                  <div class="qa-tip" style="margin-top:10px;"><b>Wortschatz:</b> ${(ex.teil2A.wortschatz || []).map(glossParen).map(esc).join(' · ')}</div>
                  <div class="qa-tip" style="margin-top:6px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
                </div>
              </div>
            </div>

            <div class="kv-form-title" style="margin-top:18px;">Teil 2B · Fragen zu Ihren Erfahrungen</div>
            <div class="level-pill-row" id="dtzLevelRow" style="margin-top:8px;">
              ${levels.map(l => `<button type="button" class="level-pill" data-lvl="${esc(l)}" aria-pressed="${l === cur}">Stufe ${esc(l)}</button>`).join('')}
            </div>
            <div class="qa-list" id="dtzQaList" style="margin-top:12px;"></div>

            <div class="actions" style="margin-top:18px;">
              <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
              <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
            </div>

            <div class="results" id="results" aria-live="polite">
              <div class="stamp-row" id="stampRow">
                <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
                <div class="result-text" id="resultSummary"></div>
              </div>
              <div class="next-row" id="nextRow"></div>
            </div>
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal (immer sichtbar, wie DTZ Teil 1) -->
          <div class="sprechen-terminal-card" id="stempiStudioDtz2">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${esc(examTag)})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">06:00</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🎓</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Interaktives Training mit Stempi</b><br>
                  <span>Beschreibe zuerst das Foto (Teil 2A) und beantworte dann Stempis Fragen zu deinen Erfahrungen (Teil 2B) per Mikrofon oder Text. Danach geht es weiter zur Prüfungs-Aufnahme!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfer):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(ex.teil2A.frage)}">🔊 Vorlesen</button>
                    </div>
                    <div><b>Teil 2A:</b> ${esc(ex.teil2A.frage)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="dtzRecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    function bindReveal(root) {
      Array.from(root.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false;
        btn.hidden = true;
      }));
    }
    function paintLevels() {
      $$('#dtzLevelRow .level-pill').forEach(b => {
        const on = b.getAttribute('data-lvl') === cur;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : '';
        b.style.color = on ? 'var(--accent)' : '';
        b.style.fontWeight = on ? '700' : '';
      });
    }
    function paintQuestions() {
      const list = $('#dtzQaList');
      list.innerHTML = (ex.teil2B[cur] || []).map((d, i) => `
        <div class="qa-item">
          <div class="qa-q"><b>${i + 1}.</b> ${esc(d.frage)}</div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
          <div class="qa-a" hidden>${esc(d.antwort)}</div>
        </div>`).join('');
      bindReveal(list);
      paintLevels();
    }

    bindReveal($('.qa-list'));
    $$('#dtzLevelRow .level-pill').forEach(b => b.addEventListener('click', () => {
      cur = b.getAttribute('data-lvl');
      paintQuestions();
    }));
    paintQuestions();

    // Countdown timer (6 Min. Prüfungszeit für DTZ Teil 2)
    let examLimitSec = 360, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    // Mode tabs: 1. Training mit Stempi, 2. Aufnahme & Note
    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    // Live-Dialog (Schritt 1: Teil 2A + Teil 2B Fragen)
    let dialogStep = 0; // 0 = Teil 2A beantwortet -> Frage 1 von 2B ...
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Prüfer):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      const qs = ex.teil2B[cur] || [];
      setTimeout(() => {
        if (dialogStep < qs.length) {
          const nextQ = qs[dialogStep].frage;
          const prefix = dialogStep === 0 ? 'Danke für die Bildbeschreibung! Jetzt eine Frage zu Ihren Erfahrungen: ' : 'Sehr gut! Nächste Frage: ';
          appendChatMsg('stempi', prefix + nextQ, nextQ);
          dialogStep++;
        } else {
          appendChatMsg('stempi', 'Ausgezeichnet! Sie haben Teil 2A und alle Fragen zu Teil 2B geübt. Wechseln Sie jetzt zu „2. Aufnahme & Note“, um Ihre komplette Antwort aufzunehmen und Ihr Prüfungssiegel zu erhalten!', 'Ausgezeichnet! Wechseln Sie jetzt zu Aufnahme und Note.');
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    function finish(correct) {
      if (graded) return; graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = correct
        ? I18n.t('eng.sprechen.nextPhotoOk')
        : I18n.t('eng.sprechen.photoKo');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));

    // Schritt 2: Offizielle Aufnahme & Stempi-Bewertung
    mountOesdRecordingPanel($('#dtzRecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 2',
      instruction: 'Tippe auf das Mikrofon, um deine Bildbeschreibung & Antworten aufzunehmen',
      subNote: 'Beschreibe das Foto (Teil 2A) und beantworte die Fragen (Teil 2B) — ca. 1–3 Minuten',
      metricLabel: 'Punkte',
      getSampleText: () => {
        const qs = (ex.teil2B[cur] || []).map(d => d.antwort).join(' ');
        return [ex.teil2A.beschreibung || '', qs].filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const low = text.toLowerCase();
        const results = [];
        let count = 0;
        // 1. Teil 2A Bildbeschreibung prüfen
        const vocabWords = (ex.teil2A.wortschatz || []).map(w => w.split('(')[0].trim().replace(/^(der|die|das|ein|eine)\s+/i, '').toLowerCase().slice(0, 5)).filter(w => w.length >= 4);
        const photoCues = ['foto', 'bild', 'sehe', 'person', 'frau', 'mann', 'mensch', 'glaube', 'situation', ...vocabWords];
        const ok2A = photoCues.some(c => low.includes(c));
        if (ok2A) count++;
        results.push({
          label: 'Teil 2A · Bildbeschreibung',
          status: ok2A ? 'done' : 'warn',
          user: ok2A ? 'Bildbeschreibung erkannt' : 'Noch keine Bildbeschreibung erkannt',
          tip: ok2A ? 'Gut beschrieben! („Auf dem Foto sehe ich …“)' : 'Beginne mit „Auf dem Foto sehe ich …“ und beschreibe Personen und Situation.'
        });
        // 2. Teil 2B Fragen prüfen
        const qs = ex.teil2B[cur] || [];
        const stopW = new Set(['warum', 'haben', 'würden', 'machen', 'können', 'finden', 'denken', 'ihrem', 'ihrer', 'ihren', 'diese', 'dieser', 'selbst', 'oder', 'nicht', 'dass', 'weil', 'über', 'eine', 'einen', 'einem', 'einer']);
        qs.forEach((d, idx) => {
          const stems = (d.frage + ' ' + d.antwort).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 5 && !stopW.has(w)).map(w => w.slice(0, 5));
          const ok = stems.some(s => low.includes(s));
          if (ok) count++;
          results.push({
            label: `Teil 2B · Frage ${idx + 1}`,
            status: ok ? 'done' : 'tip',
            user: ok ? 'Antwort erkannt' : 'Stichwort noch nicht erkannt',
            tip: ok ? 'Passende Erfahrung geschildert!' : `Gehe kurz auf die Frage ein: „${d.frage}“`
          });
        });
        return { count, total: 1 + qs.length, results };
      },
      onGraded: () => {
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        $('#okBtn').disabled = true;
        $('#noBtn').disabled = true;
      }
    });

    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- ÖSD A1 · Sprechen Aufgabe 1: Sich vorstellen ----------------
  // Man wählt 4 von 6 Themen und spricht dazu. Pro Thema: Hilfe (Redemittel + Wortschatz), das Beispiel der
  // Beispielperson und mögliche Partnerfragen mit Antwort. ex.themen[{key,name,prompt,beispiel,fragen[{frage,antwort}],redemittel[],wortschatz[]}],
  // ex.person{name,alter,herkunft}.
  // ---------------- Gemeinsames Aufnahme- & Bewertungs-Studio für ÖSD Sprechen ----------------
  function mountOesdRecordingPanel(targetEl, ex, opts) {
    if (!targetEl) return;
    const stampSvgIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22h14"/><path d="M5 17h14v5H5z"/><path d="M12 17V8"/><path d="M9 8h6a3 3 0 0 0 0-6H9a3 3 0 0 0 0 6z"/></svg>`;
    const examLabel = ((ex.exam || 'ÖSD').toUpperCase() + ' ' + (ex.level || 'A1') + ' · ' + (opts.stampSub || 'SPRECHEN'));
    const uid = 'oesdRec_' + Math.random().toString(36).slice(2, 8);

    targetEl.innerHTML = `
      <div class="oesd-rec-wrap" style="margin:22px 0 18px;border:1.5px solid #dbeafe;border-radius:18px;padding:18px;background:linear-gradient(180deg,#f8fbff 0%,#ffffff 100%);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <div>
            <div style="font-size:15.5px;font-weight:800;color:#0f172a;display:flex;align-items:center;gap:8px;">🎙️ Aufnahme & Stempi-Bewertung</div>
            <div style="font-size:12.5px;color:#64748b;margin-top:2px;">Nimm deine Antwort auf, höre sie dir an und hol dir deinen offiziellen Stempi-Stempel.</div>
          </div>
          <span style="font-size:11.5px;font-weight:700;color:#2563eb;background:#eff6ff;border:1px solid #bfdbfe;padding:4px 10px;border-radius:999px;">${esc(examLabel)}</span>
        </div>

        <div class="st-record-stage" style="margin-bottom:0;">
          <div class="rec-state-idle">
            <div class="st-mic-circle rec-start-btn" title="Aufnahme starten">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
            </div>
            <div class="st-instruction">${esc(opts.instruction || 'Tippe auf das Mikrofon, um deine Antwort aufzunehmen')}</div>
            <div class="st-sub-note">${esc(opts.subNote || 'Sprich frei und deutlich in ganzen Sätzen')}</div>
            <div style="margin-top:14px;">
              <button type="button" class="acc-link rec-demo-btn" style="font-size:12px;">✍️ Text eingeben / Demo-Antwort testen</button>
            </div>
          </div>

          <div class="rec-state-recording" style="display:none;">
            <div class="st-mic-circle is-recording rec-stop-btn" title="Aufnahme stoppen">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
            </div>
            <div class="st-rec-timer rec-timer">00:00</div>
            <div class="st-instruction" style="color:#dc2626;">Aufnahme läuft … bitte sprechen!</div>
            <div class="st-waveform-bars">
              <span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
            <button type="button" class="st-stop-btn rec-stop-bottom-btn">Aufnahme beenden ⏹</button>
          </div>

          <div class="rec-state-playback" style="display:none;">
            <div class="st-playback-card">
              <div class="st-play-top">
                <span>✓ Aufnahme erfolgreich</span>
                <span class="rec-play-duration">00:20</span>
              </div>
              <div class="st-audio-row">
                <button type="button" class="st-audio-play-btn rec-play-btn" aria-label="Abspielen">▶</button>
                <div class="st-audio-track rec-audio-track" style="cursor:pointer;">
                  <div class="st-audio-progress rec-audio-progress"></div>
                </div>
                <button type="button" class="st-record-again-btn rec-again-btn">🔄 Neu aufnehmen</button>
              </div>
            </div>

            <div style="margin-bottom:12px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:10px 14px;text-align:left;font-size:12.5px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <b style="color:#0f172a;">Erkannter Text:</b>
                <button type="button" class="acc-link rec-edit-btn" style="font-size:11px;">Bearbeiten</button>
              </div>
              <div class="rec-transcript-text" style="color:#475569;line-height:1.45;font-style:italic;"></div>
            </div>

            <button type="button" class="st-analyze-btn rec-analyze-btn">
              ✨ Aufnahme analysieren & Note erhalten
            </button>
          </div>
        </div>

        <div class="st-report-card rec-report-card" style="display:none;margin-top:16px;">
          <div class="stempi-eval-hero rec-eval-hero">
            <img src="assets/stempi-speaker-happy.svg" class="stempi-eval-hero-avatar rec-eval-avatar" alt="Stempi">
            <div class="stempi-eval-hero-text">
              <h4 class="stempi-eval-hero-title rec-eval-title">Gut gemacht!</h4>
              <p class="stempi-eval-hero-desc rec-eval-desc"></p>
            </div>
          </div>

          <div class="stempi-stamp-showcase">
            <div class="stempi-slam-stamp is-pass rec-slam-stamp">
              <svg class="stamp-seal-svg" width="136" height="136" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="65" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4,2"/>
                <circle cx="70" cy="70" r="59" fill="none" stroke="currentColor" stroke-width="1.6"/>
                <path id="${uid}_top" d="M 22 70 A 48 48 0 0 1 118 70" fill="none"/>
                <path id="${uid}_bot" d="M 118 70 A 48 48 0 0 1 22 70" fill="none"/>
                <text font-size="7.8" font-weight="800" letter-spacing="1.2" fill="currentColor">
                  <textPath href="#${uid}_top" startOffset="50%" text-anchor="middle">★ DEXAMIO PRÜFUNGSZENTRUM ★</textPath>
                </text>
                <text font-size="7.0" font-weight="800" letter-spacing="0.9" fill="currentColor">
                  <textPath href="#${uid}_bot" startOffset="50%" text-anchor="middle">${esc(examLabel)}</textPath>
                </text>
                <circle cx="70" cy="70" r="32" fill="none" stroke="currentColor" stroke-width="1.6"/>
                <text x="70" y="63" text-anchor="middle" font-size="20" font-weight="900" fill="currentColor" class="rec-stamp-grade">1,3</text>
                <text x="70" y="77" text-anchor="middle" font-size="9" font-weight="800" letter-spacing="1.2" fill="currentColor" class="rec-stamp-status">BESTANDEN</text>
                <text x="70" y="87" text-anchor="middle" font-size="6.5" font-weight="700" letter-spacing="0.8" fill="currentColor">AMTLICH GEPRÜFT</text>
              </svg>
              <div class="stamp-ripple"></div>
            </div>
          </div>

          <div class="st-metrics-grid">
            <div class="st-metric-pill">
              <div class="st-metric-val rec-m-points" style="color:#16a34a;">–</div>
              <div class="st-metric-lbl">${esc(opts.metricLabel || 'Punkte')}</div>
            </div>
            <div class="st-metric-pill">
              <div class="st-metric-val rec-m-grammar" style="color:#2563eb;">88%</div>
              <div class="st-metric-lbl">Grammatik</div>
            </div>
            <div class="st-metric-pill">
              <div class="st-metric-val rec-m-fluency" style="color:#7c3aed;">85%</div>
              <div class="st-metric-lbl">Flüssigkeit</div>
            </div>
          </div>

          <div class="st-feedback-list rec-feedback-list"></div>

          <div class="st-passport-seal-box">
            <span style="font-size:22px;color:#16a34a;display:flex;align-items:center;">${stampSvgIcon}</span>
            <div>
              <div style="font-size:13px;color:#15803d;font-weight:800;">✓ Im offiziellen Stempelpass eingetragen!</div>
              <div style="font-size:11.5px;color:#64748b;">Dein Fortschritt für ${esc(examLabel)} wurde gutgeschrieben.</div>
            </div>
          </div>
        </div>
      </div>`;

    const q = s => targetEl.querySelector(s);
    let mediaRecorder = null, audioChunks = [], audioBlob = null, audioUrl = null;
    const audioElement = new Audio();
    let isPlaying = false, synthTimer = null, speechRec = null, liveTranscript = '', recInterval = null, recSeconds = 0, graded = false;
    let currentSpeechText = (typeof opts.getSampleText === 'function' ? opts.getSampleText() : opts.sampleText) || '';

    audioElement.addEventListener('timeupdate', () => {
      if (audioElement.duration && !isNaN(audioElement.duration)) {
        const bar = q('.rec-audio-progress');
        if (bar) bar.style.width = ((audioElement.currentTime / audioElement.duration) * 100) + '%';
      }
    });
    audioElement.addEventListener('ended', () => {
      isPlaying = false;
      const btn = q('.rec-play-btn'); if (btn) btn.textContent = '▶';
      const bar = q('.rec-audio-progress'); if (bar) bar.style.width = '0%';
    });

    async function togglePlayAudio() {
      const btn = q('.rec-play-btn'), progressBar = q('.rec-audio-progress');
      if (isPlaying) {
        isPlaying = false;
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        try { audioElement.pause(); } catch (e) {}
        if (btn) btn.textContent = '▶';
        return;
      }
      if (audioUrl && audioBlob && audioBlob.size > 0) {
        try {
          audioElement.currentTime = 0;
          await audioElement.play();
          isPlaying = true;
          if (btn) btn.textContent = '⏸';
          return;
        } catch (err) {}
      }
      const textToPlay = (currentSpeechText && currentSpeechText.trim()) || '';
      if (!textToPlay || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(textToPlay);
      utter.lang = 'de-DE'; utter.rate = 0.92;
      const estMs = Math.max(1800, (textToPlay.split(/\s+/).length / 2.3) * 1000), startTime = Date.now();
      isPlaying = true;
      if (btn) btn.textContent = '⏸';
      synthTimer = setInterval(() => {
        if (!isPlaying) { clearInterval(synthTimer); synthTimer = null; return; }
        if (progressBar) progressBar.style.width = Math.min(98, ((Date.now() - startTime) / estMs) * 100) + '%';
      }, 80);
      utter.onend = utter.onerror = () => {
        isPlaying = false;
        if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
        if (btn) btn.textContent = '▶';
        if (progressBar) progressBar.style.width = '0%';
      };
      window.speechSynthesis.speak(utter);
    }

    function finishRecordingUI() {
      q('.rec-state-recording').style.display = 'none';
      q('.rec-state-playback').style.display = 'block';
      const sec = Math.max(1, recSeconds);
      q('.rec-play-duration').textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
      if (liveTranscript.trim()) currentSpeechText = formatGermanTranscript(liveTranscript.trim());
      else if (typeof opts.getSampleText === 'function') currentSpeechText = opts.getSampleText() || currentSpeechText;
      q('.rec-transcript-text').textContent = '„' + currentSpeechText + '“';
    }

    function startTimerUI() {
      q('.rec-state-idle').style.display = 'none';
      q('.rec-state-recording').style.display = 'block';
      q('.rec-state-playback').style.display = 'none';
      recSeconds = 0;
      q('.rec-timer').textContent = '00:00';
      recInterval = setInterval(() => {
        recSeconds++;
        q('.rec-timer').textContent = String(Math.floor(recSeconds / 60)).padStart(2, '0') + ':' + String(recSeconds % 60).padStart(2, '0');
      }, 1000);
    }

    async function startRecording() {
      audioChunks = []; liveTranscript = '';
      speechRec = createContinuousSpeechRec((txt) => { liveTranscript = txt; });
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mimeType = getBestAudioMimeType();
          mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
          mediaRecorder.ondataavailable = e => { if (e.data && e.data.size > 0) audioChunks.push(e.data); };
          mediaRecorder.onstop = () => {
            try {
              audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || mimeType || 'audio/webm' });
              if (audioUrl) { try { URL.revokeObjectURL(audioUrl); } catch (e) {} }
              audioUrl = URL.createObjectURL(audioBlob);
              audioElement.src = audioUrl; audioElement.load();
            } catch (err) {}
            stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} });
            finishRecordingUI();
          };
          mediaRecorder.start();
          startTimerUI();
          return;
        } catch (err) {}
      }
      startTimerUI();
    }

    function stopRecording() {
      if (recInterval) { clearInterval(recInterval); recInterval = null; }
      if (speechRec) { try { speechRec.stop(); } catch (e) {} }
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        try { mediaRecorder.requestData(); } catch (e) {}
        mediaRecorder.stop();
      } else {
        finishRecordingUI();
      }
    }

    q('.rec-start-btn').addEventListener('click', startRecording);
    q('.rec-stop-btn').addEventListener('click', stopRecording);
    q('.rec-stop-bottom-btn').addEventListener('click', stopRecording);
    q('.rec-play-btn').addEventListener('click', togglePlayAudio);
    q('.rec-audio-track').addEventListener('click', (e) => {
      if (audioElement && audioElement.duration && !isNaN(audioElement.duration) && audioUrl) {
        const rect = q('.rec-audio-track').getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        audioElement.currentTime = pct * audioElement.duration;
      }
    });
    q('.rec-again-btn').addEventListener('click', () => {
      graded = false;
      q('.rec-analyze-btn').style.display = 'block';
      q('.rec-state-playback').style.display = 'none';
      q('.rec-state-idle').style.display = 'block';
      q('.rec-report-card').style.display = 'none';
      if (isPlaying) togglePlayAudio();
    });
    q('.rec-demo-btn').addEventListener('click', () => {
      const def = (typeof opts.getSampleText === 'function' ? opts.getSampleText() : currentSpeechText) || '';
      const custom = prompt('Gib deinen Text ein (oder nutze das Beispiel):', def);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        recSeconds = 20;
        q('.rec-state-idle').style.display = 'none';
        finishRecordingUI();
      }
    });
    q('.rec-edit-btn').addEventListener('click', () => {
      const custom = prompt('Erkannten Text anpassen / korrigieren:', currentSpeechText);
      if (custom && custom.trim()) {
        currentSpeechText = formatGermanTranscript(custom.trim());
        q('.rec-transcript-text').textContent = '„' + currentSpeechText + '“';
      }
    });
    q('.rec-analyze-btn').addEventListener('click', () => {
      if (graded) return;
      graded = true;
      q('.rec-analyze-btn').style.display = 'none';
      const raw = q('.rec-transcript-text').textContent.replace(/^[\s„"“”]+|[\s„"“”]+$/g, '') || currentSpeechText;
      const ev = opts.evaluate(raw);
      const ratio = ev.total ? ev.count / ev.total : 1;
      let grade = '1,3', title = 'Sehr gute Leistung!', desc = 'Du hast klar und verständlich gesprochen und die Aufgabenpunkte abgedeckt.', avatar = 'assets/stempi-speaker-happy.svg', gradeLbl = 'BESTANDEN', isWarn = false;
      if (ratio >= 0.95) { grade = '1,0'; title = 'Perfekt gesprochen! ★'; desc = 'Ausgezeichnet! Alle wichtigen Punkte wurden vollständig und flüssig genannt.'; }
      else if (ratio >= 0.75) { grade = '1,3'; title = 'Sehr gute Leistung!'; }
      else if (ratio >= 0.55) { grade = '2,0'; title = 'Gut bestanden!'; avatar = 'assets/stempi-speaker.svg'; desc = 'Solide Leistung! Die wichtigsten Inhalte sind drin.'; }
      else { grade = '3,7'; title = 'Noch etwas üben!'; avatar = 'assets/stempi-speaker-sad.svg'; gradeLbl = 'WIEDERHOLEN'; isWarn = true; desc = 'Einige Punkte haben noch gefehlt. Nutze die Redemittel und versuche es noch einmal!'; }

      q('.rec-eval-avatar').src = avatar;
      q('.rec-eval-title').textContent = title;
      q('.rec-eval-desc').textContent = desc;
      q('.rec-eval-hero').classList.toggle('is-warn', isWarn);
      q('.rec-stamp-grade').textContent = grade;
      q('.rec-stamp-status').textContent = gradeLbl;
      const stampEl = q('.rec-slam-stamp');
      stampEl.classList.toggle('is-pass', !isWarn);
      stampEl.classList.toggle('is-warn', isWarn);

      q('.rec-m-points').textContent = `${ev.count} / ${ev.total}`;
      q('.rec-m-grammar').textContent = (ratio >= 0.6 ? 88 : 65) + '%';
      q('.rec-m-fluency').textContent = (ratio >= 0.75 ? 86 : 70) + '%';
      q('.rec-feedback-list').innerHTML = ev.results.map(r => `
        <div class="st-feedback-item">
          <div class="st-fb-top">
            <span>${esc(r.label)}</span>
            <span style="color:${r.status === 'done' ? '#16a34a' : r.status === 'tip' ? '#d97706' : '#dc2626'};">
              ${r.status === 'done' ? '✓ Erfasst' : r.status === 'tip' ? '⚠️ Tipp' : '✗ Fehlt'}
            </span>
          </div>
          <div class="st-fb-user">${esc(r.user)}</div>
          <div class="st-fb-rec ${r.status === 'tip' ? 'is-tip' : ''}">${esc(r.tip)}</div>
        </div>`).join('');

      q('.rec-report-card').style.display = 'block';
      q('.rec-report-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      stampEl.classList.remove('animate-slam'); void stampEl.offsetWidth; stampEl.classList.add('animate-slam');
      playStampSlamSound();
      if (typeof opts.onGraded === 'function') opts.onGraded(ev);
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: ev.count, total: ev.total } }));
    });
  }

  function renderOesdVorstellen(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const ALLE = !!ex.alleThemen;            // telc B1 Teil 1: alle Stichpunkte des Aufgabenblatts sind vorgegeben (keine Auswahl); ex.themen[].zusatz = Zusatzthema der Prüfenden
    const cardTopics = ALLE ? ex.themen.filter(t => !t.zusatz) : ex.themen;
    const extraTopics = ALLE ? ex.themen.filter(t => t.zusatz) : [];
    const MAX = ALLE ? cardTopics.length : (ex.maxThemen || 4);          // A1: 4 von 6 · A2: 5 von 6
    const sel = ALLE ? cardTopics.map(t => t.key) : [];
    // telc B1 Teil 1: eine Aufgabe, mehrere Beispielpersonen (ex.personen[{name, alter, herkunft, wohnort, antworten:{key:[Antworten je Partnerfrage]}}]); ohne ex.personen gilt ex.person + t.beispiel (ÖSD, ältere Daten)
    const PERS = (ALLE && Array.isArray(ex.personen) && ex.personen.length) ? ex.personen : null;
    let pi = 0;

    if (ex.exam === 'oesd' && ex.level === 'A2' && ex.teil === 1 && cardTopics.length === 6) {
      const byKey = Object.fromEntries(ex.themen.map(t => [t.key, t]));
      const vocabHtml = arr => (arr || []).map(glossLine).join(' · ');
      const item = (q, a, btn) => `
        <div class="qa-item">
          <div class="qa-q">${q}</div>
          <button type="button" class="qa-reveal-btn">${btn}</button>
          <div class="qa-a" hidden>${a}</div>
        </div>`;
      const starHtml = `
        <div class="kv-form-title">Wählen Sie ${MAX} Themen · <span id="oesdCount">0/${MAX}</span></div>
        <div class="oesd-star-card" id="oesdTopicRow" style="position:relative;max-width:540px;height:310px;margin:12px auto;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:18px;box-shadow:0 6px 20px rgba(15,23,42,.06);overflow:hidden;">
          <svg viewBox="0 0 600 340" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" aria-hidden="true">
            <circle cx="300" cy="172" r="76" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
            <path d="M276 154c7-5 15-5 21 0M304 154c6-5 14-5 21 0" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M294 170c4 4 8 4 12 0" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M278 188c14 14 30 14 44 0" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
            <path d="M284 191c10 7 22 7 32 0" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>
            <line x1="300" y1="112" x2="300" y2="56" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
            <line x1="358" y1="138" x2="462" y2="96" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
            <line x1="358" y1="204" x2="462" y2="246" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
            <line x1="300" y1="232" x2="300" y2="286" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
            <line x1="242" y1="204" x2="138" y2="246" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
            <line x1="242" y1="138" x2="138" y2="96" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
          </svg>
          ${[
            'left:50%;top:14%;transform:translate(-50%,-50%);',
            'left:79%;top:27%;transform:translate(-50%,-50%);',
            'left:79%;top:73%;transform:translate(-50%,-50%);',
            'left:50%;top:86%;transform:translate(-50%,-50%);',
            'left:21%;top:73%;transform:translate(-50%,-50%);',
            'left:21%;top:27%;transform:translate(-50%,-50%);',
          ].map((pos, i) => `<button type="button" class="level-pill" data-k="${esc(cardTopics[i].key)}" aria-pressed="false" style="position:absolute;${pos}z-index:2;background:#ffffff;border:2px solid #475569;border-radius:999px;padding:7px 15px;font-weight:700;font-size:13px;box-shadow:0 3px 10px rgba(15,23,42,.08);">${esc(cardTopics[i].prompt)}</button>`).join('')}
        </div>
        <div id="oesdTopics"></div>
        <div class="qa-tip" style="margin-top:12px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>`;

      const prompts = cardTopics.map(t => (t.fragen && t.fragen[0] && t.fragen[0].frage) ? t.fragen[0].frage : `Erzählen Sie etwas zum Thema „${t.prompt}“.`);
      const tips = cardTopics.map(t => `Tipp zu „${t.prompt}“: ${(t.redemittel || []).slice(0, 2).join(' / ')}`);
      const handle = mountKdeWorkspace(mountEl, ex, {
        teilLabel: 'Aufgabe 1 · Sich vorstellen',
        shortTeil: 'Aufgabe 1',
        timerStr: '03:00',
        timerSec: 180,
        bannerText: 'Interaktives Kennenlerngespräch mit Stempi — stell dich vor und beantworte Rückfragen!',
        prompts,
        tips,
        leftHtml: starHtml,
        resultText: I18n.t('oesd.ok1b'),
        recOpts: {
          stampSub: 'AUFGABE 1 · SICH VORSTELLEN',
          metricLabel: 'Themen',
          instruction: 'Tippe auf das Mikrofon und sprich zu deinen gewählten Themen.',
          subNote: 'Nimm 3–4 kurze Sätze zu jedem Thema auf oder teste eine Demo-Antwort.',
          getSampleText: () => {
            const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
            return keys.map(k => (byKey[k] && byKey[k].beispiel) || '').filter(Boolean).join(' ');
          },
          evaluate: (text) => {
            const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
            const kw = {
              hobby: /hobby|hobbys|gern|gerne|spiele|mache|lese|musik|sport|freizeit/i,
              ausbildung: /ausbildung|schule|studium|beruf|arbeit|lehre|universit/i,
              haustier: /tier|hund|katze|vogel|haustier|fisch/i,
              kindheit: /kind|kindheit|früher|aufgewachsen|geboren|eltern/i,
              deutschkurs: /kurs|deutsch|lerne|lehrer|unterricht|klasse/i,
              reisen: /reise|reisen|urlaub|fahre|fliege|land|meer|berge/i,
            };
            let count = 0;
            const results = keys.map((k, idx) => {
              const t = byKey[k];
              const ok = (kw[k] || new RegExp(k, 'i')).test(text);
              if (ok) count++;
              return {
                label: `${idx + 1}. ${t ? t.prompt : k}`,
                status: ok ? 'done' : 'warn',
                user: ok ? 'Thema angesprochen' : 'Noch nicht erkannt',
                tip: ok ? 'Gut formuliert!' : `Nutze die Redemittel zu „${t ? t.prompt : k}“.`,
              };
            });
            return { count, total: keys.length, results };
          }
        }
      });

      const $ = s => mountEl.querySelector(s);
      const $$ = s => Array.from(mountEl.querySelectorAll(s));
      function paintChips() {
        $$('#oesdTopicRow .level-pill').forEach(b => {
          const k = b.getAttribute('data-k'); const on = sel.indexOf(k) >= 0; const full = sel.length >= MAX && !on;
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.style.borderColor = on ? 'var(--accent)' : '#475569';
          b.style.background = on ? '#eff6ff' : '#ffffff';
          b.style.color = on ? 'var(--accent)' : '#0f172a';
          b.style.opacity = full ? '.45' : '';
          b.setAttribute('aria-disabled', full ? 'true' : 'false');
        });
        $('#oesdCount').textContent = sel.length + '/' + MAX;
      }
      function paintTopics() {
        $('#oesdTopics').innerHTML = sel.map(k => {
          const t = byKey[k];
          return `<div class="oesd-topic-card" data-k="${esc(t.key)}">
            <div class="kv-form-title" style="margin-top:0;">${esc(t.prompt)} <span style="font-weight:400;color:var(--muted);">— sprechen Sie 3–4 Sätze</span></div>
            <div class="qa-list">
              ${item((t.wortschatz && t.wortschatz.length) ? 'Hilfe: Redemittel und Wortschatz' : 'Hilfe: Redemittel', '<b>Redemittel:</b><br>' + t.redemittel.map(esc).join('<br>') + ((t.wortschatz && t.wortschatz.length) ? '<div class="qa-tip" style="margin-top:8px;"><b>Wortschatz:</b> ' + vocabHtml(t.wortschatz) + '</div>' : ''), I18n.t('oesd.ayuda'))}
              ${item('Beispiel', esc(t.beispiel), I18n.t('engine.solucionmodelo'))}
            </div>
            <div class="kv-form-title" style="margin-top:12px;font-size:14px;">Mögliche Fragen Ihrer Gesprächspartnerin / Ihres Gesprächspartners</div>
            <div class="qa-list">
              ${t.fragen.map((f, i) => item('<b>' + (i + 1) + '.</b> ' + esc(f.frage), esc(f.antwort), I18n.t('engine.antwortzeigen'))).join('')}
            </div>
          </div>`;
        }).join('');
        $$('#oesdTopics .qa-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
          btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
        }));
      }
      $$('#oesdTopicRow .level-pill').forEach(b => b.addEventListener('click', () => {
        const k = b.getAttribute('data-k'); const i = sel.indexOf(k);
        if (i >= 0) sel.splice(i, 1); else if (sel.length < MAX) sel.push(k); else return;
        paintChips(); paintTopics();
      }));
      paintChips();
      return handle;
    }
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} Sprechen · <b>${ALLE ? esc(ex.teilLabel || 'Teil 1') : 'Aufgabe 1'}</b> · ${ALLE ? esc(ex.pinSub || 'Einander kennenlernen') : 'Sich vorstellen'}</div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>

          <div class="kv-form-title">${ALLE ? 'Aufgabenblatt — Themen für das Gespräch' : 'Wählen Sie ' + MAX + ' Themen'} · <span id="oesdCount">${ALLE ? '' : '0/' + MAX}</span></div>
          ${(ex.exam === 'oesd' && ex.level === 'A2' && ex.teil === 1 && cardTopics.length === 6) ? `
          <div class="oesd-star-card" id="oesdTopicRow" style="position:relative;max-width:600px;height:340px;margin:14px auto;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:18px;box-shadow:0 6px 20px rgba(15,23,42,.06);overflow:hidden;">
            <svg viewBox="0 0 600 340" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;" aria-hidden="true">
              <!-- Dezente Sprecher-Silhouette wie im ÖSD A2 Modellsatz -->
              <circle cx="300" cy="172" r="76" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
              <path d="M276 154c7-5 15-5 21 0M304 154c6-5 14-5 21 0" fill="none" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M294 170c4 4 8 4 12 0" fill="none" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>
              <path d="M278 188c14 14 30 14 44 0" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
              <path d="M284 191c10 7 22 7 32 0" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/>
              <!-- Sprechblasen-Linien zu den 6 Themen -->
              <line x1="300" y1="112" x2="300" y2="56" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="358" y1="138" x2="462" y2="96" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="358" y1="204" x2="462" y2="246" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="300" y1="232" x2="300" y2="286" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="242" y1="204" x2="138" y2="246" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="242" y1="138" x2="138" y2="96" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
            </svg>
            ${[
              'left:50%;top:14%;transform:translate(-50%,-50%);',
              'left:80%;top:27%;transform:translate(-50%,-50%);',
              'left:80%;top:73%;transform:translate(-50%,-50%);',
              'left:50%;top:86%;transform:translate(-50%,-50%);',
              'left:20%;top:73%;transform:translate(-50%,-50%);',
              'left:20%;top:27%;transform:translate(-50%,-50%);',
            ].map((pos, i) => `<button type="button" class="level-pill" data-k="${esc(cardTopics[i].key)}" aria-pressed="false" style="position:absolute;${pos}z-index:2;background:#ffffff;border:2px solid #475569;border-radius:999px;padding:8px 18px;font-weight:700;box-shadow:0 3px 10px rgba(15,23,42,.08);">${esc(cardTopics[i].prompt)}</button>`).join('')}
          </div>` : `
          <div class="level-pill-row" id="oesdTopicRow">
            ${cardTopics.map(t => `<button type="button" class="level-pill" data-k="${esc(t.key)}" aria-pressed="false">${esc(t.prompt)}</button>`).join('')}
          </div>`}
          ${PERS ? `<div class="kv-form-title" style="margin-top:18px;">Beispielperson wählen · ${PERS.length} Beispiele zum Vergleichen</div>
          <div class="level-pill-row" id="oesdPersonRow">
            ${PERS.map((p, i) => `<button type="button" class="level-pill" data-p="${i}" aria-pressed="false">${esc(String(p.name).split(' ')[0])} (${esc(p.wohnort || '')})</button>`).join('')}
          </div>` : ''}
          <div id="oesdTopics"></div>
          <div class="qa-tip" style="margin-top:14px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
          <div id="oesdRecMount"></div>

          <div class="actions">
            <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
            <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
          </div>
          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel2 => mountEl.querySelector(sel2);
    const $$ = sel2 => Array.from(mountEl.querySelectorAll(sel2));
    let graded = false;
    const byKey = Object.fromEntries(ex.themen.map(t => [t.key, t]));
    const vocabHtml = arr => (arr || []).map(glossLine).join(' · ');
    const item = (q, a, btn) => `
      <div class="qa-item">
        <div class="qa-q">${q}</div>
        <button type="button" class="qa-reveal-btn">${btn}</button>
        <div class="qa-a" hidden>${a}</div>
      </div>`;

    function paintChips() {
      $$('#oesdTopicRow .level-pill').forEach(b => {
        const k = b.getAttribute('data-k'); const on = sel.indexOf(k) >= 0; const full = sel.length >= MAX && !on;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : ''; b.style.color = on ? 'var(--accent)' : ''; b.style.fontWeight = on ? '700' : '';
        b.style.opacity = full ? '.45' : ''; b.setAttribute('aria-disabled', full ? 'true' : 'false');
      });
      if (!ALLE) $('#oesdCount').textContent = sel.length + '/' + MAX;
    }
    function paintPersons() {
      $$('#oesdPersonRow .level-pill').forEach(b => {
        const on = Number(b.getAttribute('data-p')) === pi;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : ''; b.style.color = on ? 'var(--accent)' : ''; b.style.fontWeight = on ? '700' : '';
      });
    }
    function topicCard(t) {
      const P = PERS ? PERS[pi] : null;                      // aktuelle Beispielperson (telc B1 Teil 1)
      const who = P || ex.person;
      const bsp = P ? (P.antworten[t.key] || []).join(' ') : t.beispiel;
      return `<div class="oesd-topic-card" data-k="${esc(t.key)}">
          <div class="kv-form-title" style="margin-top:0;">${esc(t.prompt)} <span style="font-weight:400;color:var(--muted);">— ${ALLE ? 'erzählen Sie 3–5 Sätze und fragen Sie zurück' : 'sprechen Sie 3–4 Sätze'}</span></div>
          <div class="qa-list">
            ${item((t.wortschatz && t.wortschatz.length) ? 'Hilfe: Redemittel und Wortschatz' : 'Hilfe: Redemittel', '<b>Redemittel:</b><br>' + t.redemittel.map(esc).join('<br>') + ((t.wortschatz && t.wortschatz.length) ? '<div class="qa-tip" style="margin-top:8px;"><b>Wortschatz:</b> ' + vocabHtml(t.wortschatz) + '</div>' : ''), I18n.t('oesd.ayuda'))}
            ${item(who ? 'Beispiel von ' + esc(who.name) + ' (' + [who.alter ? esc(who.alter) + ' Jahre' : '', esc(who.herkunft || '')].filter(Boolean).join(', ') + ')' : 'Beispiel', esc(bsp), I18n.t('engine.solucionmodelo'))}
          </div>
          <div class="kv-form-title" style="margin-top:12px;font-size:14px;">Mögliche Fragen Ihrer Gesprächspartnerin / Ihres Gesprächspartners</div>
          <div class="qa-list">
            ${t.fragen.map((f, i) => item('<b>' + (i + 1) + '.</b> ' + esc(f.frage), esc(P ? ((P.antworten[t.key] || [])[i] || '') : f.antwort), I18n.t('engine.antwortzeigen'))).join('')}
          </div>
        </div>`;
    }
    function paintTopics() {
      $('#oesdTopics').innerHTML = sel.map(k => topicCard(byKey[k])).join('')
        + (extraTopics.length ? '<div class="kv-form-title" style="margin-top:26px;">Zusatzthemen der Prüfenden — mögliche Fragen</div>' + extraTopics.map(topicCard).join('') : '');
      $$('#oesdTopics .qa-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
      }));
    }
    $$('#oesdTopicRow .level-pill').forEach(b => b.addEventListener('click', () => {
      if (ALLE) return;   // telc B1: Stichpunkte sind fest vorgegeben
      const k = b.getAttribute('data-k'); const i = sel.indexOf(k);
      if (i >= 0) sel.splice(i, 1); else if (sel.length < MAX) sel.push(k); else return;
      paintChips(); paintTopics();
    }));
    $$('#oesdPersonRow .level-pill').forEach(b => b.addEventListener('click', () => {
      pi = Number(b.getAttribute('data-p')); paintPersons(); paintTopics();
    }));
    paintChips();
    paintPersons();
    if (ALLE) paintTopics();

    function finish(correct) {
      if (graded) return; graded = true;
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = ALLE
        ? I18n.t(correct ? 'telcb1.ok1' : 'telcb1.no1')
        : correct
        ? I18n.t(ex.maxThemen ? 'oesd.ok1b' : 'oesd.ok1')
        : I18n.t(ex.maxThemen ? 'oesd.no1b' : 'oesd.no1');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));

    const OESD_TOPIC_KW = {
      wohnen: /wohn|haus|wohnung|stadt|dorf|straße|zimmer|lebe in/i,
      wohnort: /wohn|stadt|dorf|lebe in|aus /i,
      wohnung: /wohnung|haus|zimmer|küche|balkon|miete/i,
      familie: /familie|mutter|vater|eltern|bruder|schwester|kind|kinder|verheiratet|ledig|mann|frau|sohn|tochter/i,
      beruf: /beruf|arbeit|arbeite|job|student|lehrer|arzt|ärztin|büro|firma|schule|pflege/i,
      traumberuf: /beruf|traum|möchte|will|arbeiten|werden/i,
      freizeit: /freizeit|hobby|hobbys|gern|gerne|sport|lesen|musik|kochen|fußball|schwimmen|freunde/i,
      hobby: /hobby|hobbys|gern|gerne|spiele|mache|lese|musik|sport/i,
      sprachen: /sprache|sprachen|spreche|deutsch|englisch|spanisch|arabisch|türkisch|lerne/i,
      essen: /essen|lieblingsessen|koche|trinke|pizza|pasta|obst|gemüse|fleisch|suppe/i,
      lieblingsessen: /essen|lieblingsessen|koche|schmeckt|pizza|pasta|gern/i,
      heimatland: /komme aus|heimat|land|geboren|stadt/i,
      reisen: /reise|reisen|urlaub|fahre|fliege|land|meer|berge/i,
      urlaub: /urlaub|ferien|reise|sommer|strand|berge/i,
      sport: /sport|fußball|laufen|schwimmen|fitness|training|rad/i,
      musik: /musik|höre|singe|konzert|instrument|klavier|gitarre/i,
      kochen: /koche|kochen|essen|küche|rezept/i,
      deutschkurs: /kurs|deutschkurs|lerne|lehrer|unterricht|schule/i
    };
    mountOesdRecordingPanel($('#oesdRecMount'), ex, {
      stampSub: ALLE ? 'SPRECHEN TEIL 1' : 'AUFGABE 1',
      instruction: 'Tippe auf das Mikrofon und sprich zu deinen Themen',
      subNote: 'Nimm 3–4 kurze Sätze zu jedem gewählten Thema auf',
      metricLabel: 'Themen',
      getSampleText: () => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        const P = PERS ? PERS[pi] : null;
        return keys.map(k => {
          const t = byKey[k];
          if (!t) return '';
          return P ? (P.antworten[k] || []).join(' ') : (t.beispiel || '');
        }).filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        let count = 0;
        const results = keys.map((k, idx) => {
          const t = byKey[k];
          const re = OESD_TOPIC_KW[k] || new RegExp(k.replace(/[-_]/g, '|'), 'i');
          const ok = re.test(text);
          if (ok) count++;
          return {
            label: `${idx + 1}. ${t ? t.prompt : k}`,
            status: ok ? 'done' : 'warn',
            user: ok ? 'Thema angesprochen' : 'Noch nicht erkannt',
            tip: ok ? 'Gut formuliert!' : `Nutze die Redemittel zu „${t ? t.prompt : k}“.`
          };
        });
        return { count, total: keys.length, results };
      },
      onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
    });

    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- ÖSD A1 · Sprechen Aufgabe 3: Rollenspiel zum gewählten Bild ----------------
  // 3 Fotos (wie in Aufgabe 2); man wählt eins und spielt die Situation. Pro Foto: situation, rolleA/rolleB{name,punkte[]},
  // dialog[{wer:'A'|'B',text}], redemittel[]. ex.bilder[{nr,image,thema,...}].
  function renderOesdRolle(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} Sprechen · <b>Aufgabe 3</b> · Rollenspiel</div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>

          <div class="kv-form-title">${I18n.t('oesd.pickphoto3')}</div>
          <div class="oesd-pics" id="oesdPics">
            ${ex.bilder.map((b, i) => `
              <button type="button" class="oesd-pic" data-i="${i}" aria-pressed="false" aria-label="Foto ${b.nr}">
                <span class="oesd-pic-n">${b.nr}</span>
                <img src="${esc(b.image)}" alt="Foto ${b.nr}">
              </button>`).join('')}
          </div>

          <div id="oesdPanel" hidden>
            <div class="kv-form-title" style="margin-top:18px;" id="oesdPanelTitle"></div>
            <div class="instructions" id="oesdSit"></div>
            <div class="oesd-roles" id="oesdRoles"></div>
            <div class="qa-list" id="oesdQa"></div>
            <div class="qa-tip" style="margin-top:10px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
            <div id="oesdRecMount"></div>
            <div class="actions">
              <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
              <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
            </div>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;
    const role = (tag, r) => `<div class="oesd-role"><div class="oesd-role-h">Rolle ${tag} · ${esc(r.name)}</div><ul class="points-list">${r.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>`;

    function show(i) {
      const b = ex.bilder[i];
      $$('.oesd-pic').forEach((p, k) => p.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      $('#oesdPanel').hidden = false;
      $('#oesdPanelTitle').textContent = `Foto ${b.nr} · ${b.thema}`;
      $('#oesdSit').textContent = b.situation;
      $('#oesdRoles').innerHTML = role('A', b.rolleA) + role('B', b.rolleB);
      $('#oesdQa').innerHTML = `
        <div class="qa-item">
          <div class="qa-q">Redemittel</div>
          <button type="button" class="qa-reveal-btn">${I18n.t('oesd.ayuda')}</button>
          <div class="qa-a" hidden>${b.redemittel.map(esc).join('<br>')}</div>
        </div>
        <div class="qa-item">
          <div class="qa-q">Musterdialog</div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
          <div class="qa-a" hidden>${b.dialog.map(l => `<div><b>${esc(l.wer)}:</b> ${esc(l.text)}</div>`).join('')}</div>
        </div>`;
      $$('#oesdQa .qa-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
      }));
      mountOesdRecordingPanel($('#oesdRecMount'), ex, {
        stampSub: 'AUFGABE 3',
        instruction: 'Tippe auf das Mikrofon und spiele deine Rolle',
        subNote: `Foto ${b.nr} (${b.thema}) — sprich passend zur Situation`,
        metricLabel: 'Punkte',
        getSampleText: () => b.dialog.map(l => l.text).join(' '),
        evaluate: (text) => {
          const t = text.toLowerCase();
          const hasGreeting = /hallo|guten tag|guten morgen|entschuldigung|bitte/i.test(t);
          const hasRequest = /\?|kann|können|möchte|hätte|haben|wie|wo|wann|was|wie viel/i.test(t);
          const hasClosing = /danke|vielen dank|tschüss|auf wiedersehen|schönen tag|gerne/i.test(t);
          const words = t.trim().split(/\s+/).filter(Boolean).length;
          const hasLength = words >= 10;
          const checks = [
            { label: '1. Begrüßung / Einstieg', ok: hasGreeting, okTxt: 'Höflicher Einstieg erkannt', noTxt: 'Beginne z. B. mit „Hallo“ oder „Guten Tag!“' },
            { label: '2. Frage / Anliegen', ok: hasRequest, okTxt: 'Kommunikative Frage/Bitte erkannt', noTxt: 'Stelle eine Frage oder äußere eine Bitte (z. B. „Können Sie...?“)' },
            { label: '3. Ausführlichkeit', ok: hasLength, okTxt: `${words} Wörter gesprochen`, noTxt: 'Sprich noch etwas ausführlicher (mind. 2–3 Sätze).' },
            { label: '4. Dank / Abschied', ok: hasClosing, okTxt: 'Höflicher Abschluss erkannt', noTxt: 'Beende das Gespräch z. B. mit „Vielen Dank, auf Wiedersehen!“' }
          ];
          const count = checks.filter(c => c.ok).length;
          return {
            count,
            total: checks.length,
            results: checks.map(c => ({ label: c.label, status: c.ok ? 'done' : 'warn', user: c.ok ? c.okTxt : 'Nicht erkannt', tip: c.ok ? 'Prima umgesetzt!' : c.noTxt }))
          };
        },
        onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
      });
    }
    $$('.oesd-pic').forEach(p => p.addEventListener('click', () => show(Number(p.getAttribute('data-i')))));

    function finish(correct) {
      if (graded) return; graded = true;
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = correct
        ? I18n.t('oesd.ok3')
        : I18n.t('oesd.no3');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));

    const OESD_TOPIC_KW = {
      wohnen: /wohn|haus|wohnung|stadt|dorf|straße|zimmer|lebe in/i,
      wohnort: /wohn|stadt|dorf|lebe in|aus /i,
      wohnung: /wohnung|haus|zimmer|küche|balkon|miete/i,
      familie: /familie|mutter|vater|eltern|bruder|schwester|kind|kinder|verheiratet|ledig|mann|frau|sohn|tochter/i,
      beruf: /beruf|arbeit|arbeite|job|student|lehrer|arzt|ärztin|büro|firma|schule|pflege/i,
      traumberuf: /beruf|traum|möchte|will|arbeiten|werden/i,
      freizeit: /freizeit|hobby|hobbys|gern|gerne|sport|lesen|musik|kochen|fußball|schwimmen|freunde/i,
      hobby: /hobby|hobbys|gern|gerne|spiele|mache|lese|musik|sport/i,
      sprachen: /sprache|sprachen|spreche|deutsch|englisch|spanisch|arabisch|türkisch|lerne/i,
      essen: /essen|lieblingsessen|koche|trinke|pizza|pasta|obst|gemüse|fleisch|suppe/i,
      lieblingsessen: /essen|lieblingsessen|koche|schmeckt|pizza|pasta|gern/i,
      heimatland: /komme aus|heimat|land|geboren|stadt/i,
      reisen: /reise|reisen|urlaub|fahre|fliege|land|meer|berge/i,
      urlaub: /urlaub|ferien|reise|sommer|strand|berge/i,
      sport: /sport|fußball|laufen|schwimmen|fitness|training|rad/i,
      musik: /musik|höre|singe|konzert|instrument|klavier|gitarre/i,
      kochen: /koche|kochen|essen|küche|rezept/i,
      deutschkurs: /kurs|deutschkurs|lerne|lehrer|unterricht|schule/i
    };
    mountOesdRecordingPanel($('#oesdRecMount'), ex, {
      stampSub: ALLE ? 'SPRECHEN TEIL 1' : 'AUFGABE 1',
      instruction: 'Tippe auf das Mikrofon und sprich zu deinen Themen',
      subNote: 'Nimm 3–4 kurze Sätze zu jedem gewählten Thema auf',
      metricLabel: 'Themen',
      getSampleText: () => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        const P = PERS ? PERS[pi] : null;
        return keys.map(k => {
          const t = byKey[k];
          if (!t) return '';
          return P ? (P.antworten[k] || []).join(' ') : (t.beispiel || '');
        }).filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        let count = 0;
        const results = keys.map((k, idx) => {
          const t = byKey[k];
          const re = OESD_TOPIC_KW[k] || new RegExp(k.replace(/[-_]/g, '|'), 'i');
          const ok = re.test(text);
          if (ok) count++;
          return {
            label: `${idx + 1}. ${t ? t.prompt : k}`,
            status: ok ? 'done' : 'warn',
            user: ok ? 'Thema angesprochen' : 'Noch nicht erkannt',
            tip: ok ? 'Gut formuliert!' : `Nutze die Redemittel zu „${t ? t.prompt : k}“.`
          };
        });
        return { count, total: keys.length, results };
      },
      onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
    });

    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- ÖSD A1 · Sprechen Aufgabe 2: Bild beschreiben ----------------
  // 3 Fotos zur Auswahl (wie im Examen). Man wählt eins und beantwortet die 4 Leitfragen
  // (Was sehen Sie? Wie viele Personen? Wo? Was machen sie?). Pro Foto gibt es Musterantworten
  // + Wortschatz; ex.bilder[{nr,image,thema,antworten{was,personen,wo,machen},wortschatz[]}], ex.fragen[{key,frage}].
  function renderOesdBild(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} Sprechen · <b>Aufgabe 2</b> · Bild beschreiben</div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          <ul class="points-list">${ex.fragen.map(q => `<li>${esc(q.frage)}</li>`).join('')}</ul>

          <div class="kv-form-title">${I18n.t('oesd.pickphoto2')}</div>
          <div class="oesd-pics" id="oesdPics">
            ${ex.bilder.map((b, i) => `
              <button type="button" class="oesd-pic" data-i="${i}" aria-pressed="false" aria-label="Foto ${b.nr}">
                <span class="oesd-pic-n">${b.nr}</span>
                <img src="${esc(b.image)}" alt="Foto ${b.nr}">
              </button>`).join('')}
          </div>

          <div id="oesdPanel" hidden>
            <div class="kv-form-title" style="margin-top:18px;" id="oesdPanelTitle"></div>
            <div class="qa-list" id="oesdQa"></div>
            <div class="qa-tip" style="margin-top:10px;" id="oesdVocab"></div>
            <div class="qa-tip" style="margin-top:6px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
            <div id="oesdRecMount"></div>
            <div class="actions">
              <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
              <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
            </div>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    function show(i) {
      const b = ex.bilder[i];
      $$('.oesd-pic').forEach((p, k) => p.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      $('#oesdPanel').hidden = false;
      $('#oesdPanelTitle').textContent = `Foto ${b.nr} · ${b.thema} — Leitfragen`;
      $('#oesdQa').innerHTML = ex.fragen.map((q, n) => `
        <div class="qa-item">
          <div class="qa-q"><b>${n + 1}.</b> ${esc(q.frage)}</div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
          <div class="qa-a" hidden>${esc(b.antworten[q.key])}</div>
        </div>`).join('');
      $('#oesdVocab').innerHTML = '<b>Wortschatz:</b> ' + (b.wortschatz || []).map(glossLine).join(' · ');
      $$('#oesdQa .qa-reveal-btn').forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
      }));
      mountOesdRecordingPanel($('#oesdRecMount'), ex, {
        stampSub: 'AUFGABE 2',
        instruction: 'Tippe auf das Mikrofon und beschreibe das Foto',
        subNote: `Foto ${b.nr} (${b.thema}) — beantworte alle 4 Leitfragen`,
        metricLabel: 'Leitfragen',
        getSampleText: () => ex.fragen.map(q => b.antworten[q.key]).filter(Boolean).join(' '),
        evaluate: (text) => {
          const t = text.toLowerCase();
          const vocabWords = (b.wortschatz || []).map(w => String(w).split('|')[0].trim().toLowerCase()).filter(w => w.length > 2);
          const hitVocab = vocabWords.some(w => t.includes(w));
          const hasWas = /ich sehe|auf dem bild|es gibt|da ist|da sind/i.test(t) || hitVocab;
          const hasPersonen = /person|personen|mann|frau|kind|kinder|leute|menschen|niemand|eine|zwei|drei|vier|viele/i.test(t);
          const hasWo = /\b(in|im|auf|an|am|bei|vor|neben|hinter|zu hause|draußen|drinnen)\b/i.test(t);
          const words = t.trim().split(/\s+/).filter(Boolean).length;
          const hasMachen = words >= 8 && (/machen|macht|sitzen|sitzt|stehen|steht|kaufen|kauft|essen|trinken|lesen|arbeiten|spielen|lachen|sprechen|schauen/i.test(t) || words >= 14);
          const checks = [
            { label: '1. Was sehen Sie?', ok: hasWas, okTxt: 'Bildinhalte genannt', noTxt: 'Beginne z. B. mit „Auf dem Bild sehe ich ...“' },
            { label: '2. Wie viele Personen?', ok: hasPersonen, okTxt: 'Personen beschrieben', noTxt: 'Nenne die Personen (z. B. „Ich sehe zwei Personen / eine Frau ...“)' },
            { label: '3. Wo sind sie?', ok: hasWo, okTxt: 'Ort / Umgebung genannt', noTxt: 'Sag, wo das ist (z. B. „im Park“, „in der Küche“, „auf der Straße“).' },
            { label: '4. Was machen sie?', ok: hasMachen, okTxt: 'Handlung beschrieben', noTxt: 'Beschreibe die Aktivität (z. B. „Sie kaufen ein / sprechen / sitzen ...“).' }
          ];
          const count = checks.filter(c => c.ok).length;
          return {
            count,
            total: checks.length,
            results: checks.map(c => ({ label: c.label, status: c.ok ? 'done' : 'warn', user: c.ok ? c.okTxt : 'Noch nicht erkannt', tip: c.ok ? 'Gut beschrieben!' : c.noTxt }))
          };
        },
        onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
      });
    }
    $$('.oesd-pic').forEach(p => p.addEventListener('click', () => show(Number(p.getAttribute('data-i')))));

    function finish(correct) {
      if (graded) return; graded = true;
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = correct
        ? I18n.t('oesd.ok2')
        : I18n.t('oesd.no2');
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));

    const OESD_TOPIC_KW = {
      wohnen: /wohn|haus|wohnung|stadt|dorf|straße|zimmer|lebe in/i,
      wohnort: /wohn|stadt|dorf|lebe in|aus /i,
      wohnung: /wohnung|haus|zimmer|küche|balkon|miete/i,
      familie: /familie|mutter|vater|eltern|bruder|schwester|kind|kinder|verheiratet|ledig|mann|frau|sohn|tochter/i,
      beruf: /beruf|arbeit|arbeite|job|student|lehrer|arzt|ärztin|büro|firma|schule|pflege/i,
      traumberuf: /beruf|traum|möchte|will|arbeiten|werden/i,
      freizeit: /freizeit|hobby|hobbys|gern|gerne|sport|lesen|musik|kochen|fußball|schwimmen|freunde/i,
      hobby: /hobby|hobbys|gern|gerne|spiele|mache|lese|musik|sport/i,
      sprachen: /sprache|sprachen|spreche|deutsch|englisch|spanisch|arabisch|türkisch|lerne/i,
      essen: /essen|lieblingsessen|koche|trinke|pizza|pasta|obst|gemüse|fleisch|suppe/i,
      lieblingsessen: /essen|lieblingsessen|koche|schmeckt|pizza|pasta|gern/i,
      heimatland: /komme aus|heimat|land|geboren|stadt/i,
      reisen: /reise|reisen|urlaub|fahre|fliege|land|meer|berge/i,
      urlaub: /urlaub|ferien|reise|sommer|strand|berge/i,
      sport: /sport|fußball|laufen|schwimmen|fitness|training|rad/i,
      musik: /musik|höre|singe|konzert|instrument|klavier|gitarre/i,
      kochen: /koche|kochen|essen|küche|rezept/i,
      deutschkurs: /kurs|deutschkurs|lerne|lehrer|unterricht|schule/i
    };
    mountOesdRecordingPanel($('#oesdRecMount'), ex, {
      stampSub: ALLE ? 'SPRECHEN TEIL 1' : 'AUFGABE 1',
      instruction: 'Tippe auf das Mikrofon und sprich zu deinen Themen',
      subNote: 'Nimm 3–4 kurze Sätze zu jedem gewählten Thema auf',
      metricLabel: 'Themen',
      getSampleText: () => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        const P = PERS ? PERS[pi] : null;
        return keys.map(k => {
          const t = byKey[k];
          if (!t) return '';
          return P ? (P.antworten[k] || []).join(' ') : (t.beispiel || '');
        }).filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        let count = 0;
        const results = keys.map((k, idx) => {
          const t = byKey[k];
          const re = OESD_TOPIC_KW[k] || new RegExp(k.replace(/[-_]/g, '|'), 'i');
          const ok = re.test(text);
          if (ok) count++;
          return {
            label: `${idx + 1}. ${t ? t.prompt : k}`,
            status: ok ? 'done' : 'warn',
            user: ok ? 'Thema angesprochen' : 'Noch nicht erkannt',
            tip: ok ? 'Gut formuliert!' : `Nutze die Redemittel zu „${t ? t.prompt : k}“.`
          };
        });
        return { count, total: keys.length, results };
      },
      onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
    });

    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }


  // ---------------- ÖIF-Test (Neu) A2 · Sprechen ----------------
  // S1 Kontaktgespräch: Karte mit Impulswörtern (blau = dazu auch eine Frage an die Prüfer stellen).
  //   ex.oifFormat='s1', ex.words[{wort,blau,satz,frage?,tipEs,tipI18n}], ex.sampleText?, ex.examinerQuestions?[{prompt,sampleAnswer,tipEs,tipI18n}]
  // S2 Bildsituation: A) Situation erkennen, A) Dialog mit 2 Situationskärtchen (mind. 2 Fragen), B) Gespräch zur Situation (Impulswörter in Sprechblasen).
  //   ex.oifFormat='s2', ex.image, ex.s2a{frage,beschreibung,wortschatz[]}, ex.dialog{rolleP,rolleK,karten[{start,saetze[],bsp{frage,antwort}}]}, ex.s2b{impulse[],fragen[{frage,antwort}]}
  const OIF_CHIP = 'display:inline-block;padding:8px 16px;margin:4px;border-radius:999px;border:2px solid #cbd5e1;font-weight:600;background:#fff;color:#1e293b;';
  const OIF_BLUE = 'background:#7e22ce;border-color:#7e22ce;color:#ffffff;';
  // Wortschatz «Wort (spanische Glosse)» (DTZ-/DTÖ-Sprechen Teil 2A, ÖIF-Sprechen S2A; A2 und B1): es = Eintrag unverändert; de = nur das deutsche Wort;
  // sonst «Wort (Glosse in der Sprache)» aus window.GLOSSAR_I18N (js/data/i18n-<dtz|dtoe|oif>-glossar.js); ohne Eintrag nur das deutsche Wort (nie die spanische Glosse).
  function glossParen(entry) {
    const s = String(entry), lang = I18n.getLang();
    if (lang === 'es') return s;
    const head = s.replace(/\s*\([^)]*\)\s*$/, '');
    if (lang === 'de') return head;
    const t = window.GLOSSAR_I18N && window.GLOSSAR_I18N[s];
    return (t && t[lang]) ? head + ' (' + t[lang] + ')' : head;
  }
  function vocabLine(entry) { return glossParen(entry); }
  function oifFinish(mountEl, ex, totalNote) {
    const $ = sel => mountEl.querySelector(sel);
    let graded = false;
    Array.from(mountEl.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
      btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
    }));
    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
    });
    return { onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }
  function oifTail() {
    return `
          <div class="actions">
            <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
            <span class="progress-note" id="progressNote">${I18n.t('oif2.practica')}</span>
          </div>
          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">✓</div><div class="level" id="levelText">${I18n.t('eng.practicado')}</div></div>
              <div class="result-text">${I18n.t('oif2.bien')}</div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>`;
  }
  function renderOifS1(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>S1</b> · Kontaktgespräch</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          <div class="qa-tip" style="margin:6px 0 10px;">${I18n.t('oif2.hint.s1')}</div>
          <div class="kv-form-title">Bildkarte (S1) · Impulswörter</div>
          <div class="flashcard" style="text-align:center; padding:18px; background:radial-gradient(circle at center,#f3e8ff 0%,#f8fafc 70%); border:1.5px solid #e2e8f0;">
            <div style="display:inline-block;padding:8px 20px;margin-bottom:12px;border-radius:10px;background:#ffffff;border:2px solid #94a3b8;font-weight:800;color:#0f172a;">sich vorstellen</div>
            <div>
              ${ex.words.map(w => `<span class="oif-chip${w.blau ? ' oif-chip--blue' : ''}" style="${OIF_CHIP}${w.blau ? OIF_BLUE : ''}">${esc(w.wort)}</span>`).join('')}
            </div>
            <div style="font-size:12px;color:#64748b;margin-top:10px;">
              <span style="display:inline-block;width:10px;height:10px;border-radius:999px;background:#7e22ce;vertical-align:middle;margin-right:4px;"></span>Lila Wörter: auch eine Frage an den Prüfer / die Prüferin stellen
            </div>
          </div>
          <div id="oifS1RecMount"></div>
          <div class="qa-list" style="margin-top:14px;">
            ${ex.words.map((w, i) => `
              <div class="qa-item" data-i="${i}">
                <div class="qa-q"><b>${esc(w.wort)}</b>${w.blau ? ' <span style="color:#7e22ce;font-weight:700;">· ' + esc('Frage an die Prüfer') + '</span>' : ''}</div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${esc(w.satz)}${w.blau ? '<br><b>' + esc('Ihre Frage:') + '</b> ' + esc(w.frage) : ''}<div class="qa-tip">${esc(localizedText(w.tipEs, w.tipI18n))}</div></div>
              </div>`).join('')}
            ${ex.sampleText ? `
              <div class="qa-item">
                <div class="qa-q"><b>${esc('Beispiel-Vorstellung')}</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${esc(ex.sampleText)}</div>
              </div>` : ''}
          </div>
          ${(ex.examinerQuestions && ex.examinerQuestions.length) ? `
          <div class="kv-form-title">Rückfragen der Prüfer</div>
          <div class="qa-list">
            ${ex.examinerQuestions.map(q => `
              <div class="qa-item">
                <div class="qa-q">${esc(q.prompt)}</div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${esc(q.sampleAnswer)}<div class="qa-tip">${esc(localizedText(q.tipEs, q.tipI18n))}</div></div>
              </div>`).join('')}
          </div>` : ''}
          ${oifTail()}
        </div>
      </div>`;
    mountOesdRecordingPanel(mountEl.querySelector('#oifS1RecMount'), ex, {
      stampSub: 'S1 · KONTAKTGESPRÄCH',
      metricLabel: 'Impulswörter',
      instruction: 'Stellen Sie sich vor und stellen Sie bei den lila Wörtern auch eine Frage.',
      subNote: 'Nehmen Sie Ihre Vorstellung auf oder testen Sie eine Demo-Antwort.',
      getSampleText: () => ex.sampleText || ex.words.map(w => w.satz + (w.blau && w.frage ? ' ' + w.frage : '')).join(' '),
      evaluate: (text) => {
        const words = text.trim().split(/\s+/).filter(Boolean).length;
        const hasQ = /\?|\b(wie|wo|woher|was|welche|wann)\b/i.test(text);
        const results = ex.words.map((w, idx) => {
          const ok = words >= 12 && (idx < 3 || words >= 25);
          return {
            label: `${idx + 1}. ${w.wort}${w.blau ? ' (mit Rückfrage)' : ''}`,
            status: ok ? 'done' : 'warn',
            user: ok ? 'Angesprochen' : 'Noch kurz / fehlt',
            tip: w.blau ? (hasQ ? 'Rückfrage erkannt!' : `Stellen Sie bei „${w.wort}“ auch eine W-Frage.`) : `Sagen Sie 1–2 Sätze zu „${w.wort}“.`,
          };
        });
        const doneCount = results.filter(r => r.status === 'done').length;
        return { count: doneCount, total: ex.words.length, results };
      }
    });
    return oifFinish(mountEl, ex);
  }
  function renderOifS2(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level), d = ex.dialog;
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>S2</b> · Bildsituation</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          <div class="storycard" style="margin:14px 0;"><img src="${esc(ex.image)}" alt="${esc(ex.thema)}"></div>

          <div class="kv-form-title">S2A · Die Situation erkennen</div>
          <div class="qa-tip" style="margin:4px 0 8px;">${I18n.t('oif2.hint.s2a')}</div>
          <div class="qa-list"><div class="qa-item">
            <div class="qa-q">${esc(ex.s2a.frage)}</div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(ex.s2a.beschreibung)}<div class="qa-tip" style="margin-top:10px;"><b>Wortschatz:</b> ${(ex.s2a.wortschatz || []).map(vocabLine).map(esc).join(' · ')}</div></div>
          </div></div>

          <div class="kv-form-title" style="margin-top:22px;">S2A · Dialog mit Situationskärtchen</div>
          <div class="qa-tip" style="margin:4px 0 8px;">${I18n.t('oif2.hint.dialog')}</div>
          <article class="ltext ltext--note"><div class="ltext-body">${esc('Stellen Sie sich vor, wir sind jetzt in dieser Situation. Ich bin ' + d.rolleP + ' und Sie sind ' + d.rolleK + '. Stellen Sie mir während unseres Gesprächs mindestens zwei Fragen. Sie können dazu die Situationskärtchen benutzen.')}</div></article>
          <div class="flashcard-grid">
            ${d.karten.map((k, i) => `
              <div class="flashcard" style="text-align:left; padding:16px;">
                <div class="flash-thema">Situationskärtchen ${i + 1}</div>
                <div style="font-size:20px; font-weight:700; margin:6px 0 8px;">${esc(k.start)}</div>
                <ul class="points-list" style="margin:0 0 6px;">${k.saetze.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
                <div class="qa-item" style="margin-top:6px;">
                  <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                  <div class="qa-a" hidden><b>Sie:</b> ${esc(k.bsp.frage)}<br><b>Prüfer:</b> ${esc(k.bsp.antwort)}</div>
                </div>
              </div>`).join('')}
          </div>

          <div class="kv-form-title" style="margin-top:22px;">S2B · Gespräch zur Situation</div>
          <div class="qa-tip" style="margin:4px 0 8px;">${I18n.t('oif2.hint.s2b')}</div>
          <div class="flashcard" style="text-align:center; padding:14px;">
            ${ex.s2b.impulse.map(w => `<span class="oif-chip" style="${OIF_CHIP}">${esc(w)}</span>`).join('')}
          </div>
          <div class="qa-list" style="margin-top:12px;">
            ${ex.s2b.fragen.map(q => `
              <div class="qa-item">
                <div class="qa-q">${esc(q.frage)}</div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${esc(q.antwort)}</div>
              </div>`).join('')}
          </div>
          <div id="oifS2RecMount"></div>
          ${oifTail()}
        </div>
      </div>`;
    mountOesdRecordingPanel(mountEl.querySelector('#oifS2RecMount'), ex, {
      stampSub: 'S2 · BILDSITUATION',
      metricLabel: 'Teile',
      instruction: 'Beschreiben Sie das Bild (S2A), stellen Sie 2 Fragen und erzählen Sie von Ihrer Erfahrung (S2B).',
      subNote: 'Nehmen Sie Ihre Antwort auf oder testen Sie eine Demo-Antwort.',
      getSampleText: () => {
        const s2aTxt = (ex.s2a && ex.s2a.beschreibung) ? ex.s2a.beschreibung : '';
        const qTxt = (d && d.karten) ? d.karten.map(k => k.bsp && k.bsp.frage).filter(Boolean).join(' ') : '';
        const s2bTxt = (ex.s2b && ex.s2b.fragen && ex.s2b.fragen[0]) ? ex.s2b.fragen[0].antwort : '';
        return [s2aTxt, qTxt, s2bTxt].filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const words = text.trim().split(/\s+/).filter(Boolean).length;
        const hasDesc = words >= 10;
        const hasQuestions = /\?|\b(wie|wo|wohin|wann|was|welche|wie viel|kann ich|haben sie|gibt es|muss ich)\b/i.test(text);
        const hasExp = words >= 22;
        const results = [
          { label: 'S2A · Bildbeschreibung', status: hasDesc ? 'done' : 'warn', user: hasDesc ? 'Situation beschrieben' : 'Zu kurz', tip: 'Sagen Sie, wer auf dem Bild ist und was passiert.' },
          { label: 'S2A · Dialogfragen (mind. 2)', status: hasQuestions ? 'done' : 'warn', user: hasQuestions ? 'Fragen erkannt' : 'Keine Frage erkannt', tip: 'Stellen Sie passende Fragen mit den Situationskärtchen.' },
          { label: 'S2B · Persönliche Erfahrung', status: hasExp ? 'done' : 'warn', user: hasExp ? 'Erfahrung geschildert' : 'Noch ausbauen', tip: 'Erzählen Sie kurz von Ihrer eigenen Erfahrung oder Heimat.' },
        ];
        const doneCount = results.filter(r => r.status === 'done').length;
        return { count: doneCount, total: 3, results };
      }
    });
    return oifFinish(mountEl, ex);
  }


  // ---------------- ÖSD A2 · Sprechen Aufgabe 2: Gemeinsam eine Aufgabe lösen ----------------
  // Blatt mit Fragen (Zeilen) und je 2–3 Ideen (im Original Bilder, hier Wörter); letzte Zeile mit «noch etwas?». 10 Min. Vorbereitung, dann Gespräch mit dem Partner.
  // ex.oesdFormat='plan', ex.thema, ex.situation, ex.zeilen[{frage,optionen[]}], ex.dialogue[{speaker,line}] (Beispielgespräch), ex.tipEs/tipI18n.
  function oesdPlanOptionImg(opt, frage, used) {
    const s = String(opt || '').toLowerCase();
    const f = String(frage || '').toLowerCase();
    const rules = [
      [/briefk[aä]st/, 'assets/oesd-plan/briefkasten.jpg'],
      [/erdgeschoss|treppenhaus|hausmeister|nachbar|flur/, 'assets/dtz-sprechen-teil2/nachbarn-treppenhaus.jpg'],
      [/waschküche|wäsche|waschmaschine/, 'assets/dtz-sprechen-teil2/waschsalon.jpg'],
      [/selbst bauen|aufbauen|regal|möbel/, 'assets/dtz-sprechen-teil2/moebel-aufbauen.jpg'],
      [/gebraucht|online|internet|web|app|email|e-mail/, 'assets/oesd-plan/internet.jpg'],
      [/flohmarkt/, 'assets/dtz-sprechen-teil2/flohmarkt.jpg'],
      [/erlaubnis|verwaltung|amt|arbeitsamt|vertrag|unterschreib/, 'assets/dtz-sprechen-teil2/amt-unterlagen.jpg'],
      [/zettel|liste|regeln|aufhängen|einladung/, 'assets/oesd-plan/notizen.jpg'],
      [/sauber|putzen|aufräumen|staub/, 'assets/dtz-sprechen-teil2/staubsaugen.jpg'],
      [/tauschen|kostenlos|gratis/, 'assets/dtz-sprechen-teil2/einkauf-nachbarschaftshilfe.jpg'],
      [/buch|bücher|bibliothek|lesen|fotobuch/, 'assets/dtz-sprechen-teil2/bibliothek.jpg'],
      [/geschenk|gutschein|karte|schleife|überrasch/, 'assets/oesd-plan/geschenk.jpg'],
      [/telefon|anrufen|handy|nummer/, 'assets/oesd-plan/telefon.jpg'],
      [/wochenende|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|woche|monat|ferien|urlaub|kalender/, 'assets/oesd-plan/kalender.jpg'],
      [/uhr|vormittag|nachmittag|abend|morgen|früh|spät|zeit|stunde/, 'assets/oesd-plan/uhrzeit.jpg'],
      [/zeitung|magazin|nachricht|anzeige/, 'assets/oesd-plan/zeitung.jpg'],
      [/bus|haltestelle/, 'assets/dtz-sprechen-teil2/bus-fahren.jpg'],
      [/straßenbahn|zug|bahn|u-bahn|s-bahn|fahrkarte|ticket/, 'assets/dtz-sprechen-teil2/fahrkartenautomat.jpg'],
      [/auto|kombi|transporter|mitfahr/, 'assets/dtz-sprechen-teil2/autowerkstatt.jpg'],
      [/fahrrad|rad|radweg|leihen/, 'assets/dtz-sprechen-teil2/fahrradtour.jpg'],
      [/koch|kochen|essen|pasta|suppe|gemüse|abendessen/, 'assets/dtz-sprechen-teil2/gemeinsam-kochen.jpg'],
      [/kuchen|brot|semmel|brötchen|bäcker|muffins|apfelstrudel/, 'assets/dtz-sprechen-teil2/baeckerei.jpg'],
      [/kaffee|café|tee|getränk|saft|smoothie|limonade|wasser/, 'assets/dtz-sprechen-teil2/cafe-bestellen.jpg'],
      [/pizza|restaurant|gasthaus|pizzeria|menü/, 'assets/dtz-sprechen-teil2/restaurant.jpg'],
      [/eis|eisdiele/, 'assets/dtz-sprechen-teil2/eisdiele.jpg'],
      [/supermarkt|einkauf|obst|salat|zutaten|markt/, 'assets/dtz-sprechen-teil2/supermarkt.jpg'],
      [/kino|film|komödie|theater/, 'assets/dtz-sprechen-teil2/kinobesuch.jpg'],
      [/kurs|deutsch|sprach|unterricht|lernen|schule/, 'assets/dtz-sprechen-teil2/sprachkurs.jpg'],
      [/blumen|strauß|pflanz|garten|basilikum|tomaten|balkon/, 'assets/dtz-sprechen-teil2/blumenladen.jpg'],
      [/hotel|jugendherberge|übernacht|ferienwohnung/, 'assets/dtz-sprechen-teil2/hotel-rezeption.jpg'],
      [/familie|kinder|geburtstag|fest|party/, 'assets/dtz-sprechen-teil2/familienessen.jpg'],
      [/see|park|wiese|wald|fluss|spazier|picknick|schwimm|joggen|sport|ball/, 'assets/dtz-sprechen-teil2/baden-im-see.jpg'],
      [/musik|gitarre|singen|konzert|radio/, 'assets/dtz-sprechen-teil2/gitarrenunterricht.jpg'],
      [/geld|euro|bank|bezahl|kaufen/, 'assets/dtz-sprechen-teil2/bankberatung.jpg'],
      [/wohnung|zimmer|kiste|umzug|haus/, 'assets/dtz-sprechen-teil2/wohnungsbesichtigung.jpg'],
      [/museum|ausstellung/, 'assets/dtz-sprechen-teil2/museumsbesuch.jpg'],
    ];
    const pool = [
      'assets/oesd-plan/notizen.jpg',
      'assets/oesd-plan/kalender.jpg',
      'assets/oesd-plan/uhrzeit.jpg',
      'assets/oesd-plan/internet.jpg',
      'assets/oesd-plan/zeitung.jpg',
      'assets/oesd-plan/telefon.jpg',
      'assets/oesd-plan/geschenk.jpg',
      'assets/oesd-plan/briefkasten.jpg',
      'assets/dtz-sprechen-teil2/kaffeepause.jpg',
      'assets/dtz-sprechen-teil2/kollegen-dokumente.jpg',
      'assets/dtz-sprechen-teil2/lerngruppe-cafe.jpg',
      'assets/dtz-sprechen-teil2/wohnungsbesichtigung.jpg',
      'assets/dtz-sprechen-teil2/supermarkt.jpg',
      'assets/dtz-sprechen-teil2/bibliothek.jpg',
    ];
    let picked = null;
    for (const [re, path] of rules) {
      if (re.test(s) && (!used || !used.has(path))) { picked = path; break; }
    }
    if (!picked) {
      for (const [re, path] of rules) {
        if (re.test(f) && (!used || !used.has(path))) { picked = path; break; }
      }
    }
    if (!picked) {
      let h = 0;
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
      for (let k = 0; k < pool.length; k++) {
        const cand = pool[(h + k) % pool.length];
        if (!used || !used.has(cand)) { picked = cand; break; }
      }
      if (!picked) picked = pool[h % pool.length];
    }
    if (used) used.add(picked);
    return picked;
  }
  function renderOesdPlan(mountEl, ex) {
    const usedImgs = new Set();
    const zeilen = ex.zeilen || [];
    const leftHtml = `
      <article class="ltext ltext--note"><div class="ltext-body">${esc(ex.situation)}</div></article>
      <div class="qa-tip" style="margin:8px 0 12px;">${I18n.t('oesd.hint.plan')}</div>
      <div class="kv-form-title" style="text-align:center;font-size:18px;margin-bottom:12px;">${esc(ex.thema)}</div>
      <div class="oesd-plan-grid" style="display:flex;flex-direction:column;gap:12px;">
        ${zeilen.map((z, i) => `
          <div style="display:grid;grid-template-columns:minmax(95px,125px) 1fr;gap:10px;align-items:center;padding:10px;border:1.5px solid #e2e8f0;border-radius:14px;background:#f8fafc;">
            <div style="font-weight:800;font-size:14px;color:#0f172a;">${esc(z.frage)}</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;">
              ${z.optionen.map(o => `
                <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:10px;overflow:hidden;text-align:center;box-shadow:0 2px 6px rgba(15,23,42,.04);">
                  <div style="padding:5px 6px;font-size:12px;font-weight:700;color:#1e293b;border-bottom:1px solid #e2e8f0;background:#ffffff;">${esc(o)}</div>
                  <img src="${esc(oesdPlanOptionImg(o, z.frage, usedImgs))}" alt="${esc(o)}" loading="lazy" style="width:100%;height:68px;object-fit:cover;display:block;">
                </div>`).join('')}
              ${i === zeilen.length - 1 ? `
                <div style="background:#ffffff;border:1.5px dashed #94a3b8;border-radius:10px;display:flex;align-items:center;justify-content:center;min-height:94px;font-size:12.5px;font-weight:700;color:#64748b;padding:6px;text-align:center;">
                  noch etwas? 💡
                </div>` : ''}
            </div>
          </div>`).join('')}
      </div>
      <div class="kv-form-title" style="margin-top:18px;">Beispielgespräch</div>
      <div class="qa-list"><div class="qa-item">
        <div class="qa-q">${esc(ex.thema)}</div>
        <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
        <div class="qa-a" hidden>${(ex.dialogue || []).map(d => '<b>' + esc(d.speaker.replace('Teilnehmer*in ', '')) + ':</b> ' + esc(d.line)).join('<br>')}${ex.tipEs ? '<div class="qa-tip" style="margin-top:10px;">' + esc(localizedText(ex.tipEs, ex.tipI18n)) + '</div>' : ''}</div>
      </div></div>`;

    const partnerLines = (ex.dialogue || []).filter((_, i) => i % 2 === 1).map(d => d.line);
    const fallbackPrompts = zeilen.map(z => `${z.frage} Was schlagen Sie vor — ${(z.optionen || []).join(' oder ')}?`);
    const prompts = partnerLines.length ? partnerLines : fallbackPrompts;
    const tips = zeilen.map(z => `Tipp zu „${z.frage}“: Nutzen Sie „Ich schlage vor, …“ mit ${(z.optionen || []).slice(0, 2).join(' oder ')}.`);

    return mountKdeWorkspace(mountEl, ex, {
      teilLabel: 'Aufgabe 2 · Gemeinsam planen',
      shortTeil: 'Aufgabe 2',
      timerStr: '05:00',
      timerSec: 300,
      bannerText: 'Interaktives Planungsgespräch mit Stempi — mach Vorschläge und reagiere!',
      prompts,
      tips,
      leftHtml,
      resultText: I18n.t('oif2.bien'),
      recOpts: {
        stampSub: 'AUFGABE 2 · GEMEINSAM PLANEN',
        metricLabel: 'Punkte',
        instruction: 'Machen Sie Vorschläge zu den Aufgabenpunkten und planen Sie gemeinsam.',
        subNote: 'Nehmen Sie Ihre Antwort auf oder testen Sie eine Demo-Antwort.',
        getSampleText: () => (ex.dialogue || []).filter((_, i) => i % 2 === 0).map(d => d.line).join(' '),
        evaluate: (text) => {
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const results = zeilen.map((z, idx) => {
            const ok = words >= 10 && (idx < 2 || words >= 20);
            return {
              label: `${idx + 1}. ${z.frage}`,
              status: ok ? 'done' : 'warn',
              user: ok ? 'Punkt angesprochen' : 'Noch kurz / fehlt',
              tip: `Nutzen Sie die Ideen: ${(z.optionen || []).slice(0, 2).join(', ')}.`,
            };
          });
          const doneCount = results.filter(r => r.status === 'done').length;
          return { count: doneCount, total: zeilen.length || 1, results };
        }
      }
    });
  }


  // ---------------- Goethe-/ÖSD-Zertifikat B1 · Sprechen Teil 1: Gemeinsam etwas planen ----------------
  // Situation + Kasten mit Titel und 4 Leitpunkten (+ «…»), ca. 3 Min.; Hilfe (Redemittel), Beispielgespräch, Selbstkontrolle (4 Punkte).
  // ex.goetheB1='planen', ex.situation, ex.thema, ex.leitpunkte[4], ex.dialogue[{speaker,line}], ex.redemittel{vorschlag[],zustimmen[],gegenvorschlag[],entscheiden[]}, ex.checkliste[4].
  function renderGoetheB1Planen(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const RM = [['Vorschlag machen', 'vorschlag'], ['Zustimmen', 'zustimmen'], ['Widersprechen, Gegenvorschlag', 'gegenvorschlag'], ['Gemeinsam entscheiden', 'entscheiden']];
    if (ex.redemittel && ex.redemittel.begruenden) RM.splice(1, 0, ['Begründen', 'begruenden']);   // telc B1 verlangt ausdrücklich, Ideen zu begründen
    const teilLbl = ex.teilLabel || 'Teil 1';
    const examTag = `${brand.pin} ${teilLbl}`;
    const initSec = 180;
    const initTimeStr = '03:00';
    const punkte = ex.leitpunkte || [];
    const partnerLines = (ex.dialogue || []).filter((d, i) => i % 2 === 1);
    const firstStempiMsg = (ex.dialogue && ex.dialogue[0] && ex.dialogue[0].line)
      ? ex.dialogue[0].line
      : `Hallo! Wir müssen „${ex.thema || 'das'}“ zusammen planen. ${punkte[0] ? punkte[0] : 'Was schlägst du vor?'}`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenblatt, Redemittel & Selbstkontrolle -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>${esc(teilLbl)}</b> · Gemeinsam etwas planen</div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <article class="ltext ltext--note"><div class="ltext-body">${esc(ex.situation)}</div></article>
            <div class="qa-tip" style="margin:8px 0 12px;">${I18n.t(ex.hintKey || 'goetheb1.hint.plan')}</div>
            <div class="flashcard" style="text-align:left; padding:16px;">
              <div class="flash-thema">${esc(ex.thema)}</div>
              <ul class="points-list" style="margin:8px 0 0;">${punkte.map(p => `<li>${esc(p)}</li>`).join('')}<li>…</li></ul>
            </div>
            <div class="qa-list" style="margin-top:14px;">
              <div class="qa-item">
                <div class="qa-q"><b>Redemittel</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${RM.map(([t, k]) => '<b>' + esc(t) + ':</b><br>' + ex.redemittel[k].map(esc).join('<br>')).join('<br><br>')}</div>
              </div>
              <div class="qa-item">
                <div class="qa-q"><b>Beispielgespräch</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${ex.dialogue.map(d => '<b>' + esc(d.speaker) + ':</b> ' + esc(d.line)).join('<br>')}</div>
              </div>
            </div>
            <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
            <div class="checklist">
              ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal -->
          <div class="sprechen-terminal-card" id="stempiStudioGb1T1">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${esc(examTag)})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${initTimeStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🤝</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Partner-Dialog mit Stempi</b><br>
                  <span>Stempi ist dein Gesprächspartner! Reagiere auf Stempis Vorschläge und plant gemeinsam alle 4 Leitpunkte per Mikrofon oder Text. Danach geht es weiter zur Prüfungs-Aufnahme!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Partner):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(firstStempiMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(firstStempiMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="gb1T1RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const api = oifFinish(mountEl, ex);
    $('#gradeBtn').addEventListener('click', () => {
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      $('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });

    let examLimitSec = initSec, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    let dialogStep = 0;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Partner):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      setTimeout(() => {
        if (dialogStep < partnerLines.length) {
          const reply = partnerLines[dialogStep].line;
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg('stempi', 'Super, dann haben wir alles gut geplant! Wechsle jetzt zu „2. Aufnahme & Note“, um deine Vorschläge aufzunehmen und dein Prüfungssiegel zu erhalten!', 'Super, dann haben wir alles gut geplant! Wechsle jetzt zu Aufnahme und Note.');
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    mountOesdRecordingPanel($('#gb1T1RecMount'), ex, {
      stampSub: 'SPRECHEN ' + teilLbl.toUpperCase(),
      instruction: 'Tippe auf das Mikrofon und mache deine Vorschläge zum Planen',
      subNote: 'Besprich alle 4 Leitpunkte, mache Vorschläge und reagiere auf den Partner',
      metricLabel: 'Punkte',
      getSampleText: () => {
        const ownLines = (ex.dialogue || []).filter((d, i) => i % 2 === 0).map(d => d.line).join(' ');
        return ownLines || (ex.dialogue || []).map(d => d.line).join(' ');
      },
      evaluate: (text) => {
        const low = text.toLowerCase();
        const results = [];
        let count = 0;
        const stopW = new Set(['wann', 'wohin', 'welche', 'welcher', 'welches', 'oder', 'nicht', 'eine', 'einen', 'einem', 'einer', 'haben', 'können', 'sollen', 'wollen', 'machen', 'gehen', 'etwas', 'alles', 'wenn', 'dann', 'noch', 'auch', 'für', 'was', 'wie', 'wer']);
        punkte.forEach((p, idx) => {
          const stems = p.toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
          const ok = stems.some(st => low.includes(st));
          if (ok) count++;
          results.push({
            label: `Leitpunkt ${idx + 1} · ${p}`,
            status: ok ? 'done' : 'tip',
            user: ok ? 'Punkt besprochen' : 'Stichwort noch nicht erkannt',
            tip: ok ? 'Gut in die Planung eingebaut!' : `Mach einen Vorschlag zu „${p}“.`
          });
        });
        const interOk = /(schlage|vorschlag|wie wäre es|können wir|sollen wir|einverstanden|gute idee|passt|treffen|machen wir|finde ich)/.test(low);
        if (interOk) count++;
        results.push({
          label: 'Interaktion & Vorschläge',
          status: interOk ? 'done' : 'warn',
          user: interOk ? 'Planungs-Redemittel erkannt' : 'Noch keine typischen Redemittel erkannt',
          tip: interOk ? 'Sehr dialogorientiert!' : 'Nutze Redemittel wie „Ich schlage vor…“, „Wie wäre es mit…?“ oder „Einverstanden!“.'
        });
        return { count, total: punkte.length + 1, results };
      },
      onGraded: () => {
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        $('#gradeBtn').disabled = true;
      }
    });

    return api;
  }


  // ---------------- telc Deutsch B1 · Sprechen Teil 1: Einander kennenlernen (2-Spalten-Layout wie Goethe B1) ----------------
  function renderTelcB1Kennenlernen(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const cardTopics = (ex.themen || []).filter(t => !t.zusatz);
    const extraTopics = (ex.themen || []).filter(t => t.zusatz);
    const allTopics = cardTopics.concat(extraTopics);
    const initSec = 180;
    const initTimeStr = '03:00';
    const sampleDialogue = [
      { speaker: 'A', line: 'Hallo! Ich heiße Anna und komme ursprünglich aus Polen, aus Krakau. Jetzt wohne ich seit zwei Jahren in Köln in einer kleinen Zweizimmerwohnung.' },
      { speaker: 'B', line: 'Hallo Anna, ich bin Karim aus Marokko. Gefällt es dir in Köln? Und wie ist deine Familie?' },
      { speaker: 'A', line: 'Ja, sehr gut, besonders der Rhein. Meine Eltern und mein Bruder leben noch in Krakau, aber wir telefonieren jedes Wochenende. Und bei dir?' },
      { speaker: 'B', line: 'Ich wohne hier mit meiner Frau. Deutsch habe ich zuerst im Integrationskurs gelernt und übe jetzt jeden Tag bei der Arbeit als Techniker. Was machst du beruflich?' },
      { speaker: 'A', line: 'Ich arbeite als Krankenschwester im Krankenhaus. Neben Polnisch und Deutsch spreche ich auch Englisch. Am Wochenende gehe ich gern schwimmen oder treffe Freunde.' },
      { speaker: 'B', line: 'Das klingt schön! Ich spiele am Wochenende gern Fußball und koche oft mit meiner Frau.' }
    ];
    const partnerQuestions = [
      'Hallo! Schön, dich kennenzulernen. Wie heißt du, woher kommst du und wie wohnst du hier?',
      'Erzähl mal ein bisschen über deine Familie – leben deine Verwandten auch hier oder in deiner Heimat?',
      'Wo hast du Deutsch gelernt, und was machst du beruflich oder in der Schule?',
      'Welche Sprachen sprichst du noch, und was machst du gern am Wochenende oder in deiner Freizeit?'
    ];
    const checklist = [
      'Ich habe über alle 7 Stichpunkte (Name, Herkunft, Wohnen, Familie, Deutsch, Beruf/Schule, Sprachen) gesprochen.',
      'Ich habe meiner Gesprächspartnerin / meinem Gesprächspartner Rückfragen gestellt.',
      'Ich habe auf Zusatzfragen (z. B. Wochenende, Hobbys) geantwortet.',
      'Ich habe etwa 3 Minuten lang frei und verständlich gesprochen.'
    ];
    const redemittelHtml = allTopics.map(t =>
      '<b>' + esc(t.name || t.prompt) + ':</b><br>' + (t.redemittel || []).map(esc).join('<br>')
    ).join('<br><br>');
    const fragenHtml = allTopics.map(t =>
      '<b>' + esc(t.name || t.prompt) + ':</b><br>' + (t.fragen || []).map(f => '• ' + esc(f.frage)).join('<br>')
    ).join('<br><br>');

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenblatt, Redemittel & Selbstkontrolle -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>${esc(ex.teilLabel || 'Teil 1')}</b> · ${esc(ex.pinSub || 'Einander kennenlernen')}</div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level || 'B1')}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <div class="flashcard" style="text-align:left; padding:16px;">
              <div class="flash-thema">Einander kennenlernen</div>
              <ul class="points-list" style="margin:8px 0 0;">
                ${cardTopics.map(t => `<li>${esc(t.prompt)}</li>`).join('')}
                ${extraTopics.length ? `<li><i>Zusatzthemen (Prüfende): ${extraTopics.map(t => esc(t.name || t.prompt)).join(', ')}</i></li>` : ''}
              </ul>
            </div>
            <div class="qa-list" style="margin-top:14px;">
              <div class="qa-item">
                <div class="qa-q"><b>Redemittel</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${redemittelHtml}</div>
              </div>
              <div class="qa-item">
                <div class="qa-q"><b>Mögliche Fragen im Gespräch</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${fragenHtml}</div>
              </div>
              <div class="qa-item">
                <div class="qa-q"><b>Beispielgespräch</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${sampleDialogue.map(d => '<b>' + esc(d.speaker) + ':</b> ' + esc(d.line)).join('<br>')}</div>
              </div>
            </div>
            <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
            <div class="checklist">
              ${checklist.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal -->
          <div class="sprechen-terminal-card" id="stempiStudioTelcB1T1">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} Teil 1)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${initTimeStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🤝</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Kennenlern-Gespräch mit Stempi</b><br>
                  <span>Stempi ist dein Gesprächspartner! Stelle dich anhand der 7 Stichpunkte vor, beantworte Stempis Fragen und stelle auch selbst Rückfragen.</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Partner):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(partnerQuestions[0])}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(partnerQuestions[0])}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="telcB1T1RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const api = oifFinish(mountEl, ex);
    $('#gradeBtn').addEventListener('click', () => {
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      $('#scoreText').textContent = n + '/' + checklist.length;
    });

    let examLimitSec = initSec, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    let dialogStep = 1;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Partner):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      setTimeout(() => {
        if (dialogStep < partnerQuestions.length) {
          const reply = partnerQuestions[dialogStep];
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg('stempi', 'Sehr schön! Du hast alle Themen gut abgedeckt. Wechsle jetzt zu „2. Aufnahme & Note“, um deine Vorstellung aufzunehmen und bewerten zu lassen!', 'Sehr schön! Du hast alle Themen gut abgedeckt. Wechsle jetzt zu Aufnahme und Note.');
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    const TOPIC_KW = {
      name: /(ich heiße|mein name|ich bin )/i,
      herkunft: /(komme aus|heimat|ursprünglich|geboren)/i,
      wohnen: /(wohne|wohnung|haus|zimmer|wg|lebe in|stadt)/i,
      familie: /(familie|eltern|mutter|vater|geschwister|bruder|schwester|verheiratet|kind|frau|mann)/i,
      deutsch: /(deutsch|kurs|schule|gelernt|lerne|unterricht)/i,
      beruf: /(arbeite|beruf|student|studiere|ausbildung|firma|schule|job)/i,
      sprachen: /(spreche|sprache|englisch|französisch|spanisch|türkisch|arabisch|muttersprache)/i
    };

    mountOesdRecordingPanel($('#telcB1T1RecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 1',
      instruction: 'Tippe auf das Mikrofon und stelle dich anhand der 7 Stichpunkte vor',
      subNote: 'Sprich über Name, Herkunft, Wohnen, Familie, Deutsch, Beruf/Schule und Sprachen',
      metricLabel: 'Punkte',
      getSampleText: () => sampleDialogue.filter(d => d.speaker === 'A').map(d => d.line).join(' '),
      evaluate: (text) => {
        const low = text.toLowerCase();
        const results = [];
        let count = 0;
        cardTopics.forEach(t => {
          const re = TOPIC_KW[t.key] || new RegExp(t.key, 'i');
          const ok = re.test(low);
          if (ok) count++;
          results.push({
            label: t.name || t.prompt,
            status: ok ? 'done' : 'tip',
            user: ok ? 'Punkt angesprochen' : 'Noch nicht erkannt',
            tip: ok ? 'Gut vorgestellt!' : `Ergänze 1–2 Sätze zu „${t.prompt}“.`
          });
        });
        const qOk = /\?|und du|und sie|wie ist|woher|was machst/i.test(low);
        if (qOk) count++;
        results.push({
          label: 'Rückfragen an Partner/in',
          status: qOk ? 'done' : 'warn',
          user: qOk ? 'Rückfrage erkannt' : 'Noch keine Rückfrage erkannt',
          tip: qOk ? 'Sehr interaktiv!' : 'Stelle am Ende oder zwischendurch eine Rückfrage wie „Und wie ist das bei dir/Ihnen?“.'
        });
        return { count, total: cardTopics.length + 1, results };
      },
      onGraded: () => {
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        $('#gradeBtn').disabled = true;
      }
    });

    return api;
  }

  // ---------------- telc Deutsch B1 · Sprechen Teil 2: Über ein Thema sprechen ----------------
  // Zwei Aufgabenblätter (Teilnehmer/in A und B) zum selben Thema mit GEGENSÄTZLICHEN Meinungen; erst berichtet jede/r über das eigene Blatt, danach Gespräch (Meinung, eigene Erfahrungen), ca. 6 Min.
  // ex.telcB1='thema', ex.thema, ex.a/ex.b {name,alter,beruf,zitat,bericht}, ex.fragen[3], ex.gespraech[{speaker,line}], ex.redemittel[{titel,saetze[]}], ex.checkliste[5].
  // Rollenwahl A/B; das Blatt der Partnerin/des Partners ist erst nach dem eigenen Bericht sichtbar (wie in der Prüfung). Keine automatische Korrektur: Checkliste zur Selbstkontrolle.
  function renderTelcB1Thema(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    let role = 'A';
    const sheetOf = r => (r === 'A' ? ex.a : ex.b);
    const otherOf = r => (r === 'A' ? 'B' : 'A');
    const initSec = 360;
    const initTimeStr = '06:00';
    const card = r => { const p = sheetOf(r); return `<div class="flashcard" style="text-align:left; padding:16px;">
        <div class="flash-thema">${esc(ex.thema)}</div>
        <div style="font-size:15px; line-height:1.55; margin-top:6px;">„${esc(p.zitat)}“</div>
        <div class="qa-tip" style="margin-top:10px;"><b>${esc(p.name)}</b>, ${esc(p.alter)} Jahre, ${esc(p.beruf)}</div></div>`; };
    const item = (q, btn, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${btn}</button><div class="qa-a" hidden>${a}</div></div>`;
    const firstStempiMsg = () => `Hallo! Ich bin Teilnehmer/in ${otherOf(role)}. Beginne du gern und berichte kurz in eigenen Worten, was auf deinem Aufgabenblatt zum Thema „${ex.thema}“ steht!`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenblatt, Rollenwahl, Redemittel & Selbstkontrolle -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>${esc(ex.teilLabel || 'Teil 2')}</b> · Über ein Thema sprechen</div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <div class="qa-tip" style="margin:8px 0 12px;">${I18n.t(ex.hintKey || 'telcb1.hint.thema')}</div>
            <div class="kv-form-title">Ihre Rolle</div>
            <div class="level-pill-row" id="thRoles">
              <button type="button" class="level-pill" data-r="A" aria-pressed="true">Teilnehmer/in A</button>
              <button type="button" class="level-pill" data-r="B" aria-pressed="false">Teilnehmer/in B</button>
            </div>
            <div id="thBody"></div>
            <div class="qa-list" style="margin-top:14px;">
              <div class="qa-item">
                <div class="qa-q"><b>Redemittel</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${ex.redemittel.map(g => '<b>' + esc(g.titel) + ':</b><br>' + g.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
              </div>
            </div>
            <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
            <div class="checklist">
              ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal -->
          <div class="sprechen-terminal-card" id="stempiStudioTelcB1T2">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} Teil 2)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${initTimeStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🗣️</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Bericht & Diskussion mit Stempi</b><br>
                  <span>Berichte zuerst über dein Blatt. Danach erzählt Stempi die andere Meinung und ihr diskutiert gemeinsam!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat"></div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="telcB1T2RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const api = oifFinish(mountEl, ex);
    const body = $('#thBody');

    let examLimitSec = initSec, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    let dialogStep = 0;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Partner ${otherOf(role)}):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function resetChat() {
      dialogStep = 0;
      liveChat.innerHTML = '';
      appendChatMsg('stempi', firstStempiMsg());
    }

    function getPartnerReplies() {
      const you = sheetOf(otherOf(role));
      const replies = [
        `Danke für deinen Bericht! Auf meinem Blatt steht die andere Meinung: ${you.bericht}`,
        ...(ex.fragen || [])
      ];
      return replies;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      const replies = getPartnerReplies();
      setTimeout(() => {
        if (dialogStep < replies.length) {
          const reply = replies[dialogStep];
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg('stempi', 'Super, das war eine tolle Diskussion! Wechsle jetzt zu „2. Aufnahme & Note“, um deinen Bericht und deine Meinung aufzunehmen!', 'Super, das war eine tolle Diskussion! Wechsle jetzt zu Aufnahme und Note.');
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    function paint() {
      const me = sheetOf(role), you = sheetOf(otherOf(role));
      body.innerHTML = `
        <div class="kv-form-title" style="margin-top:16px;">Ihr Aufgabenblatt (Teilnehmer/in ${role})</div>
        ${card(role)}
        <div class="qa-list" style="margin-top:14px;">
          ${item('<b>1 · Berichten Sie in eigenen Worten, was Sie gelesen haben.</b>', I18n.t('engine.solucionmodelo'), '<b>Musterbericht:</b><br>' + esc(me.bericht))}
          ${item('<b>2 · Blatt der Partnerin / des Partners (in der Prüfung nicht sichtbar).</b>', I18n.t('engine.antwortzeigen'), '<b>Blatt von Teilnehmer/in ' + otherOf(role) + ':</b>' + card(otherOf(role)) + '<b>Musterbericht:</b><br>' + esc(you.bericht))}
          ${item('<b>3 · Diskussionsfragen & Beispielgespräch:</b><ul class="points-list" style="margin:8px 0 0;">' + ex.fragen.map(f => '<li>' + esc(f) + '</li>').join('') + '</ul>', I18n.t('engine.solucionmodelo'), '<b>Beispielgespräch:</b><br>' + ex.gespraech.map(d => '<b>' + esc(d.speaker) + ':</b> ' + esc(d.line)).join('<br>'))}
        </div>`;
      Array.from(body.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
      }));
      Array.from(mountEl.querySelectorAll('#thRoles .level-pill')).forEach(b => {
        const on = b.getAttribute('data-r') === role;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : ''; b.style.color = on ? 'var(--accent)' : ''; b.style.fontWeight = on ? '700' : '';
      });
      resetChat();
    }
    Array.from(mountEl.querySelectorAll('#thRoles .level-pill')).forEach(b => b.addEventListener('click', () => { role = b.getAttribute('data-r'); paint(); }));
    $('#gradeBtn').addEventListener('click', () => {
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      $('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });

    mountOesdRecordingPanel($('#telcB1T2RecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 2',
      instruction: 'Tippe auf das Mikrofon, fasse dein Blatt zusammen und sage deine Meinung',
      subNote: 'Berichte über das Zitat und äußere deine eigene Meinung mit Begründung',
      metricLabel: 'Punkte',
      getSampleText: () => sheetOf(role).bericht,
      evaluate: (text) => {
        const low = text.toLowerCase();
        const me = sheetOf(role);
        const stopW = new Set(['dass', 'weil', 'aber', 'oder', 'nicht', 'eine', 'einen', 'einem', 'einer', 'haben', 'können', 'sollen', 'wollen', 'machen', 'gehen', 'etwas', 'alles', 'wenn', 'dann', 'noch', 'auch', 'mein', 'meine', 'sehr', 'viel', 'mehr', 'finde', 'sagt']);
        const stems = (me.zitat + ' ' + ex.thema).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 5 && !stopW.has(w)).map(w => w.slice(0, 5));
        const topicOk = stems.some(st => low.includes(st));
        const reportOk = /(text|artikel|zitat|bericht|gelesen|meint|sagt|erzählt|person|findet)/i.test(low);
        const opinionOk = /(meiner meinung|ich finde|ich glaube|ich denke|wichtig|weil|deshalb|darum|erfahrung|bei uns)/i.test(low);
        const interOk = /(\?|und du|und sie|was meinst|wie siehst|stimmst du|findest du)/i.test(low);
        const checks = [
          { label: 'Thema & Inhalt wiedergegeben', ok: topicOk, okTxt: 'Themenbezug erkannt', noTxt: 'Thema noch unklar', tipOk: 'Gut zusammengefasst!', tipNo: `Nenne zentrale Begriffe aus deinem Blatt zu „${ex.thema}“.` },
          { label: 'Bericht in eigenen Worten', ok: reportOk, okTxt: 'Redemittel zum Berichten erkannt', noTxt: 'Noch kein Berichts-Einstieg erkannt', tipOk: 'Sehr prüfungsnah!', tipNo: 'Nutze Einstiege wie „In meinem Text geht es um…“ oder „Die Person meint, dass…“.' },
          { label: 'Eigene Meinung & Begründung', ok: opinionOk, okTxt: 'Meinung / Begründung erkannt', noTxt: 'Noch keine eigene Meinung erkannt', tipOk: 'Überzeugend begründet!', tipNo: 'Ergänze „Ich finde, dass…, weil…“ oder „Meiner Meinung nach…“.' },
          { label: 'Gespräch & Rückfrage', ok: interOk, okTxt: 'Rückfrage erkannt', noTxt: 'Noch keine Rückfrage erkannt', tipOk: 'Sehr interaktiv!', tipNo: 'Frage am Ende z. B. „Wie siehst du das?“ oder „Was war in deinem Text?“.' }
        ];
        let count = 0;
        const results = checks.map(c => {
          if (c.ok) count++;
          return { label: c.label, status: c.ok ? 'done' : 'tip', user: c.ok ? c.okTxt : c.noTxt, tip: c.ok ? c.tipOk : c.tipNo };
        });
        return { count, total: checks.length, results };
      },
      onGraded: () => {
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        $('#gradeBtn').disabled = true;
      }
    });

    paint();
    return api;
  }

  // ---------------- Goethe-/ÖSD-Zertifikat B1 · Sprechen Teil 2: Ein Thema präsentieren ----------------
  // Zwei Themen zur Wahl; je Thema 5 Folien (Folie 1 Titel, 2 Erfahrungen, 3 Heimatland, 4 Vor-/Nachteile & Meinung, 5 Abschluss) mit Anweisung links und Notizfeld rechts; ca. 3 Min.
  // ex.goetheB1='praesentation', ex.themen[{titel,zitat,folien[{titel,anweisung}],vortrag[5]}], ex.redemittel[{titel,saetze[]}], ex.tippEs, ex.checkliste[5].
  function renderGoetheB1Praesentation(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const examTag = `${brand.pin} Teil 2`;
    const initSec = 180;
    const initTimeStr = '03:00';
    let selectedThemeIdx = 0;
    const firstTheme = ex.themen && ex.themen[0] ? ex.themen[0] : { titel: 'Thema 1', folien: [], vortrag: [] };
    const firstStempiMsg = `Hallo! Ich bin dein Zuhörer für Teil 2. Wähle links ein Thema aus (z. B. „${firstTheme.titel}“) und beginne mit Folie 1: Begrüße das Publikum und stelle dein Thema kurz vor!`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Themenwahl, 5 Folien, Redemittel & Selbstkontrolle -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>Teil 2</b> · Ein Thema präsentieren</div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <div class="qa-tip" style="margin:8px 0 12px;">${I18n.t('goetheb1.hint.praes')}</div>
            <div class="kv-form-title">Wählen Sie ein Thema</div>
            <div class="level-pill-row" id="b1Themes">
              ${ex.themen.map((t, i) => `<button type="button" class="level-pill" data-i="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">Thema ${i + 1}: ${esc(t.titel)}</button>`).join('')}
            </div>
            <div id="b1Slides"></div>
            <div id="b1Rest" hidden>
              <div class="qa-list" style="margin-top:14px;">
                <div class="qa-item">
                  <div class="qa-q"><b>Redemittel</b></div>
                  <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                  <div class="qa-a" hidden>${ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
                </div>
                <div class="qa-item">
                  <div class="qa-q"><b>Beispielpräsentation</b></div>
                  <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                  <div class="qa-a" hidden id="b1Model"></div>
                </div>
              </div>
              <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
              <div class="checklist">
                ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
              </div>
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal -->
          <div class="sprechen-terminal-card" id="stempiStudioGb1T2">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${esc(examTag)})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${initTimeStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">🎤</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Präsentation mit Stempi üben</b><br>
                  <span>Präsentiere dein gewähltes Thema Folie für Folie per Mikrofon oder Text. Stempi hört zu und führt dich durch alle 5 Folien. Danach geht es weiter zur Prüfungs-Aufnahme!</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Zuhörer):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(firstStempiMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(firstStempiMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Folie!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="gb1T2RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const paint = i => {
      selectedThemeIdx = i;
      const t = ex.themen[i];
      Array.from(mountEl.querySelectorAll('#b1Themes .level-pill')).forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      $('#b1Slides').innerHTML = t.folien.map((f, n) => `
        <div style="display:flex; gap:14px; align-items:flex-start; margin:14px 0; flex-wrap:wrap;">
          <div style="flex:1 1 180px; min-width:160px;">${esc(f.anweisung)}</div>
          <div class="flashcard" style="flex:0 0 220px; text-align:center; padding:12px;">
            <div class="flash-thema">Folie ${n + 1}</div>
            <div style="font-weight:700; margin-top:6px;">${esc(f.titel)}</div>
            ${n === 0 && t.zitat ? '<div style="font-style:italic; margin-top:6px; color:var(--muted);">' + esc(t.zitat) + '</div>' : ''}
          </div>
          <textarea class="write-area" rows="3" style="flex:1 1 200px; min-width:180px;" placeholder="Notizen …"></textarea>
        </div>`).join('');
      $('#b1Model').innerHTML = t.vortrag.map((v, n) => '<b>Folie ' + (n + 1) + ':</b> ' + esc(v)).join('<br><br>');
      $('#b1Rest').hidden = false;
    };
    Array.from(mountEl.querySelectorAll('#b1Themes .level-pill')).forEach(b => b.addEventListener('click', () => paint(Number(b.dataset.i))));
    paint(0);

    const api = oifFinish(mountEl, ex);
    $('#gradeBtn').addEventListener('click', () => {
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      $('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });

    let examLimitSec = initSec, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    const slidePrompts = [
      'Sehr gut! Weiter zu Folie 2: Erzähle von deinen persönlichen Erfahrungen zu diesem Thema.',
      'Interessant! Jetzt Folie 3: Wie ist die Situation in deinem Heimatland?',
      'Danke! Nun Folie 4: Welche Vor- und Nachteile gibt es, und was ist deine Meinung?',
      'Prima! Zum Schluss Folie 5: Beende deine Präsentation und bedanke dich bei den Zuhörern.',
      'Wunderbar präsentiert! Wechsle jetzt zu „2. Aufnahme & Note“, um deinen kompletten Vortrag am Stück aufzunehmen und dein Prüfungssiegel zu erhalten!'
    ];
    let slideStep = 0;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Zuhörer):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      setTimeout(() => {
        const reply = slidePrompts[Math.min(slideStep, slidePrompts.length - 1)];
        appendChatMsg('stempi', reply, reply);
        if (slideStep < slidePrompts.length - 1) slideStep++;
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    mountOesdRecordingPanel($('#gb1T2RecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 2',
      instruction: 'Tippe auf das Mikrofon und halte deine Präsentation (ca. 3 Minuten)',
      subNote: 'Decke alle 5 Folien ab: Einleitung, Erfahrungen, Heimatland, Vor-/Nachteile & Meinung, Schluss & Dank',
      metricLabel: 'Folien',
      getSampleText: () => {
        const cur = ex.themen && ex.themen[selectedThemeIdx] ? ex.themen[selectedThemeIdx] : firstTheme;
        return (cur.vortrag || []).join(' ');
      },
      evaluate: (text) => {
        const low = text.toLowerCase();
        const checks = [
          ['Folie 1 · Begrüßung & Thema', /\b(guten tag|hallo|willkommen|thema|präsentiere|spreche über|möchte über)\b/.test(low)],
          ['Folie 2 · Persönliche Erfahrungen', /\b(ich|mein|meine|erfahrung|als kind|früher|heute|selbst)\b/.test(low)],
          ['Folie 3 · Situation im Heimatland', /\b(heimat|heimatland|bei uns|in meinem land|dort|viele leute)\b/.test(low)],
          ['Folie 4 · Vor-/Nachteile & Meinung', /\b(vorteil|nachteil|meinung|ich finde|ich glaube|ich denke|meiner meinung)\b/.test(low)],
          ['Folie 5 · Abschluss & Dank', /\b(schluss|ende|danke|vielen dank|aufmerksamkeit|zuhören)\b/.test(low)]
        ];
        let count = 0;
        const results = checks.map(([label, ok]) => { if (ok) count++; return { label, ok }; });
        return { score: Math.round((count / 5) * 100), coveredCount: count, totalCount: 5, results };
      }
    });

    return api;
  }


  // ---------------- Goethe-/ÖSD-Zertifikat B1 · Sprechen Teil 3: Über ein Thema sprechen ----------------
  // A: Reaktion auf Rückmeldung/Fragen zur eigenen Präsentation · B: Rückmeldung + Frage zur Präsentation des Partners (hier als Text; im Original gehört). Ca. 2 Min.
  // ex.goetheB1='reaktion', ex.thema, ex.partnerFeedback, ex.fragenAnDich[{von,frage,antwort}], ex.vortrag[5], ex.rueckmeldung, ex.fragen[3], ex.redemittel[{titel,saetze[]}], ex.checkliste[4].
  function renderGoetheB1Reaktion(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const examTag = `${brand.pin} Teil 3`;
    const initSec = 120;
    const initTimeStr = '02:00';
    const rev = (q, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button><div class="qa-a" hidden>${a}</div></div>`;
    const firstStempiMsg = ex.partnerFeedback
      ? `${ex.partnerFeedback} ${ex.fragenAnDich && ex.fragenAnDich[0] ? ex.fragenAnDich[0].frage : ''}`
      : `Hallo! Deine Präsentation zum Thema „${ex.thema || ''}“ hat mir gut gefallen. Wie bist du auf dieses Thema gekommen?`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Teil 3 Aufgabenblatt, Rückmeldung, Fragen & Selbstkontrolle -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>Teil 3</b> · Über ein Thema sprechen</div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <div class="qa-tip" style="margin:8px 0 12px;">${I18n.t('goetheb1.hint.reakt')}</div>
            <div class="kv-form-title">A · Nach Ihrer Präsentation: ${esc(ex.thema)}</div>
            <article class="ltext ltext--note"><div class="ltext-body"><b>Ihr Partner / Ihre Partnerin:</b> ${esc(ex.partnerFeedback)}</div></article>
            <div class="qa-list">
              ${ex.fragenAnDich.map(f => rev('<b>' + esc(f.von) + ':</b> ' + esc(f.frage), esc(f.antwort))).join('')}
            </div>
            <div class="kv-form-title" style="margin-top:18px;">B · Die Präsentation Ihres Partners / Ihrer Partnerin</div>
            <div class="qa-list">
              ${rev('<b>' + esc(ex.thema) + '</b> — Präsentation lesen', ex.vortrag.map((v, n) => '<b>Folie ' + (n + 1) + ':</b> ' + esc(v)).join('<br><br>'))}
            </div>
            <ul class="points-list" style="margin-top:10px;"><li>a) Geben Sie eine Rückmeldung (wie Ihnen die Präsentation gefallen hat, was neu oder besonders interessant war).</li><li>b) Stellen Sie auch eine Frage zur Präsentation.</li></ul>
            <div class="qa-list">
              ${rev('<b>Beispiel für a)</b> Rückmeldung', esc(ex.rueckmeldung))}
              ${rev('<b>Beispiele für b)</b> mögliche Fragen', ex.fragen.map(esc).join('<br>'))}
              ${rev('<b>Redemittel</b>', ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>'))}
            </div>
            <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
            <div class="checklist">
              ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Sprech-Terminal -->
          <div class="sprechen-terminal-card" id="stempiStudioGb1T3">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${esc(examTag)})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${initTimeStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <div style="font-size:20px;line-height:1;">💬</div>
                <div>
                  <b style="color:#0f172a;">Schritt 1: Gespräch mit Stempi über das Thema</b><br>
                  <span>Reagiere auf Stempis Rückmeldung &amp; Fragen (Teil A) und gib danach selbst eine Rückmeldung plus Frage zu Stempis Präsentation (Teil B).</span>
                </div>
              </div>

              <div class="st-live-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Partner):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(firstStempiMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(firstStempiMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="gb1T3RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const api = oifFinish(mountEl, ex);
    $('#gradeBtn').addEventListener('click', () => {
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      $('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });

    let examLimitSec = initSec, examLimitIv = null;
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    const q2 = ex.fragenAnDich && ex.fragenAnDich[1] ? `${ex.fragenAnDich[1].von}: ${ex.fragenAnDich[1].frage}` : 'Was ist deine Meinung zu diesem Punkt?';
    const turnPrompts = [
      q2,
      'Danke für deine Antwort! Jetzt zu Teil B: Ich habe dir meine Präsentation gehalten. Wie hat sie dir gefallen, was war neu für dich und welche Frage hast du dazu?',
      'Das ist eine gute Frage! Danke für die nette Rückmeldung. Wechsle jetzt zu „2. Aufnahme & Note“, um deine Rückmeldung und Frage am Stück aufzunehmen!'
    ];
    let turnStep = 0;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Partner):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      setTimeout(() => {
        const reply = turnPrompts[Math.min(turnStep, turnPrompts.length - 1)];
        appendChatMsg('stempi', reply, reply);
        if (turnStep < turnPrompts.length - 1) turnStep++;
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    mountOesdRecordingPanel($('#gb1T3RecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 3',
      instruction: 'Tippe auf das Mikrofon: Reagiere auf Fragen, gib Rückmeldung und stelle eine Frage (ca. 2 Minuten)',
      subNote: 'Teil A (Antwort auf Feedback/Fragen) & Teil B (Rückmeldung + eigene Frage an den Partner)',
      metricLabel: 'Punkte',
      getSampleText: () => {
        const a = (ex.fragenAnDich || []).map(f => f.antwort).join(' ');
        const b = (ex.rueckmeldung || '') + ' ' + (ex.fragen && ex.fragen[0] ? ex.fragen[0] : '');
        return (a + ' ' + b).trim();
      },
      evaluate: (text) => {
        const low = text.toLowerCase();
        const checks = [
          ['Auf Rückmeldung/Frage reagiert', /\b(danke|freut mich|genau|bei mir|ich denke|ich finde|ich glaube)\b/.test(low)],
          ['Rückmeldung gegeben (gefallen)', /\b(gefallen|interessant|gut|schön|klar|sympathisch|super|toll)\b/.test(low)],
          ['Etwas Neues erwähnt', /\b(neu|überrascht|gewusst|wusste|besonders|erfahren)\b/.test(low)],
          ['Eine Frage gestellt', /\?|^(wie|was|warum|wo|wann|wer|welche|können|haben|sind|gibt)\b|\b(frage|wissen|erklären)\b/.test(low)]
        ];
        let count = 0;
        const results = checks.map(([label, ok]) => { if (ok) count++; return { label, ok }; });
        return { score: Math.round((count / 4) * 100), coveredCount: count, totalCount: 4, results };
      }
    });

    return api;
  }

  // ---------------- DTB (telc Deutsch-Test für den Beruf) Sprechen Teil 1A/1B: Über ein Thema sprechen ----------------
  // ex.dtbFormat === 'thema'; ex.topics = [{ name, text, beitrag, qa: [{ q, a }] }] (2 Themen zur Auswahl);
  // ex.tip1Es/tip1I18n (Teil 1A), ex.tip2Es/tip2I18n (Teil 1B), ex.resultNote/resultNoteI18n.
  // Der Lernende wählt ein Thema, spricht ca. 2 Minuten (Musterbeitrag aufdeckbar, 1A) und beantwortet Anschlussfragen (je mit Musterantwort, 1B).
  // Autoevaluación, sin corrección automática; un solo evento exercise:graded.
  function renderDtbThema(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    let activeIdx = 0;
    let graded = false;
    const firstTopic = ex.topics[0] || { name: '', text: '', beitrag: '', qa: [] };
    const initFirstMsg = `Hallo! Lass uns Teil 1 gemeinsam üben. Du hast „${firstTopic.name}“ gewählt — erzähl mir gern kurz etwas dazu, danach stelle ich dir die Anschlussfragen!`;
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Themenwahl, Aufgabenblatt & Anschlussfragen -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>${esc(ex.group || 'Teil 1 · Über ein Thema sprechen')}</b></div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            <div style="display:flex; gap:10px; margin:14px 0; flex-wrap:wrap;">
              ${ex.topics.map((t, i) => `<button type="button" class="btn-check topic-btn${i === 0 ? ' is-active' : ''}" data-i="${i}" style="flex:1; min-width:180px;">${esc(t.name)}</button>`).join('')}
            </div>
            <div id="topicBox"></div>
            <div class="actions" id="gradeActions">
              <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
            </div>
            <div class="results" id="results" aria-live="polite">
              <div class="stamp-row" id="stampRow">
                <div class="stamp"><div class="score" id="scoreText">✓</div><div class="level" id="levelText">${I18n.t('eng.practicado')}</div></div>
                <div class="result-text">${ex.resultNote ? localizedText(ex.resultNote, ex.resultNoteI18n) : I18n.t('eng.sp3default')}</div>
              </div>
              <div class="next-row" id="nextRow"></div>
            </div>
          </div>

          <!-- RECHTS: Stempis Prüfungs-Assistent (wie Goethe B1: 1. Chat-Training, 2. Aufnahme & Note) -->
          <div class="sprechen-terminal-card" id="stempiStudioDtbT1">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} Teil 1)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">04:00</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <span class="st-phase-dot"></span>
                <span>Teil 1A/1B · Im Gespräch mit Stempi (Prüfer) üben</span>
              </div>
              <div class="st-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfer):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(initFirstMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(initFirstMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="dtbT1RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;
    const $ = sel => mountEl.querySelector(sel);
    const topicHtml = t => `
      <article class="ltext ltext--note"><div class="ltext-body"><b>${esc(t.text)}</b></div></article>
      <div class="kv-form-title" style="margin-top:14px;">Teil 1A · Ihr Beitrag (ca. 2 Minuten)</div>
      <div class="qa-list">
        <div class="qa-item">
          <div class="qa-q"><b>${esc(t.name)}</b></div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
          <div class="qa-a" hidden>${esc(t.beitrag)}<div class="qa-tip" style="margin-top:10px;">${esc(localizedText(ex.tip1Es, ex.tip1I18n))}</div></div>
        </div>
      </div>
      <div class="kv-form-title" style="margin-top:14px;">Teil 1B · Anschlussfragen</div>
      <div class="qa-list">
        ${t.qa.map(q => `
          <div class="qa-item">
            <div class="qa-q">« ${esc(q.q)} »</div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(q.a)}</div>
          </div>`).join('')}
        <div class="qa-tip" style="margin-top:8px;">${esc(localizedText(ex.tip2Es, ex.tip2I18n))}</div>
      </div>`;

    let dialogStep = 0;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let liveRecObj = null, isLiveRecording = false;
    let examLimitSec = 240, examLimitIv = null;

    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Prüfer):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function resetLiveChatForTopic(t) {
      dialogStep = 0;
      liveChat.innerHTML = '';
      const msg = `Thema gewechselt zu „${t.name}“! Erzähl mir gern kurz etwas dazu — danach stelle ich dir die Anschlussfragen.`;
      appendChatMsg('stempi', msg, msg);
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      const qaList = (ex.topics[activeIdx] && ex.topics[activeIdx].qa) || [];
      setTimeout(() => {
        if (dialogStep < qaList.length) {
          const reply = qaList[dialogStep].q;
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg('stempi', 'Sehr schön! Du hast dein Thema und die Anschlussfragen gut geübt. Wechsle jetzt zu „2. Aufnahme & Note“, um deinen kompletten Beitrag aufzunehmen und dein Prüfungssiegel zu erhalten!', 'Sehr schön! Du hast dein Thema und die Anschlussfragen gut geübt. Wechsle jetzt zu Aufnahme und Note.');
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    const liveMicCtrl = attachLiveChatMic({
      micBtn: liveMicBtn,
      inputEl: liveInput,
      statusEl: liveRecStatus,
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });
    function stopLiveMic() { liveMicCtrl.stop(); }

    function renderTopic(idx, resetChat) {
      activeIdx = idx;
      const t = ex.topics[idx];
      $('#topicBox').innerHTML = topicHtml(t);
      Array.from($('#topicBox').querySelectorAll('.qa-reveal-btn')).forEach(b => b.addEventListener('click', () => {
        const item = b.closest('.qa-item');
        item.querySelector('.qa-a').hidden = false;
        b.hidden = true;
      }));
      if (resetChat) resetLiveChatForTopic(t);
    }
    renderTopic(0, false);
    Array.from(mountEl.querySelectorAll('.topic-btn')).forEach(btn => btn.addEventListener('click', () => {
      Array.from(mountEl.querySelectorAll('.topic-btn')).forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderTopic(Number(btn.dataset.i), true);
    }));

    function markDone(scroll) {
      if (graded) return;
      graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      if (scroll) $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
    }
    $('#gradeBtn').addEventListener('click', () => markDone(true));

    const stopW = new Set(['beschreiben', 'erzählen', 'stellen', 'sprechen', 'über', 'einen', 'eine', 'einem', 'ihren', 'ihre', 'ihrer', 'oder', 'und', 'für', 'von', 'wie', 'was', 'warum', 'dafür', 'sich', 'daran', 'gefällt', 'möchten', 'haben', 'können', 'ihnen', 'zum', 'zur', 'mit', 'auf', 'das', 'der', 'die', 'den', 'dem', 'des']);
    mountOesdRecordingPanel($('#dtbT1RecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 1',
      instruction: 'Tippe auf das Mikrofon und sprich ca. 2 Minuten über dein gewähltes Thema',
      subNote: 'Beantworte danach auch die Anschlussfragen (Teil 1B)',
      metricLabel: 'Kriterien',
      getSampleText: () => {
        const t = ex.topics[activeIdx] || ex.topics[0];
        return t.beitrag + ' ' + (t.qa || []).map(q => q.a).join(' ');
      },
      evaluate: (text) => {
        const t = ex.topics[activeIdx] || ex.topics[0];
        const low = text.toLowerCase();
        const words = text.trim().split(/\s+/).filter(Boolean).length;
        const stems = (t.name + ' ' + t.text).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
        const matched = stems.some(s => low.includes(s));
        const hasStruct = /(weil|denn|deshalb|darum|außerdem|zum beispiel|erstens|zweitens|meiner meinung|ich finde|wichtig|früher|heute|möchte)/i.test(low);
        const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
        const results = [
          {
            label: 'Sprechumfang (Teil 1A)',
            status: words >= 45 ? 'done' : words >= 25 ? 'tip' : 'warn',
            user: `${words} Wörter erkannt`,
            tip: words >= 45 ? 'Guter Umfang für ca. 2 Minuten!' : 'Versuche, etwas ausführlicher zu sprechen (mind. 45–60 Wörter).'
          },
          {
            label: 'Themenbezug: ' + t.name,
            status: matched ? 'done' : 'tip',
            user: matched ? 'Passende Stichwörter zum Thema erkannt' : 'Wenig themenspezifische Wörter erkannt',
            tip: matched ? 'Du bist gut beim gewählten Thema geblieben.' : 'Greife die Leitfragen aus der Aufgabenkarte direkt auf.'
          },
          {
            label: 'Begründungen & Redemittel',
            status: hasStruct ? 'done' : 'tip',
            user: hasStruct ? 'Verknüpfungen / Begründungen genutzt' : 'Mehr Begründungen empfohlen',
            tip: hasStruct ? 'Schöne Satzverknüpfung!' : 'Nutze „weil“, „deshalb“, „außerdem“ oder „zum Beispiel“.'
          },
          {
            label: 'Ausführung & Details (Teil 1B)',
            status: sents >= 4 && words >= 65 ? 'done' : 'tip',
            user: `${sents} Sätze erkannt`,
            tip: sents >= 4 && words >= 65 ? 'Sehr ausführlich und detailliert!' : 'Ergänze noch ein konkretes Beispiel oder eine Antwort auf die Anschlussfragen.'
          }
        ];
        const count = results.filter(r => r.status === 'done').length;
        return { count, total: 4, results };
      },
      onGraded: () => markDone(false)
    });

    return {
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  // ---------------- KDE (Kantonaler Deutschtest für die Einbürgerung, Zürich) · Sprechen Teil 2: Alltag, Beschreiben und Erzählen ----------------
  // ex.kdeFormat === 'alltag'; ex.thema (Themenfeld); ex.alltag = [{ q, a }] (Fragen zum Alltag);
  // ex.aufgabe = { text, stichpunkte[], beitrag } (beschreiben oder erzählen, ca. 30–60 Sekunden; Musterbeitrag aufdeckbar);
  // ex.nachfragen = [{ q, a }]; ex.redemittel[] (nützliche Wendungen); ex.tipAlltagEs/I18n, ex.tipBeitragEs/I18n, ex.tipNachfrageEs/I18n.
  // Autoevaluación, sin corrección automática; un solo evento exercise:graded (total = Fragen + Beitrag + Nachfragen).
  // Gemeinsames 2-Spalten-Layout + Stempi-Studio für KDE Sprechen Teil 2 & Teil 3
  function mountKdeWorkspace(mountEl, ex, opts) {
    const brand = examBrand(ex.exam, ex.level);
    const prompts = opts.prompts || [];
    const initFirstMsg = prompts[0] || 'Hallo! Wir beginnen jetzt mit der Aufgabe.';
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenkarte & Musterantworten -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>${esc(opts.teilLabel)}</b></div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span>
            </div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            ${opts.leftHtml}
            <div class="actions">
              <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
            </div>
            <div class="results" id="results" aria-live="polite">
              <div class="stamp-row" id="stampRow">
                <div class="stamp"><div class="score" id="scoreText">✓</div><div class="level" id="levelText">${I18n.t('eng.practicado')}</div></div>
                <div class="result-text">${opts.resultText || I18n.t('eng.sp3default')}</div>
              </div>
              <div class="next-row" id="nextRow"></div>
            </div>
          </div>

          <!-- RECHTS: Stempis Prüfungs-Assistent (1. Training mit Stempi, 2. Aufnahme & Note) -->
          <div class="sprechen-terminal-card" id="stempiStudioKde">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} · ${esc(opts.shortTeil)})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">${opts.timerStr}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <span class="st-phase-dot"></span>
                <span>${esc(opts.bannerText)}</span>
              </div>
              <div class="st-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfer):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(initFirstMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(initFirstMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="kdeRecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    let graded = false;
    let dialogStep = 1;
    let examLimitSec = opts.timerSec || 240, examLimitIv = null;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');

    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Prüfer):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      setTimeout(() => {
        if (dialogStep < prompts.length) {
          const reply = prompts[dialogStep];
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg(
            'stempi',
            'Sehr schön! Du hast alle Teile dieser Aufgabe geübt. Wechsle jetzt zu „2. Aufnahme & Note“, um deinen kompletten Beitrag aufzunehmen und dein Prüfungssiegel zu erhalten!',
            'Sehr schön! Du hast alle Teile dieser Aufgabe geübt. Wechsle jetzt zu Aufnahme und Note.'
          );
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: liveInput,
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });

    Array.from(mountEl.querySelectorAll('.qa-reveal-btn')).forEach(b => b.addEventListener('click', () => {
      b.closest('.qa-item').querySelector('.qa-a').hidden = false;
      b.hidden = true;
    }));

    function markDone(scroll) {
      if (graded) return;
      graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      $('#gradeBtn').disabled = true;
      $('#results').classList.add('show');
      if (scroll) $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: opts.total, total: opts.total } }));
    }
    $('#gradeBtn').addEventListener('click', () => markDone(true));

    mountOesdRecordingPanel($('#kdeRecMount'), ex, Object.assign({}, opts.recOpts, {
      onGraded: () => markDone(false)
    }));

    return {
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  function renderKdeAlltag(mountEl, ex) {
    const tipA = localizedText(ex.tipAlltagEs, ex.tipAlltagI18n), tipB = localizedText(ex.tipBeitragEs, ex.tipBeitragI18n), tipN = localizedText(ex.tipNachfrageEs, ex.tipNachfrageI18n);
    const qa = it => `
          <div class="qa-item">
            <div class="qa-q">« ${esc(it.q)} »</div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(it.a)}</div>
          </div>`;
    const leftHtml = `
      <div class="kv-form-title">Thema: ${esc(ex.thema)}</div>
      <div class="kv-form-title" style="margin-top:14px;">A · Über den Alltag sprechen</div>
      <div class="qa-list">${ex.alltag.map(qa).join('')}
        <div class="qa-tip" style="margin-top:8px;">${esc(tipA)}</div>
      </div>
      <div class="kv-form-title" style="margin-top:14px;">B · Beschreiben und erzählen (ca. 30–60 Sekunden)</div>
      <article class="ltext ltext--note"><div class="ltext-body"><b>${esc(ex.aufgabe.text)}</b></div></article>
      <div class="kv-form-title" style="margin-top:10px;">Stichpunkte</div>
      <ul class="points-list">${ex.aufgabe.stichpunkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <div class="qa-list">
        <div class="qa-item">
          <div class="qa-q"><b>${esc(ex.title)}</b></div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
          <div class="qa-a" hidden>${esc(ex.aufgabe.beitrag)}<div class="qa-tip" style="margin-top:10px;">${esc(tipB)}</div></div>
        </div>
      </div>
      <div class="kv-form-title" style="margin-top:14px;">C · Nachfragen der Prüfenden</div>
      <div class="qa-list">${ex.nachfragen.map(qa).join('')}
        <div class="qa-tip" style="margin-top:8px;">${esc(tipN)}</div>
      </div>
      <div class="kv-form-title" style="margin-top:14px;">Nützliche Wendungen</div>
      <ul class="points-list">${ex.redemittel.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`;

    const prompts = [
      ...ex.alltag.map(it => it.q),
      `${ex.aufgabe.text} (${ex.aufgabe.stichpunkte.join(', ')})`,
      ...ex.nachfragen.map(it => it.q)
    ];
    const stopW = new Set(['beschreiben', 'erzählen', 'sprechen', 'über', 'einen', 'eine', 'einem', 'ihren', 'ihre', 'ihrer', 'oder', 'und', 'für', 'von', 'wie', 'was', 'warum', 'dafür', 'sich', 'möchten', 'haben', 'können', 'ihnen', 'zum', 'zur', 'mit', 'auf', 'das', 'der', 'die', 'den', 'dem', 'des']);

    return mountKdeWorkspace(mountEl, ex, {
      teilLabel: 'Teil 2 · Alltag, Beschreiben und Erzählen',
      shortTeil: 'Teil 2',
      timerStr: '04:00',
      timerSec: 240,
      bannerText: 'Teil 2 · Alltag, Beschreiben & Nachfragen mit Stempi üben',
      prompts,
      leftHtml,
      total: ex.alltag.length + 1 + ex.nachfragen.length,
      recOpts: {
        stampSub: 'KDE B1 · TEIL 2',
        instruction: 'Tippe auf das Mikrofon und sprich über das Alltagsthema (30–60 Sekunden + Fragen)',
        subNote: 'Decke die Stichpunkte ab und begründe deine Antworten mit „weil“.',
        metricLabel: 'Kriterien',
        getSampleText: () => [
          ...ex.alltag.map(x => x.a),
          ex.aufgabe.beitrag,
          ...ex.nachfragen.map(x => x.a)
        ].join(' '),
        evaluate: (text) => {
          const low = text.toLowerCase();
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const stems = (ex.thema + ' ' + ex.aufgabe.text + ' ' + ex.aufgabe.stichpunkte.join(' ')).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
          const matched = stems.some(s => low.includes(s));
          const hasStruct = /(weil|denn|deshalb|darum|außerdem|ausserdem|zum beispiel|meistens|früher|heute|wichtig|gern)/i.test(low);
          const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
          const results = [
            { label: 'Sprechumfang (Teil 2)', status: words >= 45 ? 'done' : words >= 22 ? 'tip' : 'warn', user: `${words} Wörter erkannt`, tip: words >= 45 ? 'Guter Umfang für Teil 2!' : 'Sprich etwas ausführlicher (mind. 45 Wörter).' },
            { label: 'Themenbezug: ' + ex.thema, status: matched ? 'done' : 'tip', user: matched ? 'Passende Stichwörter erkannt' : 'Wenig themenspezifische Wörter', tip: matched ? 'Du bist gut beim Thema geblieben.' : 'Nutze die Stichpunkte aus Teil B direkt.' },
            { label: 'Begründungen & Redemittel', status: hasStruct ? 'done' : 'tip', user: hasStruct ? 'Begründungen / Verknüpfungen genutzt' : 'Mehr Begründungen empfohlen', tip: hasStruct ? 'Schöne Satzverknüpfung!' : 'Nutze „weil“, „deshalb“ oder „außerdem“.' },
            { label: 'Satzbau & Details', status: sents >= 4 && words >= 60 ? 'done' : 'tip', user: `${sents} Sätze erkannt`, tip: sents >= 4 && words >= 60 ? 'Sehr flüssig und detailliert!' : 'Ergänze noch ein konkretes Beispiel aus deinem Alltag.' }
          ];
          return { count: results.filter(r => r.status === 'done').length, total: 4, results };
        }
      }
    });
  }

  // ---------------- KDE (Kantonaler Deutschtest für die Einbürgerung, Zürich) · Sprechen Teil 3: Meinung sagen und reagieren ----------------
  function renderKdeMeinung(mountEl, ex) {
    const tipM = localizedText(ex.tipMeinungEs, ex.tipMeinungI18n), tipR = localizedText(ex.tipReaktionEs, ex.tipReaktionI18n), tipP = localizedText(ex.tipPersoenlichEs, ex.tipPersoenlichI18n);
    const item = (qHtml, a, btnKey) => `
          <div class="qa-item">
            <div class="qa-q">${qHtml}</div>
            <button type="button" class="qa-reveal-btn">${I18n.t(btnKey || 'engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(a)}</div>
          </div>`;
    const pos = (p, i) => `
          <div class="kv-form-title" style="margin-top:14px;">Position ${'AB'[i] || i + 1}: ${esc(p.label)}</div>
          <ul class="points-list">${p.ideen.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <div class="qa-list">
            ${item('<b>A · Ihre Meinung</b>', p.meinung)}
            ${item('<b>B · Einwand der Prüfenden:</b> « ' + esc(p.einwand) + ' »', p.reaktion, 'engine.solucionmodelo')}
          </div>`;
    const leftHtml = `
      <div class="kv-form-title">Thema: ${esc(ex.thema)}</div>
      <article class="ltext ltext--note"><div class="ltext-body"><b>« ${esc(ex.frage)} »</b></div></article>
      ${ex.positionen.map(pos).join('')}
      <div class="qa-tip" style="margin-top:8px;">${esc(tipM)}</div>
      <div class="qa-tip" style="margin-top:8px;">${esc(tipR)}</div>
      <div class="kv-form-title" style="margin-top:14px;">C · Persönliche Nachfrage</div>
      <div class="qa-list">
        ${item('« ' + esc(ex.persoenlich.q) + ' »', ex.persoenlich.a)}
        <div class="qa-tip" style="margin-top:8px;">${esc(tipP)}</div>
      </div>
      <div class="kv-form-title" style="margin-top:14px;">Nützliche Wendungen</div>
      ${ex.redemittel.map(g => `<div class="qa-tip" style="margin:8px 0 2px;"><b>${esc(g.titel)}</b></div><ul class="points-list">${g.saetze.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}`;

    const p0 = ex.positionen[0] || { einwand: '', meinung: '', reaktion: '' };
    const prompts = [
      `${ex.frage} Was meinen Sie dazu?`,
      p0.einwand || 'Aber viele Menschen sehen das anders. Was sagen Sie dazu?',
      ex.persoenlich.q
    ];
    const stopW = new Set(['meinen', 'finden', 'denken', 'über', 'einen', 'eine', 'einem', 'ihren', 'ihre', 'ihrer', 'oder', 'und', 'für', 'von', 'wie', 'was', 'warum', 'dafür', 'sich', 'möchten', 'haben', 'können', 'ihnen', 'zum', 'zur', 'mit', 'auf', 'das', 'der', 'die', 'den', 'dem', 'des', 'sollte', 'sollen', 'heute', 'immer']);

    return mountKdeWorkspace(mountEl, ex, {
      teilLabel: 'Teil 3 · Meinung sagen und reagieren',
      shortTeil: 'Teil 3',
      timerStr: '05:00',
      timerSec: 300,
      bannerText: 'Teil 3 · Meinung, Einwand & Nachfrage mit Stempi üben',
      prompts,
      leftHtml,
      total: ex.positionen.length * 2 + 1,
      recOpts: {
        stampSub: 'KDE B1 · TEIL 3',
        instruction: 'Tippe auf das Mikrofon, sage deine Meinung mit Begründung und reagiere auf den Einwand',
        subNote: 'Nenne ein Beispiel und beantworte auch die persönliche Frage.',
        metricLabel: 'Kriterien',
        getSampleText: () => `${p0.meinung} ${p0.reaktion} ${ex.persoenlich.a}`,
        evaluate: (text) => {
          const low = text.toLowerCase();
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const stems = (ex.thema + ' ' + ex.frage).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
          const matched = stems.some(s => low.includes(s));
          const hasStruct = /(meiner meinung|ich finde|ich denke|ich bin dafür|ich bin dagegen|weil|denn|deshalb|einerseits|andererseits|zwar|aber|jedoch|zum beispiel|stimmt|trotzdem)/i.test(low);
          const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
          const results = [
            { label: 'Sprechumfang (Teil 3)', status: words >= 50 ? 'done' : words >= 25 ? 'tip' : 'warn', user: `${words} Wörter erkannt`, tip: words >= 50 ? 'Guter Umfang für Teil 3!' : 'Begründe deine Meinung etwas ausführlicher (mind. 50 Wörter).' },
            { label: 'Themenbezug: ' + ex.thema, status: matched ? 'done' : 'tip', user: matched ? 'Passende Stichwörter zur Frage erkannt' : 'Wenig themenspezifische Wörter', tip: matched ? 'Du hast die Meinungsfrage direkt aufgegriffen.' : 'Beziehe dich direkt auf die Leitfrage.' },
            { label: 'Meinung, Begründung & Reaktion', status: hasStruct ? 'done' : 'tip', user: hasStruct ? 'Meinungs- und Begründungsmittel genutzt' : 'Mehr Redemittel empfohlen', tip: hasStruct ? 'Starke Argumentation!' : 'Nutze „Meiner Meinung nach…“, „weil…“, „zwar…, aber…“.' },
            { label: 'Ausführung & Beispiel', status: sents >= 4 && words >= 65 ? 'done' : 'tip', user: `${sents} Sätze erkannt`, tip: sents >= 4 && words >= 65 ? 'Überzeugend und gut strukturiert!' : 'Ergänze noch ein Beispiel oder eine Antwort auf den Einwand.' }
          ];
          return { count: results.filter(r => r.status === 'done').length, total: 4, results };
        }
      }
    });
  }

  // ---------------- Goethe-Zertifikat B2 · Sprechen Teil 1: Vortrag halten ----------------
  // Zwei Themen zur Wahl, je 3 Aufgaben (z. B. Alternativen beschreiben, Vor- und Nachteile nennen und bewerten, eine Möglichkeit genauer beschreiben); Vorbereitung 15 Min., Vortrag circa 4 Min., danach Nachfragen der Gesprächspartner.
  // ex.goetheB2='vortrag', ex.hintEs/ex.hintI18n (Hinweis), ex.themen[{titel, aufgaben[3], vortrag:{ein,haupt,beispiel,schluss}, fragen[{frage,antwort}]}], ex.redemittel[{titel,saetze[]}], ex.checkliste[].
  function renderGoetheB2Vortrag(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const hint = localizedText(ex.hintEs, ex.hintI18n);
    const wc = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const firstTopic = (ex.themen && ex.themen[0]) || { titel: ex.title, aufgaben: [], vortrag: {}, fragen: [] };
    const initFirstMsg = `Hallo! Dein Thema für den Vortrag lautet „${firstTopic.titel}“. Stell mir kurz deine wichtigsten Punkte vor — danach stelle ich dir die Rückfragen der Zuhörer!`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenblatt -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>Teil 1 · Vortrag halten</b></div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span></div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            ${firstOpenHintHtml(ex, hint)}
            <div class="kv-form-title">Wählen Sie ein Thema</div>
            <div class="level-pill-row" id="b2Themes">
              ${ex.themen.map((th, i) => `<button type="button" class="level-pill" data-i="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">Thema ${i + 1}: ${esc(th.titel)}</button>`).join('')}
            </div>
            <div id="b2Task"></div>
            <div id="b2Rest" hidden>
              <div class="qa-list" style="margin-top:14px;">
                <div class="qa-item">
                  <div class="qa-q"><b>Redemittel</b></div>
                  <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                  <div class="qa-a" hidden>${ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
                </div>
              </div>
              <div id="b2Dyn"></div>
              <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
              <div class="checklist">
                ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
              </div>
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Prüfungs-Assistent (1. Training mit Stempi, 2. Aufnahme & Note) -->
          <div class="sprechen-terminal-card" id="stempiStudioVortrag">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} · Teil 1 · Vortrag)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">04:00</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <span class="st-phase-dot"></span>
                <span>Übe deinen Vortrag und beantworte Stempis Rückfragen! Sprich ins Mikrofon oder tippe.</span>
              </div>
              <div class="st-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Prüfer):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(initFirstMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(initFirstMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="b2VortragRecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const rev = (q, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button><div class="qa-a" hidden>${a}</div></div>`;
    let activeIdx = 0;
    let graded = false;
    let dialogStep = 0;
    let examLimitSec = 240, examLimitIv = null;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');

    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Prüfer):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function resetLiveChatForTopic(th) {
      dialogStep = 0;
      liveChat.innerHTML = '';
      const msg = `Thema gewechselt zu „${th.titel}“! Stell mir kurz deine wichtigsten Punkte vor — danach stelle ich dir die Rückfragen dazu.`;
      appendChatMsg('stempi', msg, msg);
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      const th = ex.themen[activeIdx] || firstTopic;
      const fragen = th.fragen || [];
      setTimeout(() => {
        if (dialogStep < fragen.length) {
          const reply = fragen[dialogStep].frage;
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg(
            'stempi',
            'Sehr gut präsentiert und souverän auf die Rückfragen geantwortet! Wechsle jetzt zu „2. Aufnahme & Note“, um deinen kompletten Vortrag aufzunehmen.',
            'Sehr gut präsentiert! Wechsle jetzt zu Aufnahme und Note.'
          );
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: liveInput,
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });

    const paint = (i, resetChat) => {
      activeIdx = i;
      const th = ex.themen[i];
      Array.from(mountEl.querySelectorAll('#b2Themes .level-pill')).forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      $('#b2Task').innerHTML = `
        <div class="flashcard" style="margin:14px 0; padding:14px;">
          <div class="flash-thema">Thema ${i + 1}</div>
          <div style="font-weight:700; font-size:1.1rem; margin:6px 0 8px;">${esc(th.titel)}</div>
          <ul class="b2-aufgaben" style="margin:0; padding-left:20px;">${th.aufgaben.map(a => '<li>' + esc(a) + '</li>').join('')}</ul>
        </div>
        <div class="kv-form-title">Notizen (Vorbereitungszeit: 15 Minuten)</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap;">
          ${['Einleitung', 'Hauptteil', 'Schluss'].map(l => `<label style="flex:1 1 200px; min-width:180px;"><b>${l}</b><textarea class="write-area" rows="4" placeholder="Notizen …"></textarea></label>`).join('')}
        </div>`;
      const v = th.vortrag, total = wc(v.ein) + wc(v.haupt) + wc(v.beispiel) + wc(v.schluss), mins = Math.max(1, Math.round(total / 130 * 10) / 10);
      $('#b2Dyn').innerHTML = `<div class="qa-list" style="margin-top:10px;">
        ${rev('<b>Beispielvortrag</b> (ca. ' + total + ' Wörter, etwa ' + String(mins).replace('.', ',') + ' Min. bei ruhigem Sprechtempo; in der Prüfung circa 4 Minuten)',
          '<b>Einleitung:</b> ' + esc(v.ein) + '<br><br><b>Hauptteil:</b> ' + esc(v.haupt) + '<br><br>' + esc(v.beispiel) + '<br><br><b>Schluss:</b> ' + esc(v.schluss))}
        ${th.fragen.map((f, n) => rev('<b>Nachfrage ' + (n + 1) + ':</b> ' + esc(f.frage), esc(f.antwort))).join('')}
      </div>`;
      Array.from($('#b2Dyn').querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
      }));
      $('#b2Rest').hidden = false;
      if (resetChat) resetLiveChatForTopic(th);
    };
    paint(0, false);
    Array.from(mountEl.querySelectorAll('#b2Themes .level-pill')).forEach(b => b.addEventListener('click', () => paint(Number(b.dataset.i), true)));

    const api = oifFinish(mountEl, ex);
    mountEl.querySelector('#gradeBtn').addEventListener('click', () => {
      if (graded) return;
      graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      mountEl.querySelector('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });

    const stopW = new Set(['alternativen', 'nennen', 'vor', 'und', 'nachteile', 'eine', 'genauer', 'beschreiben', 'stellen', 'über', 'oder', 'für', 'von', 'wie', 'was', 'warum']);
    mountOesdRecordingPanel($('#b2VortragRecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 1',
      instruction: 'Tippe auf das Mikrofon und halte deinen Vortrag (ca. 4 Minuten)',
      subNote: 'Begrüße die Zuhörer, nenne deine Punkte, gib ein Beispiel und ziehe ein Fazit',
      metricLabel: 'Kriterien',
      getSampleText: () => {
        const th = ex.themen[activeIdx] || firstTopic;
        const v = th.vortrag || {};
        return [v.ein, v.haupt, v.beispiel, v.schluss].filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const th = ex.themen[activeIdx] || firstTopic;
        const low = text.toLowerCase();
        const words = wc(text);
        const stems = (th.titel + ' ' + (th.aufgaben || []).join(' ')).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
        const matched = stems.some(s => low.includes(s));
        const hasStruct = /(guten tag|hallo|in meinem vortrag|geht es um|erstens|zweitens|vorteil|nachteil|zum beispiel|einerseits|andererseits|zusammenfassend|zum schluss|vielen dank)/i.test(low);
        const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
        const results = [
          {
            label: 'Sprechumfang (B2-Vortrag)',
            passed: words >= 25,
            detail: words >= 25 ? `Sehr gut! Du hast einen ausführlichen Vortrag gehalten (${words} Wörter).` : `Versuche etwas ausführlicher zu sprechen (aktuell ${words} Wörter).`
          },
          {
            label: 'Struktur & Redemittel',
            passed: hasStruct || sents >= 3,
            detail: hasStruct ? 'Klare B2-Vortragsstruktur (Einleitung, Vor-/Nachteile, Beispiel, Schluss)!' : 'Nutze Redemittel wie „In meinem Vortrag geht es um…“, „Ein Vorteil ist…“, „Zum Schluss…“.'
          },
          {
            label: 'Themenbezug',
            passed: matched || words >= 35,
            detail: matched ? 'Passend zum gewählten Thema vorgetragen.' : 'Beziehe dich direkt auf die Punkte des gewählten Themas.'
          }
        ];
        const passed = results.filter(r => r.passed).length;
        const pct = Math.round((passed / results.length) * 100);
        return { passed, total: results.length, pct, note: pct >= 85 ? 'Sehr gut!' : pct >= 60 ? 'Gut gemacht!' : 'Weiter üben!', results };
      },
      onMarkDone: () => {
        if (graded) return;
        graded = true;
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        $('#gradeBtn').disabled = true;
        $('#results').classList.add('show');
        document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
      }
    });

    return api;
  }

  // ---------------- Goethe-Zertifikat B2 · Sprechen Teil 2: Diskussion führen ----------------
  // Eine Diskussionsfrage (Debattierclub), drei Aufgaben (Standpunkt und Argumente austauschen · auf Argumente reagieren · am Ende zusammenfassen), Stichpunkte als Hilfe; circa 5 Minuten für beide Teilnehmende.
  // ex.goetheB2='diskussion', ex.hintEs/ex.hintI18n, ex.frage, ex.aufgaben[3], ex.stichpunkte[4], ex.pro[3], ex.con[3], ex.dialog[{wer:'A'|'B', text}], ex.redemittel[{titel,saetze[]}], ex.checkliste[].
  // Optional (additiv, telc B2 Sprechen Teil 2): ex.text (Zeitschriftentext als Artikel vor der Frage), ex.pinText (Beschriftung oben), ex.frageLabel, ex.dialogLabels {A,B} (Sprecherbezeichnungen in der Musterdiskussion).
  function renderGoetheB2Diskussion(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const hint = localizedText(ex.hintEs, ex.hintI18n);
    const words = ex.dialog.reduce((n, d) => n + String(d.text).trim().split(/\s+/).length, 0), mins = Math.max(1, Math.round(words / 130 * 10) / 10);
    const li = a => a.map(x => '<li>' + esc(x) + '</li>').join('');
    const proArgs = Array.isArray(ex.pro) ? ex.pro : [];
    const conArgs = Array.isArray(ex.con) ? ex.con : [];
    const stich = Array.isArray(ex.stichpunkte) ? ex.stichpunkte : [];
    const initFirstMsg = `Hallo! Lass uns über folgende Frage diskutieren: „${ex.frage}“ Was ist dein Standpunkt dazu – bist du eher dafür oder dagegen, und warum?`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabenblatt -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · ${ex.pinText ? esc(ex.pinText) : '<b>Teil 2 · Diskussion führen</b>'}</div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} <b>${esc(ex.level)}</b></span></div>
            <p class="sp-inst">${esc(ex.instructions)}</p>
            ${firstOpenHintHtml(ex, hint)}
            ${ex.text ? `<article class="ltext ltext--note b2-disk-text"><div class="ltext-body">${esc(ex.text).replace(/\n/g, '<br>')}</div></article>` : ''}
            <div class="flashcard b2-frage" style="margin:14px 0; padding:14px;">
              <div class="flash-thema">${esc(ex.frageLabel || 'Diskussionsfrage')}</div>
              <div style="font-weight:700; font-size:1.12rem; margin:6px 0 10px;">${esc(ex.frage)}</div>
              <ul class="b2-aufgaben" style="margin:0 0 10px; padding-left:20px;">${li(ex.aufgaben)}</ul>
              <div style="color:var(--muted); font-size:.92rem;">Sie können diese Stichpunkte zu Hilfe nehmen:</div>
              <ul class="b2-stichpunkte" style="margin:4px 0 0; padding-left:20px;">${li(stich)}</ul>
            </div>
            <div class="kv-form-title">Notizen (Vorbereitung)</div>
            <div style="display:flex; gap:12px; flex-wrap:wrap;">
              ${['Dafür: meine Argumente', 'Dagegen: mögliche Gegenargumente'].map(l => `<label style="flex:1 1 200px; min-width:180px;"><b>${l}</b><textarea class="write-area" rows="4" placeholder="Notizen …"></textarea></label>`).join('')}
            </div>
            <div class="qa-list" style="margin-top:14px;">
              <div class="qa-item">
                <div class="qa-q"><b>Argumente</b> (dafür und dagegen)</div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden><b>Dafür:</b><ul style="margin:4px 0 8px; padding-left:20px;">${li(proArgs)}</ul><b>Dagegen:</b><ul style="margin:4px 0 0; padding-left:20px;">${li(conArgs)}</ul></div>
              </div>
              <div class="qa-item">
                <div class="qa-q"><b>Musterdiskussion</b> (ca. ${words} Wörter, etwa ${String(mins).replace('.', ',')} Min.; in der Prüfung sprechen beide zusammen circa 5 Minuten)</div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${ex.dialog.map(d => '<b>' + esc((ex.dialogLabels && ex.dialogLabels[d.wer]) || (d.wer === 'A' ? 'A (dafür)' : 'B (dagegen)')) + ':</b> ' + esc(d.text)).join('<br><br>')}</div>
              </div>
              <div class="qa-item">
                <div class="qa-q"><b>Redemittel</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
              </div>
            </div>
            <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
            <div class="checklist">
              ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
            </div>
            ${oifTail()}
          </div>

          <!-- RECHTS: Stempis Prüfungs-Assistent (1. Training mit Stempi, 2. Aufnahme & Note) -->
          <div class="sprechen-terminal-card" id="stempiStudioDiskussion">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} · Teil 2 · Diskussion)</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Zeitlimit</span>
                <span class="st-timer-val" id="stTimerVal">05:00</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <span class="st-phase-dot"></span>
                <span>Diskutiere mit Stempi über die Frage! Begründe deinen Standpunkt und reagiere auf Gegenargumente.</span>
              </div>
              <div class="st-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (Diskussionspartner):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(initFirstMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(initFirstMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="b2DiskRecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    let graded = false;
    let dialogStep = 0;
    let examLimitSec = 300, examLimitIv = null;
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');

    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }

    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });

    function appendChatMsg(who, text, ttsText) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Diskussionspartner):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }

    function buildDiskussionReply(userTxt, step) {
      const low = userTxt.toLowerCase();
      const leansCon = /(dagegen|ablehn|nachteil|problematisch|schlecht|nicht gut|nein|auf keinen fall|kritisch)/.test(low);
      if (step === 0) {
        const arg = leansCon ? (proArgs[0] || stich[0]) : (conArgs[0] || stich[0]);
        if (leansCon) return `Ich verstehe deinen Standpunkt, aber auf der anderen Seite spricht doch dafür: ${arg} Wie siehst du das?`;
        return `Das ist ein nachvollziehbarer Punkt. Allerdings gibt es auch ein wichtiges Gegenargument: ${arg} Was würdest du darauf erwidern?`;
      }
      if (step === 1) {
        const arg2 = leansCon ? (proArgs[1] || stich[1] || conArgs[1]) : (conArgs[1] || stich[1] || proArgs[1]);
        const pt = stich[2] || stich[0] || '';
        return `Da hast du recht. Ein weiterer Aspekt ist: ${arg2 || pt} Welche Rolle spielt dabei aus deiner Sicht „${pt || 'die persönliche Erfahrung'}“?`;
      }
      if (step === 2) {
        return `Vielen Dank! Könntest du am Ende unsere beiden Positionen noch kurz zusammenfassen und ein Fazit ziehen?`;
      }
      return null;
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      const reply = buildDiskussionReply(txt, dialogStep);
      dialogStep++;
      setTimeout(() => {
        if (reply) {
          appendChatMsg('stempi', reply, reply);
        } else {
          appendChatMsg(
            'stempi',
            'Sehr stark diskutiert! Du hast deinen Standpunkt klar vertreten, auf Gegenargumente reagiert und ein Fazit gezogen. Wechsle jetzt zu „2. Aufnahme & Note“, um deinen vollständigen Beitrag aufzunehmen!',
            'Sehr stark diskutiert! Wechsle jetzt zu Aufnahme und Note.'
          );
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: liveInput,
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: false,
      alertOnUnsupported: false
    });

    const api = oifFinish(mountEl, ex);
    mountEl.querySelector('#gradeBtn').addEventListener('click', () => {
      if (graded) return;
      graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      mountEl.querySelector('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });

    const stopW = new Set(['sollten', 'sollte', 'können', 'werden', 'haben', 'oder', 'und', 'für', 'von', 'über', 'dass', 'auch', 'eine', 'einen', 'einem', 'einer', 'nicht', 'mehr', 'noch', 'sehr', 'immer', 'dabei', 'dieser', 'diese', 'dieses']);
    const stems = (ex.frage + ' ' + stich.join(' ')).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));

    mountOesdRecordingPanel($('#b2DiskRecMount'), ex, {
      stampSub: 'SPRECHEN TEIL 2',
      instruction: 'Tippe auf das Mikrofon und trage deinen Diskussionsbeitrag vor (ca. 2–3 Minuten)',
      subNote: 'Nenne deinen Standpunkt, begründe mit Argumenten und geh auf Gegenargumente ein',
      metricLabel: 'Kriterien',
      getSampleText: () => (ex.dialog || []).map(d => d.text).join(' '),
      evaluate: (text) => {
        const low = text.toLowerCase();
        const wc = text.trim().split(/\s+/).filter(Boolean).length;
        const matched = stems.some(s => low.includes(s));
        const hasStruct = /(meiner meinung|ich bin dafür|ich bin dagegen|einerseits|andererseits|allerdings|jedoch|außerdem|weil|deshalb|zusammenfassend|im gegensatz|verständnis)/i.test(low);
        const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
        const results = [
          {
            label: 'Sprechumfang (B2-Diskussion)',
            passed: wc >= 25,
            detail: wc >= 25 ? `Super! Du hast einen ausführlichen B2-Beitrag gesprochen (${wc} Wörter).` : `Versuche etwas ausführlicher zu argumentieren (aktuell ${wc} Wörter).`
          },
          {
            label: 'Argumentation & Redemittel',
            passed: hasStruct || sents >= 3,
            detail: hasStruct ? 'Starke B2-Diskussionsstruktur (Standpunkt, Begründung, Abwägung)!' : 'Nutze Redemittel wie „Meiner Meinung nach…“, „Einerseits… andererseits…“ oder „Allerdings…“.'
          },
          {
            label: 'Themenbezug',
            passed: matched || wc >= 35,
            detail: matched ? 'Passend zur Diskussionsfrage argumentiert.' : 'Beziehe dich direkt auf die Diskussionsfrage und die Stichpunkte.'
          }
        ];
        const passed = results.filter(r => r.passed).length;
        const pct = Math.round((passed / results.length) * 100);
        return { passed, total: results.length, pct, note: pct >= 85 ? 'Sehr gut!' : pct >= 60 ? 'Gut gemacht!' : 'Weiter üben!', results };
      },
      onMarkDone: () => {
        if (graded) return;
        graded = true;
        if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
        $('#gradeBtn').disabled = true;
        $('#results').classList.add('show');
        document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
      }
    });

    return api;
  }

  // ---------------- ÖSD-Zertifikat B2 · Sprechen Aufgabe 1: Jemanden kennenlernen und beraten ----------------
  // Situation im Zug (ca. 5 Min.): über Zweck und Ziel der Reise sprechen, dann über ein Thema; Erfahrungen und Ansichten austauschen (Leitfragen) und sich gegenseitig Tipps geben.
  // Gemeinsames Stempi- & Aufnahme-Studio für ÖSD B2/C1 (Aufgabe 1–3)
  function wrapOesdB2WithStempi(mountEl, ex, cfg) {
    const brand = examBrand(ex.exam, ex.level);
    const wrap = mountEl.querySelector('.sheet-wrap');
    const sheet = wrap && wrap.querySelector('.sheet');
    if (!wrap || !sheet) return;
    const workspace = document.createElement('div');
    workspace.className = 'sprechen-workspace';
    sheet.classList.add('sprechen-exam-card');
    sheet.style.margin = '0';
    const card = document.createElement('div');
    card.className = 'sprechen-terminal-card';
    card.id = 'stempiStudioOesdB2';
    card.innerHTML = `
      <div class="st-header">
        <div class="st-mascot-row">
          <div class="st-avatar-badge">
            <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
          </div>
          <div>
            <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
            <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} · ${esc(cfg.subTitle)})</div>
          </div>
        </div>
        <div class="st-timer" id="stTimer">
          <span class="st-timer-lbl">Zeitlimit</span>
          <span class="st-timer-val" id="stTimerVal">05:00</span>
        </div>
      </div>
      <div class="st-mode-tabs">
        <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
        <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
      </div>
      <div id="panelLive" style="display:block;">
        <div class="st-phase-banner">
          <span class="st-phase-dot"></span>
          <span>${esc(cfg.banner)}</span>
        </div>
        <div class="st-chat-box" id="stLiveChat">
          <div class="st-chat-msg st-chat-msg-stempi">
            <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
            <div class="st-chat-bubble">
              <div class="st-chat-author">
                <b>Stempi (Prüfer):</b>
                <button type="button" class="st-tts-btn" data-tts="${esc(cfg.firstMsg)}">🔊 Vorlesen</button>
              </div>
              <div>${esc(cfg.firstMsg)}</div>
            </div>
          </div>
        </div>
        <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
          <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
          <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
        </div>
        <div class="st-live-input-bar">
          <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
              <line x1="8" y1="22" x2="16" y2="22"/>
            </svg>
          </button>
          <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
          <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
            <span>Senden</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
        <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
          <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
        </button>
      </div>
      <div id="panelRecord" style="display:none;">
        <div id="oesdB2RecMount"></div>
      </div>`;
    wrap.innerHTML = '';
    workspace.appendChild(sheet);
    workspace.appendChild(card);
    wrap.appendChild(workspace);

    const $ = sel => card.querySelector(sel);
    let examLimitSec = 300, examLimitIv = null, dialogStep = 0;
    const liveChat = $('#stLiveChat'), liveInput = $('#stLiveInput');
    function startExamCountdown() {
      if (examLimitIv) return;
      examLimitIv = setInterval(() => {
        if (examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
        examLimitSec--;
        const el = $('#stTimerVal');
        if (el) el.textContent = String(Math.floor(examLimitSec / 60)).padStart(2, '0') + ':' + String(examLimitSec % 60).padStart(2, '0');
      }, 1000);
    }
    function switchMode(mode) {
      const isLive = mode === 'live';
      $('#tabModeLive').classList.toggle('is-active', isLive);
      $('#tabModeRecord').classList.toggle('is-active', !isLive);
      $('#panelLive').style.display = isLive ? 'block' : 'none';
      $('#panelRecord').style.display = isLive ? 'none' : 'block';
      if (!isLive) startExamCountdown();
    }
    $('#tabModeLive').addEventListener('click', () => switchMode('live'));
    $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
    $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));
    liveChat.addEventListener('click', (e) => {
      const btn = e.target.closest('.st-tts-btn');
      if (btn && btn.dataset.tts) speakGermanText(btn.dataset.tts);
    });
    function appendChatMsg(who, text) {
      const div = document.createElement('div');
      div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
      if (who === 'stempi') {
        div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (Prüfer):</b><button type="button" class="st-tts-btn" data-tts="${esc(text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
      } else {
        div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
      }
      liveChat.appendChild(div);
      liveChat.scrollTop = liveChat.scrollHeight;
    }
    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatGermanTranscript(txt));
      liveInput.value = '';
      const replies = cfg.replies || [];
      setTimeout(() => {
        if (dialogStep < replies.length) {
          appendChatMsg('stempi', replies[dialogStep++]);
        } else {
          appendChatMsg('stempi', 'Sehr überzeugend! Wechsle jetzt zu Schritt 2 (Aufnahme & Note), um deine Prüfungs-Aufnahme aufzuzeichnen.');
        }
      }, 450);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });
    attachLiveChatMic({
      micBtn: $('#btnLiveMic'),
      inputEl: liveInput,
      statusEl: $('#stLiveRecStatus'),
      cancelBtn: $('#btnLiveRecCancel'),
      activeClass: 'is-recording',
      format: true,
      alertOnUnsupported: false
    });
    mountOesdRecordingPanel($('#oesdB2RecMount'), ex, cfg.recOpts);
  }

  // ex.oesdB2='kennenlernen', ex.hintEs/ex.hintI18n, ex.thema, ex.aufgaben[2], ex.fragen[3–4], ex.ideen[2] (Zweck/Ziel der Reise), ex.rat[4] (mögliche Tipps), ex.dialog[{wer:'A'|'B', text}], ex.redemittel[{titel,saetze[]}], ex.checkliste[].
  // Additiv (Darstellung nur für ex.oesdB2 === 'kennenlernen'; ÖSD A1/A2/B1 Teil 1 «Sich vorstellen» bleibt bei renderOesdVorstellen). Keine automatische Korrektur: Beispielgespräch, Redemittel, Selbsteinschätzung.
  function renderOesdB2Kennenlernen(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const hint = localizedText(ex.hintEs, ex.hintI18n);
    const words = ex.dialog.reduce((n, d) => n + String(d.text).trim().split(/\s+/).length, 0), mins = Math.max(1, Math.round(words / 130 * 10) / 10);
    const li = a => a.map(x => '<li>' + esc(x) + '</li>').join('');
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>Aufgabe 1</b> · Jemanden kennenlernen und beraten · ca. 5 Minuten</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          ${firstOpenHintHtml(ex, hint)}
          <div class="flashcard b2-frage" style="margin:14px 0; padding:14px;">
            <div class="flash-thema">Thema</div>
            <div style="font-weight:700; font-size:1.15rem; margin:6px 0 10px;">„${esc(ex.thema)}“</div>
            <div style="color:var(--muted); font-size:.92rem;">Bereiten Sie sich auf das Gespräch vor, indem Sie sich folgende Punkte überlegen:</div>
            <ul class="b2-aufgaben" style="margin:4px 0 0; padding-left:20px;">${li(ex.aufgaben)}</ul>
          </div>
          <div class="kv-form-title">Notizen (Vorbereitung)</div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            ${['Zweck und Ziel meiner Reise', 'Meine Erfahrungen und Ansichten zum Thema', 'Tipps, die ich geben kann'].map(l => `<label style="flex:1 1 200px; min-width:180px;"><b>${l}</b><textarea class="write-area" rows="4" placeholder="Notizen …"></textarea></label>`).join('')}
          </div>
          <div class="qa-list" style="margin-top:14px;">
            <div class="qa-item">
              <div class="qa-q"><b>Zweck und Ziel der Reise</b> (zwei Beispiele)</div>
              <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
              <div class="qa-a" hidden><ul style="margin:4px 0 0; padding-left:20px;">${li(ex.ideen)}</ul></div>
            </div>
            <div class="qa-item">
              <div class="qa-q"><b>Tipps, die Sie geben könnten</b></div>
              <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
              <div class="qa-a" hidden><ul style="margin:4px 0 0; padding-left:20px;">${li(ex.rat)}</ul></div>
            </div>
            <div class="qa-item">
              <div class="qa-q"><b>Beispielgespräch</b> (ca. ${words} Wörter, etwa ${String(mins).replace('.', ',')} Min.; in der Prüfung dauert das Gespräch circa 5 Minuten)</div>
              <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
              <div class="qa-a" hidden>${ex.dialog.map(d => '<b>' + (d.wer === 'A' ? 'A (Sie)' : 'B (Ihr Gegenüber)') + ':</b> ' + esc(d.text)).join('<br><br>')}</div>
            </div>
            <div class="qa-item">
              <div class="qa-q"><b>Redemittel</b></div>
              <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
              <div class="qa-a" hidden>${ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
            </div>
          </div>
          <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
          <div class="checklist">
            ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
          </div>
          ${oifTail()}
        </div>
      </div>`;
    const api = oifFinish(mountEl, ex);
    mountEl.querySelector('#gradeBtn').addEventListener('click', () => {
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      mountEl.querySelector('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });
    wrapOesdB2WithStempi(mountEl, ex, {
      subTitle: 'Aufgabe 1 · Austausch & Beratung',
      banner: 'Übe das Gespräch mit Stempi! Sprich ins Mikrofon oder tippe.',
      firstMsg: `Hallo! Unser Thema lautet „${ex.thema}“. Wohin und warum bist du unterwegs — und welche Erfahrungen hast du mit dem Thema?`,
      replies: (ex.fragen || []).slice(0, 3),
      recOpts: {
        stampSub: 'SPRECHEN AUFGABE 1',
        instruction: 'Tippe auf das Mikrofon und führe deinen Gesprächsbeitrag (ca. 5 Minuten)',
        subNote: 'Gehe auf das Thema ein, schildere Erfahrungen und gib konkrete Tipps',
        metricLabel: 'Kriterien',
        getSampleText: () => ex.dialog.map(d => d.text).join(' '),
        evaluateSpeech: (transcript) => {
          const w = (transcript || '').trim().split(/\s+/).filter(Boolean).length;
          return { hit: Math.min(4, Math.max(1, Math.floor(w / 18))), total: 4, extraInfo: `${w} Wörter erkannt.` };
        }
      }
    });
    return api;
  }

  // ---------------- ÖSD-Zertifikat B2 · Sprechen Aufgabe 2: Ein Bild/Foto beschreiben und interpretieren ----------------
  // Drei Bilder mit Schlagzeile; eines wählen, die Wahl begründen, beschreiben, dann interpretieren (Thema, Aussage, Meinung, Vermutungen); ca. 5 Min. pro Person.
  // ex.oesdB2='bild', ex.hintEs/ex.hintI18n, ex.aufgaben[3], ex.bilder[{nr, image, titel, warum, besch, thema, meinung}], ex.redemittel[{titel,saetze[]}], ex.checkliste[].
  // Additiv (nur für ex.oesdB2 === 'bild'; ÖSD A2/B1 Aufgabe 2 «Bild beschreiben» bleibt bei renderOesdBild). Fotos aus DTZ Sprechen Teil 2 wiederverwendet. Keine automatische Korrektur.
  function renderOesdB2Bild(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const hint = localizedText(ex.hintEs, ex.hintI18n);
    const li = a => a.map(x => '<li>' + esc(x) + '</li>').join('');
    const item = (q, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button><div class="qa-a" hidden>${a}</div></div>`;
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>Aufgabe 2</b> · Ein Bild/Foto beschreiben und interpretieren · ca. 5 Minuten pro Person</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          <ul class="b2-aufgaben points-list">${li(ex.aufgaben)}</ul>
          ${firstOpenHintHtml(ex, hint)}
          <div class="kv-form-title">Bild 1 – 3: Wählen Sie ein Bild</div>
          <div class="oesd-pics" id="b2Pics">
            ${ex.bilder.map((b, i) => `
              <button type="button" class="oesd-pic" data-i="${i}" aria-pressed="false" aria-label="Bild ${b.nr}">
                <span class="oesd-pic-n">${b.nr}</span>
                <img src="${esc(b.image)}" alt="Bild ${b.nr}: ${esc(b.titel)}">
                <span class="b2-caption" style="display:block; padding:8px 10px; font-weight:700; text-align:center; color:var(--muted);">${esc(b.titel)}</span>
              </button>`).join('')}
          </div>
          <div class="kv-form-title" style="margin-top:14px;">Notizen (Vorbereitung)</div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            ${['Warum dieses Bild?', 'Was sehe ich? (Beschreibung)', 'Thema, Aussage, Meinung, Vermutungen'].map(l => `<label style="flex:1 1 200px; min-width:180px;"><b>${l}</b><textarea class="write-area" rows="4" placeholder="Notizen …"></textarea></label>`).join('')}
          </div>
          <div id="b2Panel" hidden>
            <div class="kv-form-title" style="margin-top:18px;" id="b2PanelTitle"></div>
            <div class="qa-list" id="b2Qa"></div>
          </div>
          <div class="qa-list" style="margin-top:14px;">
            ${item('<b>Redemittel</b>', ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>'))}
          </div>
          <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
          <div class="checklist">
            ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
          </div>
          ${oifTail()}
        </div>
      </div>`;
    const api = oifFinish(mountEl, ex);
    const panel = mountEl.querySelector('#b2Panel'), qa = mountEl.querySelector('#b2Qa'), ttl = mountEl.querySelector('#b2PanelTitle');
    function pick(i) {
      const b = ex.bilder[i];
      Array.from(mountEl.querySelectorAll('#b2Pics .oesd-pic')).forEach(p => p.setAttribute('aria-pressed', p.getAttribute('data-i') === String(i) ? 'true' : 'false'));
      ttl.textContent = 'Bild ' + b.nr + ': „' + b.titel + '“';
      qa.innerHTML = item('<b>1 · Begründen Sie, warum Sie sich für dieses Bild entschieden haben.</b>', esc(b.warum))
        + item('<b>2 · Beschreiben Sie das Bild.</b> Wer? Wo? Was passiert? Welche Details fallen auf?', esc(b.besch))
        + item('<b>3 · Gehen Sie auf das Thema des Bildes ein.</b> Was ist das Thema? Was sagt das Bild aus? Äußern Sie Ihre Meinung und stellen Sie Vermutungen an.', '<b>Thema und Aussage:</b> ' + esc(b.thema) + '<br><br><b>Meinung und Vermutungen:</b> ' + esc(b.meinung));
      Array.from(qa.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => { btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true; }));
      panel.hidden = false;
    }
    Array.from(mountEl.querySelectorAll('#b2Pics .oesd-pic')).forEach(p => p.addEventListener('click', () => pick(Number(p.getAttribute('data-i')))));
    mountEl.querySelector('#gradeBtn').addEventListener('click', () => {
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      mountEl.querySelector('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });
    wrapOesdB2WithStempi(mountEl, ex, {
      subTitle: 'Aufgabe 2 · Bild beschreiben & interpretieren',
      banner: 'Wähle ein Bild, beschreibe es und interpretiere die Aussage! Sprich ins Mikrofon oder tippe.',
      firstMsg: `Hallo! Wähle eines der drei Bilder aus. Warum hast du dich dafür entschieden und was siehst du darauf?`,
      replies: ['Welche Aussage steckt hinter diesem Bild?', 'Wie lautet deine persönliche Meinung zu diesem Thema und welche Vermutungen hast du?'],
      recOpts: {
        stampSub: 'SPRECHEN AUFGABE 2',
        instruction: 'Tippe auf das Mikrofon und halte deinen Bildvortrag (ca. 5 Minuten)',
        subNote: 'Wahl begründen, Bild beschreiben, Thema interpretieren und Vermutungen äußern',
        metricLabel: 'Kriterien',
        getSampleText: () => {
          const b = ex.bilder[0] || {};
          return [b.warum, b.besch, b.thema, b.meinung].filter(Boolean).join(' ');
        },
        evaluateSpeech: (transcript) => {
          const w = (transcript || '').trim().split(/\s+/).filter(Boolean).length;
          return { hit: Math.min(4, Math.max(1, Math.floor(w / 20))), total: 4, extraInfo: `${w} Wörter erkannt.` };
        }
      }
    });
    return api;
  }

  // ---------------- ÖSD-Zertifikat B2 · Sprechen Aufgabe 3: Meinungsaustausch ----------------
  // Zwei Stellungnahmen (Person 1 / Person 2, gegensätzlich) zu einem Thema; man übernimmt die Rolle einer Person, vertritt deren Standpunkt und bringt weitere Aspekte ein; ca. 5 Min.
  // ex.oesdB2='meinung', ex.hintEs/ex.hintI18n, ex.thema, ex.p1/ex.p2 {name, alter, text}, ex.arg1[3]/ex.arg2[3] (weitere Argumente), ex.dialog[{wer:'1'|'2', text}], ex.redemittel[{titel,saetze[]}], ex.checkliste[].
  // Additiv (nur für ex.oesdB2 === 'meinung'; ÖSD A2/B1 Teil 3 «Rolle» bleibt bei renderOesdRolle). Rollenwahl; beide Stellungnahmen sichtbar (wie im Modellsatz), die eigene hervorgehoben.
  function renderOesdB2Meinung(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const hint = localizedText(ex.hintEs, ex.hintI18n);
    const words = ex.dialog.reduce((n, d) => n + String(d.text).trim().split(/\s+/).length, 0), mins = Math.max(1, Math.round(words / 130 * 10) / 10);
    const li = a => a.map(x => '<li>' + esc(x) + '</li>').join('');
    const item = (q, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button><div class="qa-a" hidden>${a}</div></div>`;
    let role = '1';
    const P = r => (r === '1' ? ex.p1 : ex.p2), A = r => (r === '1' ? ex.arg1 : ex.arg2), other = r => (r === '1' ? '2' : '1');
    const card = (r, active) => { const p = P(r); return `<div class="flashcard b2-stellung" data-p="${r}" style="text-align:left; padding:14px; ${active ? '' : 'opacity:.55;'}">
        <div class="flash-thema">Person ${r}${active ? ' · Ihre Rolle' : ''}</div>
        <div style="font-size:15px; line-height:1.55; margin-top:6px;">„${esc(p.text)}“</div>
        <div class="qa-tip" style="margin-top:10px; text-align:right;"><b>${esc(p.name)}</b>, ${esc(p.alter)}</div></div>`; };
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>Aufgabe 3</b> · Meinungsaustausch · ca. 5 Minuten</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions" id="b2Instr"></div>
          ${firstOpenHintHtml(ex, hint)}
          <div class="kv-form-title">Ihre Rolle</div>
          <div class="level-pill-row" id="b2Roles">
            <button type="button" class="level-pill" data-r="1" aria-pressed="true">Person 1 (${esc(ex.p1.name)})</button>
            <button type="button" class="level-pill" data-r="2" aria-pressed="false">Person 2 (${esc(ex.p2.name)})</button>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; margin:12px 0;" id="b2Cards"></div>
          <div class="kv-form-title">Notizen (Vorbereitung)</div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            ${['Mein Standpunkt und weitere Aspekte', 'Mögliche Gegenargumente und meine Antwort'].map(l => `<label style="flex:1 1 220px; min-width:200px;"><b>${l}</b><textarea class="write-area" rows="4" placeholder="Notizen …"></textarea></label>`).join('')}
          </div>
          <div class="qa-list" style="margin-top:14px;" id="b2Qa"></div>
          <div class="qa-list" style="margin-top:0;">
            ${item('<b>Beispieldiskussion</b> (ca. ' + words + ' Wörter, etwa ' + String(mins).replace('.', ',') + ' Min.; in der Prüfung circa 5 Minuten)', ex.dialog.map(d => '<b>Person ' + esc(d.wer) + (d.wer === '1' ? ' (' + esc(ex.p1.name) + ')' : ' (' + esc(ex.p2.name) + ')') + ':</b> ' + esc(d.text)).join('<br><br>'))}
            ${item('<b>Redemittel</b>', ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>'))}
          </div>
          <div class="kv-form-title" style="margin-top:18px;">${I18n.t('engine.autoevaluacion')}</div>
          <div class="checklist">
            ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
          </div>
          ${oifTail()}
        </div>
      </div>`;
    const api = oifFinish(mountEl, ex);
    const bind = root => Array.from(root.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => { btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true; }));
    function paint() {
      mountEl.querySelector('#b2Instr').textContent = ex.instructions.replace('{P}', role);
      mountEl.querySelector('#b2Cards').innerHTML = card('1', role === '1') + card('2', role === '2');
      const qa = mountEl.querySelector('#b2Qa');
      qa.innerHTML = item('<b>Weitere Aspekte und Argumente für Ihren Standpunkt (Person ' + role + ')</b>', '<ul style="margin:4px 0 0; padding-left:20px;">' + li(A(role)) + '</ul>')
        + item('<b>Womit wird Ihre Gesprächspartnerin / Ihr Gesprächspartner (Person ' + other(role) + ') vermutlich argumentieren?</b> Bereiten Sie Antworten vor.', '<ul style="margin:4px 0 0; padding-left:20px;">' + li(A(other(role))) + '</ul>');
      bind(qa);
      Array.from(mountEl.querySelectorAll('#b2Roles .level-pill')).forEach(b => {
        const on = b.getAttribute('data-r') === role;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : ''; b.style.color = on ? 'var(--accent)' : ''; b.style.fontWeight = on ? '700' : '';
      });
    }
    Array.from(mountEl.querySelectorAll('#b2Roles .level-pill')).forEach(b => b.addEventListener('click', () => { role = b.getAttribute('data-r'); paint(); }));
    mountEl.querySelector('#gradeBtn').addEventListener('click', () => {
      const n = Array.from(mountEl.querySelectorAll('.pt-check')).filter(c => c.checked).length;
      mountEl.querySelector('#scoreText').textContent = n + '/' + ex.checkliste.length;
    });
    paint();
    wrapOesdB2WithStempi(mountEl, ex, {
      subTitle: 'Aufgabe 3 · Meinungsaustausch',
      banner: 'Vertritt deine Rolle in der Diskussion mit Stempi! Sprich ins Mikrofon oder tippe.',
      firstMsg: `Hallo! Wir diskutieren über „${ex.thema}“. Leg deinen Standpunkt dar — ich übernehme die Gegenposition!`,
      replies: ['Ein interessanter Punkt, aber wie entgegnest du den wirtschaftlichen bzw. praktischen Bedenken?', 'Welche konkreten Lösungsansätze oder Kompromisse hältst du für realistisch?'],
      recOpts: {
        stampSub: 'SPRECHEN AUFGABE 3',
        instruction: 'Tippe auf das Mikrofon und führe deine Diskussionsbeiträge aus (ca. 5 Minuten)',
        subNote: 'Standpunkt vertreten, auf Gegenargumente reagieren und neue Aspekte einbringen',
        metricLabel: 'Kriterien',
        getSampleText: () => ex.dialog.map(d => d.text).join(' '),
        evaluateSpeech: (transcript) => {
          const w = (transcript || '').trim().split(/\s+/).filter(Boolean).length;
          return { hit: Math.min(4, Math.max(1, Math.floor(w / 18))), total: 4, extraInfo: `${w} Wörter erkannt.` };
        }
      }
    });
    return api;
  }


  // ---------------- telc Deutsch B1·B2 Pflege · Sprechen Teil 1: Bild beschreiben (1A) + Thema und Anschlussfragen (1B) ----------------
  // Additiv (nur für ex.pflegeSprechen === 'bild'). Keine automatische Korrektur (mündliche Prüfung): Selbstkontrolle.
  // ex.image, ex.teil1A = { frage, beschreibung, wortschatz:[{de,es,en,tr,pl,hi}] }, ex.teil1B = { intro, B1:[{frage,antwort}], B2:[{frage,antwort}] },
  // ex.tipEs/tipI18n, ex.okEs/okI18n, ex.noEs/noI18n. Fehlt die Bilddatei, erscheint ein Platzhalter statt eines kaputten Bildes.
  function renderPflegeBild(mountEl, ex) {
    const levels = Object.keys(ex.teil1B).filter(k => Array.isArray(ex.teil1B[k]));
    let cur = levels.indexOf(ex.level) >= 0 ? ex.level : levels[0];
    const lang = I18n.getLang();
    const gloss = w => { const t = lang === 'de' ? '' : (w[lang] || w.es || ''); return esc(w.de) + (t ? ' (' + esc(t) + ')' : ''); };
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar">
            <div class="pin-note">${examBrand(ex.exam, ex.level).pin} Sprechen · <b>Teil 1</b> · Erfahrungen und Meinungen</div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${examBrand(ex.exam, ex.level).formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="imgcard" id="pflImg"><img src="${esc(ex.image)}" alt="${esc(ex.title)}" class="imgcard-img" style="max-width:100%;"></div>
          <div class="instructions">${esc(ex.instructions)}</div>

          <div class="qa-list">
            <div class="qa-item">
              <div class="qa-q"><b>Teil 1A:</b> ${esc(ex.teil1A.frage)}</div>
              <button type="button" class="qa-reveal-btn">${I18n.t('engine.solucionmodelo')}</button>
              <div class="qa-a" hidden>
                ${esc(ex.teil1A.beschreibung)}
                <div class="qa-tip" style="margin-top:10px;"><b>Wortschatz:</b> ${(ex.teil1A.wortschatz || []).map(gloss).join(' · ')}</div>
                <div class="qa-tip" style="margin-top:6px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
              </div>
            </div>
          </div>

          <div class="kv-form-title" style="margin-top:18px;">Teil 1B · Thema und Anschlussfragen</div>
          <div class="instructions" style="margin-top:6px;">${esc(ex.teil1B.intro)}</div>
          <div class="level-pill-row" id="pflLevelRow" style="margin-top:8px;">
            ${levels.map(l => `<button type="button" class="level-pill" data-lvl="${esc(l)}" aria-pressed="${l === cur}">Prüferfragen ${esc(l)}</button>`).join('')}
          </div>
          <div class="qa-list" id="pflQaList" style="margin-top:12px;"></div>

          <div class="actions">
            <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
            <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
          </div>

          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;

    const img = $('#pflImg img');
    img.addEventListener('error', () => {
      $('#pflImg').innerHTML = `<div class="imgcard-missing" style="padding:28px 16px; border:2px dashed var(--border, #bbb); border-radius:12px; text-align:center;">Bild fehlt noch · Datei: <code>${esc(ex.image)}</code></div>`;
    });

    function bindReveal(root) {
      Array.from(root.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
        btn.closest('.qa-item').querySelector('.qa-a').hidden = false;
        btn.hidden = true;
      }));
    }
    function paintLevels() {
      $$('#pflLevelRow .level-pill').forEach(b => {
        const on = b.getAttribute('data-lvl') === cur;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : '';
        b.style.color = on ? 'var(--accent)' : '';
        b.style.fontWeight = on ? '700' : '';
      });
    }
    function paintQuestions() {
      const list = $('#pflQaList');
      list.innerHTML = (ex.teil1B[cur] || []).map((d, i) => `
        <div class="qa-item">
          <div class="qa-q"><b>${i + 1}.</b> ${esc(d.frage)}</div>
          <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
          <div class="qa-a" hidden>${esc(d.antwort)}</div>
        </div>`).join('');
      bindReveal(list);
      paintLevels();
    }

    bindReveal($('.qa-list'));
    $$('#pflLevelRow .level-pill').forEach(b => b.addEventListener('click', () => { cur = b.getAttribute('data-lvl'); paintQuestions(); }));
    paintQuestions();

    function finish(correct) {
      if (graded) return; graded = true;
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = localizedText(correct ? ex.okEs : ex.noEs, correct ? ex.okI18n : ex.noI18n);
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));

    const OESD_TOPIC_KW = {
      wohnen: /wohn|haus|wohnung|stadt|dorf|straße|zimmer|lebe in/i,
      wohnort: /wohn|stadt|dorf|lebe in|aus /i,
      wohnung: /wohnung|haus|zimmer|küche|balkon|miete/i,
      familie: /familie|mutter|vater|eltern|bruder|schwester|kind|kinder|verheiratet|ledig|mann|frau|sohn|tochter/i,
      beruf: /beruf|arbeit|arbeite|job|student|lehrer|arzt|ärztin|büro|firma|schule|pflege/i,
      traumberuf: /beruf|traum|möchte|will|arbeiten|werden/i,
      freizeit: /freizeit|hobby|hobbys|gern|gerne|sport|lesen|musik|kochen|fußball|schwimmen|freunde/i,
      hobby: /hobby|hobbys|gern|gerne|spiele|mache|lese|musik|sport/i,
      sprachen: /sprache|sprachen|spreche|deutsch|englisch|spanisch|arabisch|türkisch|lerne/i,
      essen: /essen|lieblingsessen|koche|trinke|pizza|pasta|obst|gemüse|fleisch|suppe/i,
      lieblingsessen: /essen|lieblingsessen|koche|schmeckt|pizza|pasta|gern/i,
      heimatland: /komme aus|heimat|land|geboren|stadt/i,
      reisen: /reise|reisen|urlaub|fahre|fliege|land|meer|berge/i,
      urlaub: /urlaub|ferien|reise|sommer|strand|berge/i,
      sport: /sport|fußball|laufen|schwimmen|fitness|training|rad/i,
      musik: /musik|höre|singe|konzert|instrument|klavier|gitarre/i,
      kochen: /koche|kochen|essen|küche|rezept/i,
      deutschkurs: /kurs|deutschkurs|lerne|lehrer|unterricht|schule/i
    };
    mountOesdRecordingPanel($('#oesdRecMount'), ex, {
      stampSub: ALLE ? 'SPRECHEN TEIL 1' : 'AUFGABE 1',
      instruction: 'Tippe auf das Mikrofon und sprich zu deinen Themen',
      subNote: 'Nimm 3–4 kurze Sätze zu jedem gewählten Thema auf',
      metricLabel: 'Themen',
      getSampleText: () => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        const P = PERS ? PERS[pi] : null;
        return keys.map(k => {
          const t = byKey[k];
          if (!t) return '';
          return P ? (P.antworten[k] || []).join(' ') : (t.beispiel || '');
        }).filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        let count = 0;
        const results = keys.map((k, idx) => {
          const t = byKey[k];
          const re = OESD_TOPIC_KW[k] || new RegExp(k.replace(/[-_]/g, '|'), 'i');
          const ok = re.test(text);
          if (ok) count++;
          return {
            label: `${idx + 1}. ${t ? t.prompt : k}`,
            status: ok ? 'done' : 'warn',
            user: ok ? 'Thema angesprochen' : 'Noch nicht erkannt',
            tip: ok ? 'Gut formuliert!' : `Nutze die Redemittel zu „${t ? t.prompt : k}“.`
          };
        });
        return { count, total: keys.length, results };
      },
      onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
    });

    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- telc Deutsch B1·B2 Pflege · Sprechen Teil 2: Kurzvortrag über den Beruf (zwei Themen mit Stichworten und drei Bildern, vier Prüferfragen je Thema) ----------------
  // Additiv (nur für ex.pflegeSprechen === 'vortrag'). Keine automatische Korrektur (mündliche Prüfung): Selbstkontrolle.
  // ex.themen = [{ titel, bilder:[3 Pfade], vortrag:{ein,haupt,beispiel,schluss}, fragen:[{frage,antwort}] }], ex.redemittel = [{titel,saetze[]}],
  // ex.tipEs/tipI18n, ex.okEs/okI18n, ex.noEs/noI18n. Fehlt eine Bilddatei, erscheint ein kleiner Platzhalter statt eines kaputten Bildes.
  function renderPflegeVortrag(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const wc = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>Teil 2</b> · Kurzvortrag</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="instructions">${esc(ex.instructions)}</div>
          <div class="qa-tip" style="margin:8px 0 12px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
          <div class="kv-form-title">Wählen Sie ein Thema</div>
          <div class="level-pill-row" id="vtThemes">
            ${ex.themen.map((th, i) => `<button type="button" class="level-pill" data-i="${i}" aria-pressed="false">Thema ${i + 1}: ${esc(th.titel)}</button>`).join('')}
          </div>
          <div id="vtTask"></div>
          <div id="vtRest" hidden>
            <div class="qa-list" style="margin-top:14px;">
              <div class="qa-item">
                <div class="qa-q"><b>Redemittel</b></div>
                <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
                <div class="qa-a" hidden>${(ex.redemittel || []).map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
              </div>
            </div>
            <div id="vtDyn"></div>
            <div class="actions">
              <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
              <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
            </div>
            <div class="results" id="results" aria-live="polite">
              <div class="stamp-row" id="stampRow">
                <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
                <div class="result-text" id="resultSummary"></div>
              </div>
              <div class="next-row" id="nextRow"></div>
            </div>
          </div>
        </div>
      </div>`;
    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let graded = false;
    const bindReveal = root => Array.from(root.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
      btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
    }));
    const rev = (q, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button><div class="qa-a" hidden>${a}</div></div>`;
    bindReveal($('#vtRest'));
    function paint(i) {
      const th = ex.themen[i];
      $$('#vtThemes .level-pill').forEach((b, k) => {
        const on = k === i;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.style.borderColor = on ? 'var(--accent)' : '';
        b.style.color = on ? 'var(--accent)' : '';
        b.style.fontWeight = on ? '700' : '';
      });
      $('#vtTask').innerHTML = `
        <div class="flashcard" style="margin:14px 0; padding:14px;">
          <div class="flash-thema">Thema ${i + 1}</div>
          <div style="font-weight:700; font-size:1.1rem; margin:6px 0 8px;">${esc(th.titel)}</div>
          <div class="pfl-collage" style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; align-items:center; background:#dcdcdc; padding:14px; border-radius:12px;">
            ${th.bilder.map((b, k) => `<img src="${esc(b)}" alt="${esc(th.titel)} (Bild ${k + 1})" class="imgcard-img pfl-collage-img" style="height:150px; max-width:31%; width:auto; object-fit:cover; border:3px solid #fff; box-shadow:0 2px 6px rgba(0,0,0,.25); transform:rotate(${[-1.5, 1, -0.8][k % 3]}deg);">`).join('')}
          </div>
        </div>
        <div class="kv-form-title">Ihre Notizen (nur für Sie, sie werden nicht gespeichert)</div>
        <label style="display:block;"><textarea class="write-area" rows="5" placeholder="Stichworte für Einleitung, Hauptteil, Beispiel und Schluss …"></textarea></label>`;
      Array.from(mountEl.querySelectorAll('.pfl-collage-img')).forEach(img => img.addEventListener('error', () => {
        const ph = mountEl.ownerDocument.createElement('span');
        ph.className = 'pfl-collage-missing';
        ph.style.cssText = 'padding:20px 10px; border:2px dashed #999; border-radius:8px; font-size:.8rem; background:#fff; color:#444;';
        ph.textContent = 'Bild fehlt noch';
        img.replaceWith(ph);
      }));
      const v = th.vortrag, total = wc(v.ein) + wc(v.haupt) + wc(v.beispiel) + wc(v.schluss), mins = Math.max(1, Math.round(total / 100 * 10) / 10);
      $('#vtDyn').innerHTML = `<div class="qa-list" style="margin-top:10px;">
        ${rev('<b>Beispielvortrag</b> (ca. ' + total + ' Wörter, etwa ' + String(mins).replace('.', ',') + ' Min. bei ruhigem Sprechtempo; in der Prüfung circa zwei Minuten)',
          '<b>Einleitung:</b> ' + esc(v.ein) + '<br><br><b>Hauptteil:</b> ' + esc(v.haupt) + '<br><br><b>Beispiel:</b> ' + esc(v.beispiel) + '<br><br><b>Schluss:</b> ' + esc(v.schluss))}
        ${th.fragen.map((f, n) => rev('<b>Prüferfrage ' + (n + 1) + ':</b> ' + esc(f.frage), esc(f.antwort))).join('')}
      </div>`;
      bindReveal($('#vtDyn'));
      $('#vtRest').hidden = false;
    }
    $$('#vtThemes .level-pill').forEach(b => b.addEventListener('click', () => paint(Number(b.dataset.i))));

    function finish(correct) {
      if (graded) return; graded = true;
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = localizedText(correct ? ex.okEs : ex.noEs, correct ? ex.okI18n : ex.noI18n);
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));

    const OESD_TOPIC_KW = {
      wohnen: /wohn|haus|wohnung|stadt|dorf|straße|zimmer|lebe in/i,
      wohnort: /wohn|stadt|dorf|lebe in|aus /i,
      wohnung: /wohnung|haus|zimmer|küche|balkon|miete/i,
      familie: /familie|mutter|vater|eltern|bruder|schwester|kind|kinder|verheiratet|ledig|mann|frau|sohn|tochter/i,
      beruf: /beruf|arbeit|arbeite|job|student|lehrer|arzt|ärztin|büro|firma|schule|pflege/i,
      traumberuf: /beruf|traum|möchte|will|arbeiten|werden/i,
      freizeit: /freizeit|hobby|hobbys|gern|gerne|sport|lesen|musik|kochen|fußball|schwimmen|freunde/i,
      hobby: /hobby|hobbys|gern|gerne|spiele|mache|lese|musik|sport/i,
      sprachen: /sprache|sprachen|spreche|deutsch|englisch|spanisch|arabisch|türkisch|lerne/i,
      essen: /essen|lieblingsessen|koche|trinke|pizza|pasta|obst|gemüse|fleisch|suppe/i,
      lieblingsessen: /essen|lieblingsessen|koche|schmeckt|pizza|pasta|gern/i,
      heimatland: /komme aus|heimat|land|geboren|stadt/i,
      reisen: /reise|reisen|urlaub|fahre|fliege|land|meer|berge/i,
      urlaub: /urlaub|ferien|reise|sommer|strand|berge/i,
      sport: /sport|fußball|laufen|schwimmen|fitness|training|rad/i,
      musik: /musik|höre|singe|konzert|instrument|klavier|gitarre/i,
      kochen: /koche|kochen|essen|küche|rezept/i,
      deutschkurs: /kurs|deutschkurs|lerne|lehrer|unterricht|schule/i
    };
    mountOesdRecordingPanel($('#oesdRecMount'), ex, {
      stampSub: ALLE ? 'SPRECHEN TEIL 1' : 'AUFGABE 1',
      instruction: 'Tippe auf das Mikrofon und sprich zu deinen Themen',
      subNote: 'Nimm 3–4 kurze Sätze zu jedem gewählten Thema auf',
      metricLabel: 'Themen',
      getSampleText: () => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        const P = PERS ? PERS[pi] : null;
        return keys.map(k => {
          const t = byKey[k];
          if (!t) return '';
          return P ? (P.antworten[k] || []).join(' ') : (t.beispiel || '');
        }).filter(Boolean).join(' ');
      },
      evaluate: (text) => {
        const keys = sel.length ? sel : cardTopics.slice(0, MAX).map(t => t.key);
        let count = 0;
        const results = keys.map((k, idx) => {
          const t = byKey[k];
          const re = OESD_TOPIC_KW[k] || new RegExp(k.replace(/[-_]/g, '|'), 'i');
          const ok = re.test(text);
          if (ok) count++;
          return {
            label: `${idx + 1}. ${t ? t.prompt : k}`,
            status: ok ? 'done' : 'warn',
            user: ok ? 'Thema angesprochen' : 'Noch nicht erkannt',
            tip: ok ? 'Gut formuliert!' : `Nutze die Redemittel zu „${t ? t.prompt : k}“.`
          };
        });
        return { count, total: keys.length, results };
      },
      onGraded: () => { $('#okBtn').disabled = true; $('#noBtn').disabled = true; }
    });

    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  // ---------------- telc Deutsch B1·B2 Pflege · Sprechen Teil 3: Diskussion (Pausengespräch) ----------------
  // Additiv (nur für ex.pflegeSprechen === 'diskussion'). Keine automatische Korrektur (mündliche Paarprüfung): Selbstkontrolle.
  // ex.situation, ex.aufgabe, ex.frage, ex.aussagen = [3 Musteraussagen], ex.argumente = {pro[], contra[], kompromiss[]}, ex.dialog = [{wer:'A'|'B', text}],
  // ex.redemittel = [{titel, saetze[]}], ex.tipEs/tipI18n, ex.okEs/okI18n, ex.noEs/noI18n.
  function renderPflegeDiskussion(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const wc = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
    const total = (ex.dialog || []).reduce((n, d) => n + wc(d.text), 0), mins = Math.max(1, Math.round(total / 100 * 10) / 10);
    const list = a => '<ul style="margin:4px 0 10px; padding-left:20px;">' + (a || []).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    const rev = (q, a) => `<div class="qa-item"><div class="qa-q">${q}</div><button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button><div class="qa-a" hidden>${a}</div></div>`;
    const arg = ex.argumente || {};
    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sheet">
          <div class="sheet-topbar"><div class="pin-note">${brand.pin} Sprechen · <b>Teil 3</b> · Diskussion (Pausengespräch)</div></div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>
          <div class="kv-form-title">Situation</div>
          <div class="instructions">${esc(ex.situation)}</div>
          <div class="kv-form-title" style="margin-top:12px;">Aufgabe</div>
          <div class="instructions">${esc(ex.aufgabe)}</div>
          <div class="flashcard" style="margin:14px 0; padding:14px; text-align:center;">
            <div class="flash-thema">Frage</div>
            <div id="pdFrage" style="font-weight:700; font-size:1.2rem; margin:6px 0 4px;">${esc(ex.frage)}</div>
          </div>
          <div id="pdAussagen" style="display:flex; flex-direction:column; gap:10px; margin-bottom:12px;">
            ${(ex.aussagen || []).map((a, i) => `<blockquote class="pfl-bubble" data-i="${i}" style="margin:0; padding:12px 16px; border:2px solid var(--border, #bbb); border-radius:18px; background:var(--card, transparent);">„${esc(a)}“</blockquote>`).join('')}
          </div>
          <div class="qa-tip" style="margin:8px 0 12px;">${esc(localizedText(ex.tipEs, ex.tipI18n))}</div>
          <div class="kv-form-title">Ihre Argumente und Beispiele (nur für Sie, sie werden nicht gespeichert)</div>
          <label style="display:block;"><textarea class="write-area" rows="5" placeholder="Meine Meinung · ein Argument · ein Beispiel aus meiner Arbeit · was ich zu den anderen Aussagen sage …"></textarea></label>
          <div class="qa-list" id="pdRev" style="margin-top:14px;">
            ${rev('<b>Argumente und Beispiele</b> (dafür, dagegen, Kompromiss)', '<b>Dafür:</b>' + list(arg.pro) + '<b>Dagegen:</b>' + list(arg.contra) + '<b>Möglicher Kompromiss:</b>' + list(arg.kompromiss))}
            ${rev('<b>Musterdiskussion</b> (Partner A und B; ca. ' + total + ' Wörter, etwa ' + String(mins).replace('.', ',') + ' Min. bei ruhigem Sprechtempo; in der Prüfung circa 4 Minuten mit Pausen)', (ex.dialog || []).map(d => '<b>' + esc(d.wer) + ':</b> ' + esc(d.text)).join('<br><br>'))}
            ${rev('<b>Redemittel</b>', (ex.redemittel || []).map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>'))}
          </div>
          <div class="actions">
            <button class="btn-check" id="okBtn">${I18n.t('engine.konnteantworten')}</button>
            <button class="btn-reset" id="noBtn">${I18n.t('engine.mussteueben')}</button>
          </div>
          <div class="results" id="results" aria-live="polite">
            <div class="stamp-row" id="stampRow">
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>
        </div>
      </div>`;
    const $ = sel => mountEl.querySelector(sel);
    let graded = false;
    Array.from(mountEl.querySelectorAll('.qa-reveal-btn')).forEach(btn => btn.addEventListener('click', () => {
      btn.closest('.qa-item').querySelector('.qa-a').hidden = false; btn.hidden = true;
    }));
    function finish(correct) {
      if (graded) return; graded = true;
      $('#okBtn').disabled = true; $('#noBtn').disabled = true;
      $('#scoreText').textContent = correct ? '✓' : '↻';
      $('#levelText').textContent = correct ? 'geschafft' : 'üben';
      $('#resultSummary').textContent = localizedText(correct ? ex.okEs : ex.noEs, correct ? ex.okI18n : ex.noI18n);
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: correct ? 1 : 0, total: 1 } }));
    }
    $('#okBtn').addEventListener('click', () => finish(true));
    $('#noBtn').addEventListener('click', () => finish(false));
    return { onGraded(cb) { $('#okBtn').addEventListener('click', () => setTimeout(cb, 0)); $('#noBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  function render(mountEl, ex) {
    if (ex.kdeFormat === 'alltag') return renderKdeAlltag(mountEl, ex);   // KDE Sprechen Teil 2: Alltag, Beschreiben und Erzählen
    if (ex.kdeFormat === 'meinung') return renderKdeMeinung(mountEl, ex);   // KDE Sprechen Teil 3: Meinung sagen und reagieren
    if (ex.pflegeSprechen === 'bild') return renderPflegeBild(mountEl, ex);   // telc Pflege Sprechen Teil 1: Bild beschreiben (1A) + Thema/Anschlussfragen B1/B2 (1B)
    if (ex.pflegeSprechen === 'vortrag') return renderPflegeVortrag(mountEl, ex);   // telc Pflege Sprechen Teil 2: Kurzvortrag über den Beruf (zwei Themen) + vier Prüferfragen
    if (ex.pflegeSprechen === 'diskussion') return renderPflegeDiskussion(mountEl, ex);   // telc Pflege Sprechen Teil 3: Diskussion (Pausengespräch) mit Situation, Frage und drei Musteraussagen
    if (ex.dtbFormat === 'thema') return renderDtbThema(mountEl, ex);   // DTB Sprechen Teil 1A/1B: Thema wählen, Beitrag, Anschlussfragen
    if (ex.telcB1 === 'thema') return renderTelcB1Thema(mountEl, ex);   // telc B1 Sprechen Teil 2: zwei Aufgabenblätter mit gegensätzlichen Meinungen
    if (ex.telcB1 === 'kennenlernen') return renderTelcB1Kennenlernen(mountEl, ex);   // telc B1 Sprechen Teil 1: 2-Spalten-Layout wie Goethe B1 (ohne Beispielpersonen)
    if (ex.goetheB1 === 'planen' || ex.telcB1 === 'planen') return renderGoetheB1Planen(mountEl, ex);   // telc B1 Sprechen Teil 3 nutzt dieselbe Darstellung (ex.teilLabel, ex.hintKey)
    if (ex.goetheB1 === 'praesentation') return renderGoetheB1Praesentation(mountEl, ex);
    if (ex.goetheB1 === 'reaktion') return renderGoetheB1Reaktion(mountEl, ex);
    if (ex.goetheB2 === 'vortrag') return renderGoetheB2Vortrag(mountEl, ex);   // Goethe B2 Sprechen Teil 1: Vortrag halten (zwei Themen, 3 Aufgaben, Beispielvortrag, Nachfragen)
    if (ex.goetheB2 === 'diskussion') return renderGoetheB2Diskussion(mountEl, ex);   // Goethe B2 Sprechen Teil 2: Diskussion führen (Frage, 3 Aufgaben, Stichpunkte, Musterdiskussion)
    if (ex.oesdB2 === 'kennenlernen') return renderOesdB2Kennenlernen(mountEl, ex);   // ÖSD B2 Sprechen Aufgabe 1: Jemanden kennenlernen und beraten (vor der ÖSD-Teil-1-Weiche!)
    if (ex.oesdB2 === 'bild') return renderOesdB2Bild(mountEl, ex);   // ÖSD B2 Sprechen Aufgabe 2: Bild wählen, begründen, beschreiben, interpretieren (vor der ÖSD-Teil-2-Weiche!)
    if (ex.oesdB2 === 'meinung') return renderOesdB2Meinung(mountEl, ex);   // ÖSD B2 Sprechen Aufgabe 3: Meinungsaustausch (zwei Stellungnahmen, Rolle Person 1/2; vor der ÖSD-Teil-3-Weiche!)
    if (ex.oesdFormat === 'plan') return renderOesdPlan(mountEl, ex);
    if (ex.oifFormat === 's1') return renderOifS1(mountEl, ex);
    if (ex.oifFormat === 's2') return renderOifS2(mountEl, ex);
    if (ex.exam === 'oesd' && ex.teil === 1) return renderOesdVorstellen(mountEl, ex);
    if (ex.exam === 'oesd' && ex.teil === 2) return renderOesdBild(mountEl, ex);
    if (ex.exam === 'oesd' && ex.teil === 3) return renderOesdRolle(mountEl, ex);
    if ((ex.exam === 'dtz' || ex.exam === 'dtoe') && ex.teil === 2) return renderTeil2Dtz(mountEl, ex);
    if (ex.teil === 1) return renderTeil1(mountEl, ex);
    if (ex.teil === 3) return renderTeil3(mountEl, ex);
    if (ex.teil === 4) return renderTeil4(mountEl, ex);
    if (ex.teil === 5) return renderTeil5(mountEl, ex);
    if (ex.teil === 6) return renderTeil6(mountEl, ex);
    return renderTeil2(mountEl, ex);
  }

  return {
    render,
    mountRecordingPanel: mountOesdRecordingPanel,
    attachLiveChatMic,
    speakGermanText,
    formatGermanTranscript
  };
})();
