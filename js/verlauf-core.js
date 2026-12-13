/* ============================================================
   VERLAUF-CORE — Auswertung des Versuchsprotokolls (Progress.getLog): Verlauf nach Tagen, Veränderung je Übung, Durchschnitt je Bereich, Wochenbericht.
   Reine Funktionen (testbar). Ein Protokolleintrag: { id, pct, at (ISO), m (Bereich), e (Prüfung), l (Niveau), t (Titel) }, ältester zuerst.
   «Tag» = lokaler Kalendertag des Geräts. Das Protokoll liegt nur auf dem Gerät (letzte 300 Versuche) und beginnt mit der Einführung dieser Funktion.
   ============================================================ */
window.VerlaufCore = (function () {
  const DAY = 86400000;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayOf = at => iso(new Date(at));
  const shift = (day, n) => { const [y, m, d] = day.split('-').map(Number), x = new Date(y, m - 1, d + n); return iso(x); };
  // Veränderung gegenüber dem vorigen Versuch derselben Übung (Punkte) oder null beim ersten Versuch
  function withDelta(log) {
    const last = {}; return log.map(e => { const d = last[e.id] != null ? e.pct - last[e.id] : null; last[e.id] = e.pct; return Object.assign({}, e, { delta: d, day: dayOf(e.at) }); });
  }
  // Letzte n Versuche, neueste zuerst, nach Tagen gruppiert: [{day, items:[…]}]
  function groupByDay(log, n) {
    const rows = withDelta(log).slice().reverse().slice(0, n || 60), out = [];
    rows.forEach(r => { let g = out[out.length - 1]; if (!g || g.day !== r.day) { g = { day: r.day, items: [] }; out.push(g); } g.items.push(r); });
    return out;
  }
  // Durchschnitt je Bereich über die letzten `days` Tage (heute eingeschlossen): { bereich: {avg, n} }
  function moduleAverages(log, days, now) {
    const today = iso(now || new Date()), from = shift(today, -(days - 1)), acc = {};
    log.forEach(e => { const d = dayOf(e.at); if (d < from || d > today || !e.m) return; const a = acc[e.m] = acc[e.m] || { sum: 0, n: 0 }; a.sum += e.pct; a.n++; });
    const out = {}; Object.keys(acc).forEach(m => { out[m] = { avg: Math.round(acc[m].sum / acc[m].n), n: acc[m].n }; }); return out;
  }
  // Wochenbericht: die letzten 7 Kalendertage (heute eingeschlossen) gegen die 7 davor
  function weekReport(log, now) {
    const today = iso(now || new Date()), from = shift(today, -6), prevFrom = shift(today, -13), prevTo = shift(today, -7);
    const cur = log.filter(e => { const d = dayOf(e.at); return d >= from && d <= today; }), prev = log.filter(e => { const d = dayOf(e.at); return d >= prevFrom && d <= prevTo; });
    const avg = a => a.length ? Math.round(a.reduce((s, e) => s + e.pct, 0) / a.length) : null;
    const perDay = []; for (let i = 6; i >= 0; i--) { const d = shift(today, -i); perDay.push({ day: d, n: cur.filter(e => dayOf(e.at) === d).length }); }
    const mods = moduleAverages(cur, 7, now), measured = Object.keys(mods).filter(m => mods[m].n >= 2).sort((a, b) => mods[b].avg - mods[a].avg);
    const a = avg(cur), pa = avg(prev);
    return { attempts: cur.length, days: perDay.filter(x => x.n > 0).length, avg: a, prevAvg: pa, delta: a != null && pa != null ? a - pa : null, perDay,
      best: measured.length >= 2 ? { m: measured[0], avg: mods[measured[0]].avg, n: mods[measured[0]].n } : null,
      weak: measured.length >= 2 ? { m: measured[measured.length - 1], avg: mods[measured[measured.length - 1]].avg, n: mods[measured[measured.length - 1]].n } : null };
  }
  return { iso, dayOf, shift, withDelta, groupByDay, moduleAverages, weekReport };
})();
