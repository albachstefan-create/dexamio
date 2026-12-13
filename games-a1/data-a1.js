/* ==========================================================================
   DEXAMIO · A1 SPIELE-DATEN (auf Basis von Schritte International neu 1 & 2)
   Lektionen 1–7 (A1.1) & Lektionen 8–14 (A1.2)
   ========================================================================== */
window.GAMES_A1_DATA = {
  // 1. ARTIKEL-TRAINING: der / die / das (Nomen aus allen 14 Lektionen)
  artikelNouns: [
    // Lektion 1–2: Kennenlernen, Familie, Personalien
    { w: "Name", a: "der", pl: "die Namen", l: 1, book: 1, es: "nombre", en: "name", tip: "Maskulin auf -e (schwaches Nomen)" },
    { w: "Adresse", a: "die", pl: "die Adressen", l: 1, book: 1, es: "dirección", en: "address", tip: "Nomen auf -e sind meistens feminin (die)" },
    { w: "Telefonnummer", a: "die", pl: "die Telefonnummern", l: 1, book: 1, es: "número de teléfono", en: "phone number", tip: "Grundwort: die Nummer" },
    { w: "Sprache", a: "die", pl: "die Sprachen", l: 1, book: 1, es: "idioma", en: "language", tip: "Nomen auf -e sind meistens feminin" },
    { w: "Land", a: "das", pl: "die Länder", l: 1, book: 1, es: "país", en: "country", tip: "das Land → die Länder" },
    { w: "Familie", a: "die", pl: "die Familien", l: 2, book: 1, es: "familia", en: "family", tip: "Nomen auf -ie sind meistens feminin" },
    { w: "Vater", a: "der", pl: "die Väter", l: 2, book: 1, es: "padre", en: "father", tip: "Männliche Person → der" },
    { w: "Mutter", a: "die", pl: "die Mütter", l: 2, book: 1, es: "madre", en: "mother", tip: "Weibliche Person → die" },
    { w: "Bruder", a: "der", pl: "die Brüder", l: 2, book: 1, es: "hermano", en: "brother", tip: "Männliche Person → der" },
    { w: "Schwester", a: "die", pl: "die Schwestern", l: 2, book: 1, es: "hermana", en: "sister", tip: "Weibliche Person → die" },
    { w: "Kind", a: "das", pl: "die Kinder", l: 2, book: 1, es: "niño/a", en: "child", tip: "das Kind → die Kinder" },
    { w: "Wohnort", a: "der", pl: "die Wohnorte", l: 2, book: 1, es: "lugar de residencia", en: "place of residence", tip: "Grundwort: der Ort" },

    // Lektion 3: Essen und Trinken
    { w: "Ei", a: "das", pl: "die Eier", l: 3, book: 1, es: "huevo", en: "egg", tip: "das Ei → die Eier" },
    { w: "Käse", a: "der", pl: "—", l: 3, book: 1, es: "queso", en: "cheese", tip: "Ausnahme auf -e: der Käse" },
    { w: "Tomate", a: "die", pl: "die Tomaten", l: 3, book: 1, es: "tomate", en: "tomato", tip: "Nomen auf -e → oft die" },
    { w: "Brot", a: "das", pl: "die Brote", l: 3, book: 1, es: "pan", en: "bread", tip: "das Brot → die Brote" },
    { w: "Apfel", a: "der", pl: "die Äpfel", l: 3, book: 1, es: "manzana", en: "apple", tip: "der Apfel → die Äpfel" },
    { w: "Banane", a: "die", pl: "die Bananen", l: 3, book: 1, es: "plátano", en: "banana", tip: "Nomen auf -e → oft die" },
    { w: "Milch", a: "die", pl: "—", l: 3, book: 1, es: "leche", en: "milk", tip: "die Milch (ohne Plural)" },
    { w: "Kaffee", a: "der", pl: "—", l: 3, book: 1, es: "café", en: "coffee", tip: "der Kaffee" },
    { w: "Wasser", a: "das", pl: "—", l: 3, book: 1, es: "agua", en: "water", tip: "das Wasser" },
    { w: "Zucker", a: "der", pl: "—", l: 3, book: 1, es: "azúcar", en: "sugar", tip: "der Zucker" },
    { w: "Salz", a: "das", pl: "—", l: 3, book: 1, es: "sal", en: "salt", tip: "das Salz" },
    { w: "Kartoffel", a: "die", pl: "die Kartoffeln", l: 3, book: 1, es: "patata", en: "potato", tip: "die Kartoffel → die Kartoffeln" },
    { w: "Reis", a: "der", pl: "—", l: 3, book: 1, es: "arroz", en: "rice", tip: "der Reis" },
    { w: "Saft", a: "der", pl: "die Säfte", l: 3, book: 1, es: "zumo / jugo", en: "juice", tip: "der Saft → die Säfte" },

    // Lektion 4: Meine Wohnung
    { w: "Wohnung", a: "die", pl: "die Wohnungen", l: 4, book: 1, es: "piso / apartamento", en: "apartment", tip: "Nomen auf -ung sind immer feminin (die)" },
    { w: "Zimmer", a: "das", pl: "die Zimmer", l: 4, book: 1, es: "habitación", en: "room", tip: "das Zimmer → die Zimmer" },
    { w: "Küche", a: "die", pl: "die Küchen", l: 4, book: 1, es: "cocina", en: "kitchen", tip: "Nomen auf -e → oft die" },
    { w: "Bad", a: "das", pl: "die Bäder", l: 4, book: 1, es: "baño", en: "bathroom", tip: "das Bad → die Bäder" },
    { w: "Tisch", a: "der", pl: "die Tische", l: 4, book: 1, es: "mesa", en: "table", tip: "der Tisch → die Tische" },
    { w: "Stuhl", a: "der", pl: "die Stühle", l: 4, book: 1, es: "silla", en: "chair", tip: "der Stuhl → die Stühle" },
    { w: "Schrank", a: "der", pl: "die Schränke", l: 4, book: 1, es: "armario", en: "wardrobe / cupboard", tip: "der Schrank → die Schränke" },
    { w: "Kühlschrank", a: "der", pl: "die Kühlschränke", l: 4, book: 1, es: "nevera", en: "fridge", tip: "Grundwort: der Schrank" },
    { w: "Bett", a: "das", pl: "die Betten", l: 4, book: 1, es: "cama", en: "bed", tip: "das Bett → die Betten" },
    { w: "Sofa", a: "das", pl: "die Sofas", l: 4, book: 1, es: "sofá", en: "sofa", tip: "das Sofa → die Sofas" },
    { w: "Lampe", a: "die", pl: "die Lampen", l: 4, book: 1, es: "lámpara", en: "lamp", tip: "Nomen auf -e → oft die" },
    { w: "Miete", a: "die", pl: "die Mieten", l: 4, book: 1, es: "alquiler", en: "rent", tip: "Nomen auf -e → oft die" },

    // Lektion 5–7: Mein Tag, Freizeit, Lernen
    { w: "Tag", a: "der", pl: "die Tage", l: 5, book: 1, es: "día", en: "day", tip: "Tageszeiten & Tage (außer die Nacht) → der" },
    { w: "Nacht", a: "die", pl: "die Nächte", l: 5, book: 1, es: "noche", en: "night", tip: "Ausnahme bei Tageszeiten: die Nacht" },
    { w: "Woche", a: "die", pl: "die Wochen", l: 5, book: 1, es: "semana", en: "week", tip: "die Woche → die Wochen" },
    { w: "Wochenende", a: "das", pl: "die Wochenenden", l: 5, book: 1, es: "fin de semana", en: "weekend", tip: "Grundwort: das Ende" },
    { w: "Uhrzeit", a: "die", pl: "die Uhrzeiten", l: 5, book: 1, es: "hora", en: "time", tip: "Nomen auf -zeit → die" },
    { w: "Deutschkurs", a: "der", pl: "die Deutschkurse", l: 5, book: 1, es: "curso de alemán", en: "German course", tip: "Grundwort: der Kurs" },
    { w: "Wetter", a: "das", pl: "—", l: 6, book: 1, es: "tiempo / clima", en: "weather", tip: "das Wetter" },
    { w: "Sonne", a: "die", pl: "—", l: 6, book: 1, es: "sol", en: "sun", tip: "die Sonne" },
    { w: "Regen", a: "der", pl: "—", l: 6, book: 1, es: "lluvia", en: "rain", tip: "der Regen" },
    { w: "Buch", a: "das", pl: "die Bücher", l: 6, book: 1, es: "libro", en: "book", tip: "das Buch → die Bücher" },
    { w: "Kino", a: "das", pl: "die Kinos", l: 6, book: 1, es: "cine", en: "cinema", tip: "Fremdwörter auf -o sind oft neutral (das)" },
    { w: "Fahrrad", a: "das", pl: "die Fahrräder", l: 7, book: 1, es: "bicicleta", en: "bicycle", tip: "Grundwort: das Rad" },
    { w: "Schule", a: "die", pl: "die Schulen", l: 7, book: 1, es: "escuela", en: "school", tip: "die Schule → die Schulen" },
    { w: "Prüfung", a: "die", pl: "die Prüfungen", l: 7, book: 1, es: "examen", en: "exam", tip: "Nomen auf -ung sind immer feminin (die)" },
    { w: "Wort", a: "das", pl: "die Wörter", l: 7, book: 1, es: "palabra", en: "word", tip: "das Wort → die Wörter" },

    // Lektion 8–10: Beruf, Unterwegs, Gesundheit
    { w: "Beruf", a: "der", pl: "die Berufe", l: 8, book: 2, es: "profesión", en: "profession", tip: "der Beruf → die Berufe" },
    { w: "Arbeit", a: "die", pl: "die Arbeiten", l: 8, book: 2, es: "trabajo", en: "work / job", tip: "die Arbeit" },
    { w: "Arzt", a: "der", pl: "die Ärzte", l: 8, book: 2, es: "médico", en: "doctor (m.)", tip: "Männlicher Beruf → der; Ärztin → die" },
    { w: "Ärztin", a: "die", pl: "die Ärztinnen", l: 8, book: 2, es: "médica", en: "doctor (f.)", tip: "Nomen auf -in sind immer feminin (die)" },
    { w: "Büro", a: "das", pl: "die Büros", l: 8, book: 2, es: "oficina", en: "office", tip: "Nomen auf -o → oft das" },
    { w: "Firma", a: "die", pl: "die Firmen", l: 8, book: 2, es: "empresa", en: "company", tip: "die Firma → die Firmen" },
    { w: "Antrag", a: "der", pl: "die Anträge", l: 9, book: 2, es: "solicitud", en: "application form", tip: "der Antrag → die Anträge" },
    { w: "Formular", a: "das", pl: "die Formulare", l: 9, book: 2, es: "formulario", en: "form", tip: "das Formular → die Formulare" },
    { w: "Pass", a: "der", pl: "die Pässe", l: 9, book: 2, es: "pasaporte", en: "passport", tip: "der Pass → die Pässe" },
    { w: "Hotel", a: "das", pl: "die Hotels", l: 9, book: 2, es: "hotel", en: "hotel", tip: "das Hotel → die Hotels" },
    { w: "Auge", a: "das", pl: "die Augen", l: 10, book: 2, es: "ojo", en: "eye", tip: "Ausnahme auf -e: das Auge" },
    { w: "Kopf", a: "der", pl: "die Köpfe", l: 10, book: 2, es: "cabeza", en: "head", tip: "der Kopf → die Köpfe" },
    { w: "Bauch", a: "der", pl: "die Bäuche", l: 10, book: 2, es: "barriga / estómago", en: "stomach", tip: "der Bauch" },
    { w: "Hand", a: "die", pl: "die Hände", l: 10, book: 2, es: "mano", en: "hand", tip: "die Hand → die Hände" },
    { w: "Bein", a: "das", pl: "die Beine", l: 10, book: 2, es: "pierna", en: "leg", tip: "das Bein → die Beine" },
    { w: "Tablette", a: "die", pl: "die Tabletten", l: 10, book: 2, es: "pastilla", en: "tablet / pill", tip: "die Tablette → die Tabletten" },
    { w: "Termin", a: "der", pl: "die Termine", l: 10, book: 2, es: "cita", en: "appointment", tip: "der Termin → die Termine" },

    // Lektion 11–14: Stadt, Kundenservice, Kleidung, Feste
    { w: "Bahnhof", a: "der", pl: "die Bahnhöfe", l: 11, book: 2, es: "estación de tren", en: "train station", tip: "Grundwort: der Hof" },
    { w: "Zug", a: "der", pl: "die Züge", l: 11, book: 2, es: "tren", en: "train", tip: "der Zug → die Züge" },
    { w: "Auto", a: "das", pl: "die Autos", l: 11, book: 2, es: "coche / auto", en: "car", tip: "das Auto → die Autos" },
    { w: "U-Bahn", a: "die", pl: "die U-Bahnen", l: 11, book: 2, es: "metro", en: "subway", tip: "Grundwort: die Bahn" },
    { w: "Bus", a: "der", pl: "die Busse", l: 11, book: 2, es: "autobús", en: "bus", tip: "der Bus → die Busse" },
    { w: "Post", a: "die", pl: "—", l: 11, book: 2, es: "correos", en: "post office", tip: "die Post" },
    { w: "Apotheke", a: "die", pl: "die Apotheken", l: 11, book: 2, es: "farmacia", en: "pharmacy", tip: "Nomen auf -e → oft die" },
    { w: "Supermarkt", a: "der", pl: "die Supermärkte", l: 11, book: 2, es: "supermercado", en: "supermarket", tip: "Grundwort: der Markt" },
    { w: "Brücke", a: "die", pl: "die Brücken", l: 11, book: 2, es: "puente", en: "bridge", tip: "Nomen auf -e → oft die" },
    { w: "Geld", a: "das", pl: "—", l: 12, book: 2, es: "dinero", en: "money", tip: "das Geld" },
    { w: "Schlüssel", a: "der", pl: "die Schlüssel", l: 12, book: 2, es: "llave", en: "key", tip: "der Schlüssel → die Schlüssel" },
    { w: "Jacke", a: "die", pl: "die Jacken", l: 13, book: 2, es: "chaqueta", en: "jacket", tip: "Nomen auf -e → oft die" },
    { w: "Hemd", a: "das", pl: "die Hemden", l: 13, book: 2, es: "camisa", en: "shirt", tip: "das Hemd → die Hemden" },
    { w: "Mantel", a: "der", pl: "die Mäntel", l: 13, book: 2, es: "abrigo", en: "coat", tip: "der Mantel → die Mäntel" },
    { w: "Hose", a: "die", pl: "die Hosen", l: 13, book: 2, es: "pantalón", en: "trousers", tip: "Nomen auf -e → oft die" },
    { w: "Kleid", a: "das", pl: "die Kleider", l: 13, book: 2, es: "vestido", en: "dress", tip: "das Kleid → die Kleider" },
    { w: "Schuh", a: "der", pl: "die Schuhe", l: 13, book: 2, es: "zapato", en: "shoe", tip: "der Schuh → die Schuhe" },
    { w: "Geburtstag", a: "der", pl: "die Geburtstage", l: 14, book: 2, es: "cumpleaños", en: "birthday", tip: "Grundwort: der Tag" },
    { w: "Fest", a: "das", pl: "die Feste", l: 14, book: 2, es: "fiesta / celebración", en: "celebration / festival", tip: "das Fest → die Feste" },
    { w: "Geschenk", a: "das", pl: "die Geschenke", l: 14, book: 2, es: "regalo", en: "gift", tip: "Nomen mit Ge- sind oft neutral (das)" }
  ],

  // 1b. ARTIKEL IM SATZ: ein / eine / kein / keine / einen
  artikelSentences: [
    { q: "Das ist doch ___ Ei! (das Ei)", opts: ["kein", "keine", "keinen", "eine"], ans: "kein", l: 3, book: 1, exp: "das Ei (Neutrum) → Negation: kein Ei." },
    { q: "Wir brauchen ___ Tomaten. (Plural)", opts: ["keine", "kein", "keinen", "ein"], ans: "keine", l: 3, book: 1, exp: "Plural → Negation: keine Tomaten." },
    { q: "Ich möchte ___ Kaffee trinken. (der Kaffee)", opts: ["einen", "ein", "eine", "keine"], ans: "einen", l: 6, book: 1, exp: "trinken + Akkusativ (der Kaffee → einen Kaffee)." },
    { q: "Hast du ___ Käse dabei? (der Käse)", opts: ["den", "der", "das", "die"], ans: "den", l: 6, book: 1, exp: "haben + Akkusativ: der Käse → den Käse." },
    { q: "Ich habe ___ Bruder und eine Schwester. (der Bruder)", opts: ["einen", "ein", "eine", "der"], ans: "einen", l: 2, book: 1, exp: "haben + Akkusativ: der Bruder → einen Bruder." },
    { q: "Hier ist ___ Lampe. Sie ist sehr schön. (die Lampe)", opts: ["eine", "ein", "einen", "das"], ans: "eine", l: 4, book: 1, exp: "Nominativ feminin (die Lampe) → eine Lampe." },
    { q: "Das Zimmer hat ___ Balkon. (der Balkon)", opts: ["einen", "ein", "eine", "der"], ans: "einen", l: 4, book: 1, exp: "haben + Akkusativ: der Balkon → einen Balkon." },
    { q: "Ich nehme ___ Salat. (der Salat)", opts: ["den", "der", "die", "das"], ans: "den", l: 6, book: 1, exp: "nehmen + Akkusativ: der Salat → den Salat." },
    { q: "Hast du ___ Hunger mehr? (der Hunger)", opts: ["keinen", "kein", "keine", "nicht"], ans: "keinen", l: 6, book: 1, exp: "haben + Akkusativ (der Hunger) → keinen Hunger." },
    { q: "Sie müssen ___ Antrag ausfüllen. (der Antrag)", opts: ["einen", "ein", "eine", "der"], ans: "einen", l: 9, book: 2, exp: "ausfüllen + Akkusativ (der Antrag) → einen Antrag." },
    { q: "Wir suchen für ___ Monat eine Wohnung. (der Monat)", opts: ["einen", "einem", "eine", "ein"], ans: "einen", l: 8, book: 2, exp: "für + Akkusativ: für einen Monat." },
    { q: "Ich habe vor ___ Jahr eine Ausbildung gemacht. (das Jahr)", opts: ["einem", "einen", "ein", "einer"], ans: "einem", l: 8, book: 2, exp: "vor + Dativ: das Jahr → vor einem Jahr." },
    { q: "Wir fahren mit ___ Auto. (das Auto)", opts: ["dem", "den", "das", "der"], ans: "dem", l: 11, book: 2, exp: "mit + Dativ: das Auto → mit dem Auto." },
    { q: "Sofia ist in ___ Apotheke. (die Apotheke, Wo?)", opts: ["der", "die", "dem", "den"], ans: "der", l: 11, book: 2, exp: "Wo? + Dativ: die Apotheke → in der Apotheke." },
    { q: "Paulo geht in ___ Supermarkt. (der Supermarkt, Wohin?)", opts: ["den", "dem", "der", "das"], ans: "den", l: 11, book: 2, exp: "Wohin? + Akkusativ: der Supermarkt → in den Supermarkt." },
    { q: "Sieh mal, ___ Jacke da! Die ist super! (die Jacke)", opts: ["die", "der", "das", "den"], ans: "die", l: 13, book: 2, exp: "die Jacke (Nominativ feminin) → die Jacke." },
    { q: "___ Hemd gefällt mir sehr gut! (das Hemd)", opts: ["Dieses", "Dieser", "Diese", "Diesen"], ans: "Dieses", l: 13, book: 2, exp: "Demonstrativartikel Neutrum (das Hemd) → Dieses Hemd." },
    { q: "___ Mantel passt mir nicht. (der Mantel)", opts: ["Dieser", "Dieses", "Diese", "Diesem"], ans: "Dieser", l: 13, book: 2, exp: "Demonstrativartikel Maskulin (der Mantel) → Dieser Mantel." }
  ],

  // 2. GRAMMATIK-TRAINING A: Satzbau-Puzzles (Schritte 1 & 2)
  grammatikPuzzles: [
    { tiles: ["Wie", "heißen", "Sie?"], ans: "Wie heißen Sie?", l: 1, book: 1, exp: "W-Frage: Fragewort (Pos. 1) + Verb (Pos. 2) + Subjekt." },
    { tiles: ["Ich", "komme", "aus", "Polen."], ans: "Ich komme aus Polen.", l: 1, book: 1, exp: "Aussagesatz: Subjekt + Verb (Pos. 2) + Präposition aus." },
    { tiles: ["Das", "ist", "mein", "Bruder."], ans: "Das ist mein Bruder.", l: 2, book: 1, exp: "Possessivartikel vor maskulinem Nomen: mein Bruder." },
    { tiles: ["Haben", "wir", "noch", "Zucker?"], ans: "Haben wir noch Zucker?", l: 3, book: 1, exp: "Ja-/Nein-Frage: Verb steht auf Position 1." },
    { tiles: ["Das", "Zimmer", "ist", "nicht", "teuer."], ans: "Das Zimmer ist nicht teuer.", l: 4, book: 1, exp: "Negation mit nicht vor dem Adjektiv." },
    { tiles: ["Lara", "steht", "jeden", "Tag", "früh", "auf."], ans: "Lara steht jeden Tag früh auf.", l: 5, book: 1, exp: "Trennbares Verb (aufstehen): Präfix «auf» steht am Satzende." },
    { tiles: ["Wann", "fängt", "der", "Deutschkurs", "an?"], ans: "Wann fängt der Deutschkurs an?", l: 5, book: 1, exp: "Trennbares Verb (anfangen) in der W-Frage: «an» am Ende." },
    { tiles: ["Am", "Nachmittag", "macht", "Robert", "Sport."], ans: "Am Nachmittag macht Robert Sport.", l: 5, book: 1, exp: "Inversion: Zeitangabe auf Pos. 1 → Verb bleibt auf Pos. 2!" },
    { tiles: ["Er", "kann", "nicht", "gut", "singen."], ans: "Er kann nicht gut singen.", l: 6, book: 1, exp: "Satzklammer mit Modalverb: kann (Pos. 2) ... singen (Ende)." },
    { tiles: ["Ich", "möchte", "einen", "Kaffee", "trinken."], ans: "Ich möchte einen Kaffee trinken.", l: 6, book: 1, exp: "Satzklammer mit möchte + Infinitiv am Ende." },
    { tiles: ["Walter", "hat", "heute", "früh", "gefrühstückt."], ans: "Walter hat heute früh gefrühstückt.", l: 7, book: 1, exp: "Perfekt mit haben: hat (Pos. 2) ... gefrühstückt (Ende)." },
    { tiles: ["Ich", "bin", "in", "die", "Stadt", "gegangen."], ans: "Ich bin in die Stadt gegangen.", l: 7, book: 1, exp: "Perfekt der Bewegung mit sein: bin ... gegangen." },
    { tiles: ["Ich", "hatte", "noch", "keine", "Berufserfahrung."], ans: "Ich hatte noch keine Berufserfahrung.", l: 8, book: 2, exp: "Präteritum von haben: ich hatte." },
    { tiles: ["Sie", "müssen", "einen", "Antrag", "ausfüllen."], ans: "Sie müssen einen Antrag ausfüllen.", l: 9, book: 2, exp: "Modalverb müssen (Pos. 2) + Infinitiv am Satzende." },
    { tiles: ["Sie", "dürfen", "hier", "nicht", "parken."], ans: "Sie dürfen hier nicht parken.", l: 9, book: 2, exp: "Verbot mit dürfen + nicht + Infinitiv am Ende." },
    { tiles: ["Ich", "soll", "viel", "Wasser", "trinken."], ans: "Ich soll viel Wasser trinken.", l: 10, book: 2, exp: "Ratschlag mit sollen: soll (Pos. 2) ... trinken (Ende)." },
    { tiles: ["Fahren", "Sie", "bitte", "nach", "links!"], ans: "Fahren Sie bitte nach links!", l: 11, book: 2, exp: "Imperativ Sie-Form: Verb (Pos. 1) + Sie." },
    { tiles: ["Wir", "fahren", "mit", "dem", "Zug."], ans: "Wir fahren mit dem Zug.", l: 11, book: 2, exp: "mit + Dativ: der Zug → mit dem Zug." },
    { tiles: ["Könnten", "Sie", "mir", "bitte", "helfen?"], ans: "Könnten Sie mir bitte helfen?", l: 12, book: 2, exp: "Höfliche Bitte mit Konjunktiv II: Könnten Sie ... helfen?" },
    { tiles: ["Die", "Jacke", "passt", "dir", "perfekt."], ans: "Die Jacke passt dir perfekt.", l: 13, book: 2, exp: "Verb mit Dativ (passen): dir." },
    { tiles: ["Wir", "feiern,", "denn", "wir", "fahren", "ab."], ans: "Wir feiern, denn wir fahren ab.", l: 14, book: 2, exp: "Konjunktion «denn» auf Position 0 → Subjekt + Verb normal." },
    { tiles: ["Am", "zweiten", "Mai", "habe", "ich", "frei."], ans: "Am zweiten Mai habe ich frei.", l: 14, book: 2, exp: "Ordinalzahl beim Datum: am + -ten (am zweiten Mai)." }
  ],

  // 2b. GRAMMATIK-TRAINING B: Lücken-Blitz (Multiple Choice)
  grammatikQuiz: [
    { q: "Woher ___ Sie? – Ich komme aus Spanien.", opts: ["kommen", "kommst", "kommt", "komme"], ans: 0, l: 1, book: 1, exp: "Höflichkeitsform «Sie» → Verbendung -en: kommen Sie." },
    { q: "Er ___ in München.", opts: ["lebt", "lebe", "lebst", "leben"], ans: 0, l: 2, book: 1, exp: "3. Person Singular (er/sie/es) → -t: er lebt." },
    { q: "___ du gern Pizza?", opts: ["Isst", "Esst", "Esse", "Essen"], ans: 0, l: 3, book: 1, exp: "Vokalwechsel bei essen: du isst." },
    { q: "Die Möbel ___ sehr modern.", opts: ["sind", "ist", "seid", "bin"], ans: 0, l: 4, book: 1, exp: "Plural (die Möbel) → sind." },
    { q: "___ Montag habe ich einen Deutschkurs.", opts: ["Am", "Um", "Im", "Von"], ans: 0, l: 5, book: 1, exp: "Wochentage immer mit «am» (an + dem): am Montag." },
    { q: "Der Kurs beginnt ___ 9:00 Uhr.", opts: ["um", "am", "im", "bei"], ans: 0, l: 5, book: 1, exp: "Uhrzeiten immer mit «um»: um 9:00 Uhr." },
    { q: "Hast du keinen Hunger mehr? – ___, ich esse gern noch etwas!", opts: ["Doch", "Ja", "Nein", "Nicht"], ans: 0, l: 6, book: 1, exp: "Positive Antwort auf eine negative Frage (kein/nicht) → Doch!" },
    { q: "Walter ___ am Samstag lange geschlafen.", opts: ["hat", "ist", "habt", "seid"], ans: 0, l: 7, book: 1, exp: "schlafen bildet das Perfekt mit «haben»: hat geschlafen." },
    { q: "Wir ___ gestern ins Kino gegangen.", opts: ["sind", "haben", "seid", "waren"], ans: 0, l: 7, book: 1, exp: "gehen bildet das Perfekt mit «sein»: wir sind gegangen." },
    { q: "Ich arbeite ___ Verkäuferin.", opts: ["als", "bei", "in", "zu"], ans: 0, l: 8, book: 2, exp: "Beruf nennen mit «als»: Ich arbeite als Verkäuferin." },
    { q: "Er arbeitet ___ Siemens.", opts: ["bei", "als", "auf", "nach"], ans: 0, l: 8, book: 2, exp: "Firma nennen mit «bei»: bei Siemens." },
    { q: "Gestern ___ ich leider krank.", opts: ["war", "bin", "hatte", "habe"], ans: 0, l: 8, book: 2, exp: "Präteritum von sein (ich): ich war." },
    { q: "Ich bin ___ einem Jahr in Deutschland.", opts: ["seit", "vor", "für", "bis"], ans: 0, l: 8, book: 2, exp: "Beginn in der Vergangenheit bis heute → seit + Dativ." },
    { q: "___ einen Antrag aus, bitte! (du)", opts: ["Füll", "Füllt", "Füllen", "Füllst"], ans: 0, l: 9, book: 2, exp: "Imperativ du-Form (trennbar): Füll ... aus!" },
    { q: "Der Arzt sagt, ich ___ im Bett bleiben.", opts: ["soll", "darf", "will", "kann"], ans: 0, l: 10, book: 2, exp: "Ratschlag/Anweisung von anderen → sollen." },
    { q: "Mein Rücken tut weh. ___ ihr mir helfen?", opts: ["Könnt", "Können", "Kannst", "Kann"], ans: 0, l: 10, book: 2, exp: "2. Person Plural (ihr) → ihr könnt." },
    { q: "Wo ist Sofia? – Sie ist ___ Zahnarzt.", opts: ["beim", "zum", "im", "auf"], ans: 0, l: 11, book: 2, exp: "Wo? bei einer Person → beim (bei + dem) Zahnarzt." },
    { q: "Wohin geht Paulo? – Er geht ___ Apotheke.", opts: ["zur", "bei der", "in der", "nach"], ans: 0, l: 11, book: 2, exp: "Wohin? zu + die Apotheke (Dativ) → zur Apotheke." },
    { q: "Wir fahren im Sommer ___ Österreich.", opts: ["nach", "in", "zu", "bei"], ans: 0, l: 11, book: 2, exp: "Länder ohne Artikel (Wohin?) → nach Österreich." },
    { q: "___ wann ist das Büro geöffnet? – Ab Montag.", opts: ["Ab", "Bis", "Vor", "Seit"], ans: 0, l: 12, book: 2, exp: "Beginn in der Zukunft: Ab wann? – Ab Montag." },
    { q: "___ dem Kurs trinke ich einen Kaffee.", opts: ["Nach", "Seit", "Für", "Bis"], ans: 0, l: 12, book: 2, exp: "nach + Dativ: Nach dem Kurs." },
    { q: "Der Mantel gefällt ___ sehr gut! (ich)", opts: ["mir", "mich", "ich", "mein"], ans: 0, l: 13, book: 2, exp: "gefallen verlangt den Dativ: mir." },
    { q: "Ich trinke Kaffee ___ als Tee. (gern)", opts: ["lieber", "am liebsten", "besser", "mehr"], ans: 0, l: 13, book: 2, exp: "Komparativ von gern: gern – lieber – am liebsten." },
    { q: "Diese Schuhe sind ___ als die schwarzen. (gut)", opts: ["besser", "guter", "am besten", "lieber"], ans: 0, l: 13, book: 2, exp: "Komparativ von gut: gut – besser – am besten." },
    { q: "Ich habe ___ sehr lieb, Oma! (du)", opts: ["dich", "dir", "du", "dein"], ans: 0, l: 14, book: 2, exp: "lieben + Akkusativ: dich." },
    { q: "Mein Geburtstag ist am ___ Juni. (1.)", opts: ["ersten", "erste", "eins", "erstem"], ans: 0, l: 14, book: 2, exp: "am + Ordinalzahl auf -en: am ersten Juni." },
    { q: "Nächstes Jahr ___ ich 30 Jahre alt.", opts: ["werde", "wirst", "wird", "werden"], ans: 0, l: 14, book: 2, exp: "werden (ich): ich werde." }
  ],

  // 3. VOKABULAR-TRAINING: Themenfelder aus Schritte 1 & 2
  vokabularSets: [
    {
      topic: "Begrüßung & Familie",
      book: 1,
      items: [
        { de: "der Vorname", es: "nombre de pila", en: "first name" },
        { de: "der Nachname", es: "apellido", en: "last name" },
        { de: "die Geschwister", es: "hermanos/as", en: "siblings" },
        { de: "die Großeltern", es: "abuelos", en: "grandparents" },
        { de: "verheiratet", es: "casado/a", en: "married" },
        { de: "ledig", es: "soltero/a", en: "single" },
        { de: "buchstabieren", es: "deletrear", en: "to spell" },
        { de: "sich vorstellen", es: "presentarse", en: "to introduce oneself" },
        { de: "Auf Wiedersehen!", es: "¡Hasta la vista!", en: "Goodbye!" }
      ]
    },
    {
      topic: "Essen & Trinken",
      book: 1,
      items: [
        { de: "das Frühstück", es: "desayuno", en: "breakfast" },
        { de: "das Gemüse", es: "verdura", en: "vegetables" },
        { de: "das Obst", es: "fruta", en: "fruit" },
        { de: "die Flasche", es: "botella", en: "bottle" },
        { de: "die Packung", es: "paquete / envase", en: "pack / carton" },
        { de: "das Pfund", es: "medio kilo (500 g)", en: "half kilo" },
        { de: "bezahlen", es: "pagar", en: "to pay" },
        { de: "einkaufen", es: "hacer la compra", en: "to shop" },
        { de: "lecker", es: "rico / delicioso", en: "delicious" }
      ]
    },
    {
      topic: "Wohnung & Möbel",
      book: 1,
      items: [
        { de: "das Wohnzimmer", es: "salón / sala", en: "living room" },
        { de: "das Schlafzimmer", es: "dormitorio", en: "bedroom" },
        { de: "der Flur", es: "pasillo", en: "hallway" },
        { de: "der Balkon", es: "balcón", en: "balcony" },
        { de: "der Herd", es: "cocina / fogón", en: "stove" },
        { de: "die Waschmaschine", es: "lavadora", en: "washing machine" },
        { de: "gemütlich", es: "acogedor", en: "cozy" },
        { de: "hell", es: "luminoso", en: "bright" },
        { de: "teuer", es: "caro", en: "expensive" }
      ]
    },
    {
      topic: "Alltag, Freizeit & Lernen",
      book: 1,
      items: [
        { de: "aufstehen", es: "levantarse", en: "to get up" },
        { de: "aufräumen", es: "ordenar / recoger", en: "to tidy up" },
        { de: "fernsehen", es: "ver la tele", en: "to watch TV" },
        { de: "die Öffnungszeiten", es: "horario de apertura", en: "opening hours" },
        { de: "die Wolke", es: "nube", en: "cloud" },
        { de: "der Schnee", es: "nieve", en: "snow" },
        { de: "schwimmen", es: "nadar", en: "to swim" },
        { de: "wiederholen", es: "repasar / repetir", en: "to review / repeat" },
        { de: "verstehen", es: "entender", en: "to understand" }
      ]
    },
    {
      topic: "Beruf, Amt & Gesundheit",
      book: 2,
      items: [
        { de: "die Ausbildung", es: "formación profesional", en: "vocational training" },
        { de: "arbeitslos", es: "desempleado/a", en: "unemployed" },
        { de: "unterschreiben", es: "firmar", en: "to sign" },
        { de: "ausfüllen", es: "rellenar (un formulario)", en: "to fill out" },
        { de: "das Fieber", es: "fiebre", en: "fever" },
        { de: "der Husten", es: "tos", en: "cough" },
        { de: "die Praxis", es: "consulta médica", en: "doctor's office" },
        { de: "gute Besserung", es: "¡que te mejores!", en: "get well soon" },
        { de: "verschieben", es: "aplazar / cambiar de fecha", en: "to postpone" }
      ]
    },
    {
      topic: "Stadt, Kleidung & Feste",
      book: 2,
      items: [
        { de: "die Haltestelle", es: "parada (bus/tranvía)", en: "bus/tram stop" },
        { de: "die Kreuzung", es: "cruce", en: "intersection" },
        { de: "geradeaus", es: "todo recto", en: "straight ahead" },
        { de: "umsteigen", es: "hacer transbordo", en: "to change (trains/buses)" },
        { de: "reparieren", es: "reparar", en: "to repair" },
        { de: "anprobieren", es: "probarse (ropa)", en: "to try on" },
        { de: "der Rabatt", es: "descuento", en: "discount" },
        { de: "einladen", es: "invitar", en: "to invite" },
        { de: "Herzlichen Glückwunsch!", es: "¡Muchas felicidades!", en: "Congratulations!" }
      ]
    }
  ],

  vokabularQuiz: [
    { q: "«Wie ___ Sie?» – «Ich heiße Lara.»", opts: ["heißen", "wohnen", "kaufen", "trinken"], ans: 0, l: 1, book: 1, exp: "Nach dem Namen fragen: Wie heißen Sie?" },
    { q: "«Was kostet ein ___ Äpfel?» – «2,50 Euro.»", opts: ["Kilo", "Liter", "Minute", "Zimmer"], ans: 0, l: 3, book: 1, exp: "Gewicht für Obst/Gemüse: ein Kilo Äpfel." },
    { q: "Die Wohnung hat 3 Zimmer, Küche und ___.", opts: ["Bad", "Regen", "Hemd", "Zug"], ans: 0, l: 4, book: 1, exp: "Teil einer Wohnung: das Bad." },
    { q: "Es ist Viertel nach acht = ___ Uhr.", opts: ["8:15", "8:45", "7:45", "8:30"], ans: 0, l: 5, book: 1, exp: "Viertel nach acht = 15 Minuten nach 8 (8:15)." },
    { q: "Im Winter ist es oft kalt und es ___.", opts: ["schneit", "kocht", "zahlt", "liest"], ans: 0, l: 6, book: 1, exp: "Wetter im Winter: es schneit." },
    { q: "Mein ___ ist Kochen. Ich koche jeden Abend.", opts: ["Hobby", "Fieber", "Pass", "Büro"], ans: 0, l: 6, book: 1, exp: "Freizeitaktivität: das Hobby." },
    { q: "Ich möchte Deutsch ___.", opts: ["lernen", "regnen", "parken", "schmecken"], ans: 0, l: 7, book: 1, exp: "eine Sprache lernen." },
    { q: "Sie arbeitet als ___ im Krankenhaus.", opts: ["Ärztin", "Wohnung", "Brücke", "Uhrzeit"], ans: 0, l: 8, book: 2, exp: "Beruf im Krankenhaus: die Ärztin." },
    { q: "Bitte ___ Sie das Formular unten!", opts: ["unterschreiben", "frühstücken", "schwingen", "frieren"], ans: 0, l: 9, book: 2, exp: "Auf einem Formular: unterschreiben." },
    { q: "Mein Hals tut weh und ich habe ___.", opts: ["Fieber", "Möbel", "Kuchen", "Rabatt"], ans: 0, l: 10, book: 2, exp: "Krankheitssymptom: Fieber haben." },
    { q: "Gehen Sie an der Ampel nach ___!", opts: ["links", "gestern", "lecker", "billig"], ans: 0, l: 11, book: 2, exp: "Wegbeschreibung: nach links / nach rechts." },
    { q: "Der Zug fährt pünktlich auf ___ 4 ab.", opts: ["Gleis", "Tisch", "Hemd", "Salat"], ans: 0, l: 11, book: 2, exp: "Am Bahnhof: auf Gleis 4." },
    { q: "Meine Waschmaschine ist ___.", opts: ["kaputt", "verheiratet", "pünktlich", "sonnig"], ans: 0, l: 12, book: 2, exp: "Wenn ein Gerät nicht funktioniert: kaputt." },
    { q: "Kann ich diese Jacke ___? Wo ist die Kabine?", opts: ["anprobieren", "buchen", "unterschreiben", "buchstabieren"], ans: 0, l: 13, book: 2, exp: "Im Kleidungsgeschäft: anprobieren." },
    { q: "Wir ___ am Samstag eine Party. Kommst du?", opts: ["feiern", "warten", "suchen", "bezahlen"], ans: 0, l: 14, book: 2, exp: "eine Party feiern." },
    { q: "Zum Geburtstag wünschen wir dir alles ___!", opts: ["Gute", "Kalte", "Dunkle", "Teure"], ans: 0, l: 14, book: 2, exp: "Glückwunsch: Alles Gute zum Geburtstag!" }
  ],

  // 4. SPRECHEN-SPIEL: 13 Themen als Teile (adaptiert mit A1-Wortliste, ohne Kapitelangaben)
  sprechenThemen: [
    {
      id: "familie",
      title: "Meine Familie",
      icon: "👨‍👩‍👧‍👦",
      cards: [
        { q: "Wie groß ist Ihre Familie? Wer gehört dazu?", redemittel: ["Meine Familie ist … (groß / klein).", "Ich habe … (einen Bruder / eine Schwester / zwei Kinder)."], muster: "Meine Familie ist klein. Ich bin verheiratet und habe einen Sohn. Meine Eltern wohnen in Spanien." },
        { q: "Wo wohnen Ihre Eltern oder Geschwister?", redemittel: ["Meine Eltern wohnen in …", "Mein Bruder / Meine Schwester lebt in …"], muster: "Meine Mutter wohnt in Berlin. Mein Bruder lebt schon lange in München." },
        { q: "Wie alt sind Ihre Kinder oder Geschwister?", redemittel: ["Mein Kind / Mein Bruder ist … Jahre alt.", "Sie heißt … und ist …"], muster: "Meine Schwester heißt Anna. Sie ist 24 Jahre alt und studiert." },
        { q: "Was machen Sie am Wochenende gern zusammen mit der Familie?", redemittel: ["Am Wochenende … wir zusammen.", "Wir kochen / besuchen / gehen …"], muster: "Am Sonntag kochen wir zusammen. Danach gehen wir oft in den Park." }
      ]
    },
    {
      id: "einkaufen",
      title: "Einkaufen",
      icon: "🛒",
      cards: [
        { q: "Was essen und trinken Sie gern zum Frühstück?", redemittel: ["Zum Frühstück esse ich gern …", "Ich trinke meistens …"], muster: "Zum Frühstück esse ich gern Brot mit Käse und ein Ei. Dazu trinke ich einen Kaffee." },
        { q: "Wo kaufen Sie Obst, Gemüse und Brot ein?", redemittel: ["Ich kaufe … im Supermarkt / auf dem Markt.", "Brot kaufe ich oft in der Bäckerei."], muster: "Obst und Gemüse kaufe ich auf dem Markt. Brot kaufe ich jeden Morgen in der Bäckerei." },
        { q: "Was steht heute auf Ihrem Einkaufszettel?", redemittel: ["Ich brauche heute …", "Wir haben keinen / keine … mehr."], muster: "Ich brauche Milch, Tomaten, Reis und Äpfel. Wir haben auch keinen Zucker mehr." },
        { q: "Wie bezahlen Sie an der Kasse: bar oder mit Karte?", redemittel: ["Ich bezahle meistens …", "Das kostet zusammen … Euro."], muster: "Im Supermarkt bezahle ich meistens mit Karte, aber beim Bäcker bezahle ich bar." }
      ]
    },
    {
      id: "wohnen",
      title: "Wohnen",
      icon: "🏠",
      cards: [
        { q: "Wo wohnen Sie jetzt: in einer Wohnung oder in einem Haus?", redemittel: ["Ich wohne in einer Wohnung / einem Haus in …", "Die Wohnung ist … (groß / klein / hell)."], muster: "Ich wohne in einer kleinen Wohnung in der Stadt. Sie ist sehr hell und ruhig." },
        { q: "Wie viele Zimmer hat Ihre Wohnung?", redemittel: ["Meine Wohnung hat … Zimmer, eine Küche und ein Bad.", "Es gibt auch einen Balkon."], muster: "Meine Wohnung hat zwei Zimmer, eine kleine Küche, ein Bad und einen Balkon." },
        { q: "Welches Zimmer gefällt Ihnen am besten und warum?", redemittel: ["Am besten gefällt mir …", "Dort stehen … (ein Tisch / ein Sofa / viele Pflanzen)."], muster: "Am besten gefällt mir das Wohnzimmer. Dort steht ein großes Sofa und ich lese dort gern." },
        { q: "Wie finden Sie die Miete in Ihrer Stadt?", redemittel: ["Die Miete ist leider sehr … (teuer / hoch).", "Ich zahle … Euro im Monat."], muster: "Die Miete ist hier leider ziemlich teuer. Meine Wohnung kostet 750 Euro im Monat." }
      ]
    },
    {
      id: "tagesablauf",
      title: "Tagesablauf",
      icon: "⏰",
      cards: [
        { q: "Wann stehen Sie morgens auf und was machen Sie zuerst?", redemittel: ["Ich stehe um … Uhr auf.", "Zuerst dusche ich und dann …"], muster: "Ich stehe um halb sieben auf. Zuerst dusche ich, dann trinke ich Kaffee und frühstücke." },
        { q: "Wann beginnt Ihre Arbeit oder Ihr Deutschkurs?", redemittel: ["Mein Kurs / Meine Arbeit fängt um … Uhr an.", "Ich arbeite von … bis … Uhr."], muster: "Mein Deutschkurs fängt um neun Uhr an und geht bis halb eins." },
        { q: "Was machen Sie am Nachmittag nach der Arbeit oder dem Kurs?", redemittel: ["Am Nachmittag … ich.", "Manchmal kaufe ich ein oder …"], muster: "Nach dem Kurs gehe ich nach Hause, koche etwas und mache meine Hausaufgaben." },
        { q: "Wann gehen Sie abends schlafen?", redemittel: ["Abends sehe ich fern / lese ich ein Buch.", "Ich gehe um … Uhr ins Bett."], muster: "Abends höre ich Musik oder rufe meine Familie an. Um elf Uhr gehe ich schlafen." }
      ]
    },
    {
      id: "freizeit",
      title: "Freizeit",
      icon: "⚽",
      cards: [
        { q: "Was sind Ihre Hobbys? Was machen Sie gern in der Freizeit?", redemittel: ["Mein Hobby ist …", "In meiner Freizeit … ich sehr gern."], muster: "Meine Hobbys sind Kochen und Fotografieren. In meiner Freizeit spiele ich auch gern Fußball." },
        { q: "Machen Sie Sport? Welchen Sport können Sie gut?", redemittel: ["Ich kann gut … (schwimmen / Fahrrad fahren).", "Ich gehe zweimal pro Woche …"], muster: "Ja, ich gehe zweimal pro Woche schwimmen. Am liebsten fahre ich im Sommer Fahrrad." },
        { q: "Wie ist das Wetter heute und was machen Sie bei Regen?", redemittel: ["Heute ist das Wetter … (schön / kalt / regnerisch).", "Bei Regen bleibe ich zu Hause und …"], muster: "Heute regnet es leider. Bei Regen bleibe ich zu Hause, trinke Tee und sehe einen Film." },
        { q: "Treffen Sie oft Freunde? Was machen Sie zusammen?", redemittel: ["Ich treffe meine Freunde … (im Café / im Park).", "Wir sprechen, lachen und …"], muster: "Am Freitagabend treffe ich meine Freunde im Café. Wir trinken etwas und sprechen viel." }
      ]
    },
    {
      id: "wochenende",
      title: "Wochenende",
      icon: "🌞",
      cards: [
        { q: "Was haben Sie letztes Wochenende gemacht?", redemittel: ["Am Samstag habe ich …", "Am Sonntag bin ich … gegangen / gefahren."], muster: "Am Samstag habe ich meine Wohnung aufgeräumt und eingekauft. Am Sonntag bin ich ins Kino gegangen." },
        { q: "Schlafen Sie am Wochenende lange oder stehen Sie früh auf?", redemittel: ["Am Wochenende schlafe ich bis … Uhr.", "Ich stehe gern spät auf."], muster: "Am Wochenende schlafe ich gern lange, meistens bis neun oder zehn Uhr." },
        { q: "Haben Sie am Wochenende schon einmal eine Reise gemacht?", redemittel: ["Ja, ich bin nach … gefahren.", "Es war sehr schön und …"], muster: "Ja, ich bin letzten Monat mit dem Zug nach Hamburg gefahren. Das hat viel Spaß gemacht." },
        { q: "Was möchten Sie nächstes Wochenende machen?", redemittel: ["Nächstes Wochenende möchte ich …", "Ich will meine Freunde …"], muster: "Nächstes Wochenende möchte ich einen Ausflug machen und im Restaurant essen gehen." }
      ]
    },
    {
      id: "arbeit",
      title: "Arbeit & Beruf",
      icon: "💼",
      cards: [
        { q: "Was sind Sie von Beruf? Wo arbeiten Sie?", redemittel: ["Ich bin … von Beruf.", "Ich arbeite als … bei …"], muster: "Ich bin Elektriker von Beruf. Im Moment arbeite ich bei einer kleinen Firma in Köln." },
        { q: "Wie lange arbeiten Sie schon in diesem Beruf?", redemittel: ["Ich arbeite seit … Jahren als …", "Vor … Jahren habe ich eine Ausbildung gemacht."], muster: "Ich arbeite schon seit drei Jahren als Verkäufer. Vor vier Jahren habe ich meine Ausbildung gemacht." },
        { q: "Was gefällt Ihnen an Ihrer Arbeit gut?", redemittel: ["Meine Kollegen sind sehr …", "Die Arbeit macht mir Spaß, denn …"], muster: "Meine Kolleginnen sind sehr nett und freundlich. Mir gefällt auch der Kontakt mit den Kunden." },
        { q: "Haben Sie am Wochenende frei oder müssen Sie manchmal arbeiten?", redemittel: ["Ich habe am Wochenende …", "Manchmal muss ich am Samstag arbeiten."], muster: "Von Montag bis Freitag arbeite ich im Büro. Am Samstag und Sonntag habe ich immer frei." }
      ]
    },
    {
      id: "aemter",
      title: "Ämter & Regeln",
      icon: "🏛️",
      cards: [
        { q: "Welche Papiere brauchen Sie auf dem Amt (z. B. Bürgeramt)?", redemittel: ["Ich brauche meinen Pass / Ausweis.", "Man muss ein Formular ausfüllen."], muster: "Auf dem Amt brauche ich meinen Pass, einen Termin und ein Formular mit meiner Unterschrift." },
        { q: "Was darf man im Deutschkurs oder im Bus nicht machen?", redemittel: ["Man darf hier nicht …", "Bitte machen Sie das Handy …"], muster: "Im Bus darf man nicht rauchen. Im Deutschkurs sollen wir nicht telefonieren." },
        { q: "Wie fragen Sie freundlich nach einem Termin auf dem Amt?", redemittel: ["Guten Tag, ich möchte bitte einen Termin …", "Wann haben Sie Zeit?"], muster: "Guten Tag, ich brauche eine Anmeldung. Wann kann ich bitte einen Termin bekommen?" },
        { q: "Was müssen Sie vor einer Reise in ein anderes Land tun?", redemittel: ["Ich muss … (ein Ticket kaufen / den Pass mitnehmen).", "Man muss früh zum Bahnhof fahren."], muster: "Vor der Reise muss ich ein Ticket buchen, meinen Koffer packen und meinen Pass mitnehmen." }
      ]
    },
    {
      id: "arzt",
      title: "Beim Arzt",
      icon: "🩺",
      cards: [
        { q: "Was sagen Sie, wenn Sie krank sind und einen Arzttermin brauchen?", redemittel: ["Guten Tag, ich habe … (Fieber / Kopfschmerzen).", "Kann ich heute einen Termin haben?"], muster: "Guten Tag, mein Name ist Ali. Ich habe Fieber und Husten. Kann ich heute noch kommen?" },
        { q: "Welche Körperteile tun bei einer Erkältung oft weh?", redemittel: ["Mein … tut weh.", "Meine … tun weh."], muster: "Bei einer Erkältung tut oft der Kopf oder der Hals weh. Manchmal hat man auch Fieber." },
        { q: "Was soll man machen, wenn man Fieber hat?", redemittel: ["Man soll … (im Bett bleiben / viel Tee trinken).", "Der Arzt sagt, ich soll …"], muster: "Wenn man Fieber hat, soll man zu Hause bleiben, viel Wasser trinken und Tabletten nehmen." },
        { q: "Was wünschen Sie einer kranken Freundin oder einem Kollegen?", redemittel: ["Ich wünsche dir / Ihnen …", "Gute Besserung!"], muster: "Ich sage: Gute Besserung! Trink viel Tee und ruh dich gut aus!" }
      ]
    },
    {
      id: "stadt",
      title: "Wohnort & Stadt",
      icon: "🚆",
      cards: [
        { q: "Wie fahren Sie zur Arbeit oder zum Kurs?", redemittel: ["Ich fahre mit dem … (Bus / Zug / Auto).", "Ich gehe zu Fuß."], muster: "Ich fahre jeden Morgen mit der U-Bahn zum Kurs. Das dauert nur fünfzehn Minuten." },
        { q: "Was gibt es in der Nähe von Ihrer Wohnung?", redemittel: ["In der Nähe gibt es … (einen Supermarkt / eine Apotheke / einen Park).", "Gegenüber ist eine Bushaltestelle."], muster: "Gleich um die Ecke gibt es einen Supermarkt, eine Bäckerei und eine Apotheke." },
        { q: "Wie erklären Sie jemandem den Weg zum Bahnhof?", redemittel: ["Gehen Sie geradeaus.", "An der Ampel gehen Sie nach links / rechts."], muster: "Gehen Sie hier geradeaus bis zur Kreuzung. Dann gehen Sie nach rechts. Der Bahnhof ist links." },
        { q: "Wo waren Sie heute schon? Nennen Sie zwei Orte.", redemittel: ["Heute war ich … (im Supermarkt / bei der Post / beim Arzt).", "Danach bin ich nach Hause gegangen."], muster: "Heute Vormittag war ich bei der Post und danach bin ich in den Supermarkt gegangen." }
      ]
    },
    {
      id: "service",
      title: "Kundenservice",
      icon: "🔧",
      cards: [
        { q: "Ein Gerät zu Hause ist kaputt. Wie bitten Sie am Telefon um Hilfe?", redemittel: ["Guten Tag, meine … ist kaputt.", "Könnten Sie bitte jemanden schicken?"], muster: "Guten Tag, meine Waschmaschine funktioniert nicht mehr. Könnten Sie mir bitte helfen?" },
        { q: "Wie bitten Sie jemanden höflich um eine Auskunft?", redemittel: ["Entschuldigung, könnten Sie mir bitte …?", "Würden Sie mir bitte sagen, wo …?"], muster: "Entschuldigung, könnten Sie mir bitte helfen? Ich suche das Büro im zweiten Stock." },
        { q: "Sie möchten einen Termin verschieben. Was sagen Sie?", redemittel: ["Es tut mir leid, ich kann am … nicht kommen.", "Können wir den Termin auf … verschieben?"], muster: "Guten Tag, ich kann am Dienstag leider nicht kommen. Können wir den Termin auf Donnerstag verschieben?" },
        { q: "Wann ist das Geschäft geöffnet? Antworten Sie mit «von … bis …» oder «ab …».", redemittel: ["Es ist von … bis … Uhr geöffnet.", "Am Samstag ist es ab … Uhr offen."], muster: "Der Laden ist von Montag bis Freitag von neun bis achtzehn Uhr geöffnet." }
      ]
    },
    {
      id: "kleidung",
      title: "Kleidung",
      icon: "🧥",
      cards: [
        { q: "Was tragen Sie heute? Nennen Sie zwei Kleidungsstücke und die Farben.", redemittel: ["Ich trage heute eine … (Hose / Jacke) und ein … (Hemd / T-Shirt).", "Die Farbe ist …"], muster: "Ich trage heute eine blaue Hose, ein weißes Hemd und schwarze Schuhe." },
        { q: "Welche Kleidung kaufen Sie gern und welche Farbe gefällt Ihnen am besten?", redemittel: ["Ich kaufe gern …", "Am besten gefällt mir … (Blau / Grün / Schwarz)."], muster: "Ich kaufe gern Jacken und Schuhe. Am liebsten trage ich dunkle Farben wie Blau oder Schwarz." },
        { q: "Wie fragen Sie im Geschäft nach einer anderen Größe?", redemittel: ["Entschuldigung, haben Sie diese Jacke auch in Größe …?", "Kann ich das bitte anprobieren?"], muster: "Entschuldigung, dieses Hemd ist zu klein. Haben Sie es auch in Größe L? Wo kann ich es anprobieren?" },
        { q: "Was ziehen Sie an, wenn es im Winter sehr kalt ist?", redemittel: ["Im Winter trage ich einen warmen … (Mantel / Pullover).", "Ich ziehe auch … an."], muster: "Wenn es kalt ist, ziehe ich einen dicken Mantel, einen Schal und warme Schuhe an." }
      ]
    },
    {
      id: "feste",
      title: "Feste & Glückwünsche",
      icon: "🎉",
      cards: [
        { q: "Wann haben Sie Geburtstag und wie feiern Sie gern?", redemittel: ["Ich habe am … (ersten / zehnten …) Geburtstag.", "Ich feiere gern mit …"], muster: "Ich habe am zwölften Mai Geburtstag. Ich feiere meistens abends mit meiner Familie und meinen Freunden." },
        { q: "Was schenken Sie einer guten Freundin zum Geburtstag?", redemittel: ["Ich schenke ihr … (Blumen / ein Buch / Schokolade).", "Ich schreibe auch eine Karte."], muster: "Ich kaufe ihr ein schönes Buch oder Blumen. Dazu schreibe ich eine Geburtstagskarte." },
        { q: "Welche Feste feiern Sie im Jahr besonders gern?", redemittel: ["Ich feiere sehr gern … (Silvester / Weihnachten / Geburtstage).", "An diesem Tag … wir zusammen."], muster: "Ich feiere sehr gern Silvester und Geburtstage, denn dann kommen alle Freunde zusammen." },
        { q: "Wie laden Sie Freunde zu einer Party ein?", redemittel: ["Ich mache am … eine Party. Hast du Zeit?", "Die Party fängt um … Uhr an."], muster: "Hallo! Am Samstag feiere ich meinen Geburtstag. Kommst du? Die Party beginnt um 19 Uhr." }
      ]
    }
  ]
};
