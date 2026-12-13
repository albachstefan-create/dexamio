// =====================================================================
// fide-sprechen-b1-engine.js — Motor para fide B1 (Thema wählen + 4 Fragen)
// Layout de 2 columnas estilo Goethe/DTB B1: izquierda tareas/preguntas,
// derecha Stempi Studio (1. Training mit Stempi, 2. Aufnahme & Note).
// =====================================================================
window.FideSprechenB1Engine = (function () {
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function tipText(q) {
    const lang = I18n.getLang();
    return lang === 'es' ? q.tipEs : ((q.tipI18n && q.tipI18n[lang]) || q.tipEs);
  }

  function topicQuestionsHtml(topic) {
    return `
      <div class="fide-prompt-list" id="topicQuestions" style="margin-top:14px;">
        ${topic.questions.map((q, i) => `
          <div class="fide-prompt" data-i="${i}">
            <div class="fide-prompt-examiner"><b>${esc(q.kind)}</b>« ${esc(q.examiner)} »</div>
            <button type="button" class="qa-reveal-btn">${I18n.t('engine.antwortzeigen')}</button>
            <div class="qa-a" hidden>${esc(q.model)}<div class="qa-tip">${esc(tipText(q))}</div></div>
          </div>`).join('')}
      </div>`;
  }

  function render(mountEl, ex) {
    const brand = examBrand(ex.exam, ex.level);
    const topics = ex.topics || [];
    let activeIdx = 0;
    let graded = false;
    const firstTopic = topics[0] || { name: '', questions: [] };
    const firstQ = (firstTopic.questions && firstTopic.questions[0]) ? firstTopic.questions[0].examiner : 'Erzählen Sie bitte etwas zu diesem Thema.';
    const initFirstMsg = `Hallo! Wir beginnen mit „${firstTopic.name}“. ${firstQ}`;

    mountEl.innerHTML = `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <!-- LINKS: Aufgabe, Themenwahl & Fragen -->
          <div class="sprechen-exam-card">
            <div class="sp-pin-badge"><span>${brand.pin} Sprechen</span> · <b>${esc(ex.group || 'B1 · Thema wählen & diskutieren')}</b></div>
            <h1 class="sp-title">${esc(ex.title)}</h1>
            <div class="meta" style="margin-bottom:14px;">
              <span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span>
              <span>${I18n.t('hub.nivel')} <b>${esc(ex.level || 'B1')}</b></span>
            </div>

            <div class="aufgabe-label">${I18n.t('fide.b1.title')}</div>
            <div class="aufgabe-sub">${I18n.t('fide.b1.sub')}</div>
            <div class="fide-prompt"><div class="fide-prompt-examiner">« ${esc(ex.intro)} »</div></div>

            <div style="display:flex; gap:10px; margin:16px 0; flex-wrap:wrap;">
              ${topics.map((t, i) => `<button type="button" class="btn-check topic-btn${i === 0 ? ' is-active' : ''}" data-i="${i}" style="flex:1; min-width:180px;">${esc(t.name)}</button>`).join('')}
            </div>
            <div id="topicBox"></div>

            <div class="actions" id="gradeActions">
              <button class="btn-check" id="gradeBtn">${I18n.t('engine.marcarpracticado')}</button>
            </div>

            <div class="results" id="results" aria-live="polite">
              <div class="stamp-row" id="stampRow">
                <div class="stamp"><div class="score" id="scoreText">✓</div><div class="level" id="levelText">${I18n.t('eng.practicado')}</div></div>
                <div class="result-text">${I18n.t('eng.fide.repB1')}</div>
              </div>
              <div class="next-row" id="nextRow"></div>
            </div>
          </div>

          <!-- RECHTS: Stempis Prüfungs-Assistent (1. Chat-Training, 2. Aufnahme & Note) -->
          <div class="sprechen-terminal-card" id="stempiStudioFideB1">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündliche Prüfung (${brand.pin} B1)</div>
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
                <span>fide B1 · Gespräch & Meinungsaustausch mit Stempi</span>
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
              <div id="fideB1RecMount"></div>
            </div>
          </div>
        </div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const se = window.SprechenEngine || {};
    const speakText = se.speakGermanText || function () {};
    const formatTranscript = se.formatGermanTranscript || (s => String(s || '').trim());

    let dialogStep = 1; // Frage 0 wurde bereits als Einstieg gestellt
    const liveChat = $('#stLiveChat');
    const liveInput = $('#stLiveInput');
    const liveMicBtn = $('#btnLiveMic');
    const liveRecStatus = $('#stLiveRecStatus');
    let examLimitSec = 300, examLimitIv = null;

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
      if (btn && btn.dataset.tts) speakText(btn.dataset.tts);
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
      dialogStep = 1;
      liveChat.innerHTML = '';
      const q0 = (t.questions && t.questions[0]) ? t.questions[0].examiner : 'Erzählen Sie bitte etwas zu diesem Thema.';
      const msg = `Thema gewechselt zu „${t.name}“! ${q0}`;
      appendChatMsg('stempi', msg, msg);
    }

    function sendLiveMsg() {
      const txt = (liveInput.value || '').trim();
      if (!txt) return;
      startExamCountdown();
      appendChatMsg('user', formatTranscript(txt));
      liveInput.value = '';
      const qList = (topics[activeIdx] && topics[activeIdx].questions) || [];
      setTimeout(() => {
        if (dialogStep < qList.length) {
          const reply = qList[dialogStep].examiner;
          appendChatMsg('stempi', reply, reply);
          dialogStep++;
        } else {
          appendChatMsg(
            'stempi',
            'Sehr schön! Du hast alle 4 Fragen zu diesem Thema geübt. Wechsle jetzt zu „2. Aufnahme & Note“, um deinen kompletten Beitrag aufzunehmen und dein Prüfungssiegel zu erhalten!',
            'Sehr schön! Du hast alle vier Fragen zu diesem Thema geübt. Wechsle jetzt zu Aufnahme und Note.'
          );
        }
      }, 350);
    }
    $('#btnLiveSend').addEventListener('click', sendLiveMsg);
    liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

    if (se.attachLiveChatMic) {
      se.attachLiveChatMic({
        micBtn: liveMicBtn,
        inputEl: liveInput,
        statusEl: liveRecStatus,
        cancelBtn: $('#btnLiveRecCancel'),
        activeClass: 'is-recording',
        format: false,
        alertOnUnsupported: false
      });
    }

    function renderTopic(idx, resetChat) {
      activeIdx = idx;
      const topic = topics[idx] || { name: '', questions: [] };
      $('#topicBox').innerHTML = topicQuestionsHtml(topic);
      Array.from($('#topicBox').querySelectorAll('.qa-reveal-btn')).forEach(b => b.addEventListener('click', () => {
        const item = b.closest('.fide-prompt');
        item.querySelector('.qa-a').hidden = false;
        b.hidden = true;
      }));
      if (resetChat) resetLiveChatForTopic(topic);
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

    if (se.mountRecordingPanel) {
      const stopW = new Set(['erzählen', 'sprechen', 'über', 'einen', 'eine', 'einem', 'ihren', 'ihre', 'ihrer', 'oder', 'und', 'für', 'von', 'wie', 'was', 'warum', 'dafür', 'sich', 'möchten', 'haben', 'können', 'ihnen', 'zum', 'zur', 'mit', 'auf', 'das', 'der', 'die', 'den', 'dem', 'des', 'finden', 'denken', 'vorteile', 'nachteile']);
      se.mountRecordingPanel($('#fideB1RecMount'), ex, {
        stampSub: 'FIDE B1 · SPRECHEN',
        instruction: 'Tippe auf das Mikrofon und beantworte die Fragen zu deinem gewählten Thema (ca. 3–5 Minuten)',
        subNote: 'Begründe deine Meinung ausführlich und nenne eigene Erfahrungen.',
        metricLabel: 'Kriterien',
        getSampleText: () => {
          const t = topics[activeIdx] || topics[0] || { questions: [] };
          return (t.questions || []).map(q => q.model).join(' ');
        },
        evaluate: (text) => {
          const t = topics[activeIdx] || topics[0] || { name: '', questions: [] };
          const low = text.toLowerCase();
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const qText = (t.questions || []).map(q => q.examiner).join(' ');
          const stems = (t.name + ' ' + qText).toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
          const matched = stems.some(s => low.includes(s));
          const hasStruct = /(weil|denn|deshalb|darum|außerdem|zum beispiel|erstens|zweitens|meiner meinung|ich finde|wichtig|erfahrung|vorteil|nachteil|möchte)/i.test(low);
          const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
          const results = [
            {
              label: 'Sprechumfang (B1)',
              status: words >= 50 ? 'done' : words >= 25 ? 'tip' : 'warn',
              user: `${words} Wörter erkannt`,
              tip: words >= 50 ? 'Guter Umfang für das fide-B1-Gespräch!' : 'Versuche, etwas ausführlicher zu sprechen (mind. 50 Wörter).'
            },
            {
              label: 'Themenbezug: ' + t.name,
              status: matched ? 'done' : 'tip',
              user: matched ? 'Passende Stichwörter zum Thema erkannt' : 'Wenig themenspezifische Wörter erkannt',
              tip: matched ? 'Du bist gut beim gewählten Thema geblieben.' : 'Greife die Fragen aus der Aufgabenkarte direkt auf.'
            },
            {
              label: 'Begründungen & Meinung',
              status: hasStruct ? 'done' : 'tip',
              user: hasStruct ? 'Verknüpfungen / Begründungen genutzt' : 'Mehr Begründungen empfohlen',
              tip: hasStruct ? 'Schöne Begründung und Struktur!' : 'Nutze „weil“, „deshalb“, „meiner Meinung nach“ oder „ein Vorteil ist“.'
            },
            {
              label: 'Ausführung & Details',
              status: sents >= 4 && words >= 65 ? 'done' : 'tip',
              user: `${sents} Sätze erkannt`,
              tip: sents >= 4 && words >= 65 ? 'Sehr ausführlich und detailliert!' : 'Ergänze noch ein konkretes Beispiel oder deine eigene Erfahrung.'
            }
          ];
          const count = results.filter(r => r.status === 'done').length;
          return { count, total: 4, results };
        },
        onGraded: () => markDone(false)
      });
    }

    return {
      onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow')
    };
  }

  return { render };
})();
