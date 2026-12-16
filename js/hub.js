/* ============================================================
   HUB — el "camino" de ejercicios por nivel (estilo Duolingo, solo visual).
   Cada nivel es una ruta vertical de temas: completado / disponible.
   Sin desbloqueo secuencial: se entra a cualquier tema en cualquier orden.
   Arriba: racha y cupo diario.
   Los textos de interfaz usan I18n.t()/tf() (ver js/i18n.js); el título y
   la descripción de cada ejercicio (ex.title / ex.descriptionEs) siguen
   siendo del contenido del ejercicio, no de la interfaz — no se traducen.
   ============================================================ */
window.Hub = (function () {

  const LEVEL_KEYS = { A1: 'hub.level.a1', A2: 'hub.level.a2', B1: 'hub.level.b1', B2: 'hub.level.b2', C1: 'hub.level.c1' };

  function iconSvg(inner) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  }
  const CHECK = '<path d="M5 12l5 5L20 7"/>';
  const LOCK = '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>';

  function blanksCount(ex) {
    return (ex.type === 'ctest' && Array.isArray(ex.segments)) ? ex.segments.filter(s => s.t === 'blank').length : null;
  }

  // La descripción corta que se ve en cada tarjeta del camino. Para los patrones
  // que son 100% plantilla (Hören, Schreiben T1/T2, Sprechen T2/T3) se genera
  // localizada en cualquier idioma de la interfaz combinando una plantilla
  // traducida con los datos del ejercicio (que quedan siempre en alemán, como
  // corresponde). Para el resto (Lesen, ctest, Sprechen T1) todavía no hay
  // traducción palabra por palabra — se usa el español como base también en
  // otros idiomas, hasta que se traduzcan esos textos únicos.
  function localizedDescription(ex) {
    const lang = I18n.getLang();
    if (lang === 'es') return ex.descriptionEs || '';
    if (ex.descriptionI18n && ex.descriptionI18n[lang]) return ex.descriptionI18n[lang];
    if (ex.module === 'hoeren' && ex.question) return I18n.tf('content.hoeren.desc', { q: ex.question });
    if (ex.module === 'schreiben' && ex.teil === 1) return I18n.t('content.schreiben.t1.desc');
    if (ex.module === 'schreiben' && ex.teil === 2) return I18n.t('content.schreiben.t2.desc');
    if (ex.module === 'sprechen' && ex.teil === 2 && ex.wort) return I18n.tf('content.sprechen.t2.desc', { wort: ex.wort, thema: ex.thema });
    if (ex.module === 'sprechen' && ex.teil === 3) return I18n.tf('content.sprechen.t3.desc', { wort: ex.wort });
    return ex.descriptionEs || '';
  }

  function metaParts(ex) {
    const parts = [];
    const bc = blanksCount(ex);
    if (bc) parts.push(I18n.tf('hub.meta.blanks', { n: bc }));
    if (ex.type === 'lesen' && Array.isArray(ex.items)) parts.push(I18n.tf('hub.meta.questions', { n: ex.items.length }));
    if (ex.timeSeconds) parts.push(I18n.tf('hub.meta.min', { n: Math.round(ex.timeSeconds / 60) }));
    return parts;
  }

  // Estado visual de un nodo
  // Estados: done (completado) · open (disponible) · quota (cupo de hoy agotado)
  // No existe "locked": cualquier tema se puede abrir en cualquier orden.
  function nodeState(ex, quota, unlimited) {
    if (Progress.isCompleted(ex.id)) return 'done';
    if (!unlimited && quota.remaining <= 0 && !quota.alreadyOpened(ex.id)) return 'quota';
    return 'open';
  }

  function nodeHtml(ex, idx, state) {
    const result = Progress.getResult(ex.id);
    const meta = [];
    if (state === 'done' && result) meta.push(`<b class="score-pill">${result.correct}/${result.total}</b>`);
    meta.push(...metaParts(ex));

    const icon = state === 'done' ? CHECK : state === 'quota' ? LOCK : (ex.icon || '');
    const statusText = {
      done: result && result.pct === 100 ? I18n.t('hub.status.perfect') : I18n.t('hub.status.improve'),
      open: I18n.t('hub.status.start'),
      quota: I18n.t('hub.status.quota')
    }[state];

    const clickable = state === 'done' || state === 'open';
    const tag = clickable ? 'a' : 'div';
    const href = clickable ? ` href="uebung.html?id=${encodeURIComponent(ex.id)}&exam=${encodeURIComponent(ex.exam)}&module=${encodeURIComponent(ex.module)}"` : '';
    const side = idx % 2 === 0 ? 'left' : 'right';

    return `
      <${tag} class="path-node path-node--${state} path-node--${side}"${href}>
        <div class="path-dot">${iconSvg(icon)}</div>
        <div class="path-card">
          <div class="path-title">${ex.title}</div>
          <div class="path-desc">${localizedDescription(ex)}</div>
          <div class="path-meta">${meta.join('<span class="dot-sep">·</span>')}</div>
          <div class="path-status">${statusText}</div>
        </div>
      </${tag}>`;
  }

  function summaryOf(list) {
    const done = list.filter(e => Progress.isCompleted(e.id)).length;
    return { total: list.length, done, pct: list.length ? Math.round((done / list.length) * 100) : 0 };
  }

  // Art der Aufgaben eines Teils (nur Sprachbausteine): choice = a/b/c, bank = Wortbank, inline = a/b im Text, select = Auswahlliste
  function kindOf(ex) {
    if (!ex || ex.type !== 'sprachbausteine') return '';
    if (ex.bank) return 'bank'; if (ex.layout === 'below') return 'choice'; if (ex.layout === 'select') return 'select'; return 'inline';
  }
  function partInfo(list) { const s = summaryOf(list); return { total: s.total, done: s.done, pct: s.pct, kind: kindOf(list[0]) }; }

  const PART_THEMES = [
    { c: '#059669', bg: '#ecfdf5', border: '#a7f3d0', badgeBg: '#d1fae5', badgeC: '#065f46' },
    { c: '#d97706', bg: '#fffbeb', border: '#fde68a', badgeBg: '#fef3c7', badgeC: '#92400e' },
    { c: '#2563eb', bg: '#eff6ff', border: '#bfdbfe', badgeBg: '#dbeafe', badgeC: '#1e40af' },
    { c: '#7c3aed', bg: '#faf5ff', border: '#e9d5ff', badgeBg: '#ede9fe', badgeC: '#5b21b6' },
    { c: '#e11d48', bg: '#fff1f2', border: '#fecdd3', badgeBg: '#ffe4e6', badgeC: '#9f1239' }
  ];

  function levelHtml(examId, level, list, quota, unlimited, groupLabel, themeIndex) {
    const lvl = (groupLabel ? groupLabel : level).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const s = summaryOf(list);
    let teil = list[0] && list[0].teil ? list[0].teil : null;
    if (!teil && groupLabel) {
      const mTeil = /(?:Teil|Aufgabe|Part)\s*(\d+)/i.exec(groupLabel);
      if (mTeil) teil = parseInt(mTeil[1], 10);
    }
    const themeIdx = (teil ? (teil - 1) : (typeof themeIndex === 'number' ? themeIndex : 0)) % PART_THEMES.length;
    const th = PART_THEMES[(themeIdx >= 0 ? themeIdx : 0)];
    const teilAttr = teil ? ` data-teil="${teil}"` : '';
    const themeAttr = ` data-theme="${themeIdx + 1}"`;
    const styleAttr = ` style="--path-accent:${th.c}; --path-tint:${th.bg}; --path-border:${th.border}; --path-badge-bg:${th.badgeBg}; --path-badge-c:${th.badgeC};"`;
    const displayLabel = (groupLabel && window.I18n && I18n.localizeGroup) ? I18n.localizeGroup(groupLabel) : groupLabel;
    const heading = groupLabel
      ? `${displayLabel} <span class="level-tag level-tag-a2">${level}</span>`
      : `${I18n.t('hub.nivel')} ${level} <span class="level-tag level-tag-${level.toLowerCase()}">${I18n.t(LEVEL_KEYS[level]) || ''}</span>`;
    return `
      <section class="level-path"${teilAttr}${themeAttr}${styleAttr}>
        <div class="level-path-head">
          <h2 id="nivel-${lvl}">${heading}</h2>
          <div class="level-progress">
            <span>${s.done}/${s.total} ${I18n.t('hub.completados')}</span>
            <div class="level-progress-track"><div class="level-progress-fill" style="width:${s.pct}%"></div></div>
          </div>
        </div>
        ${kindOf(list[0]) ? `<p class="level-kind"><span class="part-badge">${I18n.t('part.kind.' + kindOf(list[0]) + '.t')}</span> ${I18n.t('part.kind.' + kindOf(list[0]))}</p>` : ''}
        <div class="path">
          ${list.map((ex, i) => nodeHtml(ex, i, nodeState(ex, quota, unlimited))).join('')}
        </div>
      </section>`;
  }

  function weekStripHtml(week) {
    if (!week || !week.days) return '';
    return `<div class="streak-week-strip" aria-label="Wochenserie">
      ${week.days.map(d => {
        const cls = d.status === 'done' ? 'is-done'
          : (d.status === 'freeze' ? 'is-frozen'
          : (d.status === 'today-open' ? 'is-today-open'
          : (d.status === 'missed' ? 'is-missed' : 'is-future')));
        const mark = d.status === 'done' ? '✓' : (d.status === 'freeze' ? '❄' : (d.status === 'today-open' ? '•' : ''));
        return `<span class="streak-day ${cls}" title="${d.date}"><span class="streak-day-dot">${mark}</span><span class="streak-day-lbl">${d.label}</span></span>`;
      }).join('')}
    </div>`;
  }

  function statusBarHtml(quota, tierInfo, CFG, list) {
    const lang = (window.I18n && I18n.getLang) ? I18n.getLang() : 'de';
    const week = Progress.getWeekStreak ? Progress.getWeekStreak(lang) : { streak: Progress.getStreak(), practicedToday: false, streakSaved: false, days: [] };
    const streak = week.streak;
    const streakTxt = streak > 0
      ? `🔥 <b>${streak}</b> ${streak === 1 ? I18n.t('hub.streak.day') : I18n.t('hub.streak.days')}`
      : I18n.t('hub.streak.none');
    const quotaTxt = tierInfo.unlimited
      ? `<b>${I18n.t('hub.quota.unlimited')}</b> · ${I18n.t('hub.quota.premium')}`
      : I18n.tf('hub.quota.today', { used: `<b>${quota.used}`, limit: `${quota.limit}</b>` });
    const upsell = tierInfo.tier === 'anon'
      ? `<a href="login.html" class="status-chip status-chip--link">${I18n.tf('hub.upsell.anon', { n: CFG.DAILY_REGISTERED_LIMIT })}</a>`
      : (tierInfo.tier === 'registered'
          ? `<a href="${CFG.PAYMENT_LINK}" target="_blank" rel="noopener" class="status-chip status-chip--link">${I18n.t('hub.upsell.premium')}</a>`
          : '');

    let riskHtml = '';
    if (streak > 0 && !week.practicedToday) {
      const nextEx = (list || []).find(ex => !Progress.isCompleted(ex.id)) || (list && list[0]);
      const nextHref = nextEx ? `uebung.html?id=${encodeURIComponent(nextEx.id)}` : '';
      const msgMap = {
        de: `Deine <b>${streak}-Tage-Serie</b> wartet — 1 Aufgabe (~2 Min.) sichert sie für heute.`,
        en: `Your <b>${streak}-day streak</b> is waiting — 1 exercise (~2 min) secures it today.`,
        es: `Tu racha de <b>${streak} días</b> te espera — 1 ejercicio (~2 min) la asegura hoy.`,
        fr: `Ta série de <b>${streak} jours</b> t’attend — 1 exercice (~2 min) la sécurise aujourd’hui.`,
        tr: `<b>${streak} günlük serin</b> bekliyor — bugün 1 alıştırma (~2 dk) serini korur.`,
        pl: `Twoja seria <b>${streak} dni</b> czeka — 1 zadanie (~2 min) zabezpieczy ją na dziś.`
      };
      const ctaMap = { de: 'Jetzt sichern', en: 'Secure now', es: 'Asegurar ahora', fr: 'Sécuriser', tr: 'Şimdi koru', pl: 'Zabezpiecz' };
      const l2 = String(lang || 'de').slice(0, 2);
      const freezeNote = week.streakSaved
        ? `<span class="streak-freeze-pill">❄ Streak-Freeze aktiv</span>`
        : '';
      const riskImg = week.streakSaved ? 'assets/stempi-frozen.svg?v=20261216-flat2' : 'assets/stempi-waiting.svg?v=20261216-flat2';
      riskHtml = `
        <div class="streak-risk-banner" role="status">
          <div class="streak-risk-text" style="display:flex;align-items:center;gap:10px;"><img src="${riskImg}" alt="" width="34" height="41" style="flex:none;"><span>${msgMap[l2] || msgMap.de} ${freezeNote}</span></div>
          ${nextHref ? `<a href="${nextHref}" class="streak-risk-btn">${ctaMap[l2] || ctaMap.de}</a>` : ''}
        </div>`;
    }

    return `
      <div class="status-bar">
        <div class="status-chip status-chip--streak">
          <span>${streakTxt}</span>
          ${weekStripHtml(week)}
        </div>
        <span class="status-chip ${!tierInfo.unlimited && quota.remaining === 0 ? 'status-chip--warn' : ''}">${quotaTxt}</span>
        ${upsell}
      </div>
      ${riskHtml}`;
  }

  let lastArgs = null;

  function render(containerEl, examId, access, CFG, moduleId, levelFilter) {
    lastArgs = [containerEl, examId, access, CFG, moduleId, levelFilter];
    const tierInfo = Progress.limitFor(access, CFG);
    const unlimited = tierInfo.unlimited;
    const quota = Progress.getQuota(tierInfo.limit);
    const list = window.EXERCISES.filter(e => e.exam === examId && (!moduleId || e.module === moduleId) && (!levelFilter || e.level === levelFilter));
    let sections;
    if (list.some(e => e.group)) {
      // agrupar por `group` (ej. Teil 1/2/3) respetando el orden de aparición
      const groups = [...new Set(list.map(e => e.group))];
      sections = groups.map((g, idx) => {
        const sub = list.filter(e => e.group === g);
        return levelHtml(examId, sub[0].level, sub, quota, unlimited, g, idx);
      });
    } else {
      const levels = ['A1', 'A2', 'B1', 'B2', 'C1'].filter(l => list.some(e => e.level === l));
      sections = levels.map((l, idx) => levelHtml(examId, l, list.filter(e => e.level === l), quota, unlimited, null, idx));
    }
    let partNavHtml = '';
    if (sections.length >= 2) {
      const links = (list.some(e => e.group)
        ? [...new Set(list.map(e => e.group))].map(g => ({ id: sectionId(g), title: g }))
        : ['A1', 'A2', 'B1', 'B2', 'C1'].filter(l => list.some(e => e.level === l)).map(l => ({ id: sectionId(l), title: I18n.t('hub.nivel') + ' ' + l }))
      );
      partNavHtml = '<nav id="hubPartNav" class="part-nav-bar part-nav-bar--sticky" aria-label="Teile">' +
        links.map(it => '<a href="#' + it.id + '" class="level-pill">' + String(it.title).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</a>').join('') +
        '</nav>';
    }
    containerEl.innerHTML = statusBarHtml(quota, tierInfo, CFG, list) + partNavHtml + sections.join('');
  }

  // Si el idioma cambia después de haber renderizado el hub, lo volvemos a
  // dibujar con los mismos argumentos (los datos de progreso no cambian).
  document.addEventListener('i18n:applied', () => { if (lastArgs) render(...lastArgs); });

  // Id de ancla de una sección del hub (mismo cálculo que levelHtml)
  function sectionId(label) { return 'nivel-' + String(label).toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

  return { render, sectionId, partInfo, kindOf };
})();
