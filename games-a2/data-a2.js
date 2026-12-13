/* ==========================================================================
   DEXAMIO · A2 SPIELE-DATEN (Niveau A2 · Grammatik, Artikel, Vokabular, Sprechen)
   ========================================================================== */
window.GAMES_A2_DATA = {
  // 1. ARTIKEL-TRAINING A2: der / die / das + Plural & Merkhilfe
  artikelNouns: [
    // Familie, Alltag & Wohnen
    { w: "Verwandte", a: "die", pl: "die Verwandten", book: 1, es: "pariente (f.)", en: "relative (f.)", tip: "Plural: die Verwandten (substantiviertes Adjektiv)" },
    { w: "Nachbar", a: "der", pl: "die Nachbarn", book: 1, es: "vecino", en: "neighbor (m.)", tip: "Schwaches Nomen: der Nachbar → den Nachbarn" },
    { w: "Umzug", a: "der", pl: "die Umzüge", book: 1, es: "mudanza", en: "move / relocation", tip: "der Umzug → die Umzüge" },
    { w: "Müll", a: "der", pl: "—", book: 1, es: "basura", en: "trash / waste", tip: "der Müll (ohne Plural)" },
    { w: "Tonne", a: "die", pl: "die Tonnen", book: 1, es: "contenedor / cubo", en: "bin", tip: "Nomen auf -e → meistens die" },
    { w: "Decke", a: "die", pl: "die Decken", book: 1, es: "techo / manta", en: "ceiling / blanket", tip: "die Decke (hängt an der Decke)" },
    { w: "Teppich", a: "der", pl: "die Teppiche", book: 1, es: "alfombra", en: "carpet / rug", tip: "der Teppich → die Teppiche" },
    { w: "Regal", a: "das", pl: "die Regale", book: 1, es: "estantería", en: "shelf", tip: "das Regal → die Regale" },
    { w: "Keller", a: "der", pl: "die Keller", book: 1, es: "sótano", en: "basement", tip: "Nomen auf -er sind oft maskulin (der)" },
    { w: "Treppenhaus", a: "das", pl: "die Treppenhäuser", book: 1, es: "escalera (portal)", en: "stairwell", tip: "Grundwort: das Haus" },

    // Essen, Haushalt & Arbeitswelt
    { w: "Einladung", a: "die", pl: "die Einladungen", book: 1, es: "invitación", en: "invitation", tip: "Nomen auf -ung sind immer feminin (die)" },
    { w: "Rezept", a: "das", pl: "die Rezepte", book: 1, es: "receta", en: "recipe / prescription", tip: "das Rezept → die Rezepte" },
    { w: "Messer", a: "das", pl: "die Messer", book: 1, es: "cuchillo", en: "knife", tip: "Ausnahme auf -er: das Messer" },
    { w: "Gabel", a: "die", pl: "die Gabeln", book: 1, es: "tenedor", en: "fork", tip: "die Gabel → die Gabeln" },
    { w: "Löffel", a: "der", pl: "die Löffel", book: 1, es: "cuchara", en: "spoon", tip: "der Löffel → die Löffel" },
    { w: "Teller", a: "der", pl: "die Teller", book: 1, es: "plato", en: "plate", tip: "der Teller → die Teller" },
    { w: "Bewerbung", a: "die", pl: "die Bewerbungen", book: 1, es: "solicitud de empleo", en: "job application", tip: "Nomen auf -ung → immer die" },
    { w: "Lebenslauf", a: "der", pl: "die Lebensläufe", book: 1, es: "currículum", en: "CV / résumé", tip: "Grundwort: der Lauf" },
    { w: "Vertrag", a: "der", pl: "die Verträge", book: 1, es: "contrato", en: "contract", tip: "der Vertrag → die Verträge" },
    { w: "Gehalt", a: "das", pl: "die Gehälter", book: 1, es: "sueldo / salario", en: "salary", tip: "das Gehalt → die Gehälter" },
    { w: "Pause", a: "die", pl: "die Pausen", book: 1, es: "pausa / descanso", en: "break", tip: "Nomen auf -e → meistens die" },

    // Sport, Schule, Feste
    { w: "Verein", a: "der", pl: "die Vereine", book: 1, es: "club / asociación", en: "club / association", tip: "der Verein → die Vereine" },
    { w: "Mannschaft", a: "die", pl: "die Mannschaften", book: 1, es: "equipo", en: "team", tip: "Nomen auf -schaft sind immer feminin (die)" },
    { w: "Gesundheit", a: "die", pl: "—", book: 1, es: "salud", en: "health", tip: "Nomen auf -heit sind immer feminin (die)" },
    { w: "Zeugnis", a: "das", pl: "die Zeugnisse", book: 1, es: "boletín / certificado", en: "report card / certificate", tip: "Nomen auf -nis sind oft neutral (das)" },
    { w: "Abschluss", a: "der", pl: "die Abschlüsse", book: 1, es: "título / graduación", en: "degree / graduation", tip: "der Abschluss → die Abschlüsse" },
    { w: "Unterricht", a: "der", pl: "—", book: 1, es: "clase / enseñanza", en: "lessons / class", tip: "der Unterricht" },
    { w: "Hochzeit", a: "die", pl: "die Hochzeiten", book: 1, es: "boda", en: "wedding", tip: "Grundwort: die Zeit" },
    { w: "Glückwunsch", a: "der", pl: "die Glückwünsche", book: 1, es: "felicitación", en: "congratulation", tip: "Grundwort: der Wunsch" },

    // Musik, Konsum, Medien, Auto, Reisen, Geld, Kindheit
    { w: "Konzert", a: "das", pl: "die Konzerte", book: 2, es: "concierto", en: "concert", tip: "das Konzert → die Konzerte" },
    { w: "Lied", a: "das", pl: "die Lieder", book: 2, es: "canción", en: "song", tip: "das Lied → die Lieder" },
    { w: "Flohmarkt", a: "der", pl: "die Flohmärkte", book: 2, es: "mercadillo", en: "flea market", tip: "Grundwort: der Markt" },
    { w: "Rechnung", a: "die", pl: "die Rechnungen", book: 2, es: "factura", en: "bill / invoice", tip: "Nomen auf -ung → immer die" },
    { w: "Garantie", a: "die", pl: "die Garantien", book: 2, es: "garantía", en: "warranty", tip: "Nomen auf -ie → meistens die" },
    { w: "Bildschirm", a: "der", pl: "die Bildschirme", book: 2, es: "pantalla", en: "screen", tip: "Grundwort: der Schirm" },
    { w: "Nachricht", a: "die", pl: "die Nachrichten", book: 2, es: "mensaje / noticia", en: "message / news", tip: "die Nachricht → die Nachrichten" },
    { w: "Führerschein", a: "der", pl: "die Führerscheine", book: 2, es: "carnet de conducir", en: "driver's license", tip: "Grundwort: der Schein" },
    { w: "Stau", a: "der", pl: "die Staus", book: 2, es: "atasco", en: "traffic jam", tip: "der Stau → die Staus" },
    { w: "Werkstatt", a: "die", pl: "die Werkstätten", book: 2, es: "taller", en: "repair shop / garage", tip: "die Werkstatt → die Werkstätten" },
    { w: "Flugzeug", a: "das", pl: "die Flugzeuge", book: 2, es: "avión", en: "airplane", tip: "Nomen mit -zeug sind oft neutral (das)" },
    { w: "Gepäck", a: "das", pl: "—", book: 2, es: "equipaje", en: "luggage", tip: "Nomen mit Ge- sind oft neutral (das)" },
    { w: "Strand", a: "der", pl: "die Strände", book: 2, es: "playa", en: "beach", tip: "der Strand → die Strände" },
    { w: "Konto", a: "das", pl: "die Konten", book: 2, es: "cuenta bancaria", en: "bank account", tip: "Fremdwort auf -o → das Konto" },
    { w: "Überweisung", a: "die", pl: "die Überweisungen", book: 2, es: "transferencia", en: "bank transfer", tip: "Nomen auf -ung → immer die" },
    { w: "Kindheit", a: "die", pl: "—", book: 2, es: "infancia", en: "childhood", tip: "Nomen auf -heit → immer die" },
    { w: "Erinnerung", a: "die", pl: "die Erinnerungen", book: 2, es: "recuerdo", en: "memory", tip: "Nomen auf -ung → immer die" }
  ],

  // 1b. ARTIKEL & DEKLINATION IM SATZ (A2)
  artikelSentences: [
    { q: "Die Lampe hängt an ___ Decke. (Wo? + die Decke)", opts: ["der", "die", "dem", "den"], ans: "der", book: 1, exp: "Wo? + Dativ: an der Decke." },
    { q: "Kann ich das Buch auf ___ Tisch legen? (Wohin? + der Tisch)", opts: ["den", "dem", "der", "das"], ans: "den", book: 1, exp: "Wohin? + Akkusativ: auf den Tisch." },
    { q: "Stell bitte die Flasche in ___ Kühlschrank! (Wohin? + der Kühlschrank)", opts: ["den", "dem", "der", "das"], ans: "den", book: 1, exp: "Wohin? (stellen) + Akkusativ: in den Kühlschrank." },
    { q: "Das Sofa steht neben ___ Regal. (Wo? + das Regal)", opts: ["dem", "das", "den", "der"], ans: "dem", book: 1, exp: "Wo? (stehen) + Dativ: neben dem Regal." },
    { q: "Ich brauche ___ neuen Vertrag. (der Vertrag, Akkusativ)", opts: ["einen", "ein", "einem", "einer"], ans: "einen", book: 1, exp: "Maskulin Akkusativ: einen neuen Vertrag." },
    { q: "Das ist ___ guter Freund von mir. (der Freund, Nominativ)", opts: ["ein", "einen", "einem", "eine"], ans: "ein", book: 2, exp: "Nominativ maskulin: ein guter Freund." },
    { q: "Ich habe ___ neue Jacke gekauft. (die Jacke, Akkusativ)", opts: ["eine", "einen", "einer", "ein"], ans: "eine", book: 2, exp: "Feminin Akkusativ: eine neue Jacke." },
    { q: "Der ___ Kollege hilft mir oft. (bestimmter Artikel, Nominativ)", opts: ["neue", "neuer", "neuen", "neues"], ans: "neue", book: 2, exp: "Nach bestimmtem Artikel im Nominativ Singular: der neue Kollege." },
    { q: "Sie trägt ein ___ Kleid. (das Kleid, unbest. Artikel Akkusativ)", opts: ["schönes", "schöne", "schönen", "schöner"], ans: "schönes", book: 2, exp: "Nach «ein» im Neutrum: ein schönes Kleid (-es)." },
    { q: "Wir fahren im Sommer an ___ Meer. (Wohin? + das Meer)", opts: ["das", "dem", "den", "der"], ans: "das", book: 2, exp: "Wohin? an + das Meer (ans Meer)." },
    { q: "Gestern waren wir in ___ Bergen. (Wo? + Plural)", opts: ["den", "die", "der", "dem"], ans: "den", book: 2, exp: "Wo? Dativ Plural: in den Bergen (-n)." },
    { q: "Er kommt aus ___ Schweiz. (die Schweiz)", opts: ["der", "die", "dem", "den"], ans: "der", book: 2, exp: "aus + Dativ: die Schweiz → aus der Schweiz." }
  ],

  // 2. GRAMMATIK-TRAINING A2: Satzbau-Puzzles
  grammatikPuzzles: [
    { tiles: ["Ich", "bin", "müde,", "weil", "ich", "viel", "arbeite."], ans: "Ich bin müde, weil ich viel arbeite.", book: 1, exp: "Nebensatz mit «weil»: Das konjugierte Verb steht ganz am Ende." },
    { tiles: ["Die", "Lampe", "hängt", "über", "dem", "Tisch."], ans: "Die Lampe hängt über dem Tisch.", book: 1, exp: "Wechselpräposition (Wo?): über + Dativ (dem Tisch)." },
    { tiles: ["Ich", "stelle", "die", "Tasche", "unter", "den", "Stuhl."], ans: "Ich stelle die Tasche unter den Stuhl.", book: 1, exp: "Wechselpräposition (Wohin?): unter + Akkusativ (den Stuhl)." },
    { tiles: ["Wenn", "du", "Zeit", "hast,", "komm", "vorbei!"], ans: "Wenn du Zeit hast, komm vorbei!", book: 1, exp: "Nebensatz auf Position 1 → der Hauptsatz beginnt direkt mit dem Verb." },
    { tiles: ["Du", "solltest", "mehr", "Sport", "machen."], ans: "Du solltest mehr Sport machen.", book: 1, exp: "Ratschlag mit Konjunktiv II: solltest + Infinitiv am Ende." },
    { tiles: ["Ich", "interessiere", "mich", "sehr", "für", "Musik."], ans: "Ich interessiere mich sehr für Musik.", book: 1, exp: "Reflexives Verb mit Präposition: sich interessieren für + Akkusativ." },
    { tiles: ["Darauf", "habe", "ich", "keine", "Lust."], ans: "Darauf habe ich keine Lust.", book: 1, exp: "Präpositionaladverb «darauf» auf Position 1 → Verb auf Position 2." },
    { tiles: ["Es", "ist", "wichtig,", "dass", "wir", "pünktlich", "sind."], ans: "Es ist wichtig, dass wir pünktlich sind.", book: 1, exp: "Nebensatz mit «dass»: konjugiertes Verb am Satzende." },
    { tiles: ["Früher", "wollte", "ich", "Pilot", "werden."], ans: "Früher wollte ich Pilot werden.", book: 1, exp: "Präteritum Modalverb: wollte (Pos. 2) + Infinitiv am Ende." },
    { tiles: ["Jan", "schenkt", "seiner", "Freundin", "ein", "Buch."], ans: "Jan schenkt seiner Freundin ein Buch.", book: 1, exp: "Wortstellung mit zwei Nomen: Dativ (Person) vor Akkusativ (Sache)." },
    { tiles: ["Dimi", "empfiehlt", "es", "ihm", "sehr."], ans: "Dimi empfiehlt es ihm sehr.", book: 1, exp: "Mit zwei Pronomen: Akkusativpronomen (es) vor Dativpronomen (ihm)!" },
    { tiles: ["Ich", "hätte", "gern", "mehr", "Freizeit."], ans: "Ich hätte gern mehr Freizeit.", book: 2, exp: "Wunsch mit Konjunktiv II: Ich hätte gern …" },
    { tiles: ["Könnten", "Sie", "mir", "bitte", "sagen,", "wann", "der", "Zug", "fährt?"], ans: "Könnten Sie mir bitte sagen, wann der Zug fährt?", book: 2, exp: "Indirekte Frage: Fragewort (wann) + Subjekt + Verb am Ende." },
    { tiles: ["Ich", "weiß", "nicht,", "ob", "das", "Geschäft", "offen", "ist."], ans: "Ich weiß nicht, ob das Geschäft offen ist.", book: 2, exp: "Indirekte Ja-/Nein-Frage mit «ob» + Verb am Ende." },
    { tiles: ["Als", "Kind", "war", "ich", "oft", "am", "Meer."], ans: "Als Kind war ich oft am Meer.", book: 2, exp: "Präteritum von sein: ich war." }
  ],

  // 2b. GRAMMATIK-TRAINING B: Lücken-Blitz A2
  grammatikQuiz: [
    { q: "Ich komme heute später, ___ ich im Stau stehe.", opts: ["weil", "denn", "oder", "aber"], ans: 0, book: 1, exp: "«weil» schickt das Verb ans Satzende (stehe); nach «denn» stünde es auf Position 2." },
    { q: "Ist ___ hier? – Nein, niemand ist im Büro.", opts: ["jemand", "niemand", "etwas", "nichts"], ans: 0, book: 1, exp: "Für Personen in Fragen: jemand ↔ niemand." },
    { q: "Das Bild ___ an der Wand.", opts: ["hängt", "legt", "stellt", "setzt"], ans: 0, book: 1, exp: "Position ohne Bewegung (Wo?): hängen / stehen / liegen / sitzen." },
    { q: "Ich ___ den Laptop auf den Schreibtisch.", opts: ["lege", "liege", "sitze", "stehe"], ans: 0, book: 1, exp: "Bewegung (Wohin?): legen (+ Akkusativ) vs. liegen (+ Dativ)." },
    { q: "___ du einen Fehler machst, kannst du mich fragen.", opts: ["Wenn", "Dass", "Weil", "Ob"], ans: 0, book: 1, exp: "Bedingung: wenn (= falls / immer wenn)." },
    { q: "Wir warten schon lange ___ den Bus.", opts: ["auf", "für", "über", "an"], ans: 0, book: 1, exp: "Verb mit Präposition: warten auf + Akkusativ." },
    { q: "___ freust du dich? – Auf den Urlaub!", opts: ["Worauf", "Darauf", "Wofür", "Dafür"], ans: 0, book: 1, exp: "Frage nach einer Sache mit Präposition: wo(r)- + auf → Worauf?" },
    { q: "Als Kind ___ ich nicht allein reisen.", opts: ["durfte", "darf", "gedurft", "dürfen"], ans: 0, book: 1, exp: "Präteritum von dürfen (ich): durfte." },
    { q: "Ich glaube, ___ er morgen kommt.", opts: ["dass", "weil", "wenn", "ob"], ans: 0, book: 1, exp: "Meinung / Aussage einleiten: Ich glaube, dass …" },
    { q: "Ich ___ gern eine Million Euro!", opts: ["hätte", "wäre", "würde", "hatte"], ans: 0, book: 2, exp: "Irrealer Wunsch mit haben → Konjunktiv II: hätte." },
    { q: "Wenn ich Zeit hätte, ___ ich nach Italien fahren.", opts: ["würde", "wäre", "hätte", "bin"], ans: 0, book: 2, exp: "Konjunktiv II mit anderem Verb: würde + Infinitiv (fahren)." },
    { q: "Das ist ein ___ Film! (der Film)", opts: ["toller", "tolle", "tolles", "tollen"], ans: 0, book: 2, exp: "Nach «ein» im Nominativ maskulin: ein toller Film (-er)." },
    { q: "Ich nehme die ___ Tasche. (die Tasche, Akkusativ)", opts: ["schwarze", "schwarzer", "schwarzen", "schwarzes"], ans: 0, book: 2, exp: "Nach bestimmtem Artikel (die) im Akkusativ feminin: die schwarze Tasche." },
    { q: "Können Sie mir sagen, ___ die Bank geöffnet hat?", opts: ["ob", "dass", "weil", "wenn"], ans: 0, book: 2, exp: "Indirekte Ja-/Nein-Frage → ob." },
    { q: "Ich habe mein Handy ___ einem Freund bekommen.", opts: ["von", "aus", "bei", "nach"], ans: 2, exp: "Person als Herkunft/Quelle → von + Dativ." },
    { q: "Er hat ein Konto bei der Bank ___. (eröffnen)", opts: ["eröffnet", "geeröffnet", "eröffnete", "eröffnen"], ans: 0, book: 2, exp: "Verben mit untrennbarem Präfix (er-, be-, ver-) bilden das Perfekt OHNE ge-!" }
  ],

  // 3. VOKABULAR-TRAINING A2: Themenfelder
  vokabularSets: [
    {
      topic: "Alltag, Familie & Nachbarn",
      book: 1,
      items: [
        { de: "die Verwandten", es: "los parientes", en: "relatives" },
        { de: "der Umzug", es: "la mudanza", en: "move / relocation" },
        { de: "die Hausordnung", es: "normas de la casa", en: "house rules" },
        { de: "trennen (Müll)", es: "separar (basura)", en: "to sort (trash)" },
        { de: "sich streiten", es: "discutir / pelearse", en: "to argue" },
        { de: "sich entschuldigen", es: "disculparse", en: "to apologize" },
        { de: "einverstanden sein", es: "estar de acuerdo", en: "to agree" },
        { de: "überrascht", es: "sorprendido/a", en: "surprised" },
        { de: "peinlich", es: "vergonzoso", en: "embarrassing" }
      ]
    },
    {
      topic: "Arbeitswelt & Beruf",
      book: 1,
      items: [
        { de: "die Bewerbung", es: "solicitud de empleo", en: "job application" },
        { de: "das Vorstellungsgespräch", es: "entrevista de trabajo", en: "job interview" },
        { de: "die Erfahrung", es: "experiencia", en: "experience" },
        { de: "der Vertrag", es: "contrato", en: "contract" },
        { de: "die Überstunde", es: "hora extra", en: "overtime hour" },
        { de: "kündigen", es: "renunciar / despedir", en: "to quit / give notice" },
        { de: "sich bewerben", es: "postularse", en: "to apply for a job" },
        { de: "zuverlässig", es: "fiable / puntual", en: "reliable" },
        { de: "selbstständig", es: "autónomo", en: "self-employed" }
      ]
    },
    {
      topic: "Sport, Schule & Feste",
      book: 1,
      items: [
        { de: "sich bewegen", es: "moverse / hacer ejercicio", en: "to move / exercise" },
        { de: "fit bleiben", es: "mantenerse en forma", en: "to stay fit" },
        { de: "der Verein", es: "club / asociación", en: "club" },
        { de: "das Zeugnis", es: "boletín de notas", en: "report card" },
        { de: "die Prüfung bestehen", es: "aprobar el examen", en: "to pass the exam" },
        { de: "die Hochzeit", es: "boda", en: "wedding" },
        { de: "empfehlen", es: "recomendar", en: "to recommend" },
        { de: "schenken", es: "regalar", en: "to gift" },
        { de: "gratulieren", es: "felicitar", en: "to congratulate" }
      ]
    },
    {
      topic: "Konsum, Medien & Technik",
      book: 2,
      items: [
        { de: "der Flohmarkt", es: "mercadillo", en: "flea market" },
        { de: "umtauschen", es: "cambiar (un producto)", en: "to exchange" },
        { de: "die Rechnung", es: "factura", en: "invoice / bill" },
        { de: "die Garantie", es: "garantía", en: "warranty" },
        { de: "herunterladen", es: "descargar", en: "to download" },
        { de: "speichern", es: "guardar (archivo)", en: "to save" },
        { de: "die Nachricht", es: "mensaje / noticia", en: "message / news" },
        { de: "gebraucht", es: "de segunda mano", en: "used / second-hand" },
        { de: "preiswert", es: "económico / buena relación calidad-precio", en: "good value" }
      ]
    },
    {
      topic: "Auto, Reisen & Geld",
      book: 2,
      items: [
        { de: "der Führerschein", es: "carnet de conducir", en: "driver's license" },
        { de: "der Stau", es: "atasco", en: "traffic jam" },
        { de: "die Werkstatt", es: "taller mecánico", en: "garage / repair shop" },
        { de: "übernachten", es: "pasar la noche", en: "to stay overnight" },
        { de: "die Sehenswürdigkeit", es: "lugar turístico", en: "sight / attraction" },
        { de: "das Konto eröffnen", es: "abrir una cuenta", en: "to open an account" },
        { de: "Geld abheben", es: "sacar dinero", en: "to withdraw money" },
        { de: "die Überweisung", es: "transferencia", en: "bank transfer" },
        { de: "sparen", es: "ahorrar", en: "to save (money)" }
      ]
    }
  ],

  vokabularQuiz: [
    { q: "Bei einem ___ bringt man alle Möbel in die neue Wohnung.", opts: ["Umzug", "Vertrag", "Stau", "Konto"], ans: 0, book: 1, exp: "der Umzug = Wohnungswechsel." },
    { q: "In Deutschland muss man Glas, Papier und Plastik ___.", opts: ["trennen", "schenken", "kündigen", "sparen"], ans: 0, book: 1, exp: "Müll trennen = Papier, Glas, Bio und Restmüll sortieren." },
    { q: "Ich möchte mich auf diese Stelle ___. Hier ist mein Lebenslauf.", opts: ["bewerben", "streiten", "übernachten", "eröffnen"], ans: 0, book: 1, exp: "sich auf eine Stelle bewerben." },
    { q: "Wenn man krank ist, geht man mit dem ___ in die Apotheke.", opts: ["Rezept", "Zeugnis", "Gepäck", "Verein"], ans: 0, book: 1, exp: "das Rezept vom Arzt." },
    { q: "Die Jacke ist zu klein. Kann ich sie ___?", opts: ["umtauschen", "herunterladen", "gratulieren", "trennen"], ans: 0, book: 2, exp: "umtauschen = gegen eine andere Größe/Ware tauschen." },
    { q: "Auf der Autobahn war ein langer ___, deshalb kamen wir spät.", opts: ["Stau", "Flohmarkt", "Löffel", "Strand"], ans: 0, book: 2, exp: "im Stau stehen = viele Autos, nichts bewegt sich." },
    { q: "Am Geldautomaten kann man Bargeld ___.", opts: ["abheben", "kündigen", "sparen", "speichern"], ans: 0, book: 2, exp: "Geld abheben = Bargeld am Automaten holen." },
    { q: "Auf dem ___ kann man gebrauchte Bücher und Kleidung günstig kaufen.", opts: ["Flohmarkt", "Bahnhof", "Treppenhaus", "Unterricht"], ans: 0, book: 2, exp: "der Flohmarkt = Markt für gebrauchte Sachen." }
  ],

  // 4. SPRECHEN-SPIEL A2: 14 Themen als Teile (adaptiert auf A2-Niveau, ohne Kapitelangaben)
  sprechenThemen: [
    {
      id: "verwandtschaft",
      title: "Verwandtschaft & Familie",
      icon: "👨‍👩‍👧‍👦",
      cards: [
        { q: "Wie oft treffen Sie Ihre Verwandten und zu welchen Anlässen?", redemittel: ["Ich treffe meine Verwandten meistens …", "Wir sehen uns oft an Geburtstagen / Feiertagen, weil …"], muster: "Ich treffe meine Verwandten leider nicht oft, weil sie weit weg wohnen. Aber zu Weihnachten kommen alle zusammen." },
        { q: "Mit wem in Ihrer Familie verstehen Sie sich besonders gut und warum?", redemittel: ["Ich verstehe mich sehr gut mit …, weil …", "Wir haben viele gemeinsame Interessen, zum Beispiel …"], muster: "Ich verstehe mich besonders gut mit meiner Schwester, weil wir oft zusammen kochen und über alles sprechen können." },
        { q: "Wohnen Ihre Familienmitglieder in derselben Stadt oder in verschiedenen Ländern?", redemittel: ["Ein Teil meiner Familie wohnt in …", "Meine Tante / Mein Onkel lebt seit … Jahren in …"], muster: "Meine Eltern wohnen noch in meiner Heimatstadt, aber mein Cousin lebt seit fünf Jahren in Österreich." },
        { q: "Wie bleiben Sie mit Verwandten in Kontakt, die weit weg wohnen?", redemittel: ["Wir telefonieren oft per Video.", "Ich schicke ihnen Nachrichten und Fotos."], muster: "Wir machen am Wochenende oft ein Videogespräch und schicken uns jeden Tag Fotos in unserer Familiengruppe." }
      ]
    },
    {
      id: "muell",
      title: "Wohnen & Mülltrennung",
      icon: "♻️",
      cards: [
        { q: "Wie funktioniert die Mülltrennung in Ihrem Wohnhaus oder Ihrer Stadt?", redemittel: ["Bei uns gibt es verschiedene Tonnen für …", "Papier, Glas und Plastik werfen wir in …"], muster: "Vor unserem Haus stehen vier Tonnen: für Papier, Biomüll, Verpackungen und Restmüll. Glas bringen wir zum Container." },
        { q: "Was machen Sie mit alten Möbeln oder Kleidung, die Sie nicht mehr brauchen?", redemittel: ["Alte Kleidung gebe ich … / verkaufe ich …", "Man kann gute Sachen auch verschenken."], muster: "Gute Kleidung gebe ich in einen Altkleidercontainer oder verkaufe sie online. Alte Möbel bringe ich zum Wertstoffhof." },
        { q: "Welche Regeln gibt es in Ihrem Mietshaus (z. B. Ruhezeiten, Treppenhaus)?", redemittel: ["Laut Hausordnung muss man …", "Ab 22 Uhr darf man nicht mehr …"], muster: "Bei uns gibt es ab 22 Uhr Nachtruhe. Außerdem muss jede Woche eine andere Wohnung das Treppenhaus putzen." },
        { q: "Wie ist das Verhältnis zu Ihren Nachbarn?", redemittel: ["Meine Nachbarn sind sehr hilfsbereit / freundlich.", "Manchmal helfen wir uns beim …"], muster: "Meine Nachbarn sind sehr nett. Wenn ich im Urlaub bin, gießen sie meine Blumen und nehmen Pakete an." }
      ]
    },
    {
      id: "essen",
      title: "Essen & Einladungen",
      icon: "🍽️",
      cards: [
        { q: "Was kochen Sie gern, wenn Sie Freunde zum Essen einladen?", redemittel: ["Wenn ich Gäste einlade, koche ich meistens …", "Als Nachtisch mache ich gern …"], muster: "Wenn Freunde kommen, koche ich gern Pasta mit frischem Gemüse und einem großen Salat. Danach gibt es Kuchen." },
        { q: "Was bringen Sie mit, wenn Sie bei jemandem zu Besuch sind?", redemittel: ["Ich bringe meistens … mit.", "Ein kleines Geschenk wie … passt immer gut."], muster: "Ich bringe meistens Blumen, gute Schokolade oder eine Flasche Saft oder Wein mit." },
        { q: "Essen Sie oft im Restaurant oder kochen Sie lieber zu Hause?", redemittel: ["Ich koche lieber zu Hause, weil …", "Ab und zu gehe ich mit Freunden ins Restaurant."], muster: "Unter der Woche koche ich meistens selbst, weil es gesünder und billiger ist. Am Wochenende gehe ich manchmal aus." },
        { q: "Gibt es ein typisches Gericht aus Ihrem Heimatland, das Sie empfehlen können?", redemittel: ["Ich kann … sehr empfehlen.", "Man macht es aus … und es schmeckt …"], muster: "Ich empfehle Ihnen ein traditionelles Reisgericht aus meinem Land. Es ist leicht gewürzt und schmeckt sehr lecker." }
      ]
    },
    {
      id: "arbeit",
      title: "Arbeit & Beruf",
      icon: "💼",
      cards: [
        { q: "Was ist für Sie bei der Arbeit besonders wichtig (Kollegen, Gehalt, Arbeitszeiten)?", redemittel: ["Für mich ist am wichtigsten, dass …", "Ein gutes Team ist mir wichtiger als …"], muster: "Mir ist wichtig, dass die Atmosphäre im Team gut ist und die Arbeitszeiten flexibel sind." },
        { q: "Arbeiten Sie lieber im Homeoffice oder im Büro / vor Ort? Warum?", redemittel: ["Ich arbeite lieber …, weil …", "Im Büro kann man besser mit den Kollegen sprechen."], muster: "Ich arbeite gern zwei Tage im Homeoffice, weil ich dann keinen Weg habe, aber im Büro treffe ich gern mein Team." },
        { q: "Hatten Sie schon einmal ein Vorstellungsgespräch? Wie war es?", redemittel: ["Vor … Monaten hatte ich ein Gespräch bei …", "Zuerst war ich nervös, aber dann …"], muster: "Ja, letztes Jahr hatte ich ein Vorstellungsgespräch in einer Firma. Die Fragen waren fair und ich war sehr froh danach." },
        { q: "Welche Tipps geben Sie jemandem für eine gute Bewerbung?", redemittel: ["Du solltest auf jeden Fall …", "Es ist wichtig, dass der Lebenslauf …"], muster: "Man sollte einen klaren Lebenslauf schreiben und alle Zeugnisse beilegen. Pünktlichkeit beim Gespräch ist auch sehr wichtig." }
      ]
    },
    {
      id: "sport",
      title: "Sport & Fitness",
      icon: "🏃",
      cards: [
        { q: "Wie halten Sie sich fit und wie oft treiben Sie Sport?", redemittel: ["Ich bewege mich … pro Woche.", "Ich interessiere mich besonders für …"], muster: "Ich gehe dreimal pro Woche joggen und fahre fast jeden Tag mit dem Fahrrad zur Arbeit." },
        { q: "Machen Sie lieber Sport allein oder in einer Mannschaft / im Verein?", redemittel: ["Im Verein macht es mehr Spaß, weil …", "Allein bin ich flexibler mit der Zeit."], muster: "Ich spiele lieber in einer Mannschaft, weil man zusammen trainiert und neue Leute kennenlernt." },
        { q: "Welche Gesundheitstipps finden Sie im Alltag sinnvoll?", redemittel: ["Es ist wichtig, dass man genug …", "Man sollte weniger … und mehr …"], muster: "Man sollte viel Wasser trinken, wenig Zucker essen und jeden Tag mindestens 30 Minuten spazieren gehen." },
        { q: "Worauf haben Sie in Ihrer Freizeit im Moment am meisten Lust?", redemittel: ["Darauf habe ich im Moment große Lust: …", "Ich würde gern einmal … ausprobieren."], muster: "Ich hätte große Lust, einen Tanzkurs zu machen oder am Wochenende eine lange Wanderung zu planen." }
      ]
    },
    {
      id: "schule",
      title: "Schule & Ausbildung",
      icon: "🎓",
      cards: [
        { q: "Wie war Ihre Schulzeit? Was waren Ihre Lieblingsfächer?", redemittel: ["Als Kind ging ich gern / nicht so gern zur Schule.", "Mein Lieblingsfach war …, weil …"], muster: "Ich bin gern zur Schule gegangen. Meine Lieblingsfächer waren Biologie und Sprachen, weil die Lehrer sehr gut waren." },
        { q: "Was wollten Sie als Kind oder Jugendlicher später werden?", redemittel: ["Früher wollte ich … werden.", "Ich habe davon geträumt, … zu arbeiten."], muster: "Als Kind wollte ich immer Ärztin werden, später habe ich mich aber mehr für Technik interessiert." },
        { q: "Warum ist ein guter Schulabschluss oder eine Ausbildung heute wichtig?", redemittel: ["Es ist wichtig, dass man … hat, denn …", "Mit einer guten Ausbildung findet man leichter …"], muster: "Es ist wichtig, dass man eine gute Ausbildung macht, weil man dann bessere Chancen auf einen sicheren Job hat." },
        { q: "Wie lernen Sie persönlich am besten neue deutsche Wörter?", redemittel: ["Ich lerne am besten, wenn ich …", "Mir helfen Karteikarten / Spiele / Filme."], muster: "Ich schreibe neue Wörter in ein Heft und wiederhole sie jeden Abend zehn Minuten mit Beispielsätzen." }
      ]
    },
    {
      id: "hilfe",
      title: "Ältere Menschen & Hilfe",
      icon: "🤝",
      cards: [
        { q: "Wie können junge Menschen älteren Nachbarn im Alltag helfen?", redemittel: ["Man kann für sie … (einkaufen / schwere Taschen tragen).", "Es ist schön, wenn man sich Zeit nimmt für …"], muster: "Man kann älteren Nachbarn schwere Einkäufe nach oben tragen oder ihnen manchmal am Computer helfen." },
        { q: "Haben Sie schon einmal jemandem geholfen oder um Hilfe gebeten?", redemittel: ["Letzte Woche habe ich … geholfen.", "Könnten Sie mir bitte …?"], muster: "Ja, beim Umzug haben mir drei Freunde geholfen. Danach habe ich ihnen ein großes Abendessen gekocht." },
        { q: "Was macht ein gutes Zusammenleben zwischen Jung und Alt aus?", redemittel: ["Wichtig sind Respekt und Geduld.", "Man kann viel voneinander lernen, weil …"], muster: "Ältere Menschen haben viel Lebenserfahrung, und junge Menschen können ihnen bei moderner Technik helfen." },
        { q: "Wie möchten Sie selbst später im Alter wohnen?", redemittel: ["Im Alter möchte ich gern … wohnen.", "Ich wünsche mir eine ruhige Wohnung in der Nähe von …"], muster: "Ich möchte im Alter in einer kleinen, hellen Wohnung wohnen, nicht weit von meiner Familie und einem Park." }
      ]
    },
    {
      id: "musik",
      title: "Musik & Konzerte",
      icon: "🎵",
      cards: [
        { q: "Welche Musik hören Sie gern und wann hören Sie Musik?", redemittel: ["Ich höre am liebsten … (Pop / Rock / Klassik).", "Beim Kochen oder im Zug höre ich immer …"], muster: "Ich höre sehr gern Pop und Jazz, besonders morgens im Zug und abends beim Kochen." },
        { q: "Waren Sie schon einmal auf einem Konzert? Wie war das Erlebnis?", redemittel: ["Letztes Jahr war ich auf einem Konzert in …", "Die Stimmung war … und die Musik …"], muster: "Ja, vor zwei Jahren war ich auf einem Open-Air-Konzert. Die Stimmung war fantastisch und wir haben viel getanzt." },
        { q: "Spielen Sie ein Musikinstrument oder würden Sie gern eines lernen?", redemittel: ["Ich spiele … / Ich würde gern … lernen.", "Als Kind habe ich … gespielt."], muster: "Ich spiele kein Instrument, aber ich hätte gern Zeit, Gitarre zu lernen." },
        { q: "Was machen Sie am liebsten am Wochenende, wenn Sie Kultur erleben möchten?", redemittel: ["Ich gehe gern ins Kino / Theater / Museum.", "Ich würde dir empfehlen, … zu besuchen."], muster: "Ich gehe gern ins Kino oder besuche eine Fotoausstellung, weil ich mich sehr für Kunst interessiere." }
      ]
    },
    {
      id: "einkauf",
      title: "Flohmarkt & Online-Shopping",
      icon: "🛍️",
      cards: [
        { q: "Kaufen Sie lieber im Geschäft, online oder auf dem Flohmarkt ein?", redemittel: ["Kleidung kaufe ich lieber im Geschäft, weil …", "Auf dem Flohmarkt finde ich oft …"], muster: "Bücher und Technik kaufe ich oft online, aber Kleidung probiere ich lieber direkt im Geschäft an." },
        { q: "Welche Vorteile und Nachteile hat das Einkaufen im Internet?", redemittel: ["Ein Vorteil ist, dass …", "Ein Nachteil ist, dass man die Sachen nicht … kann."], muster: "Online hat man viel Auswahl und gute Preise, aber manchmal passt die Größe nicht und man muss das Paket zurückschicken." },
        { q: "Haben Sie schon einmal etwas umgetauscht? Warum?", redemittel: ["Ich habe einmal … umgetauscht, weil …", "Zum Glück hatte ich noch die Rechnung."], muster: "Ja, ich habe eine neue Lampe umgetauscht, weil sie zu Hause nicht funktioniert hat. Mit dem Kassenzettel war das kein Problem." },
        { q: "Was finden Sie auf einem Flohmarkt besonders interessant?", redemittel: ["Auf dem Flohmarkt suche ich gern nach …", "Gebrauchte Sachen sind oft preiswert und …"], muster: "Ich mag alte Bücher, schöne Tassen und Vintage-Jacken. Außerdem kann man auf dem Flohmarkt über den Preis verhandeln." }
      ]
    },
    {
      id: "handy",
      title: "Handy & Medien",
      icon: "📱",
      cards: [
        { q: "Wofür benutzen Sie Ihr Handy im Alltag am meisten?", redemittel: ["Ich benutze mein Handy vor allem für …", "Ohne meine Apps für … wäre der Alltag schwerer."], muster: "Ich benutze mein Handy für Nachrichten, Fahrpläne, Musik und natürlich zum Deutschlernen." },
        { q: "Wie viele Stunden am Tag verbringen Sie ungefähr am Bildschirm?", redemittel: ["Ich glaube, ich schaue etwa … Stunden aufs Handy.", "Am Abend versuche ich, das Handy …"], muster: "Ungefähr zwei bis drei Stunden am Tag. Abends ab neun Uhr lege ich das Handy weg und lese ein Buch." },
        { q: "Welche App hilft Ihnen beim Deutschlernen oder im Alltag besonders?", redemittel: ["Ich finde … sehr praktisch, weil …", "Damit kann ich … üben / nachsehen."], muster: "Ich benutze ein Wörterbuch und eine Lern-App, mit der ich jeden Tag zehn Minuten Artikel und Wörter übe." },
        { q: "Finden Sie, dass Kinder und Jugendliche heute zu viel Zeit am Handy sind?", redemittel: ["Ich meine, dass …", "Einerseits …, andererseits …"], muster: "Ich denke, dass feste Regeln wichtig sind. Einerseits lernen Kinder viel am Tablet, andererseits sollten sie auch draußen spielen." }
      ]
    },
    {
      id: "auto",
      title: "Auto & Verkehr",
      icon: "🚗",
      cards: [
        { q: "Haben Sie einen Führerschein und fahren Sie gern Auto?", redemittel: ["Ja, ich habe seit … Jahren den Führerschein.", "In der Großstadt fahre ich lieber mit …"], muster: "Ja, ich habe den Führerschein seit sechs Jahren. In der Stadt fahre ich aber lieber U-Bahn, weil es kaum Parkplätze gibt." },
        { q: "Welche Verkehrsmittel nutzen Sie für den Weg zur Arbeit oder zum Kurs?", redemittel: ["Normalerweise fahre ich mit …", "Wenn das Wetter schön ist, nehme ich das Fahrrad."], muster: "Meistens nehme ich den Bus oder die S-Bahn. Im Sommer fahre ich bei schönem Wetter oft mit dem Fahrrad." },
        { q: "Was tun Sie, wenn Sie im Stau stehen oder Ihr Zug Verspätung hat?", redemittel: ["Wenn der Zug Verspätung hat, … ich.", "Dann höre ich … oder rufe … an."], muster: "Wenn ich im Stau stehe, höre ich ein Hörbuch oder Musik und bleibe ruhig. Bei der Arbeit schreibe ich kurz eine Nachricht." },
        { q: "Sollte der öffentliche Nahverkehr (Bus und Bahn) günstiger sein? Was meinen Sie?", redemittel: ["Ich finde, dass Bus und Bahn … sein sollten.", "Dann würden mehr Menschen …"], muster: "Ja, wenn Tickets günstiger sind, lassen mehr Menschen ihr Auto zu Hause, und das ist besser für die Umwelt." }
      ]
    },
    {
      id: "reisen",
      title: "Reisen & Urlaub",
      icon: "✈️",
      cards: [
        { q: "Wohin fahren Sie am liebsten in den Urlaub: ans Meer, in die Berge oder in eine Stadt?", redemittel: ["Ich fahre am liebsten … (ans Meer / in die Berge).", "Dort kann man wunderbar …"], muster: "Ich fahre am liebsten ans Meer, weil ich gern schwimme und am Strand entspanne." },
        { q: "Wie planen Sie Ihre Reisen (Hotel, Ferienwohnung, Zug oder Flugzeug)?", redemittel: ["Ich buche meistens … online.", "Ich reise gern mit …, weil …"], muster: "Ich buche immer eine kleine Ferienwohnung und reise innerhalb Europas am liebsten mit dem Zug." },
        { q: "Erzählen Sie von einer schönen Reise, die Sie gemacht haben!", redemittel: ["Vor … Jahren bin ich nach … gereist.", "Am besten hat mir … gefallen."], muster: "Vor zwei Jahren war ich in Wien. Das Wetter war sonnig, wir haben viele Museen besucht und leckeren Kuchen gegessen." },
        { q: "Was darf in Ihrem Reisegepäck auf keinen Fall fehlen?", redemittel: ["Auf jeden Fall nehme ich … mit.", "Ohne meinen / meine … fahre ich nicht los."], muster: "Mein Reisepass, bequeme Schuhe, mein Ladegerät und ein gutes Buch dürfen im Koffer nicht fehlen." }
      ]
    },
    {
      id: "geld",
      title: "Geld & Bank",
      icon: "💳",
      cards: [
        { q: "Zahlen Sie lieber mit Karte, Smartphone oder bar?", redemittel: ["Ich bezahle fast immer mit …", "Für kleine Beträge habe ich gern Bargeld dabei."], muster: "Im Supermarkt zahle ich immer mit Karte, weil es schnell geht. Auf dem Markt oder im Café zahle ich oft bar." },
        { q: "Nutzen Sie Online-Banking für Überweisungen?", redemittel: ["Ja, ich mache fast alle Überweisungen online.", "Das spart viel Zeit, weil …"], muster: "Ja, ich bezahle meine Miete und Rechnungen per Online-Banking. So muss ich nicht zur Bank gehen." },
        { q: "Wofür sparen Sie im Moment oder wofür geben Sie gern Geld aus?", redemittel: ["Ich spare im Moment für …", "Geld gebe ich besonders gern für … aus."], muster: "Ich spare im Moment für eine große Sommerreise. Außerdem gebe ich gern Geld für gutes Essen mit Freunden aus." },
        { q: "Können Sie erklären, wie man ein Bankkonto eröffnet? (Indirekte Frage / Tipp)", redemittel: ["Man braucht dafür … (einen Pass / eine Anmeldung).", "Wissen Sie, ob man einen Termin braucht?"], muster: "Man nimmt seinen Pass und die Meldebescheinigung mit zur Bank oder eröffnet das Konto direkt online." }
      ]
    },
    {
      id: "kindheit",
      title: "Kindheit & Erinnerungen",
      icon: "🧸",
      cards: [
        { q: "Wo sind Sie aufgewachsen und wie war Ihr Zuhause als Kind?", redemittel: ["Als Kind habe ich in … gelebt.", "Unser Haus / Unsere Wohnung hatte …"], muster: "Ich bin in einer kleinen Stadt am Fluss aufgewachsen. Wir hatten ein Haus mit einem großen Garten." },
        { q: "Was haben Sie als Kind nach der Schule am liebsten gespielt?", redemittel: ["Nach der Schule habe ich oft … gespielt.", "Ich war den ganzen Nachmittag draußen mit …"], muster: "Ich habe fast jeden Nachmittag mit meinen Freunden auf der Straße Fußball gespielt oder wir sind Fahrrad gefahren." },
        { q: "Was durften Sie als Kind nicht machen, was Sie heute dürfen?", redemittel: ["Als Kind durfte ich nicht …", "Heute kann ich selbst entscheiden, wann …"], muster: "Als Kind durfte ich unter der Woche nicht lange fernsehen und musste schon um acht Uhr ins Bett." },
        { q: "An welches Fest oder Geschenk aus Ihrer Kindheit erinnern Sie sich besonders gern?", redemittel: ["Ich erinnere mich noch genau an …", "Mein schönstes Geschenk war …"], muster: "Ich erinnere mich noch sehr gern an meinen achten Geburtstag, weil ich damals mein erstes rotes Fahrrad bekommen habe." }
      ]
    }
  ]
};
