/* ============================================================
   EXAM BRAND — nombres de marca por examen, usados en los motores
   (pin-note superior y línea "Formato: ..."). Los ejercicios de telc A1
   son copias de los de Goethe A1 con id propio (ver exercises-telc-*.js);
   esto asegura que muestren el nombre correcto sin duplicar el motor.
   ============================================================ */
window.examBrand = function (exam, level) {
  if (exam === 'allgemein' && level === 'A1') return { pin: 'A1', formato: 'Wortschatz A1 nach Themenfeldern (Start Deutsch 1)' };   // Wortschatz statt Grammatik
  if (exam === 'allgemein') return { pin: `${level || 'A1'}`, formato: `Grammatik ${level || 'A1'} (Lehrwerk Schritte)` };   // contenido por nivel, no por examen
  if (exam === 'telchs') return { pin: 'telc C1 Hochschule', formato: 'telc Deutsch C1 Hochschule' };
  if (exam === 'telcb') return { pin: 'telc C1 Beruf', formato: 'telc Deutsch C1 Beruf' };
  if (exam === 'dsh') return { pin: 'DSH', formato: 'DSH (Deutsche Sprachprüfung für den Hochschulzugang)' };
  if (exam === 'telc' && level && level !== 'A1') return { pin: `telc ${level}`, formato: `telc Deutsch ${level}` };
  if (exam === 'telc') return { pin: 'telc A1', formato: 'telc Deutsch A1' };
  if (exam === 'oesd' && level === 'B1') return { pin: 'ÖSD B1', formato: 'ÖSD Zertifikat B1 (Österreich)' };
  if (exam === 'oesd') return { pin: `ÖSD ${level || 'A1'}`, formato: `ÖSD Zertifikat ${level || 'A1'} (Österreich)` };
  if (exam === 'oif' && level === 'A2') return { pin: 'ÖIF A2', formato: 'ÖIF-Test (Neu) A2 – Fit für Österreich' };
  if (exam === 'oif') return { pin: 'ÖIF A1', formato: 'A1 – Fit für Österreich' };
  if (exam === 'kde') return { pin: `KDE ${level || 'A2'}`, formato: `KDE (Kantonaler Deutschtest im Einbürgerungsverfahren, Kanton Zürich) ${level || 'A2'}` };
  if (exam === 'fide') return { pin: `fide ${level || 'A1'}`, formato: 'fide (Schweiz) · Deutsch' };   // Niveau aus der Übung (A1, A2, B1), nicht fest A1
  if (exam === 'lid') return { pin: 'Einbürgerungstest', formato: 'Einbürgerungstest / Test «Leben in Deutschland» (BAMF)' };
  if (exam === 'pflege') return { pin: `telc Pflege ${level || 'B2'}`, formato: `telc Deutsch B1·B2 Pflege (${level || 'B2'})` };
  if (exam === 'testdafp') return { pin: `TestDaF Papier ${level || 'B2'}`, formato: `TestDaF (Papierversion), Niveau ${level || 'B2'} (TDN 3–5)` };
  if (exam === 'testdafd') return { pin: `TestDaF digital ${level || 'B2'}`, formato: `TestDaF (digital), Niveau ${level || 'B2'} (TDN 3–5)` };
  if (exam === 'dtb') return { pin: `DTB ${level || 'B1'}`, formato: `Deutsch-Test für den Beruf ${level || 'B1'} (telc / BAMF)` };
  if (exam === 'dtoe') return { pin: `DTÖ ${level || 'B1'}`, formato: `DTÖ (Deutsch-Test für Österreich) ${level || 'B1'}` };
  if (exam === 'dtz') return { pin: `DTZ ${level || 'A2'}`, formato: `DTZ (Deutsch-Test für Zuwanderer) ${level || 'A2'}` };
  if (exam === 'goethe' && level && level !== 'A1') return { pin: `Goethe ${level}`, formato: `Goethe-Zertifikat ${level}` };
  return { pin: 'Goethe A1', formato: 'Goethe-Zertifikat A1' };
};
