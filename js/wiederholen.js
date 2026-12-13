/* Wiederholen: zeigt die fälligen und die demnächst fälligen Übungen aus dem Wiederholungsplan (js/review-core.js, Progress.reviewQueue).
   Pro Tag höchstens CAP fällige Übungen (der Rest bleibt für die nächsten Tage). Titel kommen aus den beim Korrigieren gemerkten Metadaten (Progress → completed[id].meta);
   ältere Einträge ohne Metadaten zeigen die Übungs-ID. */
(function () {
  'use strict';
  const CAP = 20, SOON = 10;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const T = (k, v) => (v ? I18n.tf(k, v) : I18n.t(k));
  const C = () => window.LEVELS_CONFIG || { label: {}, modules: {} };
  function when(it, now) {
    if (it.due) return it.overdueDays > 1 ? T('rev.over', { n: it.overdueDays }) : it.overdueDays === 1 ? T('rev.over1') : T('rev.today');
    const days = Math.max(1, Math.ceil((it.dueMs - now) / ReviewCore.DAY)); return days === 1 ? T('rev.days1') : T('rev.days', { n: days });
  }
  function row(it, now) {
    const m = it.meta || {}, c = C(), label = m.e ? ((c.label[m.e] || m.e) + (m.l ? ' ' + m.l : '') + (m.m ? ' · ' + (c.modules[m.m] || m.m) : '')) : '';
    return '<div class="rev-item"><div><b>' + esc(m.t || it.id) + '</b><span class="rev-meta">' + (label ? '<span class="rev-tag">' + esc(label) + '</span>' : '') + (it.seed ? esc(T('rev.seed')) : esc(T('rev.last', { p: it.pct })) + ' · ' + esc(when(it, now))) + '</span></div>' +
      '<a class="ein-btn" href="uebung.html?id=' + encodeURIComponent(it.id) + '">' + esc(T('rev.start')) + '</a></div>';
  }
  function render() {
    const el = document.getElementById('revMount'); if (!el) return;
    const now = Date.now(), q = window.Progress ? Progress.reviewQueue(now) : [], due = q.filter(x => x.due), soon = q.filter(x => !x.due).slice(0, SOON), shown = due.slice(0, CAP);
    let h = '<div class="ein-card"><div class="ein-eyebrow">' + esc(T('rev.nav')) + '</div><h1>' + esc(T('rev.title')) + '</h1><p>' + esc(T('rev.lead')) + '</p>';
    if (!q.length) h += '<p>' + esc(T('rev.empty')) + '</p><a class="ein-btn" href="index.html#examenes">' + esc(T('rev.practice')) + '</a>';
    else {
      if (due.length) h += '<h2 class="rev-h">' + esc(T('rev.due', { n: due.length })) + '</h2>' + shown.map(x => row(x, now)).join('') + (due.length > CAP ? '<p class="ein-note">' + esc(T('rev.cap', { n: CAP })) + '</p>' : '');
      else h += '<p>' + esc(T('rev.empty')) + '</p><a class="ein-btn" href="index.html#examenes">' + esc(T('rev.practice')) + '</a>';
      if (soon.length) h += '<h2 class="rev-h">' + esc(T('rev.later', { n: q.length - due.length })) + '</h2>' + soon.map(x => row(x, now)).join('');
    }
    el.innerHTML = h + '</div>';
  }
  function init() { render(); document.addEventListener('i18n:applied', render); }
  window.Wiederholen = { CAP, SOON, render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
