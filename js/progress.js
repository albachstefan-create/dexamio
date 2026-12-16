/* ============================================================
   PROGRESS — gamificación y cuota diaria.
   - completados: mejor puntaje por ejercicio
   - racha: días consecutivos con al menos un ejercicio corregido
   - cuota: ejercicios distintos abiertos hoy (usuarios sin Premium/prueba)
   - camino: un ejercicio se desbloquea al completar el anterior de su nivel

   Persistencia: localStorage. Suficiente para el MVP, pero NO es a prueba
   de trampas (borrar datos del navegador lo resetea). Para validar la cuota
   de verdad hay que guardar `opens` y `completed` en Supabase (tabla por
   usuario) y leerlos desde acá. La forma de los datos ya está pensada para eso.
   ============================================================ */
window.Progress = (function () {
  const KEY = 'nivelo_progress_v1';

  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function daysAgo(n) {
    const d = new Date(); d.setDate(d.getDate() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function yesterday() { return daysAgo(1); }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (!s.examRuns) s.examRuns = {};
        if (!Array.isArray(s.log)) s.log = [];
        if (!s.stempiStars) s.stempiStars = { total: 0, byModule: {}, byExercise: {} };
        if (!s.stempiStars.byModule) s.stempiStars.byModule = {};
        if (!s.stempiStars.byExercise) s.stempiStars.byExercise = {};
        if (!s.opens || typeof s.opens !== 'object') s.opens = { date: today(), ids: [] };
        if (typeof s.xp !== 'number') s.xp = null;
        if (!s.dailyXp || typeof s.dailyXp !== 'object') s.dailyXp = { date: today(), xp: 0 };
        return s;
      }
    } catch (e) {}
    return { completed: {}, seeds: {}, log: [], opens: { date: today(), ids: [] }, streak: { count: 0, lastDate: null }, examRuns: {}, stempiStars: { total: 0, byModule: {}, byExercise: {} }, xp: null, dailyXp: { date: today(), xp: 0 } };
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  // ---------- Progressive Level-Kurve & XP ----------
  const DAILY_GOAL_XP = 50;
  function hasProfile() { return !!remoteUser; }
  function xpFloorForLevel(lvl) { return 50 * (lvl - 1) * lvl; } // Lvl 1: 0, Lvl 2: 100, Lvl 3: 300, Lvl 4: 600, Lvl 5: 1000 ...
  function getLevelInfo(totalXp) {
    const xp = Math.max(0, Math.round(totalXp || 0));
    let level = 1;
    while (xp >= xpFloorForLevel(level + 1)) level++;
    const floor = xpFloorForLevel(level);
    const ceil = xpFloorForLevel(level + 1);
    const nextLevelNeed = ceil - floor;
    const currentLevelXp = xp - floor;
    const pctToNext = Math.min(100, Math.round((currentLevelXp / nextLevelNeed) * 100));
    return {
      level,
      totalXp: xp,
      currentLevelXp,
      nextLevelNeed,
      pctToNext,
      remainingXp: ceil - xp
    };
  }
  function ensureProfileXp() {
    if (!hasProfile()) return 0;
    if (typeof state.xp === 'number') return state.xp;
    let sum = 0;
    for (const res of Object.values(state.completed || {})) {
      if (!res) continue;
      const p = res.pct || 0;
      sum += p >= 90 ? 35 : p >= 80 ? 25 : p >= 65 ? 20 : p >= 50 ? 15 : 5;
    }
    state.xp = sum;
    save(state);
    return state.xp;
  }
  function getDailyXp() {
    const t = today();
    if (!state.dailyXp || state.dailyXp.date !== t) return 0;
    return state.dailyXp.xp || 0;
  }
  function addXp(amount) {
    const total = ensureProfileXp() + amount;
    state.xp = total;
    const t = today();
    if (!state.dailyXp || state.dailyXp.date !== t) state.dailyXp = { date: t, xp: 0 };
    state.dailyXp.xp += amount;
    return total;
  }
  function getXpSummary() {
    if (!hasProfile()) {
      return { hasProfile: false, level: 1, totalXp: 0, currentLevelXp: 0, nextLevelNeed: 100, pctToNext: 0, remainingXp: 100, dailyXp: 0, dailyGoal: DAILY_GOAL_XP, streak: 0, streakFreezeAvailable: true, streakSaved: false };
    }
    const info = getLevelInfo(ensureProfileXp());
    const last = state.streak && state.streak.lastDate;
    return Object.assign(info, {
      hasProfile: true,
      dailyXp: getDailyXp(),
      dailyGoal: DAILY_GOAL_XP,
      streak: getStreak(),
      streakFreezeAvailable: freezeReady(),
      streakSaved: Boolean(last && last === daysAgo(2) && canUseFreeze(last))
    });
  }
  function calcExerciseXp(pct, isFirstPass) {
    let base = pct >= 90 ? 35 : pct >= 80 ? 25 : pct >= 65 ? 20 : pct >= 50 ? 15 : 5;
    if (isFirstPass) base += 10;
    if (pct === 100) base += 10;
    return base;
  }
  function getLevelReadiness(level, exam) {
    const lvl = String(level || 'A1').toUpperCase();
    if (!hasProfile() || !window.EXERCISES) {
      return {
        level: lvl, ready: false, pct: 0, passed: 0, target: 20, avgPct: 0,
        modulesDone: 0, modulesTotal: 0,
        pillars: { modules: false, avg: false, mock: false }
      };
    }
    const pool = window.EXERCISES.filter(e => e.level === lvl && (!exam || e.exam === exam));
    const byMod = {};
    let passed = 0, sumPct = 0, tried = 0;
    for (const e of pool) {
      const m = e.module || 'allgemein';
      if (!byMod[m]) byMod[m] = { total: 0, passed: 0 };
      byMod[m].total++;
      const r = state.completed && state.completed[e.id];
      if (r) {
        tried++;
        sumPct += (r.pct || 0);
        if (r.pct >= 50) {
          passed++;
          byMod[m].passed++;
        }
      }
    }
    // Säule 1: Alle relevanten Module der Prüfung abgedeckt (mind. je 5 Aufgaben bzw. alle wenn <5)
    const modEntries = Object.values(byMod).filter(x => x.total >= 5);
    const modulesTotal = modEntries.length;
    const modulesDone = modEntries.filter(x => x.passed >= Math.min(5, x.total)).length;
    const allModulesCovered = modulesTotal > 0 ? modulesDone >= modulesTotal : passed >= 5;

    // Säule 2: Ø >= 70% und Mindestanzahl bestandener Aufgaben
    const target = Math.max(10, Math.min(25, Math.ceil(pool.length * 0.25)));
    const avgPct = tried ? Math.round(sumPct / tried) : 0;
    const avgOk = passed >= target && avgPct >= 70;

    // Säule 3: Mindestens 1 Prüfungsmodus bestanden (oder absolviert mit >= 65%)
    const mk = (exam || 'all') + '|' + lvl;
    const hasRun = !!(remoteUser && state.examRuns && state.examRuns[remoteUser.id] &&
      Object.keys(state.examRuns[remoteUser.id]).some(k => !exam || k.indexOf(exam + ':') === 0));
    const mockPassed = !!(state.mockPassed && state.mockPassed[mk]) || (hasRun && avgPct >= 65);

    const scoreParts = [
      modulesTotal ? (modulesDone / modulesTotal) : (passed >= 5 ? 1 : 0),
      Math.min(1, passed / target) * (avgPct >= 70 ? 1 : 0.7),
      mockPassed ? 1 : 0
    ];
    const pct = Math.min(100, Math.round(((scoreParts[0] + scoreParts[1] + scoreParts[2]) / 3) * 100));
    const ready = allModulesCovered && avgOk && mockPassed;
    return {
      level: lvl, ready, pct, passed, target, avgPct,
      modulesDone, modulesTotal,
      pillars: { modules: allModulesCovered, avg: avgOk, mock: mockPassed }
    };
  }
  function recordMockPass(exam, level) {
    if (!hasProfile()) return false;
    if (!state.mockPassed) state.mockPassed = {};
    state.mockPassed[(exam || 'all') + '|' + String(level || 'A1').toUpperCase()] = true;
    save(state);
    try { document.dispatchEvent(new CustomEvent('stempi:xp-updated', { detail: getXpSummary() })); } catch (e) {}
    return true;
  }
  function getReadyLevels(entitlements) {
    if (!hasProfile() || !window.EXERCISES) return [];
    if (entitlements && entitlements.mode === 'products' && Array.isArray(entitlements.list) && entitlements.list.length) {
      return entitlements.list
        .filter(p => getLevelReadiness(p.level, p.exam).ready)
        .map(p => ({ level: p.level, exam: p.exam }));
    }
    const out = [];
    for (const l of ['A1', 'A2', 'B1', 'B2']) {
      const exams = Array.from(new Set(window.EXERCISES.filter(e => e.level === l).map(e => e.exam)));
      const hit = exams.find(ex => getLevelReadiness(l, ex).ready);
      if (hit) out.push({ level: l, exam: hit });
    }
    return out;
  }
  function getModuleStats(exam, level) {
    if (!hasProfile() || !window.EXERCISES) return {};
    const lvl = String(level || '').toUpperCase();
    const map = {};
    for (const e of window.EXERCISES) {
      if (exam && e.exam !== exam) continue;
      if (lvl && e.level !== lvl) continue;
      const m = e.module || 'allgemein';
      if (!map[m]) map[m] = { module: m, total: 0, tried: 0, passed: 0, sumPct: 0, avgPct: null };
      map[m].total++;
      const r = state.completed && state.completed[e.id];
      if (r) {
        map[m].tried++;
        map[m].sumPct += (r.pct || 0);
        if (r.pct >= 50) map[m].passed++;
      }
    }
    for (const s of Object.values(map)) {
      s.avgPct = s.tried ? Math.round(s.sumPct / s.tried) : null;
    }
    return map;
  }
  function getNextFocus(exam, level, modulesOrder) {
    if (!hasProfile()) return null;
    const stats = getModuleStats(exam, level);
    const list = (modulesOrder && modulesOrder.length ? modulesOrder : Object.keys(stats))
      .map(id => stats[id])
      .filter(s => s && s.total > 0);
    if (!list.length) return null;
    // 1. Schwächstes geübtes Modul unter 75%
    const weak = list.filter(s => s.tried > 0 && s.avgPct < 75).sort((a, b) => a.avgPct - b.avgPct);
    if (weak.length) return { ...weak[0], reason: 'weak' };
    // 2. Noch ungeübtes oder wenig geübtes Modul (< 5 erledigt)
    const untried = list.find(s => s.tried === 0) || list.find(s => s.passed < Math.min(5, s.total));
    if (untried) return { ...untried, reason: untried.tried === 0 ? 'untried' : 'coverage' };
    // 3. Sonst das Modul mit niedrigstem Durchschnitt
    return { ...list.slice().sort((a, b) => (a.avgPct || 0) - (b.avgPct || 0))[0], reason: 'polish' };
  }

  // ---------- Deutsches Notensystem (1-6) & Stempi-Mascot ----------
  function getGermanGrade(pct) {
    const p = Math.max(0, Math.min(100, Math.round(pct || 0)));
    if (p >= 90) {
      return {
        note: 1,
        name: 'sehr gut',
        stars: 6,
        emotion: 'happy',
        passed: true,
        desc: 'eine Leistung, die den Anforderungen in besonderem Maße entspricht',
        color: '#059669',
        stampText: 'SEHR GUT'
      };
    }
    if (p >= 80) {
      return {
        note: 2,
        name: 'gut',
        stars: 5,
        emotion: 'happy',
        passed: true,
        desc: 'eine Leistung, die den Anforderungen voll entspricht',
        color: '#10b981',
        stampText: 'GUT'
      };
    }
    if (p >= 65) {
      return {
        note: 3,
        name: 'befriedigend',
        stars: 4,
        emotion: 'soso',
        passed: true,
        desc: 'eine Leistung, die den Anforderungen im Allgemeinen entspricht',
        color: '#d97706',
        stampText: 'BEFRIEDIGEND'
      };
    }
    if (p >= 50) {
      return {
        note: 4,
        name: 'ausreichend',
        stars: 3,
        emotion: 'soso',
        passed: true,
        desc: 'eine Leistung, die den Anforderungen noch entspricht (Bestanden)',
        color: '#b45309',
        stampText: 'AUSREICHEND'
      };
    }
    if (p >= 30) {
      return {
        note: 5,
        name: 'mangelhaft',
        stars: 2,
        emotion: 'sad',
        passed: false,
        desc: 'eine Leistung mit Mängeln, die jedoch Grundkenntnisse erkennen lässt',
        color: '#ea580c',
        stampText: 'MANGELHAFT'
      };
    }
    return {
      note: 6,
      name: 'ungenügend',
      stars: 1,
      emotion: 'sad',
      passed: false,
      desc: 'eine Leistung, bei der Grundkenntnisse unvollständig sind',
      color: '#dc2626',
      stampText: 'UNGENÜGEND'
    };
  }

  let state = load();

  // ---------- completados ----------
  function isCompleted(id) { return !!state.completed[id]; }
  function getResult(id) { return state.completed[id] || null; }

  // ---------- Stempi-Stempelpass & Notensystem ----------
  function getStempiStamps() {
    let tot = 0;
    const byMod = {};
    const byEx = {};
    for (const [id, res] of Object.entries(state.completed || {})) {
      if (res && res.pct >= 50) { // bestanden (Note 1-4)
        tot++;
        byEx[id] = true;
        const m = (res.meta && res.meta.m) || 'allgemein';
        byMod[m] = (byMod[m] || 0) + 1;
      }
    }
    return {
      total: tot,
      byModule: byMod,
      byExercise: byEx
    };
  }

  function getStampsForModule(m) {
    return getStempiStamps().byModule[m] || 0;
  }

  function isExerciseStamped(id) {
    return !!getStempiStamps().byExercise[id];
  }

  // Abwärtskompatibilität
  function getStempiStars() { return getStempiStamps(); }
  function getStarsForModule(m) { return getStampsForModule(m); }
  function getStarsForExercise(id) { return isExerciseStamped(id) ? 1 : 0; }

  function recordGraded(id, correct, total, meta) {
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const grade = getGermanGrade(pct);
    const isStamped = grade.passed; // true wenn bestanden
    const modKey = (meta && meta.m) || 'allgemein';

    // Gratis-Test (ohne Profil): kein gespeicherter Fortschritt & keine dauerhaften Punkte — nur Vorschau!
    if (!hasProfile()) {
      const previewXp = calcExerciseXp(pct, isStamped);
      return {
        pct,
        isNewBest: false,
        firstTime: true,
        grade,
        isStamped,
        isNewStamp: false,
        moduleStamps: 0,
        totalStamps: 0,
        moduleKey: modKey,
        previewOnly: true,
        xpEarned: previewXp,
        leveledUp: false,
        levelInfo: getLevelInfo(previewXp)
      };
    }

    const prev = state.completed[id];
    const seed = state.seeds && state.seeds[id]; if (seed) delete state.seeds[id];   // vorgemerkt → jetzt bearbeitet
    const nowIso = new Date().toISOString();
    const prevReview = prev ? { box: prev.box, due: prev.due, last: prev.last, tries: prev.tries, meta: prev.meta, pct: prev.pct, at: prev.at } : undefined;
    if (!prev || pct > prev.pct) {
      state.completed[id] = { correct, total, pct, at: nowIso };
    } else {
      state.completed[id].at = nowIso;
    }
    // Wiederholungsplan (js/review-core.js): Kasten und Termin nach dieser Korrektur; Titel/Prüfung/Niveau/Modul merken (für die Seite «Wiederholen»)
    if (window.ReviewCore) {
      const u = ReviewCore.update(prevReview, pct, nowIso), e = state.completed[id];
      e.box = u.box; e.due = u.due; e.last = u.last; e.tries = u.tries;
      const m = meta || (prevReview && prevReview.meta) || (seed && seed.meta); if (m) e.meta = m;
    }
    // Versuchsprotokoll (nur lokal, letzte 300 Versuche): jeder Versuch, nicht nur das beste Ergebnis — Grundlage für Verlauf und Wochenbericht im Konto (js/verlauf-core.js)
    { const e = state.completed[id], mm = meta || e.meta || (seed && seed.meta) || {}; if (!Array.isArray(state.log)) state.log = [];
      state.log.push({ id, pct, at: nowIso, m: mm.m || null, e: mm.e || null, l: mm.l || null, t: mm.t || null }); if (state.log.length > 300) state.log = state.log.slice(-300); }

    // Stempi-Stempelpass, Notensystem & progressive XP
    const prevPassed = prev && prev.pct >= 50;
    const isNewStamp = !prevPassed && isStamped;
    const resolvedModKey = (meta && meta.m) || (prev && prev.meta && prev.meta.m) || 'allgemein';
    const prevLevel = getLevelInfo(ensureProfileXp()).level;
    const xpEarned = calcExerciseXp(pct, isNewStamp);
    addXp(xpEarned);

    bumpStreak();
    save(state);
    const stampsData = getStempiStamps();
    const levelInfo = getXpSummary();
    const leveledUp = levelInfo.level > prevLevel;
    try {
      document.dispatchEvent(new CustomEvent('stempi:stamps-updated', {
        detail: {
          isStamped,
          isNewStamp,
          moduleStamps: stampsData.byModule[resolvedModKey] || 0,
          totalStamps: stampsData.total,
          moduleKey: resolvedModKey,
          grade
        }
      }));
      document.dispatchEvent(new CustomEvent('stempi:xp-updated', { detail: levelInfo }));
    } catch (e) {}
    pushToRemote(id, state.completed[id]); // fire-and-forget; no bloquea la UI
    return {
      pct,
      isNewBest: !prev || pct > prev.pct,
      firstTime: !prev,
      grade,
      isStamped,
      isNewStamp,
      moduleStamps: stampsData.byModule[resolvedModKey] || 0,
      totalStamps: stampsData.total,
      moduleKey: resolvedModKey,
      previewOnly: false,
      xpEarned,
      leveledUp,
      levelInfo
    };
  }

  function recordGameXp(amount) {
    const xp = Math.max(0, Math.round(amount || 0));
    if (!hasProfile()) {
      return { previewOnly: true, xpEarned: xp, leveledUp: false, levelInfo: getLevelInfo(xp) };
    }
    const prevLevel = getLevelInfo(ensureProfileXp()).level;
    addXp(xp);
    if (xp > 0) bumpStreak();
    save(state);
    const levelInfo = getXpSummary();
    try { document.dispatchEvent(new CustomEvent('stempi:xp-updated', { detail: levelInfo })); } catch (e) {}
    return { previewOnly: false, xpEarned: xp, leveledUp: levelInfo.level > prevLevel, levelInfo };
  }

  // ---------- Wiederholen (Plan siehe js/review-core.js) ----------
  function reviewQueue(nowMs) { return window.ReviewCore ? ReviewCore.queue(state.completed, nowMs, state.seeds) : []; }
  function reviewDueCount(nowMs) { return window.ReviewCore ? ReviewCore.dueCount(state.completed, nowMs, state.seeds) : 0; }
  // Übungen für die Wiederholung vormerken (ohne sie als erledigt zu zählen): items = [{id, meta:{t,e,l,m}}]; src = Herkunft (z. B. 'einstufung'); schon vorhandene Einträge bleiben unverändert
  function addReviewSeeds(items, src) {
    if (!state.seeds) state.seeds = {};
    const at = new Date().toISOString(); let n = 0;
    (items || []).forEach(it => { if (!it || !it.id || state.completed[it.id] || state.seeds[it.id]) return; state.seeds[it.id] = { meta: it.meta || null, at, src: src || 'manual' }; n++; });
    if (n) save(state);
    return n;
  }

  // ---------- racha (mit 1 automatischem Streak-Freeze pro 7 Tage) ----------
  function freezeReady() {
    const f = state.streak && state.streak.freezeAt;
    if (!f) return true;
    const diff = Math.floor((Date.parse(today()) - Date.parse(f)) / 86400000);
    return isNaN(diff) || diff >= 7;
  }
  function canUseFreeze(last) {
    return Boolean(last && last === daysAgo(2) && (state.streak.count || 0) > 0 && freezeReady());
  }
  function bumpStreak() {
    const t = today();
    if (!state.streak) state.streak = { count: 0, lastDate: null };
    if (!state.streak.history || typeof state.streak.history !== 'object') state.streak.history = {};
    if (state.streak.lastDate === t) {
      state.streak.history[t] = 'done';
      return;
    }
    if (state.streak.lastDate === yesterday()) {
      state.streak.count = (state.streak.count || 0) + 1;
    } else if (canUseFreeze(state.streak.lastDate)) {
      state.streak.count = (state.streak.count || 0) + 1;
      state.streak.freezeAt = yesterday();
      state.streak.history[yesterday()] = 'freeze';
    } else {
      state.streak.count = 1;
    }
    state.streak.lastDate = t;
    state.streak.history[t] = 'done';
    // Keep only last 21 days in history
    const cutoff = daysAgo(21);
    Object.keys(state.streak.history).forEach(k => { if (k < cutoff) delete state.streak.history[k]; });
  }
  function getStreak() {
    const last = state.streak.lastDate;
    if (!last) return 0;
    if (last === today() || last === yesterday() || canUseFreeze(last)) return state.streak.count;
    return 0;
  }
  function practicedToday() { return state.streak.lastDate === today(); }

  function getWeekStreak(lang) {
    const t = today();
    const now = new Date();
    // Monday = 0 ... Sunday = 6
    const jsDay = now.getDay();
    const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
    const labelsMap = {
      de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
      en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      es: ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'],
      fr: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
      tr: ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'],
      pl: ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd']
    };
    const lCode = String(lang || (typeof document !== 'undefined' && document.documentElement.lang) || 'de').slice(0, 2).toLowerCase();
    const labels = labelsMap[lCode] || labelsMap.de;
    const hist = Object.assign({}, (state.streak && state.streak.history) || {});
    if (state.streak && state.streak.lastDate) hist[state.streak.lastDate] = hist[state.streak.lastDate] || 'done';
    if (state.streak && state.streak.freezeAt) hist[state.streak.freezeAt] = 'freeze';
    // Also mark any day present in log
    (state.log || []).forEach(entry => {
      if (entry && entry.at) {
        const d = String(entry.at).slice(0, 10);
        if (d && !hist[d]) hist[d] = 'done';
      }
    });
    const last = state.streak && state.streak.lastDate;
    const streakSaved = Boolean(last && last === daysAgo(2) && canUseFreeze(last));
    if (streakSaved) hist[yesterday()] = 'freeze';

    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      let status = 'future';
      if (iso < t) {
        status = hist[iso] === 'freeze' ? 'freeze' : (hist[iso] === 'done' ? 'done' : 'missed');
      } else if (iso === t) {
        status = hist[iso] === 'done' ? 'done' : 'today-open';
      }
      days.push({ date: iso, label: labels[i], status, isToday: iso === t });
    }
    return {
      streak: getStreak(),
      practicedToday: practicedToday(),
      streakSaved,
      freezeReady: freezeReady(),
      days
    };
  }

  // ---------- cuota diaria ----------
  // Entwickler- / Admin-Modus: erlaubt unbegrenztes Öffnen aller Übungen für Bearbeitung & Tests
  function isDevUnlimited() {
    try {
      if (typeof window !== 'undefined' && window.location) {
        const p = new URLSearchParams(window.location.search);
        if (p.get('dev') === '1' || p.get('unlimited') === '1' || p.get('admin') === '1') {
          localStorage.setItem('dexamio_dev_unlimited', 'true');
          return true;
        }
      }
      return localStorage.getItem('dexamio_dev_unlimited') === 'true';
    } catch (e) {
      return false;
    }
  }

  function setDevUnlimited(enable = true) {
    try {
      localStorage.setItem('dexamio_dev_unlimited', enable ? 'true' : 'false');
      if (typeof window !== 'undefined') {
        console.log('Dexamio Entwickler-Modus (Unbegrenzter Zugriff):', enable);
      }
    } catch (e) {}
  }
  if (typeof window !== 'undefined') {
    window.setDevUnlimited = setDevUnlimited;
  }

  // Decide el límite según el estado de acceso. ÚNICA fuente de verdad:
  // la usan tanto el player (bloquear) como el hub (mostrar).
  //   dev       -> ilimitado (para trabajar en la web sin bloqueos)
  //   anon      -> DAILY_FREE_LIMIT
  //   registrado (cualquier estado que no sea anon ni premium) -> DAILY_REGISTERED_LIMIT
  //   premium   -> ilimitado
  function limitFor(access, CFG) {
    if ((CFG && CFG.ALL_FREE) || isDevUnlimited()) return { tier: 'premium', limit: Infinity, unlimited: true };
    if (!access || access.status === 'anon') return { tier: 'anon', limit: CFG.DAILY_FREE_LIMIT, unlimited: false };
    if (access.status === 'premium') return { tier: 'premium', limit: Infinity, unlimited: true };
    return { tier: 'registered', limit: CFG.DAILY_REGISTERED_LIMIT, unlimited: false };
  }

  function ensureOpensToday() {
    if (!state.opens || state.opens.date !== today()) {
      state.opens = { date: today(), ids: [] };
      save(state);
    }
  }
  function getQuota(limit) {
    ensureOpensToday();
    const used = state.opens.ids.length;
    return {
      limit,
      used,
      remaining: Math.max(0, limit - used),
      alreadyOpened: (id) => state.opens.ids.includes(id)
    };
  }
  function recordOpen(id) {
    ensureOpensToday();
    if (!state.opens.ids.includes(id)) {
      state.opens.ids.push(id);
      save(state);
    }
  }

  // ---------- Prüfungsmodus digital: Versuche je Nutzer und Prüfungsteil ----------
  // Kostenloses Konto: ein Versuch je Prüfungsteil (zählt ab dem Start); Premium: unbegrenzt (dort wird nichts gezählt).
  // Gespeichert je Nutzer-ID (mehrere Konten im selben Browser teilen sich keinen Versuch) und, mit echtem Konto, in `user_progress`
  // als Zeile mit exercise_id «xm:<Prüfung>:<Teil>» (keine neue Tabelle nötig; syncFromRemote übernimmt sie in examRuns, nicht in completed).
  const xmKey = (exam, part) => exam + ':' + part;
  function hasExamRun(userId, exam, part) {
    return !!(userId && state.examRuns && state.examRuns[userId] && state.examRuns[userId][xmKey(exam, part)]);
  }
  function recordExamRun(userId, exam, part) {
    if (!userId) return false;
    if (!state.examRuns) state.examRuns = {};
    const k = xmKey(exam, part), at = new Date().toISOString();
    (state.examRuns[userId] = state.examRuns[userId] || {})[k] = at;
    save(state);
    pushExamRunToRemote(userId, k, at);   // fire-and-forget
    return true;
  }

  // ---------- camino ----------
  // El camino es solo VISUAL (mapa de progreso). No hay desbloqueo secuencial:
  // el alumno entra a cualquier ejercicio y elige el tema que quiera.
  function pathFor(exercise) {
    return window.EXERCISES.filter(e => e.exam === exercise.exam && e.level === exercise.level);
  }
  function isUnlocked(id) {
    return !!window.EXERCISES.find(e => e.id === id);
  }
  function previousOf(id) {
    const ex = window.EXERCISES.find(e => e.id === id);
    const path = pathFor(ex);
    const idx = path.findIndex(e => e.id === id);
    return idx > 0 ? path[idx - 1] : null;
  }

  // Estado de una lista de ejercicios (para el hub)
  function levelSummary(examId, level) {
    const list = window.EXERCISES.filter(e => e.exam === examId && e.level === level);
    const done = list.filter(e => isCompleted(e.id)).length;
    return { total: list.length, done, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
  }

  function reset() { state = { completed: {}, seeds: {}, log: [], opens: { date: today(), ids: [] }, streak: { count: 0, lastDate: null }, examRuns: state.examRuns || {} }; save(state); }   // Prüfungsversuche bleiben erhalten

  // ---------- sincronización con Supabase (cuenta real, no DEMO_MODE) ----------
  // Motivo: en localStorage puro, el progreso queda atado a un solo navegador/
  // dispositivo. Un alumno que entra desde el celular un día y la compu al otro
  // (o borra datos del navegador) ve sus ejercicios como "no hechos" aunque los
  // haya resuelto — es la limitación que reportó un usuario real. Con cuenta
  // real de Supabase, el progreso se guarda también en la tabla `user_progress`
  // (una fila por usuario+ejercicio) y se descarga al iniciar sesión, así viaja
  // con la cuenta y no con el navegador. Ver ARCHITECTURE.md para el SQL de la
  // tabla. Mientras DEMO_MODE sea true (sin Supabase real conectado), estas
  // funciones no hacen nada y todo sigue funcionando solo con localStorage.
  let remoteUser = null;

  function setUser(user) { remoteUser = user; }

  async function syncFromRemote() {
    if (!remoteUser) return;
    if (!window.APP_CONFIG || window.APP_CONFIG.DEMO_MODE) return;
    if (!window.Auth || !window.Auth.getClient) return;
    try {
      const client = window.Auth.getClient();
      const { data, error } = await client
        .from('user_progress')
        .select('exercise_id, correct, total, pct, completed_at')
        .eq('user_id', remoteUser.id);
      if (error || !data) return;
      let changed = false;
      data.forEach(row => {
        if (typeof row.exercise_id === 'string' && row.exercise_id.indexOf('xm:') === 0) {   // Prüfungsversuch (digital), kein Ergebnis einer Übung
          const k = row.exercise_id.slice(3), mine = (state.examRuns[remoteUser.id] = state.examRuns[remoteUser.id] || {});
          if (!mine[k]) { mine[k] = row.completed_at || new Date().toISOString(); changed = true; }
          return;
        }
        const local = state.completed[row.exercise_id];
        const isBetter = !local || row.pct > local.pct
          || (row.pct === local.pct && new Date(row.completed_at) > new Date(local.at));
        if (isBetter) {
          const keep = local ? { box: local.box, due: local.due, last: local.last, tries: local.tries, meta: local.meta } : {};   // lokaler Wiederholungsplan bleibt erhalten
          state.completed[row.exercise_id] = Object.assign({ correct: row.correct, total: row.total, pct: row.pct, at: row.completed_at }, Object.fromEntries(Object.entries(keep).filter(([, v]) => v != null)));
          changed = true;
        }
      });
      if (changed) save(state);
    } catch (e) {
      // Sin conexión o Supabase no disponible: seguimos con lo que haya en localStorage.
    }
  }

  async function pushExamRunToRemote(userId, key, at) {
    if (!remoteUser || remoteUser.id !== userId) return;
    if (!window.APP_CONFIG || window.APP_CONFIG.DEMO_MODE) return;
    if (!window.Auth || !window.Auth.getClient) return;
    try {
      await window.Auth.getClient().from('user_progress').upsert({ user_id: userId, exercise_id: 'xm:' + key, correct: 1, total: 1, pct: 100, completed_at: at });
    } catch (e) { /* bleibt lokal gespeichert */ }
  }

  async function pushToRemote(id, entry) {
    if (!remoteUser) return;
    if (!window.APP_CONFIG || window.APP_CONFIG.DEMO_MODE) return;
    if (!window.Auth || !window.Auth.getClient) return;
    try {
      const client = window.Auth.getClient();
      await client.from('user_progress').upsert({
        user_id: remoteUser.id,
        exercise_id: id,
        correct: entry.correct,
        total: entry.total,
        pct: entry.pct,
        completed_at: entry.at,
      });
    } catch (e) {
      // Si falla el push, el dato ya quedó guardado en localStorage; se reintenta
      // en el próximo syncFromRemote/recordGraded de esta sesión u otra.
    }
  }

  return {
    isCompleted, getResult, recordGraded, recordGameXp, getLog: () => (state.log || []).slice(), reviewQueue, reviewDueCount, addReviewSeeds,
    getStempiStamps, getStampsForModule, isExerciseStamped,
    getStempiStars, getStarsForModule, getStarsForExercise, getGermanGrade,
    getXpSummary, getLevelInfo, hasProfile, getLevelReadiness, getReadyLevels, recordMockPass, getModuleStats, getNextFocus,
    getStreak, practicedToday, getWeekStreak,
    limitFor, getQuota, recordOpen, isDevUnlimited, setDevUnlimited,
    hasExamRun, recordExamRun,
    isUnlocked, previousOf, levelSummary,
    reset, setUser, syncFromRemote
  };
})();
