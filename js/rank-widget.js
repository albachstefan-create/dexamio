/* ============================================================
   RANK-WIDGET — Selbsteinschätzung: alle sechs Bereiche vom schwächsten zum stärksten antippen (Nummern 1–6).
   Wird im Anmeldefenster (login.html, beim Konto-Erstellen) und im Konto (cuenta.html: erster Besuch / «Ändern») benutzt.
   Die Reihenfolge steuert den Lernplan (js/lernplan-core.js). Reine Hilfsfunktionen + HTML-Erzeugung; die Seite verdrahtet die Klicks (data-act: rankPick, rankReset, rankSave).
   Texte de/en/es (andere Sprachen zeigen Englisch). Bereichsnamen aus LEVELS_CONFIG.modules (nav.js).
   ============================================================ */
window.RankWidget = (function () {
  'use strict';
  const MODS = ['schreiben', 'wortschatz-grammatik', 'sprachbausteine', 'lesen', 'hoeren', 'sprechen'];
  const STR = {
    de: { title: 'Wo fällt dir Deutsch am schwersten?', lead: 'Ordne die Bereiche vom schwächsten zum stärksten – so, wie du es selbst einschätzt. Danach richtet sich dein Lernplan.', help: 'Tippe zuerst auf das, was dir am schwersten fällt, dann auf das zweitschwerste usw. Ein erneuter Tipp nimmt die Auswahl zurück.', weakest: 'schwächster', strongest: 'stärkster', reset: 'Zurücksetzen', done: 'Reihenfolge speichern', need: 'Bitte ordne alle Bereiche ({n} von {t} gewählt).' },
    en: { title: 'Where is German hardest for you?', lead: 'Put the areas in order from weakest to strongest, as you see it yourself. Your study plan follows this order.', help: 'Tap what is hardest for you first, then the second hardest, and so on. Tapping again undoes the choice.', weakest: 'weakest', strongest: 'strongest', reset: 'Reset', done: 'Save order', need: 'Please order all areas ({n} of {t} chosen).' },
    es: { title: '¿Dónde te cuesta más el alemán?', lead: 'Ordená las áreas de la más débil a la más fuerte, como vos lo ves. Tu plan de estudio sigue este orden.', help: 'Tocá primero lo que más te cuesta, después lo segundo más difícil, y así. Tocar de nuevo deshace la elección.', weakest: 'más débil', strongest: 'más fuerte', reset: 'Reiniciar', done: 'Guardar orden', need: 'Ordená todas las áreas ({n} de {t} elegidas).' },
    fr: { title: 'Où l’allemand vous semble-t-il le plus difficile ?', lead: 'Classez les compétences de la plus faible à la plus forte selon votre ressenti. Votre plan d’étude suivra cet ordre.', help: 'Appuyez d’abord sur ce qui est le plus difficile pour vous, puis le deuxième, etc. Appuyer à nouveau annule le choix.', weakest: 'plus faible', strongest: 'plus fort', reset: 'Réinitialiser', done: 'Enregistrer l’ordre', need: 'Veuillez classer tous les domaines ({n} sur {t} choisis).' }
  };
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const t = () => STR[lang()] || STR.en;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const name = m => (window.LEVELS_CONFIG && LEVELS_CONFIG.modules && LEVELS_CONFIG.modules[m]) || m;
  const valid = r => Array.isArray(r) && r.length === MODS.length && new Set(r).size === r.length && r.every(m => MODS.indexOf(m) >= 0);
  // Antippen: ein bereits gewählter Bereich nimmt sich und alle danach zurück
  function pick(draft, m) { const i = draft.indexOf(m); return i >= 0 ? draft.slice(0, i) : draft.concat([m]); }
  // opts.save: Schaltfläche «Reihenfolge speichern» zeigen; opts.heading: Titel anzeigen (Standard ja)
  function html(draft, opts) {
    opts = opts || {}; const x = t(), n = draft.length;
    return `${opts.heading === false ? '' : `<h2>${esc(x.title)}</h2>`}<p>${esc(x.lead)}</p><p class="acc-note">${esc(x.help)}</p>
      <div class="acc-chips" id="rankChips">${MODS.map(m => { const i = draft.indexOf(m); return `<button type="button" class="acc-chip${i >= 0 ? ' on' : ''}" data-act="rankPick" data-m="${m}">${i >= 0 ? `<b class="acc-num">${i + 1}</b>` : ''}${esc(name(m))}</button>`; }).join('')}</div>
      <p class="acc-note"><span>1 = ${esc(x.weakest)}</span> · <span>${MODS.length} = ${esc(x.strongest)}</span></p>
      <div class="acc-form"><button type="button" class="acc-btn acc-btn--ghost" data-act="rankReset">${esc(x.reset)}</button>${opts.save ? `<button type="button" class="acc-btn" data-act="rankSave"${n === MODS.length ? '' : ' disabled'}>${esc(x.done)}</button>` : ''}</div>
      ${n < MODS.length ? `<p class="acc-note" id="rankNeed">${esc(fmt(x.need, { n, t: MODS.length }))}</p>` : ''}`;
  }
  return { MODS, STR, t, html, pick, valid, name };
})();
