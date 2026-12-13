/* ============================================================
   REVIEW-CORE — Wiederholungsplan (Leitner-Kästen) für korrigierte Übungen. Reine Funktionen, keine Seite nötig (auch nav.js nutzt sie für die Anzeige).
   Jede korrigierte Übung bekommt einen Kasten (0–4) und einen Fälligkeitstermin; Kasten 5 = gelernt (kein Termin mehr).
     Ergebnis ≥ 90 %: Kasten +2   |   70–89 %: Kasten +1   |   < 70 %: zurück auf Kasten 0
     Abstände je Kasten: 0 → 1 Tag, 1 → 3, 2 → 7, 3 → 14, 4 → 30 Tage
   Gespeichert (lokal, in Progress: nivelo_progress_v1 → completed[id]): box, due (ISO), last {pct, at}, tries, meta {t, e, l, m}.
   Alte Einträge ohne «box» (vor dieser Funktion): ≥ 90 % gelten als gelernt (damit bei bestehenden Konten nicht alles auf einmal fällig wird);
   70–89 % Kasten 1, darunter Kasten 0; Termin = letzte Aktivität + Abstand.
   Der Plan liegt nur lokal (Gerät); synchronisiert wird weiter nur das beste Ergebnis (user_progress).
   ============================================================ */
window.ReviewCore = (function () {
  const DAY = 86400000, INTERVAL = [1, 3, 7, 14, 30], MASTERED = 5;
  const boxFromPct = p => p >= 90 ? 2 : p >= 70 ? 1 : 0;
  const boxOf = e => !e ? 0 : (e.box != null ? e.box : (e.pct >= 90 ? MASTERED : boxFromPct(e.pct || 0)));
  function dueMs(e) {
    if (!e) return null;
    const b = boxOf(e); if (b >= MASTERED) return null;
    if (e.due) return Date.parse(e.due);
    const at = Date.parse((e.last && e.last.at) || e.at); return isNaN(at) ? null : at + INTERVAL[b] * DAY;
  }
  // Nach einer Korrektur: neuer Kasten und Termin (prev = bisheriger Eintrag oder undefined)
  function update(prev, pctNow, nowIso) {
    const base = prev ? boxOf(prev) : 0;
    const box = pctNow >= 90 ? Math.min(MASTERED, base + 2) : pctNow >= 70 ? Math.min(MASTERED, base + 1) : 0;
    const due = box >= MASTERED ? null : new Date(Date.parse(nowIso) + INTERVAL[box] * DAY).toISOString();
    return { box, due, last: { pct: pctNow, at: nowIso }, tries: ((prev && prev.tries) || (prev ? 1 : 0)) + 1 };
  }
  // Warteschlange aller nicht gelernten Übungen, früheste Fälligkeit zuerst
  // seeds: vorgemerkte Übungen ohne bisheriges Ergebnis {id: {meta, at, src}} (z. B. Fehler aus dem Einstufungstest) — sofort fällig, solange sie nicht korrigiert wurden
  function queue(completed, nowMs, seeds) {
    nowMs = nowMs == null ? Date.now() : nowMs;
    const out = [];
    for (const id in (seeds || {})) { if (completed && completed[id]) continue; const s = seeds[id], at = Date.parse(s.at) || nowMs; out.push({ id, dueMs: at, due: at <= nowMs, overdueDays: Math.max(0, Math.floor((nowMs - at) / DAY)), box: 0, pct: null, best: null, tries: 0, meta: s.meta || null, seed: s.src || true }); }
    for (const id in (completed || {})) {
      const e = completed[id], d = dueMs(e); if (d == null) continue;
      out.push({ id, dueMs: d, due: d <= nowMs, overdueDays: Math.max(0, Math.floor((nowMs - d) / DAY)), box: boxOf(e), pct: e.last ? e.last.pct : e.pct, best: e.pct, tries: e.tries || 1, meta: e.meta || null });
    }
    out.sort((a, b) => a.dueMs - b.dueMs || (a.pct == null ? -1 : b.pct == null ? 1 : a.pct - b.pct));
    return out;
  }
  const dueCount = (completed, nowMs, seeds) => queue(completed, nowMs, seeds).filter(x => x.due).length;
  return { INTERVAL, MASTERED, DAY, boxOf, dueMs, update, queue, dueCount };
})();
