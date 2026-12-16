/* ============================================================
   I18N — selector de idioma para la interfaz (Español por defecto).
   No traduce el contenido de los ejercicios (eso sigue siendo alemán +
   explicaciones en español, que es el valor central de la app); esto
   traduce el "chrome" del sitio: navegación, textos de marketing, hub,
   player y botones comunes de los motores.
   Uso: <span data-i18n="clave">texto en español (fallback)</span>
        <span data-i18n-html="clave">... admite <b>/<i> ...</span>
   Desde JS:  I18n.t('clave')                    -> string simple
              I18n.tf('clave', {n: 5})            -> interpola {n} en el string
   ============================================================ */
window.I18N_DICT = {
  "meta.title": {
    "es": "Dexamio — Preparación online para tu examen de alemán",
    "de": "Dexamio — Online-Vorbereitung auf deine Deutschprüfung",
    "en": "Dexamio — Online prep for your German exam",
    "tr": "Dexamio — Almanca sınavına yönelik online hazırlık",
    "pl": "Dexamio — Przygotowanie online do egzaminu z niemieckiego",
    "hi": "Dexamio — आपकी जर्मन परीक्षा के लिए ऑनलाइन तैयारी",
    "fr": "Dexamio — Préparation en ligne à votre examen d'allemand"
  },
  "meta.description": {
    "es": "Prepará tu examen de alemán (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF y onSET) con ejercicios reales, corrección inmediata y explicaciones en español.",
    "de": "Bereite dich mit echten Übungen, sofortiger Korrektur und Erklärungen auf Spanisch auf deine Deutschprüfung vor (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF und onSET).",
    "en": "Prepare for your German exam (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF and onSET) with real exercises, instant correction and explanations in Spanish.",
    "tr": "Almanca sınavına (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF ve onSET) gerçek alıştırmalar, anında düzeltme ve İspanyolca açıklamalarla hazırlan.",
    "pl": "Przygotuj się do egzaminu z niemieckiego (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF i onSET) z prawdziwymi ćwiczeniami, natychmiastową korektą i wyjaśnieniami po hiszpańsku.",
    "hi": "अपनी जर्मन परीक्षा (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF और onSET) की तैयारी असली अभ्यासों, तुरंत सुधार और स्पैनिश में स्पष्टीकरण के साथ करें।",
    "fr": "Préparez votre examen d'allemand (Goethe, telc, ÖSD, ÖIF, DTZ, DTB, DTÖ, fide, KDE, Einbürgerungstest, TestDaF et onSET) avec de vrais exercices, correction immédiate et explications."
  },
  "nav.modules": {
    "es": "Módulos",
    "de": "Module",
    "en": "Modules",
    "tr": "Modüller",
    "pl": "Moduły",
    "hi": "मॉड्यूल",
    "fr": "Modules"
  },
  "nav.how": {
    "es": "Cómo funciona",
    "de": "So funktioniert's",
    "en": "How it works",
    "tr": "Nasıl çalışır",
    "pl": "Jak to działa",
    "hi": "यह कैसे काम करता है",
    "fr": "Comment ça marche"
  },
  "nav.faq": {
    "es": "FAQ",
    "de": "FAQ",
    "en": "FAQ",
    "tr": "SSS",
    "pl": "FAQ",
    "hi": "सामान्य प्रश्न",
    "fr": "FAQ"
  },
  "header.prices": {
    "es": "Precios",
    "de": "Preise",
    "en": "Pricing",
    "tr": "Fiyatlar",
    "pl": "Cennik",
    "hi": "मूल्य",
    "fr": "Tarifs"
  },
  "header.login": {
    "es": "Ingresar",
    "de": "Anmelden",
    "en": "Log in",
    "tr": "Giriş yap",
    "pl": "Zaloguj się",
    "hi": "लॉग इन करें",
    "fr": "Connexion"
  },
  "hero.eyebrow": {
    "es": "Para todos los que aprenden alemán · A1–B2",
    "de": "Für alle, die Deutsch lernen · A1–B2",
    "en": "For everyone learning German · A1–B2",
    "tr": "Almanca öğrenen herkes için · A1–B2",
    "pl": "Dla wszystkich uczących się niemieckiego · A1–B2",
    "hi": "जर्मन सीखने वाले सभी के लिए · A1–B2",
    "fr": "Préparation aux examens d'allemand · A1 à B2"
  },
  "hero.h1": {
    "es": "Preparación online para tu <i>examen de alemán</i>",
    "de": "Online-Vorbereitung auf deine <i>Deutschprüfung</i>",
    "en": "Online prep for your <i>German exam</i>",
    "tr": "<i>Almanca sınavına</i> yönelik online hazırlık",
    "pl": "Przygotowanie online do <i>egzaminu z niemieckiego</i>",
    "hi": "अपनी <i>जर्मन परीक्षा</i> के लिए ऑनलाइन तैयारी",
    "fr": "Préparez votre examen d'allemand en ligne."
  },
  "hero.lead": {
    "es": "¿Qué querés practicar hoy? Elegí tu nivel y tu examen y empezá directo — con corrección inmediata y explicaciones de gramática en tu idioma.",
    "de": "Was möchtest du heute üben? Wähle dein Niveau und deine Prüfung und leg direkt los — mit sofortiger Korrektur und Grammatikerklärungen in deiner Sprache.",
    "en": "What do you want to practise today? Choose your level and your exam and start right away — with instant correction and grammar explanations in your language.",
    "tr": "Bugün ne çalışmak istiyorsun? Seviyeni ve sınavını seç ve hemen başla — anında düzeltme ve kendi dilindeki dilbilgisi açıklamalarıyla.",
    "pl": "Co chcesz dziś ćwiczyć? Wybierz swój poziom i egzamin i zacznij od razu — z natychmiastową korektą i wyjaśnieniami gramatyki w Twoim języku.",
    "hi": "आज आप क्या अभ्यास करना चाहते हैं? अपना स्तर और परीक्षा चुनें और सीधे शुरू करें — तुरंत सुधार और अपनी भाषा में व्याकरण की व्याख्याओं के साथ।",
    "fr": "De vrais exercices pour Goethe, telc, ÖSD, ÖIF, DTZ, DTB, fide, TestDaF et onSET — avec correction immédiate, jeux A1, système XP et Stempi."
  },
  "count.hoeren": {
    "es": "10 ejercicios",
    "de": "10 Übungen",
    "en": "10 exercises",
    "tr": "10 alıştırma",
    "pl": "10 ćwiczeń",
    "hi": "10 अभ्यास",
    "fr": "10 exercices"
  },
  "count.hoeren.a1a2": {
    "es": "30 ejercicios",
    "de": "30 Übungen",
    "en": "30 exercises",
    "tr": "30 alıştırma",
    "pl": "30 ćwiczeń",
    "hi": "30 अभ्यास",
    "fr": "30 exercices"
  },
  "count.lesen": {
    "es": "165 ejercicios",
    "de": "165 Übungen",
    "en": "165 exercises",
    "tr": "165 alıştırma",
    "pl": "165 ćwiczeń",
    "hi": "165 अभ्यास",
    "fr": "165 exercices"
  },
  "count.lesen.a1a2": {
    "es": "165 ejercicios",
    "de": "165 Übungen",
    "en": "165 exercises",
    "tr": "165 alıştırma",
    "pl": "165 ćwiczeń",
    "hi": "165 अभ्यास",
    "fr": "165 exercices"
  },
  "count.schreiben": {
    "es": "95 ejercicios",
    "de": "95 Übungen",
    "en": "95 exercises",
    "tr": "95 alıştırma",
    "pl": "95 ćwiczeń",
    "hi": "95 अभ्यास",
    "fr": "95 exercices"
  },
  "count.schreiben.a1a2": {
    "es": "100 ejercicios",
    "de": "100 Übungen",
    "en": "100 exercises",
    "tr": "100 alıştırma",
    "pl": "100 ćwiczeń",
    "hi": "100 अभ्यास",
    "fr": "100 exercices"
  },
  "count.sprechen": {
    "es": "405 ejercicios",
    "de": "405 Übungen",
    "en": "405 exercises",
    "tr": "405 alıştırma",
    "pl": "405 ćwiczeń",
    "hi": "405 अभ्यास",
    "fr": "405 exercices"
  },
  "count.sprechen.a1a2": {
    "es": "405 ejercicios",
    "de": "405 Übungen",
    "en": "405 exercises",
    "tr": "405 alıştırma",
    "pl": "405 ćwiczeń",
    "hi": "405 अभ्यास",
    "fr": "405 exercices"
  },
  "count.ondaf": {
    "es": "30 C-Tests",
    "de": "30 C-Tests",
    "en": "30 C-Tests",
    "tr": "30 C-Test",
    "pl": "30 C-Testów",
    "hi": "30 C-Test",
    "fr": "30 C-Tests"
  },
  "hero.stat1": {
    "es": "ejercicios en 13 exámenes, de A1 a B2",
    "de": "Übungen für 13 Prüfungen, von A1 bis B2",
    "en": "exercises across 13 exams, from A1 to B2",
    "tr": "13 sınav için alıştırma, A1’den B2’ye",
    "pl": "ćwiczeń do 13 egzaminów, od A1 do B2",
    "hi": "13 परीक्षाओं के अभ्यास, A1 से B2 तक",
    "fr": "exercices sur 13 examens, de A1 à B2"
  },
  "hero.stat2": {
    "es": "preguntas para saber tu nivel (gratis)",
    "de": "Fragen, um dein Niveau zu erfahren (kostenlos)",
    "en": "questions to find your level (free)",
    "tr": "soruyla seviyeni öğren (ücretsiz)",
    "pl": "pytań, by poznać swój poziom (za darmo)",
    "hi": "प्रश्नों में अपना स्तर जानें (मुफ़्त)",
    "fr": "questions pour trouver votre niveau (gratuit)"
  },
  "hero.stat3": {
    "es": "años de experiencia enseñando del creador de Dexamio",
    "de": "Jahre Lehrerfahrung des Dexamio-Gründers",
    "en": "years of teaching experience from Dexamio's creator",
    "tr": "yıllık öğretmenlik deneyimi (Dexamio kurucusundan)",
    "pl": "lat doświadczenia w nauczaniu twórcy Dexamio",
    "hi": "वर्षों का शिक्षण अनुभव (Dexamio के निर्माता से)",
    "fr": "ans d'expérience d'enseignement du créateur de Dexamio"
  },
  "hero.card.title": {
    "es": "Así se ve un ejercicio de audio",
    "de": "So sieht eine Hörübung aus",
    "en": "This is what an audio exercise looks like",
    "tr": "Bir dinleme alıştırması böyle görünür",
    "pl": "Tak wygląda ćwiczenie ze słuchu",
    "hi": "एक ऑडियो अभ्यास ऐसा दिखता है",
    "fr": "Voici à quoi ressemble un exercice audio"
  },
  "hero.card.cap": {
    "es": "↳ escuchás el diálogo dos veces y elegís la respuesta correcta, como en el examen real.",
    "de": "↳ Du hörst den Dialog zweimal und wählst die richtige Antwort — genau wie in der echten Prüfung.",
    "en": "↳ you listen to the dialogue twice and pick the right answer, just like in the real exam.",
    "tr": "↳ Diyaloğu iki kez dinler ve gerçek sınavdaki gibi doğru cevabı seçersin.",
    "pl": "↳ słuchasz dialogu dwa razy i wybierasz poprawną odpowiedź, tak jak na prawdziwym egzaminie.",
    "hi": "↳ आप संवाद को दो बार सुनते हैं और असली परीक्षा की तरह सही उत्तर चुनते हैं।",
    "fr": "↳ vous écoutez le dialogue deux fois et choisissez la bonne réponse, comme à l'examen."
  },
  "exam.eyebrow": {
    "es": "Tipos de certificado",
    "de": "Zertifikatstypen",
    "en": "Certificate types",
    "tr": "Sertifika türleri",
    "pl": "Rodzaje certyfikatów",
    "hi": "प्रमाणपत्र के प्रकार",
    "fr": "Types de certificats"
  },
  "exam.h2": {
    "es": "Elegí tu examen de alemán",
    "de": "Wähle deine Deutschprüfung",
    "en": "Choose your German exam",
    "tr": "Almanca sınavını seç",
    "pl": "Wybierz swój egzamin z niemieckiego",
    "hi": "अपनी जर्मन परीक्षा चुनें",
    "fr": "Choisissez votre examen d'allemand"
  },
  "exam.lead": {
    "es": "Elegí tu nivel de A1 a B2 y practicá en el formato real de tu examen — con audio, corrección inmediata y explicaciones en tu idioma.",
    "de": "Wähle dein Niveau von A1 bis B2 und trainiere im echten Prüfungsformat — inklusive Audio, Sofort-Korrektur und Erklärungen in deiner Sprache.",
    "en": "Choose your level from A1 to B2 and practise in the real exam format — with audio, instant correction, and explanations in your language.",
    "tr": "A1’den B2’ye seviyeni seç ve gerçek sınav formatında çalış — sesli alıştırmalar, anında düzeltme ve kendi dilinde açıklamalarla.",
    "pl": "Wybierz poziom od A1 do B2 i ćwicz w prawdziwym formacie egzaminu — z nagraniami audio, natychmiastową korektą i wyjaśnieniami w Twoim języku.",
    "hi": "A1 से B2 तक अपना स्तर चुनें और असली परीक्षा के प्रारूप में अभ्यास करें — ऑडियो, तुरंत सुधार और अपनी भाषा में स्पष्टीकरण के साथ।",
    "fr": "Choisissez votre niveau de A1 à B2 et entraînez-vous au format réel de votre examen — avec audio, correction immédiate et explications dans votre langue."
  },
  "chip.ondaf.sub": {
    "es": "Disponible",
    "de": "Verfügbar",
    "en": "Available",
    "tr": "Mevcut",
    "pl": "Dostępny",
    "hi": "उपलब्ध",
    "fr": "Disponible"
  },
  "common.soon": {
    "es": "Próximamente",
    "de": "Demnächst",
    "en": "Coming soon",
    "tr": "Yakında",
    "pl": "Wkrótce",
    "hi": "जल्द आ रहा है",
    "fr": "Bientôt"
  },
  "stats.skills4label": {
    "es": "destrezas: Hören, Lesen, Schreiben, Sprechen",
    "de": "Fertigkeiten: Hören, Lesen, Schreiben, Sprechen",
    "en": "skills: Hören, Lesen, Schreiben, Sprechen",
    "tr": "beceri: Hören, Lesen, Schreiben, Sprechen",
    "pl": "sprawności: Hören, Lesen, Schreiben, Sprechen",
    "hi": "कौशल: Hören, Lesen, Schreiben, Sprechen",
    "fr": "compétences : Hören, Lesen, Schreiben, Sprechen"
  },
  "stats.ex459": {
    "es": "ejercicios en 13 exámenes, de A1 a B2",
    "de": "Übungen für 13 Prüfungen, von A1 bis B2",
    "en": "exercises across 13 exams, from A1 to B2",
    "tr": "13 sınav için alıştırma, A1’den B2’ye",
    "pl": "ćwiczeń do 13 egzaminów, od A1 do B2",
    "hi": "13 परीक्षाओं के अभ्यास, A1 से B2 तक",
    "fr": "exercices sur 13 examens, de A1 à B2"
  },
  "stats.ctests30": {
    "es": "C-Tests de onSET",
    "de": "C-Tests für onSET",
    "en": "onSET C-Tests",
    "tr": "onSET C-Test",
    "pl": "C-Testów onSET",
    "hi": "onSET C-Test",
    "fr": "C-Tests onSET"
  },
  "stats.ein": {
    "es": "preguntas para saber tu nivel (gratis)",
    "de": "Fragen, um dein Niveau zu erfahren (kostenlos)",
    "en": "questions to find your level (free)",
    "tr": "soruyla seviyeni öğren (ücretsiz)",
    "pl": "pytań, by poznać swój poziom (za darmo)",
    "hi": "प्रश्नों में अपना स्तर जानें (मुफ़्त)",
    "fr": "questions pour évaluer votre niveau (gratuit)"
  },
  "stats.free5": {
    "es": "ejercicios gratis por día, sin cuenta",
    "de": "kostenlose Übungen pro Tag, ohne Konto",
    "en": "free exercises per day, no account needed",
    "tr": "günde ücretsiz alıştırma, hesap gerekmez",
    "pl": "darmowych ćwiczeń dziennie, bez konta",
    "hi": "बिना खाते के प्रतिदिन मुफ़्त अभ्यास",
    "fr": "exercices gratuits par jour, sans compte"
  },
  "services.eyebrow": {
    "es": "Qué ofrecemos",
    "de": "Was wir bieten",
    "en": "What we offer",
    "tr": "Neler sunuyoruz",
    "pl": "Co oferujemy",
    "hi": "हम क्या प्रदान करते हैं",
    "fr": "Ce que nous proposons"
  },
  "services.h2": {
    "es": "Probá cómo funciona la plataforma",
    "de": "Probiere aus, wie die Plattform funktioniert",
    "en": "Try out how the platform works",
    "tr": "Platformun nasıl çalıştığını dene",
    "pl": "Wypróbuj, jak działa platforma",
    "hi": "देखें कि प्लेटफ़ॉर्म कैसे काम करता है",
    "fr": "Découvrez comment fonctionne la plateforme"
  },
  "service1.title": {
    "es": "Audio real + corrección inmediata",
    "de": "Echtes Audio + sofortige Korrektur",
    "en": "Real audio + instant correction",
    "tr": "Gerçek ses + anında düzeltme",
    "pl": "Prawdziwe audio + natychmiastowa korekta",
    "hi": "असली ऑडियो + तुरंत सुधार",
    "fr": "Audio réel + correction immédiate"
  },
  "service1.desc": {
    "es": "Escuchás el diálogo, elegís la respuesta y ves al instante qué acertaste — con el transcript completo al lado para revisar.",
    "de": "Du hörst den Dialog, wählst die Antwort und siehst sofort, was richtig war — mit dem vollständigen Transkript zum Nachlesen.",
    "en": "You listen to the dialogue, pick your answer and instantly see what was right — with the full transcript alongside to review.",
    "tr": "Diyaloğu dinler, cevabı seçer ve doğruyu anında görürsün — incelemek için yanında tam transkriptle birlikte.",
    "pl": "Słuchasz dialogu, wybierasz odpowiedź i od razu widzisz, co było poprawne — z pełnym transkryptem obok do sprawdzenia.",
    "hi": "आप संवाद सुनते हैं, उत्तर चुनते हैं और तुरंत देखते हैं क्या सही था — समीक्षा के लिए पूरी ट्रांसक्रिप्ट के साथ।",
    "fr": "Vous écoutez le dialogue, choisissez votre réponse et voyez immédiatement ce qui est juste — avec la transcription complète à côté pour réviser."
  },
  "service1.link": {
    "es": "Probar un ejercicio de Hören →",
    "de": "Eine Hörübung ausprobieren →",
    "en": "Try a Hören exercise →",
    "tr": "Bir Hören alıştırması dene →",
    "pl": "Wypróbuj ćwiczenie Hören →",
    "hi": "एक Hören अभ्यास आज़माएं →",
    "fr": "Essayer un exercice Hören →"
  },
  "service2.title": {
    "es": "Explicaciones del profesor en tu idioma",
    "de": "Erklärungen des Lehrers in deiner Sprache",
    "en": "Teacher's explanations in your language",
    "tr": "Öğretmenin kendi dilindeki açıklamaları",
    "pl": "Wyjaśnienia nauczyciela w Twoim języku",
    "hi": "आपकी अपनी भाषा में शिक्षक की व्याख्याएं",
    "fr": "Explications du professeur dans votre langue"
  },
  "service2.desc": {
    "es": "Cada error trae su explicación gramatical en tu idioma: por qué va ese dativo, por qué ese Umlaut.",
    "de": "Jeder Fehler kommt mit einer grammatikalischen Erklärung in deiner Sprache: warum dieser Dativ, warum dieser Umlaut.",
    "en": "Every mistake comes with a grammar explanation in your language: why that dative, why that Umlaut.",
    "tr": "Her hata, kendi dilindeki bir dilbilgisi açıklamasıyla gelir: neden o datif, neden o Umlaut.",
    "pl": "Każdy błąd ma wyjaśnienie gramatyczne w Twoim języku: dlaczego ten celownik, dlaczego ten Umlaut.",
    "hi": "हर गलती के साथ आपकी अपनी भाषा में व्याकरण व्याख्या आती है: वह डेटिव क्यों, वह Umlaut क्यों।",
    "fr": "Chaque erreur est accompagnée d'une explication grammaticale : pourquoi ce datif, pourquoi cet Umlaut."
  },
  "service2.link": {
    "es": "Ver un ejemplo →",
    "de": "Ein Beispiel ansehen →",
    "en": "See an example →",
    "tr": "Bir örnek gör →",
    "pl": "Zobacz przykład →",
    "hi": "एक उदाहरण देखें →",
    "fr": "Voir un exemple →"
  },
  "service3.title": {
    "es": "Tu camino de progreso",
    "de": "Dein Fortschrittsweg",
    "en": "Your progress path",
    "tr": "İlerleme yolun",
    "pl": "Twoja ścieżka postępu",
    "hi": "आपकी प्रगति का मार्ग",
    "fr": "Votre parcours de progression"
  },
  "service3.desc": {
    "es": "Elegí cualquier tema, en el orden que quieras. Ganás sellos al completar, sumás racha diaria y ves tu avance por destreza — como en Duolingo, pero para tu examen de alemán.",
    "de": "Wähle jedes Thema in der Reihenfolge, die du willst. Du sammelst Abzeichen, baust eine tägliche Serie auf und siehst deinen Fortschritt pro Fertigkeit — wie bei Duolingo, aber für deine Deutschprüfung.",
    "en": "Pick any topic, in any order you like. Earn badges as you complete them, build a daily streak and track your progress per skill — like Duolingo, but for your German exam.",
    "tr": "Herhangi bir konuyu istediğin sırayla seç. Tamamladıkça rozet kazan, günlük seri oluştur ve beceriye göre ilerlemeni gör — Duolingo gibi, ama Almanca sınavın için.",
    "pl": "Wybierz dowolny temat, w dowolnej kolejności. Zdobywasz odznaki po ukończeniu, budujesz codzienną serię i widzisz swój postęp w każdej sprawności — jak w Duolingo, ale dla egzaminu z niemieckiego.",
    "hi": "किसी भी क्रम में कोई भी विषय चुनें। पूरा करने पर बैज कमाएं, दैनिक स्ट्रीक बनाएं और कौशल के अनुसार अपनी प्रगति देखें — Duolingo की तरह, पर आपकी जर्मन परीक्षा के लिए।",
    "fr": "Choisissez n'importe quel thème, dans l'ordre que vous voulez. Gagnez des badges, maintenez une série quotidienne et suivez vos progrès par compétence — comme Duolingo, mais pour votre examen d'allemand."
  },
  "service3.link": {
    "es": "Ver el camino →",
    "de": "Den Lernpfad ansehen →",
    "en": "See the path →",
    "tr": "Yolu gör →",
    "pl": "Zobacz ścieżkę →",
    "hi": "मार्ग देखें →",
    "fr": "Voir le parcours →"
  },
  "service4.title": {
    "es": "Pistas por cada hueco",
    "de": "Hinweise für jede Lücke",
    "en": "Hints for every gap",
    "tr": "Her boşluk için ipucu",
    "pl": "Podpowiedzi do każdej luki",
    "hi": "हर रिक्त स्थान के लिए संकेत",
    "fr": "Indices pour chaque lacune"
  },
  "service4.desc": {
    "es": "Si te trabás, tocás el \"?\" y recibís una pista gramatical sin que te regalen la respuesta. Aprendés mientras practicás.",
    "de": "Wenn du nicht weiterkommst, tippst du auf das \"?\" und bekommst einen grammatikalischen Hinweis, ohne dass dir die Antwort verraten wird. Du lernst, während du übst.",
    "en": "If you get stuck, tap the \"?\" and get a grammar hint without being handed the answer. You learn while you practice.",
    "tr": "Takılırsan \"?\" işaretine dokun ve cevabı vermeden dilbilgisi ipucu al. Pratik yaparken öğrenirsin.",
    "pl": "Jeśli utkniesz, dotknij \"?\" i otrzymaj wskazówkę gramatyczną bez podania odpowiedzi. Uczysz się, ćwicząc.",
    "hi": "अगर आप अटक जाएं, तो \"?\" दबाएं और बिना उत्तर बताए व्याकरण संकेत पाएं। अभ्यास करते हुए सीखें।",
    "fr": "Si vous bloquez, appuyez sur le « ? » pour obtenir un indice grammatical sans dévoiler la réponse. Vous apprenez en pratiquant."
  },
  "service4.link": {
    "es": "Más detalles →",
    "de": "Mehr Details →",
    "en": "More details →",
    "tr": "Daha fazla ayrıntı →",
    "pl": "Więcej szczegółów →",
    "hi": "अधिक जानकारी →",
    "fr": "Plus de détails →"
  },
  "how.eyebrow": {
    "es": "onSET · El principio del C-Test",
    "de": "onSET · Das Prinzip des C-Tests",
    "en": "onSET · The C-Test principle",
    "tr": "onSET · C-Test prensibi",
    "pl": "onSET · Zasada C-Testu",
    "hi": "onSET · C-Test सिद्धांत",
    "fr": "onSET · Le principe du C-Test"
  },
  "how.h2": {
    "es": "Un formato de examen distinto — pero con lógica muy clara",
    "de": "Ein ungewöhnliches Prüfungsformat — aber mit sehr klarer Logik",
    "en": "An unusual exam format — but with very clear logic",
    "tr": "Alışılmadık ama çok net bir mantığa sahip bir sınav formatı",
    "pl": "Nietypowy format egzaminu — ale o bardzo jasnej logice",
    "hi": "एक अलग परीक्षा प्रारूप — पर बहुत स्पष्ट तर्क के साथ",
    "fr": "Un format d'examen inhabituel — mais avec une logique très claire"
  },
  "how.lead": {
    "es": "Desde la segunda frase de cada texto, a cada segunda palabra le falta la segunda mitad. La completás con ayuda del contexto, igual que en el examen real. Prestá atención a los artículos, las terminaciones del plural y los Umlaute (ä, ö, ü).",
    "de": "Ab dem zweiten Satz jedes Textes fehlt bei jedem zweiten Wort die zweite Hälfte. Du ergänzt sie mit Hilfe des Kontexts, genau wie in der echten Prüfung. Achte auf Artikel, Pluralendungen und Umlaute (ä, ö, ü).",
    "en": "From the second sentence of each text, every second word is missing its second half. You complete it using the context, just like in the real exam. Watch articles, plural endings and Umlaute (ä, ö, ü).",
    "tr": "Her metnin ikinci cümlesinden itibaren, her ikinci kelimenin ikinci yarısı eksiktir. Bağlamdan yararlanarak tamamlarsın, tıpkı gerçek sınavdaki gibi. Artikellere, çoğul eklerine ve Umlaut'lara (ä, ö, ü) dikkat et.",
    "pl": "Od drugiego zdania każdego tekstu w co drugim słowie brakuje drugiej połowy. Uzupełniasz ją na podstawie kontekstu, tak jak na prawdziwym egzaminie. Uważaj na rodzajniki, końcówki liczby mnogiej i Umlauty (ä, ö, ü).",
    "hi": "हर पाठ के दूसरे वाक्य से, हर दूसरे शब्द का दूसरा आधा हिस्सा गायब होता है। आप संदर्भ की मदद से उसे पूरा करते हैं, बिल्कुल असली परीक्षा की तरह। आर्टिकल, बहुवचन के अंत और Umlaut (ä, ö, ü) पर ध्यान दें।",
    "fr": "À partir de la deuxième phrase de chaque texte, un mot sur deux perd sa seconde moitié. Vous le complétez grâce au contexte, comme à l'examen. Attention aux articles, aux terminaisons du pluriel et aux Umlaute (ä, ö, ü)."
  },
  "how.cta": {
    "es": "Probar un C-Test gratis →",
    "de": "Kostenlos einen C-Test ausprobieren →",
    "en": "Try a free C-Test →",
    "tr": "Ücretsiz bir C-Test dene →",
    "pl": "Wypróbuj darmowy C-Test →",
    "hi": "मुफ़्त C-Test आज़माएं →",
    "fr": "Essayer un C-Test gratuit →"
  },
  "testi.eyebrow": {
    "es": "Opiniones de alumnos",
    "de": "Erfahrungen von Lernenden",
    "en": "Student reviews",
    "tr": "Öğrenci yorumları",
    "pl": "Opinie uczniów",
    "hi": "छात्रों की राय",
    "fr": "Avis d'étudiants"
  },
  "testi.h2": {
    "es": "Lo que dicen quienes se prepararon con nosotros",
    "de": "Was die sagen, die sich mit uns vorbereitet haben",
    "en": "What people who prepared with us are saying",
    "tr": "Bizimle hazırlananların söyledikleri",
    "pl": "Co mówią osoby, które przygotowały się z nami",
    "hi": "जिन्होंने हमारे साथ तैयारी की उनकी राय",
    "fr": "Ce que disent ceux qui se sont préparés avec nous"
  },
  "testi.p1b": {
    "es": "Estamos en lanzamiento.",
    "de": "Wir sind gerade gestartet.",
    "en": "We just launched.",
    "tr": "Yeni yayına girdik.",
    "pl": "Właśnie wystartowaliśmy.",
    "hi": "हमने अभी शुरुआत की है।",
    "fr": "Nous venons de lancer la plateforme."
  },
  "testi.p1rest": {
    "es": "Las primeras opiniones reales de alumnos aparecerán aquí — sin reseñas inventadas ni compradas.",
    "de": "Die ersten echten Erfahrungsberichte erscheinen hier — keine erfundenen oder gekauften Bewertungen.",
    "en": "The first real student reviews will appear here — no invented or bought reviews.",
    "tr": "İlk gerçek öğrenci yorumları burada görünecek — uydurma veya satın alınmış yorum yok.",
    "pl": "Pierwsze prawdziwe opinie uczniów pojawią się tutaj — bez wymyślonych czy kupionych recenzji.",
    "hi": "पहली असली छात्र राय यहाँ दिखेंगी — कोई गढ़ी या खरीदी हुई समीक्षा नहीं।",
    "fr": "Les premiers vrais avis d'apprenants apparaîtront ici — aucun avis inventé ou acheté."
  },
  "testi.p2": {
    "es": "¿Ya practicaste con la plataforma? Contanos cómo te fue y sumá tu opinión.",
    "de": "Hast du schon mit der Plattform geübt? Erzähl uns, wie es dir ergangen ist, und teile deine Meinung.",
    "en": "Already practiced with the platform? Tell us how it went and share your review.",
    "tr": "Platformla pratik yaptın mı? Nasıl geçtiğini bize anlat ve yorumunu paylaş.",
    "pl": "Ćwiczyłeś już z platformą? Opowiedz nam, jak poszło, i dodaj swoją opinię.",
    "hi": "क्या आपने प्लेटफ़ॉर्म से अभ्यास किया है? हमें बताएं कैसा रहा और अपनी राय दें।",
    "fr": "Vous avez déjà pratiqué sur la plateforme ? Dites-nous comment cela s'est passé et partagez votre avis."
  },
  "testi.cta": {
    "es": "Dejar mi opinión →",
    "de": "Meine Meinung abgeben →",
    "en": "Leave my review →",
    "tr": "Yorumumu bırak →",
    "pl": "Zostaw swoją opinię →",
    "hi": "अपनी राय दें →",
    "fr": "Laisser mon avis →"
  },
  "cta.eyebrow": {
    "es": "Bien preparado para aprobar",
    "de": "Gut vorbereitet zum Bestehen",
    "en": "Well prepared to pass",
    "tr": "Geçmek için iyi hazırlanmış",
    "pl": "Dobrze przygotowany do zdania",
    "hi": "पास होने के लिए अच्छी तैयारी",
    "fr": "Bien préparé pour réussir"
  },
  "cta.h2": {
    "es": "Empezá ahora mismo — elegí qué practicar",
    "de": "Leg jetzt gleich los — wähle, was du üben willst",
    "en": "Start right now — choose what to practice",
    "tr": "Hemen şimdi başla — ne çalışacağını seç",
    "pl": "Zacznij od razu — wybierz, co chcesz ćwiczyć",
    "hi": "अभी शुरू करें — चुनें कि क्या अभ्यास करना है",
    "fr": "Commencez maintenant — choisissez quoi pratiquer"
  },
  "rev.nav": {
    "es": "Repasar",
    "de": "Wiederholen",
    "en": "Review",
    "tr": "Tekrar",
    "pl": "Powtórki",
    "hi": "दोहराएँ",
    "fr": "Réviser"
  },
  "rev.title": {
    "es": "Repasar",
    "de": "Wiederholen",
    "en": "Review",
    "tr": "Tekrar",
    "pl": "Powtórki",
    "hi": "दोहराएँ",
    "fr": "Révision"
  },
  "rev.lead": {
    "es": "Los ejercicios con errores vuelven a aparecer a intervalos cada vez más largos: cuanto peor el resultado, antes. Así lo aprendido se queda.",
    "de": "Übungen mit Fehlern kommen in immer längeren Abständen wieder: je schlechter das Ergebnis, desto früher. So bleibt das Gelernte hängen.",
    "en": "Exercises with mistakes come back at longer and longer intervals: the worse the result, the sooner. That is how learning sticks.",
    "tr": "Hatalı alıştırmalar giderek uzayan aralıklarla geri gelir: sonuç ne kadar kötüyse o kadar erken. Öğrendikleriniz böyle kalıcı olur.",
    "pl": "Ćwiczenia z błędami wracają w coraz dłuższych odstępach: im gorszy wynik, tym wcześniej. Dzięki temu wiedza zostaje.",
    "hi": "गलतियों वाले अभ्यास बढ़ते अंतराल पर लौटते हैं: परिणाम जितना खराब, उतनी जल्दी। इस तरह सीखा हुआ याद रहता है।",
    "fr": "Les exercices avec des erreurs reviennent à des intervalles de plus en plus longs : plus le score est bas, plus vite ils reviennent. C'est ainsi que l'on mémorise durablement."
  },
  "rev.due": {
    "es": "Hoy toca repasar ({n})",
    "de": "Heute fällig ({n})",
    "en": "Due today ({n})",
    "tr": "Bugün tekrar ({n})",
    "pl": "Na dziś ({n})",
    "hi": "आज के लिए ({n})",
    "fr": "À réviser aujourd'hui ({n})"
  },
  "rev.later": {
    "es": "Más adelante ({n})",
    "de": "Demnächst ({n})",
    "en": "Coming up ({n})",
    "tr": "Yakında ({n})",
    "pl": "Wkrótce ({n})",
    "hi": "जल्द ({n})",
    "fr": "À venir ({n})"
  },
  "rev.cap": {
    "es": "Hoy te mostramos {n} ejercicios; el resto queda para los próximos días.",
    "de": "Heute zeigen wir dir {n} Übungen; der Rest bleibt für die nächsten Tage.",
    "en": "Today we show you {n} exercises; the rest waits for the next days.",
    "tr": "Bugün {n} alıştırma gösteriyoruz; kalanı sonraki günlere kalır.",
    "pl": "Dziś pokazujemy {n} ćwiczeń; reszta czeka na kolejne dni.",
    "hi": "आज हम {n} अभ्यास दिखाते हैं; बाकी अगले दिनों के लिए रहते हैं।",
    "fr": "Aujourd'hui nous vous affichons {n} exercices ; le reste attendra les prochains jours."
  },
  "rev.empty": {
    "es": "Nada para repasar por ahora. Resolvé más ejercicios: los que salgan con errores aparecen acá.",
    "de": "Gerade nichts zu wiederholen. Löse weitere Übungen: Was mit Fehlern endet, erscheint hier.",
    "en": "Nothing to review right now. Do more exercises: anything with mistakes shows up here.",
    "tr": "Şu an tekrar edilecek bir şey yok. Daha fazla alıştırma çöz: hatalı olanlar burada görünür.",
    "pl": "Na razie nic do powtórzenia. Rozwiązuj więcej ćwiczeń: te z błędami pojawią się tutaj.",
    "hi": "अभी दोहराने के लिए कुछ नहीं है। और अभ्यास करें: गलतियों वाले यहाँ दिखेंगे।",
    "fr": "Rien à réviser pour le moment. Faites plus d'exercices : tout exercice avec des erreurs apparaîtra ici."
  },
  "rev.last": {
    "es": "Último resultado: {p} %",
    "de": "Letztes Ergebnis: {p} %",
    "en": "Last result: {p} %",
    "tr": "Son sonuç: %{p}",
    "pl": "Ostatni wynik: {p} %",
    "hi": "अंतिम परिणाम: {p} %",
    "fr": "Dernier résultat : {p} %"
  },
  "rev.today": {
    "es": "hoy",
    "de": "heute",
    "en": "today",
    "tr": "bugün",
    "pl": "dziś",
    "hi": "आज",
    "fr": "aujourd'hui"
  },
  "rev.days": {
    "es": "en {n} días",
    "de": "in {n} Tagen",
    "en": "in {n} days",
    "tr": "{n} gün sonra",
    "pl": "za {n} dni",
    "hi": "{n} दिन में",
    "fr": "dans {n} jours"
  },
  "rev.over": {
    "es": "hace {n} días",
    "de": "seit {n} Tagen fällig",
    "en": "{n} days overdue",
    "tr": "{n} gündür gecikti",
    "pl": "{n} dni zaległości",
    "hi": "{n} दिन से बाकी",
    "fr": "en retard de {n} jours"
  },
  "rev.start": {
    "es": "Repasar",
    "de": "Wiederholen",
    "en": "Review",
    "tr": "Tekrar et",
    "pl": "Powtórz",
    "hi": "दोहराएँ",
    "fr": "Réviser"
  },
  "rev.practice": {
    "es": "Ir a los ejercicios",
    "de": "Zu den Übungen",
    "en": "Go to exercises",
    "tr": "Alıştırmalara git",
    "pl": "Do ćwiczeń",
    "hi": "अभ्यासों पर जाएँ",
    "fr": "Aller aux exercices"
  },
  "rev.over1": {
    "es": "desde ayer",
    "de": "seit gestern fällig",
    "en": "1 day overdue",
    "tr": "1 gündür gecikti",
    "pl": "1 dzień zaległości",
    "hi": "1 दिन से बाकी",
    "fr": "en retard de 1 jour"
  },
  "rev.days1": {
    "es": "mañana",
    "de": "morgen",
    "en": "tomorrow",
    "tr": "yarın",
    "pl": "jutro",
    "hi": "कल",
    "fr": "demain"
  },
  "rev.seed": {
    "es": "Del test de nivel · todavía sin resolver",
    "de": "Aus dem Einstufungstest · noch nicht bearbeitet",
    "en": "From the level test · not done yet",
    "tr": "Seviye testinden · henüz çözülmedi",
    "pl": "Z testu poziomu · jeszcze nierozwiązane",
    "hi": "स्तर परीक्षण से · अभी हल नहीं किया",
    "fr": "Issu du test de niveau · pas encore fait"
  },
  "blog.read": {
    "es": "Leer artículo",
    "de": "Artikel lesen",
    "en": "Read article",
    "tr": "Makaleyi oku",
    "pl": "Czytaj artykuł",
    "hi": "लेख पढ़ें",
    "fr": "Lire l'article"
  },
  "blog.all": {
    "es": "Todos los artículos",
    "de": "Alle Artikel",
    "en": "All articles",
    "tr": "Tüm makaleler",
    "pl": "Wszystkie artykuły",
    "hi": "सभी लेख",
    "fr": "Tous les articles"
  },
  "blog.h2": {
    "es": "Últimos artículos",
    "de": "Neueste Artikel",
    "en": "Latest articles",
    "tr": "Son yazılar",
    "pl": "Najnowsze artykuły",
    "hi": "नवीनतम लेख",
    "fr": "Derniers articles"
  },
  "blog.tag.exam": {
    "es": "Examen",
    "de": "Prüfung",
    "en": "Exam",
    "tr": "Sınav",
    "pl": "Egzamin",
    "hi": "परीक्षा",
    "fr": "Examen"
  },
  "blog.tag.grammar": {
    "es": "Gramática",
    "de": "Grammatik",
    "en": "Grammar",
    "tr": "Dilbilgisi",
    "pl": "Gramatyka",
    "hi": "व्याकरण",
    "fr": "Grammaire"
  },
  "blog.tag.all": {
    "es": "Todos",
    "de": "Alle",
    "en": "All",
    "tr": "Tümü",
    "pl": "Wszystkie",
    "hi": "सभी",
    "fr": "Tous"
  },
  "blog.tag.strategy": {
    "es": "Estrategia",
    "de": "Strategie",
    "en": "Strategy",
    "tr": "Strateji",
    "pl": "Strategia",
    "hi": "रणनीति",
    "fr": "Stratégie"
  },
  "blog1.title": {
    "es": "¿Qué examen de alemán te conviene? Goethe, telc, ÖSD, DSH, TestDaF y DTZ",
    "de": "Welche Deutschprüfung passt zu deinem Ziel? Goethe, telc, ÖSD, DSH, TestDaF & DTZ",
    "en": "Which German exam fits your goal? Goethe, telc, ÖSD, DSH, TestDaF & DTZ",
    "tr": "Hedefine hangi Almanca sınavı uygun? Goethe, telc, ÖSD, DSH, TestDaF ve DTZ",
    "pl": "Który egzamin z niemieckiego pasuje do twojego celu? Goethe, telc, ÖSD, DSH, TestDaF i DTZ",
    "hi": "आपके लक्ष्य के लिए कौन-सी जर्मन परीक्षा सही है? Goethe, telc, ÖSD, DSH, TestDaF और DTZ",
    "fr": "Quel examen d'allemand choisir ? Goethe, telc, ÖSD, DSH, TestDaF et DTZ"
  },
  "blog1.desc": {
    "es": "Visa, ciudadanía, trabajo o universidad en Alemania, Austria y Suiza: cómo elegir el formato correcto de A1 a C1.",
    "de": "Visum, Einbürgerung, Beruf oder Studium in Deutschland, Österreich und der Schweiz – so wählst du das passende Format von A1 bis C1.",
    "en": "Visa, citizenship, work or university in Germany, Austria and Switzerland – how to choose the right format from A1 to C1.",
    "tr": "Almanya, Avusturya ve İsviçre’de vize, vatandaşlık, iş veya üniversite için A1’den C1’e doğru sınavı nasıl seçersin.",
    "pl": "Wiza, obywatelstwo, praca lub studia w Niemczech, Austrii i Szwajcarii – jak wybrać właściwy format od A1 do C1.",
    "hi": "जर्मनी, ऑस्ट्रिया और स्विट्ज़रलैंड में वीज़ा, नागरिकता, नौकरी या विश्वविद्यालय के लिए A1 से C1 तक सही प्रारूप कैसे चुनें।",
    "fr": "Visa, naturalisation, emploi ou université en Allemagne, Autriche et Suisse : comment choisir le bon format de A1 à C1."
  },
  "blog2.title": {
    "es": "Aprobar el examen oral de alemán: entrená Vortrag, imagen y debate con Stempi",
    "de": "Mündliche Deutschprüfung bestehen: Vortrag, Bild & Diskussion mit Stempi trainieren",
    "en": "Pass the German speaking exam: practise presentations, images & debates with Stempi",
    "tr": "Almanca sözlü sınavı geç: Stempi ile sunum, resim ve tartışma pratiği yap",
    "pl": "Zdaj egzamin ustny z niemieckiego: trenuj prezentację, opis obrazu i dyskusję ze Stempi",
    "hi": "जर्मन मौखिक परीक्षा पास करें: Stempi के साथ प्रस्तुति, चित्र और चर्चा का अभ्यास करें",
    "fr": "Réussir l'oral d'allemand : entraînez exposé, image et discussion avec Stempi"
  },
  "blog2.desc": {
    "es": "Primero practicás preguntas en vivo con Stempi y después grabás tu respuesta completa con Redemittel y lista de control.",
    "de": "Erst im Live-Dialog Rückfragen üben, dann im Studio aufnehmen und mit Redemitteln sowie Checkliste sicher punkten.",
    "en": "Practise follow-up questions in live chat first, then record your full response in the studio with useful phrases and a checklist.",
    "tr": "Önce canlı diyalogda ek soruları çalış, sonra stüdyoda sesini kaydet ve kalıp ifadelerle puan topla.",
    "pl": "Najpierw przećwicz pytania w czacie na żywo, a potem nagraj całą wypowiedź w studiu z gotowymi zwrotami i listą kontrolną.",
    "hi": "पहले लाइव चैट में प्रश्नों का अभ्यास करें, फिर स्टूडियो में अपनी पूरी प्रतिक्रिया रिकॉर्ड करें।",
    "fr": "Entraînez-vous d'abord aux questions en direct avec Stempi, puis enregistrez votre réponse complète au studio."
  },
  "blog3.title": {
    "es": "Schreiben y Sprachbausteine en B2/C1: estructura, tiempo y errores frecuentes",
    "de": "Schreiben & Sprachbausteine auf B2/C1-Niveau: Struktur, Zeitplan & typische Fehler",
    "en": "B2/C1 Writing & Sprachbausteine: structure, timing & common mistakes",
    "tr": "B2/C1 düzeyinde Yazma ve Sprachbausteine: yapı, zamanlama ve sık yapılan hatalar",
    "pl": "Pisanie i Sprachbausteine na poziomie B2/C1: struktura, czas i typowe błędy",
    "hi": "B2/C1 स्तर पर Schreiben और Sprachbausteine: संरचना, समय और आम गलतियाँ",
    "fr": "Expression écrite & Sprachbausteine B2/C1 : structure, gestion du temps et erreurs fréquentes"
  },
  "blog3.desc": {
    "es": "Cómo dominar ensayos argumentativos, cartas formales, estructuras DSH y textos con huecos bajo presión de tiempo.",
    "de": "Wie du Erörterungen, formelle Briefe, DSH-Strukturen und Lückentexte unter Prüfungszeit sauber meisterst.",
    "en": "How to master argumentative essays, formal letters, DSH grammar structures and gap-fills under exam timing.",
    "tr": "Sınav süresinde tartışma yazılarını, resmî mektupları, DSH yapılarını ve boşluk doldurma görevlerini nasıl başarırsın.",
    "pl": "Jak opanować rozprawki, formalne listy, struktury DSH i testy z lukami pod presją czasu.",
    "hi": "परीक्षा के समय में तार्किक निबंध, औपचारिक पत्र, DSH संरचनाएँ और रिक्त-स्थान कैसे हल करें।",
    "fr": "Comment réussir dissertations, lettres formelles, structures DSH et textes à trous dans le temps imparti."
  },
  "faq.eyebrow": {
    "es": "Preguntas frecuentes",
    "de": "Häufig gestellte Fragen",
    "en": "Frequently asked questions",
    "tr": "Sıkça sorulan sorular",
    "pl": "Najczęściej zadawane pytania",
    "hi": "अक्सर पूछे जाने वाले प्रश्न",
    "fr": "Questions fréquentes"
  },
  "faq.h2": {
    "es": "Respuestas a las dudas más comunes",
    "de": "Antworten auf die häufigsten Fragen",
    "en": "Answers to the most common questions",
    "tr": "En sık sorulan soruların cevapları",
    "pl": "Odpowiedzi na najczęstsze pytania",
    "hi": "सबसे आम सवालों के जवाब",
    "fr": "Réponses aux questions les plus courantes"
  },
  "faq1.q": {
    "es": "¿Qué es Dexamio y qué exámenes puedo practicar aquí?",
    "de": "Was ist Dexamio und welche Prüfungen kann ich hier üben?",
    "en": "What is Dexamio and which exams can I practise here?",
    "tr": "Dexamio nedir ve burada hangi sınavlara çalışabilirim?",
    "pl": "Czym jest Dexamio i jakie egzaminy mogę tu ćwiczyć?",
    "hi": "Dexamio क्या है और मैं यहाँ कौन-सी परीक्षाओं का अभ्यास कर सकता हूँ?",
    "fr": "Qu'est-ce que Dexamio et quels examens puis-je préparer ici ?"
  },
  "faq1.a": {
    "es": "Dexamio es una plataforma interactiva con más de 14.000 ejercicios reales de alemán desde A1 hasta C1 en 17 formatos oficiales: Goethe-Zertifikat, telc (incluidos telc C1 Hochschule y telc C1 Beruf), DSH, ÖSD, TestDaF (papel y digital), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, Einbürgerungstest (LiD) y onSET.",
    "de": "Dexamio ist eine interaktive Trainingsplattform mit über 14.000 prüfungsnahen Übungen von A1 bis C1 in 17 Formaten: Goethe-Zertifikat, telc (inkl. telc C1 Hochschule und telc C1 Beruf), DSH, ÖSD, TestDaF (Papier & digital), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, Einbürgerungstest (LiD) und onSET.",
    "en": "Dexamio is an interactive training platform with over 14,000 exam-format German exercises from A1 to C1 across 17 exams: Goethe-Zertifikat, telc (including telc C1 Hochschule and telc C1 Beruf), DSH, ÖSD, TestDaF (paper & digital), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, naturalisation test (LiD) and onSET.",
    "tr": "Dexamio, A1’den C1’e 17 sınav formatında 14.000’den fazla gerçekçi alıştırma sunan etkileşimli bir platformdur: Goethe-Zertifikat, telc (telc C1 Hochschule ve telc C1 Beruf dâhil), DSH, ÖSD, TestDaF (kâğıt ve dijital), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, Einbürgerungstest (LiD) ve onSET.",
    "pl": "Dexamio to interaktywna platforma z ponad 14 000 ćwiczeń w formacie egzaminacyjnym od A1 do C1 dla 17 egzaminów: Goethe-Zertifikat, telc (w tym telc C1 Hochschule i telc C1 Beruf), DSH, ÖSD, TestDaF (papierowy i cyfrowy), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, test na obywatelstwo (LiD) i onSET.",
    "hi": "Dexamio एक इंटरैक्टिव प्लेटफ़ॉर्म है जिसमें A1 से C1 तक 17 परीक्षा प्रारूपों के 14,000 से अधिक अभ्यास हैं: Goethe-Zertifikat, telc (telc C1 Hochschule और telc C1 Beruf सहित), DSH, ÖSD, TestDaF (पेपर व डिजिटल), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, नागरिकता परीक्षा (LiD) और onSET।",
    "fr": "Dexamio est une plateforme interactive avec plus de 14 000 exercices conformes aux examens officiels de A1 à C1 dans 17 formats : Goethe, telc (y compris telc C1 Hochschule et telc C1 Beruf), DSH, ÖSD, TestDaF (papier et numérique), DTZ, DTB, DTÖ, ÖIF, fide, KDE, telc Pflege, test de naturalisation et onSET."
  },
  "faq2.q": {
    "es": "¿Cómo funciona la práctica de Sprechen con Stempi y grabación de audio?",
    "de": "Wie funktioniert das Sprechen-Training mit Stempi und Sprachaufnahme?",
    "en": "How does Sprechen practice with Stempi and audio recording work?",
    "tr": "Stempi ve ses kaydı ile Sprechen çalışması nasıl işler?",
    "pl": "Jak działa trening Sprechen ze Stempi i nagrywaniem głosu?",
    "hi": "Stempi और ऑडियो रिकॉर्डिंग के साथ Sprechen अभ्यास कैसे काम करता है?",
    "fr": "Comment fonctionne l'entraînement oral (Sprechen) avec Stempi et l'enregistrement audio ?"
  },
  "faq2.a": {
    "es": "Cada ejercicio oral incluye un estudio de dos pasos: primero entrenás en vivo con Stempi (por micrófono o texto) respondiendo preguntas de seguimiento, y luego pasás a «Aufnahme & Note» para grabar tu intervención completa, escucharla y revisarla con la lista de control.",
    "de": "Jede Sprechübung bietet ein zweistufiges Studio: Zuerst trainierst du im Live-Dialog mit Stempi (per Mikrofon oder Text) inklusive Prüfer-Rückfragen, danach wechselst du zu „Aufnahme & Note“, um deinen kompletten Beitrag aufzunehmen, anzuhören und mit der Checkliste auszuwerten.",
    "en": "Every speaking task includes a two-step studio: first practise live with Stempi (via microphone or text) with examiner follow-up questions, then switch to “Recording & Grade” to record your full response, play it back and review it with the checklist.",
    "tr": "Her konuşma görevinde iki adımlı bir stüdyo vardır: önce Stempi ile canlı diyalogda (mikrofon veya metinle) takip sorularını yanıtlar, ardından “Kayıt & Not” sekmesinde tam konuşmanı kaydeder, dinler ve kontrol listesiyle değerlendirirsin.",
    "pl": "Każde zadanie ustne ma dwuetapowe studio: najpierw ćwiczysz na żywo ze Stempi (mikrofonem lub tekstem) i odpowiadasz na pytania, a potem przechodzisz do „Nagranie i ocena”, aby nagrać pełną wypowiedź, odsłuchać ją i sprawdzić na liście kontrolnej.",
    "hi": "हर Sprechen कार्य में दो-चरणीय स्टूडियो है: पहले Stempi के साथ लाइव संवाद (माइक्रोफ़ोन या टेक्स्ट) में प्रश्नों का अभ्यास करें, फिर “रिकॉर्डिंग और ग्रेड” में अपना पूरा उत्तर रिकॉर्ड करें, सुनें और चेकलिस्ट से जाँचें।",
    "fr": "Chaque exercice oral propose un studio en deux étapes : d'abord un entraînement en direct avec Stempi (micro ou texte) et questions de suivi, puis l'onglet « Enregistrement & Note » pour enregistrer, réécouter et évaluer votre prestation."
  },
  "faq3.q": {
    "es": "¿Cuánto cuesta?",
    "de": "Was kostet es?",
    "en": "How much does it cost?",
    "tr": "Ne kadar tutuyor?",
    "pl": "Ile to kosztuje?",
    "hi": "इसकी कीमत क्या है?",
    "fr": "Combien ça coûte ?"
  },
  "faq3.ab": {
    "es": "5 ejercicios por día",
    "de": "5 Übungen pro Tag",
    "en": "5 exercises per day",
    "tr": "günde 5 alıştırma",
    "pl": "5 ćwiczeń dziennie",
    "hi": "प्रतिदिन 5 अभ्यास",
    "fr": "5 exercices par jour"
  },
  "faq3.a2b": {
    "es": "15 por día",
    "de": "15 pro Tag",
    "en": "15 per day",
    "tr": "günde 15",
    "pl": "15 dziennie",
    "hi": "प्रतिदिन 15",
    "fr": "15 par jour"
  },
  "faq3.a": {
    "es": "Sin registrarte podés hacer {b1}, gratis. Con una cuenta gratis (sin tarjeta) pasás a {b2}. Los cupos se renuevan cada medianoche. Para practicar sin límite está el plan Premium.",
    "de": "Ohne Registrierung kannst du kostenlos {b1} machen. Mit einem kostenlosen Konto (ohne Kreditkarte) erhöht sich das auf {b2}. Die Kontingente erneuern sich jede Mitternacht. Für unbegrenztes Üben gibt es den Premium-Plan.",
    "en": "Without signing up you can do {b1}, for free. With a free account (no card needed) that goes up to {b2}. Quotas reset every midnight. For unlimited practice there's the Premium plan.",
    "tr": "Kayıt olmadan ücretsiz olarak {b1} yapabilirsin. Ücretsiz bir hesapla (kart gerekmez) bu {b2}'ye çıkar. Kotalar her gece yarısı yenilenir. Sınırsız pratik için Premium plan var.",
    "pl": "Bez rejestracji możesz zrobić {b1} za darmo. Z darmowym kontem (bez karty) limit rośnie do {b2}. Limity odnawiają się o każdej północy. Do nieograniczonej praktyki służy plan Premium.",
    "hi": "बिना पंजीकरण के आप मुफ़्त में {b1} कर सकते हैं। मुफ़्त खाते (बिना कार्ड) के साथ यह {b2} हो जाता है। कोटा हर आधी रात नवीनीकृत होता है। असीमित अभ्यास के लिए प्रीमियम प्लान है।",
    "fr": "Sans inscription, vous pouvez faire {b1}, gratuitement. Avec un compte gratuit (sans carte bancaire), vous passez à {b2}. Les quotas sont réinitialisés chaque soir à minuit. Pour un accès illimité, il existe l'offre Premium."
  },
  "faq4.q": {
    "es": "¿Qué módulos están disponibles y cómo funciona Hören (audio)?",
    "de": "Welche Module sind verfügbar – und wie sieht es mit Hören (Audio) aus?",
    "en": "Which modules are available – and what about Listening (audio)?",
    "tr": "Hangi modüller mevcut ve Dinleme (ses) bölümü nasıl çalışıyor?",
    "pl": "Jakie moduły są dostępne i jak wygląda kwestia słuchania (Hören)?",
    "hi": "कौन-से मॉड्यूल उपलब्ध हैं – और सुनने (Hören) के ऑडियो की क्या स्थिति है?",
    "fr": "Quels modules sont disponibles et qu'en est-il de la compréhension orale (Hören) ?"
  },
  "faq4.a": {
    "es": "Podés practicar Lesen, Schreiben (con temporizador, contador de palabras, 2 o 3 temas a elección y textos modelo), Sprechen, Sprachbausteine y Wortschatz & Grammatik de A1 a C1. Hören con audio ya está disponible en Goethe A1–B1, telc A1, fide A1–B1 y ÖSD A1; en los demás exámenes (incluido C1) aparece marcado como «próximamente».",
    "de": "Von A1 bis C1 stehen dir Lesen, Schreiben (mit Prüfungs-Timer, Wortzähler, 2–3 Themenoptionen und Musterlösungen), Sprechen, Sprachbausteine sowie Wortschatz & Grammatik zur Verfügung. Hören mit Audio gibt es bereits bei Goethe A1–B1, telc A1, fide A1–B1 und ÖSD A1; bei allen übrigen Prüfungen (inkl. C1) ist Hören als „Braucht Audio · demnächst“ markiert.",
    "en": "From A1 to C1 you can practise Reading, Writing (with exam timer, word counter, 2–3 topic choices and model essays), Speaking, Sprachbausteine and Vocabulary & Grammar. Audio Listening is already live for Goethe A1–B1, telc A1, fide A1–B1 and ÖSD A1; other exams (including C1) show Listening as “Needs audio · coming soon”.",
    "tr": "A1’den C1’e Okuma, Yazma (sınav sayacı, kelime sayacı, 2–3 konu seçeneği ve örnek metinlerle), Konuşma, Sprachbausteine ve Kelime & Dilbilgisi çalışabilirsin. Sesli Dinleme şimdilik Goethe A1–B1, telc A1, fide A1–B1 ve ÖSD A1’de mevcuttur; diğer sınavlarda (C1 dâhil) “Ses gerekiyor · çok yakında” olarak işaretlidir.",
    "pl": "Od A1 do C1 możesz ćwiczyć czytanie, pisanie (z zegarem egzaminacyjnym, licznikiem słów, 2–3 tematami do wyboru i wzorcowymi tekstami), mówienie, Sprachbausteine oraz słownictwo i gramatykę. Słuchanie z nagraniem działa już w Goethe A1–B1, telc A1, fide A1–B1 i ÖSD A1; w pozostałych egzaminach (w tym C1) ma oznaczenie „Wymaga nagrań audio · wkrótce”.",
    "hi": "A1 से C1 तक आप Lesen, Schreiben (परीक्षा टाइमर, शब्द-गणक, 2–3 विषय विकल्प और आदर्श उत्तरों के साथ), Sprechen, Sprachbausteine और शब्दावली व व्याकरण का अभ्यास कर सकते हैं। ऑडियो वाला Hören अभी Goethe A1–B1, telc A1, fide A1–B1 और ÖSD A1 में उपलब्ध है; बाकी परीक्षाओं (C1 सहित) में यह “ऑडियो चाहिए · जल्द आ रहा है” के रूप में दिखता है।",
    "fr": "De A1 à C1, vous pouvez pratiquer Lesen, Schreiben (avec minuteur, compteur de mots, 2 à 3 sujets au choix et corrigés modèles), Sprechen, Sprachbausteine et grammaire. Hören avec audio est déjà disponible pour Goethe A1–B1, telc A1, fide A1–B1 et ÖSD A1 ; les autres examens (dont C1) affichent « Bientôt disponible »."
  },
  "faq5.q": {
    "es": "¿Puedo practicar desde el celular?",
    "de": "Kann ich vom Handy aus üben?",
    "en": "Can I practice from my phone?",
    "tr": "Telefondan pratik yapabilir miyim?",
    "pl": "Czy mogę ćwiczyć z telefonu?",
    "hi": "क्या मैं फ़ोन से अभ्यास कर सकता हूँ?",
    "fr": "Puis-je m'entraîner depuis mon téléphone ?"
  },
  "faq5.a": {
    "es": "Sí, la plataforma funciona en cualquier navegador, incluso en el celular. Para escribir Umlaute (ä, ö, ü) en el teléfono, mantené apretada la letra base (a, o, u) y aparecen las variantes.",
    "de": "Ja, die Plattform funktioniert in jedem Browser, auch auf dem Handy. Um Umlaute (ä, ö, ü) auf dem Handy zu schreiben, halte den Grundbuchstaben (a, o, u) gedrückt, dann erscheinen die Varianten.",
    "en": "Yes, the platform works in any browser, even on your phone. To type Umlaute (ä, ö, ü) on your phone, hold down the base letter (a, o, u) and the variants will appear.",
    "tr": "Evet, platform herhangi bir tarayıcıda, telefonda bile çalışır. Telefonda Umlaut (ä, ö, ü) yazmak için temel harfi (a, o, u) basılı tut, varyantlar görünecektir.",
    "pl": "Tak, platforma działa w każdej przeglądarce, nawet na telefonie. Aby wpisać przegłosy (ä, ö, ü) na telefonie, przytrzymaj podstawową literę (a, o, u), a pojawią się warianty.",
    "hi": "हाँ, प्लेटफ़ॉर्म किसी भी ब्राउज़र में, यहां तक कि फ़ोन पर भी काम करता है। फ़ोन पर Umlaute (ä, ö, ü) टाइप करने के लिए, मूल अक्षर (a, o, u) दबाए रखें और वेरिएंट दिखाई देंगे।",
    "fr": "Oui, la plateforme fonctionne dans n'importe quel navigateur, même sur smartphone. Pour taper les Umlaute (ä, ö, ü) sur mobile, maintenez la touche de base (a, o, u) enfoncée."
  },
  "faq6.q": {
    "es": "¿En qué idiomas están las explicaciones?",
    "de": "In welchen Sprachen gibt es Erklärungen und Hilfetexte?",
    "en": "Which languages are explanations available in?",
    "tr": "Açıklamalar hangi dillerde sunuluyor?",
    "pl": "W jakich językach dostępne są wyjaśnienia?",
    "hi": "व्याख्याएँ किन भाषाओं में उपलब्ध हैं?",
    "fr": "Dans quelles langues les explications sont-elles disponibles ?"
  },
  "faq6.a": {
    "es": "Toda la interfaz, las explicaciones de cada respuesta y los consejos de los ejercicios están disponibles en 6 idiomas (alemán, español, inglés, turco, polaco e hindi, además de francés en la interfaz), que podés cambiar en cualquier momento desde la barra superior.",
    "de": "Die Oberfläche, alle Aufgabenbeschreibungen und Lösungs­erklärungen stehen in 6 Sprachen bereit (Deutsch, Spanisch, Englisch, Türkisch, Polnisch und Hindi – plus Französisch in der Oberfläche) und lassen sich oben jederzeit umschalten.",
    "en": "The interface, task descriptions and answer explanations are available in 6 languages (German, Spanish, English, Turkish, Polish and Hindi, plus French UI), switchable anytime from the top bar.",
    "tr": "Arayüz, görev açıklamaları ve cevap çözümleri 6 dilde (Almanca, İspanyolca, İngilizce, Türkçe, Lehçe ve Hintçe; ayrıca arayüzde Fransızca) sunulur ve üst çubuktan her an değiştirilebilir.",
    "pl": "Interfejs, opisy zadań i wyjaśnienia odpowiedzi są dostępne w 6 językach (niemiecki, hiszpański, angielski, turecki, polski i hindi, a także francuski w interfejsie) i można je w każdej chwili przełączyć w górnym pasku.",
    "hi": "इंटरफ़ेस, कार्य विवरण और उत्तरों की व्याख्याएँ 6 भाषाओं (जर्मन, स्पेनिश, अंग्रेज़ी, तुर्की, पोलिश और हिंदी, साथ ही फ़्रेंच इंटरफ़ेस) में उपलब्ध हैं, जिन्हें ऊपर बार से कभी भी बदला जा सकता है।",
    "fr": "L'interface, les consignes et les explications sont disponibles en 6 langues (allemand, espagnol, anglais, turc, polonais et hindi, plus le français pour l'interface), modifiables à tout moment dans la barre supérieure."
  },
  "faq.contact.pre": {
    "es": "¿No encontraste tu respuesta? Escribinos a",
    "de": "Deine Frage war nicht dabei? Schreib uns an",
    "en": "Didn't find your answer? Write to us at",
    "tr": "Cevabını bulamadın mı? Bize yaz:",
    "pl": "Nie znalazłeś odpowiedzi? Napisz do nas na",
    "hi": "अपना उत्तर नहीं मिला? हमें लिखें",
    "fr": "Vous n'avez pas trouvé votre réponse ? Écrivez-nous à"
  },
  "footer.tagline": {
    "es": "Preparación de exámenes de alemán para todos, hecha a mano por un profesor con más de 10 años de experiencia.",
    "de": "Vorbereitung auf Deutschprüfungen für alle, von Hand erstellt von einem Lehrer mit über 10 Jahren Erfahrung.",
    "en": "German exam prep for everyone, hand-built by a teacher with more than 10 years of experience.",
    "tr": "Herkes için Almanca sınav hazırlığı, 10 yılı aşkın deneyime sahip bir öğretmen tarafından elle hazırlandı.",
    "pl": "Przygotowanie do egzaminów z niemieckiego dla wszystkich, ręcznie stworzone przez nauczyciela z ponad 10-letnim doświadczeniem.",
    "hi": "सभी के लिए जर्मन परीक्षा की तैयारी, 10 वर्ष से अधिक अनुभव वाले शिक्षक द्वारा हाथ से बनाई गई।",
    "fr": "Préparation aux examens d'allemand pour tous, conçue à la main par un professeur avec plus de 10 ans d'expérience."
  },
  "footer.exams.h4": {
    "es": "Exámenes",
    "de": "Prüfungen",
    "en": "Exams",
    "tr": "Sınavlar",
    "pl": "Egzaminy",
    "hi": "परीक्षाएं",
    "fr": "Examens"
  },
  "footer.telc": {
    "es": "telc · próximamente",
    "de": "telc · demnächst",
    "en": "telc · coming soon",
    "tr": "telc · yakında",
    "pl": "telc · wkrótce",
    "hi": "telc · जल्द आ रहा है",
    "fr": "telc · bientôt disponible"
  },
  "footer.fide": {
    "es": "fide (Suiza) · A1–B1",
    "de": "fide (Schweiz) · A1–B1",
    "en": "fide (Switzerland) · A1–B1",
    "tr": "fide (İsviçre) · A1–B1",
    "pl": "fide (Szwajcaria) · A1–B1",
    "hi": "fide (स्विट्ज़रलैंड) · A1–B1",
    "fr": "fide (Suisse) · A1–B1"
  },
  "footer.kde": {
    "es": "KDE (Zúrich) · A2–B1",
    "de": "KDE (Zürich) · A2–B1",
    "en": "KDE (Zurich) · A2–B1",
    "tr": "KDE (Zürih) · A2–B1",
    "pl": "KDE (Zurych) · A2–B1",
    "hi": "KDE (ज़्यूरिख़) · A2–B1",
    "fr": "KDE (Zurich) · A2–B1"
  },
  "footer.nivelo.h4": {
    "es": "Dexamio",
    "de": "Dexamio",
    "en": "Dexamio",
    "tr": "Dexamio",
    "pl": "Dexamio",
    "hi": "Dexamio",
    "fr": "Dexamio"
  },
  "footer.faqlink": {
    "es": "Preguntas frecuentes",
    "de": "Häufige Fragen",
    "en": "FAQ",
    "tr": "Sıkça sorulan sorular",
    "pl": "Najczęstsze pytania",
    "hi": "सामान्य प्रश्न",
    "fr": "Questions fréquentes"
  },
  "footer.contact": {
    "es": "Contacto",
    "de": "Kontakt",
    "en": "Contact",
    "tr": "İletişim",
    "pl": "Kontakt",
    "hi": "संपर्क",
    "fr": "Contact"
  },
  "footer.legal.h4": {
    "es": "Legal",
    "de": "Rechtliches",
    "en": "Legal",
    "tr": "Yasal",
    "pl": "Informacje prawne",
    "hi": "कानूनी",
    "fr": "Mentions légales"
  },
  "footer.legal1": {
    "es": "Aviso legal",
    "de": "Impressum",
    "en": "Legal notice",
    "tr": "Yasal uyarı",
    "pl": "Nota prawna",
    "hi": "कानूनी सूचना",
    "fr": "Mentions légales"
  },
  "footer.legal2": {
    "es": "Privacidad",
    "de": "Datenschutz",
    "en": "Privacy",
    "tr": "Gizlilik",
    "pl": "Prywatność",
    "hi": "गोपनीयता",
    "fr": "Confidentialité"
  },
  "footer.legal3": {
    "es": "Términos y desistimiento",
    "de": "AGB & Widerruf",
    "en": "Terms & Cancellation",
    "tr": "Koşullar",
    "pl": "Regulamin",
    "hi": "शर्तें",
    "fr": "CGU & Rétractation"
  },
  "footer.copyright": {
    "es": "© 2026 Dexamio · Todos los derechos reservados",
    "de": "© 2026 Dexamio · Alle Rechte vorbehalten",
    "en": "© 2026 Dexamio · All rights reserved",
    "tr": "© 2026 Dexamio · Tüm hakları saklıdır",
    "pl": "© 2026 Dexamio · Wszelkie prawa zastrzeżone",
    "hi": "© 2026 Dexamio · सर्वाधिकार सुरक्षित",
    "fr": "© 2026 Dexamio · Tous droits réservés"
  },
  "modal.title": {
    "es": "Precios y acceso en Dexamio",
    "de": "Preise & Zugang bei Dexamio",
    "en": "Pricing & access on Dexamio",
    "fr": "Tarifs et accès sur Dexamio",
    "tr": "Dexamio Fiyatlar ve Erişim",
    "pl": "Ceny i dostęp w Dexamio",
    "hi": "Dexamio मूल्य और पहुँच"
  },
  "modal.li1.b": {
    "es": "Prueba gratis y perfil (0 €):",
    "de": "Gratis-Test & Profil (0 €):",
    "en": "Free preview & profile (€0):",
    "fr": "Test gratuit et profil (0 €) :",
    "tr": "Ücretsiz test ve profil (0 €):",
    "pl": "Darmowy test i profil (0 €):",
    "hi": "मुफ़्त परीक्षण और प्रोफ़ाइल (0 €):"
  },
  "modal.li1.rest": {
    "es": "Sin perfil solo como vista previa (sin guardar). Con perfil gratis se guardan XP, nivel y readiness.",
    "de": "Ohne Profil als Vorschau (keine Speicherung). Mit kostenlosem Profil werden XP, Level & Readiness gespeichert.",
    "en": "Without a profile, preview only (not saved). With a free profile, XP, level & readiness are saved.",
    "fr": "Sans profil en aperçu uniquement (non enregistré). Avec un profil gratuit, XP, niveau et readiness sont enregistrés.",
    "tr": "Profilsiz yalnızca önizleme (kaydedilmez). Ücretsiz profille XP, seviye ve hazırlık durumu kaydedilir.",
    "pl": "Bez profilu tylko podgląd (bez zapisu). Z darmowym profilem zapisywane są XP, poziom i gotowość.",
    "hi": "प्रोफ़ाइल के बिना केवल पूर्वावलोकन। मुफ़्त प्रोफ़ाइल से XP, लेवल और रेडीनेस सहेजे जाते हैं।"
  },
  "modal.li2.b": {
    "es": "Paquete de examen único (1 examen + 1 nivel, pago único):",
    "de": "Einzel-Prüfungspaket (1 Prüfung + 1 Niveau, Einmalzahlung):",
    "en": "Single Exam Pass (1 exam + 1 level, one-time payment):",
    "fr": "Pass Examen Unique (1 examen + 1 niveau, paiement unique) :",
    "tr": "Tek Sınav Paketi (1 sınav + 1 seviye, tek seferlik):",
    "pl": "Pakiet jednego egzaminu (1 egzamin + 1 poziom, jednorazowo):",
    "hi": "सिंगल एग्जाम पास (1 परीक्षा + 1 स्तर, एकमुश्त):"
  },
  "modal.li2.rest": {
    "es": "A1/A2: 7,90 € (30 días) / 18,90 € (3 meses) · B1: 9,90 € / 24,90 € · B2, Beruf, Pflege y TestDaF: 12,90–14,90 € / 29,90–34,90 €.",
    "de": "A1/A2: 7,90 € (30 Tage) / 18,90 € (3 Monate) · B1: 9,90 € / 24,90 € · B2, Beruf, Pflege & TestDaF: 12,90–14,90 € / 29,90–34,90 €.",
    "en": "A1/A2: €7.90 (30 days) / €18.90 (3 months) · B1: €9.90 / €24.90 · B2, Beruf, Pflege & TestDaF: €12.90–14.90 / €29.90–34.90.",
    "fr": "A1/A2 : 7,90 € (30 jours) / 18,90 € (3 mois) · B1 : 9,90 € / 24,90 € · B2, Beruf, Pflege & TestDaF : 12,90–14,90 € / 29,90–34,90 €.",
    "tr": "A1/A2: 7,90 € (30 gün) / 18,90 € (3 ay) · B1: 9,90 € / 24,90 € · B2, Beruf, Pflege & TestDaF: 12,90–14,90 € / 29,90–34,90 €.",
    "pl": "A1/A2: 7,90 € (30 dni) / 18,90 € (3 miesiące) · B1: 9,90 € / 24,90 € · B2, Beruf, Pflege & TestDaF: 12,90–14,90 € / 29,90–34,90 €.",
    "hi": "A1/A2: 7,90 € (30 दिन) / 18,90 € (3 महीने) · B1: 9,90 € / 24,90 € · B2, Beruf, Pflege और TestDaF: 12,90–14,90 € / 29,90–34,90 €."
  },
  "modal.li3.b": {
    "es": "All-Access Pass (los 15 exámenes A1–B2):",
    "de": "All-Access Pass (alle 15 Prüfungen A1–B2):",
    "en": "All-Access Pass (all 15 exams A1–B2):",
    "fr": "Pass All-Access (les 15 examens A1–B2) :",
    "tr": "Tüm Erişim Pass (tüm 15 sınav A1–B2):",
    "pl": "All-Access Pass (wszystkie 15 egzaminów A1–B2):",
    "hi": "ऑल-एक्सेस पास (सभी 15 परीक्षाएँ A1–B2):"
  },
  "modal.li3.rest": {
    "es": "16,90 €/mes (cancela cuando quieras) o 99 €/año.",
    "de": "16,90 €/Monat (jederzeit kündbar) oder 99 €/Jahr.",
    "en": "€16.90/month (cancel anytime) or €99/year.",
    "fr": "16,90 €/mois (sans engagement) ou 99 €/an.",
    "tr": "16,90 €/ay (istediğin zaman iptal) veya 99 €/yıl.",
    "pl": "16,90 €/mies. (anuluj kiedy chcesz) lub 99 €/rok.",
    "hi": "16,90 €/माह (कभी भी रद्द करें) या 99 €/वर्ष।"
  },
  "modal.li4.b": {
    "es": "Bono para profesores y amigos:",
    "de": "Lehrer- & Freunde-Bonus:",
    "en": "Teacher & referral bonus:",
    "fr": "Bonus professeurs et parrainage :",
    "tr": "Öğretmen ve arkadaş bonusu:",
    "pl": "Bonus dla nauczycieli i polecenia:",
    "hi": "शिक्षक और रेफरल बोनस:"
  },
  "modal.li4.rest": {
    "es": "Tus amigos reciben un 10 % de descuento (3 amigos = 1 mes gratis); los profesores tienen acceso gratis desde 3 alumnos activos.",
    "de": "Freunde erhalten 10 % Rabatt (3 Empfehlungen = 1 Monat gratis); Lehrkräfte erhalten kostenlosen Zugang ab 3 aktiven Schülern.",
    "en": "Friends get 10% off (3 referrals = 1 free month); teachers get free access with 3+ active students.",
    "fr": "Vos amis ont 10 % de réduction (3 parrainages = 1 mois offert) ; les professeurs ont un accès gratuit dès 3 élèves actifs.",
    "tr": "Arkadaşlar %10 indirim alır (3 davet = 1 ay ücretsiz); öğretmenler 3+ aktif öğrenciyle ücretsiz erişir.",
    "pl": "Znajomi dostają 10% zniżki (3 polecenia = 1 miesiąc gratis); nauczyciele mają darmowy dostęp od 3 aktywnych uczniów.",
    "hi": "दोस्तों को 10% छूट (3 रेफरल = 1 महीना मुफ़्त); 3+ सक्रिय छात्रों वाले शिक्षकों को मुफ़्त पहुँच।"
  },
  "modal.cta": {
    "es": "Crear perfil y empezar →",
    "de": "Profil erstellen & starten →",
    "en": "Create profile & start →",
    "fr": "Créer un profil et commencer →",
    "tr": "Profil oluştur ve başla →",
    "pl": "Utwórz profil i zacznij →",
    "hi": "प्रोफ़ाइल बनाएँ और शुरू करें →"
  },
  "modal.close": {
    "es": "Cerrar",
    "de": "Schließen",
    "en": "Close",
    "tr": "Kapat",
    "pl": "Zamknij",
    "hi": "बंद करें",
    "fr": "Fermer"
  },
  "lang.picker.label": {
    "es": "Idioma",
    "de": "Sprache",
    "en": "Language",
    "tr": "Dil",
    "pl": "Język",
    "hi": "भाषा",
    "fr": "Langue"
  },
  "nav2.home": {
    "es": "Inicio",
    "de": "Start",
    "en": "Home",
    "tr": "Ana sayfa",
    "pl": "Strona główna",
    "hi": "होम",
    "fr": "Accueil"
  },
  "nav2.login": {
    "es": "Iniciar sesión",
    "de": "Anmelden",
    "en": "Log in",
    "tr": "Giriş yap",
    "pl": "Zaloguj się",
    "hi": "लॉग इन करें",
    "fr": "Connexion"
  },
  "nav2.myaccount": {
    "es": "Mi cuenta",
    "de": "Mein Konto",
    "en": "My account",
    "tr": "Hesabım",
    "pl": "Moje konto",
    "hi": "मेरा खाता",
    "fr": "Mon compte"
  },
  "site.footer": {
    "es": "Proyecto en construcción · hecho a mano por un profesor de alemán, con ayuda de código.",
    "de": "Projekt im Aufbau · von Hand erstellt von einem Deutschlehrer, mit Hilfe von Code.",
    "en": "Project under construction · hand-built by a German teacher, with the help of code.",
    "tr": "Yapım aşamasında bir proje · kod yardımıyla bir Almanca öğretmeni tarafından elle hazırlandı.",
    "pl": "Projekt w budowie · stworzony ręcznie przez nauczyciela niemieckiego, z pomocą kodu.",
    "hi": "निर्माणाधीन प्रोजेक्ट · कोड की मदद से एक जर्मन शिक्षक द्वारा हाथ से बनाया गया।",
    "fr": "Projet en cours de construction · fait main par un professeur d'allemand, avec l'aide du code."
  },
  "onset.eyebrow": {
    "es": "MÓDULO onSET",
    "de": "MODUL onSET",
    "en": "onSET MODULE",
    "tr": "onSET MODÜLÜ",
    "pl": "MODUŁ onSET",
    "hi": "onSET मॉड्यूल",
    "fr": "MODULE onSET"
  },
  "onset.h1": {
    "es": "Tu camino onSET",
    "de": "Dein onSET-Lernpfad",
    "en": "Your onSET path",
    "tr": "onSET yolun",
    "pl": "Twoja ścieżka onSET",
    "hi": "आपका onSET मार्ग",
    "fr": "Votre parcours onSET"
  },
  "onset.lead": {
    "es": "Elegí el tema que quieras, en el orden que quieras. El camino te muestra qué completaste y cuánto te falta en cada nivel.",
    "de": "Wähle jedes Thema in der Reihenfolge, die du willst. Der Lernpfad zeigt dir, was du geschafft hast und was in jedem Niveau noch fehlt.",
    "en": "Pick any topic, in any order you like. The path shows you what you've completed and how much is left at each level.",
    "tr": "İstediğin konuyu istediğin sırayla seç. Yol, her seviyede neyi tamamladığını ve ne kadar kaldığını gösterir.",
    "pl": "Wybierz dowolny temat, w dowolnej kolejności. Ścieżka pokazuje, co ukończyłeś i ile zostało na każdym poziomie.",
    "hi": "किसी भी क्रम में कोई भी विषय चुनें। मार्ग दिखाता है कि आपने क्या पूरा किया और हर स्तर पर कितना बाकी है।",
    "fr": "Choisissez n'importe quel thème, dans l'ordre que vous voulez. Le parcours indique ce que vous avez terminé et ce qu'il reste à chaque niveau."
  },
  "onset.pill.tests": {
    "es": "10 tests",
    "de": "10 Tests",
    "en": "10 tests",
    "tr": "10 test",
    "pl": "10 testów",
    "hi": "10 टेस्ट",
    "fr": "10 tests"
  },
  "goethe.lead": {
    "es": "Elegí un módulo para practicar. Cada uno tiene su propia página, igual que en el examen real: Hören, Lesen, Schreiben, Sprechen y Grammatik ya están disponibles con 466 ejercicios en total.",
    "de": "Wähle ein Modul zum Üben. Jedes hat seine eigene Seite, genau wie in der echten Prüfung: Hören, Lesen, Schreiben, Sprechen und Grammatik sind bereits mit insgesamt 466 Übungen verfügbar.",
    "en": "Choose a module to practice. Each one has its own page, just like in the real exam: Hören, Lesen, Schreiben, Sprechen and Grammatik are already available with 466 exercises in total.",
    "tr": "Çalışmak için bir modül seç. Her birinin kendi sayfası var, tıpkı gerçek sınavdaki gibi: Hören, Lesen, Schreiben, Sprechen ve Grammatik toplam 466 alıştırmayla zaten mevcut.",
    "pl": "Wybierz moduł do ćwiczeń. Każdy ma swoją stronę, tak jak na prawdziwym egzaminie: Hören, Lesen, Schreiben, Sprechen i Grammatik są już dostępne z łącznie 466 ćwiczeniami.",
    "hi": "अभ्यास के लिए एक मॉड्यूल चुनें। असली परीक्षा की तरह हर एक का अपना पेज है: Hören, Lesen, Schreiben, Sprechen और Grammatik कुल 466 अभ्यासों के साथ पहले से उपलब्ध हैं।",
    "fr": "Choisissez un module pour vous entraîner. Chaque module a sa propre page, comme à l'examen : Hören, Lesen, Schreiben, Sprechen et Grammatik sont déjà disponibles avec 466 exercices au total."
  },
  "card.hoeren.desc": {
    "es": "Diálogos cortos con audio real (voces ElevenLabs) y pregunta a/b/c.",
    "de": "Kurze Dialoge mit echtem Audio (ElevenLabs-Stimmen) und a/b/c-Frage.",
    "en": "Short dialogues with real audio (ElevenLabs voices) and an a/b/c question.",
    "tr": "Gerçek ses (ElevenLabs sesleri) ve a/b/c sorusuyla kısa diyaloglar.",
    "pl": "Krótkie dialogi z prawdziwym audio (głosy ElevenLabs) i pytaniem a/b/c.",
    "hi": "असली ऑडियो (ElevenLabs आवाज़ें) और a/b/c प्रश्न के साथ छोटे संवाद।",
    "fr": "Courts dialogues avec audio réel (voix ElevenLabs) et question a/b/c."
  },
  "card.lesen.desc": {
    "es": "Correos y notas, anuncios, carteles — Teil 1 a 3.",
    "de": "E-Mails und Notizen, Anzeigen, Aushänge — Teil 1 bis 3.",
    "en": "Emails and notes, ads, signs — Teil 1 to 3.",
    "tr": "E-postalar ve notlar, ilanlar, tabelalar — Teil 1'den 3'e.",
    "pl": "E-maile i notatki, ogłoszenia, tablice — Teil 1 do 3.",
    "hi": "ईमेल और नोट्स, विज्ञापन, बोर्ड — Teil 1 से 3 तक।",
    "fr": "E-mails et notes, annonces, panneaux — Teil 1 à 3."
  },
  "card.schreiben.desc": {
    "es": "Formulario (Teil 1) y e-mail corto sobre 3 puntos (Teil 2).",
    "de": "Formular (Teil 1) und kurze E-Mail zu 3 Punkten (Teil 2).",
    "en": "Form (Teil 1) and short email on 3 points (Teil 2).",
    "tr": "Form (Teil 1) ve 3 madde hakkında kısa e-posta (Teil 2).",
    "pl": "Formularz (Teil 1) i krótki e-mail na 3 punkty (Teil 2).",
    "hi": "फ़ॉर्म (Teil 1) और 3 बिंदुओं पर छोटा ईमेल (Teil 2)।",
    "fr": "Formulaire (Teil 1) et court e-mail en 3 points (Teil 2)."
  },
  "card.sprechen.desc": {
    "es": "Sich vorstellen (T1), 250 Wortkarten (T2) y 53 Bildkarten \"Bitte formulieren\" (T3).",
    "de": "Sich vorstellen (T1), 250 Wortkarten (T2) und 53 Bildkarten \"Bitte formulieren\" (T3).",
    "en": "Sich vorstellen (T1), 250 word cards (T2) and 53 picture cards \"Bitte formulieren\" (T3).",
    "tr": "Sich vorstellen (T1), 250 kelime kartı (T2) ve 53 \"Bitte formulieren\" resim kartı (T3).",
    "pl": "Sich vorstellen (T1), 250 kart słownych (T2) i 53 karty obrazkowe \"Bitte formulieren\" (T3).",
    "hi": "Sich vorstellen (T1), 250 शब्द कार्ड (T2) और 53 \"Bitte formulieren\" चित्र कार्ड (T3)।",
    "fr": "Sich vorstellen (T1), 250 cartes-mots (T2) et 53 cartes-images « Bitte formulieren » (T3)."
  },
  "card.grammatik.desc": {
    "es": "Ejercicios de gramática independientes de un texto.",
    "de": "Grammatikübungen unabhängig von einem Text.",
    "en": "Grammar exercises independent of any text.",
    "tr": "Bir metinden bağımsız dilbilgisi alıştırmaları.",
    "pl": "Ćwiczenia gramatyczne niezależne od tekstu.",
    "hi": "किसी टेक्स्ट से स्वतंत्र व्याकरण अभ्यास।",
    "fr": "Exercices de grammaire indépendants des textes."
  },
  "card.go": {
    "es": "Empezar →",
    "de": "Loslegen →",
    "en": "Start →",
    "tr": "Başla →",
    "pl": "Zacznij →",
    "hi": "शुरू करें →",
    "fr": "Pratiquer"
  },
  "hoeren.lead": {
    "es": "Teil 1: 10 diálogos cortos (dos personas) con audio real y pregunta de opción múltiple (a/b/c). El audio ya incluye las dos repeticiones del texto, igual que en el examen. Más Teile llegan a medida que se agregan grabaciones.",
    "de": "Teil 1: 10 kurze Dialoge (zwei Personen) mit echtem Audio und Multiple-Choice-Frage (a/b/c). Das Audio enthält bereits beide Wiederholungen des Textes, genau wie in der Prüfung. Weitere Teile kommen hinzu, sobald neue Aufnahmen fertig sind.",
    "en": "Teil 1: 10 short dialogues (two people) with real audio and a multiple-choice question (a/b/c). The audio already includes both repetitions of the text, just like in the exam. More Teile will be added as recordings are made.",
    "tr": "Teil 1: gerçek sesli ve çoktan seçmeli (a/b/c) sorulu 10 kısa diyalog (iki kişi). Ses, sınavdaki gibi metnin her iki tekrarını da içerir. Yeni kayıtlar eklendikçe diğer Teile'ler gelecek.",
    "pl": "Teil 1: 10 krótkich dialogów (dwie osoby) z prawdziwym audio i pytaniem wielokrotnego wyboru (a/b/c). Audio zawiera już obie powtórki tekstu, tak jak na egzaminie. Kolejne Teile pojawią się wraz z nowymi nagraniami.",
    "hi": "Teil 1: असली ऑडियो और बहुविकल्पीय प्रश्न (a/b/c) के साथ 10 छोटे संवाद (दो लोग)। ऑडियो में पहले से टेक्स्ट की दोनों पुनरावृत्तियां शामिल हैं, बिल्कुल परीक्षा की तरह। रिकॉर्डिंग जुड़ने पर अधिक Teile आएंगे।",
    "fr": "Teil 1 : 10 courts dialogues (deux personnes) avec audio réel et question à choix multiple (a/b/c). L'audio inclut déjà les deux écoutes, comme à l'examen. D'autres parties seront ajoutées au fur et à mesure des enregistrements."
  },
  "lesen.lead": {
    "es": "Los tres Teile del examen de lectura, tal como aparecen en la prueba real: correos y notas, anuncios, carteles. 75 ejercicios de la vida cotidiana — en el orden que quieras.",
    "de": "Die drei Teile der Leseprüfung, genau wie in der echten Prüfung: E-Mails und Notizen, Anzeigen, Aushänge. 75 Übungen aus dem Alltag — in der Reihenfolge, die du willst.",
    "en": "The three Teile of the reading exam, just as they appear in the real test: emails and notes, ads, signs. 75 everyday-life exercises — in whatever order you like.",
    "tr": "Gerçek sınavda göründüğü gibi okuma sınavının üç Teil'i: e-postalar ve notlar, ilanlar, tabelalar. Günlük hayattan 75 alıştırma — istediğin sırayla.",
    "pl": "Trzy Teile egzaminu z czytania, dokładnie tak jak na prawdziwym egzaminie: e-maile i notatki, ogłoszenia, tablice. 75 ćwiczeń z życia codziennego — w dowolnej kolejności.",
    "hi": "पढ़ने की परीक्षा के तीन Teile, बिल्कुल असली परीक्षा की तरह: ईमेल और नोट्स, विज्ञापन, बोर्ड। रोज़मर्रा की ज़िंदगी के 75 अभ्यास — जिस क्रम में आप चाहें।",
    "fr": "Les trois parties (Teile) de l'épreuve de lecture, comme le jour de l'examen : e-mails et notes, annonces, panneaux. 75 exercices de la vie quotidienne — dans l'ordre de votre choix."
  },
  "schreiben.lead": {
    "es": "Los dos Teile del examen de escritura: Teil 1 formulario con 5 huecos (corrección automática), Teil 2 e-mail o carta corta sobre 3 puntos (con solución modelo y autoevaluación). 70 ejercicios.",
    "de": "Die beiden Teile der Schreibprüfung: Teil 1 Formular mit 5 Lücken (automatische Korrektur), Teil 2 kurze E-Mail oder Brief zu 3 Punkten (mit Musterlösung und Selbsteinschätzung). 70 Übungen.",
    "en": "The two Teile of the writing exam: Teil 1 a form with 5 gaps (auto-corrected), Teil 2 a short email or letter on 3 points (with a model solution and self-assessment). 70 exercises.",
    "tr": "Yazma sınavının iki Teil'i: Teil 1, 5 boşluklu form (otomatik düzeltme), Teil 2, 3 madde hakkında kısa e-posta veya mektup (örnek çözüm ve öz değerlendirmeyle). 70 alıştırma.",
    "pl": "Dwa Teile egzaminu pisemnego: Teil 1 formularz z 5 lukami (automatyczna korekta), Teil 2 krótki e-mail lub list na 3 punkty (z przykładowym rozwiązaniem i samooceną). 70 ćwiczeń.",
    "hi": "लेखन परीक्षा के दो Teile: Teil 1, 5 रिक्त स्थान वाला फ़ॉर्म (स्वचालित सुधार), Teil 2, 3 बिंदुओं पर छोटा ईमेल या पत्र (मॉडल समाधान और स्व-मूल्यांकन के साथ)। 70 अभ्यास।",
    "fr": "Les deux parties (Teile) de l'épreuve écrite : Teil 1 un formulaire à 5 champs (corrigé automatiquement), Teil 2 un court e-mail ou lettre en 3 points (avec corrigé type et auto-évaluation). 70 exercices."
  },
  "sprechen.lead": {
    "es": "Teil 1: presentate con 7 datos personales y 2 preguntas del examinador. Teil 2: 250 Wortkarten individuales — los 10 temas oficiales de la Themenliste × 25 palabras. Teil 3: 53 tarjetas con imagen para practicar \"Bitte formulieren\" en voz alta, una carta por vez.",
    "de": "Teil 1: Stelle dich mit 7 persönlichen Angaben vor und beantworte 2 Fragen der Prüfer. Teil 2: 250 individuelle Wortkarten — die 10 offiziellen Themen der Themenliste × 25 Wörter. Teil 3: 53 Bildkarten, um \"Bitte formulieren\" laut zu üben, eine Karte nach der anderen.",
    "en": "Teil 1: introduce yourself with 7 personal facts and 2 examiner questions. Teil 2: 250 individual word cards — the 10 official Themenliste topics × 25 words. Teil 3: 53 picture cards to practice \"Bitte formulieren\" out loud, one card at a time.",
    "tr": "Teil 1: 7 kişisel bilgiyle kendini tanıt ve sınav görevlisinin 2 sorusunu yanıtla. Teil 2: 250 bireysel kelime kartı — Themenliste'nin 10 resmi konusu × 25 kelime. Teil 3: \"Bitte formulieren\"i sesli pratik yapmak için 53 resim kartı, birer birer.",
    "pl": "Teil 1: przedstaw się za pomocą 7 danych osobowych i odpowiedz na 2 pytania egzaminatora. Teil 2: 250 indywidualnych kart słownych — 10 oficjalnych tematów Themenliste × 25 słów. Teil 3: 53 karty obrazkowe do ćwiczenia \"Bitte formulieren\" na głos, karta po karcie.",
    "hi": "Teil 1: 7 व्यक्तिगत जानकारियों के साथ अपना परिचय दें और परीक्षक के 2 प्रश्नों के उत्तर दें। Teil 2: 250 व्यक्तिगत शब्द कार्ड — Themenliste के 10 आधिकारिक विषय × 25 शब्द। Teil 3: \"Bitte formulieren\" को ज़ोर से अभ्यास करने के लिए 53 चित्र कार्ड, एक बार में एक कार्ड।",
    "fr": "Teil 1 : se présenter avec 7 informations personnelles et 2 questions de l'examinateur. Teil 2 : 250 cartes-mots individuelles — les 10 thèmes officiels × 25 mots. Teil 3 : 53 cartes-images pour s'entraîner à voix haute à « Bitte formulieren », carte par carte."
  },
  "back.allmodules": {
    "es": "← Alle Module",
    "de": "← Alle Module",
    "en": "← All modules",
    "tr": "← Tüm modüller",
    "pl": "← Wszystkie moduły",
    "hi": "← सभी मॉड्यूल",
    "fr": "← Tous les modules"
  },
  "login.title": {
    "es": "Iniciar sesión — Dexamio",
    "de": "Anmelden — Dexamio",
    "en": "Log in — Dexamio",
    "tr": "Giriş yap — Dexamio",
    "pl": "Zaloguj się — Dexamio",
    "hi": "लॉग इन करें — Dexamio",
    "fr": "Connexion — Dexamio"
  },
  "login.h1": {
    "es": "Entrá o creá tu cuenta",
    "de": "Melde dich an oder erstelle ein Konto",
    "en": "Log in or create your account",
    "tr": "Giriş yap veya hesap oluştur",
    "pl": "Zaloguj się lub załóż konto",
    "hi": "लॉग इन करें या खाता बनाएं",
    "fr": "Connectez-vous ou créez votre compte"
  },
  "login.lead": {
    "es": "Con un solo email. Sin contraseña: te mandamos un enlace de acceso.",
    "de": "Mit nur einer E-Mail. Ohne Passwort: wir senden dir einen Zugangslink.",
    "en": "With just an email. No password: we send you a login link.",
    "tr": "Sadece bir e-postayla. Şifresiz: sana bir giriş bağlantısı gönderiyoruz.",
    "pl": "Za pomocą jednego adresu e-mail. Bez hasła: wysyłamy ci link dostępu.",
    "hi": "बस एक ईमेल से। बिना पासवर्ड: हम आपको एक एक्सेस लिंक भेजते हैं।",
    "fr": "Avec un simple e-mail. Sans mot de passe : nous vous envoyons un lien de connexion."
  },
  "login.emaillabel": {
    "es": "Tu email",
    "de": "Deine E-Mail",
    "en": "Your email",
    "tr": "E-postan",
    "pl": "Twój e-mail",
    "hi": "आपका ईमेल",
    "fr": "Votre e-mail"
  },
  "login.submit": {
    "es": "Enviarme el enlace de acceso",
    "de": "Zugangslink senden",
    "en": "Send me the login link",
    "tr": "Bana giriş bağlantısını gönder",
    "pl": "Wyślij mi link dostępu",
    "hi": "मुझे एक्सेस लिंक भेजें",
    "fr": "M'envoyer le lien de connexion"
  },
  "login.or": {
    "es": "o",
    "de": "oder",
    "en": "or",
    "tr": "veya",
    "pl": "lub",
    "hi": "या",
    "fr": "ou"
  },
  "login.google": {
    "es": "Continuar con Google",
    "de": "Mit Google fortfahren",
    "en": "Continue with Google",
    "tr": "Google ile devam et",
    "pl": "Kontynuuj z Google",
    "hi": "Google से जारी रखें",
    "fr": "Continuer avec Google"
  },
  "login.trialtitle": {
    "es": "Qué te da la cuenta gratis",
    "de": "Was dir das kostenlose Konto bietet",
    "en": "What the free account gives you",
    "tr": "Ücretsiz hesap sana ne veriyor",
    "pl": "Co daje darmowe konto",
    "hi": "मुफ़्त खाता आपको क्या देता है",
    "fr": "Ce que le compte gratuit vous offre"
  },
  "login.li1.pre": {
    "es": "Sin cuenta:",
    "de": "Ohne Konto:",
    "en": "No account:",
    "tr": "Hesapsız:",
    "pl": "Bez konta:",
    "hi": "बिना खाते के:",
    "fr": "Sans compte :"
  },
  "login.li1.b": {
    "es": "5 ejercicios por día",
    "de": "5 Übungen pro Tag",
    "en": "5 exercises per day",
    "tr": "günde 5 alıştırma",
    "pl": "5 ćwiczeń dziennie",
    "hi": "प्रतिदिन 5 अभ्यास",
    "fr": "5 exercices par jour"
  },
  "login.li2.pre": {
    "es": "Con cuenta gratis:",
    "de": "Mit kostenlosem Konto:",
    "en": "With a free account:",
    "tr": "Ücretsiz hesapla:",
    "pl": "Z darmowym kontem:",
    "hi": "मुफ़्त खाते के साथ:",
    "fr": "Avec un compte gratuit :"
  },
  "login.li2.b": {
    "es": "15 ejercicios por día",
    "de": "15 Übungen pro Tag",
    "en": "15 exercises per day",
    "tr": "günde 15 alıştırma",
    "pl": "15 ćwiczeń dziennie",
    "hi": "प्रतिदिन 15 अभ्यास",
    "fr": "15 exercices par jour"
  },
  "login.li2.post": {
    "es": ", sin tarjeta ni cobros automáticos.",
    "de": ", ohne Kreditkarte oder automatische Abbuchungen.",
    "en": ", no card or automatic charges.",
    "tr": ", kart veya otomatik ödeme yok.",
    "pl": ", bez karty i automatycznych opłat.",
    "hi": ", बिना कार्ड या स्वचालित शुल्क के।",
    "fr": ", sans carte bancaire ni prélèvement automatique."
  },
  "login.li3.pre": {
    "es": "Premium:",
    "de": "Premium:",
    "en": "Premium:",
    "tr": "Premium:",
    "pl": "Premium:",
    "hi": "प्रीमियम:",
    "fr": "Premium :"
  },
  "login.li3.b": {
    "es": "sin límite",
    "de": "unbegrenzt",
    "en": "unlimited",
    "tr": "sınırsız",
    "pl": "bez limitu",
    "hi": "असीमित",
    "fr": "illimité"
  },
  "login.li3.post": {
    "es": ", todos los días.",
    "de": ", jeden Tag.",
    "en": ", every day.",
    "tr": ", her gün.",
    "pl": ", każdego dnia.",
    "hi": ", हर दिन।",
    "fr": ", tous les jours."
  },
  "login.li4": {
    "es": "Los cupos se renuevan cada medianoche. Registrarte con otro email <b>no</b> suma cupo.",
    "de": "Die Kontingente erneuern sich jede Mitternacht. Dich mit einer anderen E-Mail zu registrieren, gibt dir <b>kein</b> zusätzliches Kontingent.",
    "en": "Quotas reset every midnight. Signing up with another email does <b>not</b> add extra quota.",
    "tr": "Kotalar her gece yarısı yenilenir. Başka bir e-postayla kaydolmak ekstra kota <b>eklemez</b>.",
    "pl": "Limity odnawiają się o każdej północy. Rejestracja z innym e-mailem <b>nie</b> dodaje dodatkowego limitu.",
    "hi": "कोटा हर आधी रात नवीनीकृत होता है। दूसरे ईमेल से पंजीकरण करने से अतिरिक्त कोटा <b>नहीं</b> मिलता।",
    "fr": "Les quotas sont réinitialisés chaque soir à minuit. Créer un compte avec un autre e-mail n'ajoute <b>pas</b> de quota supplémentaire."
  },
  "login.err.invalid": {
    "es": "Escribí un email válido.",
    "de": "Gib eine gültige E-Mail-Adresse ein.",
    "en": "Enter a valid email.",
    "tr": "Geçerli bir e-posta gir.",
    "pl": "Wpisz prawidłowy adres e-mail.",
    "hi": "एक मान्य ईमेल दर्ज करें।",
    "fr": "Saisissez une adresse e-mail valide."
  },
  "login.ok.sent": {
    "es": "Listo. Revisá tu correo y hacé clic en el enlace para entrar.",
    "de": "Fertig. Schau in dein Postfach und klicke auf den Link, um dich anzumelden.",
    "en": "Done. Check your inbox and click the link to log in.",
    "tr": "Tamam. Gelen kutunu kontrol et ve giriş yapmak için bağlantıya tıkla.",
    "pl": "Gotowe. Sprawdź skrzynkę i kliknij link, aby się zalogować.",
    "hi": "हो गया। अपना मेल देखें और लॉग इन करने के लिए लिंक पर क्लिक करें।",
    "fr": "C'est envoyé. Vérifiez votre boîte de réception et cliquez sur le lien pour vous connecter."
  },
  "login.err.sendfail": {
    "es": "No pudimos enviar el enlace. Probá de nuevo en un momento.",
    "de": "Wir konnten den Link nicht senden. Versuche es gleich noch einmal.",
    "en": "We couldn't send the link. Please try again in a moment.",
    "tr": "Bağlantıyı gönderemedik. Birazdan tekrar dene.",
    "pl": "Nie mogliśmy wysłać linku. Spróbuj ponownie za chwilę.",
    "hi": "हम लिंक नहीं भेज सके। कृपया थोड़ी देर में पुनः प्रयास करें।",
    "fr": "Impossible d'envoyer le lien. Veuillez réessayer dans un instant."
  },
  "account.eyebrow": {
    "es": "Tu cuenta",
    "de": "Dein Konto",
    "en": "Your account",
    "tr": "Hesabın",
    "pl": "Twoje konto",
    "hi": "आपका खाता",
    "fr": "Votre compte"
  },
  "account.upgrade.desc": {
    "es": "Acceso completo a los 30 C-Tests, sin límite de tiempo, con pistas y explicaciones. Cancelás cuando quieras.",
    "de": "Voller Zugriff auf alle 30 C-Tests, ohne Zeitlimit, mit Hinweisen und Erklärungen. Du kannst jederzeit kündigen.",
    "en": "Full access to all 30 C-Tests, no time limit, with hints and explanations. Cancel anytime.",
    "tr": "30 C-Test'in tamamına sınırsız erişim, ipuçları ve açıklamalarla. İstediğin zaman iptal edebilirsin.",
    "pl": "Pełny dostęp do wszystkich 30 C-Testów, bez limitu czasu, z podpowiedziami i wyjaśnieniami. Możesz anulować w każdej chwili.",
    "hi": "सभी 30 C-Test तक पूर्ण पहुंच, समय सीमा नहीं, संकेत और स्पष्टीकरण के साथ। कभी भी रद्द करें।",
    "fr": "Accès complet à tous les 30 C-Tests, sans limite de temps, avec indices et explications. Résiliable à tout moment."
  },
  "account.upgrade.btn": {
    "es": "Pasar a Premium",
    "de": "Zu Premium wechseln",
    "en": "Upgrade to Premium",
    "tr": "Premium'a geç",
    "pl": "Przejdź na Premium",
    "hi": "प्रीमियम में अपग्रेड करें",
    "fr": "Passer à Premium"
  },
  "account.back": {
    "es": "← Ir a los tests",
    "de": "← Zu den Tests",
    "en": "← Go to the tests",
    "tr": "← Testlere git",
    "pl": "← Przejdź do testów",
    "hi": "← टेस्ट पर जाएं",
    "fr": "← Aller aux tests"
  },
  "account.logout": {
    "es": "Cerrar sesión",
    "de": "Abmelden",
    "en": "Log out",
    "tr": "Çıkış yap",
    "pl": "Wyloguj się",
    "hi": "लॉग आउट करें",
    "fr": "Se déconnecter"
  },
  "account.demo.title": {
    "es": "Modo demo",
    "de": "Demo-Modus",
    "en": "Demo mode",
    "tr": "Demo modu",
    "pl": "Tryb demo",
    "hi": "डेमो मोड",
    "fr": "Mode démo"
  },
  "account.demo.note": {
    "es": "— estos botones no existen en producción, son para probar los estados:",
    "de": "— diese Schaltflächen gibt es in der Produktion nicht, sie dienen nur zum Testen der Zustände:",
    "en": "— these buttons don't exist in production, they're for testing states:",
    "tr": "— bu düğmeler üretimde yok, durumları test etmek içindir:",
    "pl": "— tych przycisków nie ma w wersji produkcyjnej, służą do testowania stanów:",
    "hi": "— ये बटन प्रोडक्शन में मौजूद नहीं हैं, ये स्थितियों का परीक्षण करने के लिए हैं:",
    "fr": "— ces boutons n'existent pas en production, ils servent à tester les états :"
  },
  "account.demo.simulate": {
    "es": "Simular pago exitoso",
    "de": "Erfolgreiche Zahlung simulieren",
    "en": "Simulate successful payment",
    "tr": "Başarılı ödemeyi simüle et",
    "pl": "Symuluj udaną płatność",
    "hi": "सफल भुगतान का अनुकरण करें",
    "fr": "Simuler un paiement réussi"
  },
  "account.badge.premium": {
    "es": "Premium",
    "de": "Premium",
    "en": "Premium",
    "tr": "Premium",
    "pl": "Premium",
    "hi": "प्रीमियम",
    "fr": "Premium"
  },
  "account.badge.free": {
    "es": "Cuenta gratis",
    "de": "Kostenloses Konto",
    "en": "Free account",
    "tr": "Ücretsiz hesap",
    "pl": "Darmowe konto",
    "hi": "मुफ़्त खाता",
    "fr": "Compte gratuit"
  },
  "account.status.premium": {
    "es": "<b>Tenés acceso ilimitado.</b> Practicá todos los ejercicios que quieras, todos los días.",
    "de": "<b>Du hast unbegrenzten Zugriff.</b> Übe so viele Übungen wie du möchtest, jeden Tag.",
    "en": "<b>You have unlimited access.</b> Practice as many exercises as you like, every day.",
    "tr": "<b>Sınırsız erişimin var.</b> Her gün istediğin kadar alıştırma yap.",
    "pl": "<b>Masz nieograniczony dostęp.</b> Ćwicz tyle, ile chcesz, każdego dnia.",
    "hi": "<b>आपके पास असीमित पहुंच है।</b> हर दिन जितने चाहें उतने अभ्यास करें।",
    "fr": "<b>Vous avez un accès illimité.</b> Entraînez-vous sur autant d'exercices que vous le souhaitez, chaque jour."
  },
  "account.status.free.pre": {
    "es": "Tenés {n} ejercicios por día.",
    "de": "Du hast {n} Übungen pro Tag.",
    "en": "You have {n} exercises per day.",
    "tr": "Günde {n} alıştırma hakkın var.",
    "pl": "Masz {n} ćwiczeń dziennie.",
    "hi": "आपके पास प्रतिदिन {n} अभ्यास हैं।",
    "fr": "Vous disposez de {n} exercices par jour."
  },
  "account.status.free.used": {
    "es": "Hoy usaste {used}/{limit}.",
    "de": "Heute hast du {used}/{limit} genutzt.",
    "en": "Today you've used {used}/{limit}.",
    "tr": "Bugün {used}/{limit} kullandın.",
    "pl": "Dziś wykorzystałeś {used}/{limit}.",
    "hi": "आज आपने {used}/{limit} उपयोग किया।",
    "fr": "Aujourd'hui vous avez utilisé {used}/{limit}."
  },
  "account.status.free.post": {
    "es": "Se renuevan cada medianoche. Para practicar sin límite, pasá a Premium.",
    "de": "Sie erneuern sich jede Mitternacht. Für unbegrenztes Üben wechsle zu Premium.",
    "en": "They reset every midnight. For unlimited practice, upgrade to Premium.",
    "tr": "Her gece yarısı yenilenir. Sınırsız pratik için Premium'a geç.",
    "pl": "Odnawiają się o każdej północy. Aby ćwiczyć bez limitu, przejdź na Premium.",
    "hi": "हर आधी रात नवीनीकृत होते हैं। असीमित अभ्यास के लिए प्रीमियम में अपग्रेड करें।",
    "fr": "Ils sont réinitialisés à minuit. Pour pratiquer sans limite, passez à Premium."
  },
  "notfound.h1": {
    "es": "Ejercicio no encontrado",
    "de": "Übung nicht gefunden",
    "en": "Exercise not found",
    "tr": "Alıştırma bulunamadı",
    "pl": "Nie znaleziono ćwiczenia",
    "hi": "अभ्यास नहीं मिला",
    "fr": "Exercice introuvable"
  },
  "notfound.p": {
    "es": "Este ejercicio todavía no existe.",
    "de": "Diese Übung gibt es noch nicht.",
    "en": "This exercise doesn't exist yet.",
    "tr": "Bu alıştırma henüz mevcut değil.",
    "pl": "To ćwiczenie jeszcze nie istnieje.",
    "hi": "यह अभ्यास अभी मौजूद नहीं है।",
    "fr": "Cet exercice n'existe pas encore."
  },
  "notfound.back": {
    "es": "Volver al listado →",
    "de": "Zurück zur Liste →",
    "en": "Back to the list →",
    "tr": "Listeye dön →",
    "pl": "Wróć do listy →",
    "hi": "सूची में वापस जाएं →",
    "fr": "Retour à la liste →"
  },
  "player.dailylimit.title": {
    "es": "Ya usaste tus {n} ejercicios de hoy",
    "de": "Du hast deine {n} Übungen für heute schon verbraucht",
    "en": "You've already used your {n} exercises for today",
    "tr": "Bugünkü {n} alıştırmanı zaten kullandın",
    "pl": "Wykorzystałeś już swoje {n} ćwiczeń na dziś",
    "hi": "आपने आज के अपने {n} अभ्यास पहले ही उपयोग कर लिए हैं",
    "fr": "Vous avez déjà utilisé vos {n} exercices pour aujourd'hui"
  },
  "player.dailylimit.anon": {
    "es": "Mañana se renuevan. Si no querés esperar, <b>creá una cuenta gratis</b> y pasás a <b>{n} ejercicios por día</b>, sin tarjeta.",
    "de": "Morgen erneuern sie sich. Wenn du nicht warten möchtest, <b>erstelle ein kostenloses Konto</b> und erhöhe auf <b>{n} Übungen pro Tag</b>, ohne Kreditkarte.",
    "en": "They reset tomorrow. If you don't want to wait, <b>create a free account</b> and get <b>{n} exercises per day</b>, no card needed.",
    "tr": "Yarın yenilenir. Beklemek istemiyorsan, <b>ücretsiz bir hesap oluştur</b> ve kart gerekmeden <b>günde {n} alıştırmaya</b> geç.",
    "pl": "Odnowią się jutro. Jeśli nie chcesz czekać, <b>załóż darmowe konto</b> i przejdź na <b>{n} ćwiczeń dziennie</b>, bez karty.",
    "hi": "वे कल नवीनीकृत होंगे। यदि आप इंतज़ार नहीं करना चाहते, तो <b>मुफ़्त खाता बनाएं</b> और बिना कार्ड के <b>प्रतिदिन {n} अभ्यास</b> पाएं।",
    "fr": "Ils seront réinitialisés demain. Si vous ne voulez pas attendre, <b>créez un compte gratuit</b> et obtenez <b>{n} exercices par jour</b>, sans carte bancaire."
  },
  "player.dailylimit.registered": {
    "es": "Mañana se renuevan. Para practicar sin límite todos los días, pasá a <b>Premium</b> ({price}).",
    "de": "Morgen erneuern sie sich. Um jeden Tag unbegrenzt zu üben, wechsle zu <b>Premium</b> ({price}).",
    "en": "They reset tomorrow. To practice without limits every day, upgrade to <b>Premium</b> ({price}).",
    "tr": "Yarın yenilenir. Her gün sınırsız pratik yapmak için <b>Premium</b>'a ({price}) geç.",
    "pl": "Odnowią się jutro. Aby ćwiczyć bez limitu każdego dnia, przejdź na <b>Premium</b> ({price}).",
    "hi": "वे कल नवीनीकृत होंगे। हर दिन असीमित अभ्यास के लिए <b>प्रीमियम</b> ({price}) में अपग्रेड करें।",
    "fr": "Ils seront réinitialisés demain. Pour pratiquer sans limite chaque jour, passez à <b>Premium</b> ({price})."
  },
  "player.dailylimit.createaccount": {
    "es": "Crear cuenta gratis",
    "de": "Kostenloses Konto erstellen",
    "en": "Create a free account",
    "tr": "Ücretsiz hesap oluştur",
    "pl": "Załóż darmowe konto",
    "hi": "मुफ़्त खाता बनाएं",
    "fr": "Créer un compte gratuit"
  },
  "player.dailylimit.gopremium": {
    "es": "Pasar a Premium",
    "de": "Zu Premium wechseln",
    "en": "Upgrade to Premium",
    "tr": "Premium'a geç",
    "pl": "Przejdź na Premium",
    "hi": "प्रीमियम में अपग्रेड करें",
    "fr": "Passer à Premium"
  },
  "player.dailylimit.back": {
    "es": "← Volver al camino",
    "de": "← Zurück zum Lernpfad",
    "en": "← Back to the path",
    "tr": "← Yola geri dön",
    "pl": "← Wróć do ścieżki",
    "hi": "← मार्ग पर वापस जाएं",
    "fr": "← Retour au parcours"
  },
  "player.badge.perfect": {
    "es": "¡Sello perfecto!",
    "de": "Perfektes Abzeichen!",
    "en": "Perfect badge!",
    "tr": "Mükemmel rozet!",
    "pl": "Idealna odznaka!",
    "hi": "परफेक्ट बैज!",
    "fr": "Badge parfait !"
  },
  "player.badge.unlocked": {
    "es": "¡Sello desbloqueado!",
    "de": "Abzeichen freigeschaltet!",
    "en": "Badge unlocked!",
    "tr": "Rozet açıldı!",
    "pl": "Odznaka odblokowana!",
    "hi": "बैज अनलॉक हुआ!",
    "fr": "Badge débloqué !"
  },
  "player.badge.newrecord": {
    "es": "¡Nuevo récord!",
    "de": "Neuer Rekord!",
    "en": "New record!",
    "tr": "Yeni rekor!",
    "pl": "Nowy rekord!",
    "hi": "नया रिकॉर्ड!",
    "fr": "Nouveau record !"
  },
  "player.badge.completed": {
    "es": "Ejercicio completado",
    "de": "Übung abgeschlossen",
    "en": "Exercise completed",
    "tr": "Alıştırma tamamlandı",
    "pl": "Ćwiczenie ukończone",
    "hi": "अभ्यास पूर्ण हुआ",
    "fr": "Exercice terminé"
  },
  "player.streak.going": {
    "es": "🔥 {n} días seguidos practicando",
    "de": "🔥 {n} Tage in Folge geübt",
    "en": "🔥 {n} days in a row practicing",
    "tr": "🔥 {n} gün üst üste pratik",
    "pl": "🔥 {n} dni z rzędu ćwiczeń",
    "hi": "🔥 लगातार {n} दिन अभ्यास",
    "fr": "Série de {n} jours !"
  },
  "player.streak.started": {
    "es": "🔥 Racha iniciada — volvé mañana para seguirla",
    "de": "🔥 Serie gestartet — komm morgen wieder, um sie fortzusetzen",
    "en": "🔥 Streak started — come back tomorrow to keep it going",
    "tr": "🔥 Seri başladı — devam etmek için yarın tekrar gel",
    "pl": "🔥 Seria rozpoczęta — wróć jutro, aby ją kontynuować",
    "hi": "🔥 स्ट्रीक शुरू — इसे जारी रखने के लिए कल वापस आएं",
    "fr": "Série lancée aujourd'hui !"
  },
  "player.seepath": {
    "es": "← Ver el camino",
    "de": "← Lernpfad ansehen",
    "en": "← See the path",
    "tr": "← Yolu gör",
    "pl": "← Zobacz ścieżkę",
    "hi": "← मार्ग देखें",
    "fr": "← Voir le parcours"
  },
  "player.nextsuggested": {
    "es": "Siguiente sugerido: {title} →",
    "de": "Nächster Vorschlag: {title} →",
    "en": "Suggested next: {title} →",
    "tr": "Önerilen sıradaki: {title} →",
    "pl": "Sugerowane kolejne: {title} →",
    "hi": "अगला सुझाव: {title} →",
    "fr": "Suggestion suivante : {title} →"
  },
  "player.donelevel": {
    "es": "🎉 Completaste todo el camino {level}",
    "de": "🎉 Du hast den gesamten Lernpfad {level} abgeschlossen",
    "en": "🎉 You've completed the whole {level} path",
    "tr": "🎉 Tüm {level} yolunu tamamladın",
    "pl": "🎉 Ukończyłeś całą ścieżkę {level}",
    "hi": "🎉 आपने पूरा {level} मार्ग पूरा कर लिया",
    "fr": "🎉 Vous avez terminé tout le parcours {level}"
  },
  "report.trigger": {
    "es": "¿Encontraste un error?",
    "de": "Fehler gefunden?",
    "en": "Found an error?",
    "tr": "Hata mı buldun?",
    "pl": "Znalazłeś błąd?",
    "hi": "कोई त्रुटि मिली?",
    "fr": "Une erreur ?"
  },
  "report.title": {
    "es": "Describí brevemente el error",
    "de": "Beschreiben Sie kurz den Fehler",
    "en": "Briefly describe the error",
    "tr": "Hatayı kısaca açıklayın",
    "pl": "Opisz krótko błąd",
    "hi": "त्रुटि का संक्षेप में वर्णन करें",
    "fr": "Décrivez brièvement l'erreur"
  },
  "report.subtitle": {
    "es": "¿Algo no está bien? Stempi ayuda a revisarlo y corregirlo.",
    "de": "Etwas stimmt nicht? Stempi hilft bei der Prüfung und Behebung.",
    "en": "Something not right? Stempi helps review and fix it.",
    "tr": "Bir sorun mu var? Stempi kontrol edip düzeltmeye yardımcı olur.",
    "pl": "Coś się nie zgadza? Stempi pomaga to sprawdzić i naprawić.",
    "hi": "कुछ गड़बड़ है? स्टेम्पी जांचने और सुधारने में मदद करता है।",
    "fr": "Quelque chose ne va pas ? Stempi aide à le vérifier et à le corriger."
  },
  "report.successTitle": {
    "es": "¡Muchas gracias por tu ayuda!",
    "de": "Vielen Dank für deine Hilfe!",
    "en": "Thank you very much for your help!",
    "tr": "Yardımınız için çok teşekkürler!",
    "pl": "Bardzo dziękujemy za pomoc!",
    "hi": "आपकी मदद के लिए बहुत-बहुत धन्यवाद!",
    "fr": "Merci beaucoup pour votre aide !"
  },
  "report.cat.trans": {
    "es": "Traducción",
    "de": "Übersetzung",
    "en": "Translation",
    "tr": "Çeviri",
    "pl": "Tłumaczenie",
    "hi": "अनुवाद",
    "fr": "Traduction"
  },
  "report.cat.bug": {
    "es": "Bug / Error técnico",
    "de": "Bug / Technischer Fehler",
    "en": "Bug / Technical error",
    "tr": "Hata / Teknik sorun",
    "pl": "Błąd techniczny / Bug",
    "hi": "तकनीकी त्रुटि / बग",
    "fr": "Bug / Erreur technique"
  },
  "report.cat.content": {
    "es": "Contenido / Solución",
    "de": "Inhalt oder Lösung",
    "en": "Content / Solution",
    "tr": "İçerik veya çözüm",
    "pl": "Treść lub rozwiązanie",
    "hi": "सामग्री या समाधान",
    "fr": "Contenu / Solution"
  },
  "report.cat.typo": {
    "es": "Error tipográfico",
    "de": "Tippfehler",
    "en": "Typo",
    "tr": "Yazım hatası",
    "pl": "Literówka",
    "hi": "टाइपो",
    "fr": "Faute de frappe"
  },
  "report.cat.other": {
    "es": "Otro",
    "de": "Sonstiges",
    "en": "Other",
    "tr": "Diğer",
    "pl": "Inne",
    "hi": "अन्य",
    "fr": "Autre"
  },
  "report.placeholder": {
    "es": "Descripción del error",
    "de": "Beschreibung des Fehlers",
    "en": "Description of the error",
    "tr": "Hata açıklaması",
    "pl": "Opis błędu",
    "hi": "त्रुटि का विवरण",
    "fr": "Description de l'erreur"
  },
  "report.submit": {
    "es": "Reportar un error",
    "de": "Melden Sie einen Fehler",
    "en": "Report an error",
    "tr": "Hata bildir",
    "pl": "Zgłoś błąd",
    "hi": "त्रुटि रिपोर्ट करें",
    "fr": "Signaler une erreur"
  },
  "report.success": {
    "es": "¡Muchas gracias! Tu reporte fue enviado y nos ayuda a mejorar los ejercicios.",
    "de": "Vielen Dank! Ihre Meldung wurde übermittelt und hilft uns, die Aufgaben zu verbessern.",
    "en": "Thank you! Your report has been submitted and helps us improve the exercises.",
    "tr": "Teşekkürler! Bildiriminiz iletildi ve alıştırmaları geliştirmemize yardımcı oluyor.",
    "pl": "Dziękujemy! Twoje zgłoszenie zostało przesłane i pomaga nam ulepszać ćwiczenia.",
    "hi": "धन्यवाद! आपकी रिपोर्ट दर्ज हो गई है और अभ्यासों को बेहतर बनाने में मदद करती है।",
    "fr": "Merci ! Votre signalement a été envoyé et nous aide à améliorer les exercices."
  },
  "report.close": {
    "es": "Cerrar",
    "de": "Schließen",
    "en": "Close",
    "tr": "Kapat",
    "pl": "Zamknij",
    "hi": "बंद करें",
    "fr": "Fermer"
  },
  "player.unsupported.h1": {
    "es": "Tipo de ejercicio no soportado",
    "de": "Übungstyp nicht unterstützt",
    "en": "Exercise type not supported",
    "tr": "Alıştırma türü desteklenmiyor",
    "pl": "Nieobsługiwany typ ćwiczenia",
    "hi": "अभ्यास प्रकार समर्थित नहीं है",
    "fr": "Type d'exercice non pris en charge"
  },
  "player.unsupported.p": {
    "es": "Todavía no hay un motor para \"{type}\".",
    "de": "Es gibt noch keine Engine für \"{type}\".",
    "en": "There's no engine for \"{type}\" yet.",
    "tr": "\"{type}\" için henüz bir motor yok.",
    "pl": "Nie ma jeszcze silnika dla \"{type}\".",
    "hi": "\"{type}\" के लिए अभी तक कोई इंजन नहीं है।",
    "fr": "Il n'y a pas encore de moteur pour « {type} »."
  },
  "hub.level.a1": {
    "es": "Inicial",
    "de": "Anfänger",
    "en": "Beginner",
    "tr": "Başlangıç",
    "pl": "Początkujący",
    "hi": "प्रारंभिक",
    "fr": "Débutant"
  },
  "hub.level.a2": {
    "es": "Fácil",
    "de": "Leicht",
    "en": "Easy",
    "tr": "Kolay",
    "pl": "Łatwy",
    "hi": "आसान",
    "fr": "Élémentaire"
  },
  "hub.level.b1": {
    "es": "Medio",
    "de": "Mittel",
    "en": "Intermediate",
    "tr": "Orta",
    "pl": "Średni",
    "hi": "मध्यम",
    "fr": "Intermédiaire"
  },
  "hub.level.b2": {
    "es": "Avanzado",
    "de": "Fortgeschritten",
    "en": "Advanced",
    "tr": "İleri",
    "pl": "Zaawansowany",
    "hi": "उन्नत",
    "fr": "Avancé"
  },
  "hub.level.c1": {
    "es": "Experto",
    "de": "Experte",
    "en": "Expert",
    "tr": "Uzman",
    "pl": "Ekspert",
    "hi": "विशेषज्ञ",
    "fr": "Expert"
  },
  "hub.nivel": {
    "es": "Nivel",
    "de": "Niveau",
    "en": "Level",
    "tr": "Seviye",
    "pl": "Poziom",
    "hi": "स्तर",
    "fr": "Niveau"
  },
  "hub.status.perfect": {
    "es": "Perfecto · repetir",
    "de": "Perfekt · wiederholen",
    "en": "Perfect · repeat",
    "tr": "Mükemmel · tekrarla",
    "pl": "Idealnie · powtórz",
    "hi": "परफेक्ट · दोहराएं",
    "fr": "Parfait · refaire"
  },
  "hub.status.improve": {
    "es": "Completado · mejorar",
    "de": "Abgeschlossen · verbessern",
    "en": "Completed · improve",
    "tr": "Tamamlandı · geliştir",
    "pl": "Ukończono · popraw",
    "hi": "पूर्ण · सुधारें",
    "fr": "Terminé · améliorer"
  },
  "hub.status.start": {
    "es": "Empezar →",
    "de": "Loslegen →",
    "en": "Start →",
    "tr": "Başla →",
    "pl": "Zacznij →",
    "hi": "शुरू करें →",
    "fr": "Commencer →"
  },
  "hub.status.quota": {
    "es": "Cupo de hoy agotado · mañana",
    "de": "Heutiges Kontingent aufgebraucht · morgen",
    "en": "Today's quota used up · tomorrow",
    "tr": "Bugünkü kota bitti · yarın",
    "pl": "Dzisiejszy limit wykorzystany · jutro",
    "hi": "आज का कोटा समाप्त · कल",
    "fr": "Quota du jour épuisé · demain"
  },
  "hub.meta.blanks": {
    "es": "{n} huecos",
    "de": "{n} Lücken",
    "en": "{n} gaps",
    "tr": "{n} boşluk",
    "pl": "{n} luk",
    "hi": "{n} रिक्त स्थान",
    "fr": "{n} trous"
  },
  "hub.meta.questions": {
    "es": "{n} preguntas",
    "de": "{n} Fragen",
    "en": "{n} questions",
    "tr": "{n} soru",
    "pl": "{n} pytań",
    "hi": "{n} प्रश्न",
    "fr": "{n} questions"
  },
  "hub.meta.min": {
    "es": "{n} min",
    "de": "{n} Min.",
    "en": "{n} min",
    "tr": "{n} dk",
    "pl": "{n} min",
    "hi": "{n} मिनट",
    "fr": "{n} min"
  },
  "part.kind.choice.t": {
    "es": "Multiple choice",
    "de": "Multiple Choice",
    "en": "Multiple choice",
    "tr": "Çoktan seçmeli",
    "pl": "Wielokrotny wybór",
    "hi": "बहुविकल्पीय",
    "fr": "Choix multiple"
  },
  "part.kind.choice": {
    "es": "Elegí a, b o c para cada hueco.",
    "de": "Wähle für jede Lücke a, b oder c.",
    "en": "Pick a, b or c for each gap.",
    "tr": "Her boşluk için a, b veya c seç.",
    "pl": "Dla każdej luki wybierz a, b lub c.",
    "hi": "हर खाली जगह के लिए a, b या c चुनें।",
    "fr": "Choisissez a, b ou c pour chaque trou."
  },
  "part.kind.bank.t": {
    "es": "Banco de palabras",
    "de": "Wortbank",
    "en": "Word bank",
    "tr": "Kelime kutusu",
    "pl": "Bank słów",
    "hi": "शब्द-बैंक",
    "fr": "Banque de mots"
  },
  "part.kind.bank": {
    "es": "Elegí una palabra del cuadro (a–o) para cada hueco. Algunas sobran.",
    "de": "Wähle für jede Lücke ein Wort aus dem Kasten (a–o). Einige bleiben übrig.",
    "en": "Pick one word from the box (a–o) for each gap. Some stay unused.",
    "tr": "Her boşluk için kutudan (a–o) bir kelime seç. Bazıları artar.",
    "pl": "Dla każdej luki wybierz jedno słowo z ramki (a–o). Część zostaje niewykorzystana.",
    "hi": "हर खाली जगह के लिए बॉक्स (a–o) से एक शब्द चुनें। कुछ शब्द बच जाते हैं।",
    "fr": "Choisissez un mot dans l'encadré (a–o) pour chaque trou. Certains mots ne servent pas."
  },
  "part.kind.inline.t": {
    "es": "Dos opciones",
    "de": "Zwei Optionen",
    "en": "Two options",
    "tr": "İki seçenek",
    "pl": "Dwie opcje",
    "hi": "दो विकल्प",
    "fr": "Deux options"
  },
  "part.kind.inline": {
    "es": "Elegí a o b para cada hueco.",
    "de": "Wähle für jede Lücke a oder b.",
    "en": "Choose a or b for each gap.",
    "tr": "Her boşluk için a veya b seç.",
    "pl": "Dla każdej luki wybierz a lub b.",
    "hi": "हर खाली जगह के लिए a या b चुनें।",
    "fr": "Choisissez a ou b pour chaque trou."
  },
  "part.kind.select.t": {
    "es": "Lista desplegable",
    "de": "Auswahlliste",
    "en": "Dropdown",
    "tr": "Açılır liste",
    "pl": "Lista rozwijana",
    "hi": "ड्रॉपडाउन",
    "fr": "Menu déroulant"
  },
  "part.kind.select": {
    "es": "Elegí la palabra correcta de una lista para cada hueco.",
    "de": "Wähle für jede Lücke das richtige Wort aus einer Liste.",
    "en": "Choose the right word from a list for each gap.",
    "tr": "Her boşluk için listeden doğru kelimeyi seç.",
    "pl": "Dla każdej luki wybierz właściwe słowo z listy.",
    "hi": "हर खाली जगह के लिए सूची से सही शब्द चुनें।",
    "fr": "Choisissez le bon mot dans la liste pour chaque trou."
  },
  "part.n": {
    "es": "{n} ejercicios",
    "de": "{n} Übungen",
    "en": "{n} exercises",
    "tr": "{n} alıştırma",
    "pl": "{n} ćwiczeń",
    "hi": "{n} अभ्यास",
    "fr": "{n} exercices"
  },
  "part.details": {
    "es": "Ver detalles sobre el formato",
    "de": "Details zum Aufbau anzeigen",
    "en": "Show format details",
    "tr": "Biçim ayrıntılarını göster",
    "pl": "Pokaż szczegóły formatu",
    "hi": "प्रारूप का विवरण दिखाएँ",
    "fr": "Afficher les détails du format"
  },
  "part.details.hide": {
    "es": "Ocultar detalles",
    "de": "Details ausblenden",
    "en": "Hide details",
    "tr": "Ayrıntıları gizle",
    "pl": "Ukryj szczegóły",
    "hi": "विवरण छिपाएँ",
    "fr": "Masquer les détails"
  },
  "hub.completados": {
    "es": "completados",
    "de": "abgeschlossen",
    "en": "completed",
    "tr": "tamamlandı",
    "pl": "ukończono",
    "hi": "पूर्ण हुए",
    "fr": "terminés"
  },
  "hub.streak.none": {
    "es": "🔥 Empezá tu racha hoy",
    "de": "🔥 Starte heute deine Serie",
    "en": "🔥 Start your streak today",
    "tr": "🔥 Serini bugün başlat",
    "pl": "🔥 Zacznij dziś swoją serię",
    "hi": "🔥 आज अपनी स्ट्रीक शुरू करें",
    "fr": "Commencez votre série aujourd'hui"
  },
  "hub.streak.day": {
    "es": "día seguido",
    "de": "Tag in Folge",
    "en": "day in a row",
    "tr": "gün üst üste",
    "pl": "dzień z rzędu",
    "hi": "लगातार दिन",
    "fr": "jour d'affilée"
  },
  "hub.streak.days": {
    "es": "días seguidos",
    "de": "Tage in Folge",
    "en": "days in a row",
    "tr": "gün üst üste",
    "pl": "dni z rzędu",
    "hi": "लगातार दिन",
    "fr": "jours d'affilée"
  },
  "hub.quota.unlimited": {
    "es": "Ilimitado",
    "de": "Unbegrenzt",
    "en": "Unlimited",
    "tr": "Sınırsız",
    "pl": "Bez limitu",
    "hi": "असीमित",
    "fr": "Illimité"
  },
  "hub.quota.premium": {
    "es": "Premium",
    "de": "Premium",
    "en": "Premium",
    "tr": "Premium",
    "pl": "Premium",
    "hi": "प्रीमियम",
    "fr": "Premium"
  },
  "hub.quota.today": {
    "es": "Hoy: {used}/{limit} ejercicios usados",
    "de": "Heute: {used}/{limit} Übungen genutzt",
    "en": "Today: {used}/{limit} exercises used",
    "tr": "Bugün: {used}/{limit} alıştırma kullanıldı",
    "pl": "Dziś: {used}/{limit} wykorzystanych ćwiczeń",
    "hi": "आज: {used}/{limit} अभ्यास उपयोग किए गए",
    "fr": "Aujourd'hui : {used}/{limit} exercices utilisés"
  },
  "hub.upsell.anon": {
    "es": "Creá una cuenta gratis → {n} por día",
    "de": "Erstelle ein kostenloses Konto → {n} pro Tag",
    "en": "Create a free account → {n} per day",
    "tr": "Ücretsiz hesap oluştur → günde {n}",
    "pl": "Załóż darmowe konto → {n} dziennie",
    "hi": "मुफ़्त खाता बनाएं → प्रतिदिन {n}",
    "fr": "Créer un compte gratuit → {n} par jour"
  },
  "hub.upsell.premium": {
    "es": "Premium → sin límite",
    "de": "Premium → unbegrenzt",
    "en": "Premium → unlimited",
    "tr": "Premium → sınırsız",
    "pl": "Premium → bez limitu",
    "hi": "प्रीमियम → असीमित",
    "fr": "Premium → illimité"
  },
  "engine.formato": {
    "es": "Formato:",
    "de": "Format:",
    "en": "Format:",
    "tr": "Format:",
    "pl": "Format:",
    "hi": "प्रारूप:",
    "fr": "Format :"
  },
  "engine.corregir": {
    "es": "Corregir",
    "de": "Korrigieren",
    "en": "Check",
    "tr": "Kontrol et",
    "pl": "Sprawdź",
    "hi": "जांचें",
    "fr": "Corriger"
  },
  "engine.reintentar": {
    "es": "Reintentar",
    "de": "Erneut versuchen",
    "en": "Try again",
    "tr": "Tekrar dene",
    "pl": "Spróbuj ponownie",
    "hi": "फिर से प्रयास करें",
    "fr": "Réessayer"
  },
  "engine.solucionmodelo": {
    "es": "Solución modelo",
    "de": "Musterlösung",
    "en": "Model solution",
    "tr": "Örnek çözüm",
    "pl": "Przykładowe rozwiązanie",
    "hi": "मॉडल समाधान",
    "fr": "Corrigé type"
  },
  "engine.analyzetext": {
    "es": "Analizar texto y ver solución",
    "de": "Text analysieren & Musterlösung",
    "en": "Analyze text & model solution",
    "tr": "Metni analiz et ve çözümü gör",
    "pl": "Przeanalizuj tekst i zobacz rozwiązanie",
    "hi": "पाठ का विश्लेषण करें और समाधान देखें",
    "fr": "Analyser le texte & corrigé type"
  },
  "engine.autoevaluacion": {
    "es": "Autoevaluación",
    "de": "Selbsteinschätzung",
    "en": "Self-assessment",
    "tr": "Öz değerlendirme",
    "pl": "Samoocena",
    "hi": "स्व-मूल्यांकन",
    "fr": "Auto-évaluation"
  },
  "engine.marcarpracticado": {
    "es": "Marcar como practicado",
    "de": "Als geübt markieren",
    "en": "Mark as practiced",
    "tr": "Pratik yapıldı olarak işaretle",
    "pl": "Oznacz jako przećwiczone",
    "hi": "अभ्यास किया के रूप में चिह्नित करें",
    "fr": "Marquer comme pratiqué"
  },
  "engine.antwortzeigen": {
    "es": "Antwort zeigen",
    "de": "Antwort zeigen",
    "en": "Show answer",
    "tr": "Cevabı göster",
    "pl": "Pokaż odpowiedź",
    "hi": "उत्तर दिखाएं",
    "fr": "Afficher la réponse"
  },
  "engine.wortzeigen": {
    "es": "Wort zeigen",
    "de": "Wort zeigen",
    "en": "Show word",
    "tr": "Kelimeyi göster",
    "pl": "Pokaż słowo",
    "hi": "शब्द दिखाएं",
    "fr": "Afficher le mot"
  },
  "engine.bittezeigen": {
    "es": "Bitte zeigen",
    "de": "Bitte zeigen",
    "en": "Show request",
    "tr": "İsteği göster",
    "pl": "Pokaż prośbę",
    "hi": "अनुरोध दिखाएं",
    "fr": "Afficher la demande"
  },
  "engine.konnteantworten": {
    "es": "Konnte antworten ✓",
    "de": "Konnte antworten ✓",
    "en": "Could answer ✓",
    "tr": "Cevaplayabildi ✓",
    "pl": "Potrafiłem odpowiedzieć ✓",
    "hi": "उत्तर दे सका ✓",
    "fr": "J'ai su répondre ✓"
  },
  "engine.mussteueben": {
    "es": "Musste üben",
    "de": "Musste üben",
    "en": "Needed more practice",
    "tr": "Daha fazla pratik gerekti",
    "pl": "Musiałem poćwiczyć więcej",
    "hi": "अधिक अभ्यास चाहिए था",
    "fr": "À retravailler"
  },
  "glossary.eyebrow": {
    "es": "TÉRMINOS GRAMATICALES",
    "de": "GRAMMATIKBEGRIFFE",
    "en": "GRAMMAR TERMS",
    "tr": "DİLBİLGİSİ TERİMLERİ",
    "pl": "TERMINY GRAMATYCZNE",
    "hi": "व्याकरण शब्द",
    "fr": "TERMES DE GRAMMAIRE"
  },
  "glossary.h1": {
    "es": "Glosario de términos de gramática alemana",
    "de": "Glossar deutscher Grammatikbegriffe",
    "en": "Glossary of German grammar terms",
    "tr": "Almanca dilbilgisi terimleri sözlüğü",
    "pl": "Słowniczek niemieckich terminów gramatycznych",
    "hi": "जर्मन व्याकरण शब्दावली",
    "fr": "Glossaire des termes grammaticaux allemands"
  },
  "glossary.lead": {
    "es": "Los términos que aparecen en las explicaciones de los ejercicios (Dativ, Perfekt, Umlaut...), traducidos a los idiomas de la interfaz. El nombre alemán del término es el que se usa siempre en las explicaciones — acá solo lo aclaramos en tu idioma.",
    "de": "Die Begriffe, die in den Übungserklärungen vorkommen (Dativ, Perfekt, Umlaut...), übersetzt in die Sprachen der Oberfläche. Der deutsche Begriff wird in den Erklärungen immer verwendet — hier erklären wir ihn nur in deiner Sprache.",
    "en": "The terms that appear in the exercise explanations (Dativ, Perfekt, Umlaut...), translated into the interface languages. The German term is always the one used in explanations — here we just clarify it in your language.",
    "tr": "Alıştırma açıklamalarında geçen terimler (Dativ, Perfekt, Umlaut...), arayüz dillerine çevrildi. Açıklamalarda her zaman Almanca terim kullanılır — burada sadece kendi dilinde açıklıyoruz.",
    "pl": "Terminy pojawiające się w wyjaśnieniach ćwiczeń (Dativ, Perfekt, Umlaut...), przetłumaczone na języki interfejsu. W wyjaśnieniach zawsze używany jest niemiecki termin — tutaj tylko wyjaśniamy go w twoim języku.",
    "hi": "अभ्यास स्पष्टीकरण में आने वाले शब्द (Dativ, Perfekt, Umlaut...), इंटरफ़ेस भाषाओं में अनुवादित। स्पष्टीकरण में हमेशा जर्मन शब्द ही उपयोग होता है — यहां हम बस आपकी भाषा में इसे स्पष्ट करते हैं।",
    "fr": "Les termes qui apparaissent dans les explications d'exercices (Dativ, Perfekt, Umlaut...), traduits dans les langues de l'interface. Le terme allemand reste celui utilisé dans les explications — ici nous le clarifions simplement dans votre langue."
  },
  "glossary.col.term": {
    "es": "Término (alemán)",
    "de": "Begriff (Deutsch)",
    "en": "Term (German)",
    "tr": "Terim (Almanca)",
    "pl": "Termin (niemiecki)",
    "hi": "शब्द (जर्मन)",
    "fr": "Terme (allemand)"
  },
  "glossary.col.meaning": {
    "es": "Significado",
    "de": "Bedeutung",
    "en": "Meaning",
    "tr": "Anlam",
    "pl": "Znaczenie",
    "hi": "अर्थ",
    "fr": "Signification"
  },
  "nav.glossary": {
    "es": "Glosario",
    "de": "Glossar",
    "en": "Glossary",
    "tr": "Sözlük",
    "pl": "Słowniczek",
    "hi": "शब्दावली",
    "fr": "Glossaire"
  },
  "content.hoeren.desc": {
    "es": "Escuchá el diálogo y respondé: \"{q}\"",
    "de": "Hör dir den Dialog an und beantworte: \"{q}\"",
    "en": "Listen to the dialogue and answer: \"{q}\"",
    "tr": "Diyaloğu dinle ve şunu cevapla: \"{q}\"",
    "pl": "Posłuchaj dialogu i odpowiedz: \"{q}\"",
    "hi": "संवाद सुनें और उत्तर दें: \"{q}\"",
    "fr": "Écoutez le dialogue et répondez : « {q} »"
  },
  "content.schreiben.t1.desc": {
    "es": "Formulario a completar leyendo un texto corto (5 huecos).",
    "de": "Formular, das anhand eines kurzen Textes ausgefüllt wird (5 Lücken).",
    "en": "A form to fill in by reading a short text (5 gaps).",
    "tr": "Kısa bir metin okuyarak doldurulacak form (5 boşluk).",
    "pl": "Formularz do uzupełnienia na podstawie krótkiego tekstu (5 luk).",
    "hi": "एक छोटा टेक्स्ट पढ़कर भरा जाने वाला फ़ॉर्म (5 रिक्त स्थान)।",
    "fr": "Un formulaire à remplir en lisant un court texte (5 champs)."
  },
  "content.schreiben.t2.desc": {
    "es": "Escribí un mensaje corto (~30 palabras) sobre 3 puntos.",
    "de": "Schreibe eine kurze Nachricht (~30 Wörter) zu 3 Punkten.",
    "en": "Write a short message (~30 words) covering 3 points.",
    "tr": "3 madde hakkında kısa bir mesaj yaz (~30 kelime).",
    "pl": "Napisz krótką wiadomość (~30 słów) na 3 punkty.",
    "hi": "3 बिंदुओं पर एक छोटा संदेश लिखें (~30 शब्द)।",
    "fr": "Rédigez un court message (~30 mots) couvrant 3 points."
  },
  "content.sprechen.t2.desc": {
    "es": "Tarjeta de examen: hablá sobre \"{wort}\" ({thema}).",
    "de": "Prüfungskarte: sprich über \"{wort}\" ({thema}).",
    "en": "Exam card: talk about \"{wort}\" ({thema}).",
    "tr": "Sınav kartı: \"{wort}\" ({thema}) hakkında konuş.",
    "pl": "Karta egzaminacyjna: porozmawiaj o \"{wort}\" ({thema}).",
    "hi": "परीक्षा कार्ड: \"{wort}\" ({thema}) के बारे में बात करें।",
    "fr": "Carte d'examen : parlez de « {wort} » ({thema})."
  },
  "content.sprechen.t3.desc": {
    "es": "Tarjeta con imagen: formulá una petición para \"{wort}\".",
    "de": "Bildkarte: formuliere eine Bitte zu \"{wort}\".",
    "en": "Picture card: formulate a request about \"{wort}\".",
    "tr": "Resim kartı: \"{wort}\" için bir istek oluştur.",
    "pl": "Karta obrazkowa: sformułuj prośbę dotyczącą \"{wort}\".",
    "hi": "चित्र कार्ड: \"{wort}\" के लिए एक अनुरोध बनाएं।",
    "fr": "Carte-image : formulez une demande à propos de « {wort} »."
  },
  "content.ctest.minutes": {
    "es": "Tienes <em>{n} minutos</em>.",
    "de": "Du hast <em>{n} Minuten</em>.",
    "en": "You have <em>{n} minutes</em>.",
    "tr": "<em>{n} dakikan</em> var.",
    "pl": "Masz <em>{n} minut</em>.",
    "hi": "आपके पास <em>{n} मिनट</em> हैं।",
    "fr": "Vous disposez de <em>{n} minutes</em>."
  },
  "engine.verpista": {
    "es": "Ver pista",
    "de": "Hinweis anzeigen",
    "en": "Show hint",
    "tr": "İpucunu göster",
    "pl": "Pokaż podpowiedź",
    "hi": "संकेत दिखाएं",
    "fr": "Afficher l'indice"
  },
  "grammatik.instruction.gapfill": {
    "es": "Completá el hueco con la forma correcta del verbo.",
    "de": "Ergänze die Lücke mit der richtigen Verbform.",
    "en": "Fill in the gap with the correct verb form.",
    "tr": "Boşluğu fiilin doğru biçimiyle tamamla.",
    "pl": "Uzupełnij lukę poprawną formą czasownika.",
    "hi": "रिक्त स्थान को क्रिया के सही रूप से भरें।",
    "fr": "Complétez le trou avec la forme verbale correcte."
  },
  "grammatik.instruction.mc": {
    "es": "Elegí la opción correcta.",
    "de": "Wähle die richtige Option.",
    "en": "Choose the correct option.",
    "tr": "Doğru seçeneği belirle.",
    "pl": "Wybierz poprawną opcję.",
    "hi": "सही विकल्प चुनें।",
    "fr": "Choisissez la bonne option."
  },
  "grammatik.instruction.reorder": {
    "es": "Ordená las palabras para formar una oración correcta.",
    "de": "Bring die Wörter in die richtige Reihenfolge, um einen korrekten Satz zu bilden.",
    "en": "Put the words in the right order to form a correct sentence.",
    "tr": "Doğru bir cümle oluşturmak için kelimeleri sırala.",
    "pl": "Ułóż słowa we właściwej kolejności, aby utworzyć poprawne zdanie.",
    "hi": "सही वाक्य बनाने के लिए शब्दों को सही क्रम में रखें।",
    "fr": "Remettez les mots dans le bon ordre pour former une phrase correcte."
  },
  "grammatik.leerCard": {
    "es": "Leer la explicación",
    "de": "Erklärung lesen",
    "en": "Read the explanation",
    "tr": "Açıklamayı oku",
    "pl": "Przeczytaj wyjaśnienie",
    "hi": "स्पष्टीकरण पढ़ें",
    "fr": "Lire l'explication"
  },
  "grammatik.marcarLeido": {
    "es": "Ya la leí, seguir practicando",
    "de": "Gelesen, weiter üben",
    "en": "Read it, continue practicing",
    "tr": "Okudum, pratiğe devam et",
    "pl": "Przeczytałem, kontynuuj ćwiczenia",
    "hi": "पढ़ लिया, अभ्यास जारी रखें",
    "fr": "C'est lu, continuer à pratiquer"
  },
  "grammatik.correcto": {
    "es": "¡Correcto!",
    "de": "Richtig!",
    "en": "Correct!",
    "tr": "Doğru!",
    "pl": "Poprawnie!",
    "hi": "सही!",
    "fr": "Correct !"
  },
  "grammatik.incorrecto": {
    "es": "La respuesta correcta es:",
    "de": "Die richtige Antwort ist:",
    "en": "The correct answer is:",
    "tr": "Doğru cevap:",
    "pl": "Poprawna odpowiedź to:",
    "hi": "सही उत्तर है:",
    "fr": "La bonne réponse est :"
  },
  "grammatik.tuOrden": {
    "es": "Tu oración:",
    "de": "Dein Satz:",
    "en": "Your sentence:",
    "tr": "Cümlen:",
    "pl": "Twoje zdanie:",
    "hi": "आपका वाक्य:",
    "fr": "Votre phrase :"
  },
  "grammatik.limpiar": {
    "es": "Reiniciar",
    "de": "Zurücksetzen",
    "en": "Reset",
    "tr": "Sıfırla",
    "pl": "Zresetuj",
    "hi": "रीसेट करें",
    "fr": "Réinitialiser"
  },
  "gram.l01.info.explanation": {
    "es": "Verbos en presente, singular: la terminación cambia según quién habla.\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen:</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen:</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen:</i> ich spreche, du sprichst, er/sie/es spricht (¡cambia la vocal: e→i!)\n<i>sein</i> es irregular: ich bin, du bist, er/sie/es ist.\n\nEn una pregunta con palabra interrogativa (W-Frage), el verbo va en segundo lugar: <i>Wie heißen Sie?</i> En una oración afirmativa también: <i>Ich heiße Laura.</i>\n\n<b>Ojo:</b> en español casi no cambiamos la terminación al hablar de \"yo\" vs. \"tú\" tanto como en alemán — memorizá las tres terminaciones como un bloque.",
    "de": "Verben im Präsens, Singular: die Endung ändert sich je nachdem, wer spricht.\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen:</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen:</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen:</i> ich spreche, du sprichst, er/sie/es spricht (Vokalwechsel: e→i!)\n<i>sein</i> ist unregelmäßig: ich bin, du bist, er/sie/es ist.\n\nBei einer Frage mit Fragewort (W-Frage) steht das Verb an zweiter Stelle: <i>Wie heißen Sie?</i> Im Aussagesatz genauso: <i>Ich heiße Laura.</i>\n\n<b>Achtung:</b> Englischsprachige ändern die Verbendung kaum (I speak / you speak) — im Deutschen ändert sie sich bei jeder Person. Präg dir die drei Endungen als festen Block ein.",
    "en": "Present-tense verbs, singular: the ending changes depending on who's speaking.\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen:</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen:</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen:</i> ich spreche, du sprichst, er/sie/es spricht (vowel change: e→i!)\n<i>sein</i> is irregular: ich bin, du bist, er/sie/es ist.\n\nIn a question with a question word (W-Frage), the verb comes second: <i>Wie heißen Sie?</i> Same in a statement: <i>Ich heiße Laura.</i>\n\n<b>Watch out:</b> English barely changes the verb ending (I speak / you speak) — German changes it for every person. Memorize the three endings as one block.",
    "tr": "Şimdiki zamanda fiiller, tekil şahıslar: kim konuşuyorsa ek ona göre değişir.\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen:</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen:</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen:</i> ich spreche, du sprichst, er/sie/es spricht (ünlü değişimi: e→i!)\n<i>sein</i> düzensizdir: ich bin, du bist, er/sie/es ist.\n\nSoru sözcüğüyle kurulan bir soruda (W-Frage) fiil ikinci sırada gelir: <i>Wie heißen Sie?</i> Olumlu cümlede de aynı: <i>Ich heiße Laura.</i>\n\n<b>Dikkat:</b> Türkçe özne-nesne-yüklem (SOV) sıralı bir dildir ve yüklem genelde sonda gelir, ama Almanca \"V2 kuralına\" uyar — fiil her zaman ikinci pozisyondadır, tıpkı soru sözcüğünden hemen sonra olduğu gibi.",
    "pl": "Czasowniki w czasie teraźniejszym, liczba pojedyncza: końcówka zmienia się w zależności od tego, kto mówi.\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen:</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen:</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen:</i> ich spreche, du sprichst, er/sie/es spricht (zmiana samogłoski: e→i!)\n<i>sein</i> jest nieregularny: ich bin, du bist, er/sie/es ist.\n\nW pytaniu z zaimkiem pytającym (W-Frage) czasownik stoi na drugim miejscu: <i>Wie heißen Sie?</i> W zdaniu twierdzącym też: <i>Ich heiße Laura.</i>\n\n<b>Uwaga:</b> w niemieckim nie można pominąć rodzajnika (der/die/das) tak jak czasem w polskim — trzeba się go nauczyć razem z każdym rzeczownikiem, a nie tylko z czasownikiem.",
    "hi": "वर्तमान काल की क्रियाएं, एकवचन: बोलने वाले के अनुसार अंत बदलता है।\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen:</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen:</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen:</i> ich spreche, du sprichst, er/sie/es spricht (स्वर परिवर्तन: e→i!)\n<i>sein</i> अनियमित है: ich bin, du bist, er/sie/es ist.\n\nप्रश्न शब्द वाले प्रश्न (W-Frage) में क्रिया दूसरे स्थान पर आती है: <i>Wie heißen Sie?</i> कथन वाक्य में भी वैसे ही: <i>Ich heiße Laura.</i>\n\n<b>ध्यान दें:</b> जर्मन में हर संज्ञा का एक लिंग (Genus: der/die/das) होता है, और क्रिया व्यक्ति के अनुसार बदलती है — दोनों को साथ-साथ याद रखना ज़रूरी है, हिंदी से अलग तरीके से।",
    "fr": "Verbes au présent, singulier : la terminaison change selon la personne.\n\n<b>ich</b> → -e &nbsp; <b>du</b> → -st &nbsp; <b>er/sie/es</b> → -t\n\n<i>heißen :</i> ich heiße, du heißt, er/sie/es heißt\n<i>kommen :</i> ich komme, du kommst, er/sie/es kommt\n<i>sprechen :</i> ich spreche, du sprichst, er/sie/es spricht (changement de voyelle : e→i !)\n<i>sein</i> est irrégulier : ich bin, du bist, er/sie/es ist.\n\nDans une question avec mot interrogatif (W-Frage), le verbe est en 2e position : <i>Wie heißen Sie?</i> De même dans une phrase déclarative : <i>Ich heiße Laura.</i>\n\n<b>Attention :</b> en allemand, il faut mémoriser chaque terminaison comme un bloc."
  },
  "gram.l01.ex01.feedback": {
    "es": "'heißen' con 'ich' termina en -e: ich heiße. La terminación -st es solo para 'du'.",
    "de": "'heißen' mit 'ich' endet auf -e: ich heiße. Die Endung -st ist nur für 'du'.",
    "en": "'heißen' with 'ich' ends in -e: ich heiße. The ending -st is only for 'du'.",
    "tr": "'heißen' fiili 'ich' ile -e ile biter: ich heiße. -st eki sadece 'du' içindir.",
    "pl": "'heißen' z 'ich' kończy się na -e: ich heiße. Końcówka -st jest tylko dla 'du'.",
    "hi": "'ich' के साथ 'heißen' -e पर समाप्त होता है: ich heiße. -st अंत केवल 'du' के लिए है।",
    "fr": "« heißen » avec « ich » se termine par -e : ich heiße. La terminaison -st est uniquement pour « du »."
  },
  "gram.l01.ex02.feedback": {
    "es": "Bei 'du' hängst du immer -st an den Verbstamm: du kommst.",
    "de": "Bei 'du' hängst du immer -st an den Verbstamm: du kommst.",
    "en": "With 'du' you always add -st to the verb stem: du kommst.",
    "tr": "'du' ile fiil köküne her zaman -st eklersin: du kommst.",
    "pl": "Przy 'du' zawsze dodajesz -st do rdzenia czasownika: du kommst.",
    "hi": "'du' के साथ हमेशा क्रिया के मूल में -st जोड़ें: du kommst।",
    "fr": "Avec « du », on ajoute toujours -st au radical du verbe : du kommst."
  },
  "gram.l01.ex03.feedback": {
    "es": "'sprechen' ändert bei 'du' und 'er/sie/es' den Vokal e→i: du sprichst. Bei 'ich' bleibt es 'spreche'.",
    "de": "'sprechen' ändert bei 'du' und 'er/sie/es' den Vokal e→i: du sprichst. Bei 'ich' bleibt es 'spreche'.",
    "en": "'sprechen' changes the vowel e→i for 'du' and 'er/sie/es': du sprichst. For 'ich' it stays 'spreche'.",
    "tr": "'sprechen' fiili 'du' ve 'er/sie/es' ile e→i ünlü değişimi yapar: du sprichst. 'ich' ile 'spreche' kalır.",
    "pl": "'sprechen' zmienia samogłoskę e→i przy 'du' i 'er/sie/es': du sprichst. Przy 'ich' zostaje 'spreche'.",
    "hi": "'sprechen' 'du' और 'er/sie/es' के साथ स्वर e→i बदलता है: du sprichst। 'ich' के साथ यह 'spreche' रहता है।",
    "fr": "« sprechen » change la voyelle e→i pour « du » et « er/sie/es » : du sprichst. Pour « ich », cela reste « spreche »."
  },
  "gram.l01.ex04.feedback": {
    "es": "'sein' ist unregelmäßig: ich bin, du bist, er/sie/es ist. Du musst diese drei Formen einzeln auswendig lernen.",
    "de": "'sein' ist unregelmäßig: ich bin, du bist, er/sie/es ist. Du musst diese drei Formen einzeln auswendig lernen.",
    "en": "'sein' is irregular: ich bin, du bist, er/sie/es ist. You need to memorize these three forms individually.",
    "tr": "'sein' düzensizdir: ich bin, du bist, er/sie/es ist. Bu üç biçimi ayrı ayrı ezberlemelisin.",
    "pl": "'sein' jest nieregularny: ich bin, du bist, er/sie/es ist. Musisz nauczyć się tych trzech form osobno.",
    "hi": "'sein' अनियमित है: ich bin, du bist, er/sie/es ist। इन तीन रूपों को अलग-अलग याद करना ज़रूरी है।",
    "fr": "« sein » est irrégulier : ich bin, du bist, er/sie/es ist. Il faut apprendre ces trois formes par cœur."
  },
  "gram.l01.ex05.feedback": {
    "es": "In einer W-Frage steht zuerst das Fragewort, dann sofort das Verb: 'Wie' + 'heißen' + 'Sie?'.",
    "de": "In einer W-Frage steht zuerst das Fragewort, dann sofort das Verb: 'Wie' + 'heißen' + 'Sie?'.",
    "en": "In a W-question, the question word comes first, then immediately the verb: 'Wie' + 'heißen' + 'Sie?'.",
    "tr": "Bir W-Frage'de önce soru sözcüğü, hemen ardından fiil gelir: 'Wie' + 'heißen' + 'Sie?'.",
    "pl": "W pytaniu W-Frage najpierw jest zaimek pytający, zaraz potem czasownik: 'Wie' + 'heißen' + 'Sie?'.",
    "hi": "एक W-प्रश्न में पहले प्रश्न शब्द आता है, फिर तुरंत क्रिया: 'Wie' + 'heißen' + 'Sie?'।",
    "fr": "Dans une question en W-, le mot interrogatif vient en premier, suivi immédiatement du verbe : « Wie » + « heißen » + « Sie? »."
  },
  "gram.l01.ex06.feedback": {
    "es": "Im Aussagesatz steht das Subjekt zuerst, dann das Verb an zweiter Stelle: 'Ich' + 'komme' + 'aus Argentinien.'.",
    "de": "Im Aussagesatz steht das Subjekt zuerst, dann das Verb an zweiter Stelle: 'Ich' + 'komme' + 'aus Argentinien.'.",
    "en": "In a statement, the subject comes first, then the verb in second position: 'Ich' + 'komme' + 'aus Argentinien.'.",
    "tr": "Olumlu cümlede önce özne, sonra ikinci sırada fiil gelir: 'Ich' + 'komme' + 'aus Argentinien.'.",
    "pl": "W zdaniu twierdzącym najpierw jest podmiot, potem czasownik na drugim miejscu: 'Ich' + 'komme' + 'aus Argentinien.'.",
    "hi": "कथन वाक्य में पहले कर्ता आता है, फिर दूसरे स्थान पर क्रिया: 'Ich' + 'komme' + 'aus Argentinien.'।",
    "fr": "Dans une phrase déclarative, le sujet vient en premier, puis le verbe en deuxième position : « Ich » + « komme » + « aus Argentinien. »."
  },
  "telc.hoeren.lead": {
    "es": "Los mismos 10 diálogos que en Goethe A1 Hören, en otro orden. telc Deutsch A1 evalúa la comprensión auditiva con el mismo tipo de ejercicio (diálogo + pregunta de opción múltiple).",
    "de": "Die gleichen 10 Dialoge wie bei Goethe A1 Hören, in anderer Reihenfolge. telc Deutsch A1 prüft das Hörverstehen mit dem gleichen Übungstyp (Dialog + Multiple-Choice-Frage).",
    "en": "The same 10 dialogues as in Goethe A1 Hören, in a different order. telc Deutsch A1 tests listening comprehension with the same exercise type (dialogue + multiple-choice question).",
    "tr": "Goethe A1 Hören'deki ile aynı 10 diyalog, farklı sırayla. telc Deutsch A1 dinleme becerisini aynı alıştırma türüyle (diyalog + çoktan seçmeli soru) ölçer.",
    "pl": "Te same 10 dialogów co w Goethe A1 Hören, w innej kolejności. telc Deutsch A1 sprawdza rozumienie ze słuchu tym samym typem ćwiczenia (dialog + pytanie wielokrotnego wyboru).",
    "hi": "Goethe A1 Hören जैसे ही 10 संवाद, अलग क्रम में। telc Deutsch A1 सुनने की समझ को उसी अभ्यास प्रकार (संवाद + बहुविकल्पीय प्रश्न) से जांचता है।",
    "fr": "Les mêmes 10 dialogues que dans Goethe A1 Hören, dans un ordre différent. telc Deutsch A1 teste la compréhension orale avec le même format (dialogue + question à choix multiple)."
  },
  "telc.lesen.lead": {
    "es": "Los mismos 75 ejercicios que en Goethe A1 Lesen (correos, anuncios, carteles), en otro orden dentro de cada Teil. Mismo nivel A1.",
    "de": "Die gleichen 75 Übungen wie bei Goethe A1 Lesen (E-Mails, Anzeigen, Aushänge), in anderer Reihenfolge innerhalb jedes Teils. Gleiches Niveau A1.",
    "en": "The same 75 exercises as in Goethe A1 Lesen (emails, ads, signs), in a different order within each Teil. Same level A1.",
    "tr": "Goethe A1 Lesen'deki ile aynı 75 alıştırma (e-postalar, ilanlar, tabelalar), her Teil içinde farklı sırayla. Aynı A1 seviyesi.",
    "pl": "Te same 75 ćwiczeń co w Goethe A1 Lesen (e-maile, ogłoszenia, tablice), w innej kolejności w każdym Teil. Ten sam poziom A1.",
    "hi": "Goethe A1 Lesen जैसे ही 75 अभ्यास (ईमेल, विज्ञापन, बोर्ड), हर Teil में अलग क्रम में। वही A1 स्तर।",
    "fr": "Les mêmes 75 exercices que dans Goethe A1 Lesen (e-mails, annonces, panneaux), dans un ordre différent dans chaque partie. Même niveau A1."
  },
  "telc.schreiben.lead": {
    "es": "Los mismos 70 ejercicios que en Goethe A1 Schreiben (formulario + e-mail), en otro orden. Mismo nivel A1.",
    "de": "Die gleichen 70 Übungen wie bei Goethe A1 Schreiben (Formular + E-Mail), in anderer Reihenfolge. Gleiches Niveau A1.",
    "en": "The same 70 exercises as in Goethe A1 Schreiben (form + email), in a different order. Same level A1.",
    "tr": "Goethe A1 Schreiben'deki ile aynı 70 alıştırma (form + e-posta), farklı sırayla. Aynı A1 seviyesi.",
    "pl": "Te same 70 ćwiczeń co w Goethe A1 Schreiben (formularz + e-mail), w innej kolejności. Ten sam poziom A1.",
    "hi": "Goethe A1 Schreiben जैसे ही 70 अभ्यास (फ़ॉर्म + ईमेल), अलग क्रम में। वही A1 स्तर।",
    "fr": "Les mêmes 70 exercices que dans Goethe A1 Schreiben (formulaire + e-mail), dans un ordre différent. Même niveau A1."
  },
  "telc.sprechen.lead": {
    "es": "Los mismos 304 ejercicios que en Goethe A1 Sprechen (presentación, Wortkarten, Bitte formulieren), en otro orden. Mismo nivel A1.",
    "de": "Die gleichen 304 Übungen wie bei Goethe A1 Sprechen (Vorstellung, Wortkarten, Bitte formulieren), in anderer Reihenfolge. Gleiches Niveau A1.",
    "en": "The same 304 exercises as in Goethe A1 Sprechen (introduction, word cards, Bitte formulieren), in a different order. Same level A1.",
    "tr": "Goethe A1 Sprechen'deki ile aynı 304 alıştırma (kendini tanıtma, kelime kartları, Bitte formulieren), farklı sırayla. Aynı A1 seviyesi.",
    "pl": "Te same 304 ćwiczenia co w Goethe A1 Sprechen (przedstawienie się, karty słowne, Bitte formulieren), w innej kolejności. Ten sam poziom A1.",
    "hi": "Goethe A1 Sprechen जैसे ही 304 अभ्यास (परिचय, शब्द कार्ड, Bitte formulieren), अलग क्रम में। वही A1 स्तर।",
    "fr": "Les mêmes 304 exercices que dans Goethe A1 Sprechen (présentation, cartes-mots, Bitte formulieren), dans un ordre différent. Même niveau A1."
  },
  "telc.grammatik.lead": {
    "es": "La misma Lektion 1 (Guten Tag) que en Goethe A1 Grammatik, con los ejercicios en otro orden. Basado en Schritte Plus Neu A1.1.",
    "de": "Die gleiche Lektion 1 (Guten Tag) wie bei Goethe A1 Grammatik, mit den Übungen in anderer Reihenfolge. Basierend auf Schritte Plus Neu A1.1.",
    "en": "The same Lektion 1 (Guten Tag) as in Goethe A1 Grammatik, with the exercises in a different order. Based on Schritte Plus Neu A1.1.",
    "tr": "Goethe A1 Grammatik'teki ile aynı Lektion 1 (Guten Tag), alıştırmalar farklı sırayla. Schritte Plus Neu A1.1'e dayanmaktadır.",
    "pl": "Ta sama Lektion 1 (Guten Tag) co w Goethe A1 Grammatik, z ćwiczeniami w innej kolejności. Na podstawie Schritte Plus Neu A1.1.",
    "hi": "Goethe A1 Grammatik जैसा ही Lektion 1 (Guten Tag), अभ्यास अलग क्रम में। Schritte Plus Neu A1.1 पर आधारित।",
    "fr": "La même Lektion 1 (Guten Tag) que dans Goethe A1 Grammatik, avec les exercices dans un ordre différent. Basé sur Schritte Plus Neu A1.1."
  },
  "nav.telc": {
    "es": "telc A1",
    "de": "telc A1",
    "en": "telc A1",
    "tr": "telc A1",
    "pl": "telc A1",
    "hi": "telc A1",
    "fr": "telc A1"
  },
  "telc.lead": {
    "es": "Los mismos 466 ejercicios que en Goethe A1, en otro orden dentro de cada Teil/Lektion — para quienes rinden específicamente el telc en vez del Goethe-Zertifikat.",
    "de": "Die gleichen 466 Übungen wie bei Goethe A1, in anderer Reihenfolge innerhalb jedes Teils/jeder Lektion — für alle, die speziell die telc-Prüfung statt des Goethe-Zertifikats ablegen.",
    "en": "The same 466 exercises as in Goethe A1, in a different order within each Teil/Lektion — for those specifically taking telc instead of the Goethe-Zertifikat.",
    "tr": "Goethe A1'deki ile aynı 466 alıştırma, her Teil/Lektion içinde farklı sırayla — Goethe-Zertifikat yerine özellikle telc sınavına girecekler için.",
    "pl": "Te same 466 ćwiczeń co w Goethe A1, w innej kolejności w każdym Teil/Lektion — dla tych, którzy zdają konkretnie telc zamiast Goethe-Zertifikat.",
    "hi": "Goethe A1 जैसे ही 466 अभ्यास, हर Teil/Lektion में अलग क्रम में — उनके लिए जो Goethe-Zertifikat के बजाय विशेष रूप से telc परीक्षा दे रहे हैं।",
    "fr": "Les mêmes 466 exercices que dans Goethe A1, dans un ordre différent dans chaque partie/leçon — pour ceux qui passent telc plutôt que le Goethe-Zertifikat."
  },
  "fide.aufgabe1.title": {
    "es": "Tarea 1 — Descripción de la situación",
    "de": "Aufgabe 1 — Situationsbeschreibung",
    "en": "Task 1 — Describing the situation",
    "tr": "Görev 1 — Durum tasviri",
    "pl": "Zadanie 1 — Opis sytuacji",
    "hi": "कार्य 1 — स्थिति का विवरण",
    "fr": "Tâche 1 — Décrire la situation"
  },
  "fide.aufgabe1.sub": {
    "es": "Describí en voz alta qué ves en las imágenes. No hay corrección automática: es un examen oral.",
    "de": "Beschreiben Sie laut, was Sie auf den Bildern sehen. Keine automatische Korrektur — es ist eine mündliche Prüfung.",
    "en": "Describe out loud what you see in the pictures. No automatic grading — this is an oral exam.",
    "tr": "Resimlerde ne gördüğünüzü sesli olarak anlatın. Otomatik değerlendirme yok — bu sözlü bir sınavdır.",
    "pl": "Opisz na głos, co widzisz na obrazkach. Brak automatycznej oceny — to egzamin ustny.",
    "hi": "चित्रों में जो देखते हैं उसे ज़ोर से बताइए। कोई स्वचालित सुधार नहीं — यह एक मौखिक परीक्षा है।",
    "fr": "Décrivez à voix haute ce que vous voyez sur les images. Pas de correction automatique — c'est un examen oral."
  },
  "fide.aufgabe2.title": {
    "es": "Tarea 2 — Interacción",
    "de": "Aufgabe 2 — Interaktion",
    "en": "Task 2 — Interaction",
    "tr": "Görev 2 — Etkileşim",
    "pl": "Zadanie 2 — Interakcja",
    "hi": "कार्य 2 — बातचीत",
    "fr": "Tâche 2 — Interaction"
  },
  "fide.aufgabe2.gate.text": {
    "es": "La Tarea 2 es un ejercicio aparte: consume 1 apertura extra de tu cupo diario. Abrila solo cuando estés listo para practicar.",
    "de": "Aufgabe 2 ist eine eigene Übung: Sie verbraucht 1 zusätzliche Öffnung Ihres Tageskontingents. Öffnen Sie sie erst, wenn Sie bereit sind.",
    "en": "Task 2 is a separate exercise: it uses up 1 extra opening of your daily quota. Only open it when you're ready to practice.",
    "tr": "Görev 2 ayrı bir alıştırmadır: günlük kotanızdan 1 ek açılış harcar. Sadece pratik yapmaya hazır olduğunuzda açın.",
    "pl": "Zadanie 2 to osobne ćwiczenie: zużywa 1 dodatkowe otwarcie Twojego dziennego limitu. Otwórz je dopiero, gdy będziesz gotowy.",
    "hi": "कार्य 2 एक अलग अभ्यास है: यह आपके दैनिक कोटे का 1 अतिरिक्त उपयोग करता है। इसे तभी खोलें जब आप अभ्यास के लिए तैयार हों।",
    "fr": "La tâche 2 est un exercice séparé : elle consomme 1 ouverture supplémentaire de votre quota quotidien. N'ouvrez-la que lorsque vous êtes prêt(e)."
  },
  "fide.aufgabe2.gate.button": {
    "es": "Mostrar Tarea 2 (1 apertura)",
    "de": "Aufgabe 2 anzeigen (1 Öffnung)",
    "en": "Show Task 2 (1 opening)",
    "tr": "Görev 2'yi göster (1 açılış)",
    "pl": "Pokaż Zadanie 2 (1 otwarcie)",
    "hi": "कार्य 2 दिखाएँ (1 उपयोग)",
    "fr": "Afficher la tâche 2 (1 ouverture)"
  },
  "fide.aufgabe2.context": {
    "es": "El examinador/la examinadora describe la situación y después juega el papel de la otra persona:",
    "de": "Der Prüfer / die Prüferin beschreibt die Situation und spielt danach die andere Person:",
    "en": "The examiner describes the situation and then plays the other person:",
    "tr": "Sınav görevlisi durumu tanımlar ve ardından diğer kişiyi canlandırır:",
    "pl": "Egzaminator/egzaminatorka opisuje sytuację, a potem wciela się w drugą osobę:",
    "hi": "परीक्षक स्थिति का वर्णन करता है और फिर दूसरे व्यक्ति की भूमिका निभाता है:",
    "fr": "L'examinateur décrit la situation puis joue l'autre personne :"
  },
  "fide.image.missing": {
    "es": "Falta la imagen de este test — la vamos a agregar pronto.",
    "de": "Für diesen Test fehlt noch das Bild — wird bald ergänzt.",
    "en": "The image for this test is still missing — will be added soon.",
    "tr": "Bu test için görsel henüz eksik — yakında eklenecek.",
    "pl": "Brakuje jeszcze obrazka do tego testu — zostanie wkrótce dodany.",
    "hi": "इस टेस्ट की तस्वीर अभी बाकी है — जल्द ही जोड़ी जाएगी।",
    "fr": "L'image de ce test manque encore — elle sera ajoutée bientôt."
  },
  "fide.aufgabe3.title": {
    "es": "Tarea 3 — Conversación",
    "de": "Aufgabe 3 — Gespräch",
    "en": "Task 3 — Conversation",
    "tr": "Görev 3 — Sohbet",
    "pl": "Zadanie 3 — Rozmowa",
    "hi": "कार्य 3 — बातचीत",
    "fr": "Tâche 3 — Conversation"
  },
  "fide.aufgabe2.gate.text.a2": {
    "es": "La Tarea 2 (Telefonat) es un ejercicio aparte: consume 1 apertura extra de tu cupo diario.",
    "de": "Aufgabe 2 (Telefonat) ist eine eigene Übung: Sie verbraucht 1 zusätzliche Öffnung Ihres Tageskontingents.",
    "en": "Task 2 (phone call) is a separate exercise: it uses up 1 extra opening of your daily quota.",
    "tr": "Görev 2 (telefon görüşmesi) ayrı bir alıştırmadır: günlük kotanızdan 1 ek açılış harcar.",
    "pl": "Zadanie 2 (rozmowa telefoniczna) to osobne ćwiczenie: zużywa 1 dodatkowe otwarcie limitu dziennego.",
    "hi": "कार्य 2 (फ़ोन कॉल) एक अलग अभ्यास है: यह आपके दैनिक कोटे का 1 अतिरिक्त उपयोग करता है।",
    "fr": "La tâche 2 (appel téléphonique) est un exercice séparé : elle consomme 1 ouverture supplémentaire de votre quota quotidien."
  },
  "fide.aufgabe3.gate.text": {
    "es": "La Tarea 3 (Gespräch) es otro ejercicio aparte: consume 1 apertura extra más de tu cupo diario.",
    "de": "Aufgabe 3 (Gespräch) ist eine weitere eigene Übung: Sie verbraucht noch 1 zusätzliche Öffnung Ihres Tageskontingents.",
    "en": "Task 3 (conversation) is another separate exercise: it uses up 1 more extra opening of your daily quota.",
    "tr": "Görev 3 (sohbet) ayrı bir alıştırmadır: günlük kotanızdan 1 ek açılış daha harcar.",
    "pl": "Zadanie 3 (rozmowa) to kolejne osobne ćwiczenie: zużywa jeszcze 1 dodatkowe otwarcie limitu.",
    "hi": "कार्य 3 (बातचीत) एक और अलग अभ्यास है: यह आपके दैनिक कोटे का 1 और अतिरिक्त उपयोग करता है।",
    "fr": "La tâche 3 (conversation) est un autre exercice séparé : elle consomme encore 1 ouverture supplémentaire de votre quota quotidien."
  },
  "fide.aufgabe3.gate.button": {
    "es": "Mostrar Tarea 3 (1 apertura)",
    "de": "Aufgabe 3 anzeigen (1 Öffnung)",
    "en": "Show Task 3 (1 opening)",
    "tr": "Görev 3'ü göster (1 açılış)",
    "pl": "Pokaż Zadanie 3 (1 otwarcie)",
    "hi": "कार्य 3 दिखाएँ (1 उपयोग)",
    "fr": "Afficher la tâche 3 (1 ouverture)"
  },
  "fide.aufgabe2.telefonat.context": {
    "es": "El examinador/la examinadora describe la situación y le pide que simule la llamada:",
    "de": "Der Prüfer / die Prüferin beschreibt die Situation und bittet Sie, das Telefonat zu simulieren:",
    "en": "The examiner describes the situation and asks you to simulate the phone call:",
    "tr": "Sınav görevlisi durumu tanımlar ve telefon görüşmesini canlandırmanızı ister:",
    "pl": "Egzaminator/egzaminatorka opisuje sytuację i prosi o symulację rozmowy telefonicznej:",
    "hi": "परीक्षक स्थिति का वर्णन करता है और आपसे फ़ोन कॉल का अभिनय करने को कहता है:",
    "fr": "L'examinateur décrit la situation et vous demande de simuler l'appel téléphonique :"
  },
  "fide.aufgabe3.context": {
    "es": "El examinador/la examinadora abre una charla libre sobre el tema:",
    "de": "Der Prüfer / die Prüferin eröffnet ein freies Gespräch zum Thema:",
    "en": "The examiner opens a free conversation on the topic:",
    "tr": "Sınav görevlisi konu hakkında serbest bir sohbet başlatır:",
    "pl": "Egzaminator/egzaminatorka rozpoczyna swobodną rozmowę na temat:",
    "hi": "परीक्षक विषय पर एक खुली बातचीत शुरू करता है:",
    "fr": "L'examinateur ouvre une conversation libre sur le thème :"
  },
  "fide.b1.title": {
    "es": "Gespräch — elegí un tema",
    "de": "Gespräch — wählen Sie ein Thema",
    "en": "Conversation — choose a topic",
    "tr": "Sohbet — bir konu seçin",
    "pl": "Rozmowa — wybierz temat",
    "hi": "बातचीत — एक विषय चुनें",
    "fr": "Conversation — choisir un thème"
  },
  "fide.b1.sub": {
    "es": "El examinador/la examinadora ofrece dos temas; elegís uno y hablás sobre él respondiendo 4 preguntas (experiencia, proceso, pros/contras, situación hipotética). Sin corrección automática.",
    "de": "Der Prüfer / die Prüferin bietet zwei Themen an; Sie wählen eines und sprechen darüber anhand von 4 Fragen (Erfahrung, Ablauf, Vor-/Nachteile, hypothetische Situation). Keine automatische Korrektur.",
    "en": "The examiner offers two topics; you choose one and speak about it using 4 questions (experience, process, pros/cons, hypothetical situation). No automatic grading.",
    "tr": "Sınav görevlisi iki konu sunar; birini seçip 4 soru üzerinden konuşursunuz (deneyim, süreç, artı/eksi, varsayımsal durum). Otomatik değerlendirme yok.",
    "pl": "Egzaminator/egzaminatorka proponuje dwa tematy; wybierasz jeden i mówisz o nim odpowiadając na 4 pytania (doświadczenie, proces, plusy/minusy, sytuacja hipotetyczna). Brak automatycznej oceny.",
    "hi": "परीक्षक दो विषय देता है; आप एक चुनकर 4 प्रश्नों के ज़रिए बात करते हैं (अनुभव, प्रक्रिया, फ़ायदे/नुकसान, काल्पनिक स्थिति)। कोई स्वचालित सुधार नहीं।",
    "fr": "L'examinateur propose deux thèmes ; vous en choisissez un et parlez à partir de 4 questions (expérience, déroulement, avantages/inconvénients, situation hypothétique). Pas de correction automatique."
  },
  "eng.sbsent": {
    "es": "Frases a–{z}: cada frase solo se puede usar una vez; dos frases no encajan en ningún hueco.",
    "de": "Sätze a–{z}: Jeder Satz passt nur einmal; zwei Sätze passen in keine Lücke.",
    "en": "Sentences a–{z}: each sentence can only be used once; two sentences do not fit any gap.",
    "tr": "a–{z} cümleleri: her cümle yalnızca bir kez kullanılabilir; iki cümle hiçbir boşluğa uymaz.",
    "pl": "Zdania a–{z}: każde zdanie pasuje tylko raz; dwa zdania nie pasują do żadnej luki.",
    "hi": "वाक्य a–{z}: हर वाक्य केवल एक बार इस्तेमाल हो सकता है; दो वाक्य किसी भी रिक्ति में फिट नहीं बैठते।",
    "fr": "Phrases a–{z} : chaque phrase ne peut être utilisée qu'une fois ; deux phrases ne conviennent à aucun trou."
  },
  "eng.sbsentdup": {
    "es": "Una frase está usada más de una vez.",
    "de": "Ein Satz wird mehrfach verwendet.",
    "en": "A sentence is used more than once.",
    "tr": "Bir cümle birden fazla kez kullanılmış.",
    "pl": "Jedno zdanie użyto więcej niż raz.",
    "hi": "एक वाक्य एक से अधिक बार इस्तेमाल हुआ है।",
    "fr": "Une phrase est utilisée plus d'une fois."
  },
  "eng.sbsentempty": {
    "es": "✓ Todas las frases de la lista fueron asignadas.",
    "de": "✓ Alle Sätze aus der Liste wurden eingesetzt.",
    "en": "✓ All sentences from the list have been placed.",
    "tr": "✓ Listedeki tüm cümleler yerleştirildi.",
    "pl": "✓ Wszystkie zdania z listy zostały przypisane.",
    "hi": "✓ सूची के सभी वाक्य रख दिए गए हैं।",
    "fr": "✓ Toutes les phrases de la liste ont été placées."
  },
  "eng.huecos": {
    "es": "Acertaste <b>{c} de {t}</b> huecos ({p}%).",
    "de": "Du hast <b>{c} von {t}</b> Lücken richtig gelöst ({p} %).",
    "en": "You got <b>{c} of {t}</b> gaps right ({p}%).",
    "tr": "<b>{t} boşluğun {c}</b> tanesini doğru yaptın (%{p}).",
    "pl": "Poprawnie wypełniłeś <b>{c} z {t}</b> luk ({p}%).",
    "hi": "आपने <b>{t} में से {c}</b> रिक्त स्थान सही भरे ({p}%)।",
    "fr": "Vous avez réussi <b>{c} trous sur {t}</b> ({p}%)."
  },
  "eng.sbbank": {
    "es": "Palabras a–{z}: cada palabra solo se puede usar una vez.",
    "de": "Wörter a–{z}: Jedes Wort passt nur einmal.",
    "en": "Words a–{z}: each word can only be used once.",
    "tr": "a–{z} sözcükleri: her sözcük yalnızca bir kez kullanılabilir.",
    "pl": "Słowa a–{z}: każde słowo pasuje tylko raz.",
    "hi": "शब्द a–{z}: हर शब्द केवल एक बार इस्तेमाल हो सकता है।",
    "fr": "Mots a–{z} : chaque mot ne peut être utilisé qu'une fois."
  },
  "eng.sbbankempty": {
    "es": "✓ Todas las palabras de la lista fueron asignadas.",
    "de": "✓ Alle Wörter aus der Liste wurden eingesetzt.",
    "en": "✓ Alle Wörter aus der Liste wurden eingesetzt.",
    "tr": "✓ Listedeki tüm sözcükler yerleştirildi.",
    "pl": "✓ Wszystkie słowa z listy zostały przypisane.",
    "hi": "✓ सूची के सभी शब्द रख दिए गए हैं।",
    "fr": "✓ Tous les mots de la liste ont été placés."
  },
  "eng.sbhint": {
    "es": "Pasá el mouse por un hueco o tocalo para elegir la respuesta.",
    "de": "Fahre mit der Maus über eine Lücke oder tippe darauf, um die Antwort zu wählen.",
    "en": "Hover over a gap or tap it to choose the answer.",
    "tr": "Cevabı seçmek için boşluğun üzerine gel veya dokun.",
    "pl": "Najedź na lukę lub dotknij jej, aby wybrać odpowiedź.",
    "hi": "उत्तर चुनने के लिए खाली जगह पर कर्सर ले जाएँ या उस पर टैप करें।",
    "fr": "Survolez un trou ou appuyez dessus pour choisir la réponse."
  },
  "eng.sbdup": {
    "es": "Una palabra está usada más de una vez.",
    "de": "Ein Wort wird mehrfach verwendet.",
    "en": "A word is used more than once.",
    "tr": "Bir sözcük birden fazla kez kullanılmış.",
    "pl": "Jedno słowo użyto więcej niż raz.",
    "hi": "एक शब्द एक से अधिक बार इस्तेमाल हुआ है।",
    "fr": "Un mot est utilisé plus d'une fois."
  },
  "eng.explicaciones": {
    "es": "Explicaciones",
    "de": "Erklärungen",
    "en": "Explanations",
    "tr": "Açıklamalar",
    "pl": "Wyjaśnienia",
    "hi": "स्पष्टीकरण",
    "fr": "Explications"
  },
  "eng.puntosincluir": {
    "es": "Puntos que hay que incluir",
    "de": "Diese Punkte müssen vorkommen",
    "en": "Points you must include",
    "tr": "Mutlaka yer vermen gereken noktalar",
    "pl": "Punkty, które trzeba uwzględnić",
    "hi": "जिन बिंदुओं को शामिल करना है",
    "fr": "Points à inclure obligatoirement"
  },
  "eng.escribiintento": {
    "es": "Escribí tu intento y después mirá la solución",
    "de": "Schreibe deinen Versuch und sieh dir dann die Lösung an",
    "en": "Write your attempt, then look at the solution",
    "tr": "Önce denemeni yaz, sonra çözüme bak",
    "pl": "Napisz swoją próbę, a potem zobacz rozwiązanie",
    "hi": "पहले अपना प्रयास लिखो, फिर समाधान देखो",
    "fr": "Rédigez votre essai, puis comparez avec la solution"
  },
  "oif2.hint.s1": {
    "es": "Presentate usando TODAS las palabras de la tarjeta. En las palabras azules hacele además una pregunta al examinador.",
    "de": "Stell dich mit ALLEN Impulswörtern der Karte vor. Bei den blauen Wörtern stellst du dem Prüfer auch eine Frage.",
    "en": "Introduce yourself using ALL the prompt words on the card. For the blue words, also ask the examiner a question.",
    "tr": "Karttaki TÜM ipucu sözcüklerini kullanarak kendini tanıt. Mavi sözcüklerde sınav görevlisine ayrıca bir soru sor.",
    "pl": "Przedstaw się, używając WSZYSTKICH słów z karty. Przy niebieskich słowach zadaj egzaminatorowi także pytanie.",
    "hi": "कार्ड के सभी संकेत-शब्दों का उपयोग करके अपना परिचय दें। नीले शब्दों पर परीक्षक से एक सवाल भी पूछें।",
    "fr": "Présentez-vous en utilisant TOUS les mots-clés de la carte. Pour les mots en bleu, posez aussi une question à l'examinateur."
  },
  "oif2.hint.s2a": {
    "es": "Decí brevemente qué situación es y qué hacen las personas. No hace falta describir todo.",
    "de": "Sag kurz, welche Situation das ist und was die Personen machen. Du musst nicht alles beschreiben.",
    "en": "Say briefly what situation this is and what the people are doing. You do not have to describe everything.",
    "tr": "Bunun nasıl bir durum olduğunu ve kişilerin ne yaptığını kısaca söyle. Her şeyi anlatman gerekmez.",
    "pl": "Powiedz krótko, co to za sytuacja i co robią osoby. Nie musisz opisywać wszystkiego.",
    "hi": "संक्षेप में बताएँ कि यह कौन-सी स्थिति है और लोग क्या कर रहे हैं। सब कुछ बताना ज़रूरी नहीं है।",
    "fr": "Dites brièvement quelle est la situation et ce que font les personnes. Vous n'avez pas à tout décrire."
  },
  "oif2.hint.dialog": {
    "es": "Imaginá que estás en esta situación. Hacele al examinador al menos DOS preguntas; las tarjetas de situación te ayudan a empezar.",
    "de": "Stell dir vor, du bist in dieser Situation. Stell dem Prüfer mindestens ZWEI Fragen; die Situationskärtchen helfen dir beim Anfang.",
    "en": "Imagine you are in this situation. Ask the examiner at least TWO questions; the situation cards help you start.",
    "tr": "Bu durumda olduğunu hayal et. Sınav görevlisine en az İKİ soru sor; durum kartları başlamana yardım eder.",
    "pl": "Wyobraź sobie, że jesteś w tej sytuacji. Zadaj egzaminatorowi co najmniej DWA pytania; karty sytuacyjne pomogą ci zacząć.",
    "hi": "कल्पना करें कि आप इसी स्थिति में हैं। परीक्षक से कम-से-कम दो सवाल पूछें; स्थिति-कार्ड शुरुआत में मदद करते हैं।",
    "fr": "Imaginez que vous êtes dans cette situation. Posez au moins DEUX questions à l'examinateur ; les cartes de situation vous aident à démarrer."
  },
  "oif2.hint.s2b": {
    "es": "Contá tu propia situación sobre este tema. Podés usar las palabras de los globos, pero no es obligatorio.",
    "de": "Erzähl von deiner eigenen Situation zu diesem Thema. Du kannst die Wörter in den Sprechblasen nutzen, musst aber nicht.",
    "en": "Talk about your own situation on this topic. You may use the words in the speech bubbles, but you do not have to.",
    "tr": "Bu konuda kendi durumunu anlat. Konuşma balonlarındaki sözcükleri kullanabilirsin ama zorunda değilsin.",
    "pl": "Opowiedz o własnej sytuacji w tym temacie. Możesz użyć słów z dymków, ale nie musisz.",
    "hi": "इस विषय पर अपनी स्थिति के बारे में बताएँ। आप बुलबुलों के शब्द इस्तेमाल कर सकते हैं, पर ज़रूरी नहीं।",
    "fr": "Parlez de votre propre situation sur ce thème. Vous pouvez utiliser les mots des bulles, mais ce n'est pas obligatoire."
  },
  "oif2.practica": {
    "es": "Practicá en voz alta antes de marcar",
    "de": "Übe laut, bevor du markierst",
    "en": "Practise out loud before you mark it",
    "tr": "İşaretlemeden önce sesli çalış",
    "pl": "Poćwicz na głos, zanim zaznaczysz",
    "hi": "चिह्नित करने से पहले ज़ोर से अभ्यास करें",
    "fr": "Entraînez-vous à voix haute avant de cocher"
  },
  "oif2.bien": {
    "es": "¡Bien! Repetí en voz alta las veces que quieras.",
    "de": "Gut! Wiederhole laut, so oft du willst.",
    "en": "Well done! Repeat out loud as often as you like.",
    "tr": "Aferin! İstediğin kadar sesli tekrar et.",
    "pl": "Dobrze! Powtarzaj na głos, ile chcesz.",
    "hi": "बहुत बढ़िया! जितनी बार चाहें ज़ोर से दोहराएँ।",
    "fr": "Bravo ! Répétez à voix haute autant de fois que vous voulez."
  },
  "oesd.ok1b": {
    "es": "¡Muy bien! Repetilo con otros temas o pasá al siguiente ejercicio.",
    "de": "Sehr gut! Wiederhole es mit anderen Themen oder gehe zur nächsten Übung.",
    "en": "Very good! Repeat it with other topics or move on to the next exercise.",
    "tr": "Çok iyi! Başka konularla tekrar et ya da sonraki alıştırmaya geç.",
    "pl": "Bardzo dobrze! Powtórz z innymi tematami albo przejdź do następnego ćwiczenia.",
    "hi": "बहुत अच्छा! इसे अन्य विषयों के साथ दोहराओ या अगले अभ्यास पर जाओ।",
    "fr": "Très bien ! Répétez avec d'autres thèmes ou passez à l'exercice suivant."
  },
  "oesd.no1b": {
    "es": "Sin problema — repasá los ejemplos y volvé a intentarlo con otros temas.",
    "de": "Kein Problem — wiederhole die Beispiele und versuche es mit anderen Themen noch einmal.",
    "en": "No problem — review the examples, then try again with other topics.",
    "tr": "Sorun değil — örnekleri tekrar et, sonra başka konularla yeniden dene.",
    "pl": "Nic nie szkodzi — powtórz przykłady, a potem spróbuj ponownie z innymi tematami.",
    "hi": "कोई बात नहीं — उदाहरण दोहराओ, फिर अन्य विषयों के साथ दोबारा कोशिश करो।",
    "fr": "Pas de problème — relisez les exemples, puis réessayez avec d'autres thèmes."
  },
  "oesd.hint.plan": {
    "es": "Preparate 10 minutos mirando las preguntas y las ideas. Después hablá con tu compañero/a: hacé propuestas, reaccioná a las suyas y decidan juntos. Las ideas son solo una ayuda; podés elegir otras.",
    "de": "Bereite dich 10 Minuten vor und sieh dir die Fragen und Ideen an. Besprich dann alles mit deinem Partner: Mach Vorschläge, reagiere auf seine Vorschläge und entscheidet gemeinsam. Die Ideen sind nur eine Hilfe; du kannst auch andere wählen.",
    "en": "Prepare for 10 minutes by looking at the questions and ideas. Then discuss everything with your partner: make suggestions, react to theirs and decide together. The ideas are only a help; you can choose others.",
    "tr": "Sorulara ve fikirlere bakarak 10 dakika hazırlan. Sonra her şeyi partnerinle konuş: öneriler sun, onun önerilerine tepki ver ve birlikte karar verin. Fikirler yalnızca yardımdır; başkalarını da seçebilirsin.",
    "pl": "Przygotuj się przez 10 minut, patrząc na pytania i pomysły. Potem omów wszystko z partnerem: zgłaszaj propozycje, reaguj na jego propozycje i decydujcie razem. Pomysły to tylko pomoc; możesz wybrać inne.",
    "hi": "सवालों और विचारों को देखकर 10 मिनट तैयारी करें। फिर अपने साथी के साथ सब कुछ तय करें: सुझाव दें, उनके सुझावों पर प्रतिक्रिया दें और मिलकर निर्णय लें। विचार सिर्फ़ मदद हैं; आप दूसरे भी चुन सकते हैं।",
    "fr": "Préparez-vous pendant 10 minutes en regardant les questions et les idées. Ensuite, discutez de tout avec votre partenaire : faites des propositions, réagissez aux siennes et décidez ensemble."
  },
  "telcb1.ok1": {
    "es": "¡Muy bien! Probá ahora con otra persona de ejemplo: cambiá las respuestas por las tuyas y hacé también preguntas a tu compañero/a.",
    "de": "Sehr gut! Versuche es noch einmal mit einer anderen Beispielperson: Ersetze die Antworten durch deine eigenen und stelle deiner Partnerin oder deinem Partner auch Fragen.",
    "en": "Very good! Try again with another example person: replace the answers with your own and ask your partner questions too.",
    "tr": "Çok iyi! Şimdi başka bir örnek kişiyle dene: cevapları kendi cevaplarınla değiştir ve partnerine de sorular sor.",
    "pl": "Bardzo dobrze! Spróbuj jeszcze raz z inną osobą z przykładu: zastąp odpowiedzi własnymi i zadawaj też pytania partnerowi.",
    "hi": "बहुत बढ़िया! अब किसी दूसरे उदाहरण-व्यक्ति के साथ कोशिश करें: जवाबों की जगह अपने जवाब रखें और अपने साथी से भी सवाल पूछें।",
    "fr": "Très bien ! Réessayez avec une autre personne exemple : remplacez les réponses par les vôtres et posez aussi des questions à votre partenaire."
  },
  "telcb1.no1": {
    "es": "Sin problema — leé otra vez los ejemplos y los Redemittel, y volvé a intentarlo hablando en voz alta con tus propias respuestas.",
    "de": "Kein Problem — lies die Beispiele und die Redemittel noch einmal und versuche es danach laut mit deinen eigenen Antworten.",
    "en": "No problem — read the examples and the phrases again, then try again out loud with your own answers.",
    "tr": "Sorun değil — örnekleri ve kalıpları tekrar oku, sonra kendi cevaplarınla yüksek sesle tekrar dene.",
    "pl": "Nie szkodzi — przeczytaj jeszcze raz przykłady i zwroty, a potem spróbuj na głos z własnymi odpowiedziami.",
    "hi": "कोई बात नहीं — उदाहरण और वाक्यांश फिर पढ़ें, फिर अपने जवाबों के साथ ज़ोर से दोबारा कोशिश करें।",
    "fr": "Pas de problème — relisez les exemples et les tournures, puis réessayez à voix haute avec vos propres réponses."
  },
  "telcb1.hint.thema": {
    "es": "Teil 2 dura unos 6 minutos. Vos y tu compañero/a reciben una hoja cada uno sobre el mismo tema, pero con opiniones distintas. Primero contás con tus propias palabras qué dice tu hoja (¡no la leas en voz alta!), después informa tu compañero/a. Luego conversan sobre el tema: da tu opinión, justificala y contá tus propias experiencias. En el examen real no ves la hoja del otro; acá podés mostrarla después de tu informe.",
    "de": "Teil 2 dauert ca. 6 Minuten. Du und deine Partnerin / dein Partner bekommt je ein Blatt zum gleichen Thema, aber mit verschiedenen Meinungen. Zuerst berichtest du mit eigenen Worten, was auf deinem Blatt steht (nicht vorlesen!), danach berichtet dein Partner. Dann unterhaltet ihr euch über das Thema: Sag deine Meinung, begründe sie und erzähle von eigenen Erfahrungen. In der echten Prüfung siehst du das Blatt der anderen Person nicht; hier kannst du es nach deinem Bericht aufdecken.",
    "en": "Teil 2 takes about 6 minutes. You and your partner each get a sheet on the same topic, but with different opinions. First you report in your own words what is on your sheet (do not read it out!), then your partner reports. Then you talk about the topic: give your opinion, give reasons and tell about your own experiences. In the real exam you do not see the other person’s sheet; here you can reveal it after your report.",
    "tr": "Teil 2 yaklaşık 6 dakika sürer. Sen ve partnerin aynı konuda, ama farklı görüşlerle birer kâğıt alırsınız. Önce kâğıdında ne yazdığını kendi sözlerinle anlatırsın (yüksek sesle okuma!), sonra partnerin anlatır. Ardından konu hakkında konuşursunuz: görüşünü söyle, gerekçelendir ve kendi deneyimlerinden anlat. Gerçek sınavda diğer kişinin kâğıdını görmezsin; burada raporundan sonra açabilirsin.",
    "pl": "Teil 2 trwa ok. 6 minut. Ty i partner dostajecie po kartce na ten sam temat, ale z różnymi opiniami. Najpierw własnymi słowami relacjonujesz, co jest na twojej kartce (nie czytaj jej na głos!), potem relacjonuje partner. Następnie rozmawiacie o temacie: powiedz swoją opinię, uzasadnij ją i opowiedz o własnych doświadczeniach. Na prawdziwym egzaminie nie widzisz kartki drugiej osoby; tutaj możesz ją odkryć po swojej relacji.",
    "hi": "Teil 2 लगभग 6 मिनट का होता है। आप और आपके साथी को एक ही विषय पर, पर अलग-अलग राय वाली एक-एक पर्ची मिलती है। पहले आप अपनी पर्ची में जो लिखा है उसे अपने शब्दों में बताते हैं (ज़ोर से पढ़ें नहीं!), फिर आपका साथी बताता है। उसके बाद आप विषय पर बात करते हैं: अपनी राय दें, कारण बताएँ और अपने अनुभव सुनाएँ। असली परीक्षा में आप दूसरे की पर्ची नहीं देखते; यहाँ आप अपने विवरण के बाद उसे खोल सकते हैं।",
    "fr": "Le Teil 2 dure environ 6 minutes. Vous et votre partenaire recevez chacun une fiche sur le même thème, avec des avis différents. Vous résumez d'abord votre fiche avec vos propres mots (ne lisez pas !), puis vous discutez ensemble en donnant votre avis et vos expériences."
  },
  "telcb2.hint.plan": {
    "es": "Unos 2½ minutos · Proponé ideas con motivos y acordá un plan común.",
    "de": "Circa 2½ Minuten · Ideen mit Begründung vorschlagen und gemeinsam planen.",
    "en": "About 2½ minutes · Suggest ideas with reasons and agree on a joint plan.",
    "tr": "Yaklaşık 2½ dakika · Gerekçeli fikirler öner ve ortak bir planda anlaş.",
    "pl": "Około 2½ minuty · Proponuj pomysły z uzasadnieniem i ustalcie wspólny plan.",
    "hi": "लगभग 2½ मिनट · कारण सहित विचार सुझाएँ और साझा योजना तय करें।",
    "fr": "Environ 2 min 30 · Proposez des idées avec des arguments et mettez-vous d'accord sur un plan commun."
  },
  "telcb1.hint.plan": {
    "es": "Imaginá que planeás algo con tu compañero/a. Primero decidí qué querés proponer y por qué, presentá tus ideas con una justificación, reaccioná a las de tu compañero/a y aclaren juntos qué hay que hacer y quién se encarga de qué (unos 6 minutos). En el examen real te preparás antes 20 minutos para las tres partes.",
    "de": "Du planst gemeinsam mit deinem Partner etwas. Entscheide zuerst, was du vorschlagen möchtest und warum, stelle deine Ideen mit Begründung vor, reagiere auf die Ideen deines Partners und klärt gemeinsam, was zu tun ist und wer welche Aufgabe übernimmt (ca. 6 Minuten). In der echten Prüfung bereitest du dich vorher 20 Minuten auf alle drei Teile vor.",
    "en": "You plan something together with your partner. First decide what you want to suggest and why, present your ideas with reasons, react to your partner’s ideas and clarify together what has to be done and who takes which task (about 6 minutes). In the real exam you prepare for 20 minutes beforehand for all three parts.",
    "tr": "Partnerinle birlikte bir şey planlıyorsun. Önce neyi önermek istediğine ve nedenine karar ver, fikirlerini gerekçeleriyle sun, partnerinin fikirlerine tepki ver ve birlikte neyin yapılması gerektiğini ve kimin hangi görevi üstleneceğini netleştirin (yaklaşık 6 dakika). Gerçek sınavda üç bölüm için önceden 20 dakika hazırlanırsın.",
    "pl": "Planujesz coś razem z partnerem. Najpierw zdecyduj, co chcesz zaproponować i dlaczego, przedstaw swoje pomysły z uzasadnieniem, zareaguj na pomysły partnera i wspólnie ustalcie, co trzeba zrobić i kto przejmie które zadanie (ok. 6 minut). Na prawdziwym egzaminie przygotowujesz się wcześniej przez 20 minut do wszystkich trzech części.",
    "hi": "आप अपने साथी के साथ मिलकर कुछ योजना बनाते हैं। पहले तय करें कि आप क्या सुझाना चाहते हैं और क्यों, अपने विचार कारण सहित रखें, साथी के विचारों पर प्रतिक्रिया दें और साथ मिलकर तय करें कि क्या करना है और कौन-सा काम कौन लेगा (लगभग 6 मिनट)। असली परीक्षा में आप तीनों भागों के लिए पहले 20 मिनट तैयारी करते हैं।",
    "fr": "Vous planifiez quelque chose ensemble avec votre partenaire : présentez vos idées avec des raisons, réagissez aux propositions de l'autre et décidez qui fait quoi (environ 6 minutes)."
  },
  "goetheb1.hint.plan": {
    "es": "Imaginá que planeás algo con tu compañero/a. Hablá de los 4 puntos, hacé propuestas, reaccioná a las suyas y decidan juntos (unos 3 minutos). En el examen real te preparás antes 15 minutos para las tres partes.",
    "de": "Du planst gemeinsam mit deinem Partner etwas. Sprich über die 4 Punkte, mach Vorschläge, reagiere auf seine Vorschläge und entscheidet gemeinsam (ca. 3 Minuten). In der echten Prüfung bereitest du dich vorher 15 Minuten auf alle drei Teile vor.",
    "en": "You plan something together with your partner. Talk about the 4 points, make suggestions, react to theirs and decide together (about 3 minutes). In the real exam you prepare for 15 minutes beforehand for all three parts.",
    "tr": "Partnerinle birlikte bir şey planlıyorsun. 4 noktayı konuş, öneriler sun, onun önerilerine tepki ver ve birlikte karar verin (yaklaşık 3 dakika). Gerçek sınavda önce üç bölüm için 15 dakika hazırlanırsın.",
    "pl": "Planujesz coś razem z partnerem. Omów 4 punkty, zgłaszaj propozycje, reaguj na jego propozycje i decydujcie razem (ok. 3 minuty). Na prawdziwym egzaminie wcześniej przygotowujesz się 15 minut do wszystkich trzech części.",
    "hi": "आप अपने साथी के साथ मिलकर कुछ योजना बनाते हैं। 4 बिंदुओं पर बात करें, सुझाव दें, उनके सुझावों पर प्रतिक्रिया दें और मिलकर तय करें (लगभग 3 मिनट)। असली परीक्षा में आप पहले तीनों भागों के लिए 15 मिनट तैयारी करते हैं।",
    "fr": "Vous planifiez quelque chose ensemble avec votre partenaire. Parlez des 4 points, faites des propositions, réagissez et décidez ensemble (environ 3 minutes)."
  },
  "goetheb1.hint.praes": {
    "es": "Elegí UNO de los dos temas y presentalo en unos 3 minutos con las 5 diapositivas. Anotá solo palabras clave (no frases enteras), pensá en una introducción y un cierre y no leas todo de las notas. Después sigue el Teil 3 (comentario y pregunta).",
    "de": "Wähle EINES der beiden Themen und präsentiere es in ca. 3 Minuten anhand der 5 Folien. Notiere nur Stichwörter (keine ganzen Sätze), denke an Einleitung und Schluss und lies nicht alles von den Notizen ab. Danach folgt Teil 3 (Rückmeldung und Frage).",
    "en": "Choose ONE of the two topics and present it in about 3 minutes using the 5 slides. Write only keywords (not whole sentences), think of an introduction and a conclusion and do not read everything from your notes. Teil 3 (feedback and question) follows.",
    "tr": "İki konudan BİRİNİ seç ve 5 slayt eşliğinde yaklaşık 3 dakikada sun. Yalnızca anahtar sözcükler yaz (tam cümle değil), bir giriş ve bir sonuç düşün ve her şeyi notlardan okuma. Ardından Teil 3 (geri bildirim ve soru) gelir.",
    "pl": "Wybierz JEDEN z dwóch tematów i przedstaw go w ok. 3 minuty na podstawie 5 slajdów. Zapisuj tylko słowa kluczowe (nie całe zdania), pomyśl o wstępie i zakończeniu i nie czytaj wszystkiego z notatek. Potem następuje Teil 3 (opinia i pytanie).",
    "hi": "दो विषयों में से एक चुनें और 5 स्लाइडों की मदद से लगभग 3 मिनट में प्रस्तुत करें। सिर्फ़ मुख्य शब्द लिखें (पूरे वाक्य नहीं), एक शुरुआत और एक समापन सोचें और नोट्स से सब कुछ न पढ़ें। उसके बाद Teil 3 (प्रतिक्रिया और सवाल) आता है।",
    "fr": "Choisissez UN des deux thèmes et présentez-le en environ 3 minutes à l'aide des 5 diapositives. Notez uniquement des mots-clés (pas de phrases complètes), pensez à une introduction et une conclusion."
  },
  "goetheb1.hint.reakt": {
    "es": "Parte A: después de tu presentación reaccionás al comentario de tu compañero/a y respondés a las preguntas. Parte B: tu compañero/a presenta; le das un comentario (qué te gustó, qué fue nuevo o interesante) y le hacés una pregunta. En el examen la escuchás; acá podés leerla. Unos 2 minutos.",
    "de": "Teil A: Nach deiner Präsentation reagierst du auf die Rückmeldung deines Partners und beantwortest Fragen. Teil B: Dein Partner präsentiert; du gibst ihm eine Rückmeldung (was dir gefallen hat, was neu oder interessant war) und stellst eine Frage. In der Prüfung hörst du ihn; hier kannst du die Präsentation lesen. Etwa 2 Minuten.",
    "en": "Part A: after your presentation you react to your partner’s feedback and answer questions. Part B: your partner presents; you give feedback (what you liked, what was new or interesting) and ask a question. In the exam you listen; here you can read the presentation. About 2 minutes.",
    "tr": "A bölümü: sunumundan sonra partnerinin geri bildirimine tepki verir ve soruları yanıtlarsın. B bölümü: partnerin sunum yapar; ona geri bildirim verirsin (neyi beğendin, ne yeni veya ilginçti) ve bir soru sorarsın. Sınavda dinlersin; burada sunumu okuyabilirsin. Yaklaşık 2 dakika.",
    "pl": "Część A: po twojej prezentacji reagujesz na opinię partnera i odpowiadasz na pytania. Część B: partner prezentuje; dajesz mu opinię (co ci się podobało, co było nowe lub ciekawe) i zadajesz pytanie. Na egzaminie słuchasz; tutaj możesz przeczytać prezentację. Ok. 2 minuty.",
    "hi": "भाग A: अपनी प्रस्तुति के बाद आप साथी की प्रतिक्रिया पर जवाब देते हैं और सवालों के उत्तर देते हैं। भाग B: साथी प्रस्तुति देता है; आप उसे प्रतिक्रिया देते हैं (क्या पसंद आया, क्या नया या दिलचस्प था) और एक सवाल पूछते हैं। परीक्षा में आप सुनते हैं; यहाँ आप प्रस्तुति पढ़ सकते हैं। लगभग 2 मिनट।",
    "fr": "Partie A : après votre présentation, réagissez aux retours de votre partenaire et répondez aux questions. Partie B : donnez votre avis sur la présentation de votre partenaire et posez une question (environ 2 minutes)."
  },
  "eng.explprofesor": {
    "es": "Explicación del profesor",
    "de": "Erklärung der Lehrkraft",
    "en": "Teacher's explanation",
    "tr": "Öğretmenin açıklaması",
    "pl": "Wyjaśnienie nauczyciela",
    "hi": "शिक्षक की व्याख्या",
    "fr": "Explication du professeur"
  },
  "eng.marcaste": {
    "es": "Marcaste <b>{c} de {t}</b> puntos cumplidos. Compará tu texto con la solución modelo las veces que necesites.",
    "de": "Du hast <b>{c} von {t}</b> Punkten erfüllt. Vergleiche deinen Text so oft du willst mit der Musterlösung.",
    "en": "You ticked <b>{c} of {t}</b> points. Compare your text with the model solution as often as you need.",
    "tr": "<b>{t} noktadan {c}</b> tanesini işaretledin. Metnini istediğin kadar örnek çözümle karşılaştır.",
    "pl": "Zaznaczono <b>{c} z {t}</b> punktów. Porównuj swój tekst z wzorcowym rozwiązaniem tyle razy, ile potrzebujesz.",
    "hi": "तुमने <b>{t} में से {c}</b> बिंदु पूरे किए। अपने पाठ की तुलना आदर्श समाधान से जितनी बार चाहो करो।",
    "fr": "Vous avez coché <b>{c} points sur {t}</b>. Comparez votre texte avec le corrigé type autant de fois que nécessaire."
  },
  "eng.practicado": {
    "es": "practicado",
    "de": "geübt",
    "en": "practised",
    "tr": "çalışıldı",
    "pl": "przećwiczone",
    "hi": "अभ्यास किया",
    "fr": "pratiqué"
  },
  "eng.datospropios": {
    "es": "¡Bien! Son tus propios datos, así que no hay \"incorrecto\" — comparaste con un ejemplo posible.",
    "de": "Gut! Das sind deine eigenen Angaben, also gibt es kein „falsch“ — du hast mit einem möglichen Beispiel verglichen.",
    "en": "Well done! These are your own details, so there is no \"wrong\" — you compared with a possible example.",
    "tr": "Güzel! Bunlar senin kendi bilgilerin, yani \"yanlış\" yok — olası bir örnekle karşılaştırdın.",
    "pl": "Dobrze! To twoje własne dane, więc nie ma „błędnej” odpowiedzi — porównano je z możliwym przykładem.",
    "hi": "बहुत बढ़िया! ये तुम्हारी अपनी जानकारी है, इसलिए कोई \"ग़लत\" नहीं है — तुमने एक संभावित उदाहरण से तुलना की।",
    "fr": "Bravo ! Ce sont vos propres données personnelles, il n'y a donc pas de « faute » — vous avez comparé avec un exemple possible."
  },
  "oesd.ayuda": {
    "es": "Ayuda",
    "de": "Hilfe",
    "en": "Help",
    "tr": "Yardım",
    "pl": "Pomoc",
    "hi": "मदद",
    "fr": "Aide"
  },
  "oesd.pickphoto2": {
    "es": "Elegí una foto (como en el examen) y respondé en voz alta",
    "de": "Wähle ein Foto (wie in der Prüfung) und antworte laut",
    "en": "Choose a photo (as in the exam) and answer out loud",
    "tr": "Bir fotoğraf seç (sınavdaki gibi) ve sesli cevap ver",
    "pl": "Wybierz zdjęcie (jak na egzaminie) i odpowiadaj na głos",
    "hi": "एक फ़ोटो चुनो (परीक्षा की तरह) और ज़ोर से जवाब दो",
    "fr": "Choisissez une photo (comme à l'examen) et répondez à voix haute"
  },
  "oesd.pickphoto3": {
    "es": "Elegí una foto (como en el examen) y actuá su situación",
    "de": "Wähle ein Foto (wie in der Prüfung) und spiele seine Situation nach",
    "en": "Choose a photo (as in the exam) and act out its situation",
    "tr": "Bir fotoğraf seç (sınavdaki gibi) ve durumunu canlandır",
    "pl": "Wybierz zdjęcie (jak na egzaminie) i odegraj jego sytuację",
    "hi": "एक फ़ोटो चुनो (परीक्षा की तरह) और उसकी स्थिति का अभिनय करो",
    "fr": "Choisissez une photo (comme à l'examen) et jouez la situation"
  },
  "oesd.ok1": {
    "es": "¡Muy bien! Repetilo con otros 4 temas o pasá al siguiente ejercicio.",
    "de": "Sehr gut! Wiederhole es mit 4 anderen Themen oder gehe zur nächsten Übung.",
    "en": "Very good! Repeat it with 4 other topics or move on to the next exercise.",
    "tr": "Çok iyi! Başka 4 konuyla tekrar et ya da sonraki alıştırmaya geç.",
    "pl": "Bardzo dobrze! Powtórz z 4 innymi tematami albo przejdź do następnego ćwiczenia.",
    "hi": "बहुत अच्छा! इसे 4 अन्य विषयों के साथ दोहराओ या अगले अभ्यास पर जाओ।",
    "fr": "Très bien ! Répétez avec 4 autres thèmes ou passez à l'exercice suivant."
  },
  "oesd.no1": {
    "es": "Sin problema — repasá el vocabulario y los ejemplos, y volvé a intentarlo con otros temas.",
    "de": "Kein Problem — wiederhole den Wortschatz und die Beispiele und versuche es mit anderen Themen noch einmal.",
    "en": "No problem — review the vocabulary and the examples, then try again with other topics.",
    "tr": "Sorun değil — kelimeleri ve örnekleri tekrar et, sonra başka konularla yeniden dene.",
    "pl": "Nic nie szkodzi — powtórz słownictwo i przykłady, a potem spróbuj ponownie z innymi tematami.",
    "hi": "कोई बात नहीं — शब्दावली और उदाहरण दोहराओ, फिर अन्य विषयों के साथ दोबारा कोशिश करो।",
    "fr": "Pas de problème — révisez le vocabulaire et les exemples, puis réessayez avec d'autres thèmes."
  },
  "oesd.ok2": {
    "es": "¡Muy bien! Probá ahora con otra foto del mismo grupo o pasá al siguiente ejercicio.",
    "de": "Sehr gut! Probiere jetzt ein anderes Foto derselben Gruppe oder gehe zur nächsten Übung.",
    "en": "Very good! Now try another photo from the same group or move on to the next exercise.",
    "tr": "Çok iyi! Şimdi aynı gruptan başka bir fotoğrafı dene ya da sonraki alıştırmaya geç.",
    "pl": "Bardzo dobrze! Spróbuj teraz innego zdjęcia z tej samej grupy albo przejdź do następnego ćwiczenia.",
    "hi": "बहुत अच्छा! अब इसी समूह की कोई दूसरी फ़ोटो आज़माओ या अगले अभ्यास पर जाओ।",
    "fr": "Très bien ! Essayez maintenant une autre photo du même groupe ou passez à l'exercice suivant."
  },
  "oesd.no2": {
    "es": "Sin problema — repasá las respuestas modelo y el vocabulario y volvé a intentarlo.",
    "de": "Kein Problem — sieh dir die Musterantworten und den Wortschatz noch einmal an und versuche es erneut.",
    "en": "No problem — review the model answers and the vocabulary and try again.",
    "tr": "Sorun değil — örnek cevapları ve kelimeleri tekrar et ve yeniden dene.",
    "pl": "Nic nie szkodzi — powtórz wzorcowe odpowiedzi i słownictwo i spróbuj jeszcze raz.",
    "hi": "कोई बात नहीं — आदर्श उत्तर और शब्दावली दोहराओ और दोबारा कोशिश करो।",
    "fr": "Pas de problème — relisez les réponses modèles et le vocabulaire et réessayez."
  },
  "oesd.ok3": {
    "es": "¡Muy bien! Probá ahora con el otro rol o con otra foto del mismo grupo.",
    "de": "Sehr gut! Probiere jetzt die andere Rolle oder ein anderes Foto derselben Gruppe.",
    "en": "Very good! Now try the other role or another photo from the same group.",
    "tr": "Çok iyi! Şimdi diğer rolü ya da aynı gruptan başka bir fotoğrafı dene.",
    "pl": "Bardzo dobrze! Spróbuj teraz drugiej roli albo innego zdjęcia z tej samej grupy.",
    "hi": "बहुत अच्छा! अब दूसरी भूमिका या इसी समूह की कोई दूसरी फ़ोटो आज़माओ।",
    "fr": "Très bien ! Essayez maintenant l'autre rôle ou une autre photo du même groupe."
  },
  "oesd.no3": {
    "es": "Sin problema — repasá el diálogo modelo y los Redemittel, y volvé a intentarlo cambiando de rol.",
    "de": "Kein Problem — sieh dir den Musterdialog und die Redemittel noch einmal an und versuche es mit getauschten Rollen erneut.",
    "en": "No problem — review the model dialogue and the Redemittel, then try again with the roles swapped.",
    "tr": "Sorun değil — örnek diyaloğu ve Redemittel'i tekrar et, sonra rolleri değiştirerek yeniden dene.",
    "pl": "Nic nie szkodzi — powtórz wzorcowy dialog i Redemittel, a potem spróbuj ponownie, zamieniając się rolami.",
    "hi": "कोई बात नहीं — आदर्श संवाद और Redemittel दोहराओ, फिर भूमिकाएँ बदलकर दोबारा कोशिश करो।",
    "fr": "Pas de problème — relisez le dialogue modèle et les Redemittel, puis réessayez en échangeant les rôles."
  },
  "eng.respuesta": {
    "es": "Respuesta",
    "de": "Antwort",
    "en": "Answer",
    "tr": "Cevap",
    "pl": "Odpowiedź",
    "hi": "उत्तर",
    "fr": "Réponse"
  },
  "eng.sp3default": {
    "es": "¡Bien! En el examen real vos NO ves el calendario de tu compañero/a — hay que preguntar y negociar en voz alta hasta encontrar un horario libre para los dos.",
    "de": "Gut! In der echten Prüfung siehst du den Kalender deines Partners NICHT — du musst fragen und laut verhandeln, bis ihr einen Termin findet, der für beide frei ist.",
    "en": "Well done! In the real exam you do NOT see your partner's calendar — you have to ask and negotiate out loud until you find a time that is free for both of you.",
    "tr": "Güzel! Gerçek sınavda partnerinin takvimini GÖRMEZSİN — ikinizin de uygun olduğu bir saat bulana kadar sesli sormalı ve pazarlık etmelisin.",
    "pl": "Dobrze! Na prawdziwym egzaminie NIE widzisz kalendarza partnera — musisz pytać i negocjować na głos, aż znajdziecie termin wolny dla obojga.",
    "hi": "बहुत बढ़िया! असली परीक्षा में तुम अपने साथी का कैलेंडर नहीं देख सकते — तुम्हें पूछना और ज़ोर से बातचीत करनी होगी, जब तक दोनों के लिए खाली समय न मिल जाए।",
    "fr": "Bravo ! À l'examen réel vous ne voyez PAS l'agenda de votre partenaire — vous devez poser des questions et négocier à voix haute jusqu'à trouver un créneau libre pour tous les deux."
  },
  "eng.hoeren.ok1": {
    "es": "¡Correcto! Revisá el transcript si querés confirmar los detalles.",
    "de": "Richtig! Sieh dir das Transkript an, wenn du die Details bestätigen möchtest.",
    "en": "Correct! Check the transcript if you want to confirm the details.",
    "tr": "Doğru! Ayrıntıları doğrulamak istersen transkripte göz at.",
    "pl": "Dobrze! Zajrzyj do transkrypcji, jeśli chcesz potwierdzić szczegóły.",
    "hi": "सही! ब्योरे पक्के करने हों तो ट्रांसक्रिप्ट देखें।",
    "fr": "Correct ! Consultez la transcription si vous souhaitez vérifier les détails."
  },
  "eng.hoeren.ko1": {
    "es": "No era esa — la respuesta correcta es <b>{label}</b>. Mirá el transcript abajo.",
    "de": "Das war es nicht — die richtige Antwort ist <b>{label}</b>. Sieh dir unten das Transkript an.",
    "en": "That wasn't it — the correct answer is <b>{label}</b>. See the transcript below.",
    "tr": "Bu değildi — doğru cevap <b>{label}</b>. Aşağıdaki transkripte bak.",
    "pl": "To nie ta odpowiedź — poprawna to <b>{label}</b>. Zobacz transkrypcję poniżej.",
    "hi": "यह नहीं था — सही उत्तर <b>{label}</b> है। नीचे ट्रांसक्रिप्ट देखें।",
    "fr": "Ce n'était pas ça — la bonne réponse est <b>{label}</b>. Voir la transcription ci-dessous."
  },
  "eng.hoeren.okN": {
    "es": "¡Correcto! Todas las respuestas están bien. Revisá el transcript si querés confirmar los detalles.",
    "de": "Richtig! Alle Antworten stimmen. Sieh dir das Transkript an, wenn du die Details bestätigen möchtest.",
    "en": "Correct! All the answers are right. Check the transcript if you want to confirm the details.",
    "tr": "Doğru! Tüm cevaplar doğru. Ayrıntıları doğrulamak istersen transkripte göz at.",
    "pl": "Dobrze! Wszystkie odpowiedzi są poprawne. Zajrzyj do transkrypcji, jeśli chcesz potwierdzić szczegóły.",
    "hi": "सही! सभी उत्तर सही हैं। ब्योरे पक्के करने हों तो ट्रांसक्रिप्ट देखें।",
    "fr": "Correct ! Toutes les réponses sont justes. Consultez la transcription si vous souhaitez vérifier les détails."
  },
  "eng.hoeren.koN": {
    "es": "Acertaste {right} de {n}. Respuestas correctas: {list}. Mirá el transcript abajo.",
    "de": "Du hast {right} von {n} richtig. Richtige Antworten: {list}. Sieh dir unten das Transkript an.",
    "en": "You got {right} out of {n}. Correct answers: {list}. See the transcript below.",
    "tr": "{n} sorudan {right} tanesini doğru yaptın. Doğru cevaplar: {list}. Aşağıdaki transkripte bak.",
    "pl": "Masz {right} z {n} poprawnych. Poprawne odpowiedzi: {list}. Zobacz transkrypcję poniżej.",
    "hi": "आपने {n} में से {right} सही किए। सही उत्तर: {list}। नीचे ट्रांसक्रिप्ट देखें।",
    "fr": "Vous avez {right} sur {n}. Bonnes réponses : {list}. Voir la transcription ci-dessous."
  },
  "eng.lesen.score": {
    "es": "Acertaste <b>{c} de {t}</b> ({p}%).",
    "de": "Du hast <b>{c} von {t}</b> richtig ({p}%).",
    "en": "You got <b>{c} out of {t}</b> right ({p}%).",
    "tr": "<b>{t} sorudan {c}</b> tanesini doğru yaptın (%{p}).",
    "pl": "Masz <b>{c} z {t}</b> poprawnych ({p}%).",
    "hi": "आपने <b>{t} में से {c}</b> सही किए ({p}%)।",
    "fr": "Vous avez réussi <b>{c} sur {t}</b> ({p}%)."
  },
  "eng.lesen.scoreExam": {
    "es": "Has acertado <b>{c} de {t}</b> ({p}%). En este examen se aprueba con el <b>60 %</b> del total de la prueba — {verdict}.",
    "de": "Du hast <b>{c} von {t}</b> richtig ({p}%). In dieser Prüfung besteht man mit <b>60 %</b> der Gesamtpunktzahl — {verdict}.",
    "en": "You got <b>{c} out of {t}</b> right ({p}%). In this exam you pass with <b>60 %</b> of the total — {verdict}.",
    "tr": "<b>{t} sorudan {c}</b> tanesini doğru yaptın (%{p}). Bu sınavda toplam puanın <b>%60</b>'ı ile geçersin — {verdict}.",
    "pl": "Masz <b>{c} z {t}</b> poprawnych ({p}%). W tym egzaminie zdaje się z <b>60 %</b> ogólnej liczby punktów — {verdict}.",
    "hi": "आपने <b>{t} में से {c}</b> सही किए ({p}%)। इस परीक्षा में कुल अंकों के <b>60 %</b> पर पास होते हैं — {verdict}।",
    "fr": "Vous avez réussi <b>{c} sur {t}</b> ({p}%). À cet examen, on réussit à partir de <b>60 %</b> du total — {verdict}."
  },
  "eng.lesen.passOk": {
    "es": "¡esta parte la tenés!",
    "de": "diesen Teil beherrschst du!",
    "en": "you've got this part!",
    "tr": "bu bölümü hallettin!",
    "pl": "ta część jest opanowana!",
    "hi": "यह हिस्सा आपको आता है!",
    "fr": "vous maîtrisez cette partie !"
  },
  "eng.lesen.passKo": {
    "es": "repasá las explicaciones y volvé a intentarlo",
    "de": "wiederhole die Erklärungen und versuche es noch einmal",
    "en": "review the explanations and try again",
    "tr": "açıklamaları tekrar gözden geçir ve yeniden dene",
    "pl": "powtórz wyjaśnienia i spróbuj jeszcze raz",
    "hi": "व्याख्याएँ दोबारा देखें और फिर कोशिश करें",
    "fr": "relisez les explications et réessayez"
  },
  "eng.perfect": {
    "es": "¡Perfecto!",
    "de": "Perfekt!",
    "en": "Perfect!",
    "tr": "Mükemmel!",
    "pl": "Doskonale!",
    "hi": "बिल्कुल सही!",
    "fr": "Parfait !"
  },
  "eng.allCorrect": {
    "es": "Todas correctas.",
    "de": "Alles richtig.",
    "en": "All correct.",
    "tr": "Hepsi doğru.",
    "pl": "Wszystko poprawnie.",
    "hi": "सब सही।",
    "fr": "Tout est correct."
  },
  "eng.schreiben.score": {
    "es": "Acertaste <b>{c} de {t}</b> huecos ({p}%). Revisá las explicaciones arriba de cada campo.",
    "de": "Du hast <b>{c} von {t}</b> Lücken richtig ({p}%). Sieh dir die Erklärungen über jedem Feld an.",
    "en": "You got <b>{c} out of {t}</b> gaps right ({p}%). Check the explanations above each field.",
    "tr": "<b>{t} boşluktan {c}</b> tanesini doğru yaptın (%{p}). Her alanın üstündeki açıklamalara bak.",
    "pl": "Masz <b>{c} z {t}</b> poprawnych luk ({p}%). Zobacz wyjaśnienia nad każdym polem.",
    "hi": "आपने <b>{t} में से {c}</b> रिक्त स्थान सही भरे ({p}%)। हर फ़ील्ड के ऊपर दी गई व्याख्याएँ देखें।",
    "fr": "Vous avez réussi <b>{c} champs sur {t}</b> ({p}%). Consultez les explications au-dessus de chaque champ."
  },
  "eng.ctest.score": {
    "es": "Has acertado <b>{c} de {t}</b> palabras ({p}%). Nivel estimado según la escala onSET: <b>{level}</b>. Revisa las explicaciones para reforzar los puntos débiles antes del próximo test.",
    "de": "Du hast <b>{c} von {t}</b> Wörtern richtig ({p}%). Geschätztes Niveau nach der onSET-Skala: <b>{level}</b>. Sieh dir die Erklärungen an, um Schwachstellen vor dem nächsten Test zu festigen.",
    "en": "You got <b>{c} out of {t}</b> words right ({p}%). Estimated level on the onSET scale: <b>{level}</b>. Review the explanations to strengthen your weak points before the next test.",
    "tr": "<b>{t} kelimeden {c}</b> tanesini doğru yaptın (%{p}). onSET ölçeğine göre tahmini düzey: <b>{level}</b>. Bir sonraki testten önce zayıf noktalarını güçlendirmek için açıklamalara bak.",
    "pl": "Masz <b>{c} z {t}</b> poprawnych słów ({p}%). Szacowany poziom w skali onSET: <b>{level}</b>. Przejrzyj wyjaśnienia, aby wzmocnić słabe punkty przed kolejnym testem.",
    "hi": "आपने <b>{t} में से {c}</b> शब्द सही किए ({p}%)। onSET पैमाने के अनुसार अनुमानित स्तर: <b>{level}</b>। अगले टेस्ट से पहले कमज़ोर बिंदुओं को मज़बूत करने के लिए व्याख्याएँ देखें।",
    "fr": "Vous avez réussi <b>{c} mots sur {t}</b> ({p}%). Niveau estimé sur l'échelle onSET : <b>{level}</b>. Relisez les explications pour renforcer vos points faibles avant le prochain test."
  },
  "eng.excellent": {
    "es": "¡Excelente!",
    "de": "Ausgezeichnet!",
    "en": "Excellent!",
    "tr": "Harika!",
    "pl": "Znakomicie!",
    "hi": "उत्कृष्ट!",
    "fr": "Excellent !"
  },
  "eng.noErrors": {
    "es": "Sin errores en este texto.",
    "de": "Keine Fehler in diesem Text.",
    "en": "No errors in this text.",
    "tr": "Bu metinde hata yok.",
    "pl": "Brak błędów w tym tekście.",
    "hi": "इस पाठ में कोई गलती नहीं।",
    "fr": "Aucune erreur dans ce texte."
  },
  "eng.fide.rep1": {
    "es": "¡Bien! Podés repetir Aufgabe 1 las veces que quieras — no hay límite de intentos, solo de aperturas por día.",
    "de": "Gut! Du kannst Aufgabe 1 beliebig oft wiederholen — es gibt keine Grenze für Versuche, nur für das Öffnen pro Tag.",
    "en": "Well done! You can repeat Aufgabe 1 as often as you like — there is no limit on attempts, only on how many times you can open it per day.",
    "tr": "Aferin! Aufgabe 1'i istediğin kadar tekrar edebilirsin — deneme sınırı yoktur, yalnızca günlük açılış sınırı vardır.",
    "pl": "Dobrze! Możesz powtarzać Aufgabe 1 tyle razy, ile chcesz — nie ma limitu prób, tylko limit otwarć dziennie.",
    "hi": "बढ़िया! आप Aufgabe 1 को जितनी बार चाहें दोहरा सकते हैं — प्रयासों की कोई सीमा नहीं है, सिर्फ़ रोज़ खोलने की सीमा है।",
    "fr": "Bravo ! Vous pouvez répéter la tâche 1 autant de fois que vous voulez — il n'y a aucune limite d'essais, seulement sur le nombre d'ouvertures par jour."
  },
  "eng.fide.repB1": {
    "es": "¡Bien! Podés elegir el otro tema también y repetir las veces que quieras — no hay límite de intentos.",
    "de": "Gut! Du kannst auch das andere Thema wählen und so oft wiederholen, wie du möchtest — es gibt keine Grenze für Versuche.",
    "en": "Well done! You can also choose the other topic and repeat as often as you like — there is no limit on attempts.",
    "tr": "Aferin! Diğer konuyu da seçebilir ve istediğin kadar tekrar edebilirsin — deneme sınırı yoktur.",
    "pl": "Dobrze! Możesz też wybrać drugi temat i powtarzać tyle razy, ile chcesz — nie ma limitu prób.",
    "hi": "बढ़िया! आप दूसरा विषय भी चुन सकते हैं और जितनी बार चाहें दोहरा सकते हैं — प्रयासों की कोई सीमा नहीं है।",
    "fr": "Bravo ! Vous pouvez aussi choisir l'autre thème et répéter autant de fois que vous voulez — sans limite d'essais."
  },
  "eng.sprechen.repeat": {
    "es": "¡Bien! Repetí en voz alta las veces que quieras — no hay límite de intentos, solo de aperturas por día.",
    "de": "Gut! Wiederhole laut, so oft du möchtest — es gibt keine Grenze für Versuche, nur für das Öffnen pro Tag.",
    "en": "Well done! Repeat out loud as often as you like — there is no limit on attempts, only on how many times you can open it per day.",
    "tr": "Aferin! Sesli olarak istediğin kadar tekrar et — deneme sınırı yoktur, yalnızca günlük açılış sınırı vardır.",
    "pl": "Dobrze! Powtarzaj na głos tyle razy, ile chcesz — nie ma limitu prób, tylko limit otwarć dziennie.",
    "hi": "बढ़िया! ज़ोर से जितनी बार चाहें दोहराएँ — प्रयासों की कोई सीमा नहीं है, सिर्फ़ रोज़ खोलने की सीमा है।",
    "fr": "Bravo ! Répétez à voix haute autant de fois que vous voulez — aucune limite d'essais, seulement sur le nombre d'ouvertures par jour."
  },
  "eng.sprechen.wordInstr": {
    "es": "Formulá una pregunta con esta palabra y respondela en voz alta. Después mirá los ejemplos.",
    "de": "Bilde mit diesem Wort eine Frage und beantworte sie laut. Sieh dir danach die Beispiele an.",
    "en": "Form a question with this word and answer it out loud. Then look at the examples.",
    "tr": "Bu sözcükle bir soru kur ve sesli yanıtla. Sonra örneklere bak.",
    "pl": "Ułóż pytanie z tym słowem i odpowiedz na nie na głos. Potem zobacz przykłady.",
    "hi": "इस शब्द से एक प्रश्न बनाएँ और ज़ोर से उसका उत्तर दें। फिर उदाहरण देखें।",
    "fr": "Formez une question avec ce mot et répondez-y à voix haute. Regardez ensuite les exemples."
  },
  "eng.sprechen.nextCardOk": {
    "es": "¡Muy bien! Pasá a la próxima carta.",
    "de": "Sehr gut! Weiter zur nächsten Karte.",
    "en": "Very good! Move on to the next card.",
    "tr": "Çok iyi! Sıradaki karta geç.",
    "pl": "Bardzo dobrze! Przejdź do następnej karty.",
    "hi": "बहुत बढ़िया! अगले कार्ड पर जाएँ।",
    "fr": "Très bien ! Passez à la carte suivante."
  },
  "eng.sprechen.cardKo": {
    "es": "Sin problema — repasá las respuestas y volvé a intentarlo cuando quieras.",
    "de": "Kein Problem — sieh dir die Antworten noch einmal an und versuche es, wann du möchtest, erneut.",
    "en": "No problem — review the answers and try again whenever you like.",
    "tr": "Sorun değil — cevapları gözden geçir ve istediğin zaman yeniden dene.",
    "pl": "Nie ma problemu — przejrzyj odpowiedzi i spróbuj jeszcze raz, kiedy chcesz.",
    "hi": "कोई बात नहीं — उत्तर दोबारा देखें और जब चाहें फिर कोशिश करें।",
    "fr": "Pas de problème — relisez les réponses et réessayez quand vous voulez."
  },
  "eng.sprechen.variantsKo": {
    "es": "Sin problema — repasá las dos variantes y volvé a intentarlo.",
    "de": "Kein Problem — sieh dir beide Varianten noch einmal an und versuche es erneut.",
    "en": "No problem — review both variants and try again.",
    "tr": "Sorun değil — iki varyantı da gözden geçir ve yeniden dene.",
    "pl": "Nie ma problemu — przejrzyj oba warianty i spróbuj jeszcze raz.",
    "hi": "कोई बात नहीं — दोनों रूप दोबारा देखें और फिर कोशिश करें।",
    "fr": "Pas de problème — relisez les deux variantes et réessayez."
  },
  "eng.sprechen.connect5": {
    "es": "¡Bien! Intentá conectar los 5 puntos con conectores como \"und\", \"aber\", \"aber auch\" en una sola narración fluida.",
    "de": "Gut! Versuche, die 5 Punkte mit Konnektoren wie \"und\", \"aber\", \"aber auch\" zu einer flüssigen Erzählung zu verbinden.",
    "en": "Well done! Try to connect the 5 points with connectors such as \"und\", \"aber\", \"aber auch\" in one fluent narration.",
    "tr": "Aferin! 5 maddeyi \"und\", \"aber\", \"aber auch\" gibi bağlaçlarla tek akıcı bir anlatıda birleştirmeyi dene.",
    "pl": "Dobrze! Spróbuj połączyć 5 punktów spójnikami takimi jak \"und\", \"aber\", \"aber auch\" w jedną płynną narrację.",
    "hi": "बढ़िया! 5 बिंदुओं को \"und\", \"aber\", \"aber auch\" जैसे संयोजकों से जोड़कर एक सहज कथन बनाने की कोशिश करें।",
    "fr": "Bravo ! Essayez de relier les 5 points avec des connecteurs comme « und », « aber », « aber auch » dans un récit fluide."
  },
  "eng.sprechen.nextPhotoOk": {
    "es": "¡Muy bien! Pasá a la próxima foto.",
    "de": "Sehr gut! Weiter zum nächsten Foto.",
    "en": "Very good! Move on to the next photo.",
    "tr": "Çok iyi! Sıradaki fotoğrafa geç.",
    "pl": "Bardzo dobrze! Przejdź do następnego zdjęcia.",
    "hi": "बहुत बढ़िया! अगली फ़ोटो पर जाएँ।",
    "fr": "Très bien ! Passez à la photo suivante."
  },
  "eng.sprechen.photoKo": {
    "es": "Sin problema — repasá la descripción y las respuestas modelo y volvé a intentarlo.",
    "de": "Kein Problem — sieh dir die Beschreibung und die Musterantworten noch einmal an und versuche es erneut.",
    "en": "No problem — review the description and the model answers and try again.",
    "tr": "Sorun değil — açıklamayı ve örnek cevapları gözden geçir ve yeniden dene.",
    "pl": "Nie ma problemu — przejrzyj opis i wzorcowe odpowiedzi i spróbuj jeszcze raz.",
    "hi": "कोई बात नहीं — वर्णन और आदर्श उत्तर दोबारा देखें और फिर कोशिश करें।",
    "fr": "Pas de problème — relisez la description et les réponses modèles et réessayez."
  },
  "eng.sprechen.reverse": {
    "es": "¡Bien! En el examen real tu compañero/a te haría las mismas 4 preguntas al revés — practicá también responderlas.",
    "de": "Gut! In der echten Prüfung würde dein Partner/deine Partnerin dir dieselben 4 Fragen umgekehrt stellen — übe auch, sie zu beantworten.",
    "en": "Well done! In the real exam your partner would ask you the same 4 questions the other way round — practise answering them too.",
    "tr": "Aferin! Gerçek sınavda partnerin sana aynı 4 soruyu tersinden sorar — onları yanıtlamayı da çalış.",
    "pl": "Dobrze! W prawdziwym egzaminie partner/partnerka zadałby ci te same 4 pytania w odwrotnej kolejności — ćwicz też odpowiadanie na nie.",
    "hi": "बढ़िया! असली परीक्षा में आपका साथी आपसे यही 4 प्रश्न उलटे क्रम में पूछेगा — उनका उत्तर देने का भी अभ्यास करें।",
    "fr": "Bravo ! À l'examen réel, votre partenaire vous poserait les mêmes 4 questions en sens inverse — entraînez-vous aussi à y répondre."
  },
  "eng.ctest.modeExam": {
    "es": "Modo examen",
    "de": "Prüfungsmodus",
    "en": "Exam mode",
    "tr": "Sınav modu",
    "pl": "Tryb egzaminu",
    "hi": "परीक्षा मोड",
    "fr": "Mode examen"
  },
  "eng.ctest.modeExamDesc": {
    "es": "Oculta las pistas (?) para practicar como en el examen real.",
    "de": "Blendet die Hinweise (?) aus, damit du wie in der echten Prüfung übst.",
    "en": "Hides the hints (?) so you practise as in the real exam.",
    "tr": "Gerçek sınavdaki gibi çalışmak için ipuçlarını (?) gizler.",
    "pl": "Ukrywa podpowiedzi (?), abyś ćwiczył jak na prawdziwym egzaminie.",
    "hi": "असली परीक्षा की तरह अभ्यास करने के लिए संकेत (?) छिपा देता है।",
    "fr": "Masque les indices (?) pour s'entraîner comme à l'examen réel."
  },
  "eng.ctest.progress": {
    "es": "{f} / {t} completadas",
    "de": "{f} / {t} abgeschlossen",
    "en": "{f} / {t} completed",
    "tr": "{f} / {t} tamamlandı",
    "pl": "{f} / {t} ukończone",
    "hi": "{f} / {t} पूरे हुए",
    "fr": "{f} / {t} complétés"
  },
  "eng.lesen.tips": {
    "es": "Explicaciones del profesor",
    "de": "Erklärungen der Lehrkraft",
    "en": "Teacher's explanations",
    "tr": "Öğretmenin açıklamaları",
    "pl": "Wyjaśnienia nauczyciela",
    "hi": "शिक्षक की व्याख्याएँ",
    "fr": "Explications du professeur"
  },
  "eng.ctest.levelLabel": {
    "es": "Nivel {lv} · {d}",
    "de": "Niveau {lv} · {d}",
    "en": "Level {lv} · {d}",
    "tr": "Seviye {lv} · {d}",
    "pl": "Poziom {lv} · {d}",
    "hi": "स्तर {lv} · {d}",
    "fr": "Niveau {lv} · {d}"
  },
  "eng.ctest.diff.facil": {
    "es": "Fácil",
    "de": "Leicht",
    "en": "Easy",
    "tr": "Kolay",
    "pl": "Łatwy",
    "hi": "आसान",
    "fr": "Facile"
  },
  "eng.ctest.diff.medio": {
    "es": "Medio",
    "de": "Mittel",
    "en": "Medium",
    "tr": "Orta",
    "pl": "Średni",
    "hi": "मध्यम",
    "fr": "Moyen"
  },
  "eng.ctest.diff.avanzado": {
    "es": "Avanzado",
    "de": "Fortgeschritten",
    "en": "Advanced",
    "tr": "İleri",
    "pl": "Zaawansowany",
    "hi": "उन्नत",
    "fr": "Avancé"
  },
  "lp.cta1": {
    "es": "Empezar gratis",
    "de": "Kostenlos starten",
    "en": "Start for free",
    "fr": "Commencer gratuitement",
    "tr": "Ücretsiz başla",
    "pl": "Zacznij za darmo",
    "hi": "मुफ़्त शुरू करें"
  },
  "nav.placement": {
    "es": "Test de nivel",
    "de": "Einstufungstest",
    "en": "Level test",
    "tr": "Seviye testi",
    "pl": "Test poziomu",
    "hi": "स्तर परीक्षण",
    "fr": "Test de niveau"
  },
  "lp.ein.cta": {
    "es": "Descubrir mi nivel (gratis)",
    "de": "Mein Niveau testen (kostenlos)",
    "en": "Find my level (free)",
    "tr": "Seviyemi öğren (ücretsiz)",
    "pl": "Sprawdź mój poziom (za darmo)",
    "hi": "अपना स्तर जानें (मुफ़्त)",
    "fr": "Évaluer mon niveau (gratuit)"
  },
  "lp.banner.title": {
    "es": "Probá ahora mismo — gratis y sin tarjeta",
    "de": "Jetzt kostenlos testen — ohne Kreditkarte",
    "en": "Try it right now — free, no card required",
    "tr": "Hemen ücretsiz dene — kart gerekmez",
    "pl": "Wypróbuj teraz — za darmo, bez karty",
    "hi": "अभी मुफ़्त आज़माएँ — बिना कार्ड के",
    "fr": "Essayez maintenant — gratuit et sans carte"
  },
  "lp.banner.sub": {
    "es": "5 ejercicios por día sin cuenta · 15 por día con perfil gratis · Corrección inmediata en 6 idiomas.",
    "de": "5 Übungen pro Tag ohne Konto · 15 pro Tag mit Gratis-Profil · Sofortkorrektur in 6 Sprachen.",
    "en": "5 exercises/day without an account · 15/day with a free profile · Instant feedback in 6 languages.",
    "tr": "Hesapsız günde 5 alıştırma · Ücretsiz profille günde 15 · 6 dilde anında düzeltme.",
    "pl": "5 zadań dziennie bez konta · 15 dziennie z darmowym profilem · Natychmiastowa korekta w 6 językach.",
    "hi": "बिना खाते के 5 अभ्यास/दिन · मुफ़्त प्रोफ़ाइल के साथ 15/दिन · 6 भाषाओं में तुरंत सुधार।",
    "fr": "5 exercices/jour sans compte · 15/jour avec profil gratuit · Correction immédiate en 6 langues."
  },
  "faq.cost.a": {
    "es": "Sin registrarte podés hacer <b>5 ejercicios por día</b>, gratis. Con una cuenta gratis (sin tarjeta) pasás a <b>15 por día</b>. Los cupos se renuevan cada medianoche. Para practicar sin límite está el plan Premium.",
    "de": "Ohne Registrierung kannst du <b>5 Übungen pro Tag</b> kostenlos lösen. Mit einem Gratis-Konto (ohne Kreditkarte) sind es <b>15 pro Tag</b>. Das Tageskontingent erneuert sich um Mitternacht. Für unbegrenztes Üben gibt es den Premium-Zugang.",
    "en": "Without signing up you can do <b>5 exercises per day</b> for free. With a free account (no card required) you get <b>15 per day</b>. Quotas reset every midnight. Upgrade to Premium for unlimited practice.",
    "tr": "Kayıt olmadan günde <b>5 alıştırma</b> ücretsiz yapabilirsin. Ücretsiz hesapla (kartsız) günde <b>15</b> hak kazanırsın. Kotalar her gece yarısı yenilenir. Sınırsız pratik için Premium vardır.",
    "pl": "Bez rejestracji możesz rozwiązać <b>5 zadań dziennie</b> za darmo. Z darmowym kontem (bez karty) masz <b>15 dziennie</b>. Limity odnawiają się o północy. Premium daje nielimitowany dostęp.",
    "hi": "बिना पंजीकरण के आप रोज़ <b>5 अभ्यास</b> मुफ़्त कर सकते हैं। मुफ़्त खाते (बिना कार्ड) से आपको रोज़ <b>15 अभ्यास</b> मिलते हैं। कोटा हर आधी रात रीसेट होता है। असीमित अभ्यास के लिए Premium चुनें।",
    "fr": "Sans inscription, vous pouvez faire <b>5 exercices par jour</b> gratuitement. Avec un compte gratuit (sans carte), vous passez à <b>15 par jour</b>. Les quotas se réinitialisent à minuit. Le plan Premium offre un accès illimité."
  },
  "lp.ein.eyebrow": {
    "es": "Gratis · sin cuenta",
    "de": "Kostenlos · ohne Konto",
    "en": "Free · no account",
    "tr": "Ücretsiz · hesapsız",
    "pl": "Za darmo · bez konta",
    "hi": "मुफ़्त · बिना खाते के",
    "fr": "Gratuit · sans compte"
  },
  "lp.ein.h2": {
    "es": "¿No sabés qué nivel tenés?",
    "de": "Du weißt nicht, welches Niveau du hast?",
    "en": "Not sure what your level is?",
    "tr": "Seviyeni bilmiyor musun?",
    "pl": "Nie wiesz, jaki masz poziom?",
    "hi": "क्या आपको अपना स्तर नहीं पता?",
    "fr": "Vous ne connaissez pas encore votre niveau ?"
  },
  "lp.ein.lead": {
    "es": "Hacé el minitest de 18 preguntas (unos 10 minutos). Las preguntas se adaptan a tus respuestas y al final te decimos con qué nivel y qué ejercicios empezar.",
    "de": "Mach den Mini-Test mit 18 Fragen (etwa 10 Minuten). Die Fragen passen sich deinen Antworten an, und am Ende sagen wir dir, mit welchem Niveau und welchen Übungen du anfangen solltest.",
    "en": "Take the 18-question mini test (about 10 minutes). The questions adapt to your answers, and at the end we tell you which level and which exercises to start with.",
    "tr": "18 soruluk mini testi çöz (yaklaşık 10 dakika). Sorular cevaplarına göre uyum sağlar; sonunda hangi seviye ve hangi alıştırmalarla başlaman gerektiğini söyleriz.",
    "pl": "Zrób mini test z 18 pytaniami (około 10 minut). Pytania dostosowują się do Twoich odpowiedzi, a na końcu powiemy Ci, od jakiego poziomu i jakich ćwiczeń zacząć.",
    "hi": "18 प्रश्नों का मिनी टेस्ट दें (लगभग 10 मिनट)। प्रश्न आपके उत्तरों के अनुसार बदलते हैं, और अंत में हम बताते हैं कि किस स्तर और किन अभ्यासों से शुरू करें।",
    "fr": "Faites le mini-test en 18 questions (environ 10 minutes). Les questions s'adaptent à vos réponses et, à la fin, nous vous indiquons par quel niveau et quels exercices commencer."
  },
  "lp.levelpick": {
    "es": "O empezá por tu nivel",
    "de": "Oder starte mit deinem Niveau",
    "en": "Or start with your level",
    "tr": "Ya da seviyenle başla",
    "pl": "Albo zacznij od swojego poziomu",
    "hi": "या अपने स्तर से शुरू करें",
    "fr": "Ou commencez par votre niveau"
  },
  "lp.fact1": {
    "es": "Gratis para probar, sin tarjeta",
    "de": "Gratis testen, ohne Karte",
    "en": "Free to try, no card",
    "tr": "Ücretsiz dene, kart yok",
    "pl": "Wypróbuj za darmo, bez karty",
    "hi": "मुफ़्त आज़माएँ, कार्ड नहीं",
    "fr": "Essai gratuit, sans carte"
  },
  "lp.fact2": {
    "es": "Corrección inmediata",
    "de": "Sofortige Korrektur",
    "en": "Instant feedback",
    "tr": "Anında düzeltme",
    "pl": "Natychmiastowa korekta",
    "hi": "तुरंत सुधार",
    "fr": "Correction immédiate"
  },
  "lp.fact3": {
    "es": "Explicaciones en 6 idiomas",
    "de": "Erklärungen in 6 Sprachen",
    "en": "Explanations in 6 languages",
    "tr": "6 dilde açıklamalar",
    "pl": "Wyjaśnienia w 6 językach",
    "hi": "6 भाषाओं में व्याख्याएँ",
    "fr": "Explications en 6 langues"
  },
  "stempi.badge": {
    "es": "Mascota Oficial",
    "de": "Offizielles Maskottchen",
    "en": "Official Mascot",
    "tr": "Resmi Maskot",
    "pl": "Oficjalna maskotka",
    "hi": "आधिकारिक शुभंकर",
    "fr": "AVEC STEMPI · VOTRE COMPAGNON D'EXAMEN"
  },
  "stempi.speech": {
    "es": "„¡Hola! Soy Stempi. Practicá conmigo cada día hasta conseguir el sello oficial Bestanden en tu examen.“",
    "de": "„Hallo! Ich bin Stempi. Trainiere jeden Tag mit mir, bis dein offizieller ‚Bestanden‘-Stempel auf der Urkunde glänzt!“",
    "en": "“Hi! I'm Stempi. Practice with me every day until you get the official ‘Passed’ stamp on your certificate!”",
    "tr": "“Merhaba! Ben Stempi. Sınavında resmi ‘Geçti’ damgasını alana kadar her gün benimle pratik yap!”",
    "pl": "„Cześć! Jestem Stempi. Ćwicz ze mną codziennie, aż zdobędziesz oficjalną pieczątkę ‚Zdane‘ na swoim egzaminie!”",
    "hi": "“नमस्ते! मैं स्टेम्पी हूँ। हर दिन मेरे साथ अभ्यास करें जब तक कि आपके प्रमाण पत्र पर आधिकारिक 'उत्तीर्ण' की मुहर न लग जाए!”",
    "fr": "« Salut ! Je suis Stempi. Entraîne-toi avec moi chaque jour jusqu'à obtenir le tampon officiel « Réussi » sur ton certificat ! »"
  },
  "stempi.btn": {
    "es": "¡Estampar mi sello!",
    "de": "Stempel drauf!",
    "en": "Stamp my stamp!",
    "tr": "Mührümü bas!",
    "pl": "Przybierz pieczątkę!",
    "hi": "मेरी मुहर लगाएं!",
    "fr": "Tamponner mon tampon !"
  },
  "stempi.eval.author": {
    "es": "Stempi dice:",
    "de": "Stempi sagt:",
    "en": "Stempi says:",
    "tr": "Stempi diyor ki:",
    "pl": "Stempi mówi:",
    "hi": "स्टेम्पी कहता है:",
    "fr": "Stempi · Évaluation"
  },
  "stempi.eval.note1": {
    "es": "¡Excelente! ¡Tu sello oficial de Stempi brilla con fuerza!",
    "de": "Hervorragend! Dein offizieller Stempi-Stempel glänzt!",
    "en": "Outstanding! Your official Stempi stamp shines bright!",
    "tr": "Harika! Resmi Stempi damgan parlıyor!",
    "pl": "Wspaniale! Twoja oficjalna pieczątka Stempi lśni!",
    "hi": "उत्कृष्ट! आपकी आधिकारिक स्टेम्पी मुहर चमक रही है!",
    "fr": "Exceptionnel ! Ton tampon officiel Stempi brille de mille feux !"
  },
  "stempi.eval.note2": {
    "es": "¡Muy buen trabajo! Gran resultado.",
    "de": "Sehr gut gearbeitet! Tolle Leistung!",
    "en": "Great work! High score achievement!",
    "tr": "Çok iyi iş çıkardın! Harika bir başarı!",
    "pl": "Świetna robota! Wspaniałe osiągnięcie!",
    "hi": "बहुत अच्छा काम! शानदार उपलब्धि!",
    "fr": "Super travail ! Score très élevé !"
  },
  "stempi.eval.note3": {
    "es": "Aprobado sólido. Con un poco de práctica llegás a la nota 1.",
    "de": "Solide bestanden! Mit etwas Übung schaffst du die 1!",
    "en": "Solid pass! With a bit of practice you'll reach grade 1!",
    "tr": "Güzel geçtin! Biraz daha pratikle 1'e ulaşırsın!",
    "pl": "Pewnie zdane! Z odrobiną ćwiczeń osiągniesz 1!",
    "hi": "संतोषजनक उत्तीर्ण! थोड़े अभ्यास से आप ग्रेड 1 तक पहुँच सकते हैं!",
    "fr": "Réussi haut la main ! Avec encore un peu d'entraînement, tu vises la mention !"
  },
  "stempi.eval.note4": {
    "es": "¡Aprobado! Las bases están, a seguir practicando.",
    "de": "Bestanden! Die Grundlagen sitzen, bleib dran!",
    "en": "Passed! The foundation is solid, keep going!",
    "tr": "Geçtin! Temel hazır, devam et!",
    "pl": "Zdane! Podstawy są opanowane, nie poddawaj się!",
    "hi": "उत्तीर्ण! बुनियादी बातें तैयार हैं, आगे बढ़ते रहें!",
    "fr": "Réussi ! Les bases sont solides, continue comme ça !"
  },
  "stempi.eval.note5": {
    "es": "Faltó poco. Mirá las explicaciones y volvé a estampar.",
    "de": "Knapp verfehlt. Schau dir die Erklärungen an und stempel nochmal!",
    "en": "Close call. Check the explanations and let's stamp it again!",
    "tr": "Az farkla kaçtı. Açıklamalara bak ve tekrar damgala!",
    "pl": "Niewiele brakowało. Sprawdź wyjaśnienia i przybij pieczątkę znowu!",
    "hi": "थोड़ा सा चूक गए। स्पष्टीकरण देखें और पुनः प्रयास करें!",
    "fr": "C'était juste. Relis les explications et on retente le tampon !"
  },
  "stempi.eval.note6": {
    "es": "¡Ánimo! La práctica hace al maestro. ¿Probamos otra vez?",
    "de": "Kopf hoch! Jeder Meister fängt mal klein an. Gleich nochmal?",
    "en": "Chin up! Practice makes the master. Try once more?",
    "tr": "Moralini bozma! Pratik ustalaştırır. Yeniden deneyelim mi?",
    "pl": "Głowa do góry! Trening czyni mistrza. Spróbuj jeszcze raz!",
    "hi": "हिम्मत मत हारिए! अभ्यास ही सफलता की कुंजी है। फिर से कोशिश करें?",
    "fr": "Courage ! C'est en forgeant qu'on devient forgeron. On réessaie ?"
  },
  "stempi.stars.earned": {
    "es": "+1 Sello Stempi en {m}",
    "de": "+1 Stempi-Stempel in {m}",
    "en": "+1 Stempi-Stamp in {m}",
    "tr": "{m} alanında +1 Stempi Damgası",
    "pl": "+1 Pieczątka Stempi w {m}",
    "hi": "{m} में +1 स्टेम्पी-मुहर",
    "fr": "+1 Tampon Stempi en {m}"
  },
  "stempi.stars.total": {
    "es": "Área {m}: {mod} ★ · Total: {tot} ★",
    "de": "Bereich {m}: {mod} ★ · Gesamt: {tot} ★",
    "en": "Skill {m}: {mod} ★ · Total: {tot} ★",
    "tr": "Alan {m}: {mod} ★ · Toplam: {tot} ★",
    "pl": "Dział {m}: {mod} ★ · Łącznie: {tot} ★",
    "hi": "क्षेत्र {m}: {mod} ★ · कुल: {tot} ★",
    "fr": "Module {m} : {mod} ★ · Total : {tot} ★"
  },
  "stempi.stars.cabinet": {
    "es": "Stempelpass Stempi",
    "de": "Stempi-Stempelpass",
    "en": "Stempi Stempelpass",
    "tr": "Stempi Stempelpass",
    "pl": "Stempelpass Stempi",
    "hi": "स्टेम्पी स्टेम्पलपास",
    "fr": "Passeport de tampons Stempi"
  },
  "stempi.companion.intro": {
    "es": "¡Hola! Leé la consigna con calma. Al terminar te califico y te doy tu sello.",
    "de": "Hallo! Lies die Aufgabe in Ruhe durch. Am Ende gebe ich dir deine Note und deinen Stempel!",
    "en": "Hello! Read the task carefully. At the end I'll give you your grade and your stamp!",
    "tr": "Merhaba! Görevi dikkatlice oku. Sonunda sana notunu ve damganı vereceğim!",
    "pl": "Cześć! Przeczytaj uważnie zadanie. Na koniec dam Ci ocenę i Twoją pieczątkę!",
    "hi": "नमस्ते! कार्य को ध्यान से पढ़ें। अंत में मैं आपको आपकी श्रेणी और मुहर दूँगा!",
    "fr": "Bonjour ! Lisez calmement la consigne. À la fin, je vous donne votre note et vos XP !"
  },
  "stempi.exam.banner.title": {
    "es": "Stempi te acompaña en {exam} {level}",
    "de": "Stempi begleitet dich durch {exam} {level}",
    "en": "Stempi accompanies you through {exam} {level}",
    "tr": "Stempi {exam} {level} boyunca sana eşlik ediyor",
    "pl": "Stempi towarzyszy Ci w {exam} {level}",
    "hi": "स्टेम्पी {exam} {level} में आपका मार्गदर्शन करता है",
    "fr": "{exam} · {level} — Préparation ciblée"
  },
  "stempi.exam.banner.sub": {
    "es": "Elegí un módulo para practicar. ¡Llená tu Stempelpass con sellos oficiales!",
    "de": "Wähle ein Modul aus. Löse Aufgaben und sammle Stempi-Stempel für deinen Stempelpass!",
    "en": "Choose a module to practice. Solve exercises and collect Stempi stamps for your Stempelpass!",
    "tr": "Pratik yapmak için bir modül seç. Görevleri çöz ve Stempelpass için damgaları topla!",
    "pl": "Wybierz moduł do ćwiczeń. Rozwiązuj zadania i zbieraj pieczątki do swojego Stempelpass!",
    "hi": "अभ्यास करने के लिए एक मॉड्यूल चुनें। कार्यों को हल करें और अपने स्टेम्पलपास के लिए मुहरें एकत्र करें!",
    "fr": "Choisissez un module ci-dessous, gagnez des XP et débloquez votre badge Ready !"
  },
  "stempi.stars.label": {
    "es": "Sellos Stempi",
    "de": "Stempi-Stempel",
    "en": "Stempi-Stamps",
    "tr": "Stempi Damgaları",
    "pl": "Pieczątki Stempi",
    "hi": "स्टेम्पी मुहरें",
    "fr": "Tampons Stempi"
  },
  "group.goethe.lesen.teil1": {
    "es": "Teil 1 · Correos y notas (Richtig/Falsch)",
    "de": "Teil 1 · E-Mails und Notizen (Richtig/Falsch)",
    "en": "Part 1 · Emails and notes (True/False)",
    "tr": "Bölüm 1 · E-postalar ve notlar (Doğru/Yanlış)",
    "pl": "Część 1 · E-maile i notatki (Prawda/Fałsz)",
    "hi": "भाग 1 · ईमेल और नोट्स (सही/गलत)",
    "fr": "Partie 1 · E-mails et notes (Vrai/Faux)"
  },
  "group.goethe.lesen.teil1.desc": {
    "es": "Correos y notas (Richtig/Falsch)",
    "de": "E-Mails und Notizen (Richtig/Falsch)",
    "en": "Emails and notes (True/False)",
    "tr": "E-postalar ve notlar (Doğru/Yanlış)",
    "pl": "E-maile i notatki (Prawda/Fałsz)",
    "hi": "ईमेल और नोट्स (सही/गलत)",
    "fr": "E-mails et notes (Vrai/Faux)"
  },
  "group.goethe.lesen.teil2": {
    "es": "Teil 2 · Anuncios (a/b)",
    "de": "Teil 2 · Anzeigen (a/b)",
    "en": "Part 2 · Advertisements (a/b)",
    "tr": "Bölüm 2 · İlanlar (a/b)",
    "pl": "Część 2 · Ogłoszenia (a/b)",
    "hi": "भाग 2 · विज्ञापन (a/b)",
    "fr": "Partie 2 · Petites annonces (a/b)"
  },
  "group.goethe.lesen.teil2.desc": {
    "es": "Anuncios (a/b)",
    "de": "Anzeigen (a/b)",
    "en": "Advertisements (a/b)",
    "tr": "İlanlar (a/b)",
    "pl": "Ogłoszenia (a/b)",
    "hi": "विज्ञापन (a/b)",
    "fr": "Petites annonces (a/b)"
  },
  "group.goethe.lesen.teil3": {
    "es": "Teil 3 · Carteles (Richtig/Falsch)",
    "de": "Teil 3 · Schilder und Aushänge (Richtig/Falsch)",
    "en": "Part 3 · Signs and notices (True/False)",
    "tr": "Bölüm 3 · Tabelalar ve duyurular (Doğru/Yanlış)",
    "pl": "Część 3 · Tablice i ogłoszenia (Prawda/Fałsz)",
    "hi": "भाग 3 · संकेत और नोटिस (सही/गलत)",
    "fr": "Partie 3 · Panneaux et avis (Vrai/Faux)"
  },
  "group.goethe.lesen.teil3.desc": {
    "es": "Carteles (Richtig/Falsch)",
    "de": "Schilder und Aushänge (Richtig/Falsch)",
    "en": "Signs and notices (True/False)",
    "tr": "Tabelalar ve duyurular (Doğru/Yanlış)",
    "pl": "Tablice i ogłoszenia (Prawda/Fałsz)",
    "hi": "संकेत और नोटिस (सही/गलत)",
    "fr": "Panneaux et avis (Vrai/Faux)"
  },
  "lp.f1.t": {
    "es": "Ejercicios en formato de examen",
    "de": "Übungen im Prüfungsformat",
    "en": "Exam-format exercises",
    "tr": "Sınav formatında alıştırmalar",
    "pl": "Ćwiczenia w formacie egzaminu",
    "hi": "परीक्षा-प्रारूप के अभ्यास",
    "fr": "Exercices au format examen"
  },
  "lp.f1.s": {
    "es": "De A1 a B2: Hören, Lesen, Schreiben, Sprechen",
    "de": "Von A1 bis B2: Hören, Lesen, Schreiben, Sprechen",
    "en": "A1 to B2: Hören, Lesen, Schreiben, Sprechen",
    "tr": "A1’den B2’ye: Hören, Lesen, Schreiben, Sprechen",
    "pl": "Od A1 do B2: Hören, Lesen, Schreiben, Sprechen",
    "hi": "A1 से B2 तक: Hören, Lesen, Schreiben, Sprechen",
    "fr": "De A1 à B2 : Hören, Lesen, Schreiben, Sprechen"
  },
  "lp.f2.t": {
    "es": "Explicaciones en tu idioma",
    "de": "Erklärungen in deiner Sprache",
    "en": "Explanations in your language",
    "tr": "Kendi dilinde açıklamalar",
    "pl": "Wyjaśnienia w twoim języku",
    "hi": "आपकी भाषा में व्याख्याएँ",
    "fr": "Explications dans votre langue"
  },
  "lp.f3.t": {
    "es": "Modo examen con reloj",
    "de": "Prüfungsmodus mit Uhr",
    "en": "Exam mode with timer",
    "tr": "Zaman sayaçlı sınav modu",
    "pl": "Tryb egzaminu z zegarem",
    "hi": "घड़ी के साथ परीक्षा मोड",
    "fr": "Mode examen avec minuteur"
  },
  "lp.f3.s": {
    "es": "Simulá el examen con tiempo y puntaje",
    "de": "Simuliere die Prüfung mit Zeit und Punkten",
    "en": "Simulate the exam with time and score",
    "tr": "Sınavı süre ve puanla simüle et",
    "pl": "Zasymuluj egzamin z czasem i punktami",
    "hi": "समय और अंकों के साथ परीक्षा का अभ्यास करें",
    "fr": "Simulez l'examen avec chrono et score"
  },
  "lp.exams.go": {
    "es": "Practicar",
    "de": "Üben",
    "en": "Practise",
    "tr": "Alıştır",
    "pl": "Ćwicz",
    "hi": "अभ्यास करें",
    "fr": "S'entraîner"
  },
  "lp.unit": {
    "es": "ejercicios",
    "de": "Übungen",
    "en": "exercises",
    "tr": "alıştırma",
    "pl": "ćwiczeń",
    "hi": "अभ्यास",
    "fr": "exercices"
  },
  "lp.d.goethe": {
    "es": "Certificado del Goethe-Institut. Cuatro destrezas, de A1 a B2.",
    "de": "Zertifikat des Goethe-Instituts. Vier Fertigkeiten, von A1 bis B2.",
    "en": "Goethe-Institut certificate. Four skills, from A1 to B2.",
    "tr": "Goethe-Institut sertifikası. Dört beceri, A1’den B2’ye.",
    "pl": "Certyfikat Goethe-Institut. Cztery sprawności, od A1 do B2.",
    "hi": "Goethe-Institut प्रमाणपत्र। चार कौशल, A1 से B2 तक।",
    "fr": "Certificat du Goethe-Institut. Quatre compétences, de A1 à B2."
  },
  "lp.d.telc": {
    "es": "Muy usado en Alemania para trabajo e integración, de A1 a B2.",
    "de": "Weit verbreitet in Deutschland für Beruf und Integration, A1 bis B2.",
    "en": "Widely used in Germany for work and integration, A1 to B2.",
    "tr": "Almanya’da iş ve entegrasyon için yaygın, A1–B2.",
    "pl": "Popularny w Niemczech w pracy i integracji, A1–B2.",
    "hi": "जर्मनी में काम और एकीकरण के लिए प्रचलित, A1–B2।",
    "fr": "Très demandé en Allemagne pour le travail et l'intégration, A1 à B2."
  },
  "lp.d.oesd": {
    "es": "Diploma austriaco ÖSD, versión Austria, de A1 a B2.",
    "de": "Österreichisches Sprachdiplom ÖSD, Österreich-Version, A1 bis B2.",
    "en": "Austrian language diploma ÖSD, Austria version, A1 to B2.",
    "tr": "Avusturya dil diploması ÖSD, Avusturya sürümü, A1–B2.",
    "pl": "Austriacki dyplom językowy ÖSD, wersja austriacka, A1–B2.",
    "hi": "ऑस्ट्रियाई भाषा डिप्लोमा ÖSD, ऑस्ट्रिया संस्करण, A1–B2।",
    "fr": "Diplôme autrichien ÖSD, version Autriche, A1 à B2."
  },
  "lp.d.oif": {
    "es": "Examen «Fit für Österreich» del ÖIF, de A1 a A2.",
    "de": "Prüfung «Fit für Österreich» des ÖIF, A1 bis A2.",
    "en": "ÖIF exam “Fit für Österreich”, A1 to A2.",
    "tr": "ÖIF’in «Fit für Österreich» sınavı, A1–A2.",
    "pl": "Egzamin ÖIF «Fit für Österreich», A1–A2.",
    "hi": "ÖIF की «Fit für Österreich» परीक्षा, A1–A2।",
    "fr": "Examen ÖIF « Fit für Österreich », A1 à A2."
  },
  "lp.d.dtz": {
    "es": "Deutsch-Test für Zuwanderer: examen del curso de integración, A2–B1.",
    "de": "Deutsch-Test für Zuwanderer: Abschluss des Integrationskurses, A2–B1.",
    "en": "Deutsch-Test für Zuwanderer: integration course exam, A2–B1.",
    "tr": "Deutsch-Test für Zuwanderer: entegrasyon kursu sınavı, A2–B1.",
    "pl": "Deutsch-Test für Zuwanderer: egzamin kursu integracyjnego, A2–B1.",
    "hi": "Deutsch-Test für Zuwanderer: इंटीग्रेशन कोर्स की परीक्षा, A2–B1।",
    "fr": "Deutsch-Test für Zuwanderer : examen du cours d'intégration, A2–B1."
  },
  "lp.d.dtb": {
    "es": "Deutsch-Test für den Beruf: alemán profesional, B1–B2.",
    "de": "Deutsch-Test für den Beruf: Deutsch im Beruf, B1 bis B2.",
    "en": "Deutsch-Test für den Beruf: German for work, B1 to B2.",
    "tr": "Deutsch-Test für den Beruf: iş hayatı için Almanca, B1–B2.",
    "pl": "Deutsch-Test für den Beruf: niemiecki zawodowy, B1–B2.",
    "hi": "Deutsch-Test für den Beruf: कामकाजी जर्मन, B1–B2।",
    "fr": "Deutsch-Test für den Beruf : allemand professionnel, B1 à B2."
  },
  "lp.d.dtoe": {
    "es": "Deutsch-Test für Österreich: la versión austriaca del DTZ, B1.",
    "de": "Deutsch-Test für Österreich: österreichische Version des DTZ, B1.",
    "en": "Deutsch-Test für Österreich: the Austrian version of the DTZ, B1.",
    "tr": "Deutsch-Test für Österreich: DTZ’nin Avusturya sürümü, B1.",
    "pl": "Deutsch-Test für Österreich: austriacka wersja DTZ, B1.",
    "hi": "Deutsch-Test für Österreich: DTZ का ऑस्ट्रियाई संस्करण, B1।",
    "fr": "Deutsch-Test für Österreich : la version autrichienne du DTZ, B1."
  },
  "lp.d.fide": {
    "es": "Examen de integración suizo con escenas de la vida cotidiana, A1–B1.",
    "de": "Schweizer Integrationsprüfung mit Alltagssituationen, A1 bis B1.",
    "en": "Swiss integration exam with everyday situations, A1 to B1.",
    "tr": "Günlük durumlarla İsviçre entegrasyon sınavı, A1–B1.",
    "pl": "Szwajcarski egzamin integracyjny z sytuacjami z życia, A1–B1.",
    "hi": "रोज़मर्रा की स्थितियों वाली स्विस इंटीग्रेशन परीक्षा, A1–B1।",
    "fr": "Examen suisse d'intégration avec situations du quotidien, A1 à B1."
  },
  "lp.d.kde": {
    "es": "Test de alemán para la naturalización en el cantón de Zúrich, A2–B1.",
    "de": "Deutschtest im Einbürgerungsverfahren im Kanton Zürich, A2 bis B1.",
    "en": "German test for naturalisation in the canton of Zurich, A2 to B1.",
    "tr": "Zürih kantonunda vatandaşlık için Almanca testi, A2–B1.",
    "pl": "Test niemieckiego do naturalizacji w kantonie Zurych, A2–B1.",
    "hi": "ज़्यूरिख़ कैंटन में नागरिकता के लिए जर्मन परीक्षा, A2–B1।",
    "fr": "Test d'allemand pour la naturalisation dans le canton de Zurich, A2 à B1."
  },
  "lp.d.pflege": {
    "es": "Examen telc para personal de enfermería en Alemania, nivel B2.",
    "de": "telc-Prüfung für Pflegekräfte in Deutschland, Niveau B2.",
    "en": "telc exam for nursing staff in Germany, level B2.",
    "tr": "Almanya’da hemşirelik personeli için telc sınavı, B2.",
    "pl": "Egzamin telc dla personelu pielęgniarskiego w Niemczech, B2.",
    "hi": "जर्मनी में नर्सिंग स्टाफ़ के लिए telc परीक्षा, स्तर B2।",
    "fr": "Examen telc pour le personnel soignant en Allemagne, niveau B2."
  },
  "lp.d.testdaf": {
    "es": "Examen para estudiar en Alemania, en papel o digital, nivel B2.",
    "de": "Prüfung fürs Studium in Deutschland, auf Papier oder digital, B2.",
    "en": "Exam for university study in Germany, paper or digital, B2.",
    "tr": "Almanya’da üniversite için sınav, kâğıt veya dijital, B2.",
    "pl": "Egzamin na studia w Niemczech, papierowy lub cyfrowy, B2.",
    "hi": "जर्मनी में विश्वविद्यालय की पढ़ाई के लिए परीक्षा, काग़ज़ या डिजिटल, B2।",
    "fr": "Examen pour les études supérieures en Allemagne, papier ou numérique, B2."
  },
  "lp.d.lid": {
    "es": "Test de nacionalización «Leben in Deutschland»: 33 preguntas.",
    "de": "Einbürgerungstest «Leben in Deutschland»: 33 Fragen.",
    "en": "Citizenship test “Leben in Deutschland”: 33 questions.",
    "tr": "Vatandaşlık testi «Leben in Deutschland»: 33 soru.",
    "pl": "Test obywatelski «Leben in Deutschland»: 33 pytania.",
    "hi": "नागरिकता परीक्षा «Leben in Deutschland»: 33 प्रश्न।",
    "fr": "Test de citoyenneté « Leben in Deutschland » : 33 questions."
  },
  "lp.d.onset": {
    "es": "Examen online de admisión universitaria, basado en C-Tests.",
    "de": "Online-Test für die Uni-Zulassung, basiert auf C-Tests.",
    "en": "Online university admission test, based on C-Tests.",
    "tr": "C-Test tabanlı online üniversite kabul sınavı.",
    "pl": "Online-owy egzamin wstępny na uczelnię oparty na C-Testach.",
    "hi": "C-Test पर आधारित ऑनलाइन विश्वविद्यालय प्रवेश परीक्षा।",
    "fr": "Test d'admission universitaire en ligne, basé sur des C-Tests."
  },
  "lp.steps.eyebrow": {
    "es": "Del primer ejercicio al día del examen",
    "de": "Von der ersten Übung bis zum Prüfungstag",
    "en": "From first exercise to exam day",
    "tr": "İlk alıştırmadan sınav gününe",
    "pl": "Od pierwszego ćwiczenia do dnia egzaminu",
    "hi": "पहले अभ्यास से परीक्षा के दिन तक",
    "fr": "Du premier exercice au jour J"
  },
  "lp.steps.h2": {
    "es": "Una forma más clara de prepararte",
    "de": "Ein klarerer Weg zur Vorbereitung",
    "en": "A clearer way to prepare",
    "tr": "Hazırlanmanın daha net bir yolu",
    "pl": "Jaśniejszy sposób przygotowania",
    "hi": "तैयारी का एक साफ़ तरीका",
    "fr": "Une façon plus claire de se préparer"
  },
  "lp.steps.lead": {
    "es": "Un recorrido ordenado, pensado para tu examen de alemán.",
    "de": "Ein geordneter Weg, gemacht für deine Deutschprüfung.",
    "en": "One clear path, built around your German exam.",
    "tr": "Almanca sınavına göre düzenlenmiş net bir yol.",
    "pl": "Jedna uporządkowana ścieżka dla twojego egzaminu z niemieckiego.",
    "hi": "आपकी जर्मन परीक्षा के लिए बनी एक व्यवस्थित राह।",
    "fr": "Un parcours clair, construit autour de votre examen d'allemand."
  },
  "lp.s1.tag": {
    "es": "Tu examen, tu ruta",
    "de": "Deine Prüfung, dein Weg",
    "en": "Your exam, your route",
    "tr": "Senin sınavın, senin rotan",
    "pl": "Twój egzamin, twoja droga",
    "hi": "आपकी परीक्षा, आपका रास्ता",
    "fr": "Votre examen, votre parcours"
  },
  "lp.s1.t": {
    "es": "Elegí el examen que encaja con tu plan",
    "de": "Wähle die Prüfung, die zu deinem Plan passt",
    "en": "Choose the exam that fits your plan",
    "tr": "Planına uyan sınavı seç",
    "pl": "Wybierz egzamin pasujący do twojego planu",
    "hi": "अपनी योजना के अनुसार परीक्षा चुनें",
    "fr": "Choisissez l'examen adapté à votre projet"
  },
  "lp.s1.p": {
    "es": "Goethe, telc, ÖSD, ÖIF, DTZ, fide y más: elegí tu examen y entrá directo al nivel y al formato que necesitás.",
    "de": "Goethe, telc, ÖSD, ÖIF, DTZ, fide und mehr: Wähle deine Prüfung und gehe direkt zu Niveau und Format.",
    "en": "Goethe, telc, ÖSD, ÖIF, DTZ, fide and more: pick your exam and jump straight to the level and format you need.",
    "tr": "Goethe, telc, ÖSD, ÖIF, DTZ, fide ve daha fazlası: sınavını seç, ihtiyacın olan seviye ve formata doğrudan geç.",
    "pl": "Goethe, telc, ÖSD, ÖIF, DTZ, fide i więcej: wybierz egzamin i przejdź od razu do poziomu i formatu.",
    "hi": "Goethe, telc, ÖSD, ÖIF, DTZ, fide और अन्य: अपनी परीक्षा चुनें और सीधे अपने स्तर व प्रारूप पर जाएँ।",
    "fr": "Goethe, telc, ÖSD, ÖIF, DTZ, fide et plus encore : choisissez votre examen et accédez directement au niveau et au format voulus."
  },
  "lp.m1.q": {
    "es": "¿Qué examen preparás?",
    "de": "Welche Prüfung bereitest du vor?",
    "en": "Which exam are you preparing for?",
    "tr": "Hangi sınava hazırlanıyorsun?",
    "pl": "Do jakiego egzaminu się przygotowujesz?",
    "hi": "आप किस परीक्षा की तैयारी कर रहे हैं?",
    "fr": "Quel examen préparez-vous ?"
  },
  "lp.s2.tag": {
    "es": "Práctica con formato real",
    "de": "Üben im echten Format",
    "en": "Practice in the real format",
    "tr": "Gerçek formatta alıştırma",
    "pl": "Ćwiczenia w prawdziwym formacie",
    "hi": "असली प्रारूप में अभ्यास",
    "fr": "Entraînez-vous au format réel"
  },
  "lp.s3.tag": {
    "es": "Corregir y entender",
    "de": "Korrigieren und verstehen",
    "en": "Check and understand",
    "tr": "Düzelt ve anla",
    "pl": "Sprawdź i zrozum",
    "hi": "जाँचें और समझें",
    "fr": "Vérifiez et comprenez"
  },
  "lp.m3.label": {
    "es": "Explicación",
    "de": "Erklärung",
    "en": "Explanation",
    "tr": "Açıklama",
    "pl": "Wyjaśnienie",
    "hi": "व्याख्या",
    "fr": "Explication"
  },
  "lp.m3.exp": {
    "es": "Tras «mit» siempre va dativo: «mit dem Bus».",
    "de": "Nach «mit» steht immer der Dativ: «mit dem Bus».",
    "en": "After “mit” the dative is always used: “mit dem Bus”.",
    "tr": "«mit» her zaman datif ister: «mit dem Bus».",
    "pl": "Po «mit» zawsze stoi celownik: «mit dem Bus».",
    "hi": "«mit» के बाद हमेशा Dativ आता है: «mit dem Bus»।",
    "fr": "Après « mit », on utilise toujours le datif : « mit dem Bus »."
  },
  "lp.s4.tag": {
    "es": "Modo examen y progreso",
    "de": "Prüfungsmodus und Fortschritt",
    "en": "Exam mode and progress",
    "tr": "Sınav modu ve ilerleme",
    "pl": "Tryb egzaminu i postępy",
    "hi": "परीक्षा मोड और प्रगति",
    "fr": "Mode examen et progression"
  },
  "lp.s4.t": {
    "es": "Simulá el examen y seguí tu avance",
    "de": "Simuliere die Prüfung und verfolge deinen Fortschritt",
    "en": "Simulate the exam and track your progress",
    "tr": "Sınavı simüle et ve ilerlemeni takip et",
    "pl": "Zasymuluj egzamin i śledź postępy",
    "hi": "परीक्षा का अभ्यास करें और अपनी प्रगति देखें",
    "fr": "Simulez l'examen et suivez vos progrès"
  },
  "lp.s4.p": {
    "es": "Probá el modo examen con reloj y puntaje. Sumá sellos y racha diaria y mirá tu avance por destreza.",
    "de": "Probiere den Prüfungsmodus mit Uhr und Punkten aus. Sammle Stempel und tägliche Serie und sieh deinen Fortschritt je Fertigkeit.",
    "en": "Try exam mode with a timer and score. Collect stamps and a daily streak and see your progress by skill.",
    "tr": "Süre ve puanlı sınav modunu dene. Damga ve günlük seri topla, becerilere göre ilerlemeni gör.",
    "pl": "Wypróbuj tryb egzaminu z zegarem i punktami. Zbieraj pieczątki i dzienną serię i zobacz postępy w każdej sprawności.",
    "hi": "घड़ी और अंकों वाला परीक्षा मोड आज़माएँ। स्टैम्प और दैनिक सिलसिला जोड़ें और हर कौशल में प्रगति देखें।",
    "fr": "Testez le mode examen avec chrono et note. Collectionnez des tampons, gardez votre série quotidienne et suivez vos progrès par compétence."
  },
  "lp.m4.label": {
    "es": "Modo examen",
    "de": "Prüfungsmodus",
    "en": "Exam mode",
    "tr": "Sınav modu",
    "pl": "Tryb egzaminu",
    "hi": "परीक्षा मोड",
    "fr": "Mode examen"
  },
  "lp.mock.note": {
    "es": "Ejemplos ilustrativos",
    "de": "Illustrative Beispiele",
    "en": "Illustrative examples",
    "tr": "Örnek görseller",
    "pl": "Przykłady poglądowe",
    "hi": "उदाहरण चित्रण",
    "fr": "Exemples illustratifs"
  },
  "lp.price.eyebrow": {
    "es": "Precios y acceso",
    "de": "Preise & Zugang",
    "en": "Pricing & access",
    "fr": "Tarifs et accès",
    "tr": "Fiyatlar ve erişim",
    "pl": "Ceny i dostęp",
    "hi": "मूल्य और पहुँच"
  },
  "lp.price.h2": {
    "es": "Por examen o acceso total",
    "de": "Einzeln pro Prüfung oder All-Access",
    "en": "Per exam or All-Access",
    "fr": "Par examen ou All-Access",
    "tr": "Tek sınav veya Tüm Erişim",
    "pl": "Jeden egzamin lub All-Access",
    "hi": "एक परीक्षा या ऑल-एक्सेस"
  },
  "lp.price.lead": {
    "es": "Paga solo por tu nivel y examen (pago único, sin suscripción) o elige All-Access.",
    "de": "Zahle nur für dein Prüfungsniveau — als Einmalzahlung ohne Abo oder flexibel monatlich.",
    "en": "Pay only for your exam level (one-time payment, no subscription) or choose flexible All-Access.",
    "fr": "Payez uniquement pour votre examen et niveau (paiement unique, sans abonnement) ou choisissez All-Access.",
    "tr": "Sadece kendi sınav seviyen için öde (tek seferlik, aboneliksiz) veya esnek Tüm Erişim seç.",
    "pl": "Płać tylko za swój egzamin i poziom (jednorazowo, bez abonamentu) lub wybierz All-Access.",
    "hi": "केवल अपनी परीक्षा और स्तर के लिए भुगतान करें (बिना सब्सक्रिप्शन एकमुश्त) या ऑल-एक्सेस चुनें।"
  },
  "lp.p1.t": {
    "es": "Gratis · Cuenta",
    "de": "Gratis · Konto",
    "en": "Free · Account",
    "fr": "Gratuit · Compte",
    "tr": "Ücretsiz · Hesap",
    "pl": "Darmowe · Konto",
    "hi": "मुफ़्त · खाता"
  },
  "lp.p2.t": {
    "es": "Paquete de examen",
    "de": "Einzel-Prüfungspaket",
    "en": "Single Exam Pass",
    "fr": "Pass Examen Unique",
    "tr": "Tek Sınav Paketi",
    "pl": "Pakiet jednego egzaminu",
    "hi": "सिंगल एग्जाम पास"
  },
  "lp.p2.big": {
    "es": "desde 7,90 €",
    "de": "ab 7,90 €",
    "en": "from €7.90",
    "fr": "à partir de 7,90 €",
    "tr": "7,90 €'dan",
    "pl": "od 7,90 €",
    "hi": "7,90 € से"
  },
  "lp.p.perday": {
    "es": "ejercicios por día",
    "de": "Übungen pro Tag",
    "en": "exercises per day",
    "tr": "günde alıştırma",
    "pl": "ćwiczeń dziennie",
    "hi": "प्रतिदिन अभ्यास",
    "fr": "exercices par jour"
  },
  "lp.p.renew": {
    "es": "Los cupos se renuevan cada medianoche.",
    "de": "Die Kontingente werden jede Mitternacht erneuert.",
    "en": "Daily limits reset every midnight.",
    "tr": "Günlük haklar her gece yarısı yenilenir.",
    "pl": "Limity odnawiają się każdej północy.",
    "hi": "सीमाएँ हर आधी रात को नवीनीकृत होती हैं।",
    "fr": "Les quotas quotidiens sont réinitialisés chaque soir à minuit."
  },
  "lp.p3.big": {
    "es": "Sin límite",
    "de": "Unbegrenzt",
    "en": "Unlimited",
    "tr": "Sınırsız",
    "pl": "Bez limitu",
    "hi": "असीमित",
    "fr": "Illimité"
  },
  "login.email.ph": {
    "es": "nombre@ejemplo.com",
    "de": "name@beispiel.de",
    "en": "name@example.com",
    "tr": "ad@ornek.com",
    "pl": "imie@przyklad.pl",
    "hi": "name@example.com",
    "fr": "nom@exemple.com"
  },
  "hoeren.note.once": {
    "es": "Como en el examen: escuchás el texto una sola vez.",
    "de": "Wie im Examen: Du hörst den Text nur einmal.",
    "en": "As in the exam: you hear the text only once.",
    "tr": "Sınavdaki gibi: Metni yalnızca bir kez dinlersin.",
    "pl": "Jak na egzaminie: tekst słyszysz tylko raz.",
    "hi": "परीक्षा की तरह: आप पाठ केवल एक बार सुनते हैं।",
    "fr": "Comme à l'examen : vous n'entendez le texte qu'une seule fois."
  },
  "hoeren.note.twice": {
    "es": "Como en el examen: escuchás el texto dos veces (reproducí la grabación dos veces).",
    "de": "Wie im Examen: Du hörst den Text zweimal (spiele die Aufnahme zweimal ab).",
    "en": "As in the exam: you hear the text twice (play the recording twice).",
    "tr": "Sınavdaki gibi: Metni iki kez dinlersin (kaydı iki kez çal).",
    "pl": "Jak na egzaminie: tekst słyszysz dwa razy (odtwórz nagranie dwa razy).",
    "hi": "परीक्षा की तरह: आप पाठ दो बार सुनते हैं (रिकॉर्डिंग दो बार चलाएँ)।",
    "fr": "Comme à l'examen : vous entendez le texte deux fois (lancez l'enregistrement deux fois)."
  },
  "hoeren.note.twiceInFile": {
    "es": "Como en el examen: escuchás la conversación dos veces. La grabación ya incluye las dos repeticiones: reproducila una sola vez.",
    "de": "Wie im Examen: Du hörst das Gespräch zweimal. Die Aufnahme enthält beide Wiederholungen: Spiele sie nur einmal ab.",
    "en": "As in the exam: you hear the conversation twice. The recording already includes both repetitions: play it only once.",
    "tr": "Sınavdaki gibi: Konuşmayı iki kez dinlersin. Kayıt iki tekrarı da içerir: yalnızca bir kez çal.",
    "pl": "Jak na egzaminie: rozmowę słyszysz dwa razy. Nagranie zawiera już oba powtórzenia: odtwórz je tylko raz.",
    "hi": "परीक्षा की तरह: आप बातचीत दो बार सुनते हैं। रिकॉर्डिंग में दोनों दोहराव पहले से शामिल हैं: इसे केवल एक बार चलाएँ।",
    "fr": "Comme à l'examen : vous entendez le dialogue deux fois. L'enregistrement inclut déjà les deux répétitions : ne le lancez qu'une fois."
  },
  "lp.p1.unit": {
    "es": "Vista previa sin perfil · Test de nivel y sistema XP con perfil",
    "de": "Vorschau ohne Profil · Einstufungstest & XP-System mit Profil",
    "en": "Preview without profile · Placement test & XP system with profile",
    "fr": "Aperçu sans profil · Test de niveau et système XP avec profil",
    "tr": "Profilsiz önizleme · Profilli seviye testi ve XP sistemi",
    "pl": "Podgląd bez profilu · Test poziomu i system XP z profilem",
    "hi": "प्रोफ़ाइल के बिना पूर्वावलोकन · प्रोफ़ाइल के साथ लेवल टेस्ट और XP"
  },
  "lp.p1.note": {
    "es": "Cupo diario limitado, sin tarjeta.",
    "de": "Begrenztes Tageskontingent, ohne Kreditkarte.",
    "en": "Limited daily quota, no credit card.",
    "fr": "Quota quotidien limité, sans carte bancaire.",
    "tr": "Sınırlı günlük kota, kredi kartı gerekmez.",
    "pl": "Ograniczony limit dzienny, bez karty.",
    "hi": "सीमित दैनिक कोटा, बिना कार्ड के।"
  },
  "lp.p2.unit": {
    "es": "1 examen + 1 nivel · 30 días o 3 meses (pago único, sin suscripción)",
    "de": "1 Prüfung + 1 Niveau · 30 Tage oder 3 Monate (Einmalzahlung, kein Abo)",
    "en": "1 exam + 1 level · 30 days or 3 months (one-time, no subscription)",
    "fr": "1 examen + 1 niveau · 30 jours ou 3 mois (paiement unique, sans abonnement)",
    "tr": "1 sınav + 1 seviye · 30 gün veya 3 ay (tek seferlik, aboneliksiz)",
    "pl": "1 egzamin + 1 poziom · 30 dni lub 3 miesiące (jednorazowo, bez abonamentu)",
    "hi": "1 परीक्षा + 1 स्तर · 30 दिन या 3 महीने (एकमुश्त, बिना सब्सक्रिप्शन)"
  },
  "lp.p2.note": {
    "es": "A1/A2: 7,90 € · B1: 9,90 € · B2/TestDaF/Beruf: 12,90–14,90 €",
    "de": "A1/A2: 7,90 € · B1: 9,90 € · B2/TestDaF/Beruf: 12,90–14,90 €",
    "en": "A1/A2: €7.90 · B1: €9.90 · B2/TestDaF/Beruf: €12.90–14.90",
    "fr": "A1/A2 : 7,90 € · B1 : 9,90 € · B2/TestDaF/Beruf : 12,90–14,90 €",
    "tr": "A1/A2: 7,90 € · B1: 9,90 € · B2/TestDaF/Beruf: 12,90–14,90 €",
    "pl": "A1/A2: 7,90 € · B1: 9,90 € · B2/TestDaF/Beruf: 12,90–14,90 €",
    "hi": "A1/A2: 7,90 € · B1: 9,90 € · B2/TestDaF/Beruf: 12,90–14,90 €"
  },
  "lp.cta2": {
    "es": "Ver paquetes",
    "de": "Pakete ansehen",
    "en": "View packages",
    "fr": "Voir les formules",
    "tr": "Paketleri gör",
    "pl": "Zobacz pakiety",
    "hi": "पैकेज देखें"
  },
  "lp.p3.t": {
    "es": "All-Access Pass",
    "de": "All-Access Pass",
    "en": "All-Access Pass",
    "fr": "Pass All-Access",
    "tr": "Tüm Erişim Pass",
    "pl": "All-Access Pass",
    "hi": "ऑल-एक्सेस पास"
  },
  "lp.p3.unit": {
    "es": "al mes (o 99 €/año) · Los 15 exámenes A1–B2",
    "de": "pro Monat (oder 99 €/Jahr) · Alle 15 Prüfungen A1–B2",
    "en": "per month (or €99/year) · All 15 exams A1–B2",
    "fr": "par mois (ou 99 €/an) · Les 15 examens A1–B2",
    "tr": "aylık (veya yıllık 99 €) · Tüm 15 sınav A1–B2",
    "pl": "miesięcznie (lub 99 €/rok) · Wszystkie 15 egzaminów A1–B2",
    "hi": "प्रति माह (या 99 €/वर्ष) · सभी 15 परीक्षाएँ A1–B2"
  },
  "lp.p3.note": {
    "es": "Cancela cuando quieras · Gratis para profesores con 3+ alumnos.",
    "de": "Jederzeit kündbar · Für Lehrkräfte ab 3 Schülern gratis.",
    "en": "Cancel anytime · Free for teachers with 3+ active students.",
    "fr": "Résiliable à tout moment · Gratuit pour les professeurs dès 3 élèves.",
    "tr": "İstediğin zaman iptal et · 3+ öğrencili öğretmenlere ücretsiz.",
    "pl": "Anuluj w dowolnym momencie · Darmowe dla nauczycieli od 3 uczniów.",
    "hi": "कभी भी रद्द करें · 3+ छात्रों वाले शिक्षकों के लिए मुफ़्त।"
  }
};

window.I18n = (function () {
  const SUPPORTED = ['es', 'de', 'en', 'fr', 'tr', 'pl', 'hi'];
  const NAMES = { es: 'Español', de: 'Deutsch', en: 'English', fr: 'Français', tr: 'Türkçe', pl: 'Polski', hi: 'हिन्दी' };
  const STORAGE_KEY = 'nivelo_lang';

  function getLang() {
    // ?lang=de|en|es|tr|pl|hi in der URL (z. B. von den statischen Seiten) gewinnt und wird gespeichert
    try { const q = new URLSearchParams(window.location.search).get('lang'); if (q && SUPPORTED.includes(q)) { if (localStorage.getItem(STORAGE_KEY) !== q) localStorage.setItem(STORAGE_KEY, q); return q; } } catch (e) { /* ohne URL/Speicher: normale Reihenfolge */ }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
    // Keine gespeicherte Wahl: Standard ist Englisch (die Plattform ist für alle da); Browsersprache nur, wenn sie ausdrücklich unterstützt wird.
    const nav = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(x => String(x).slice(0, 2).toLowerCase());
    for (const l of nav) { if (l !== 'en' && SUPPORTED.includes(l)) return l; if (l === 'en') return 'en'; }
    return 'en';
  }

  function t(key) {
    const entry = window.I18N_DICT[key];
    if (!entry) return key;
    return entry[getLang()] || entry.en || entry.es || key;
  }

  // Interpola {placeholder} dentro del string traducido con los valores dados.
  // Ej: I18n.tf('hub.meta.min', { n: 5 }) -> "5 min" / "5 Min." / etc.
  function tf(key, vars) {
    let s = t(key);
    Object.keys(vars || {}).forEach(k => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  function applyTo(root) {
    root = root || document;
    const lang = getLang();
    document.documentElement.lang = lang;

    root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
    root.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    root.querySelectorAll('[data-i18n-aria-label]').forEach(el => { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label'))); });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'))); });

    // Caso especial: la respuesta de "¿Cuánto cuesta?" interpola dos frases en negrita
    // cuya posición cambia según el idioma (no es un simple textContent/innerHTML 1:1).
    const faqCost = document.getElementById('faqCostAnswer');
    if (faqCost) {
      faqCost.innerHTML = t('faq3.a')
        .replace('{b1}', `<b>${t('faq3.ab')}</b>`)
        .replace('{b2}', `<b>${t('faq3.a2b')}</b>`);
    }
    // Login: "Sin cuenta: <b>5 ejercicios por día</b>." con la parte en negrita traducida aparte.
    const loginLi1 = document.getElementById('loginLi1');
    if (loginLi1) loginLi1.innerHTML = `${t('login.li1.pre')} <b>${t('login.li1.b')}</b>.`;
    const loginLi2 = document.getElementById('loginLi2');
    if (loginLi2) loginLi2.innerHTML = `${t('login.li2.pre')} <b>${t('login.li2.b')}</b>${t('login.li2.post')}`;
    const loginLi3 = document.getElementById('loginLi3');
    if (loginLi3) loginLi3.innerHTML = `${t('login.li3.pre')} <b>${t('login.li3.b')}</b>${t('login.li3.post')}`;

    if (window.I18N_DICT['meta.title'] && !root.querySelector) {}
    if (root === document) {
      if (window.I18N_DICT['meta.title'] && document.querySelector('title[data-i18n-meta]')) document.title = t('meta.title');
      const metaDesc = document.querySelector('meta[name="description"][data-i18n-meta]');
      if (metaDesc) metaDesc.setAttribute('content', t('meta.description'));
    }

    const picker = document.getElementById('langSwitcher');
    if (picker) picker.value = lang;

    document.dispatchEvent(new CustomEvent('i18n:applied', { detail: { lang } }));
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    const changed = localStorage.getItem(STORAGE_KEY) !== lang;
    localStorage.setItem(STORAGE_KEY, lang);
    // Schlanke Daten enthalten nur eine Sprache: bei einem Wechsel die Seite neu laden (nur wenn Daten dieser Art geladen wurden).
    if (changed && window.DATA_LITE_ACTIVE && window.location && typeof window.location.reload === 'function') { window.location.reload(); return; }
    applyTo(document);
  }

  function initSwitcher(selectEl) {
    if (!selectEl) return;
    selectEl.innerHTML = SUPPORTED.map(l => `<option value="${l}">${NAMES[l]}</option>`).join('');
    selectEl.value = getLang();
    selectEl.addEventListener('change', () => setLang(selectEl.value));
  }

  function localizeGroup(g) {
    if (!g) return g;
    const str = String(g).trim();
    if (/Correos\s+y\s+notas/i.test(str)) return t('group.goethe.lesen.teil1') || str;
    if (/Anuncios/i.test(str)) return t('group.goethe.lesen.teil2') || str;
    if (/Carteles/i.test(str)) return t('group.goethe.lesen.teil3') || str;
    return str;
  }

  function localizeGroupDesc(d) {
    if (!d) return d;
    const str = String(d).trim();
    if (/Correos\s+y\s+notas/i.test(str)) return t('group.goethe.lesen.teil1.desc') || str;
    if (/Anuncios/i.test(str)) return t('group.goethe.lesen.teil2.desc') || str;
    if (/Carteles/i.test(str)) return t('group.goethe.lesen.teil3.desc') || str;
    return str;
  }

  function init() {
    const picker = document.getElementById('langSwitcher');
    if (picker) initSwitcher(picker);
    applyTo(document);
  }

  return { t, tf, getLang, setLang, applyTo, init, localizeGroup, localizeGroupDesc, SUPPORTED, NAMES };
})();

document.addEventListener('DOMContentLoaded', () => window.I18n.init());
