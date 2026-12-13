/* ============================================================
   ENGINES — registro: tipo de ejercicio → motor que lo renderiza.
   Cada motor expone render(mountEl, exercise) y devuelve un handle
   con { onGraded(cb), nextRowEl }.

   Para agregar un tipo nuevo (ej. multiple choice para Goethe):
     1. crear js/engines/mc-engine.js que defina window.MCEngine
     2. cargarlo en test.html ANTES de registry.js
     3. agregarlo acá: mc: window.MCEngine
   ============================================================ */
window.ENGINES = {
  ctest: window.CTestEngine,
  lesen: window.LesenEngine,          // Goethe A1 Lesen Teil 1–3
  schreiben: window.SchreibenEngine,  // Goethe A1 Schreiben Teil 1–2
  sprechen: window.SprechenEngine,    // Goethe A1 Sprechen Teil 1–3
  hoeren: window.HoerenEngine,        // Goethe A1 Hören Teil 1
  sprachbausteine: window.SprachbausteineEngine,  // ÖIF A1 Fit für Österreich · Sprachbausteine
  'fide-sprechen': window.FideSprechenEngine,     // fide A1 (CH) · Sprechen: Aufgabe 1 (Bildbeschreibung) + Aufgabe 2 (Interaktion)
  'fide-sprechen-a2': window.FideSprechenA2Engine,// fide A2 (CH) · Sprechen: Aufgabe 1 (Bild) + Aufgabe 2 (Telefonat) + Aufgabe 3 (Gespräch)
  'fide-sprechen-b1': window.FideSprechenB1Engine,// fide B1 (CH) · Sprechen: 1 Aufgabe (Gespräch, Themenwahl, 4 Fragen)
  'fide-mc': window.FideMcEngine,                 // fide (CH) · Lesen Multiple Choice (Aufgabe 9 Zusammenfassung, Aufgabe 11 Aussagen)
  // mc: window.MCEngine,            // Goethe/telc Lesen, Hören
  zuordnung: window.ZuordnungEngine,  // Goethe A2 Lesen Teil 4 · Personen ↔ Anzeigen
  'richtig-falsch': window.RichtigFalschEngine,  // telc A2 Lesen Teil 2 · Text + Richtig/Falsch
  janein: window.JaNeinEngine,        // ÖSD A1 Lesen Aufgabe 2 · Anzeigen + Fragen JA/NEIN
  rand: window.RandEngine,            // ÖSD B2 Lesen Aufgabe 3 · Text mit abgeschnittenem rechten Rand (Wortteile ergänzen)
  'testdaf-sprechen': window.TestdafSprechenEngine, // TestDaF (Papier) · Mündlicher Ausdruck: Vorbereitungszeit, Gesprächspartner, Sprechzeit, Musterantwort
  abschnitte: window.AbschnitteEngine, // TestDaF (digital) · Lesen Aufgabentyp 2 · Textabschnitte in die richtige Reihenfolge bringen
  satzfehler: window.SatzfehlerEngine, // TestDaF (digital) · Lesen Aufgabentyp 7 · Fehler in einer Zusammenfassung erkennen (Text + Grafik + anklickbare Sätze)
  luecke: window.LueckeEngine,        // ÖSD B2 Lesen Aufgabe 4 · Brief mit fehlenden Wörtern (ein Wort pro Lücke, freie Eingabe)
};

window.getEngine = function (type) {
  let engine = (window.ENGINES && window.ENGINES[type]) ? window.ENGINES[type] : null;
  if (!engine) {
    if (type === 'sprechen') engine = window.SprechenEngine;
    else if (type === 'ctest') engine = window.CTestEngine;
    else if (type === 'lesen') engine = window.LesenEngine;
    else if (type === 'schreiben') engine = window.SchreibenEngine;
    else if (type === 'hoeren') engine = window.HoerenEngine;
  }
  if (!engine) {
    console.error(`No hay motor registrado para el tipo "${type}"`);
  }
  return engine || null;
};
