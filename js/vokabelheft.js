/* ==========================================================================
   VOKABELHEFT — Persönliches Wörterbuch & Karteikarten (Dexamio)
   - Mit Profil: dauerhaft in localStorage (pro User-ID)
   - Ohne Profil (Gratis-Test): nur flüchtige Vorschau in sessionStorage
   ========================================================================== */
window.Vokabelheft = (function () {
  const PREVIEW_KEY = 'dexamio_vocab_preview_v1';
  let currentUserId = null;

  function setUser(user) {
    currentUserId = user && user.id ? user.id : null;
  }

  function hasProfile() {
    return !!currentUserId;
  }

  function storageKey() {
    return currentUserId ? 'dexamio_vocab_v1_' + currentUserId : PREVIEW_KEY;
  }

  function store() {
    return hasProfile() ? window.localStorage : window.sessionStorage;
  }

  function load() {
    try {
      const raw = store().getItem(storageKey());
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function save(items) {
    try {
      store().setItem(storageKey(), JSON.stringify(items));
    } catch (_) {}
  }

  function list() {
    return load();
  }

  function count() {
    return load().length;
  }

  function add(entry) {
    const word = String((entry && entry.word) || '').trim();
    if (!word) return null;
    const items = load();
    const exists = items.find(x => x.word.toLowerCase() === word.toLowerCase());
    if (exists) {
      if (entry.note && !exists.note) exists.note = String(entry.note).trim();
      if (entry.context && !exists.context) exists.context = String(entry.context).trim();
      save(items);
      return { item: exists, duplicate: true, previewOnly: !hasProfile() };
    }
    const item = {
      id: 'v-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      word,
      note: String((entry && entry.note) || '').trim(),
      context: String((entry && entry.context) || '').trim(),
      exam: (entry && entry.exam) || '',
      level: (entry && entry.level) || '',
      known: 0,
      createdAt: new Date().toISOString()
    };
    items.unshift(item);
    save(items);
    try { document.dispatchEvent(new CustomEvent('dexamio:vocab-updated', { detail: { count: items.length } })); } catch (_) {}
    return { item, duplicate: false, previewOnly: !hasProfile() };
  }

  function remove(id) {
    const items = load().filter(x => x.id !== id);
    save(items);
    try { document.dispatchEvent(new CustomEvent('dexamio:vocab-updated', { detail: { count: items.length } })); } catch (_) {}
  }

  function markReviewed(id, isKnown) {
    const items = load();
    const it = items.find(x => x.id === id);
    if (!it) return { item: null, awardedXp: false };
    let awardedXp = false;
    if (isKnown) {
      it.known = (it.known || 0) + 1;
      if (!it.xpAwarded) {
        it.xpAwarded = true;
        awardedXp = true;
      }
    } else {
      it.known = 0;
    }
    it.lastReviewed = new Date().toISOString();
    save(items);
    return { item: it, awardedXp };
  }

  // Floating "Wort speichern" pill on text selection inside exercises + quick-add modal/prompt
  function attachToExercise(exercise) {
    if (typeof document === 'undefined') return;
    if (document.getElementById('vocabFloatBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'vocabFloatBtn';
    btn.type = 'button';
    btn.style.cssText = 'position:fixed;z-index:900;display:none;padding:8px 14px;border-radius:999px;border:1.5px solid #0e8cc7;background:#131f24;color:#fff;font:600 13px/1.2 Inter,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.22);cursor:pointer;';
    document.body.appendChild(btn);

    let pendingWord = '';
    let pendingCtx = '';

    function showToast(msg) {
      let t = document.getElementById('vocabToast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'vocabToast';
        t.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:950;background:#059669;color:#fff;padding:10px 16px;border-radius:12px;font:700 13px/1.3 Inter,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.2);display:none;';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.display = 'block';
      clearTimeout(t._tid);
      t._tid = setTimeout(() => { t.style.display = 'none'; }, 2400);
    }

    function hideBtn() { btn.style.display = 'none'; }

    function extractSentenceContext(node, word) {
      const rawText = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!rawText) return '';
      const idx = rawText.toLowerCase().indexOf(word.toLowerCase());
      if (idx < 0) return rawText.slice(0, 160);
      // Satzgrenzen um das markierte Wort suchen
      let start = 0;
      for (let i = idx - 1; i >= 0; i--) {
        if ('.!?'.includes(rawText[i]) && (i + 1 >= rawText.length || /\s/.test(rawText[i + 1]))) {
          start = i + 1;
          break;
        }
      }
      let end = rawText.length;
      for (let i = idx + word.length; i < rawText.length; i++) {
        if ('.!?'.includes(rawText[i])) {
          end = i + 1;
          break;
        }
      }
      let sentence = rawText.slice(start, end).trim();
      if (sentence.length > 180) {
        const rel = idx - start;
        const winStart = Math.max(0, rel - 70);
        const winEnd = Math.min(sentence.length, rel + word.length + 90);
        sentence = (winStart > 0 ? '…' : '') + sentence.slice(winStart, winEnd).trim() + (winEnd < sentence.length ? '…' : '');
      }
      return sentence;
    }

    function checkSelection() {
      const sel = window.getSelection ? window.getSelection() : null;
      const raw = sel ? String(sel.toString() || '').trim() : '';
      if (!raw || raw.length > 42 || raw.includes('\n')) { hideBtn(); return; }
      const node = sel.anchorNode && (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode);
      if (!node || !node.closest('.sheet')) { hideBtn(); return; }
      pendingWord = raw.replace(/^[„"«»(.,;:!?]+|[“"«»).,;:!?]+$/g, '');
      if (!pendingWord) { hideBtn(); return; }
      pendingCtx = extractSentenceContext(node, pendingWord);
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      btn.textContent = `📘 „${pendingWord}“ ins Vokabelheft`;
      btn.style.left = Math.max(12, Math.min(window.innerWidth - 220, rect.left)) + 'px';
      btn.style.top = Math.max(12, rect.top - 44) + 'px';
      btn.style.display = 'inline-block';
    }

    document.addEventListener('mouseup', () => setTimeout(checkSelection, 20));
    document.addEventListener('touchend', () => setTimeout(checkSelection, 60));

    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', () => {
      if (!pendingWord) return;
      const res = add({
        word: pendingWord,
        context: pendingCtx,
        exam: exercise ? exercise.exam : '',
        level: exercise ? exercise.level : ''
      });
      hideBtn();
      if (window.getSelection) window.getSelection().removeAllRanges();
      if (res) {
        showToast(res.previewOnly
          ? `📘 „${res.item.word}“ gemerkt (Vorschau ohne Profil)`
          : `📘 „${res.item.word}“ im Vokabelheft gespeichert!`);
      }
    });

    // Also add a permanent compact quick-add button in .sheet-head or .companion-header if present
    const targetBar = document.querySelector('.companion-top-row') || document.querySelector('.sheet-head');
    if (targetBar && !document.getElementById('vocabQuickBtn')) {
      const qb = document.createElement('a');
      qb.id = 'vocabQuickBtn';
      qb.href = 'vokabelheft.html';
      qb.className = 'btn btn-ghost';
      qb.style.cssText = 'font-size:12px;padding:5px 10px;border-radius:999px;text-decoration:none;margin-left:auto;';
      qb.textContent = `📘 Vokabelheft (${count()})`;
      targetBar.appendChild(qb);
      document.addEventListener('dexamio:vocab-updated', e => {
        qb.textContent = `📘 Vokabelheft (${(e.detail && e.detail.count) || count()})`;
      });
    }
  }

  return { setUser, hasProfile, list, count, add, remove, markReviewed, attachToExercise };
})();
