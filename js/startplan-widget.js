/* ============================================================
   STARTPLAN WIDGET — Zero Decision Fatigue & Prüfungs-Bereitschaft
   Zeigt bei gesetztem Ziel genau 1 Hauptaktion („Weiterlernen“)
   inkl. Prüfungs-Bereitschaft (%) und Countdown-Plan.
   ============================================================ */
(function () {
  const GOAL_KEY = 'dexamio_goal_v1';

  const EXAMS = [
    { id: 'telc', label: 'telc Deutsch', levels: ['A1', 'A2', 'B1', 'B2', 'C1'] },
    { id: 'goethe', label: 'Goethe-Zertifikat', levels: ['A1', 'A2', 'B1', 'B2', 'C1'] },
    { id: 'dtz', label: 'DTZ', levels: ['A2', 'B1'] },
    { id: 'dtb', label: 'DTB (Beruf)', levels: ['B1', 'B2'] },
    { id: 'pflege', label: 'telc Pflege', levels: ['B2'] },
    { id: 'oesd', label: 'ÖSD', levels: ['A1', 'A2', 'B1', 'B2', 'C1'] },
    { id: 'oif', label: 'ÖIF', levels: ['A1', 'A2'] },
    { id: 'fide', label: 'fide (Schweiz)', levels: ['A1', 'A2', 'B1'] },
    { id: 'testdafp', label: 'TestDaF', levels: ['B2'] },
    { id: 'dsh', label: 'DSH', levels: ['C1'] }
  ];

  const DAILY_FOCUS = [
    { mod: 'lesen', label: { de: 'Lesen · Textverständnis', es: 'Lesen · Comprensión lectora', en: 'Lesen · Reading', fr: 'Lesen · Compréhension écrite' } },
    { mod: 'hoeren', label: { de: 'Hören · Dialoge', es: 'Hören · Audios', en: 'Hören · Listening', fr: 'Hören · Compréhension orale' } },
    { mod: 'schreiben', label: { de: 'Schreiben · Aufgabe', es: 'Schreiben · Redacción', en: 'Schreiben · Writing', fr: 'Schreiben · Expression écrite' } },
    { mod: 'sprechen', label: { de: 'Sprechen · Redemittel', es: 'Sprechen · Expresión oral', en: 'Sprechen · Speaking', fr: 'Sprechen · Expression orale' } },
    { mod: 'wortschatz-grammatik', label: { de: 'Wortschatz & Grammatik', es: 'Vocabulario y gramática', en: 'Vocabulary & Grammar', fr: 'Vocabulaire & Grammaire' } }
  ];

  const I18N = {
    de: {
      eyebrow: 'DEIN 3-SCHRITTE-START',
      title: 'Klarer Weg zur Prüfung — was ist heute dran?',
      sub: 'Wähle einmal deine Zielprüfung und deinen Zeitraum. Dexamio zeigt dir jeden Tag genau den nächsten Schritt.',
      s1: '1. Zielprüfung & Niveau',
      s2: '2. Lernplan-Dauer',
      s3: '3. Heute dran',
      d14: '14 Tage · Intensiv (60 Min./Tag)',
      d30: '30 Tage · Standard (35 Min./Tag)',
      d60: '60 Tage · Entspannt (20 Min./Tag)',
      d90: 'Mikro-Lektionen · 10–15 Min./Tag (90 Tage)',
      unknown: 'Niveau noch unklar? Einstufungstest →',
      openPlan: '📅 Lernplan öffnen',
      ctaPrefix: '▶ Heute dran:',
      focusEyebrow: 'DEIN PRÜFUNGS-FOKUS',
      readiness: 'Bereitschaft',
      continueBtn: '▶ Weiterlernen',
      changeGoal: 'Ziel ändern',
      saveGoal: '✓ Fokus übernehmen',
      planBadge: 'Tage-Plan'
    },
    es: {
      eyebrow: 'TU INICIO EN 3 PASOS',
      title: 'Ruta clara al examen — ¿qué toca hoy?',
      sub: 'Elegí una sola vez tu examen objetivo y tu plazo. Dexamio te muestra cada día el siguiente paso exacto.',
      s1: '1. Examen y nivel',
      s2: '2. Duración del plan',
      s3: '3. Hoy toca',
      d14: '14 días · Intensivo (60 min/día)',
      d30: '30 días · Estándar (35 min/día)',
      d60: '60 días · Tranquilo (20 min/día)',
      d90: 'Micro-lecciones · 10–15 min/día (90 días)',
      unknown: '¿No sabés tu nivel? Test de nivel →',
      openPlan: '📅 Abrir plan',
      ctaPrefix: '▶ Hoy toca:',
      focusEyebrow: 'TU OBJETIVO DE EXAMEN',
      readiness: 'Preparación',
      continueBtn: '▶ Seguir practicando',
      changeGoal: 'Cambiar objetivo',
      saveGoal: '✓ Guardar objetivo',
      planBadge: 'días'
    },
    en: {
      eyebrow: 'YOUR 3-STEP START',
      title: 'Clear path to your exam — what is due today?',
      sub: 'Pick your target exam and timeframe once. Dexamio shows you the exact next step every day.',
      s1: '1. Target exam & level',
      s2: '2. Study plan',
      s3: '3. Due today',
      d14: '14 days · Intensive (60 min/day)',
      d30: '30 days · Standard (35 min/day)',
      d60: '60 days · Relaxed (20 min/day)',
      d90: 'Micro-lessons · 10–15 min/day (90 days)',
      unknown: 'Not sure of your level? Level test →',
      openPlan: '📅 Open study plan',
      ctaPrefix: '▶ Today:',
      focusEyebrow: 'YOUR EXAM FOCUS',
      readiness: 'Readiness',
      continueBtn: '▶ Continue learning',
      changeGoal: 'Change goal',
      saveGoal: '✓ Save focus',
      planBadge: 'day plan'
    },
    fr: {
      eyebrow: 'DÉMARRAGE EN 3 ÉTAPES',
      title: 'Un parcours clair — que faire aujourd’hui ?',
      sub: 'Choisissez une fois votre examen cible et votre durée. Dexamio vous indique chaque jour la prochaine étape.',
      s1: '1. Examen & niveau',
      s2: '2. Durée du plan',
      s3: '3. Au programme aujourd’hui',
      d14: '14 jours · Intensif (60 min/jour)',
      d30: '30 jours · Standard (35 min/jour)',
      d60: '60 jours · Détendu (20 min/jour)',
      d90: 'Micro-leçons · 10–15 min/jour (90 jours)',
      unknown: 'Niveau incertain ? Test de niveau →',
      openPlan: '📅 Ouvrir le plan',
      ctaPrefix: '▶ Aujourd’hui :',
      focusEyebrow: 'VOTRE OBJECTIF D’EXAMEN',
      readiness: 'Préparation',
      continueBtn: '▶ Continuer',
      changeGoal: 'Changer d’objectif',
      saveGoal: '✓ Enregistrer',
      planBadge: 'jours'
    }
  };

  let editingMode = false;

  function getLang() {
    const l = (window.I18n && I18n.getLang && I18n.getLang()) || document.documentElement.lang || 'de';
    return I18N[l] ? l : 'de';
  }

  function loadStoredGoal() {
    try {
      const raw = localStorage.getItem(GOAL_KEY);
      if (raw) {
        const g = JSON.parse(raw);
        if (g && g.exam && g.level) return g;
      }
    } catch (_) {}
    return null;
  }

  function saveGoal(goal) {
    try { localStorage.setItem(GOAL_KEY, JSON.stringify(goal)); } catch (_) {}
  }

  function getReadinessInfo(exam, level) {
    try {
      if (window.Progress && typeof Progress.getLevelReadiness === 'function') {
        const r = Progress.getLevelReadiness(level, exam);
        if (r) return r;
      }
    } catch (_) {}
    return { passed: 0, target: 30, pct: 0, avgPct: 0, ready: false };
  }

  function readinessStageLabel(r, lang) {
    const L = {
      de: { ready: '🏆 Prüfungsbereit', mid: '📈 Auf gutem Weg', start: '🌱 Einstieg' },
      es: { ready: '🏆 Listo para el examen', mid: '📈 En buen camino', start: '🌱 Inicio' },
      en: { ready: '🏆 Exam ready', mid: '📈 On track', start: '🌱 Getting started' },
      fr: { ready: '🏆 Prêt pour l’examen', mid: '📈 En bonne voie', start: '🌱 Début' }
    }[lang] || { ready: '🏆 Exam ready', mid: '📈 On track', start: '🌱 Getting started' };
    if (r.ready) return L.ready;
    if (r.passed >= 10 && r.avgPct >= 60) return L.mid;
    return L.start;
  }

  function injectStyles() {
    if (document.getElementById('spwStyles')) return;
    const st = document.createElement('style');
    st.id = 'spwStyles';
    st.textContent = `
      .spw-card {
        background: var(--surface, #fff); border: 1.5px solid var(--border, #cbd5e1);
        border-radius: 20px; padding: 20px 22px; box-shadow: 0 8px 24px rgba(15,23,42,.05);
      }
      .spw-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
      .spw-grid { display: grid; grid-template-columns: 1.1fr 1fr 1.15fr; gap: 14px; align-items: stretch; }
      @media (max-width: 860px) { .spw-grid { grid-template-columns: 1fr; } }
      .spw-step {
        background: var(--bg-soft, rgba(148,163,184,.09)); border: 1px solid var(--border, #e2e8f0);
        border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 8px;
      }
      html[data-theme="dark"] .spw-step { background: #1e293b; border-color: #334155; }
      .spw-step--focus { border-color: var(--accent, #2563eb); background: var(--tint, #eff6ff); }
      html[data-theme="dark"] .spw-step--focus { background: rgba(37, 99, 235, .16); border-color: var(--accent, #38bdf8); }
      .spw-step-label { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .04em; color: var(--muted, #64748b); }
      .spw-row { display: flex; gap: 8px; flex-wrap: wrap; }
      .spw-select {
        flex: 0 0 auto; min-width: 110px; padding: 9px 10px; border-radius: 10px;
        border: 1.5px solid var(--border, #cbd5e1); background: var(--surface, #fff);
        color: var(--ink, #0f172a); font: 600 13.5px/1.3 Inter, sans-serif;
      }
      .spw-row .spw-select { flex: 1; }
      html[data-theme="dark"] .spw-select { background: #0f172a; color: #f8fafc; border-color: #334155; }
      .spw-link { font-size: 12.5px; font-weight: 700; color: var(--accent, #2563eb); text-decoration: none; background: none; border: none; padding: 0; cursor: pointer; }
      .spw-link:hover { text-decoration: underline; }
      .spw-cta {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        padding: 12px 18px; border-radius: 12px; background: var(--accent, #2563eb); color: #fff;
        font: 800 14.5px/1.2 Inter, sans-serif; text-decoration: none; border: none; cursor: pointer;
      }
      html[data-theme="dark"] .spw-cta { background: #0284c7; color: #ffffff; }
      .spw-cta:hover { opacity: .93; }
      .spw-compact {
        display: flex; justify-content: space-between; align-items: center; gap: 18px; flex-wrap: wrap;
      }
      .spw-ready-row { display: flex; align-items: center; gap: 10px; margin-top: 8px; flex-wrap: wrap; }
      .spw-ready-track { width: 140px; height: 8px; border-radius: 999px; background: var(--border, #cbd5e1); overflow: hidden; }
      .spw-ready-fill { height: 100%; border-radius: 999px; background: var(--accent, #2563eb); }
      .spw-compact-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
      @media (max-width: 640px) { .spw-compact-actions { align-items: stretch; width: 100%; } }
    `;
    document.head.appendChild(st);
  }

  function render() {
    const mount = document.getElementById('startplanMount');
    if (!mount) return;
    injectStyles();

    const lang = getLang();
    const T = I18N[lang];
    const ent = (typeof window !== 'undefined' && window.__dexamioEntitlements) ? window.__dexamioEntitlements : null;
    const isProductLocked = !!(ent && ent.mode === 'products' && ent.list && ent.list.length > 0);
    const isSingleProduct = !!(isProductLocked && ent.list.length === 1);
    const isFreeAcct = !!(ent && ent.mode === 'free');
    let stored = loadStoredGoal();
    if (isProductLocked) {
      const match = stored && ent.list.find(p => p.exam === stored.exam && p.level === stored.level);
      const locked = match || ent.list[0];
      stored = { exam: locked.exam, level: locked.level, days: (stored && stored.days) || '30' };
      saveGoal(stored);
      if (isSingleProduct) editingMode = false;
    }
    const goal = stored || { exam: 'goethe', level: 'A1', days: '30' };
    const examObj = EXAMS.find(e => e.id === goal.exam) || EXAMS[0];
    if (!examObj.levels.includes(goal.level)) goal.level = examObj.levels[0];

    const dayIdx = new Date().getDay() % DAILY_FOCUS.length;
    const focus = DAILY_FOCUS[dayIdx];
    const focusLabel = focus.label[lang] || focus.label.de;
    const examHref = `pruefung.html?exam=${encodeURIComponent(examObj.id)}&level=${encodeURIComponent(goal.level)}`;
    const planHref = `lernplan.html?exam=${encodeURIComponent(examObj.id)}&level=${encodeURIComponent(goal.level)}&days=${encodeURIComponent(goal.days || '30')}`;

    // Kompakte „Zero Decision Fatigue“-Ansicht, sobald ein Ziel gewählt wurde
    if (stored && !editingMode) {
      const rInfo = getReadinessInfo(examObj.id, goal.level);
      const pct = rInfo.pct || 0;
      const stageTxt = readinessStageLabel(rInfo, lang);
      const xp = window.Progress && Progress.getXpSummary ? Progress.getXpSummary() : { dailyXp: 0, dailyGoal: 50, streak: 0, streakFreezeAvailable: true, streakSaved: false };
      const due = window.Progress && Progress.reviewDueCount ? Progress.reviewDueCount() : 0;
      const freezeTag = xp.streakSaved ? ' · ❄️ Freeze aktiv' : (xp.streakFreezeAvailable && xp.streak > 0 ? ' · ❄️ Freeze bereit' : '');
      mount.innerHTML = `
        <div class="spw-card spw-compact" id="spwCompactCard">
          <div>
            <div class="eyebrow">${T.focusEyebrow} · ${examObj.label} ${goal.level}</div>
            <h2 style="margin:4px 0 2px;font-size:20px;">${examObj.label} ${goal.level} — ${focusLabel}</h2>
            <div class="spw-ready-row">
              <span style="font-size:13px;font-weight:700;color:var(--ink,#0f172a);">${stageTxt} · ${rInfo.passed || 0}/${rInfo.target || 30}</span>
              <div class="spw-ready-track" aria-hidden="true"><div class="spw-ready-fill" style="width:${Math.max(4, pct)}%"></div></div>
              ${isFreeAcct ? '' : `<a id="spwPlanLink" href="${planHref}" class="spw-link">📅 ${goal.days || '30'}-${T.planBadge}</a>`}
            </div>
            <div class="spw-ready-row" id="spwHabitRow" style="margin-top:8px;gap:12px;font-size:12.5px;color:var(--muted,#64748b);">
              <span>🎯 ${xp.dailyXp || 0}/${xp.dailyGoal || 50} XP</span>
              <span>🔥 ${xp.streak || 0} ${(xp.streak || 0) === 1 ? 'Tag' : 'Tage'}${freezeTag}</span>
              ${due > 0 ? `<a href="wiederholen.html" class="spw-link">🔁 ${due} fällig →</a>` : ''}
            </div>
          </div>
          <div class="spw-compact-actions">
            <a id="spwTodayBtn" href="${examHref}" class="spw-cta">${T.continueBtn}: ${examObj.label} ${goal.level}</a>
            ${isSingleProduct ? '' : `<button type="button" id="spwEditGoalBtn" class="spw-link">${T.changeGoal}</button>`}
          </div>
        </div>
      `;
      const editBtn = document.getElementById('spwEditGoalBtn');
      if (editBtn) {
        editBtn.onclick = () => {
          editingMode = true;
          render();
        };
      }
      return;
    }

    // 3-Schritte-Setup-Ansicht
    mount.innerHTML = `
      <div class="spw-card">
        <div class="spw-head">
          <div>
            <div class="eyebrow">${T.eyebrow}</div>
            <h2 style="margin:4px 0 4px;font-size:20px;">${T.title}</h2>
            <p class="muted" style="margin:0;font-size:13.5px;">${T.sub}</p>
          </div>
          <a href="einstufung.html" class="spw-link">${T.unknown}</a>
        </div>
        <div class="spw-grid">
          <div class="spw-step">
            <div class="spw-step-label">${T.s1}</div>
            <div class="spw-row">
              <select id="spwExam" class="spw-select" aria-label="Prüfung">
                ${EXAMS.map(e => `<option value="${e.id}"${e.id === examObj.id ? ' selected' : ''}>${e.label}</option>`).join('')}
              </select>
              <select id="spwLevel" class="spw-select" style="max-width:96px;" aria-label="Niveau">
                ${examObj.levels.map(lv => `<option value="${lv}"${lv === goal.level ? ' selected' : ''}>${lv}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="spw-step">
            <div class="spw-step-label">${T.s2}</div>
            <select id="spwDays" class="spw-select" aria-label="Lernplan">
              <option value="14"${goal.days === '14' ? ' selected' : ''}>${T.d14}</option>
              <option value="30"${goal.days === '30' ? ' selected' : ''}>${T.d30}</option>
              <option value="60"${goal.days === '60' ? ' selected' : ''}>${T.d60}</option>
              <option value="90"${goal.days === '90' ? ' selected' : ''}>${T.d90}</option>
            </select>
            <a id="spwPlanLink" href="${planHref}" class="spw-link">${T.openPlan}</a>
          </div>

          <div class="spw-step spw-step--focus">
            <div class="spw-step-label">${T.s3}</div>
            <div style="font-weight:700;font-size:13.5px;color:var(--ink,#0f172a);">${examObj.label} · ${goal.level} · ${focusLabel}</div>
            <a id="spwTodayBtn" href="${examHref}" class="spw-cta">${T.ctaPrefix} ${examObj.label} ${goal.level} →</a>
            <button type="button" id="spwSaveGoalBtn" class="spw-link" style="text-align:left;">${T.saveGoal}</button>
          </div>
        </div>
      </div>
    `;

    const selExam = document.getElementById('spwExam');
    const selLevel = document.getElementById('spwLevel');
    const selDays = document.getElementById('spwDays');

    function update(collapse) {
      const nextExam = EXAMS.find(e => e.id === selExam.value) || EXAMS[0];
      const nextLevel = nextExam.levels.includes(selLevel.value) ? selLevel.value : nextExam.levels[0];
      saveGoal({ exam: nextExam.id, level: nextLevel, days: selDays.value });
      if (collapse) editingMode = false;
      render();
    }

    selExam.addEventListener('change', () => update(false));
    selLevel.addEventListener('change', () => update(false));
    selDays.addEventListener('change', () => update(false));
    document.getElementById('spwSaveGoalBtn').addEventListener('click', () => update(true));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  window.addEventListener('load', render);
  document.addEventListener('i18n:applied', render);
  document.addEventListener('dexamio:auth-ready', render);
})();
