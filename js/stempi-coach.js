/* ==========================================================================
   STEMPI COACH — KI-Briefkorrektur & „Stempi Live“ (Transkript-Korrektur)
   Funktioniert sofort lokal (Prüfungs-Regel-Engine + Web Speech API)
   und unterstützt optional einen eigenen KI-Endpoint / API-Key.
   ========================================================================== */
window.StempiCoach = (function () {
  const LEVEL_TARGETS = {
    A1: { min: 25, max: 55, label: 'A1 (ca. 30–50 Wörter)' },
    A2: { min: 40, max: 85, label: 'A2 (ca. 45–75 Wörter)' },
    B1: { min: 70, max: 140, label: 'B1 (ca. 80–120 Wörter)' },
    B2: { min: 130, max: 260, label: 'B2 (ca. 150–220 Wörter)' }
  };

  // Häufige DaF-Grammatik- & Orthografie-Muster für sofortige Korrekturen
  const GRAMMAR_RULES = [
    { re: /\bmit\s+der\s+(Auto|Zug|Bus|Fahrrad|Taxi|Flugzeug)\b/gi, fix: 'mit + Dativ: „mit dem $1“ (statt „mit der $1“)' },
    { re: /\bmit\s+dem\s+(U-Bahn|Straßenbahn|Bahn)\b/gi, fix: 'mit + Dativ feminin: „mit der $1“ (statt „mit dem $1“)' },
    { re: /\bin\s+den\s+(Küche|Schule|Stadt|Apotheke|Wohnung|Firma|Schweiz)\b/gi, fix: 'feminin: „in der $1“ (Wo?) bzw. „in die $1“ (Wohin?)' },
    { re: /\bich\s+komme\s+von\s+/gi, fix: 'Herkunft mit Land/Stadt: „Ich komme aus …“ (statt „von“)' },
    { re: /\bich\s+(bin|habe)\s+(gegangen|gefahren|gekommen|geblieben)\b/gi, fix: null }, // handled below
    { re: /\bich\s+habe\s+(gegangen|gefahren|gekommen|geblieben|gestanden)\b/gi, fix: 'Bewegungs-/Zustandsverb im Perfekt mit „sein“: „ich bin $1“' },
    { re: /\bich\s+bin\s+(gemacht|gesagt|gekauft|gelesen|geschrieben|gearbeitet|gegessen|getrunken)\b/gi, fix: 'Perfekt mit „haben“: „ich habe $1“' },
    { re: /\b(weil|obwohl|dass|wenn)\s+(ich|du|er|sie|es|wir|ihr)\s+(bin|bist|ist|sind|habe|hast|hat|haben|kann|muss|will|mag|arbeite|wohne|komme|gehe)\b/gi, fix: 'Nebensatz-Wortstellung nach „$1“: Das konjugierte Verb („$3“) gehört ans Satzende!' },
    { re: /\bseit\s+ein\s+(Jahr|Monat|Tag)\b/gi, fix: '„seit“ verlangt den Dativ: „seit einem $1“' },
    { re: /\bfür\s+einem\s+(Monat|Tag|Jahr)\b/gi, fix: '„für“ verlangt den Akkusativ: „für einen $1“ / „für ein Jahr“' },
    { re: /\bviel\s+Spaß\s+zu\b/gi, fix: 'Tipp: „viel Spaß beim …“ oder „viel Erfolg“' },
    { re: /\bich\s+möchte\s+gern\s+zu\s+/gi, fix: 'Nach Modalverb „möchte“ steht der Infinitiv ohne „zu“!' },
    { re: /\bich\s+kann\s+[a-zäöüß]+\s+zu\s+[a-zäöüß]+en\b/gi, fix: 'Nach „können/müssen/wollen/dürfen/sollen“ steht der Infinitiv ohne „zu“.' }
  ];

  function analyzeGrammar(text) {
    const tips = [];
    const s = String(text || '').trim();
    if (!s) return tips;
    for (const r of GRAMMAR_RULES) {
      if (!r.fix) continue;
      r.re.lastIndex = 0;
      const m = r.re.exec(s);
      if (m) {
        let msg = r.fix;
        if (m[1]) msg = msg.replace(/\$1/g, m[1]);
        if (m[2]) msg = msg.replace(/\$2/g, m[2]);
        if (m[3]) msg = msg.replace(/\$3/g, m[3]);
        tips.push(msg);
      }
    }
    // Check capitalization of sentence start
    const sentences = s.split(/[.!?]+\s+/).filter(Boolean);
    const lowerStart = sentences.find(x => /^[a-zäöüß]/.test(x));
    if (lowerStart) {
      tips.push(`Großschreibung am Satzanfang beachten („${lowerStart.slice(0, 18)}…“).`);
    }
    return [...new Set(tips)];
  }

  function evaluateLetter({ text, level, formality, prompt }) {
    const raw = String(text || '').trim();
    const words = raw ? raw.split(/\s+/).filter(Boolean) : [];
    const wc = words.length;
    const tgt = LEVEL_TARGETS[level] || LEVEL_TARGETS.B1;
    const isFormal = formality !== 'informal';

    // 1. Prüfungskriterien (Aufgabenbewältigung & Form)
    const hasGreeting = isFormal
      ? /(sehr geehrte|guten tag|liebe[rs]?\s+(herr|frau))/i.test(raw)
      : /(hallo|liebe[r]?\s+|hi\b)/i.test(raw);
    const hasClosing = isFormal
      ? /(mit freundlichen grüßen|freundliche grüße|viele grüße)/i.test(raw)
      : /(viele grüße|liebe grüße|bis bald|dein[e]?|tschüs)/i.test(raw);
    const hasConnector = /\b(weil|denn|deshalb|obwohl|wenn|dass|aber|und|oder|außerdem|deswegen)\b/i.test(raw);
    const hasPoliteRequest = /\b(könnten|würden|bitte|möchte|gern|danke|vielen dank)\b/i.test(raw);
    const grammarTips = analyzeGrammar(raw);

    // Punkte-Berechnung (0..100)
    let score = 0;
    // Wortanzahl (max 30 Pkt)
    if (wc >= tgt.min && wc <= tgt.max) score += 30;
    else if (wc >= Math.round(tgt.min * 0.65)) score += 20;
    else if (wc > 10) score += 10;

    // Form: Anrede & Gruß (max 25 Pkt)
    if (hasGreeting) score += 13;
    if (hasClosing) score += 12;

    // Kommunikative Gestaltung / Konnektoren / Höflichkeit (max 20 Pkt)
    if (hasConnector) score += 10;
    if (hasPoliteRequest) score += 10;

    // Sprachliche Richtigkeit (max 25 Pkt)
    score += Math.max(5, 25 - grammarTips.length * 6);
    score = Math.max(0, Math.min(100, score));

    const checks = [
      { ok: hasGreeting, label: isFormal ? 'Formelle Anrede (z. B. „Sehr geehrte…“)' : 'Passende Anrede (z. B. „Hallo / Liebe(r)…“)' },
      { ok: wc >= tgt.min, label: `Wortanzahl für ${level}: ${wc} Wörter (Ziel: ${tgt.label})` },
      { ok: hasConnector, label: 'Satzverbindungen / Konnektoren genutzt (z. B. weil, deshalb, aber)' },
      { ok: hasPoliteRequest, label: 'Höfliche Formulierung / Bitte / Dank enthalten' },
      { ok: hasClosing, label: isFormal ? 'Formeller Schlussgruß (z. B. „Mit freundlichen Grüßen“)' : 'Passender Schlussgruß (z. B. „Viele Grüße“)' }
    ];

    const improvedHint = !hasGreeting || !hasClosing
      ? (isFormal
          ? 'Tipp: Beginne mit „Sehr geehrte Damen und Herren,“ (oder „Sehr geehrte(r) Frau/Herr …,“) und schließe mit „Mit freundlichen Grüßen“ + deinem Namen.'
          : 'Tipp: Beginne mit „Hallo …,“ und schließe mit „Viele Grüße“ + deinem Namen.')
      : (grammarTips.length === 0 && score >= 80
          ? 'Sehr gut strukturiert! Alle wichtigen Kriterien für einen sicheren Prüfungserfolg sind erfüllt.'
          : 'Achte auf die markierten Grammatik-Hinweise, dann erreichst du noch mehr Punkte bei der sprachlichen Richtigkeit.');

    return { score, wordCount: wc, target: tgt, checks, grammarTips, improvedHint };
  }

  // Stempi Live: Szenarien & adaptive Folgefragen
  const LIVE_SCENARIOS = {
    A1: [
      { id: 'vorstellen', title: 'Sich vorstellen & Alltag', opening: 'Hallo! Ich bin Stempi. Wie heißt du, woher kommst du und was machst du gern in deiner Freizeit?', followUps: [
        'Super! Und wie ist dein normaler Tag? Wann stehst du auf und wann arbeitest du oder gehst zum Kurs?',
        'Verstehe! Was isst und trinkst du am liebsten zum Frühstück?',
        'Sehr schön! Was möchtest du am nächsten Wochenende machen?'
      ]},
      { id: 'einkaufen', title: 'Im Supermarkt & Café', opening: 'Guten Tag! Willkommen im Café. Was möchten Sie heute trinken oder essen?', followUps: [
        'Sehr gern! Möchten Sie noch ein Stück Kuchen oder etwas anderes dazu?',
        'Das macht zusammen 6,50 Euro. Zahlen Sie bar oder mit Karte?',
        'Vielen Dank! Haben Sie heute noch einen Termin oder gehen Sie einkaufen?'
      ]}
    ],
    A2: [
      { id: 'termin', title: 'Arzttermin & Gesundheit', opening: 'Praxis Dr. Weber, guten Tag! Wie kann ich Ihnen helfen? Was tut Ihnen weh?', followUps: [
        'Oh, gute Besserung! Seit wann haben Sie diese Beschwerden und haben Sie auch Fieber?',
        'Können Sie morgen Vormittag um 10 Uhr vorbeikommen oder passt Ihnen der Nachmittag besser?',
        'Alles klar, der Termin ist eingetragen. Bitte bringen Sie Ihre Versichertenkarte mit!'
      ]},
      { id: 'reisen', title: 'Urlaub & Freizeit planen', opening: 'Hallo! Wollen wir am Wochenende zusammen einen Ausflug machen? Wohin würdest du gern fahren?', followUps: [
        'Das klingt toll! Fahren wir lieber mit dem Zug oder mit dem Auto? Warum?',
        'Was sollten wir im Rucksack mitnehmen, falls das Wetter nicht so gut ist?',
        'Perfekt! Wann und wo wollen wir uns am Samstag treffen?'
      ]}
    ],
    B1: [
      { id: 'beschwerde', title: 'Kundenservice & Reklamation', opening: 'Guten Tag, Kundenservice! Sie haben uns geschrieben, dass es ein Problem mit Ihrer Bestellung gibt. Was ist genau passiert?', followUps: [
        'Das tut mir sehr leid! Wann haben Sie das Produkt bestellt und funktioniert es gar nicht mehr?',
        'Möchten Sie lieber ein neues Gerät als Ersatz oder Ihr Geld zurück?',
        'Vielen Dank für Ihre Geduld. Haben Sie noch eine Frage zur Rücksendung?'
      ]},
      { id: 'diskussion', title: 'Meinung: Homeoffice vs. Büro', opening: 'Hallo! Wir sprechen heute über das Thema Arbeit: Arbeitest du lieber im Homeoffice oder im Büro? Begründe bitte deine Meinung.', followUps: [
        'Interessant! Welche Nachteile hat das Homeoffice deiner Meinung nach für den Kontakt zu Kollegen?',
        'Wie sollte eine gute Mischung aus Büro und Homeoffice in Zukunft aussehen?',
        'Danke für deine klare Argumentation! Möchtest du zum Schluss noch ein kurzes Fazit ziehen?'
      ]}
    ],
    B2: [
      { id: 'studium_beruf', title: 'Diskussion: Weiterbildung & Beruf', opening: 'Guten Tag! Im Prüfungsgespräch diskutieren wir heute über lebenslanges Lernen: Warum ist berufliche Weiterbildung heute so entscheidend?', followUps: [
        'Ein guter Punkt! Welche Hürden — etwa Zeit oder Kosten — halten viele Berufstätige trotzdem davon ab?',
        'Sollten Arbeitgeber mehr Zeit für Weiterbildung zur Verfügung stellen? Wie stehen Sie dazu?',
        'Vielen Dank! Fassen Sie Ihren Standpunkt bitte noch einmal in zwei Sätzen zusammen.'
      ]},
      { id: 'umwelt', title: 'Stellungnahme: Nachhaltiger Alltag', opening: 'Hallo! Viele Städte wollen den Autoverkehr reduzieren. Welche Maßnahmen halten Sie für sinnvoll und welche für problematisch?', followUps: [
        'Verstehe! Wie könnte man Pendler auf dem Land besser unterstützen, wenn Autos eingeschränkt werden?',
        'Was tun Sie persönlich im Alltag, um umweltfreundlicher zu leben?',
        'Sehr überzeugend! Vielen Dank für das Gespräch.'
      ]}
    ]
  };

  async function optionalRemoteAi({ endpoint, apiKey, systemPrompt, userPrompt }) {
    if (!endpoint && !apiKey) return null;
    const url = endpoint || 'https://api.openai.com/v1/chat/completions';
    const headers = { 'Content-Type': 'application/json' };
    if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.4
      })
    });
    if (!res.ok) throw new Error('KI-Antwort fehlgeschlagen (' + res.status + ')');
    const data = await res.json();
    return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || null;
  }

  return { analyzeGrammar, evaluateLetter, LIVE_SCENARIOS, optionalRemoteAi };
})();
