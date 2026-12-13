/* ============================================================
   WORTLISTE CORE — validador compartido para todas las listas.
   Uso:
     const chk = Wortliste.forLevel('A2');   // acumulativo: A1 + A2
     chk.check(text) -> { total, unknown, properNounCandidates, coverage }
     Wortliste.forExam('dtz')                // A1 + A2 + B1 + DTZ

   Las listas oficiales omiten palabras derivables (Vorwort): "Bewerbung" no
   figura si "bewerben" sí. Por eso el validador acepta derivaciones:
   -ung (verbo), -in/-innen (masculino), -er (verbo), -keit/-heit (adjetivo),
   -lich/-isch/-bar (base), y compuestos si ambas partes son conocidas.
   Heurístico: la revisión final es humana.
   ============================================================ */
window.Wortliste = (function () {
  const LEVEL_ORDER = ['A1', 'A2', 'B1'];  // B2: no hay Wortliste oficial de Goethe
  const REGISTRY = {};                      // 'A1' -> data, 'A2' -> data, 'B1' -> data, 'DTZ' -> data

  function register(key, data) { REGISTRY[key.toUpperCase()] = data; }

  // Formas de palabras función / verbos auxiliares siempre aceptadas
  const FUNCTION_WORDS = ['der','die','das','den','dem','des','ein','eine','einen','einem','einer','eines','kein','keine','keinen','keinem','keiner',
    'am','im','ins','ans','zum','zur','beim','vom','aufs','sich','mich','dich','mir','dir','uns','euch','ihm','ihn','ihr','ihnen','sie','es','er','wir','ich','du',
    'mein','meine','meinen','meinem','meiner','dein','deine','deinen','deinem','deiner','sein','seine','seinen','seinem','seiner','unser','unsere','unseren','unserem','unserer','euer','eure','euren','eurem','eurer',
    'dieser','diese','dieses','diesen','diesem','jener','jene','jenes','jenen','jenem','welcher','welche','welches','welchen','welchem',
    'bin','bist','ist','sind','seid','war','warst','waren','wart','wäre','wären','gewesen','habe','hast','hat','habt','haben','hatte','hattest','hatten','hätte','hätten','gehabt',
    'werde','wirst','wird','werden','werdet','wurde','wurden','würde','würden','geworden','worden',
    'kann','kannst','könnt','können','konnte','konnten','könnte','könnten','will','willst','wollt','wollen','wollte','wollten',
    'muss','musst','müsst','müssen','musste','mussten','müsste','soll','sollst','sollt','sollen','sollte','sollten','darf','darfst','dürft','dürfen','durfte','durften','dürfte',
    'mag','magst','mögt','mögen','mochte','möchte','möchtest','möchten','möchtet',
    'gibt','gib','nimm','sprich','hilf','lies','sieh','iss','sei','komm','geh','mach','weiß','weißt','tut','tu','wusste','wussten',
    'monat','monate','monaten','nicht','nichts','nie','niemand','man','wer','wen','wem','was','wo','wie','wann','warum','woher','wohin','und','oder','aber','denn','sondern','doch','ja','nein','auch','noch','schon','nur','sehr','so','zu','zur'];

  // Nombres propios que aparecen en nuestros textos (no cuentan como fuera de nivel).
  // En alemán TODOS los sustantivos van en mayúscula, así que no se puede detectar
  // un nombre propio por la mayúscula: hay que listarlos.
  const PROPER_NOUNS = new Set(['Deutschland','Deutschlands','Lateinamerika','Argentinien','Spanien','Europa','Europas','Berlin','München','Hamburg','Wien','Zürich','Schweiz','Österreich','Italien','Frankreich','Brasilien','Mexiko','Kolumbien','Chile',
    'Lateinamerikaner','Lateinamerikanerin','Lateinamerikanern','DAAD','WhatsApp','Deutschlandticket','Erasmus','Mo','Di','Mi','Do','Fr','Sa','So','Tel','Dr','ca','Re','ml','kg','km','m²','Nr','St','Ebene','Gate','Terminal','Check','WLAN','App','Online','Shop','Prepaid','Yoga','Zumba','Sauna','Pool','Popcorn','Buffet','Sushi','Pizza','Pasta','Steak','Steaks','Cocktail','Cocktails','Karaoke','Chor','DJ','Spanisch','Englisch','Französisch','Italienisch','Portugiesisch','Türkisch','Arabisch','Russisch','Polnisch','Goethe','Telc','Fide','Bürgeramt','Schufa','Jobcenter','Anmeldung','Immatrikulation']);

  const SUFFIXES = ['ungen','ung','innen','in','keit','heit','lich','isch','bar','ern','est','et','en','em','er','es','st','e','n','s','t'];

  function buildChecker(dataList) {
    const base = new Set();
    const add = w => { if (w) base.add(w.toLowerCase()); };
    dataList.forEach(data => {
      (data.lemmas || []).forEach(e => {
        const lem = (e.lemma || '').replace(/-$/, '');
        lem.split(/\s+/).forEach(add);
        (e.forms || []).forEach(f => f.split(/\s+/).forEach(add));
        // plural markers "-e", "-en", "¨-e", "-s" ...
        const mk = e.markers || '';
        mk.split(',').map(x => x.trim()).forEach(m => {
          const mm = m.match(/^¨?-(\w+)$/);
          if (mm) {
            add(lem + mm[1]);
            if (m.startsWith('¨')) add(umlaut(lem) + mm[1]);
          }
          if (m === '¨-' || m === '¨') add(umlaut(lem));
        });
        // Umlaut pluralization hints written as "ä, -e" (A1 style)
        if (/[äöüÄÖÜ],/.test(mk) || /^[äöüÄÖÜ]$/.test(mk.trim())) { const u = umlaut(lem); add(u); ['e','er','en','n'].forEach(s => add(u + s)); }
      });
      Object.values(data.gruppen || {}).flat().forEach(w => String(w).split(/\s+/).forEach(add));
    });
    FUNCTION_WORDS.forEach(add);

    function umlaut(word) {
      const map = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };
      const lw = word.toLowerCase();
      // "au" -> "äu" (Haus -> Häuser); si no, última vocal a/o/u
      const au = lw.lastIndexOf('au');
      let idx = Math.max(lw.lastIndexOf('a'), lw.lastIndexOf('o'), lw.lastIndexOf('u'));
      if (au >= 0 && au === idx - 1) idx = au;
      if (idx < 0) return word;
      return word.slice(0, idx) + map[word[idx]] + word.slice(idx + 1);
    }

    function has(w) { return base.has(w.toLowerCase()); }

    function deUmlaut(w) { return w.replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/Ä/g, 'A').replace(/Ö/g, 'O').replace(/Ü/g, 'U'); }

    function knownSimple(w) {
      if (has(w)) return true;
      for (const s of SUFFIXES) {
        if (w.length > s.length + 2 && w.endsWith(s) && has(w.slice(0, -s.length))) return true;
      }
      // conjugado -> infinitivo (también con Umlaut: fährt -> fahren, läuft -> laufen)
      for (const s of ['t', 'st', 'e', 'en', 'et', 'est']) {
        if (w.endsWith(s)) {
          const stem = w.slice(0, -s.length);
          if (has(stem + 'en') || has(deUmlaut(stem) + 'en') || has(stem + 'n') || has(deUmlaut(stem) + 'n')) return true;
        }
      }
      // participio ge-...-t / ge-...-en
      const m = w.match(/^ge(.+?)(t|en)$/);
      if (m && (has(m[1] + 'en') || has(m[1] + 'n'))) return true;
      // elisión de -e- en adjetivos: teure -> teuer, dunkle -> dunkel, teuren -> teuer
      for (const s of ['e', 'en', 'er', 'es', 'em']) {
        if (w.endsWith(s)) {
          const stem = w.slice(0, -s.length);
          if (stem.length > 3 && has(stem.slice(0, -1) + 'e' + stem.slice(-1))) return true;
        }
      }
      // plurales latinos: Stipendien -> Stipendium, Studien -> Studium, Visa -> Visum, Museen -> Museum, Zentren -> Zentrum
      let pm = w.match(/^(.+?)ien$/);   if (pm && has(pm[1] + 'ium')) return true;
      pm = w.match(/^(.+?)a$/);         if (pm && has(pm[1] + 'um')) return true;
      pm = w.match(/^(.+?)een$/);       if (pm && has(pm[1] + 'eum')) return true;
      pm = w.match(/^(.+?)ren$/);       if (pm && has(pm[1] + 'rum')) return true;
      return false;
    }

    function knownDerived(w) {
      const lw = w.toLowerCase();
      // -ung / -ungen <- verbo
      let m = lw.match(/^(.+?)ung(en)?$/);
      if (m && (has(m[1] + 'en') || has(m[1] + 'n'))) return true;
      // -in / -innen <- masculino
      m = lw.match(/^(.+?)(in|innen)$/);
      if (m && has(m[1])) return true;
      // -keit / -heit / -schaft <- adjetivo o sustantivo
      m = lw.match(/^(.+?)(keit|heit|schaft)(en)?$/);
      if (m && (has(m[1]) || has(m[1] + 'e'))) return true;
      // -er / -erin <- verbo (Arbeiter)
      m = lw.match(/^(.+?)er(s|n|innen|in)?$/);
      if (m && has(m[1] + 'en')) return true;
      // -lich / -isch / -bar / -los / -voll <- base
      m = lw.match(/^(.+?)(lich|isch|bar|los|voll)(e|en|er|es|em)?$/);
      if (m && (has(m[1]) || has(m[1] + 'e') || has(m[1] + 'en'))) return true;
      // un- prefijo
      if (lw.startsWith('un') && knownSimple(lw.slice(2))) return true;
      // compuesto: dos partes conocidas (mín. 3 letras cada una), opcional 's'/'n'/'en' de unión
      for (let i = 3; i <= lw.length - 3; i++) {
        const left = lw.slice(0, i), right = lw.slice(i);
        const leftOk = knownSimple(left) || knownSimple(left + 'en') || knownSimple(left + 'e')
          || (left.endsWith('s') && (knownSimple(left.slice(0, -1)) || knownSimple(left.slice(0, -1) + 'en')))
          || (left.endsWith('n') && knownSimple(left.slice(0, -1)))
          || (left.endsWith('en') && knownSimple(left.slice(0, -2)));
        if (leftOk && (knownSimple(right) || knownSimple(cap(right)))) return true;
      }
      return false;
    }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

    function knownGrammar(w) {
      const lw = w.toLowerCase();
      // comparativo / superlativo: größer, größte, wichtigsten, schnellste, am besten…
      let m = lw.match(/^(.+?)(er|ere|eren|erer|eres|erem|ste|sten|ster|stes|stem|st|este|esten|ester|estes|estem|est|te|ten|ter|tes|tem)$/);
      if (m) {
        const stem = m[1];
        for (const cand of [stem, deUmlaut(stem), stem + 'e', deUmlaut(stem) + 'e']) {
          if (has(cand)) return true;
        }
      }
      // numerales compuestos: zweiundzwanzig, vierundzwanzigsten, dreihundert
      m = lw.match(/^(.+?)und(.+?)(ste|sten|ster|stes|te|ten|ter|tes)?$/);
      if (m && has(m[1]) && has(m[2])) return true;
      m = lw.match(/^(.+?)(hundert|tausend)(.*)$/);
      if (m && (has(m[1]) || m[1] === '') && (m[3] === '' || has(m[3]) || knownGrammar(m[3]))) return true;
      // ordinales: zwanzigsten, dritten, ersten
      m = lw.match(/^(.+?)(te|ten|ter|tes|tem|ste|sten|ster|stes|stem)$/);
      if (m && has(m[1])) return true;
      return false;
    }

    function known(word) { return knownSimple(word) || knownDerived(word) || knownGrammar(word); }

    function check(text) {
      const tokens = text.replace(/[„“"'().,;:!?…\-–—/]/g, ' ').split(/\s+/).filter(Boolean);
      const unknown = [];
      tokens.forEach(t => {
        if (/^\d+$/.test(t)) return;
        if (!known(t) && !unknown.includes(t)) unknown.push(t);
      });
      const properNouns = unknown.filter(w => PROPER_NOUNS.has(w));
      const nonProper = unknown.filter(w => !properNouns.includes(w));
      const coverage = tokens.length ? Math.round(((tokens.length - nonProper.length) / tokens.length) * 100) : 100;
      return { total: tokens.length, unknown, properNounCandidates: properNouns, outOfLevel: nonProper, coverage, ok: nonProper.length === 0 };
    }

    return { check, known, size: base.size };
  }

  function forLevel(level) {
    const upto = LEVEL_ORDER.slice(0, LEVEL_ORDER.indexOf(level.toUpperCase()) + 1);
    const lists = upto.map(l => REGISTRY[l]).filter(Boolean);
    if (!lists.length) throw new Error('No hay listas cargadas para ' + level);
    return buildChecker(lists);
  }
  function forExam(examId) {
    if (examId === 'dtz') return buildChecker(['A1', 'A2', 'B1', 'DTZ'].map(l => REGISTRY[l]).filter(Boolean));
    return forLevel('B1');
  }

  return { register, forLevel, forExam, LEVEL_ORDER };
})();

if (typeof module !== 'undefined') module.exports = { Wortliste: window.Wortliste };
