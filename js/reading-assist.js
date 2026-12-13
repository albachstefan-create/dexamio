/* ============================================================
   READING ASSIST — lange Lesetexte bleiben beim Beantworten der Fragen sichtbar (kein Hin- und Herscrollen).
   Gilt für Aufgaben mit einem langen Text (article.ltext, ≥ 120 Wörter) und Fragen darunter (.hoeren-options ≥ 2):
   fide-mc und richtig-falsch (telc, Goethe, DTZ, DTB …). Nicht betroffen: Sprachbausteine, Lückentexte (Eingaben im Text), Hören (audio), kurze Texte.
   · Breiter Bildschirm (≥ 1000 px): Text links (klebt oben, eigener Scrollbereich), Fragen rechts.
   · Schmaler Bildschirm (Handy/Tablet): Sobald der Text aus dem Bild gescrollt ist, erscheint unten «Text anzeigen»; ein Tipp öffnet den Text in einem Blatt über den Fragen.
   Die Engines werden nicht verändert: ein MutationObserver ordnet das fertig gerenderte .sheet nur um (Elemente bleiben dieselben, Handler und IDs gelten weiter).
   Test: tools/tests/reading_assist_test.js
   ============================================================ */
(function () {
  'use strict';
  const MIN_WORDS = 120;
  const T = {
    es: { show: 'Ver texto', close: 'Cerrar', title: 'Texto' }, de: { show: 'Text anzeigen', close: 'Schließen', title: 'Text' },
    en: { show: 'Show text', close: 'Close', title: 'Text' }, tr: { show: 'Metni göster', close: 'Kapat', title: 'Metin' },
    pl: { show: 'Pokaż tekst', close: 'Zamknij', title: 'Tekst' }, hi: { show: 'पाठ दिखाएँ', close: 'बंद करें', title: 'पाठ' }
  };
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const tr = k => (T[lang()] || T.en)[k];
  const words = t => String(t || '').trim().split(/\s+/).filter(Boolean).length;

  function mobileHelper(sheet, art) {
    const fab = document.createElement('button');
    fab.type = 'button'; fab.className = 'ra-fab'; fab.hidden = true; fab.setAttribute('aria-haspopup', 'dialog');
    let panel = null, visible = true;             // das Blatt (mit Kopie des Textes) existiert nur, solange es geöffnet ist
    const texts = () => { fab.textContent = tr('show'); if (panel) { panel.querySelector('b').textContent = tr('title'); panel.querySelector('.ra-close').textContent = tr('close'); } };
    const update = () => { fab.hidden = visible || !!panel; };
    function openPanel() {
      panel = document.createElement('div');
      panel.className = 'ra-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false');
      const clone = art.cloneNode(true); clone.removeAttribute('id'); clone.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      panel.innerHTML = '<div class="ra-panel-head"><b></b><button type="button" class="ra-close"></button></div><div class="ra-panel-body"></div>';
      panel.querySelector('.ra-panel-body').appendChild(clone);
      panel.querySelector('.ra-close').addEventListener('click', closePanel);
      sheet.appendChild(panel); texts(); update();
    }
    function closePanel() { if (panel) { panel.remove(); panel = null; } update(); }
    document.addEventListener('i18n:applied', texts); texts();
    fab.addEventListener('click', openPanel);
    sheet.appendChild(fab);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; update(); }, { rootMargin: '-60px 0px 0px 0px' }).observe(art);
    }
  }

  function apply(sheet) {
    if (sheet.dataset.ra) return; sheet.dataset.ra = '1';
    if (sheet.querySelector('audio, .sb-gap, .sb-blank, .sb-sel, textarea')) return;
    const kids = Array.from(sheet.children);
    const art = kids.find(c => c.matches && c.matches('article.ltext'));
    if (!art || art.querySelector('input, select, button, textarea') || words(art.textContent) < MIN_WORDS) return;
    const start = kids.indexOf(art), end = kids.findIndex((c, i) => i > start && c.matches('.actions'));
    if (end < 0) return;
    const qs = kids.slice(start + 1, end);
    if (qs.filter(q => q.matches('.hoeren-options')).length < 2) return;
    const cols = document.createElement('div'), left = document.createElement('div'), right = document.createElement('div');
    cols.className = 'ra-cols'; left.className = 'ra-left'; right.className = 'ra-right'; cols.append(left, right);
    art.before(cols); left.appendChild(art); qs.forEach(q => right.appendChild(q));
    mobileHelper(sheet, art);
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('.sheet')) apply(root);
    root.querySelectorAll && root.querySelectorAll('.sheet').forEach(apply);
  }
  function init() {
    scan(document.body);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(scan))).observe(document.body, { childList: true, subtree: true });
  }
  window.ReadingAssist = { MIN_WORDS, apply };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
