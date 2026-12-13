/* ============================================================
   ANALYTICS — optional und standardmäßig AUS. Ohne Eintrag in js/config.js (ANALYTICS.DOMAIN) wird nichts geladen und nichts gesendet;
   window.track() existiert trotzdem (tut dann nichts), damit der Code sie immer aufrufen darf.
   Gedacht für einen datenschutzfreundlichen Zähler wie Plausible (keine Cookies); respektiert «Do Not Track». Wer ihn einschaltet, muss die Datenschutzerklärung anpassen.
   Ereignisse: einstufung_start, einstufung_fertig (Niveau). Weitere nach Bedarf: window.track('name', {schlüssel: wert}).
   ============================================================ */
(function () {
  'use strict';
  window.track = function () {};
  var c = (window.APP_CONFIG && window.APP_CONFIG.ANALYTICS) || {};
  if (!c.DOMAIN || !c.SRC) return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  var s = document.createElement('script');
  s.defer = true; s.setAttribute('data-domain', c.DOMAIN); s.src = c.SRC;
  document.head.appendChild(s);
  window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
  window.track = function (name, props) { try { window.plausible(name, { props: props || {} }); } catch (e) { /* Zähler darf nie die App stören */ } };

  // ?ref= Empfehlungs-Parameter merken & tracken
  try {
    var rp = new URLSearchParams(location.search).get('ref');
    if (rp && /^[a-z0-9_-]{2,32}$/i.test(rp)) {
      localStorage.setItem('dexamio_ref_v1', rp);
      window.track('referral_visit', { ref: rp });
    }
  } catch (e) {}

  // Automatische Funnel-Events: Übung bewertet & Checkout-Klick
  if (typeof document !== 'undefined') {
    document.addEventListener('exercise:graded', function (ev) {
      var d = (ev && ev.detail) || {};
      var pct = d.total ? Math.round((d.correct / d.total) * 100) : 0;
      window.track('exercise_graded', { id: d.id || '', pct: pct });
    });
    document.addEventListener('click', function (ev) {
      var openModal = ev.target && ev.target.closest ? ev.target.closest('.js-open-modal, a[href*="#precios"]') : null;
      if (openModal) {
        window.track('pricing_modal_open', { page: (location.pathname.split('/').pop() || 'index.html') });
      }
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.indexOf('lemonsqueezy.com') >= 0 || href.indexOf('checkout.stripe.com') >= 0 || (window.APP_CONFIG && window.APP_CONFIG.PAYMENT_LINK && href === window.APP_CONFIG.PAYMENT_LINK)) {
        window.track('checkout_click', { page: (location.pathname.split('/').pop() || 'index.html') });
      }
    });
  }
})();
