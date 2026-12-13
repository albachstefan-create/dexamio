(function () {
  'use strict';

  /* Always wire header scroll separation & instant exam search (even with reduced motion) */
  function initHeaderScroll() {
    var header = document.querySelector('body.lp.lp-glacier .site-header, body.lp.lp-pocket .site-header');
    if (!header) return;
    function sync() {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }

  function initExamSearch() {
    var input = document.getElementById('lpExamSearch');
    var list = document.getElementById('lpExamSearchResults');
    if (!input || !list) return;
    var EXAMS = [
      { name: 'Goethe-Zertifikat', levels: 'A1–C1', url: 'pruefung.html?exam=goethe&level=A1', kw: 'goethe a1 a2 b1 b2 c1' },
      { name: 'telc Deutsch', levels: 'A1–C1', url: 'pruefung.html?exam=telc&level=A1', kw: 'telc a1 a2 b1 b2 c1 hochschule beruf' },
      { name: 'DTZ (Deutsch-Test für Zuwanderer)', levels: 'A2–B1', url: 'pruefung.html?exam=dtz&level=A2', kw: 'dtz a2 b1 zuwanderer integration' },
      { name: 'DTB (Deutsch-Test für den Beruf)', levels: 'B1–B2', url: 'pruefung.html?exam=dtb&level=B1', kw: 'dtb b1 b2 beruf' },
      { name: 'ÖSD', levels: 'A1–C1', url: 'pruefung.html?exam=oesd&level=A1', kw: 'oesd ösd austria österreich a1 a2 b1 b2 c1' },
      { name: 'ÖIF', levels: 'A1–A2', url: 'pruefung.html?exam=oif&level=A1', kw: 'oif öif integration österreich a1 a2' },
      { name: 'fide (Schweiz)', levels: 'A1–B1', url: 'pruefung.html?exam=fide&level=A1', kw: 'fide schweiz suiza a1 a2 b1' },
      { name: 'KDE (Zürich)', levels: 'A2–B1', url: 'pruefung.html?exam=kde&level=A2', kw: 'kde zürich schweiz a2 b1' },
      { name: 'TestDaF (digital & Papier)', levels: 'B2–C1', url: 'testdaf.html?level=B2', kw: 'testdaf b2 c1 studium uni' },
      { name: 'telc Pflege', levels: 'B2', url: 'pruefung.html?exam=pflege&level=B2', kw: 'pflege b2 medizin krankenhaus' },
      { name: 'DTÖ (Deutsch-Test für Österreich)', levels: 'B1', url: 'pruefung.html?exam=dtoe&level=B1', kw: 'dtoe dtö b1 österreich' },
      { name: 'Einbürgerungstest (LiD)', levels: 'B1', url: 'pruefung.html?exam=lid&level=B1', kw: 'lid einbürgerung leben in deutschland b1' },
      { name: 'onSET (C-Test)', levels: 'A2–B2', url: 'onset.html', kw: 'onset ondaf ctest einstufung a2 b1 b2' },
      { name: 'Einstufungstest (Gratis · 18 Fragen)', levels: 'A1–C1', url: 'einstufung.html', kw: 'einstufungstest nivel test gratis' }
    ];

    function render(q) {
      var term = (q || '').trim().toLowerCase();
      var hits = EXAMS.filter(function (ex) {
        if (!term) return true;
        return ex.name.toLowerCase().indexOf(term) !== -1 || ex.kw.indexOf(term) !== -1;
      }).slice(0, 7);
      if (!hits.length) {
        list.innerHTML = '<div class="lp-pp-search-item"><b>Keine Prüfung gefunden</b><span>A1–C1</span></div>';
      } else {
        list.innerHTML = hits.map(function (ex) {
          return '<a class="lp-pp-search-item" role="option" href="' + ex.url + '"><b>' + ex.name + '</b><span>' + ex.levels + '</span></a>';
        }).join('');
      }
      list.hidden = false;
    }

    input.addEventListener('focus', function () { render(input.value); });
    input.addEventListener('input', function () { render(input.value); });
    document.addEventListener('click', function (e) {
      if (!input.contains(e.target) && !list.contains(e.target)) list.hidden = true;
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') list.hidden = true;
      if (e.key === 'Enter') {
        var first = list.querySelector('a.lp-pp-search-item');
        if (first) window.location.href = first.getAttribute('href');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initHeaderScroll(); initExamSearch(); });
  } else {
    initHeaderScroll();
    initExamSearch();
  }

  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  function revealBatch(selector, yOffset, staggerStep) {
    var nodes = gsap.utils.toArray(selector);
    if (!nodes.length) return;
    gsap.set(nodes, { opacity: 0, y: yOffset });
    ScrollTrigger.batch(nodes, {
      start: 'top 96%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: staggerStep,
          ease: 'power2.out',
          clearProps: 'transform,opacity'
        });
      }
    });
  }

  function init() {
    revealBatch('#examenes .lp-exam', 18, 0.035);
    revealBatch('#pasos .lp-step, #pasos .lp-journey-step, #como-funciona .lp-step', 20, 0.08);
    revealBatch('.lp-quote, #acceso .lp-plan, #blog .blog-card, #faq .faq-item', 16, 0.05);
    window.addEventListener('load', function () {
      ScrollTrigger.refresh();
    });
  }

  function initExamFilter() {
    var bar = document.getElementById('lpExamFilter');
    if (!bar) return;
    var order = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
    var cards = Array.prototype.slice.call(document.querySelectorAll('.lp-exams .lp-exam'));
    function matchesLevel(card, lv) {
      if (lv === 'all') return true;
      var raw = (card.getAttribute('data-levels') || '').trim();
      var parts = raw.split(/[–-]/);
      if (parts.length === 2 && order[parts[0]] && order[parts[1]] && order[lv]) {
        return order[lv] >= order[parts[0]] && order[lv] <= order[parts[1]];
      }
      return raw.indexOf(lv) !== -1;
    }
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('.lp-filter-btn');
      if (!btn) return;
      var lv = btn.getAttribute('data-filter') || 'all';
      bar.querySelectorAll('.lp-filter-btn').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      cards.forEach(function (c) {
        var show = matchesLevel(c, lv);
        c.hidden = !show;
        if (show) { c.style.opacity = '1'; c.style.transform = 'none'; }
      });
      if (typeof window.ScrollTrigger !== 'undefined') window.ScrollTrigger.refresh();
    });
  }

  function initFlashlight() {
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var targets = Array.prototype.slice.call(
      document.querySelectorAll('.lp-exam, .lp-plan, .blog-card, .level-cta, .test-card:not(.test-card--soon)')
    );
    if (!targets.length) return;
    var radius = 255;
    var visible = new Set();
    var pointer = { x: -9999, y: -9999, active: false };
    var raf = 0;

    targets.forEach(function (el) {
      if (el.querySelector('.fx-flashlight')) return;
      el.classList.add('fx-flashlight-host');
      var ov = document.createElement('span');
      ov.className = 'fx-flashlight';
      ov.setAttribute('aria-hidden', 'true');
      el.appendChild(ov);
    });

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (ent) {
          if (ent.isIntersecting) visible.add(ent.target);
          else visible.delete(ent.target);
        });
      }, { rootMargin: '120px' });
      targets.forEach(function (el) { io.observe(el); });
    } else {
      targets.forEach(function (el) { visible.add(el); });
    }

    function update() {
      raf = 0;
      if (!pointer.active) {
        visible.forEach(function (el) {
          var ov = el.querySelector('.fx-flashlight');
          if (ov) ov.classList.remove('is-lit');
        });
        return;
      }
      var rects = [];
      visible.forEach(function (el) {
        if (!el.hidden) rects.push({ el: el, rect: el.getBoundingClientRect() });
      });
      rects.forEach(function (item) {
        var r = item.rect;
        var x = pointer.x - r.left;
        var y = pointer.y - r.top;
        var dx = Math.max(0, -x, x - r.width);
        var dy = Math.max(0, -y, y - r.height);
        var lit = Math.hypot(dx, dy) < radius;
        var ov = item.el.querySelector('.fx-flashlight');
        if (!ov) return;
        if (lit) {
          ov.style.setProperty('--fx-x', x.toFixed(1) + 'px');
          ov.style.setProperty('--fx-y', y.toFixed(1) + 'px');
          ov.classList.add('is-lit');
        } else {
          ov.classList.remove('is-lit');
        }
      });
    }

    function schedule() {
      if (!raf) raf = window.requestAnimationFrame(update);
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      schedule();
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      pointer.active = false;
      schedule();
    });
    window.addEventListener('blur', function () {
      pointer.active = false;
      schedule();
    });
    window.addEventListener('scroll', function () { if (pointer.active) schedule(); }, { passive: true });
    window.addEventListener('resize', function () { if (pointer.active) schedule(); }, { passive: true });
  }

  function initHeroMiniExam() {
    var box = document.getElementById('heroMiniExam');
    if (!box) return;
    var passageEl = document.getElementById('heroMiniPassage');
    var checkBtn = document.getElementById('heroMiniCheck');
    var moreLink = document.getElementById('heroMiniMore');
    var fbEl = document.getElementById('heroMiniFeedback');
    var ITEMS = {
      A2: {
        parts: ['Gestern bin ich früh nach Hause ', '___1___', ', weil ich morgen eine Prüfung ', '___2___', '.'],
        gaps: [
          { opts: ['gegangen', 'gehen', 'gehe'], ans: 'gegangen' },
          { opts: ['habe', 'hat', 'haben'], ans: 'habe' }
        ],
        ok: '2/2 richtig! Perfekt mit „sein“ (gegangen) + Nebensatz mit „weil“ (Verb am Ende: habe).',
        hint: 'Tipp: Nach „bin …“ steht das Partizip II (gegangen), und nach „weil“ steht „habe“ am Satzende.'
      },
      B1: {
        parts: ['Obwohl der Zug Verspätung ', '___1___', ', bin ich noch pünktlich zum Termin ', '___2___', '.'],
        gaps: [
          { opts: ['hatte', 'haben', 'hatten'], ans: 'hatte' },
          { opts: ['gekommen', 'kommen', 'kam'], ans: 'gekommen' }
        ],
        ok: '2/2 richtig! „Obwohl“ leitet einen Nebensatz ein (hatte), danach folgt das Perfekt mit „bin … gekommen“.',
        hint: 'Tipp: „der Zug“ ist Singular (hatte), und „bin“ verlangt das Partizip II „gekommen“.'
      },
      C1: {
        parts: ['In der Studie wird deutlich, ', '___1___', ' die Datenerhebung strenger geprüft werden ', '___2___', '.'],
        gaps: [
          { opts: ['dass', 'das', 'obwohl'], ans: 'dass' },
          { opts: ['muss', 'müssen', 'müsst'], ans: 'muss' }
        ],
        ok: '2/2 richtig! Konjunktion „dass“ + Passiv mit Modalverb im Singular („die Datenerhebung … muss“).',
        hint: 'Tipp: Nach „wird deutlich,“ folgt „dass“; das Subjekt „die Datenerhebung“ steht im Singular (muss).'
      }
    };
    var currentLv = 'B1';

    function renderLv(lv) {
      currentLv = ITEMS[lv] ? lv : 'B1';
      var item = ITEMS[currentLv];
      box.querySelectorAll('.hero-mini-lv').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-lv') === currentLv);
      });
      var html = '';
      var gIdx = 0;
      item.parts.forEach(function (p) {
        if (p === '___1___' || p === '___2___') {
          var g = item.gaps[gIdx];
          html += '<select class="hero-mini-select" data-gap="' + gIdx + '" aria-label="Lücke ' + (gIdx + 1) + '">';
          html += '<option value="">— wählen —</option>';
          g.opts.forEach(function (o) {
            html += '<option value="' + o + '">' + o + '</option>';
          });
          html += '</select>';
          gIdx++;
        } else {
          html += p;
        }
      });
      passageEl.innerHTML = html;
      if (moreLink) {
        moreLink.href = 'nivel.html?level=' + currentLv;
        moreLink.textContent = 'Mehr auf ' + currentLv + ' üben →';
      }
      if (fbEl) { fbEl.hidden = true; fbEl.className = 'hero-mini-feedback'; fbEl.textContent = ''; }
    }

    box.addEventListener('click', function (e) {
      var lvBtn = e.target.closest('.hero-mini-lv');
      if (lvBtn) { renderLv(lvBtn.getAttribute('data-lv')); }
    });

    if (checkBtn) {
      checkBtn.addEventListener('click', function () {
        var item = ITEMS[currentLv];
        var sels = Array.prototype.slice.call(passageEl.querySelectorAll('.hero-mini-select'));
        var okCount = 0;
        sels.forEach(function (sel, i) {
          var good = sel.value === item.gaps[i].ans;
          sel.classList.toggle('is-ok', good);
          sel.classList.toggle('is-bad', !good);
          if (good) okCount++;
        });
        var allOk = okCount === item.gaps.length;
        fbEl.hidden = false;
        fbEl.className = 'hero-mini-feedback ' + (allOk ? 'is-ok' : 'is-bad');
        fbEl.textContent = allOk ? item.ok : (okCount + '/2 richtig. ' + item.hint);
        if (allOk) {
          var stampBtn = document.getElementById('stampDemoBtn');
          var firstMood = document.querySelector('#stempiMoodBar .stempi-mood-btn[data-mood="0"]');
          if (firstMood) firstMood.click();
          else if (stampBtn) stampBtn.click();
        }
      });
    }
    renderLv('B1');
  }

  function initParallax() {
    var hero = document.querySelector('body.lp.lp-glacier .hero, body.lp.lp-pocket .hero');
    if (!hero) return;

    /* Subtle GPU scroll-linked parallax on sky orbs & hero workbench layers */
    var layers = gsap.utils.toArray('[data-parallax]');
    layers.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-speed')) || 0.1;
      var kind = el.getAttribute('data-parallax');
      var yDelta = kind === 'sky' ? Math.round(speed * 260) : Math.round(-speed * 220);
      gsap.to(el, {
        y: yDelta,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6
        }
      });
    });

    /* Subtle desktop pointer parallax on Stempi avatar & fanned exam cards */
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var depthEls = Array.prototype.slice.call(document.querySelectorAll('[data-pointer-depth]'));
    if (!depthEls.length) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

    function tick() {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      depthEls.forEach(function (el) {
        var d = parseFloat(el.getAttribute('data-pointer-depth')) || 8;
        el.style.transform = 'translate3d(' + (cx * d).toFixed(2) + 'px, ' + (cy * d).toFixed(2) + 'px, 0)';
      });
      if (Math.abs(tx - cx) > 0.004 || Math.abs(ty - cy) > 0.004) {
        raf = window.requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    }

    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      if (!raf) raf = window.requestAnimationFrame(tick);
    }, { passive: true });

    hero.addEventListener('pointerleave', function () {
      tx = 0;
      ty = 0;
      if (!raf) raf = window.requestAnimationFrame(tick);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); initExamFilter(); initFlashlight(); initHeroMiniExam(); initParallax(); });
  } else {
    init();
    initExamFilter();
    initFlashlight();
    initHeroMiniExam();
    initParallax();
  }
})();
