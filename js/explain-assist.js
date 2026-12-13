/* ============================================================
   EXPLAIN-ASSIST — lange Erklärungen nach dem Korrigieren zeigen zuerst nur den Anfang, mit «Mehr anzeigen».
   Gilt für Einträge der Erklärliste (#explainList .qa-item) mit mehr als MIN Zeichen und ohne Eingabefelder (12 % aller Erklärungen; Median 101 Zeichen).
   Der Text wird nicht verändert oder gekürzt, nur per CSS (.ea-clip) auf wenige Zeilen begrenzt; der Knopf klappt ihn auf und zu.
   Die Engines bleiben unverändert: ein MutationObserver ergänzt die Einträge nach dem Rendern. Test: tools/tests/explain_assist_test.js
   ============================================================ */
(function () {
  'use strict';
  const MIN = 260;
  const T = { es: ['Ver más', 'Ver menos'], de: ['Mehr anzeigen', 'Weniger anzeigen'], en: ['Show more', 'Show less'], tr: ['Daha fazla', 'Daha az'], pl: ['Pokaż więcej', 'Pokaż mniej'], hi: ['और दिखाएँ', 'कम दिखाएँ'] };
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const label = open => (T[lang()] || T.en)[open ? 1 : 0];
  function enhance(item) {
    if (item.dataset.ea) return; item.dataset.ea = '1';
    if (item.querySelector('input, textarea, select, audio, button')) return;
    if ((item.textContent || '').trim().length <= MIN) return;
    item.classList.add('ea-clip');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'ea-toggle'; b.setAttribute('aria-expanded', 'false'); b.textContent = label(false);
    b.addEventListener('click', () => { const open = item.classList.toggle('ea-open'); b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.textContent = label(open); });
    item.appendChild(b);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    const sel = '#explainList .qa-item';
    if (root.matches && root.matches(sel)) enhance(root);
    root.querySelectorAll && root.querySelectorAll(sel).forEach(enhance);
  }
  function init() {
    scan(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
  }
  window.ExplainAssist = { MIN, enhance };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
