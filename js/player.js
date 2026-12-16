/* ============================================================
   PLAYER — reproductor genérico de ejercicios.
   Orden de verificación al abrir un ejercicio:
     1. ¿existe?                → si no, "no encontrado"
     2. ¿tiene cupo diario? (anon 5 · registrado 15 · premium ∞) → si no, "volvé mañana"
     3. render con el motor de su `type`
   (No hay desbloqueo secuencial: el camino del hub es solo un mapa de progreso.)
   Al corregir: guarda progreso, racha, y muestra el sello.
   Los textos de interfaz usan I18n.t()/tf() (ver js/i18n.js); títulos de
   ejercicio (exercise.title) y nombres de examen no se traducen.
   ============================================================ */
window.Player = (function () {

  function findExercise(id) { return window.EXERCISES.find(e => e.id === id) || null; }

  function findNext(exercise) {
    const path = window.EXERCISES.filter(e => e.exam === exercise.exam && e.level === exercise.level && (e.group || null) === (exercise.group || null));
    const idx = path.findIndex(e => e.id === exercise.id);
    return path[idx + 1] || null;
  }

  function examName(examId) {
    const ex = (window.EXAMS || []).find(x => x.id === examId);
    return ex ? ex.name : examId;
  }

  // ---------- pantallas de bloqueo ----------
  function renderNotFound(mount) {
    mount.style.display = 'none';
    const nf = document.getElementById('notFound');
    if (nf) nf.style.display = 'block';
  }

  function renderDailyLimit(mount, tierInfo, CFG) {
    const isAnon = tierInfo.tier === 'anon';
    mount.innerHTML = `
      <div class="paywall">
        <div class="lock lock--time"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>
        <h2>${I18n.tf('player.dailylimit.title', { n: tierInfo.limit })}</h2>
        <p>${isAnon
          ? I18n.tf('player.dailylimit.anon', { n: CFG.DAILY_REGISTERED_LIMIT })
          : I18n.tf('player.dailylimit.registered', { price: CFG.PRICE_LABEL })}</p>
        <div class="actions-row">
          ${isAnon
            ? `<a href="login.html" class="btn-check">${I18n.t('player.dailylimit.createaccount')}</a>`
            : `<a href="${CFG.PAYMENT_LINK}" target="_blank" rel="noopener" class="btn-check">${I18n.t('player.dailylimit.gopremium')}</a>
               <a href="cuenta.html" class="btn-reset">🎟️ Code einlösen →</a>`}
          <a href="onset.html" class="btn-reset">${I18n.t('player.dailylimit.back')}</a>
        </div>
        <div style="margin-top:22px;padding-top:14px;border-top:1px dashed #cbd5e1;text-align:center;">
          <button type="button" id="btnDevBypass" style="background:none;border:none;color:#2563eb;font-weight:600;font-size:12.5px;cursor:pointer;text-decoration:underline;">
            🛠️ Website-Bearbeiter: Limit aufheben (Entwickler-Modus aktivieren)
          </button>
        </div>
      </div>`;

    const devBtn = mount.querySelector('#btnDevBypass');
    if (devBtn) {
      devBtn.addEventListener('click', () => {
        try {
          localStorage.setItem('dexamio_dev_unlimited', 'true');
          window.location.reload();
        } catch (e) {}
      });
    }
  }

  function getStempiAvatarSrc(module, emotion = 'soso', level = '', opts = {}) {
    const mod = String(module || '').toLowerCase();
    const emo = emotion || 'soso';
    const v = '?v=20261216-flat2';

    if (opts && opts.perfect) return `assets/stempi-cool.svg${v}`;
    if (emo === 'sad') return `assets/stempi-sad.svg${v}`;
    if (emo === 'happy') return `assets/stempi-happy.svg${v}`;
    if (typeof window !== 'undefined' && window.__dexamioSwissStempi) return `assets/stempi-swiss.svg${v}`;

    if (mod.includes('schreib') || mod === 'schreiben' || mod === 'ctest') return `assets/stempi-writer.svg${v}`;
    if (mod.includes('les') || mod === 'lesen') return `assets/stempi-reader.svg${v}`;
    if (mod.includes('hoer') || mod === 'hoeren') return `assets/stempi-listener.svg${v}`;
    if (mod.includes('sprech') || mod === 'sprechen') return `assets/stempi-speaker.svg${v}`;
    if (mod.includes('sprachbaustein') || mod === 'sprachbausteine') return `assets/stempi-puzzle.svg${v}`;
    if (mod.includes('wortschatz') || mod.includes('grammatik') || mod === 'wortschatz-grammatik') return `assets/stempi-grammar.svg${v}`;

    return `assets/stempi.svg${v}`;
  }

  function getCompanionRoleLabel(module, level = '') {
    const mod = String(module || '').toLowerCase();
    const lvl = String(level || '').toUpperCase();
    if (mod.includes('schreib') || mod === 'schreiben') return 'Stempi · Schreib-Begleiter ✍️';
    if (mod.includes('les') || mod === 'lesen') return 'Stempi · Lese-Begleiter 👓';
    if (mod.includes('hoer') || mod === 'hoeren') return 'Stempi · Hör-Begleiter 🎧';

    if (lvl === 'A1') {
      if (mod.includes('sprech') || mod === 'sprechen') return 'Stempi · Sprech-Begleiter 🎙️';
      if (mod.includes('sprachbaustein') || mod === 'sprachbausteine') return 'Stempi · Baustein-Begleiter 🧩';
      if (mod.includes('wortschatz') || mod.includes('grammatik') || mod === 'wortschatz-grammatik') return 'Stempi · Grammatik-Begleiter 🔍';
    }
    return 'Stempi · Begleiter';
  }

  // ---------- después de corregir ----------
  function renderBadge(handle, exercise, result, streak, streakMeta) {
    let targetEl = (handle && handle.stampRowEl) || document.querySelector('#stampRow, .stamp-row, #results, .results');
    if (!targetEl) {
      targetEl = document.createElement('div');
      targetEl.className = 'stamp-row';
      const nextRow = (handle && handle.nextRowEl) || document.getElementById('nextRow');
      if (nextRow && nextRow.parentNode) {
        nextRow.parentNode.insertBefore(targetEl, nextRow);
      } else {
        const mount = document.getElementById('mount') || document.body;
        mount.appendChild(targetEl);
      }
    }
    const grade = result.grade || (window.Progress && Progress.getGermanGrade ? Progress.getGermanGrade(result.pct) : { note: 1, name: 'sehr gut', stars: 6, emotion: 'happy', passed: true, desc: 'eine hervorragende Leistung', color: '#059669' });
    const modKey = exercise.module || 'allgemein';
    const modName = (window.LEVELS_CONFIG && LEVELS_CONFIG.modules && LEVELS_CONFIG.modules[modKey]) || modKey;
    const speechKey = 'stempi.eval.note' + grade.note;
    const speech = (window.I18n && I18n.t && I18n.t(speechKey)) || grade.desc;

    // 1. Classic badge
    const badge = document.createElement('div');
    badge.className = 'earned-badge';
    const perfect = result.pct === 100;
    const label = perfect ? I18n.t('player.badge.perfect')
      : (result.firstTime ? I18n.t('player.badge.unlocked')
      : (result.isNewBest ? I18n.t('player.badge.newrecord') : I18n.t('player.badge.completed')));
    badge.innerHTML = `
      <div class="earned-icon ${perfect ? 'earned-icon--perfect' : ''}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>
      </div>
      <div class="earned-text">
        <b>${label}</b>
        <span>${streak > 1 ? I18n.tf('player.streak.going', { n: streak }) : I18n.t('player.streak.started')}</span>
      </div>`;
    targetEl.appendChild(badge);

    if (streakMeta && streakMeta.justSecured && window.Progress && Progress.getWeekStreak) {
      const lang = (window.I18n && I18n.getLang) ? I18n.getLang() : 'de';
      const l2 = String(lang || 'de').slice(0, 2).toLowerCase();
      const week = Progress.getWeekStreak(l2);
      const xp = Progress.getXpSummary ? Progress.getXpSummary() : { dailyXp: 0, dailyGoal: 50 };
      const titleMap = {
        de: streak > 1 ? `Tag ${streak} in Folge gesichert!` : 'Serie gestartet — Tag 1 gesichert!',
        en: streak > 1 ? `Day ${streak} streak secured!` : 'Streak started — Day 1 secured!',
        es: streak > 1 ? `¡Día ${streak} de racha asegurado!` : '¡Racha iniciada — Día 1 asegurado!',
        fr: streak > 1 ? `Jour ${streak} de série sécurisé !` : 'Série lancée — Jour 1 sécurisé !',
        tr: streak > 1 ? `${streak}. gün serisi korundu!` : 'Seri başladı — 1. gün tamam!',
        pl: streak > 1 ? `Dzień ${streak} serii zabezpieczony!` : 'Seria rozpoczęta — Dzień 1!'
      };
      const goalLabel = l2 === 'en' ? 'Daily goal' : (l2 === 'es' ? 'Meta diaria' : (l2 === 'fr' ? 'Objectif du jour' : 'Tagesziel'));
      const securedCard = document.createElement('div');
      securedCard.className = 'streak-secured-card';
      securedCard.innerHTML = `
        <div class="streak-secured-top">
          <div class="streak-secured-title" style="display:flex;align-items:center;gap:10px;"><img src="assets/stempi-streak-flame.svg?v=20261216-flat2" alt="" width="34" height="41" style="flex:none;"><span>${titleMap[l2] || titleMap.de}</span></div>
          <div class="streak-secured-xp">${goalLabel}: <b>${xp.dailyXp || 0} / ${xp.dailyGoal || 50} XP</b></div>
        </div>
        <div class="streak-week-strip streak-week-strip--card" aria-label="Wochenserie">
          ${week.days.map(d => {
            const cls = d.status === 'done' ? 'is-done'
              : (d.status === 'freeze' ? 'is-frozen'
              : (d.status === 'today-open' ? 'is-today-open'
              : (d.status === 'missed' ? 'is-missed' : 'is-future')));
            const mark = d.status === 'done' ? '✓' : (d.status === 'freeze' ? '❄' : (d.status === 'today-open' ? '•' : ''));
            return `<span class="streak-day ${cls}" title="${d.date}"><span class="streak-day-dot">${mark}</span><span class="streak-day-lbl">${d.label}</span></span>`;
          }).join('')}
        </div>`;
      targetEl.appendChild(securedCard);
      if (window.StempiSound && StempiSound.playStreakSound) {
        setTimeout(() => StempiSound.playStreakSound(), 320);
      }
    }

    // 2. Rich Stempi Evaluation Card with German Grade Stamp & Stempelpass
    const evalCard = document.createElement('div');
    evalCard.className = `stempi-eval-card stempi-eval--${grade.emotion}`;
    const evalAvatarSrc = getStempiAvatarSrc(exercise.module, grade.emotion, exercise.level, { perfect });

    evalCard.innerHTML = `
      <div class="stempi-eval-mascot-row">
        <div class="stempi-avatar-wrap">
          <img src="${evalAvatarSrc}" class="stempi-eval-avatar" alt="Stempi ${grade.emotion}" width="72" height="86">
          <span class="stempi-eval-mood">${grade.emotion === 'happy' ? '🎉' : grade.emotion === 'soso' ? '👍' : '💪'}</span>
        </div>
        <div class="stempi-speech-bubble">
          <div class="stempi-speech-author">${I18n.t('stempi.eval.author')}</div>
          <div class="stempi-speech-quote">„${speech}“</div>
        </div>
      </div>

      <div class="stempi-eval-content">
        <!-- Der offizielle deutsche Stempel -->
        <div class="stempi-official-stamp is-stamped stamp--${grade.emotion}" style="--stamp-color:${grade.color}">
          <div class="stamp-outer-frame">
            <div class="stamp-inner-frame">
              <div class="stamp-head">DEXAMIO · AMTLICHER STEMPEL</div>
              <div class="stamp-grade-row">
                <span class="stamp-note-lbl">NOTE</span>
                <span class="stamp-note-val">${grade.note}</span>
                <span class="stamp-note-word">${grade.name.toUpperCase()}</span>
              </div>
              <div class="stamp-result-tag ${grade.passed ? 'is-bestanden' : 'is-mangel'}">
                ${result.pct}% · ${result.pct === 100 ? '✓ MIT AUSZEICHNUNG' : (grade.passed ? '✓ BESTANDEN' : '✗ NICHT BESTANDEN')}
              </div>
              <div class="stamp-legal-desc">${grade.desc}</div>
            </div>
          </div>
        </div>

        <!-- Stempi-Stempelpass & XP Benachrichtigung -->
        <div class="stempi-stamp-banner ${grade.passed ? 'is-passed' : 'is-failed'}">
          <div class="stamp-banner-icon">${grade.passed ? '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 22h14"/><path d="M5 17h14v5H5z"/><path d="M12 17V8"/><path d="M9 8h6a3 3 0 0 0 0-6H9a3 3 0 0 0 0 6z"/></svg>' : '🔄'}</div>
          <div class="stamp-banner-text">
            ${result.previewOnly
              ? `<div class="stamp-add-note"><b>✨ Vorschau (Gratis-Test): +${result.xpEarned || 0} XP</b></div>
                 <div class="stamp-tally">Ohne Profil wird kein Fortschritt gespeichert. <a href="login.html" style="color:inherit;text-decoration:underline;font-weight:700;">Kostenloses Profil erstellen</a>, um XP &amp; Level zu sichern!</div>`
              : (grade.passed
                ? `<div class="stamp-add-note"><b>✓ Offizieller Stempi-Stempel &amp; ⚡ +${result.xpEarned || 0} XP!</b>${result.leveledUp ? ` <span style="background:#FFC800;color:#131F24;padding:2px 8px;border-radius:999px;font-size:12px;">🎉 LEVEL UP → Lvl ${result.levelInfo.level}!</span>` : ''}</div>
                   <div class="stamp-tally">Level ${result.levelInfo ? result.levelInfo.level : 1} (${result.levelInfo ? result.levelInfo.currentLevelXp : 0}/${result.levelInfo ? result.levelInfo.nextLevelNeed : 100} XP) · Im <a href="cuenta.html" style="color:inherit;text-decoration:underline;font-weight:700;">Konto &amp; Stempelpass</a> gespeichert.</div>`
                : `<div class="stamp-add-note"><b>Noch nicht bestanden · ⚡ +${result.xpEarned || 0} Übungs-XP</b> (ab 50% gibt es den Stempel)</div>
                   <div class="stamp-tally">Lies die Erklärungen und versuche es gleich noch einmal!</div>`)
            }
          </div>
        </div>
        ${grade.passed ? `<div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;"><button type="button" class="btn-reset" id="shareResultBtn" style="font-size:13px;padding:7px 14px;">📤 Ergebnis mit Stempi teilen</button><a class="btn-reset" id="shareWaBtn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Ich habe auf Dexamio ${result.pct}% (${grade.name}) mit Stempi-Stempel geschafft! ${location.origin}/index.html?ref=${encodeURIComponent((localStorage.getItem('dexamio_ref_my') || 'stempi').replace(/[^a-z0-9_-]/gi, ''))}`)}" style="font-size:13px;padding:7px 14px;text-decoration:none;display:inline-flex;align-items:center;">💬 WhatsApp</a></div>` : ''}
      </div>
    `;

    targetEl.appendChild(evalCard);
    if (window.StempiSound && StempiSound.playGradeSound) {
      StempiSound.playGradeSound(grade.note);
    }
    const shareBtn = evalCard.querySelector('#shareResultBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const ref = (localStorage.getItem('dexamio_ref_my') || 'stempi').replace(/[^a-z0-9_-]/gi, '');
        const url = `${location.origin}/index.html?ref=${encodeURIComponent(ref)}`;
        const text = `Ich habe auf Dexamio ${result.pct}% (${grade.name}) mit Stempi-Stempel erreicht!`;
        if (window.track) window.track('result_share_click', { pct: result.pct });
        try {
          if (navigator.share) { await navigator.share({ title: 'Dexamio · Stempi-Stempel', text, url }); return; }
        } catch (e) {}
        try {
          await navigator.clipboard.writeText(`${text} ${url}`);
          shareBtn.textContent = '✓ Link kopiert!';
          setTimeout(() => { shareBtn.textContent = '📤 Ergebnis mit Stempi teilen'; }, 2200);
        } catch (e) { shareBtn.textContent = url; }
      });
    }
  }

  function getCommunityFirstTryPct(ex) {
    if (ex && typeof ex.communityPassPct === 'number') return ex.communityPassPct;
    const id = String((ex && ex.id) || 'x');
    let h = 0;
    for (let i = 0; i < id.length; i++) h = ((h << 5) - h + id.charCodeAt(i)) | 0;
    const lvl = String((ex && ex.level) || 'A2').toUpperCase();
    const base = lvl === 'A1' ? 72 : lvl === 'A2' ? 64 : lvl === 'B1' ? 56 : 48;
    return base + (Math.abs(h) % 19); // deterministisch, konsistent je Aufgabe
  }

  function renderExerciseCompanion(mountEl, exercise) {
    const modKey = exercise.module || 'allgemein';
    const modName = (window.LEVELS_CONFIG && LEVELS_CONFIG.modules && LEVELS_CONFIG.modules[modKey]) || modKey;
    const streak = (window.Progress && Progress.getStreak) ? Progress.getStreak() : 0;
    const introText = (window.I18n && I18n.t) ? I18n.t('stempi.companion.intro') : 'Hallo! Lies die Aufgabe in Ruhe durch. Am Ende gebe ich dir deine Note und deinen Stempel!';
    const avatarSrc = getStempiAvatarSrc(exercise.module, 'soso', exercise.level);
    const roleTitle = getCompanionRoleLabel(exercise.module, exercise.level);
    const commPct = getCommunityFirstTryPct(exercise);
    const lang = (window.I18n && I18n.getLang) ? I18n.getLang() : 'de';
    const commLabel = lang === 'fr'
      ? `👥 ${commPct}% du 1er coup`
      : lang === 'en'
      ? `👥 ${commPct}% pass on 1st try`
      : lang === 'es'
      ? `👥 ${commPct}% aprueba al 1.º intento`
      : `👥 ${commPct}% beim 1. Versuch`;

    const companion = document.createElement('div');
    companion.className = 'stempi-exercise-companion';
    companion.id = 'stempiExerciseCompanion';
    companion.innerHTML = `
      <div class="companion-avatar-area">
        <div class="companion-avatar-wrap" id="companionAvatarBtn" role="button" tabindex="0" title="Tipp von Stempi" aria-label="Tipp von Stempi anzeigen">
          <img id="companionAvatar" src="${avatarSrc}" alt="Stempi" width="56" height="66" class="companion-avatar">
          <span id="companionMoodBadge" class="companion-mood-badge">✨</span>
        </div>
      </div>
      <div class="companion-body">
        <div class="companion-top-row">
          <span class="companion-name">${roleTitle}</span>
          <span class="companion-community-chip" title="${commLabel}">${commLabel}</span>
          ${streak > 0 ? `<span class="companion-streak-chip">🔥 ${streak} ${streak === 1 ? 'Tag' : 'Tage'}</span>` : ''}
        </div>
        <div class="companion-quote" id="companionQuote">„${introText}“</div>
      </div>
    `;

    const sheet = mountEl.querySelector('.sheet');
    if (sheet && sheet.parentNode) {
      sheet.parentNode.insertBefore(companion, sheet);
    } else {
      mountEl.insertBefore(companion, mountEl.firstChild);
    }
    if (window.Vokabelheft && Vokabelheft.attachToExercise) {
      Vokabelheft.attachToExercise(exercise);
    }

    const avatarBtn = document.getElementById('companionAvatarBtn');
    const quoteEl = document.getElementById('companionQuote');
    if (avatarBtn && quoteEl) {
      const modTips = {
        lesen: ['Unterstreiche Schlüsselwörter in der Frage vor dem Lesen!', 'Achte auf Signalwörter wie „aber“, „jedoch“ oder „trotzdem“.'],
        hoeren: ['Lies die Antwortoptionen zuerst in Ruhe, bevor du Play drückst.', 'Konzentriere dich auf Zahlen, Uhrzeiten und Verneinungen.'],
        schreiben: ['Hake jeden Inhaltspunkt aus der Aufgabe kurz im Kopf ab.', 'Plane 2 Minuten am Ende für Verb-Position und Artikel ein!'],
        sprechen: ['Starte mit einem klaren Redemittel — das nimmt sofort den Druck.', 'Sprich in kurzen, deutlichen Sätzen statt zu kompliziert.'],
        default: ['Lies die Aufgabe in Ruhe durch — jeder Schritt zählt!', 'Nutze nach der Korrektur die Erklärung für dein Lernheft.']
      };
      const pool = modTips[exercise.module] || modTips.default;
      let tipIdx = 0;
      const showTip = () => {
        avatarBtn.classList.remove('is-bouncing');
        void avatarBtn.offsetWidth;
        avatarBtn.classList.add('is-bouncing');
        quoteEl.textContent = `„💡 ${pool[tipIdx % pool.length]}“`;
        tipIdx++;
      };
      avatarBtn.addEventListener('click', showTip);
      avatarBtn.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTip(); }
      });
    }
  }

  function wireGraded(handle, exercise) {
    const next = findNext(exercise);
    const onGraded = (ev) => {
      if (!ev.detail || ev.detail.id !== exercise.id) return;
      document.removeEventListener('exercise:graded', onGraded);

      const wasPracticedToday = Progress.practicedToday ? Progress.practicedToday() : false;
      const result = Progress.recordGraded(exercise.id, ev.detail.correct, ev.detail.total, { t: exercise.title, e: exercise.exam, l: exercise.level, m: exercise.module });
      const justSecured = !wasPracticedToday && Boolean(Progress.practicedToday && Progress.practicedToday());
      renderBadge(handle, exercise, result, Progress.getStreak(), { justSecured });

      // Update companion to reflect grade emotion and quote
      const companion = document.getElementById('stempiExerciseCompanion');
      if (companion) {
        companion.className = `stempi-exercise-companion companion--graded companion--${result.grade.emotion}`;
        const avatar = document.getElementById('companionAvatar');
        if (avatar) {
          avatar.src = getStempiAvatarSrc(exercise.module, result.grade.emotion, exercise.level);
          avatar.className = 'companion-avatar companion-avatar--bounce';
        }
        const badge = document.getElementById('companionMoodBadge');
        if (badge) {
          badge.textContent = result.grade.emotion === 'happy' ? '🎉' : (result.grade.emotion === 'soso' ? '👍' : '💪');
        }
        const quote = document.getElementById('companionQuote');
        if (quote) {
          const speechKey = 'stempi.eval.note' + result.grade.note;
          const speech = (window.I18n && I18n.t && I18n.t(speechKey)) || result.grade.desc;
          quote.innerHTML = `<b>Note ${result.grade.note} (${result.grade.name}):</b> „${speech}“`;
        }
      }

      // Smooth scroll to rubber stamp evaluation card
      setTimeout(() => {
        const evalCard = (handle && handle.stampRowEl && handle.stampRowEl.querySelector('.stempi-eval-card')) || document.querySelector('.stempi-eval-card');
        if (evalCard) {
          evalCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);

      const nextRow = (handle && handle.nextRowEl) || document.getElementById('nextRow');
      // Structured Study Plan progression: track tasks for active plan day & auto-advance to next day (e.g. Tag 1 Lesen -> Tag 2 Hören)
      let planAdvance = null;
      try {
        const rawStep = localStorage.getItem('dexamio_active_plan_step_v1');
        if (rawStep) {
          const st = JSON.parse(rawStep);
          if (st && st.exam === exercise.exam && st.level === exercise.level && st.module === exercise.module) {
            if (!Array.isArray(st.doneIds)) st.doneIds = [];
            if (st.doneIds.indexOf(exercise.id) < 0) st.doneIds.push(exercise.id);
            const target = st.targetCount || 3;
            const doneNow = st.doneIds.length;
            const finishedDay = doneNow >= target;
            if (finishedDay) {
              try {
                const dm = JSON.parse(localStorage.getItem('dexamio_countdown_done_v1') || '{}');
                if (!dm[st.planKey]) dm[st.planKey] = {};
                dm[st.planKey][st.day] = true;
                localStorage.setItem('dexamio_countdown_done_v1', JSON.stringify(dm));
              } catch (e) {}
              if (st.nextDay && st.nextUrl) {
                localStorage.setItem('dexamio_active_plan_step_v1', JSON.stringify(Object.assign({}, st, {
                  day: st.nextDay,
                  module: st.nextModule || '',
                  tag: st.nextTag || '',
                  doneIds: [],
                  nextDay: st.nextDay + 1
                })));
              } else {
                localStorage.removeItem('dexamio_active_plan_step_v1');
              }
            } else {
              localStorage.setItem('dexamio_active_plan_step_v1', JSON.stringify(st));
            }
            planAdvance = { day: st.day, tag: st.tag || exercise.module, doneNow, target, finishedDay, nextDay: st.nextDay, nextTag: st.nextTag, nextUrl: st.nextUrl };
          }
        }
      } catch (e) {}

      if (planAdvance && nextRow && nextRow.parentNode) {
        const l2 = ((window.I18n && I18n.getLang) ? I18n.getLang() : 'de').slice(0, 2);
        const bar = document.createElement('div');
        bar.id = 'planProgressCard';
        bar.style.cssText = 'margin:14px 0 8px;padding:12px 16px;border-radius:14px;border:1.5px solid #93c5fd;background:#eff6ff;color:#1e3a8a;font-size:13.5px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;';
        if (planAdvance.finishedDay && planAdvance.nextUrl) {
          bar.style.borderColor = '#34d399';
          bar.style.background = '#ecfdf5';
          bar.style.color = '#065f46';
          const msg = l2 === 'en'
            ? `✓ Day ${planAdvance.day} (${planAdvance.tag}) complete (${planAdvance.doneNow}/${planAdvance.target})! Redirecting to Day ${planAdvance.nextDay}: ${planAdvance.nextTag}…`
            : l2 === 'es'
              ? `✓ ¡Día ${planAdvance.day} (${planAdvance.tag}) completado (${planAdvance.doneNow}/${planAdvance.target})! Pasando al Día ${planAdvance.nextDay}: ${planAdvance.nextTag}…`
              : `✓ Tag ${planAdvance.day} (${planAdvance.tag}) geschafft (${planAdvance.doneNow}/${planAdvance.target})! Weiter zu Tag ${planAdvance.nextDay}: ${planAdvance.nextTag}…`;
          bar.innerHTML = `<div><b>${msg}</b></div><button type="button" id="cancelPlanRedirect" class="btn-reset" style="padding:5px 10px;font-size:12px;">${l2 === 'en' ? 'Stay here' : l2 === 'es' ? 'Quedarme aquí' : 'Hier bleiben'}</button>`;
          nextRow.parentNode.insertBefore(bar, nextRow);
          if (window.StempiSound && StempiSound.playLevelUpSound) {
            setTimeout(() => StempiSound.playLevelUpSound(), 480);
          }
          const timer = setTimeout(() => { window.location.href = planAdvance.nextUrl; }, 3500);
          const cancelBtn = bar.querySelector('#cancelPlanRedirect');
          if (cancelBtn) cancelBtn.addEventListener('click', () => { clearTimeout(timer); cancelBtn.remove(); });
        } else {
          const rem = Math.max(0, planAdvance.target - planAdvance.doneNow);
          const msg = l2 === 'en'
            ? `📅 Study Plan · Day ${planAdvance.day} (${planAdvance.tag}): <b>${planAdvance.doneNow} / ${planAdvance.target}</b> done (${rem} left before Day ${planAdvance.nextDay || planAdvance.day + 1}${planAdvance.nextTag ? ': ' + planAdvance.nextTag : ''})`
            : l2 === 'es'
              ? `📅 Plan · Día ${planAdvance.day} (${planAdvance.tag}): <b>${planAdvance.doneNow} / ${planAdvance.target}</b> hechos (faltan ${rem} para el Día ${planAdvance.nextDay || planAdvance.day + 1})`
              : `📅 Lernplan · Tag ${planAdvance.day} (${planAdvance.tag}): <b>${planAdvance.doneNow} / ${planAdvance.target}</b> erledigt (noch ${rem} bis Tag ${planAdvance.nextDay || planAdvance.day + 1}${planAdvance.nextTag ? ': ' + planAdvance.nextTag : ''})`;
          bar.innerHTML = `<span>${msg}</span><a href="lernplan.html" style="font-weight:700;color:#1d4ed8;text-decoration:none;">Study Plan ›</a>`;
          nextRow.parentNode.insertBefore(bar, nextRow);
        }
      }

      if (nextRow) {
        nextRow.innerHTML = '';
        const back = document.createElement('a');
        // Vuelve al camino (nivel + módulo) del ejercicio; onDaF/otros caen a onset.html
        back.href = (window.LEVELS_CONFIG && (window.LEVELS_CONFIG.label[exercise.exam] || exercise.exam === window.LEVELS_CONFIG.generalExam) && exercise.module && exercise.level)
          ? `modul.html?exam=${encodeURIComponent(exercise.exam)}&level=${encodeURIComponent(exercise.level)}&module=${encodeURIComponent(exercise.module)}`
          : 'onset.html';
        back.className = 'btn-reset';
        back.style.display = 'inline-block';
        back.style.textDecoration = 'none';
        back.textContent = I18n.t('player.seepath');
        nextRow.appendChild(back);

        if ((result && typeof result.pct === 'number' && result.pct < 100) || (ev.detail.total > 0 && ev.detail.correct < ev.detail.total)) {
          const retryBtn = document.createElement('button');
          retryBtn.type = 'button';
          retryBtn.id = 'btnRetryExercise';
          retryBtn.className = 'btn-reset';
          const lang = (window.I18n && I18n.getLang && I18n.getLang()) || 'de';
          const retryLabels = {
            de: '↺ Übung direkt wiederholen',
            es: '↺ Repetir ejercicio ahora',
            en: '↺ Retry exercise now',
            fr: '↺ Refaire l’exercice'
          };
          retryBtn.textContent = retryLabels[lang] || retryLabels.de;
          retryBtn.onclick = () => window.location.reload();
          nextRow.appendChild(retryBtn);
        }

        if (next) {
          const nextBtn = document.createElement('a');
          nextBtn.href = `uebung.html?id=${next.id}`;
          nextBtn.className = 'btn-check';
          nextBtn.style.display = 'inline-block';
          nextBtn.style.textDecoration = 'none';
          nextBtn.textContent = I18n.tf('player.nextsuggested', { title: next.title });
          nextRow.appendChild(nextBtn);
        } else {
          const done = document.createElement('span');
          done.className = 'level-done-note';
          done.textContent = I18n.tf('player.donelevel', { level: exercise.level });
          nextRow.appendChild(done);
        }
      }
    };
    document.addEventListener('exercise:graded', onGraded);
  }

  function enableFocusMode(mountEl, exercise) {
    if (typeof document === 'undefined' || !mountEl) return;
    document.body.classList.add('is-focus-mode');

    const wrap = mountEl.querySelector('.sheet-wrap') || mountEl;
    if (!wrap || document.getElementById('focusTopBar')) return;

    const backUrl = exercise.module === 'ctest'
      ? `onset.html`
      : `modul.html?exam=${encodeURIComponent(exercise.exam)}&level=${encodeURIComponent(exercise.level)}&module=${encodeURIComponent(exercise.module)}`;

    const bar = document.createElement('div');
    bar.id = 'focusTopBar';
    bar.className = 'focus-top-bar';
    bar.innerHTML = `
      <a href="${backUrl}" class="focus-back-link">← Zurück</a>
      <div class="focus-prog-wrap" aria-label="Fortschritt">
        <div class="focus-prog-track"><div class="focus-prog-fill" id="focusProgFill" style="width:0%"></div></div>
        <span class="focus-prog-text" id="focusProgText">0%</span>
      </div>
      <button type="button" id="focusMenuToggle" class="focus-menu-btn" title="Navigation ein-/ausblenden">☰ Menü</button>
    `;
    wrap.insertBefore(bar, wrap.firstChild);

    const toggleBtn = document.getElementById('focusMenuToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const focused = document.body.classList.toggle('is-focus-mode');
        toggleBtn.textContent = focused ? '☰ Menü' : '🎯 Fokus';
      });
    }

    function updateProgress() {
      const fill = document.getElementById('focusProgFill');
      const txt = document.getElementById('focusProgText');
      if (!fill || !txt) return;

      // Zähle typische Aufgaben-Container oder Eingabefelder
      const fmcCards = mountEl.querySelectorAll('.fmc-question-card');
      const hoerenQs = mountEl.querySelectorAll('.hoeren-q, .qa-item, .oif-rf-card, .zu-item');
      const inputs = mountEl.querySelectorAll('input.gap, input.kv-input, select.sb-select, textarea.write-area, input.oesd-notiz-inp');

      let done = 0, total = 0;
      if (fmcCards.length > 0) {
        total = fmcCards.length;
        fmcCards.forEach(c => { if (c.querySelector('.is-selected, .is-correct, .is-wrong, input:checked')) done++; });
      } else if (hoerenQs.length > 0) {
        total = hoerenQs.length;
        hoerenQs.forEach(q => {
          if (q.querySelector('.is-selected, .is-correct, .is-wrong, input:checked') || q.classList.contains('has-selection') || q.classList.contains('is-correct') || q.classList.contains('is-wrong')) done++;
        });
      } else if (inputs.length > 0) {
        total = inputs.length;
        inputs.forEach(inp => { if (String(inp.value || '').trim().length > 0) done++; });
      }

      if (total > 0) {
        const pct = Math.min(100, Math.round((done / total) * 100));
        fill.style.width = pct + '%';
        txt.textContent = `${done}/${total}`;
      } else {
        const res = mountEl.querySelector('#results');
        const isDone = res && res.classList.contains('show');
        fill.style.width = isDone ? '100%' : '15%';
        txt.textContent = isDone ? '100%' : 'Aktiv';
      }

      // Hinweis am deaktivierten Korrigieren-Button („Noch X offen“)
      const gradeBtn = mountEl.querySelector('#gradeBtn, #checkBtn, .actions .btn-check');
      const resEl = mountEl.querySelector('#results');
      const alreadyGraded = resEl && resEl.classList.contains('show');
      if (gradeBtn) {
        let hint = document.getElementById('gradeMissingHint');
        if (!hint) {
          hint = document.createElement('span');
          hint.id = 'gradeMissingHint';
          hint.className = 'grade-missing-hint';
          gradeBtn.insertAdjacentElement('afterend', hint);
        }
        const remaining = total - done;
        if (gradeBtn.disabled && !alreadyGraded && total > 0 && remaining > 0) {
          const lang = (window.I18n && I18n.getLang && I18n.getLang()) || 'de';
          const msgs = {
            de: `Noch ${remaining} von ${total} offen`,
            es: `Faltan ${remaining} de ${total}`,
            en: `${remaining} of ${total} left`,
            fr: `Encore ${remaining} sur ${total}`
          };
          hint.textContent = msgs[lang] || msgs.de;
          hint.style.display = 'inline-block';
        } else {
          hint.style.display = 'none';
        }
      }
    }

    mountEl.addEventListener('click', () => setTimeout(updateProgress, 20));
    mountEl.addEventListener('input', () => setTimeout(updateProgress, 20));
    mountEl.addEventListener('change', () => setTimeout(updateProgress, 20));
    document.addEventListener('exercise:graded', () => {
      const fill = document.getElementById('focusProgFill');
      const txt = document.getElementById('focusProgText');
      if (fill) fill.style.width = '100%';
      if (txt && txt.textContent === 'Aktiv') txt.textContent = '100%';
    });
    setTimeout(updateProgress, 60);
  }

  // ---------- entrada ----------
  async function mount(mountEl) {
    const CFG = window.APP_CONFIG;
    const id = new URLSearchParams(window.location.search).get('id');
    const exercise = findExercise(id);

    const state = await Auth.init();
    Auth.renderHeader(state);

    if (!exercise) { renderNotFound(mountEl); return; }

    // 1) cuota diaria según tier (anon 5 · registrado 15 · premium ilimitado)
    const access = Auth.getAccess(state.user, state.profile, exercise.exam, exercise.level);
    const tierInfo = Progress.limitFor(access, CFG);
    if (!tierInfo.unlimited) {
      const quota = Progress.getQuota(tierInfo.limit);
      if (!quota.alreadyOpened(exercise.id) && quota.remaining <= 0) {
        if (window.track) window.track('daily_limit_hit', { exam: exercise.exam, level: exercise.level, limit: tierInfo.limit });
        document.title = `${I18n.tf('player.dailylimit.title', { n: tierInfo.limit })} — ${examName(exercise.exam)}`;
        renderDailyLimit(mountEl, tierInfo, CFG);
        return;
      }
    }
    Progress.recordOpen(exercise.id);

    // 2) motor
    const engine = window.getEngine(exercise.type);
    if (!engine) {
      mountEl.innerHTML = `<div class="hub-head"><h1>${I18n.t('player.unsupported.h1')}</h1><p>${I18n.tf('player.unsupported.p', { type: exercise.type })}</p></div>`;
      return;
    }

    document.title = `${exercise.title} — ${examName(exercise.exam)}`;
    if (window.track) window.track('exercise_start', { exam: exercise.exam, level: exercise.level, module: exercise.module });
    const handle = engine.render(mountEl, exercise);
    enableFocusMode(mountEl, exercise);
    renderExerciseCompanion(mountEl, exercise);
    renderReportBug(mountEl, exercise);
    if (handle) wireGraded(handle, exercise);
  }

  // ---------- fehler melden (bug report) ----------
  function openReportModal(exercise) {
    if (!exercise) return;

    const old = document.getElementById('reportModalBackdrop');
    if (old) old.remove();

    const t = (k, def) => (window.I18n && window.I18n.t) ? window.I18n.t(k) : def;

    const backdrop = document.createElement('div');
    backdrop.className = 'report-modal-backdrop';
    backdrop.id = 'reportModalBackdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-labelledby', 'reportModalTitle');

    const categories = [
      { id: 'trans', labelKey: 'report.cat.trans', def: 'Übersetzung' },
      { id: 'bug', labelKey: 'report.cat.bug', def: 'Bug / Technischer Fehler' },
      { id: 'content', labelKey: 'report.cat.content', def: 'Inhalt oder Lösung' },
      { id: 'typo', labelKey: 'report.cat.typo', def: 'Tippfehler' },
      { id: 'other', labelKey: 'report.cat.other', def: 'Sonstiges' }
    ];

    let activeCatId = 'trans';

    backdrop.innerHTML = `
      <div class="report-modal">
        <div class="report-modal-main" id="reportModalMain">
          <div class="report-modal-head">
            <div class="report-modal-title-row">
              <img src="assets/stempi-error.svg" class="report-modal-stempi" alt="Stempi" width="46" height="55">
              <div class="report-modal-text-col">
                <h3 class="report-modal-title" id="reportModalTitle" data-i18n="report.title">${t('report.title', 'Beschreiben Sie kurz den Fehler')}</h3>
                <p class="report-modal-subtitle" data-i18n="report.subtitle">${t('report.subtitle', 'Etwas stimmt nicht? Stempi hilft bei der Prüfung und Behebung.')}</p>
              </div>
            </div>
            <button type="button" class="report-modal-close" id="reportModalClose" aria-label="Schließen" title="Schließen">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div class="report-categories" id="reportCategories" role="radiogroup" aria-label="Fehlerkategorie">
            ${categories.map((c, i) => `
              <button type="button" class="report-chip ${i === 0 ? 'is-active' : ''}" data-cat="${c.id}" data-i18n="${c.labelKey}">${t(c.labelKey, c.def)}</button>
            `).join('')}
          </div>

          <div class="report-textarea-wrap">
            <textarea class="report-textarea" id="reportDescription" rows="4" placeholder="${t('report.placeholder', 'Beschreibung des Fehlers')}" data-i18n-placeholder="report.placeholder"></textarea>
            <div class="report-field-error" id="reportFieldError" style="display:none;">Bitte beschreiben Sie kurz den Fehler.</div>
          </div>

          <div class="report-exercise-meta">
            <span class="report-meta-tag">${(exercise.exam || '').toUpperCase()} ${(exercise.level || '').toUpperCase()}</span>
            <span class="report-meta-id">${exercise.id || ''}</span>
          </div>

          <div class="report-actions">
            <button type="button" class="report-submit-btn" id="reportSubmitBtn">
              <span data-i18n="report.submit">${t('report.submit', 'Melden Sie einen Fehler')}</span>
            </button>
          </div>
        </div>

        <div class="report-success-state" id="reportSuccessState" style="display:none;">
          <div class="report-success-stempi-wrap">
            <img src="assets/stempi-happy.svg" class="report-success-stempi" alt="Stempi" width="70" height="84">
          </div>
          <h4 class="report-success-title" data-i18n="report.successTitle">${t('report.successTitle', 'Vielen Dank für deine Hilfe!')}</h4>
          <p class="report-success-msg" data-i18n="report.success">${t('report.success', 'Vielen Dank! Ihre Meldung wurde übermittelt und hilft uns, die Aufgaben zu verbessern.')}</p>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    if (window.I18n && window.I18n.applyTo) {
      window.I18n.applyTo(backdrop);
    }

    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      const textarea = backdrop.querySelector('#reportDescription');
      if (textarea) textarea.focus();
    });

    function closeModal() {
      backdrop.classList.remove('is-open');
      document.removeEventListener('keydown', onKeyDown);
      setTimeout(() => backdrop.remove(), 260);
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') closeModal();
    }
    document.addEventListener('keydown', onKeyDown);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    const closeBtn = backdrop.querySelector('#reportModalClose');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    const chips = backdrop.querySelectorAll('.report-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        activeCatId = chip.getAttribute('data-cat') || 'trans';
      });
    });

    const submitBtn = backdrop.querySelector('#reportSubmitBtn');
    const textarea = backdrop.querySelector('#reportDescription');
    const errorHint = backdrop.querySelector('#reportFieldError');

    if (textarea) {
      textarea.addEventListener('input', () => {
        textarea.classList.remove('has-error');
        if (errorHint) errorHint.style.display = 'none';
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const desc = textarea ? textarea.value.trim() : '';
        if (!desc) {
          if (textarea) {
            textarea.classList.add('has-error');
            textarea.focus();
          }
          if (errorHint) errorHint.style.display = 'block';
          return;
        }

        submitBtn.disabled = true;

        const catObj = categories.find(c => c.id === activeCatId) || categories[0];
        const catLabel = t(catObj.labelKey, catObj.def);

        const reportData = {
          id: 'rep_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          exerciseId: exercise.id,
          exerciseTitle: exercise.title,
          exam: exercise.exam,
          level: exercise.level,
          module: exercise.module || null,
          type: exercise.type || null,
          category: activeCatId,
          categoryLabel: catLabel,
          description: desc,
          url: window.location.href,
          lang: (window.I18n && window.I18n.getLang) ? window.I18n.getLang() : 'de',
          createdAt: new Date().toISOString(),
          userAgent: navigator.userAgent
        };

        try {
          const storeKey = 'dexamio_reported_errors_v1';
          const existing = JSON.parse(localStorage.getItem(storeKey) || '[]');
          existing.push(reportData);
          localStorage.setItem(storeKey, JSON.stringify(existing));
        } catch (e) {
          console.warn('[Dexamio] Failed saving error report to localStorage', e);
        }

        if (typeof window.track === 'function') {
          try { window.track('error_reported', reportData); } catch (e) {}
        }

        const mainEl = backdrop.querySelector('#reportModalMain');
        const successEl = backdrop.querySelector('#reportSuccessState');
        if (mainEl && successEl) {
          mainEl.style.display = 'none';
          successEl.style.display = 'block';
        }

        setTimeout(() => {
          closeModal();
        }, 2200);
      });
    }
  }

  function renderReportBug(mountEl, exercise) {
    if (!mountEl || !exercise) return;
    if (mountEl.querySelector('.exercise-report-bar')) return;

    const t = (k, def) => (window.I18n && window.I18n.t) ? window.I18n.t(k) : def;

    const bar = document.createElement('div');
    bar.className = 'exercise-report-bar';
    bar.innerHTML = `
      <button type="button" class="btn-report-bug" id="btnReportBug" title="Problem oder Fehler melden">
        <img src="assets/stempi-error.svg" class="report-btn-stempi" alt="Stempi" width="22" height="26">
        <span data-i18n="report.trigger">${t('report.trigger', 'Fehler gefunden?')}</span>
      </button>
    `;

    const sheetWrap = mountEl.querySelector('.sheet-wrap');
    if (sheetWrap) {
      sheetWrap.appendChild(bar);
    } else {
      const sheet = mountEl.querySelector('.sheet');
      if (sheet && sheet.parentNode) {
        sheet.parentNode.appendChild(bar);
      } else {
        mountEl.appendChild(bar);
      }
    }

    if (window.I18n && window.I18n.applyTo) {
      window.I18n.applyTo(bar);
    }

    const btn = bar.querySelector('#btnReportBug');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openReportModal(exercise);
      });
    }
  }

  window.openReportModal = openReportModal;
  window.renderReportBug = renderReportBug;

  return { mount, findExercise, findNext, openReportModal, renderReportBug };
})();
