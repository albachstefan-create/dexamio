/* ============================================================
   DATA-LOADER — carga los ejercicios de UN examen.
   · Modo ligero (por defecto cuando existe js/data-lite-manifest.js y no está window.DATA_LITE_OFF), generado por tools/build-data-lite.js:
       js/data-lite/<examen>/catalog.js        marcadores de TODOS los ejercicios del examen (id, exam, level, module, group) en el orden original;
                                                así los recuentos y el progreso por nivel (Progress.levelSummary, hub) son correctos aunque solo un módulo esté cargado
       js/data-lite/<examen>/<módulo>.js       ejercicios del módulo sin campos de idioma; DataLoader.fill los pone en lugar de sus marcadores
       js/data-lite/<examen>/<módulo>.<idioma>.js   campos del idioma actual (DataLoader.patch)
     Solo se carga el módulo pedido y UN idioma; al cambiar de idioma la página se recarga. Los archivos llevan ?v=<hash> (caché larga posible).
     Uso:  DataLoader.load('goethe', cb, { modules: ['lesen'] })   solo ese módulo
           DataLoader.load('goethe', cb, { modules: [] })          solo el catálogo (para recuentos)
           DataLoader.load('goethe', cb, { id: 'goethe-...' })     el módulo de ese ejercicio (si no se conoce: todos)
           DataLoader.load('goethe', cb)                           todos los módulos
   · Modo completo: los archivos de window.DATA_FILES (data-manifest.js), en orden, como si estuvieran escritos en el HTML (opts se ignora).
   ============================================================ */
window.DataLoader = (function () {
  const done = {}, catalogDone = {}, modDone = {};
  const lite = () => !!(window.DATA_LITE && !window.DATA_LITE_OFF);
  const lang = () => (window.I18n && I18n.getLang && I18n.getLang()) || 'en';
  const ver = p => (window.DATA_LITE && window.DATA_LITE.v) ? p + '?v=' + window.DATA_LITE.v : p;
  function script(src, cb) {
    const s = document.createElement('script');
    s.src = src; s.async = false; s.onload = cb; s.onerror = () => { console.warn('DataLoader: no se pudo cargar', src); cb(); };
    document.body.appendChild(s);
  }
  function indexById() { const m = {}; (window.EXERCISES || []).forEach(e => { if (e && e.id) m[e.id] = e; }); return m; }
  // Ejercicios completos de un módulo: sustituyen a sus marcadores del catálogo (mismo objeto, mismo orden)
  function fill(list) {
    const by = indexById();
    list.forEach(full => { const st = by[full.id]; if (st) Object.assign(st, full); else (window.EXERCISES = window.EXERCISES || []).push(full); });
  }
  // Sprachfelder einfügen: {id: {"items/3/explanationEs": text, "items/3/explanationI18n/de": text}}
  function patch(p) {
    const by = indexById();
    for (const id in p) {
      const ex = by[id]; if (!ex) continue;
      for (const path in p[id]) {
        const seg = path.split('/'); let o = ex;
        for (let i = 0; i < seg.length - 1; i++) { const k = /^\d+$/.test(seg[i]) ? +seg[i] : seg[i]; if (o[k] == null) o[k] = {}; o = o[k]; }
        o[seg[seg.length - 1]] = p[id][path];
      }
    }
  }
  function chain(files, cb) { if (!files.length) { cb(); return; } let left = files.length; const fin = () => { if (--left === 0) cb(); }; files.forEach(f => script(f, fin)); }
  function loadLite(exam, cb, opts) {
    window.DATA_LITE_ACTIVE = true;
    const L = window.DATA_LITE, l = L.langs.indexOf(lang()) >= 0 ? lang() : 'en', dir = 'js/data-lite/' + exam + '/', all = L.modules[exam] || [];
    // Si ya conocemos el módulo, descargamos catalog.js + módulo + idioma en paralelo (async=false respeta el orden de ejecución)
    if (opts && Array.isArray(opts.modules)) {
      const files = [];
      if (!catalogDone[exam]) { catalogDone[exam] = true; files.push(ver(dir + 'catalog.js')); }
      opts.modules.filter(m => all.indexOf(m) >= 0).forEach(m => {
        if (!modDone[exam + '/' + m]) { modDone[exam + '/' + m] = true; files.push(ver(dir + m + '.js'), ver(dir + m + '.' + l + '.js')); }
      });
      chain(files, cb);
      return;
    }
    const withCatalog = next => { if (catalogDone[exam]) next(); else script(ver(dir + 'catalog.js'), () => { catalogDone[exam] = true; next(); }); };
    withCatalog(() => {
      let mods = all;
      if (opts && opts.id) { const st = indexById()[opts.id]; if (st && all.indexOf(st.module) >= 0) mods = [st.module]; }
      const files = [];
      mods.forEach(m => { if (!modDone[exam + '/' + m]) { modDone[exam + '/' + m] = true; files.push(ver(dir + m + '.js'), ver(dir + m + '.' + l + '.js')); } });
      chain(files, cb);
    });
  }
  function load(exam, cb, opts) {
    if (lite() && window.DATA_LITE.exams.indexOf(exam) >= 0) { loadLite(exam, cb, opts); return; }
    if (done[exam]) { cb(); return; }
    const files = (window.DATA_FILES && window.DATA_FILES[exam]) || [];
    if (!files.length) { done[exam] = true; cb(); return; }
    let left = files.length;
    const finish = () => { if (--left === 0) { done[exam] = true; cb(); } };
    files.forEach(f => script(f, finish));
  }
  return { load, patch, fill };
})();
