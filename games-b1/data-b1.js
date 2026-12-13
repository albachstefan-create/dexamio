/* ==========================================================================
   DEXAMIO · B1 SPIELE-DATEN (Niveau B1 · Grammatik, Artikel, Vokabular, Sprechen)
   ========================================================================== */
window.GAMES_B1_DATA = {
  // 1. ARTIKEL-TRAINING B1: der / die / das + Genitiv, n-Deklination, Relativpronomen
  artikelNouns: [
    // Glück, Unterhaltung, Gesundheit, Sprachen
    { w: "Glücksbringer", a: "der", pl: "die Glücksbringer", book: 1, es: "amuleto de la suerte", en: "lucky charm", tip: "Grundwort auf -er → meistens maskulin (der)" },
    { w: "Unfall", a: "der", pl: "die Unfälle", book: 1, es: "accidente", en: "accident", tip: "der Unfall → die Unfälle" },
    { w: "Zeitungsmeldung", a: "die", pl: "die Zeitungsmeldungen", book: 1, es: "noticia de periódico", en: "news report", tip: "Nomen auf -ung → immer feminin (die)" },
    { w: "Unterhaltung", a: "die", pl: "—", book: 1, es: "entretenimiento", en: "entertainment", tip: "Nomen auf -ung → immer feminin (die)" },
    { w: "Statistik", a: "die", pl: "die Statistiken", book: 1, es: "estadística", en: "statistics", tip: "Nomen auf -ik → meistens feminin (die)" },
    { w: "Gesundheitsvorsorge", a: "die", pl: "—", book: 1, es: "prevención sanitaria", en: "preventive healthcare", tip: "Grundwort: die Vorsorge" },
    { w: "Bewegung", a: "die", pl: "die Bewegungen", book: 1, es: "movimiento / ejercicio", en: "movement / exercise", tip: "Nomen auf -ung → immer feminin (die)" },
    { w: "Fachmann", a: "der", pl: "die Fachleute", book: 1, es: "especialista", en: "specialist / expert", tip: "Grundwort: der Mann (Genitiv: des Fachmanns)" },
    { w: "Rat", a: "der", pl: "die Ratschläge", book: 1, es: "consejo", en: "advice", tip: "der Rat (Plural meist: die Ratschläge)" },
    { w: "Mehrsprachigkeit", a: "die", pl: "—", book: 1, es: "multilingüismo", en: "multilingualism", tip: "Nomen auf -keit → immer feminin (die)" },
    { w: "Eile", a: "die", pl: "—", book: 1, es: "prisa", en: "hurry / rush", tip: "in Eile sein → die Eile" },

    // Arbeit, Dienstleistung, Wohnen
    { w: "Stellenanzeige", a: "die", pl: "die Stellenanzeigen", book: 1, es: "oferta de empleo", en: "job ad", tip: "Grundwort: die Anzeige" },
    { w: "Lebensunterhalt", a: "der", pl: "—", book: 1, es: "sustento / medios de vida", en: "livelihood", tip: "Grundwort: der Unterhalt" },
    { w: "Kenntnis", a: "die", pl: "die Kenntnisse", book: 1, es: "conocimiento", en: "knowledge / skill", tip: "die Kenntnis → die Kenntnisse" },
    { w: "Geschäftsidee", a: "die", pl: "die Geschäftsideen", book: 1, es: "idea de negocio", en: "business idea", tip: "Grundwort: die Idee" },
    { w: "Lärm", a: "der", pl: "—", book: 1, es: "ruido", en: "noise", tip: "der Lärm (ohne Plural)" },
    { w: "Schmutz", a: "der", pl: "—", book: 1, es: "suciedad", en: "dirt", tip: "der Schmutz (ohne Plural)" },
    { w: "Konflikt", a: "der", pl: "die Konflikte", book: 1, es: "conflicto", en: "conflict", tip: "der Konflikt → die Konflikte" },
    { w: "Kritik", a: "die", pl: "die Kritiken", book: 1, es: "crítica", en: "criticism", tip: "Nomen auf -ik → meistens feminin (die)" },

    // Kollegen, Technik, Konsum, Miteinander, Engagement, Politik, Heimat
    { w: "Kollege", a: "der", pl: "die Kollegen", book: 2, es: "compañero de trabajo", en: "colleague", tip: "n-Deklination: der Kollege → den Kollegen" },
    { w: "Stimmung", a: "die", pl: "die Stimmungen", book: 2, es: "ambiente / ánimo", en: "mood / atmosphere", tip: "Nomen auf -ung → immer feminin (die)" },
    { w: "Kündigung", a: "die", pl: "die Kündigungen", book: 2, es: "despido / renuncia", en: "termination / resignation", tip: "Nomen auf -ung → immer feminin (die)" },
    { w: "Datei", a: "die", pl: "die Dateien", book: 2, es: "archivo / fichero", en: "file", tip: "Nomen auf -ei → meistens feminin (die)" },
    { w: "Ordner", a: "der", pl: "die Ordner", book: 2, es: "carpeta", en: "folder", tip: "Nomen auf -er → meistens maskulin (der)" },
    { w: "Werbung", a: "die", pl: "die Werbungen", book: 2, es: "publicidad", en: "advertising", tip: "Nomen auf -ung → immer feminin (die)" },
    { w: "Reklamation", a: "die", pl: "die Reklamationen", book: 2, es: "reclamación", en: "complaint / claim", tip: "Nomen auf -tion → immer feminin (die)" },
    { w: "Missgeschick", a: "das", pl: "die Missgeschicke", book: 2, es: "percance / torpeza", en: "mishap", tip: "das Missgeschick → die Missgeschicke" },
    { w: "Gesetz", a: "das", pl: "die Gesetze", book: 2, es: "ley", en: "law", tip: "Nomen mit Ge- sind oft neutral (das)" },
    { w: "Missverständnis", a: "das", pl: "die Missverständnisse", book: 2, es: "malentendido", en: "misunderstanding", tip: "Nomen auf -nis → oft neutral (das)" },
    { w: "Vorbild", a: "das", pl: "die Vorbilder", book: 2, es: "modelo a seguir", en: "role model", tip: "Grundwort: das Bild" },
    { w: "Engagement", a: "das", pl: "—", book: 2, es: "compromiso", en: "commitment / involvement", tip: "Fremdwort auf -ment → meistens das" },
    { w: "Mitglied", a: "das", pl: "die Mitglieder", book: 2, es: "miembro", en: "member", tip: "das Mitglied → die Mitglieder" },
    { w: "Demokratie", a: "die", pl: "die Demokratien", book: 2, es: "democracia", en: "democracy", tip: "Nomen auf -ie → meistens feminin (die)" },
    { w: "Gesellschaft", a: "die", pl: "die Gesellschaften", book: 2, es: "sociedad", en: "society", tip: "Nomen auf -schaft → immer feminin (die)" },
    { w: "Geschichte", a: "die", pl: "die Geschichten", book: 2, es: "historia", en: "history / story", tip: "die Geschichte → die Geschichten" },
    { w: "Heimat", a: "die", pl: "—", book: 2, es: "patria / hogar", en: "homeland / home", tip: "die Heimat" },
    { w: "Zukunft", a: "die", pl: "—", book: 2, es: "futuro", en: "future", tip: "die Zukunft" }
  ],

  // 1b. ARTIKEL, GENITIV, N-DEKLINATION & RELATIVPRONOMEN IM SATZ (B1)
  artikelSentences: [
    { q: "Das ist der Rat ___ Fachmanns. (Genitiv maskulin: ein Fachmann)", opts: ["eines", "einem", "einen", "ein"], ans: "eines", book: 1, exp: "Genitiv maskulin/neutrum: eines + Nomen auf -s/-es (eines Fachmanns)." },
    { q: "Wegen ___ Arbeit habe ich heute leider keine Zeit. (Genitiv: die Arbeit)", opts: ["der", "die", "dem", "den"], ans: "der", book: 1, exp: "wegen + Genitiv (feminin): wegen der Arbeit." },
    { q: "Während ___ letzten Schuljahres hat er viel gelernt. (Genitiv: das Jahr)", opts: ["seines", "seinem", "seinen", "sein"], ans: "seines", book: 1, exp: "während + Genitiv (neutrum): während seines letzten Schuljahres." },
    { q: "Das ist die Köchin, ___ unglaublich gut kochen kann. (Relativpronomen)", opts: ["die", "der", "den", "dem"], ans: "die", book: 1, exp: "Bezugswort «die Köchin» (feminin Nominativ) → die." },
    { q: "Der Film, ___ ich gestern gesehen habe, war spannend. (der Film, Akkusativ)", opts: ["den", "der", "dem", "des"], ans: "den", book: 1, exp: "sehen + Akkusativ (der Film) → Relativpronomen: den." },
    { q: "Ein Job, mit ___ man seinen Lebensunterhalt verdient. (der Job, mit + Dativ)", opts: ["dem", "den", "der", "des"], ans: "dem", book: 1, exp: "mit + Dativ (der Job) → mit dem." },
    { q: "Ich habe gestern ___ neuen Kollegen getroffen. (der Kollege, n-Deklination)", opts: ["einen", "ein", "einem", "einer"], ans: "einen", book: 2, exp: "treffen + Akkusativ maskulin: einen neuen Kollegen." },
    { q: "Ist das die Bekannte, von ___ du erzählt hast? (die Bekannte, von + Dativ)", opts: ["der", "die", "dem", "den"], ans: "der", book: 2, exp: "von + Dativ (feminin): von der du erzählt hast." },
    { q: "Alle waren da, außer ___ Schwester. (außer + Dativ)", opts: ["meiner", "meine", "meinen", "meinem"], ans: "meiner", book: 2, exp: "Die Präposition «außer» verlangt den Dativ: außer meiner Schwester." },
    { q: "Ein ___ Teil der Gruppe war dafür. (Komparativ + unbest. Artikel mask.)", opts: ["größerer", "größere", "größeren", "größeres"], ans: "größerer", book: 2, exp: "Nominativ maskulin nach «ein»: ein größerer Teil (-er)." }
  ],

  // 2. GRAMMATIK-TRAINING B1: Satzbau-Puzzles
  grammatikPuzzles: [
    { tiles: ["Das", "ist", "passiert,", "als", "ich", "Kind", "war."], ans: "Das ist passiert, als ich Kind war.", book: 1, exp: "Einmaliges Ereignis in der Vergangenheit → Konjunktion «als» + Verb am Ende." },
    { tiles: ["Ich", "hatte", "lange", "gewartet,", "bevor", "er", "kam."], ans: "Ich hatte lange gewartet, bevor er kam.", book: 1, exp: "Plusquamperfekt (hatte gewartet) für die Vorzeitigkeit." },
    { tiles: ["Er", "geht", "spazieren,", "obwohl", "es", "regnet."], ans: "Er geht spazieren, obwohl es regnet.", book: 1, exp: "Konzessivsatz mit «obwohl»: konjugiertes Verb am Satzende." },
    { tiles: ["Auf", "Bewegung", "sollte", "besonders", "geachtet", "werden."], ans: "Auf Bewegung sollte besonders geachtet werden.", book: 1, exp: "Passiv mit Modalverb: sollte … geachtet werden." },
    { tiles: ["Wenn", "ich", "du", "wäre,", "würde", "ich", "absagen."], ans: "Wenn ich du wäre, würde ich absagen.", book: 1, exp: "Irrealer Bedingungssatz (Konjunktiv II): wäre … würde absagen." },
    { tiles: ["Fang", "an,", "eine", "Bewerbung", "zu", "schreiben!"], ans: "Fang an, eine Bewerbung zu schreiben!", book: 1, exp: "Infinitiv mit «zu» nach «anfangen»." },
    { tiles: ["Ich", "lerne", "Deutsch,", "um", "besser", "zu", "arbeiten."], ans: "Ich lerne Deutsch, um besser zu arbeiten.", book: 1, exp: "Finalsatz (gleiches Subjekt): um … zu + Infinitiv." },
    { tiles: ["Hätte", "ich", "doch", "nichts", "gesagt!"], ans: "Hätte ich doch nichts gesagt!", book: 1, exp: "Irrealer Wunsch in der Vergangenheit: Konjunktiv II (Hätte) + Partizip II." },
    { tiles: ["Je", "mehr", "du", "übst,", "desto", "besser", "wird", "es."], ans: "Je mehr du übst, desto besser wird es.", book: 2, exp: "Zweiteilige Konjunktion «je … desto»: im desto-Teil steht das Verb direkt nach dem Komparativ." },
    { tiles: ["Du", "tust", "so,", "als", "ob", "du", "nichts", "wüsstest."], ans: "Du tust so, als ob du nichts wüsstest.", book: 2, exp: "Irrealer Vergleich mit «als ob» + Konjunktiv II am Satzende." },
    { tiles: ["Das", "ist", "sowohl", "lecker", "als", "auch", "gesund."], ans: "Das ist sowohl lecker als auch gesund.", book: 2, exp: "Zweiteilige Konjunktion «sowohl … als auch» (beides trifft zu)." },
    { tiles: ["Nachdem", "er", "gespeichert", "hatte,", "ging", "er."], ans: "Nachdem er gespeichert hatte, ging er.", book: 2, exp: "«nachdem» + Plusquamperfekt → Hauptsatz im Präteritum." },
    { tiles: ["Man", "hilft,", "indem", "man", "Zeit", "spendet."], ans: "Man hilft, indem man Zeit spendet.", book: 2, exp: "Modalsatz mit «indem» (Art und Weise / Mittel) + Verb am Ende." },
    { tiles: ["Der", "Verein", "ist", "1990", "gegründet", "worden."], ans: "Der Verein ist 1990 gegründet worden.", book: 2, exp: "Passiv Perfekt: ist + Partizip II + worden." }
  ],

  // 2b. GRAMMATIK-TRAINING B: Lücken-Blitz B1
  grammatikQuiz: [
    { q: "___ ich 10 Jahre alt war, hatte ich einen Hund.", opts: ["Als", "Wenn", "Wann", "Obwohl"], ans: 0, book: 1, exp: "Einmaliger Zeitraum in der Vergangenheit → «als»." },
    { q: "Max sieht den Film, ___ er ihn schon kennt.", opts: ["obwohl", "weil", "deshalb", "damit"], ans: 0, book: 1, exp: "Gegensatz (trotzdem) im Nebensatz → «obwohl»." },
    { q: "Gesunde Ernährung ___ im Kurs besprochen. (Passiv Präsens)", opts: ["wird", "wurde", "ist", "hat"], ans: 0, book: 1, exp: "Passiv Präsens: wird + Partizip II." },
    { q: "Ich habe keine Zeit, das Buch heute ___.", opts: ["zu lesen", "lesen", "gelesen", "liest"], ans: 0, book: 1, exp: "Infinitiv mit «zu»: keine Zeit haben, etwas zu tun." },
    { q: "Sie spart Geld, ___ ihre Kinder studieren können. (unterschiedliche Subjekte)", opts: ["damit", "um … zu", "weil", "obwohl"], ans: 0, book: 1, exp: "Bei zwei verschiedenen Subjekten (sie / ihre Kinder) braucht der Finalsatz «damit»." },
    { q: "___ ich gestern doch früher losgefahren! (Bedauern)", opts: ["Wäre", "Bin", "War", "Habe"], ans: 0, book: 1, exp: "Irrealer Wunsch in der Vergangenheit (losfahren → sein) → Wäre ich doch …!" },
    { q: "Sie bringt nicht nur Kuchen mit, ___ auch Kaffee.", opts: ["sondern", "aber", "als auch", "oder"], ans: 0, book: 1, exp: "Zweiteilige Konjunktion: nicht nur …, sondern auch …" },
    { q: "___ du Fragen hast, kannst du mich jederzeit anrufen.", opts: ["Falls", "Obwohl", "Indem", "Nachdem"], ans: 0, book: 2, exp: "Bedingung (= wenn) → «falls»." },
    { q: "Je länger wir warten, ___ ungeduldiger werden die Kunden.", opts: ["desto", "als", "wie", "so"], ans: 0, book: 2, exp: "Zweiteilige Konjunktion: je … desto (oder umso)." },
    { q: "Er hat ___ Zeit ___ Lust auf einen Streit.", opts: ["weder … noch", "sowohl … als auch", "nicht nur … sondern auch", "entweder … oder"], ans: 0, book: 2, exp: "Doppelte Verneinung: weder … noch." },
    { q: "Das ist genau das, ___ ich gesucht habe!", opts: ["was", "der", "die", "welches"], ans: 0, book: 2, exp: "Relativpronomen nach «das / alles / etwas / nichts» → «was»." },
    { q: "Ein ___ Bad hilft gegen Stress. (wohltun → Partizip Präsens)", opts: ["wohltuendes", "wohlgetanes", "wohltut", "wohltuend"], ans: 0, book: 2, exp: "Partizip Präsens (Verb + -d + Adjektivendung): ein wohltuendes Bad." },
    { q: "Er kam herein, ___ ein Wort zu sagen.", opts: ["ohne", "anstatt", "um", "damit"], ans: 0, book: 2, exp: "ohne … zu + Infinitiv (ohne dass er ein Wort sagte)." },
    { q: "Sie ___ letztes Jahr zur Vorsitzenden gewählt. (Passiv Präteritum)", opts: ["wurde", "wird", "worden", "war"], ans: 0, book: 2, exp: "Passiv Präteritum: wurde + Partizip II." },
    { q: "___ ich früh losgefahren bin, kam ich pünktlich an. (Grund)", opts: ["Da", "Obwohl", "Während", "Bevor"], ans: 0, book: 2, exp: "Kausale Konjunktion (oft am Satzanfang) → «da»." },
    { q: "Ich arbeite hier, ___ ich vor drei Jahren umgezogen bin.", opts: ["seitdem", "bevor", "indem", "falls"], ans: 0, book: 2, exp: "Zeitpunkt in der Vergangenheit bis heute → «seitdem»." }
  ],

  // 3. VOKABULAR-TRAINING B1: Themenfelder
  vokabularSets: [
    {
      topic: "Glück, Medien & Gesundheit",
      book: 1,
      items: [
        { de: "das Pech", es: "la mala suerte", en: "bad luck" },
        { de: "die Erinnerung", es: "el recuerdo", en: "memory" },
        { de: "die Unterhaltung", es: "entretenimiento", en: "entertainment" },
        { de: "langweilig", es: "aburrido", en: "boring" },
        { de: "die Vorsorge", es: "prevención", en: "preventive care" },
        { de: "sich krankmelden", es: "darse de baja por enfermedad", en: "to call in sick" },
        { de: "achten auf", es: "prestar atención a", en: "to pay attention to" },
        { de: "empfehlen", es: "recomendar", en: "to recommend" },
        { de: "die Besserung", es: "la mejoría", en: "recovery / improvement" }
      ]
    },
    {
      topic: "Sprachen, Arbeit & Wohnen",
      book: 1,
      items: [
        { de: "die Mehrsprachigkeit", es: "multilingüismo", en: "multilingualism" },
        { de: "nachfragen", es: "volver a preguntar / pedir aclaración", en: "to follow up / ask again" },
        { de: "sich lohnen", es: "valer la pena", en: "to be worth it" },
        { de: "die Kompetenz", es: "competencia / habilidad", en: "competence / skill" },
        { de: "selbstständig", es: "autónomo / independiente", en: "self-employed / independent" },
        { de: "die Hausordnung", es: "normas de convivencia", en: "house rules" },
        { de: "der Konflikt", es: "conflicto", en: "conflict" },
        { de: "höflich reagieren", es: "reaccionar con educación", en: "to react politely" },
        { de: "die Rücksicht", es: "consideración", en: "consideration" }
      ]
    },
    {
      topic: "Kollegen, Technik & Konsum",
      book: 2,
      items: [
        { de: "duzen / siezen", es: "tutear / tratar de usted", en: "use informal du / formal Sie" },
        { de: "die Kündigung", es: "renuncia / despido", en: "termination / notice" },
        { de: "der Alternativvorschlag", es: "propuesta alternativa", en: "alternative suggestion" },
        { de: "herunterladen", es: "descargar", en: "to download" },
        { de: "löschen", es: "borrar / eliminar", en: "to delete" },
        { de: "die Werbung", es: "publicidad", en: "advertising" },
        { de: "sich beschweren", es: "quejarse / reclamar", en: "to complain" },
        { de: "die Reklamation", es: "reclamación", en: "complaint / claim" },
        { de: "das Missgeschick", es: "percance", en: "mishap" }
      ]
    },
    {
      topic: "Miteinander, Engagement & Politik",
      book: 2,
      items: [
        { de: "das Vorbild", es: "ejemplo / modelo a seguir", en: "role model" },
        { de: "das Missverständnis", es: "malentendido", en: "misunderstanding" },
        { de: "spenden", es: "donar", en: "to donate" },
        { de: "sich engagieren", es: "comprometerse / colaborar", en: "to get involved / volunteer" },
        { de: "die Demokratie", es: "democracia", en: "democracy" },
        { de: "wählen", es: "votar / elegir", en: "to vote / choose" },
        { de: "gründen", es: "fundar", en: "to found" },
        { de: "das Gesetz", es: "ley", en: "law" },
        { de: "die Heimat", es: "hogar / tierra natal", en: "home / homeland" }
      ]
    }
  ],

  vokabularQuiz: [
    { q: "Wenn man krank ist, muss man sich morgens in der Firma ___.", opts: ["krankmelden", "bewerben", "bedanken", "beschweren"], ans: 0, book: 1, exp: "sich beim Arbeitgeber krankmelden." },
    { q: "Ein Deutschkurs am Abend ist anstrengend, aber es ___ sich.", opts: ["lohnt", "streitet", "schadet", "löscht"], ans: 0, book: 1, exp: "es lohnt sich = es bringt einen guten Nutzen." },
    { q: "Wenn man etwas nicht verstanden hat, sollte man höflich ___.", opts: ["nachfragen", "kündigen", "spenden", "wählen"], ans: 0, book: 1, exp: "nachfragen = nochmal fragen, um es genau zu verstehen." },
    { q: "Im Mietshaus muss jeder ___ auf die Nachbarn nehmen.", opts: ["Rücksicht", "Reklamation", "Kündigung", "Statistik"], ans: 0, book: 1, exp: "Rücksicht auf jemanden nehmen." },
    { q: "Wenn ein Produkt kaputt geliefert wurde, schreibt man eine ___.", opts: ["Reklamation", "Einladung", "Vorsorge", "Erinnerung"], ans: 0, book: 2, exp: "eine Reklamation / Beschwerde schreiben." },
    { q: "Viele Menschen ___ sich ehrenamtlich in einem Sportverein.", opts: ["engagieren", "siezen", "löschen", "verschieben"], ans: 0, book: 2, exp: "sich ehrenamtlich engagieren = freiwillig helfen." },
    { q: "In einer ___ dürfen alle Bürgerinnen und Bürger wählen.", opts: ["Demokratie", "Hausordnung", "Datei", "Werbung"], ans: 0, book: 2, exp: "die Demokratie." },
    { q: "Aus Versehen habe ich die wichtige ___ gelöscht.", opts: ["Datei", "Heimat", "Besserung", "Stimmung"], ans: 0, book: 2, exp: "eine Datei speichern oder löschen." }
  ],

  // 4. SPRECHEN-SPIEL B1: 14 Themen als Teile (adaptiert auf B1-Niveau, ohne Kapitelangaben)
  sprechenThemen: [
    {
      id: "glueck",
      title: "Glück & Erinnerungen",
      icon: "🍀",
      cards: [
        { q: "Was bedeutet Glück für Sie im Alltag? Nennen Sie ein konkretes Beispiel.", redemittel: ["Für mich bedeutet Glück, dass …", "Ein kleiner Glücksmoment im Alltag ist für mich, wenn …"], muster: "Für mich bedeutet Glück vor allem Gesundheit und Zeit mit Menschen, die mir wichtig sind. Ein kleiner Glücksmoment ist ein ruhiger Kaffee in der Sonne." },
        { q: "Erzählen Sie von einem besonderen Glücksmoment in Ihrem Leben.", redemittel: ["Als ich … war, ist etwas Schönes passiert.", "Ich hatte mich lange auf … gefreut, und dann …"], muster: "Als ich meine letzte Prüfung bestanden habe, war ich überglücklich, weil ich vorher monatelang dafür gelernt hatte." },
        { q: "Glauben Sie an Glücksbringer oder eher an eigene Vorbereitung?", redemittel: ["Obwohl viele Menschen einen Glücksbringer haben, glaube ich …", "Meiner Meinung nach ist … wichtiger als …"], muster: "Obwohl ich einen kleinen Schlüsselanhänger als Glücksbringer habe, glaube ich, dass gute Vorbereitung am wichtigsten ist." },
        { q: "Hatten Sie schon einmal richtig Pech (z. B. beim Reisen oder im Alltag) und wie haben Sie reagiert?", redemittel: ["Einmal hatte ich großes Pech, als …", "Zwar war ich zuerst ärgerlich, aber …"], muster: "Einmal habe ich meinen Zug verpasst, als ich zu einem wichtigen Termin wollte. Zwar war das ärgerlich, aber eine Stunde später fuhr schon der nächste." }
      ]
    },
    {
      id: "medien",
      title: "Radio, Serien & Fernsehen",
      icon: "📺",
      cards: [
        { q: "Welche Serien, Filme oder Sendungen sehen Sie am liebsten und warum?", redemittel: ["Ich sehe besonders gern …, obwohl …", "Was mir daran gefällt, ist …"], muster: "Ich sehe gern Dokumentationen und kurze Serien auf Deutsch, weil man dabei nicht nur unterhalten wird, sondern auch viel lernt." },
        { q: "Hören Sie lieber Radio, Podcasts oder schauen Sie Videos im Internet?", redemittel: ["Ich höre lieber …, weil man dabei … kann.", "Im Vergleich zum Fernsehen finde ich … praktischer."], muster: "Ich höre morgens oft Podcasts, weil ich sie unterwegs im Bus hören kann, ohne auf einen Bildschirm zu schauen." },
        { q: "Wie hat sich Ihr Medienkonsum in den letzten Jahren verändert?", redemittel: ["Früher habe ich oft …, heute hingegen …", "Seitdem es Streamingdienste gibt, …"], muster: "Früher habe ich jeden Abend klassisches Fernsehen geschaut. Heute nutze ich fast nur noch Mediatheken, weil ich dann selbst entscheiden kann, wann ich schaue." },
        { q: "Wie können Filme oder Radio beim Deutschlernen helfen?", redemittel: ["Wenn man Serien mit Untertiteln sieht, …", "Es hilft sehr, um … zu trainieren."], muster: "Wenn man deutsche Serien mit deutschen Untertiteln sieht, lernt man viele neue Ausdrücke und gewöhnt sich an das normale Sprechtempo." }
      ]
    },
    {
      id: "gesundheit",
      title: "Gesundheit & Vorsorge",
      icon: "🩺",
      cards: [
        { q: "Was tun Sie im Alltag, um gesund und stressfrei zu bleiben?", redemittel: ["Um gesund zu bleiben, achte ich darauf, dass …", "Besonders wichtig finde ich …"], muster: "Um gesund zu bleiben, versuche ich, genug zu schlafen, viel Wasser zu trinken und Stress durch Spaziergänge abzubauen." },
        { q: "Wie gehen Sie mit Stress bei der Arbeit oder im Kurs um?", redemittel: ["Wenn ich viel Stress habe, …", "Auf ausreichend Pausen sollte unbedingt geachtet werden."], muster: "Wenn ich viel Stress habe, mache ich kurze Pausen ohne Handy und plane meine Aufgaben Schritt für Schritt." },
        { q: "Wie finden Sie Vorsorgeuntersuchungen beim Arzt?", redemittel: ["Meiner Meinung nach sind Vorsorgeuntersuchungen sinnvoll, weil …", "Dadurch können Probleme früh … werden."], muster: "Ich finde Vorsorgeuntersuchungen sehr wichtig, weil Krankheiten so früh erkannt und besser behandelt werden können." },
        { q: "Welchen Gesundheitstipp würden Sie jemandem geben, der den ganzen Tag am Schreibtisch sitzt?", redemittel: ["An deiner Stelle würde ich …", "Es wäre gut, wenn …"], muster: "Wenn ich du wäre, würde ich jede Stunde kurz aufstehen, mich strecken und nach der Arbeit eine Runde Fahrrad fahren." }
      ]
    },
    {
      id: "sprachen",
      title: "Sprachen & Mehrsprachigkeit",
      icon: "🗣️",
      cards: [
        { q: "Welche Vorteile hat es, mehr als eine Sprache zu sprechen?", redemittel: ["Mehrsprachigkeit hat den großen Vorteil, dass …", "Sowohl im Beruf als auch im Alltag …"], muster: "Wer mehrere Sprachen spricht, versteht andere Kulturen besser und hat oft bessere Chancen auf dem Arbeitsmarkt." },
        { q: "Was fällt Ihnen beim Deutschlernen leicht und was finden Sie schwierig?", redemittel: ["Besonders leicht fällt mir …, während … mir schwerfällt.", "Obwohl die Grammatik manchmal kompliziert ist, …"], muster: "Das Lesen fällt mir schon recht leicht, während die Artikel und langen Nebensätze manchmal noch Übung brauchen." },
        { q: "Wie reagieren Sie, wenn Sie im Gespräch auf Deutsch etwas nicht verstehen?", redemittel: ["Entschuldigung, könnten Sie das bitte noch einmal langsamer sagen?", "Ich frage höflich nach, damit …"], muster: "Ich sage einfach: ‚Entschuldigung, könnten Sie das bitte wiederholen?‘ Meistens erklären die Leute es dann sehr freundlich." },
        { q: "Sollten Kinder schon früh eine zweite Sprache lernen? Was meinen Sie?", redemittel: ["Ich bin überzeugt, dass …", "Je früher Kinder …, desto leichter …"], muster: "Ja, ich denke, je früher Kinder eine zweite Sprache spielerisch lernen, desto leichter sprechen sie sie später ohne Angst." }
      ]
    },
    {
      id: "arbeit",
      title: "Arbeit & Bewerbung",
      icon: "💼",
      cards: [
        { q: "Wie bereitet man sich gut auf ein Bewerbungsgespräch vor?", redemittel: ["Es ist wichtig, sich vorher über die Firma zu informieren.", "Man sollte außerdem üben, … zu beantworten."], muster: "Man sollte die Stellenanzeige genau lesen, Informationen über die Firma suchen und sich passende Fragen für das Ende überlegen." },
        { q: "Welche Fähigkeiten (Kompetenzen) sind in Ihrem Beruf besonders gefragt?", redemittel: ["In meinem Beruf braucht man vor allem …", "Nicht nur Fachwissen, sondern auch … zählt."], muster: "In meinem Beruf sind Zuverlässigkeit, Teamfähigkeit und ruhiges Arbeiten auch in stressigen Situationen besonders wichtig." },
        { q: "Was ist Ihnen wichtiger: ein hohes Gehalt oder interessante Aufgaben?", redemittel: ["Zwar ist ein faires Gehalt wichtig, aber …", "Wenn die Arbeit keinen Spaß macht, …"], muster: "Zwar ist das Gehalt wichtig, um gut zu leben, aber wenn die Aufgaben langweilig sind und das Team nicht passt, wird man unzufrieden." },
        { q: "Welche beruflichen Pläne haben Sie für die nächsten Jahre?", redemittel: ["Mein Ziel ist es, in den nächsten Jahren …", "Ich möchte zuerst …, um dann …"], muster: "Zuerst möchte ich meine B1-Prüfung bestehen, um danach eine Weiterbildung zu machen und eine feste Stelle zu finden." }
      ]
    },
    {
      id: "selbststaendig",
      title: "Selbstständigkeit & Geschäftsideen",
      icon: "💡",
      cards: [
        { q: "Könnten Sie sich vorstellen, selbstständig zu arbeiten? Welche Vor- und Nachteile sehen Sie?", redemittel: ["Einerseits kann man …, andererseits trägt man …", "Ich glaube, dass Selbstständigkeit …"], muster: "Einerseits ist man selbstständig sein eigener Chef und teilt sich die Zeit frei ein, andererseits hat man mehr Risiko und weniger feste Freizeit." },
        { q: "Welche Geschäftsidee oder Dienstleistung fehlt in Ihrer Stadt?", redemittel: ["In meiner Stadt wäre … eine gute Idee, um …", "Viele Menschen hätten Bedarf an …"], muster: "Ein günstiger Reparaturservice für Fahrräder und Elektrogeräte am Wochenende wäre sicher sehr beliebt, um Geld und Müll zu sparen." },
        { q: "Was braucht man, damit ein kleines Unternehmen erfolgreich wird?", redemittel: ["Damit eine Idee Erfolg hat, muss man …", "Ohne gute Planung …"], muster: "Man braucht nicht nur eine gute Idee, sondern auch einen klaren Plan, geduldige Kundenbetreuung und viel Ausdauer." },
        { q: "Würden Sie lieber in einem großen Konzern oder in einem kleinen Team arbeiten?", redemittel: ["Ich arbeite lieber in …, weil …", "In einem kleinen Betrieb kennt man …"], muster: "Ich arbeite lieber in einem kleinen Team, weil die Wege kurz sind und man schneller Verantwortung übernehmen kann." }
      ]
    },
    {
      id: "wohnen",
      title: "Wohnen & Nachbarschaft",
      icon: "🏘️",
      cards: [
        { q: "Welche Probleme können beim Zusammenleben im Mietshaus entstehen und wie löst man sie?", redemittel: ["Oft gibt es Konflikte wegen … (Lärm / Müll / Parkplätzen).", "Am besten spricht man ruhig miteinander, statt …"], muster: "Wenn es abends zu laut ist, sollte man erst freundlich mit den Nachbarn sprechen, statt sofort einen Streit anzufangen." },
        { q: "Wie reagieren Sie höflich, wenn ein Nachbar Kritik an Ihnen übt?", redemittel: ["Ich verstehe Ihr Problem. Es tut mir leid, dass …", "Wir können gern eine Lösung finden, indem …"], muster: "Ich höre erst ruhig zu, entschuldige mich, falls es wirklich zu laut war, und verspreche, in Zukunft besser darauf zu achten." },
        { q: "Wie sieht Ihre Traumwohnung oder Ihr Traumhaus aus?", redemittel: ["Wenn ich mir eine Wohnung aussuchen könnte, wäre sie …", "Ich hätte gern …"], muster: "Wenn ich frei wählen könnte, hätte ich gern eine helle Dreizimmerwohnung mit großem Balkon und viel Grün vor dem Fenster." },
        { q: "Was finden Sie bei der Wohnungssuche heute besonders schwierig?", redemittel: ["Die Wohnungssuche ist schwierig, weil …", "Besonders in Großstädten …"], muster: "In großen Städten gibt es viel zu wenig bezahlbare Wohnungen, sodass sich oft Dutzende Menschen auf eine einzige Wohnung bewerben." }
      ]
    },
    {
      id: "kollegen",
      title: "Beziehungen am Arbeitsplatz",
      icon: "🤝",
      cards: [
        { q: "Duzen oder siezen Sie Ihre Kolleginnen, Kollegen und Vorgesetzten? Was finden Sie besser?", redemittel: ["Bei uns im Team … wir uns.", "Ich finde das ‚Du‘ angenehmer, solange …"], muster: "Unter Kollegen duzen wir uns meistens, weil die Atmosphäre dann lockerer ist. Zu Kunden und neuen Vorgesetzten bleibe ich aber erst beim ‚Sie‘." },
        { q: "Wie wichtig ist ein gutes Verhältnis zu den Kolleginnen und Kollegen?", redemittel: ["Je besser man sich mit dem Team versteht, desto …", "Ohne gute Zusammenarbeit …"], muster: "Je besser die Stimmung im Team ist, desto lieber geht man morgens zur Arbeit und desto leichter löst man schwierige Aufgaben." },
        { q: "Was machen Sie, wenn es im Kurs oder im Büro ein Missverständnis gibt?", redemittel: ["Falls ein Missverständnis passiert, sollte man …", "Ich würde das Gespräch suchen, um … zu klären."], muster: "Ich kläre Missverständnisse am liebsten sofort in einem kurzen persönlichen Gespräch, damit daraus kein größerer Ärger wird." },
        { q: "Wie verbringen Sie am liebsten die Mittagspause mit Kollegen?", redemittel: ["In der Pause gehen wir manchmal …", "Es tut gut, sich kurz über … zu unterhalten."], muster: "Wir essen oft zusammen in der Kantine oder machen bei gutem Wetter einen kurzen Spaziergang, um den Kopf frei zu bekommen." }
      ]
    },
    {
      id: "technik",
      title: "Technik & digitale Welt",
      icon: "💻",
      cards: [
        { q: "Welche Vorteile und Risiken sehen Sie in der digitalen Welt (Internet, Apps, Homeoffice)?", redemittel: ["Einerseits erleichtert Technik vieles, indem …", "Andererseits besteht die Gefahr, dass …"], muster: "Einerseits spart man durch Online-Dienste viel Zeit, andererseits muss man gut auf seine persönlichen Daten achten." },
        { q: "Wie schützen Sie Ihre Daten und Passwörter im Internet?", redemittel: ["Ich achte darauf, dass meine Passwörter …", "Ich lade keine Dateien herunter, wenn …"], muster: "Ich benutze für wichtige Konten verschiedene Passwörter und klicke nie auf unbekannte Links in E-Mails." },
        { q: "Könnten Sie eine Woche komplett ohne Smartphone und Internet leben?", redemittel: ["Ehrlich gesagt wäre es schwer, weil …", "Trotzdem würde es mir sicher guttun, …"], muster: "Am ersten Tag wäre es komisch, weil ich viele Infos auf dem Handy nachschaue. Aber im Urlaub würde mir eine Pause vom Bildschirm sicher guttun." },
        { q: "Welche digitale Entwicklung finden Sie besonders nützlich?", redemittel: ["Sehr praktisch finde ich …, da man …", "Früher musste man …, während heute …"], muster: "Ich finde digitale Fahrkarten und Navigations-Apps großartig, da man sich in jeder fremden Stadt sofort zurechtfindet." }
      ]
    },
    {
      id: "werbung",
      title: "Werbung & Konsum",
      icon: "🛒",
      cards: [
        { q: "Lassen Sie sich manchmal von Werbung beeinflussen? Wann kaufen Sie etwas spontan?", redemittel: ["Manchmal weckt Werbung mein Interesse, besonders wenn …", "Bevor ich etwas Teures kaufe, …"], muster: "Bei kleinen Sachen lasse ich mich manchmal von Rabatten überzeugen, aber vor großen Käufen vergleiche ich immer erst Bewertungen." },
        { q: "Was tun Sie, wenn ein gekauftes Produkt nicht funktioniert (Reklamation)?", redemittel: ["Wenn ein Gerät kaputt ist, …", "Ich schreibe eine höfliche Beschwerde und bitte um …"], muster: "Ich gehe mit dem Kassenbon zurück ins Geschäft oder schreibe dem Kundenservice, um das Gerät umzutauschen oder reparieren zu lassen." },
        { q: "Finden Sie Werbung für Kinder oder ungesunde Lebensmittel problematisch?", redemittel: ["Meiner Meinung nach sollte Werbung …", "Kinder können oft noch nicht einschätzen, ob …"], muster: "Ja, ich finde, Werbung für stark gezuckerte Produkte sollte eingeschränkt werden, da Kinder sich leicht beeinflussen lassen." },
        { q: "Wie gehen Sie mit dem Thema Nachhaltigkeit beim Einkaufen um?", redemittel: ["Ich versuche, weniger … zu kaufen.", "Statt immer neu zu kaufen, kann man …"], muster: "Ich nehme immer meine eigene Tasche mit, kaufe selten Dinge, die ich nicht wirklich brauche, und repariere Sachen, wenn es möglich ist." }
      ]
    },
    {
      id: "integration",
      title: "Integration & andere Sitten",
      icon: "🌍",
      cards: [
        { q: "Was hat Sie in Deutschland (oder einem anderen Land) am Anfang besonders überrascht?", redemittel: ["Am Anfang war es für mich ungewohnt, dass …", "Besonders überrascht hat mich …"], muster: "Am Anfang hat mich überrascht, wie pünktlich Termine genommen werden und dass sonntags fast alle Geschäfte geschlossen sind." },
        { q: "Was hilft neuen Menschen in einem Land am meisten bei der Integration?", redemittel: ["Am wichtigsten ist es, dass man …", "Durch Vereine oder Nachbarn lernt man schnell …"], muster: "Am meisten helfen die Sprache, ein guter Deutschkurs und Kontakte zu Einheimischen — zum Beispiel im Sportverein oder bei der Arbeit." },
        { q: "Welche Tradition aus Ihrem Heimatland möchten Sie anderen Menschen gern zeigen?", redemittel: ["In meinem Land feiern wir … besonders gern.", "Typisch bei uns ist, dass …"], muster: "Bei uns spielt Gastfreundschaft eine sehr große Rolle — wenn Gäste kommen, gibt es immer viel Essen und man nimmt sich viel Zeit." },
        { q: "Wie geht man respektvoll mit unterschiedlichen Regeln und Gewohnheiten um?", redemittel: ["Man sollte offen bleiben und …", "Wenn man etwas nicht versteht, hilft es zu fragen."], muster: "Ich finde es wichtig, neugierig zu bleiben, Regeln zu respektieren und bei Unsicherheiten einfach freundlich nachzufragen." }
      ]
    },
    {
      id: "hilfe",
      title: "Hilfe & Engagement",
      icon: "❤️",
      cards: [
        { q: "Haben Sie sich schon einmal ehrenamtlich engagiert oder in einem Verein geholfen?", redemittel: ["Ich habe einmal bei … geholfen.", "Man kann andere unterstützen, indem man …"], muster: "Ja, ich habe in meiner Stadt bei einem Nachbarschaftsprojekt mitgeholfen und neuen Familien beim Ausfüllen von Formularen geholfen." },
        { q: "Warum ist soziales Engagement für unsere Gesellschaft so wichtig?", redemittel: ["Ohne freiwillige Helfer würden viele … fehlen.", "Durch Engagement entsteht …"], muster: "Viele Sportvereine, Tafeln oder Kulturprojekte funktionieren nur, weil Menschen freiwillig ihre Zeit spenden und anderen helfen." },
        { q: "Welches Vorbild haben Sie im Leben und warum bewundern Sie diese Person?", redemittel: ["Ein großes Vorbild für mich ist …, weil …", "Besonders beeindruckt hat mich, wie …"], muster: "Meine Großmutter ist mein Vorbild, weil sie trotz schwieriger Zeiten immer optimistisch geblieben ist und allen geholfen hat." },
        { q: "Wie kann man im Alltag ganz einfach anderen Menschen eine Freude machen?", redemittel: ["Schon kleine Gesten wie … können viel bedeuten.", "Es kostet nichts, …"], muster: "Man kann jemandem im Bus den Platz anbieten, einem Nachbarn kurz helfen oder einfach freundlich lächeln und ein gutes Wort sagen." }
      ]
    },
    {
      id: "politik",
      title: "Politik & Geschichte",
      icon: "🏛️",
      cards: [
        { q: "Warum ist es wichtig, dass Menschen in einer Demokratie wählen gehen?", redemittel: ["Durch Wahlen kann jeder … mitbestimmen.", "Wenn man nicht wählt, überlässt man …"], muster: "In einer Demokratie ist die Wahl die beste Möglichkeit, seine Meinung zu zeigen und mitzuentscheiden, wer die Stadt oder das Land regiert." },
        { q: "Interessieren Sie sich für Nachrichten und Geschichte? Wie informieren Sie sich?", redemittel: ["Ich verfolge die Nachrichten täglich über …", "Aus der Geschichte kann man lernen, dass …"], muster: "Ich lese morgens kurz Nachrichten auf meinem Handy und schaue manchmal Geschichtsdokumentationen, um heutige Entwicklungen besser zu verstehen." },
        { q: "Welches historische Ereignis oder Museum hat Sie besonders beeindruckt?", redemittel: ["Besonders beeindruckt hat mich ein Besuch in …", "Dort habe ich erfahren, wie …"], muster: "Ein Besuch im Geschichtsmuseum in Berlin hat mich sehr beeindruckt, weil man dort das Alltagsleben der Menschen früher sehen konnte." },
        { q: "Was bedeutet „Heimat“ für Sie persönlich?", redemittel: ["Heimat ist für mich kein fester Ort, sondern …", "Ich fühle mich dort zu Hause, wo …"], muster: "Heimat ist für mich der Ort, an dem meine Familie und Freunde sind und an dem ich mich sicher und willkommen fühle." }
      ]
    },
    {
      id: "pruefung",
      title: "Prüfung & Zukunftspläne",
      icon: "🎯",
      cards: [
        { q: "Wie bereiten Sie sich auf Ihre B1-Prüfung vor und welcher Teil braucht noch am meisten Übung?", redemittel: ["Ich übe jeden Tag etwa … Minuten.", "Am meisten möchte ich noch … trainieren."], muster: "Ich übe jeden Abend ein Modul — vor allem Hören und Sprechen — und mache am Wochenende einen kompletten Probetest." },
        { q: "Was hilft Ihnen gegen Nervosität vor einer mündlichen Prüfung?", redemittel: ["Wenn ich nervös bin, hilft es mir, …", "Je besser ich vorbereitet bin, desto ruhiger …"], muster: "Mir hilft es, tief durchzuatmen und vorher ein paar Redemittel laut zu üben. Je öfter ich laut spreche, desto sicherer fühle ich mich." },
        { q: "Welche Pläne haben Sie direkt nach der B1-Prüfung?", redemittel: ["Nachdem ich die Prüfung bestanden habe, möchte ich …", "Langfristig plane ich, …"], muster: "Nachdem ich die B1-Prüfung bestanden habe, möchte ich mich auf eine gute Stelle bewerben und vielleicht später noch B2 lernen." },
        { q: "Welchen Rat geben Sie jemandem, der gerade erst anfängt, Deutsch zu lernen?", redemittel: ["An deiner Stelle würde ich von Anfang an …", "Es ist ganz normal, Fehler zu machen — wichtig ist, dass …"], muster: "Ich würde sagen: Hab keine Angst vor Fehlern! Sprich von Anfang an so viel wie möglich und übe jeden Tag ein kleines bisschen." }
      ]
    }
  ]
};
