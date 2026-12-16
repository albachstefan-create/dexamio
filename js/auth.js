/* ============================================================
   Auth — sesión, prueba gratuita de 24h, Premium y bloqueo de tests.
   Dos ramas: DEMO_MODE (localStorage) y Supabase real.
   ============================================================ */
window.Auth = (function () {
  const CFG = window.APP_CONFIG;
  const DEMO_KEY = 'ondaf_demo_user';
  const DEMO_USED_KEY = 'dexamio_demo_used_codes';
  let supabase = null;

  // ---------- helpers ----------
  function hoursSince(iso) {
    return (Date.now() - new Date(iso).getTime()) / 36e5;
  }

  // Schweizer Komplettpakete: fide schaltet immer A1–B1 frei, KDE immer A2–B1
  function expandSwissBundles(products) {
    const out = new Set(Array.isArray(products) ? products : []);
    const arr = Array.from(out);
    if (arr.some(p => /^fide-/i.test(p))) { out.add('fide-A1'); out.add('fide-A2'); out.add('fide-B1'); }
    if (arr.some(p => /^kde-/i.test(p))) { out.add('kde-A2'); out.add('kde-B1'); }
    return Array.from(out);
  }

  // Devuelve el estado de acceso a partir de user + profile (opcional: exam + level para códigos por producto)
  function getAccess(user, profile, exam, level) {
    if (CFG && CFG.ALL_FREE) return { status: 'premium', hoursLeft: Infinity };
    if (!user) return { status: 'anon', hoursLeft: 0 };
    if (profile && profile.all_access) return { status: 'premium', hoursLeft: Infinity };
    if (exam && level) {
      const target = String(exam).toLowerCase() + '-' + String(level).toUpperCase();
      const prods = expandSwissBundles((profile && Array.isArray(profile.products)) ? profile.products : []);
      if (prods.indexOf(target) >= 0) return { status: 'premium', hoursLeft: Infinity };
      return { status: 'registered', hoursLeft: 0 };
    }
    if (profile && profile.is_premium) return { status: 'premium', hoursLeft: Infinity };
    const used = hoursSince(user.created_at);
    const left = CFG.TRIAL_HOURS - used;
    if (left > 0) return { status: 'trial', hoursLeft: left };
    return { status: 'expired', hoursLeft: 0 };
  }

  // Zugang nach Produkt: profile.products = ['telc-B1', …] (Prüfung-Niveau, wie gekauft). Das Backend (Zahlung) trägt sie später ein; bis dahin nur im Demo-Modus (Auth.demo.buy).
  //   mode 'products' → nur diese Kombinationen (Lernplan etc. richten sich danach) | 'all' → Premium ohne Einschränkung | 'free' → kostenloses Konto | 'none' → nicht angemeldet
  function getEntitlements(user, profile) {
    if (CFG && CFG.ALL_FREE) return { mode: 'all', list: [] };
    if (!user) return { mode: 'none', list: [] };
    if (profile && profile.all_access) return { mode: 'all', list: [] };
    const rawProds = expandSwissBundles(profile && Array.isArray(profile.products) ? profile.products : []);
    const list = rawProds.map(p => { const m = /^([a-z0-9]+)-([ABC][12])$/i.exec(String(p)); return m ? { exam: m[1].toLowerCase(), level: m[2].toUpperCase() } : null; }).filter(Boolean);
    if (list.length) return { mode: 'products', list };
    if (profile && profile.is_premium) return { mode: 'all', list: [] };
    return { mode: 'free', list: [] };
  }
  // ---------- Zugangscodes (z. B. 30 Tage telc B1) ----------
  const CODE_RE = /^([A-Z0-9]+)-([ABC][12])-([A-Z0-9]{4,12})$/;
  function normalizeCode(raw) { return String(raw || '').trim().toUpperCase().replace(/\s+/g, ''); }
  function activeGrants(grants) {
    const now = Date.now();
    return (Array.isArray(grants) ? grants : []).filter(g => g && g.product && new Date(g.expires_at).getTime() > now);
  }
  function grantProducts(grants) {
    return Array.from(new Set(activeGrants(grants).map(g => {
      const m = /^([a-z0-9]+)-([ABC][12])$/i.exec(String(g.product));
      return m ? m[1].toLowerCase() + '-' + m[2].toUpperCase() : null;
    }).filter(Boolean)));
  }
  function canAccessTest(testId, access) {
    if (CFG.FREE_TEST_IDS.includes(testId)) return true;
    return access.status === 'trial' || access.status === 'premium';
  }

  // ---------- DEMO branch ----------
  const demo = {
    getUser() {
      try { const raw = localStorage.getItem(DEMO_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    },
    login(email) {
      const existing = demo.getUser();
      const user = existing && existing.email === email
        ? existing
        : { id: 'demo-' + Date.now(), email, created_at: new Date().toISOString(), is_premium: false };
      localStorage.setItem(DEMO_KEY, JSON.stringify(user));
      return user;
    },
    logout() { localStorage.removeItem(DEMO_KEY); },
    buy(product) { const u = demo.getUser(); if (!u) return; u.products = (u.products || []).filter(p => p !== product).concat([product]); u.is_premium = true; localStorage.setItem(DEMO_KEY, JSON.stringify(u)); },
    upgrade() {
      const u = demo.getUser(); if (!u) return;
      u.is_premium = true; localStorage.setItem(DEMO_KEY, JSON.stringify(u));
    },
    expireTrial() {
      const u = demo.getUser(); if (!u) return;
      u.created_at = new Date(Date.now() - (CFG.TRIAL_HOURS + 1) * 36e5).toISOString();
      localStorage.setItem(DEMO_KEY, JSON.stringify(u));
    },
    // Demo: jeder wohlgeformte Code (PRÜFUNG-NIVEAU-XXXXXX) gilt 30 Tage, im selben Browser nur einmal.
    // Im Echtbetrieb prüft Supabase (redeem_access_code) den Code serverseitig.
    redeem(code) {
      const u = demo.getUser(); if (!u) return { ok: false, error: 'not_logged_in' };
      const c = normalizeCode(code);
      const m = CODE_RE.exec(c);
      if (!m) return { ok: false, error: 'invalid_code' };
      let used = [];
      try { used = JSON.parse(localStorage.getItem(DEMO_USED_KEY) || '[]'); } catch (e) { used = []; }
      if (used.indexOf(c) >= 0) return { ok: false, error: 'invalid_code' };
      const product = m[1].toLowerCase() + '-' + m[2];
      const expires_at = new Date(Date.now() + 30 * 864e5).toISOString();
      u.grants = (u.grants || []).concat([{ product, expires_at }]);
      localStorage.setItem(DEMO_KEY, JSON.stringify(u));
      used.push(c);
      localStorage.setItem(DEMO_USED_KEY, JSON.stringify(used));
      return { ok: true, product, expires_at };
    }
  };

  // ---------- Supabase branch ----------
  function getClient() {
    if (supabase) return supabase;
    if (!window.supabase || !window.supabase.createClient) {
      throw new Error('supabase-js no está cargado. Revisá el <script> del CDN en la página.');
    }
    supabase = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
    return supabase;
  }

  async function realGetSession() {
    const client = getClient();
    try {
      const qs = new URLSearchParams(window.location.search);
      const code = qs.get('code');
      if (code && client.auth.exchangeCodeForSession) {
        await client.auth.exchangeCodeForSession(code);
        qs.delete('code');
        const clean = window.location.pathname + (qs.toString() ? '?' + qs.toString() : '') + window.location.hash;
        window.history.replaceState({}, '', clean);
      } else if (window.location.hash && window.location.hash.indexOf('access_token=') !== -1) {
        await new Promise(resolve => {
          const t = setTimeout(resolve, 1200);
          const { data: sub } = client.auth.onAuthStateChange((ev, sess) => {
            if (sess) { clearTimeout(t); sub && sub.subscription && sub.subscription.unsubscribe(); resolve(); }
          });
        });
      }
    } catch (e) {}
    const { data } = await client.auth.getSession();
    const user = data.session ? data.session.user : null;
    if (!user) return { user: null, profile: null };
    const [profRes, grantRes] = await Promise.all([
      Promise.resolve(client.from('profiles').select('is_premium').eq('id', user.id).single()).catch(() => ({ data: null })),
      Promise.resolve(client.from('product_grants').select('product,expires_at').gt('expires_at', new Date().toISOString())).catch(() => ({ data: [] }))
    ]);
    const dbPremium = !!(profRes && profRes.data && profRes.data.is_premium);
    const grants = (grantRes && grantRes.data) || [];
    const products = grantProducts(grants);
    return { user, profile: { is_premium: dbPremium || products.length > 0, all_access: dbPremium, products, grants } };
  }

  // Zugangscode einlösen → { ok, product, expires_at } | { ok:false, error }
  async function redeemCode(code) {
    if (CFG.DEMO_MODE) return demo.redeem(code);
    const c = normalizeCode(code);
    if (!CODE_RE.test(c)) return { ok: false, error: 'invalid_code' };
    const { data, error } = await getClient().rpc('redeem_access_code', { p_code: c });
    if (error) {
      const msg = String(error.message || '');
      return { ok: false, error: /not_logged_in/.test(msg) ? 'not_logged_in' : 'invalid_code' };
    }
    return { ok: true, product: data && data.product, expires_at: data && data.expires_at };
  }
  // Aktive Zugänge des eingeloggten Kontos (für die Anzeige „gültig bis …")
  function getGrants(profile) { return activeGrants(profile && profile.grants); }

  // ---------- public API ----------
  async function init() {
    let result;
    if (CFG.DEMO_MODE) {
      const u = demo.getUser();
      if (u) {
        const gp = grantProducts(u.grants);
        const products = Array.from(new Set((u.products || []).concat(gp)));
        result = { user: u, profile: { is_premium: !!u.is_premium || gp.length > 0, products, grants: activeGrants(u.grants) } };
      } else {
        result = { user: null, profile: null };
      }
    } else {
      result = await realGetSession();
    }
    // Si progress.js está cargado, le avisamos quién es el usuario y bajamos
    // su progreso guardado en Supabase (no hace nada en DEMO_MODE ni sin user;
    // ver el comentario en progress.js sobre por qué esto hace falta).
    if (window.Progress) {
      window.Progress.setUser(result.user);
      if (result.user) { Promise.resolve(window.Progress.syncFromRemote()).catch(() => {}); }
    }
    if (window.Vokabelheft && window.Vokabelheft.setUser) {
      window.Vokabelheft.setUser(result.user);
    }
    return result;
  }

  async function loginEmail(email) {
    if (CFG.DEMO_MODE) { demo.login(email); return { ok: true, demo: true }; }
    const redirect = new URL('cuenta.html', window.location.href).href;
    const { error } = await getClient().auth.signInWithOtp({
      email, options: { emailRedirectTo: redirect }
    });
    return { ok: !error, error };
  }

  async function loginPassword(email, password) {
    if (CFG.DEMO_MODE) { demo.login(email); return { ok: true, demo: true }; }
    const { data, error } = await getClient().auth.signInWithPassword({ email, password });
    return { ok: !error && !!(data && data.session), user: data && data.user, error };
  }

  async function signupPassword(email, password) {
    if (CFG.DEMO_MODE) { demo.login(email); return { ok: true, demo: true }; }
    const redirect = new URL('cuenta.html', window.location.href).href;
    const { data, error } = await getClient().auth.signUp({
      email, password, options: { emailRedirectTo: redirect }
    });
    return { ok: !error, session: !!(data && data.session), user: data && data.user, error };
  }

  async function resetPassword(email) {
    if (CFG.DEMO_MODE) return { ok: true, demo: true };
    const redirect = new URL('cuenta.html', window.location.href).href;
    const { error } = await getClient().auth.resetPasswordForEmail(email, { redirectTo: redirect });
    return { ok: !error, error };
  }

  async function loginGoogle() {
    if (CFG.DEMO_MODE) { demo.login('demo.google@ejemplo.com'); window.location.href = 'cuenta.html'; return; }
    const redirect = new URL('cuenta.html', window.location.href).href;
    await getClient().auth.signInWithOAuth({
      provider: 'google', options: { redirectTo: redirect }
    });
  }

  async function logout() {
    if (CFG.DEMO_MODE) { demo.logout(); return; }
    await getClient().auth.signOut();
  }

  // Header: reemplaza el link "Iniciar sesión" según el estado + muestra XP/Nivel si hay perfil
  let lastHeaderState = null;
  function renderHeaderXp(state) {
    const link = document.getElementById('authNavLink');
    if (!link || !link.parentNode) return;
    let pill = document.getElementById('headerXpBadge');
    if (!pill) {
      pill = document.createElement('a');
      pill.id = 'headerXpBadge';
      link.parentNode.insertBefore(pill, link);
    }
    const lang = (window.I18n && I18n.getLang) ? I18n.getLang() : 'de';
    const isPrem = !!(state && state.user && getAccess(state.user, state.profile).status === 'premium');
    if (isPrem && window.Progress && Progress.getXpSummary) {
      pill.hidden = false;
      const info = Progress.getXpSummary();
      const ent = getEntitlements(state.user, state.profile);
      const readyLvls = (Progress.getReadyLevels) ? Progress.getReadyLevels(ent) : [];
      const topReady = readyLvls.length ? readyLvls[readyLvls.length - 1] : null;
      const readyLabel = topReady ? (typeof topReady === 'string' ? topReady : topReady.level) : null;
      pill.className = 'header-xp-pill is-profile';
      pill.href = 'cuenta.html';
      pill.title = lang === 'de'
        ? `Level ${info.level} · Noch ${info.remainingXp} XP bis Level ${info.level + 1}`
        : lang === 'fr'
        ? `Niveau ${info.level} · Encore ${info.remainingXp} XP pour le Niveau ${info.level + 1}`
        : lang === 'en'
        ? `Level ${info.level} · ${info.remainingXp} XP to Level ${info.level + 1}`
        : `Nivel ${info.level} · Faltan ${info.remainingXp} XP para el Nivel ${info.level + 1}`;
      pill.innerHTML = `<span class="xp-lvl">⚡ Lvl ${info.level}</span><span class="xp-pts">${info.totalXp} XP</span>` +
        (info.streak > 0 ? `<span class="xp-streak">🔥 ${info.streak}</span>` : '') +
        (readyLabel ? `<span class="xp-ready-badge">🏆 ${readyLabel} Ready</span>` : '');
    } else {
      pill.hidden = true;
      pill.innerHTML = '';
    }
  }
  function isSwissOnlyAccount(user, profile) {
    if (!user) return false;
    const ent = getEntitlements(user, profile);
    return ent.mode === 'products' && ent.list.length > 0 && ent.list.every(p => p.exam === 'fide' || p.exam === 'kde');
  }

  function renderHeader(state) {
    lastHeaderState = state;
    const swissOnly = !!(state && state.user && isSwissOnlyAccount(state.user, state.profile));
    if (typeof window !== 'undefined') {
      window.__dexamioSwissStempi = swissOnly;
      window.__dexamioEntitlements = (state && state.user) ? getEntitlements(state.user, state.profile) : { mode: 'none', list: [] };
      try { document.dispatchEvent(new CustomEvent('dexamio:auth-ready', { detail: { state, entitlements: window.__dexamioEntitlements } })); } catch (e) {}
    }
    document.querySelectorAll('img.brand-mascot').forEach(img => {
      img.src = swissOnly ? 'assets/stempi-swiss.svg?v=20261216-flat2' : 'assets/stempi.svg?v=20261216-flat1';
    });
    const link = document.getElementById('authNavLink');
    if (!link) return;
    const label = link.querySelector('.btn-nav-label') || link;     // el botón nuevo trae ícono + <span> de texto
    const key = state.user ? 'nav2.myaccount' : 'header.login';
    link.href = state.user ? 'cuenta.html' : 'login.html';
    label.setAttribute('data-i18n', key);                          // así sobrevive a un cambio de idioma
    label.textContent = window.I18n ? window.I18n.t(key) : (state.user ? 'Mi cuenta' : 'Ingresar');
    link.setAttribute('data-i18n-aria-label', key);
    link.setAttribute('aria-label', label.textContent);
    renderHeaderXp(state);
  }
  try {
    document.addEventListener('stempi:xp-updated', () => { if (lastHeaderState) renderHeaderXp(lastHeaderState); });
    document.addEventListener('i18n:applied', () => { if (lastHeaderState) renderHeaderXp(lastHeaderState); });
  } catch (e) {}

  function formatHoursLeft(h) {
    if (h === Infinity) return '';
    const totalMin = Math.floor(h * 60);
    const hh = Math.floor(totalMin / 60), mm = totalMin % 60;
    return hh > 0 ? `${hh} h ${mm} min` : `${mm} min`;
  }

  return { init, loginEmail, loginPassword, signupPassword, resetPassword, loginGoogle, logout, getAccess, getEntitlements, isSwissOnlyAccount, canAccessTest, renderHeader, formatHoursLeft, demo, getClient, redeemCode, getGrants };
})();
