/* ============================================================
   EXAM-MODE — Prüfungsmodus (Zeitgeber mit offiziellen Zeiten) und Auswahl «digital oder Papier».
   TestDaF digital (CONFIG.testdafd): Lesen (7 Aufgabentypen, 53 Min.) und Schreiben (2 Aufgaben, 60 Min.) laufen als Folge von Aufgaben mit fester Zeit je Aufgabe, ohne Zurück und mit
   automatischer Weiterleitung (runDigital); Sprechen nutzt denselben vollautomatischen Ablauf wie bei Papier; Hören folgt (Audio).
   Lädt: pruefung.html (Einstiegskarten), modul.html (Hinweis), pruefungsmodus.html (Ablauf), testdaf.html (Auswahl).
   Alle Oberflächentexte in 6 Sprachen (de, es, en, tr, pl, hi) lokal in D (i18n.js bleibt unverändert).

   Prüfungsmodus = dieselben Übungen wie im Üben, aber:
     · pro Prüfungsteil ein Satz Aufgaben (Lesen 3 Texte · Schreiben 1 Aufgabe · Sprechen 7 Aufgaben), zufällig gezogen (bevorzugt noch nicht gelöste);
     · eine Uhr mit der offiziellen Gesamtzeit (Lesen 60 Min., Schreiben 60 Min.); Sprechen läuft vollautomatisch mit den Zeiten jeder Aufgabe;
     · keine Lösungen, Erklärungen oder Musterantworten bis zur Abgabe; unbeantwortete Aufgaben zählen als falsch;
     · Ergebnis am Ende (Punkte und Prozent; keine TDN-Umrechnung, weil die offizielle Skala hier nicht vorliegt).
   Zeiten (Papierversion; Modelltest 01 und «Hinweise und Tipps»): Lesen 60 Min. (inkl. 10 Min. Übertragen; Lesetext 1 höchstens 10, Text 2 und 3 je ca. 20),
   Hören 40 Min. (inkl. 10 Min. Übertragen; braucht Audio, folgt), Schriftlicher Ausdruck 60 Min., Mündlicher Ausdruck ca. 30 Min. (7 aufgenommene Aufgaben).
   Die Engines liefern die Bausteine: finish() (Lesen/Schreiben) und render(mount, ex, {exam:true,…}) (Sprechen).
   ============================================================ */
window.ExamMode = (function () {
  const LANGS = ['de', 'es', 'en', 'tr', 'pl', 'hi'];

  // ---------- Konfiguration je Prüfung ----------
  const CONFIG = {
    testdafp: {
      level: 'B2',
      parts: {
        lesen: { minutes: 60, transfer: 10, tasks: [
          { label: 'Lesetext 1', group: 'Lesen Teil 1 · Kurztexte zuordnen', rec: 10 },
          { label: 'Lesetext 2', group: 'Lesen Teil 2 · Zeitungstext mit Multiple Choice', rec: 20 },
          { label: 'Lesetext 3', group: 'Lesen Teil 3 · Wissenschaftstext: Ja, Nein oder Text sagt dazu nichts', rec: 20 }] },
        hoeren: { minutes: 40, transfer: 10, audio: true },
        schreiben: { minutes: 60, tasks: [{ label: 'Schriftlicher Ausdruck', group: 'Schreiben Teil 1 · Grafiken beschreiben und argumentieren' }] },
        sprechen: { sequence: true, approx: 30, tasks: [1, 2, 3, 4, 5, 6, 7].map(n => ({ label: 'Aufgabe ' + n, aufgabe: n })) }
      }
    }
    ,
    testdafd: {
      level: 'B2', digital: true,
      parts: {
        // Zeit je Aufgabe = timerSec der Übungen (Demo-Version des digitalen TestDaF): Lesen 4+5+15+6+9+7+7 = 53 Min., Schreiben 2 × 30 Min.
        lesen: { digital: true, minutes: 53, tasks: [
          { label: 'Aufgabentyp 1', name: 'Lückentext ergänzen', group: 'Lesen Aufgabentyp 1 · Lückentext ergänzen', sec: 240 },
          { label: 'Aufgabentyp 2', name: 'Textabschnitte ordnen', group: 'Lesen Aufgabentyp 2 · Textabschnitte ordnen', sec: 300 },
          { label: 'Aufgabentyp 3', name: 'Multiple-Choice', group: 'Lesen Aufgabentyp 3 · Multiple-Choice', sec: 900 },
          { label: 'Aufgabentyp 4', name: 'Sprachhandlungen zuordnen', group: 'Lesen Aufgabentyp 4 · Sprachhandlungen zuordnen', sec: 360 },
          { label: 'Aufgabentyp 5', name: 'Aussagen Kategorien zuordnen', group: 'Lesen Aufgabentyp 5 · Aussagen Kategorien zuordnen', sec: 540 },
          { label: 'Aufgabentyp 6', name: 'Aussagen einem Begriffspaar zuordnen', group: 'Lesen Aufgabentyp 6 · Aussagen einem Begriffspaar zuordnen', sec: 420 },
          { label: 'Aufgabentyp 7', name: 'Fehler in Zusammenfassung erkennen', group: 'Lesen Aufgabentyp 7 · Fehler in Zusammenfassung erkennen', sec: 420 }] },
        hoeren: { audio: true, digital: true },
        schreiben: { digital: true, minutes: 60, tasks: [
          { label: 'Aufgabe 1', name: 'Argumentativen Text schreiben', group: 'Schreiben Aufgabe 1 · Argumentativen Text schreiben', sec: 1800 },
          { label: 'Aufgabe 2', name: 'Informationen aus Lesetext und Grafik zusammenfassen', group: 'Schreiben Aufgabe 2 · Informationen aus Lesetext und Grafik zusammenfassen', sec: 1800 }] },
        // Sprechen: Summe aus Vorbereitungs- und Sprechzeit der sieben Aufgaben ca. 24 Min., dazu Lesezeiten; die Gesamtdauer ist hier nicht offiziell belegt
        sprechen: { sequence: true, approx: 25, tasks: [1, 2, 3, 4, 5, 6, 7].map(n => ({ label: 'Aufgabe ' + n, aufgabe: n })) }
      }
    }
  };
  const PART_ORDER = ['lesen', 'hoeren', 'schreiben', 'sprechen'];
  const PART_NAME = { lesen: 'Lesen', hoeren: 'Hören', schreiben: 'Schreiben', sprechen: 'Sprechen' };

  // ---------- Texte: Schlüssel -> [de, es, en, tr, pl, hi] ----------
  const D = {
    'em.title': ['Prüfungsmodus', 'Modo examen', 'Exam mode', 'Sınav modu', 'Tryb egzaminu', 'परीक्षा मोड'],
    'em.cardsLead': ['Dieselben Aufgaben wie beim Üben, aber mit der offiziellen Zeit, ohne Hilfen und mit dem Ergebnis erst am Ende.', 'Los mismos ejercicios que al practicar, pero con el tiempo oficial, sin ayudas y con el resultado recién al final.', 'The same tasks as in practice, but with the official time, no aids and the result only at the end.', 'Alıştırmadaki görevlerin aynısı, ancak resmî süreyle, yardımsız ve sonuç yalnızca en sonda.', 'Te same zadania co podczas ćwiczeń, ale z oficjalnym czasem, bez pomocy i z wynikiem dopiero na końcu.', 'अभ्यास वाले ही कार्य, लेकिन आधिकारिक समय के साथ, बिना मदद के और परिणाम केवल अंत में।'],
    'em.min': ['{n} Min.', '{n} min', '{n} min', '{n} dk', '{n} min', '{n} मिनट'],
    'em.texts': ['{n} Texte', '{n} textos', '{n} texts', '{n} metin', '{n} teksty', '{n} पाठ'],
    'em.taskN': ['{n} Aufgabe', '{n} tarea', '{n} task', '{n} görev', '{n} zadanie', '{n} कार्य'],
    'em.tasksN': ['{n} Aufgaben', '{n} tareas', '{n} tasks', '{n} görev', '{n} zadań', '{n} कार्य'],
    'em.approx': ['ca. {n} Min.', 'aprox. {n} min', 'approx. {n} min', 'yakl. {n} dk', 'ok. {n} min', 'लगभग {n} मिनट'],
    'em.audioSoon': ['Audio folgt', 'Audio próximamente', 'Audio coming', 'Ses yakında', 'Audio wkrótce', 'ऑडियो जल्द'],
    'em.hoerenNote': ['Das Hörverstehen braucht Audiodateien und folgt später (40 Minuten, 3 Hörtexte, 25 Aufgaben).', 'Hörverstehen necesita archivos de audio y llegará más adelante (40 minutos, 3 textos, 25 tareas).', 'Listening needs audio files and will follow later (40 minutes, 3 texts, 25 tasks).', 'Hörverstehen ses dosyaları gerektirir ve daha sonra eklenecek (40 dakika, 3 metin, 25 görev).', 'Hörverstehen wymaga plików audio i pojawi się później (40 minut, 3 teksty, 25 zadań).', 'Hörverstehen के लिए ऑडियो फ़ाइलें चाहिए और यह बाद में आएगा (40 मिनट, 3 पाठ, 25 कार्य)।'],
    'em.back': ['Zurück zum Prüfungsteil', 'Volver a la parte del examen', 'Back to the exam part', 'Sınav bölümüne dön', 'Wróć do części egzaminu', 'परीक्षा भाग पर लौटें'],
    'em.parts': ['Prüfungsteil', 'Parte del examen', 'Exam part', 'Sınav bölümü', 'Część egzaminu', 'परीक्षा भाग'],
    'em.rulesTitle': ['So läuft die Prüfung', 'Cómo funciona el examen', 'How the exam works', 'Sınav nasıl işler', 'Jak przebiega egzamin', 'परीक्षा कैसे चलती है'],
    'em.r.lesen1': ['Zeit: {m} Minuten für alle drei Lesetexte. Die Uhr läuft bis zur Abgabe weiter.', 'Tiempo: {m} minutos para los tres textos. El reloj sigue hasta que entregás.', 'Time: {m} minutes for all three texts. The clock keeps running until you hand in.', 'Süre: üç metin için {m} dakika. Saat teslim edene kadar işler.', 'Czas: {m} minut na wszystkie trzy teksty. Zegar biegnie do oddania pracy.', 'समय: तीनों पाठों के लिए {m} मिनट। जमा करने तक घड़ी चलती रहती है।'],
    'em.r.lesen2': ['Empfehlung der Prüfung: Lesetext 1 höchstens 10 Minuten, Lesetext 2 und 3 je etwa 20 Minuten.', 'Recomendación del examen: Lesetext 1 como máximo 10 minutos, Lesetext 2 y 3 unos 20 minutos cada uno.', 'Recommendation of the exam: text 1 at most 10 minutes, texts 2 and 3 about 20 minutes each.', 'Sınavın önerisi: 1. metin en fazla 10, 2. ve 3. metin yaklaşık 20’şer dakika.', 'Zalecenie egzaminu: tekst 1 najwyżej 10 minut, teksty 2 i 3 po około 20 minut.', 'परीक्षा की सलाह: पाठ 1 अधिकतम 10 मिनट, पाठ 2 और 3 लगभग 20-20 मिनट।'],
    'em.r.lesen3': ['Du kannst alle Texte frei wechseln und Antworten bis zur Abgabe ändern. Unbeantwortete Aufgaben zählen als falsch.', 'Podés cambiar libremente entre los textos y modificar respuestas hasta entregar. Las tareas sin responder cuentan como incorrectas.', 'You can switch freely between texts and change answers until you hand in. Unanswered tasks count as wrong.', 'Metinler arasında serbestçe geçebilir, teslim edene kadar cevapları değiştirebilirsin. Cevapsız görevler yanlış sayılır.', 'Możesz swobodnie przechodzić między tekstami i zmieniać odpowiedzi do oddania. Zadania bez odpowiedzi liczą się jako błędne.', 'आप पाठों के बीच स्वतंत्र रूप से जा सकते हैं और जमा करने तक उत्तर बदल सकते हैं। बिना उत्तर वाले कार्य गलत गिने जाते हैं।'],
    'em.r.schreiben1': ['Zeit: {m} Minuten für eine Aufgabe (Grafiken beschreiben, dann argumentieren). Die Uhr läuft bis zur Abgabe weiter.', 'Tiempo: {m} minutos para una tarea (describir gráficos y luego argumentar). El reloj sigue hasta que entregás.', 'Time: {m} minutes for one task (describe graphs, then argue). The clock keeps running until you hand in.', 'Süre: tek görev için {m} dakika (grafikleri betimle, sonra tartış). Saat teslim edene kadar işler.', 'Czas: {m} minut na jedno zadanie (opisz wykresy, potem argumentuj). Zegar biegnie do oddania pracy.', 'समय: एक कार्य के लिए {m} मिनट (ग्राफ़ का वर्णन करें, फिर तर्क दें)। जमा करने तक घड़ी चलती रहती है।'],
    'em.r.schreiben2': ['Die Musterlösung und die Checkliste zur Selbstbewertung siehst du erst nach der Abgabe.', 'La solución modelo y la lista de autoevaluación aparecen recién después de entregar.', 'The model answer and the self-assessment checklist appear only after you hand in.', 'Örnek çözüm ve öz değerlendirme listesi ancak teslimden sonra görünür.', 'Wzorcowe rozwiązanie i listę samooceny zobaczysz dopiero po oddaniu.', 'आदर्श उत्तर और स्व-मूल्यांकन सूची जमा करने के बाद ही दिखती हैं।'],
    'em.r.sprechen1': ['Sieben Aufgaben nacheinander (ca. {m} Minuten). Vorbereitungszeit und Sprechzeit laufen automatisch; du kannst nichts anhalten oder überspringen.', 'Siete tareas seguidas (aprox. {m} minutos). El tiempo de preparación y de habla corre solo; no se puede pausar ni saltear nada.', 'Seven tasks in a row (approx. {m} minutes). Preparation and speaking time run automatically; you cannot pause or skip anything.', 'Art arda yedi görev (yakl. {m} dakika). Hazırlık ve konuşma süresi otomatik işler; hiçbir şeyi durduramaz veya atlayamazsın.', 'Siedem zadań po kolei (ok. {m} minut). Czas przygotowania i wypowiedzi biegnie automatycznie; nic nie można zatrzymać ani pominąć.', 'लगातार सात कार्य (लगभग {m} मिनट)। तैयारी और बोलने का समय अपने आप चलता है; कुछ रोका या छोड़ा नहीं जा सकता।'],
    'em.r.sprechen2': ['Die Aussage der Gesprächspartnerin oder des Gesprächspartners siehst du als Text; die Sprechzeit beginnt kurz danach von selbst.', 'La intervención de tu interlocutor aparece como texto; el tiempo de habla empieza solo poco después.', 'You see the conversation partner’s statement as text; the speaking time starts by itself shortly after.', 'Konuşma ortağının sözünü metin olarak görürsün; konuşma süresi kısa süre sonra kendiliğinden başlar.', 'Wypowiedź rozmówcy widzisz jako tekst; czas na odpowiedź zaczyna się sam chwilę później.', 'वार्ताकार का कथन आपको पाठ के रूप में दिखता है; बोलने का समय थोड़ी देर बाद अपने आप शुरू हो जाता है।'],
    'em.r.sprechen3': ['Musterantworten und Selbstbewertung gibt es erst nach allen sieben Aufgaben.', 'Las respuestas modelo y la autoevaluación llegan recién después de las siete tareas.', 'Model answers and self-assessment come only after all seven tasks.', 'Örnek cevaplar ve öz değerlendirme yedi görevin hepsinden sonra gelir.', 'Wzorcowe odpowiedzi i samoocena pojawią się dopiero po wszystkich siedmiu zadaniach.', 'आदर्श उत्तर और स्व-मूल्यांकन सातों कार्यों के बाद ही मिलते हैं।'],
    'em.r.quota': ['Die Prüfung öffnet bis zu {n} Übungen und zählt sie für dein Tageslimit.', 'El examen abre hasta {n} ejercicios y los cuenta para tu cupo diario.', 'The exam opens up to {n} exercises and counts them towards your daily limit.', 'Sınav en fazla {n} alıştırma açar ve günlük hakkına sayar.', 'Egzamin otwiera do {n} ćwiczeń i wlicza je do dziennego limitu.', 'परीक्षा अधिकतम {n} अभ्यास खोलती है और उन्हें आपकी दैनिक सीमा में गिनती है।'],
    'em.mic': ['Meine Antworten aufnehmen (zum Anhören nach der Prüfung)', 'Grabar mis respuestas (para escucharlas después del examen)', 'Record my answers (to listen to after the exam)', 'Cevaplarımı kaydet (sınavdan sonra dinlemek için)', 'Nagrywaj moje odpowiedzi (do odsłuchania po egzaminie)', 'मेरे उत्तर रिकॉर्ड करें (परीक्षा के बाद सुनने के लिए)'],
    'em.micNo': ['Aufnahme nicht möglich (kein Mikrofon oder kein Zugriff): Die Prüfung läuft trotzdem.', 'No se puede grabar (sin micrófono o sin acceso): el examen funciona igual.', 'Recording is not possible (no microphone or no access): the exam works anyway.', 'Kayıt mümkün değil (mikrofon yok veya erişim yok): sınav yine de çalışır.', 'Nagrywanie niemożliwe (brak mikrofonu lub dostępu): egzamin działa mimo to.', 'रिकॉर्डिंग संभव नहीं (माइक्रोफ़ोन नहीं या अनुमति नहीं): परीक्षा फिर भी चलती है।'],
    'em.start': ['Prüfung starten', 'Empezar el examen', 'Start exam', 'Sınavı başlat', 'Rozpocznij egzamin', 'परीक्षा शुरू करें'],
    'em.finish': ['Abgeben', 'Entregar', 'Hand in', 'Teslim et', 'Oddaj', 'जमा करें'],
    'em.confirmFinish': ['Jetzt abgeben? Es sind noch {t} übrig.', '¿Entregar ahora? Todavía quedan {t}.', 'Hand in now? {t} are still left.', 'Şimdi teslim edilsin mi? Hâlâ {t} var.', 'Oddać teraz? Zostało jeszcze {t}.', 'अभी जमा करें? अभी {t} बाकी है।'],
    'em.abort': ['Prüfung abbrechen', 'Cancelar el examen', 'Cancel exam', 'Sınavı iptal et', 'Przerwij egzamin', 'परीक्षा रद्द करें'],
    'em.confirmAbort': ['Prüfung wirklich abbrechen? Dein Fortschritt geht verloren.', '¿Cancelar el examen de verdad? Se pierde tu avance.', 'Really cancel the exam? Your progress will be lost.', 'Sınav gerçekten iptal edilsin mi? İlerlemen kaybolur.', 'Naprawdę przerwać egzamin? Postęp zostanie utracony.', 'क्या सच में परीक्षा रद्द करें? आपकी प्रगति खो जाएगी।'],
    'em.timeUp': ['Die Zeit ist abgelaufen. Deine Antworten wurden abgegeben.', 'Se acabó el tiempo. Tus respuestas fueron entregadas.', 'Time is up. Your answers have been handed in.', 'Süre doldu. Cevapların teslim edildi.', 'Czas minął. Twoje odpowiedzi zostały oddane.', 'समय समाप्त। आपके उत्तर जमा कर दिए गए हैं।'],
    'em.warn10': ['Noch 10 Minuten. In der Papierprüfung überträgst du jetzt deine Antworten auf den Antwortbogen; hier trägst du sie direkt ein.', 'Quedan 10 minutos. En el examen en papel ahora pasarías tus respuestas a la hoja de respuestas; acá las marcás directamente.', '10 minutes left. In the paper exam you would now copy your answers onto the answer sheet; here you enter them directly.', '10 dakika kaldı. Kâğıt sınavda şimdi cevapları cevap kâğıdına aktarırdın; burada doğrudan işaretlersin.', 'Zostało 10 minut. W egzaminie papierowym teraz przenosisz odpowiedzi na arkusz; tutaj wpisujesz je od razu.', '10 मिनट बाकी। कागज़ी परीक्षा में आप अब उत्तर उत्तर-पत्र पर उतारते; यहाँ आप उन्हें सीधे भरते हैं।'],
    'em.warn5': ['Noch 5 Minuten.', 'Quedan 5 minutos.', '5 minutes left.', '5 dakika kaldı.', 'Zostało 5 minut.', '5 मिनट बाकी।'],
    'em.warn1': ['Noch 1 Minute.', 'Queda 1 minuto.', '1 minute left.', '1 dakika kaldı.', 'Została 1 minuta.', '1 मिनट बाकी।'],
    'em.result': ['Ergebnis', 'Resultado', 'Result', 'Sonuç', 'Wynik', 'परिणाम'],
    'em.points': ['Punkte', 'Puntos', 'Points', 'Puan', 'Punkty', 'अंक'],
    'em.total': ['Gesamt', 'Total', 'Total', 'Toplam', 'Razem', 'कुल'],
    'em.noTdn': ['Die App rechnet nicht in TDN-Stufen um, weil die offizielle Umrechnung der Rohpunkte hier nicht vorliegt. Du siehst Punkte und Prozent.', 'La app no convierte a niveles TDN porque acá no se dispone de la conversión oficial de los puntos. Ves puntos y porcentaje.', 'The app does not convert to TDN levels because the official conversion of raw points is not available here. You see points and percent.', 'Uygulama TDN düzeyine çevirmez, çünkü ham puanların resmî dönüşümü elimizde yok. Puan ve yüzde görürsün.', 'Aplikacja nie przelicza na poziomy TDN, bo brak tu oficjalnego przelicznika punktów. Widzisz punkty i procent.', 'ऐप TDN स्तर में नहीं बदलता, क्योंकि कच्चे अंकों का आधिकारिक रूपांतरण यहाँ उपलब्ध नहीं है। आपको अंक और प्रतिशत दिखते हैं।'],
    'em.words': ['Wörter', 'palabras', 'words', 'sözcük', 'słów', 'शब्द'],
    'em.selfEval': ['Vergleiche deinen Text jetzt mit der Musterlösung unten und bewerte dich mit der Checkliste selbst. Das Schreiben wird nicht automatisch bewertet.', 'Compará ahora tu texto con la solución modelo de abajo y evaluate con la lista. La escritura no se evalúa automáticamente.', 'Now compare your text with the model answer below and rate yourself with the checklist. Writing is not marked automatically.', 'Şimdi metnini aşağıdaki örnek çözümle karşılaştır ve listeyle kendini değerlendir. Yazma otomatik değerlendirilmez.', 'Porównaj teraz swój tekst ze wzorcowym rozwiązaniem poniżej i oceń się według listy. Pisanie nie jest oceniane automatycznie.', 'अब अपना पाठ नीचे के आदर्श उत्तर से मिलाएँ और सूची से खुद को आँकें। लेखन अपने आप नहीं जाँचा जाता।'],
    'em.task': ['Aufgabe {k} von {n}', 'Tarea {k} de {n}', 'Task {k} of {n}', 'Görev {k}/{n}', 'Zadanie {k} z {n}', 'कार्य {k}/{n}'],
    'em.elapsed': ['Zeit seit Beginn', 'Tiempo desde el inicio', 'Time since start', 'Başlangıçtan beri süre', 'Czas od początku', 'शुरू से बीता समय'],
    'em.again': ['Neue Prüfung mit anderen Aufgaben', 'Nuevo examen con otras tareas', 'New exam with different tasks', 'Başka görevlerle yeni sınav', 'Nowy egzamin z innymi zadaniami', 'अन्य कार्यों के साथ नई परीक्षा'],
    'em.review': ['Übung öffnen (mit Musterantwort)', 'Abrir el ejercicio (con respuesta modelo)', 'Open exercise (with model answer)', 'Alıştırmayı aç (örnek cevapla)', 'Otwórz ćwiczenie (z wzorcową odpowiedzią)', 'अभ्यास खोलें (आदर्श उत्तर के साथ)'],
    'em.yourNotes': ['Deine Notizen', 'Tus notas', 'Your notes', 'Notların', 'Twoje notatki', 'आपके नोट्स'],
    'em.yourRec': ['Deine Aufnahme', 'Tu grabación', 'Your recording', 'Kaydın', 'Twoje nagranie', 'आपकी रिकॉर्डिंग'],
    'em.noRec': ['keine Aufnahme', 'sin grabación', 'no recording', 'kayıt yok', 'brak nagrania', 'रिकॉर्डिंग नहीं'],
    'em.doneSpeak': ['Alle sieben Aufgaben sind geschafft. Öffne jede Übung, um die Musterantwort zu sehen und dich selbst zu bewerten.', 'Terminaste las siete tareas. Abrí cada ejercicio para ver la respuesta modelo y evaluarte.', 'All seven tasks are done. Open each exercise to see the model answer and rate yourself.', 'Yedi görevin hepsi bitti. Örnek cevabı görmek ve kendini değerlendirmek için her alıştırmayı aç.', 'Wszystkie siedem zadań za Tobą. Otwórz każde ćwiczenie, aby zobaczyć wzorcową odpowiedź i ocenić się.', 'सातों कार्य पूरे। आदर्श उत्तर देखने और खुद को आँकने के लिए हर अभ्यास खोलें।'],
    'em.limit': ['Dein Tageslimit reicht für diese Prüfung nicht aus (nötig: {n} Übungen, übrig: {r}). Morgen geht es weiter, oder mit Konto beziehungsweise Premium mehr.', 'Tu cupo diario no alcanza para este examen (hacen falta {n} ejercicios, quedan {r}). Mañana seguís, o con cuenta o premium tenés más.', 'Your daily limit is not enough for this exam (needed: {n} exercises, left: {r}). Continue tomorrow, or get more with an account or premium.', 'Günlük hakkın bu sınav için yetmiyor (gereken: {n} alıştırma, kalan: {r}). Yarın devam edebilirsin ya da hesap veya premium ile daha fazlasını alırsın.', 'Dzienny limit nie wystarcza na ten egzamin (potrzeba: {n} ćwiczeń, zostało: {r}). Jutro możesz kontynuować, a z kontem lub premium masz więcej.', 'आपकी दैनिक सीमा इस परीक्षा के लिए पर्याप्त नहीं (ज़रूरी: {n} अभ्यास, बचे: {r})। कल जारी रखें, या खाते/प्रीमियम से अधिक पाएँ।'],
    'em.noTasks': ['Für diesen Prüfungsteil sind noch nicht genug Übungen vorhanden.', 'Todavía no hay suficientes ejercicios para esta parte del examen.', 'There are not enough exercises for this exam part yet.', 'Bu sınav bölümü için henüz yeterli alıştırma yok.', 'Dla tej części egzaminu nie ma jeszcze wystarczająco ćwiczeń.', 'इस परीक्षा भाग के लिए अभी पर्याप्त अभ्यास नहीं हैं।'],
    'em.unknown': ['Diesen Prüfungsmodus gibt es nicht.', 'Ese modo examen no existe.', 'This exam mode does not exist.', 'Bu sınav modu yok.', 'Taki tryb egzaminu nie istnieje.', 'यह परीक्षा मोड मौजूद नहीं है।'],
    // Digitaler Prüfungsmodus (TestDaF digital)
    'em.d.cardsLead': ['Dieselben Aufgaben wie beim Üben, aber mit fester Zeit je Aufgabe, ohne Zurück und mit dem Ergebnis erst am Ende.', 'Los mismos ejercicios que al practicar, pero con tiempo fijo por tarea, sin volver atrás y con el resultado recién al final.', 'The same tasks as in practice, but with a fixed time per task, no going back and the result only at the end.', 'Alıştırmadakiyle aynı görevler, ancak görev başına sabit süre, geri dönüş yok ve sonuç yalnızca en sonda.', 'Te same zadania co w ćwiczeniach, ale ze stałym czasem na zadanie, bez powrotu i z wynikiem dopiero na końcu.', 'अभ्यास वाले ही कार्य, लेकिन हर कार्य का तय समय, वापस जाना नहीं और परिणाम केवल अंत में।'],
    'em.d.hoerenNote': ['Das Hörverstehen (7 Aufgaben mit Kopfhörern) braucht Audiodateien und folgt später.', 'Hörverstehen (7 tareas con auriculares) necesita archivos de audio y llegará más adelante.', 'Listening (7 tasks with headphones) needs audio files and will follow later.', 'Hörverstehen (kulaklıkla 7 görev) ses dosyaları gerektirir ve daha sonra gelecek.', 'Hörverstehen (7 zadań ze słuchawkami) wymaga plików audio i pojawi się później.', 'Hörverstehen (हेडफ़ोन के साथ 7 कार्य) के लिए ऑडियो फ़ाइलें चाहिए और यह बाद में आएगा।'],
    'em.d.lesen1': ['Sieben Aufgabentypen nacheinander, zusammen {m} Minuten. Jede Aufgabe hat ihre eigene feste Zeit (siehe Tabelle); die Uhr startet automatisch.', 'Siete tipos de tarea seguidos, en total {m} minutos. Cada tarea tiene su propio tiempo fijo (ver tabla); el reloj arranca solo.', 'Seven task types one after another, {m} minutes in total. Each task has its own fixed time (see table); the clock starts automatically.', 'Yedi görev türü art arda, toplam {m} dakika. Her görevin kendi sabit süresi vardır (tabloya bak); saat kendiliğinden başlar.', 'Siedem typów zadań jeden po drugim, razem {m} minut. Każde zadanie ma własny stały czas (zob. tabela); zegar uruchamia się sam.', 'सात कार्य-प्रकार एक के बाद एक, कुल {m} मिनट। हर कार्य का अपना तय समय है (तालिका देखें); घड़ी अपने आप शुरू होती है।'],
    'em.d.schreiben1': ['Zwei Schreibaufgaben nacheinander, zusammen {m} Minuten. Jede hat ihre eigene feste Zeit; die Uhr startet automatisch. Du schreibst am Bildschirm.', 'Dos tareas de escritura seguidas, en total {m} minutos. Cada una tiene su propio tiempo fijo; el reloj arranca solo. Escribís en la pantalla.', 'Two writing tasks one after another, {m} minutes in total. Each has its own fixed time; the clock starts automatically. You type on the screen.', 'İki yazma görevi art arda, toplam {m} dakika. Her birinin kendi sabit süresi vardır; saat kendiliğinden başlar. Ekranda yazarsın.', 'Dwa zadania pisemne jedno po drugim, razem {m} minut. Każde ma własny stały czas; zegar uruchamia się sam. Piszesz na ekranie.', 'दो लेखन कार्य एक के बाद एक, कुल {m} मिनट। हर एक का अपना तय समय है; घड़ी अपने आप शुरू होती है। आप स्क्रीन पर लिखते हैं।'],
    'em.d.noBack': ['Es gibt kein Zurück. Läuft die Zeit einer Aufgabe ab, wird sie automatisch abgegeben und die nächste beginnt.', 'No se puede volver atrás. Si se acaba el tiempo de una tarea, se entrega sola y empieza la siguiente.', 'There is no going back. When the time for a task runs out, it is handed in automatically and the next one begins.', 'Geri dönüş yoktur. Bir görevin süresi dolunca görev kendiliğinden teslim edilir ve sonraki başlar.', 'Nie ma powrotu. Gdy czas na zadanie minie, zostaje ono oddane automatycznie i zaczyna się następne.', 'वापस जाना संभव नहीं है। किसी कार्य का समय खत्म होने पर वह अपने आप जमा हो जाता है और अगला शुरू होता है।'],
    'em.d.early': ['Mit «Aufgabe abgeben» gehst du früher weiter; das lässt sich nicht rückgängig machen. Unbeantwortete Aufgaben zählen als falsch.', 'Con «Entregar la tarea» pasás antes a la siguiente; no se puede deshacer. Las tareas sin responder cuentan como incorrectas.', 'With “Hand in task” you move on earlier; this cannot be undone. Unanswered tasks count as wrong.', '«Görevi teslim et» ile daha erken devam edersin; bu geri alınamaz. Cevapsız görevler yanlış sayılır.', 'Przyciskiem «Oddaj zadanie» przechodzisz dalej wcześniej; nie można tego cofnąć. Zadania bez odpowiedzi liczą się jako błędne.', '«कार्य जमा करें» से आप पहले आगे बढ़ते हैं; इसे वापस नहीं किया जा सकता। बिना उत्तर वाले कार्य गलत गिने जाते हैं।'],
    'em.d.noHelp': ['Lösungen, Erklärungen und Musterlösungen siehst du erst nach der letzten Aufgabe.', 'Las soluciones, explicaciones y soluciones modelo aparecen recién después de la última tarea.', 'Solutions, explanations and model answers appear only after the last task.', 'Çözümler, açıklamalar ve örnek çözümler yalnızca son görevden sonra görünür.', 'Rozwiązania, wyjaśnienia i wzorcowe odpowiedzi zobaczysz dopiero po ostatnim zadaniu.', 'उत्तर, स्पष्टीकरण और आदर्श उत्तर आख़िरी कार्य के बाद ही दिखते हैं।'],
    'em.d.timesTitle': ['Zeit je Aufgabe', 'Tiempo por tarea', 'Time per task', 'Görev başına süre', 'Czas na zadanie', 'प्रति कार्य समय'],
    'em.d.col.task': ['Aufgabe', 'Tarea', 'Task', 'Görev', 'Zadanie', 'कार्य'],
    'em.d.col.points': ['Punkte', 'Puntos', 'Points', 'Puan', 'Punkty', 'अंक'],
    'em.d.col.time': ['Zeit', 'Tiempo', 'Time', 'Süre', 'Czas', 'समय'],
    'em.d.col.used': ['Genutzt', 'Usado', 'Used', 'Kullanılan', 'Wykorzystano', 'उपयोग'],
    'em.d.col.words': ['Wörter', 'Palabras', 'Words', 'Sözcük', 'Słów', 'शब्द'],
    'em.d.col.end': ['Abgabe', 'Entrega', 'Submission', 'Teslim', 'Oddanie', 'जमा'],
    'em.d.timeUpShort': ['Zeit abgelaufen', 'Tiempo agotado', 'Time up', 'Süre doldu', 'Czas minął', 'समय समाप्त'],
    'em.d.submitted': ['abgegeben', 'entregada', 'handed in', 'teslim edildi', 'oddane', 'जमा किया'],
    'em.d.totalTime': ['Gesamtzeit', 'Tiempo total', 'Total time', 'Toplam süre', 'Czas łączny', 'कुल समय'],
    'em.d.taskTime': ['Zeit dieser Aufgabe', 'Tiempo de esta tarea', 'Time for this task', 'Bu görevin süresi', 'Czas na to zadanie', 'इस कार्य का समय'],
    'em.d.submit': ['Aufgabe abgeben', 'Entregar la tarea', 'Hand in task', 'Görevi teslim et', 'Oddaj zadanie', 'कार्य जमा करें'],
    'em.d.submitLast': ['Letzte Aufgabe abgeben', 'Entregar la última tarea', 'Hand in last task', 'Son görevi teslim et', 'Oddaj ostatnie zadanie', 'अंतिम कार्य जमा करें'],
    'em.d.confirm': ['Diese Aufgabe jetzt abgeben? Zurück ist nicht möglich. Noch {t} übrig.', '¿Entregar esta tarea ahora? No se puede volver atrás. Quedan {t}.', 'Hand in this task now? You cannot go back. {t} left.', 'Bu görev şimdi teslim edilsin mi? Geri dönüş yok. {t} kaldı.', 'Oddać to zadanie teraz? Nie można wrócić. Zostało {t}.', 'यह कार्य अभी जमा करें? वापस जाना संभव नहीं। {t} बाकी हैं।'],
    'em.d.timeUp': ['Die Zeit für diese Aufgabe ist abgelaufen. Sie wurde abgegeben.', 'Se acabó el tiempo de esta tarea. Fue entregada.', 'Time for this task is up. It has been handed in.', 'Bu görevin süresi doldu. Görev teslim edildi.', 'Czas na to zadanie minął. Zostało oddane.', 'इस कार्य का समय समाप्त हो गया। यह जमा हो गया।'],
    'em.d.handedIn': ['Aufgabe abgegeben.', 'Tarea entregada.', 'Task handed in.', 'Görev teslim edildi.', 'Zadanie oddane.', 'कार्य जमा हो गया।'],
    'em.d.nextIn': ['Weiter mit Aufgabe {k} von {n}: {label}', 'Sigue la tarea {k} de {n}: {label}', 'Next: task {k} of {n}: {label}', 'Sırada görev {k}/{n}: {label}', 'Dalej zadanie {k} z {n}: {label}', 'आगे कार्य {k}/{n}: {label}'],
    'em.d.warn1': ['Noch 1 Minute für diese Aufgabe.', 'Queda 1 minuto para esta tarea.', '1 minute left for this task.', 'Bu görev için 1 dakika kaldı.', 'Do końca tego zadania została 1 minuta.', 'इस कार्य के लिए 1 मिनट बाकी।'],
    'em.d.review': ['Deine Aufgaben mit Lösungen und Erklärungen', 'Tus tareas con soluciones y explicaciones', 'Your tasks with solutions and explanations', 'Görevlerin çözümler ve açıklamalarla', 'Twoje zadania z rozwiązaniami i wyjaśnieniami', 'आपके कार्य, उत्तरों और स्पष्टीकरण के साथ'],
    'em.d.accessLead': ['Der digitale Prüfungsmodus ist nur mit Anmeldung möglich: mit kostenlosem Konto einmal je Prüfungsteil, mit Premium beliebig oft.', 'El modo examen digital solo está disponible con sesión iniciada: con cuenta gratuita una vez por parte del examen, con Premium las veces que quieras.', 'The digital exam mode requires you to be logged in: once per exam part with a free account, as often as you like with Premium.', 'Dijital sınav modu yalnızca giriş yapınca kullanılabilir: ücretsiz hesapla her sınav bölümü için bir kez, Premium ile istediğin kadar.', 'Cyfrowy tryb egzaminu jest dostępny tylko po zalogowaniu: z darmowym kontem raz na część egzaminu, z Premium dowolnie często.', 'डिजिटल परीक्षा मोड केवल लॉग इन करने पर उपलब्ध है: मुफ़्त खाते से हर परीक्षा भाग के लिए एक बार, Premium के साथ जितनी बार चाहें।'],
    'em.d.gateAnon': ['Für den digitalen Prüfungsmodus musst du angemeldet sein. Mit einem kostenlosen Konto kannst du jeden Prüfungsteil einmal machen, mit Premium beliebig oft.', 'Para el modo examen digital tenés que haber iniciado sesión. Con una cuenta gratuita podés hacer cada parte del examen una vez; con Premium, las veces que quieras.', 'You need to be logged in to use the digital exam mode. With a free account you can take each exam part once; with Premium as often as you like.', 'Dijital sınav modu için giriş yapmış olman gerekir. Ücretsiz hesapla her sınav bölümünü bir kez yapabilirsin; Premium ile istediğin kadar.', 'Aby korzystać z cyfrowego trybu egzaminu, musisz być zalogowany. Z darmowym kontem możesz zrobić każdą część egzaminu raz, z Premium dowolnie często.', 'डिजिटल परीक्षा मोड के लिए लॉग इन होना ज़रूरी है। मुफ़्त खाते से आप हर परीक्षा भाग एक बार कर सकते हैं; Premium के साथ जितनी बार चाहें।'],
    'em.d.gateUsed': ['Du hast den digitalen Prüfungsmodus für {part} schon einmal genutzt. Mit dem kostenlosen Konto geht das nur einmal je Prüfungsteil; mit Premium kannst du ihn beliebig oft machen.', 'Ya usaste el modo examen digital para {part}. Con la cuenta gratuita solo se puede una vez por parte del examen; con Premium, las veces que quieras.', 'You have already used the digital exam mode for {part}. A free account allows it only once per exam part; with Premium you can take it as often as you like.', '{part} için dijital sınav modunu zaten kullandın. Ücretsiz hesapla her sınav bölümü için yalnızca bir kez mümkün; Premium ile istediğin kadar yapabilirsin.', 'Cyfrowy tryb egzaminu dla części {part} został już przez Ciebie użyty. Z darmowym kontem jest to możliwe tylko raz na część egzaminu; z Premium możesz go robić dowolnie często.', 'आप {part} के लिए डिजिटल परीक्षा मोड पहले ही इस्तेमाल कर चुके हैं। मुफ़्त खाते में यह हर परीक्षा भाग के लिए केवल एक बार संभव है; Premium के साथ जितनी बार चाहें।'],
    'em.d.gateFree': ['Mit deinem kostenlosen Konto kannst du diesen Prüfungsteil im digitalen Prüfungsmodus einmal machen. Der Versuch zählt, sobald du die Prüfung startest, auch wenn du abbrichst. Mit Premium geht es beliebig oft.', 'Con tu cuenta gratuita podés hacer esta parte en el modo examen digital una vez. El intento cuenta apenas empezás el examen, aunque lo canceles. Con Premium, las veces que quieras.', 'With your free account you can take this exam part in the digital exam mode once. The attempt counts as soon as you start the exam, even if you cancel. With Premium you can take it as often as you like.', 'Ücretsiz hesabınla bu sınav bölümünü dijital sınav modunda bir kez yapabilirsin. Deneme, sınavı başlattığın anda sayılır; iptal etsen bile. Premium ile istediğin kadar.', 'Z darmowym kontem możesz zrobić tę część egzaminu w cyfrowym trybie raz. Próba liczy się od momentu rozpoczęcia egzaminu, nawet jeśli go przerwiesz. Z Premium dowolnie często.', 'मुफ़्त खाते से आप इस परीक्षा भाग को डिजिटल परीक्षा मोड में एक बार कर सकते हैं। प्रयास परीक्षा शुरू करते ही गिना जाता है, रद्द करने पर भी। Premium के साथ जितनी बार चाहें।'],
    'em.d.login': ['Anmelden', 'Iniciar sesión', 'Log in', 'Giriş yap', 'Zaloguj się', 'लॉग इन'],
    'em.d.premium': ['Premium ansehen', 'Ver Premium', 'View Premium', 'Premium’u gör', 'Zobacz Premium', 'Premium देखें'],
    // Auswahl digital oder Papier (testdaf.html)
    'td.title': ['TestDaF: digital oder Papier?', 'TestDaF: ¿digital o en papel?', 'TestDaF: digital or paper?', 'TestDaF: dijital mi, kâğıt mı?', 'TestDaF: cyfrowy czy papierowy?', 'TestDaF: डिजिटल या कागज़ी?'],
    'td.lead': ['Den TestDaF gibt es in zwei Versionen mit unterschiedlichen Aufgaben. Wähle die Version, auf die du dich vorbereitest. Welche dein Testzentrum anbietet, erfährst du beim TestDaF-Institut (testdaf.de).', 'El TestDaF existe en dos versiones con tareas distintas. Elegí la versión para la que te preparás. Cuál ofrece tu centro de examen lo informa el TestDaF-Institut (testdaf.de).', 'The TestDaF exists in two versions with different tasks. Choose the version you are preparing for. Which one your test centre offers is shown by the TestDaF-Institut (testdaf.de).', 'TestDaF farklı görevlere sahip iki sürümde vardır. Hazırlandığın sürümü seç. Sınav merkezinin hangisini sunduğunu TestDaF-Institut’tan (testdaf.de) öğrenirsin.', 'TestDaF występuje w dwóch wersjach z różnymi zadaniami. Wybierz wersję, do której się przygotowujesz. Którą oferuje Twoje centrum egzaminacyjne, sprawdzisz w TestDaF-Institut (testdaf.de).', 'TestDaF दो संस्करणों में है जिनमें कार्य अलग हैं। वह संस्करण चुनें जिसकी आप तैयारी कर रहे हैं। आपका परीक्षा केंद्र कौन-सा देता है, यह TestDaF-Institut (testdaf.de) से पता करें।'],
    'td.paper': ['TestDaF Papier', 'TestDaF en papel', 'TestDaF paper-based', 'TestDaF kâğıt', 'TestDaF papierowy', 'TestDaF कागज़ी'],
    'td.digital': ['TestDaF digital', 'TestDaF digital', 'TestDaF digital', 'TestDaF dijital', 'TestDaF cyfrowy', 'TestDaF डिजिटल'],
    'td.paperDesc': ['Lesen, Hören, Schriftlicher Ausdruck und Mündlicher Ausdruck. Hier verfügbar: Lesen (90 Aufgaben), Schreiben (30), Sprechen (210) und der Prüfungsmodus mit offizieller Zeit; Hören folgt.', 'Lesen, Hören, Schriftlicher Ausdruck y Mündlicher Ausdruck. Disponible acá: Lesen (90 tareas), Schreiben (30), Sprechen (210) y el modo examen con tiempo oficial; Hören llega después.', 'Reading, listening, written and oral expression. Available here: reading (90 tasks), writing (30), speaking (210) and the exam mode with official time; listening follows.', 'Lesen, Hören, yazılı ve sözlü anlatım. Burada mevcut: Lesen (90 görev), Schreiben (30), Sprechen (210) ve resmî süreli sınav modu; Hören sonra gelecek.', 'Lesen, Hören, wypowiedź pisemna i ustna. Dostępne tutaj: Lesen (90 zadań), Schreiben (30), Sprechen (210) i tryb egzaminu z oficjalnym czasem; Hören wkrótce.', 'Lesen, Hören, लिखित और मौखिक अभिव्यक्ति। यहाँ उपलब्ध: Lesen (90 कार्य), Schreiben (30), Sprechen (210) और आधिकारिक समय वाला परीक्षा मोड; Hören बाद में।'],
    'td.digitalDesc': ['Am Computer, mit fester Zeit je Aufgabe und ohne Zurück. Hier verfügbar: Lesen (210 Aufgaben), Schreiben (60), Sprechen (210) und der digitale Prüfungsmodus; Hören folgt.', 'En computadora, con tiempo fijo por tarea y sin volver atrás. Disponible acá: lectura (210 tareas), escritura (60), expresión oral (210) y el modo examen digital; audición sigue.', 'On the computer, with fixed time per task and no going back. Available here: reading (210 tasks), writing (60), speaking (210) and the digital exam mode; listening follows.', 'Bilgisayarda, görev başına sabit süreyle ve geri dönüş olmadan. Burada mevcut: okuma (210 görev), yazma (60), konuşma (210) ve dijital sınav modu; dinleme yakında.', 'Na komputerze, ze stałym czasem na zadanie i bez powrotu. Dostępne tutaj: czytanie (210 zadań), pisanie (60), mówienie (210) i cyfrowy tryb egzaminu; słuchanie wkrótce.', 'कंप्यूटर पर, हर कार्य के लिए तय समय और बिना वापस जाए। यहाँ उपलब्ध: पढ़ना (210 कार्य), लिखना (60), बोलना (210) और डिजिटल परीक्षा मोड; सुनना जल्द आएगा।'],
    'td.openDigital': ['Digitale Version öffnen', 'Abrir la versión digital', 'Open the digital version', 'Dijital sürümü aç', 'Otwórz wersję cyfrową', 'डिजिटल संस्करण खोलें'],
    'td.digitalMeta': ['Bisher: Lesen Aufgabentyp 1 bis 7, Schreiben Aufgabe 1 und 2 sowie Sprechen Aufgabe 1 bis 7 (480 Übungen)', 'Por ahora: Lesen, tipos 1 a 7, Schreiben, tareas 1 y 2, y Sprechen, tareas 1 a 7 (480 ejercicios)', 'So far: reading task types 1 to 7, writing tasks 1 and 2 and speaking tasks 1 to 7 (480 exercises)', 'Şimdilik: Lesen görev türleri 1–7, Schreiben görev 1 ve 2 ile Sprechen görev 1–7 (480 alıştırma)', 'Na razie: Lesen, typy zadań 1–7, Schreiben, zadania 1 i 2 oraz Sprechen, zadania 1–7 (480 ćwiczeń)', 'अभी तक: Lesen कार्य-प्रकार 1 से 7, Schreiben कार्य 1 और 2 तथा Sprechen कार्य 1 से 7 (480 अभ्यास)'],
    'td.open': ['Papierversion öffnen', 'Abrir la versión en papel', 'Open the paper version', 'Kâğıt sürümünü aç', 'Otwórz wersję papierową', 'कागज़ी संस्करण खोलें'],
    'td.soon': ['In Vorbereitung', 'En preparación', 'In preparation', 'Hazırlanıyor', 'W przygotowaniu', 'तैयारी में'],
    'td.cmp': ['Die beiden Versionen im Vergleich', 'Las dos versiones comparadas', 'The two versions compared', 'İki sürümün karşılaştırması', 'Porównanie obu wersji', 'दोनों संस्करणों की तुलना'],
    'td.col.paper': ['Papier', 'Papel', 'Paper', 'Kâğıt', 'Papier', 'कागज़ी'],
    'td.col.digital': ['Digital', 'Digital', 'Digital', 'Dijital', 'Cyfrowy', 'डिजिटल'],
    'td.row.dur': ['Gesamtdauer', 'Duración total', 'Total duration', 'Toplam süre', 'Całkowity czas', 'कुल अवधि'],
    'td.v.durPaper': ['ca. 3 Std. 15 Min. plus Pausen', 'aprox. 3 h 15 min más pausas', 'approx. 3 h 15 min plus breaks', 'yakl. 3 sa 15 dk artı molalar', 'ok. 3 godz. 15 min plus przerwy', 'लगभग 3 घं. 15 मिनट और ब्रेक'],
    'td.v.durDigital': ['ca. 3 Std. 10 Min. plus Pausen', 'aprox. 3 h 10 min más pausas', 'approx. 3 h 10 min plus breaks', 'yakl. 3 sa 10 dk artı molalar', 'ok. 3 godz. 10 min plus przerwy', 'लगभग 3 घं. 10 मिनट और ब्रेक'],
    'td.row.lesen': ['Lesen', 'Lesen', 'Reading', 'Lesen', 'Lesen', 'Lesen'],
    'td.v.lesenPaper': ['3 Aufgaben (Lesetexte), auf Papier', '3 tareas (textos), en papel', '3 tasks (texts), on paper', '3 görev (metin), kâğıtta', '3 zadania (teksty), na papierze', '3 कार्य (पाठ), कागज़ पर'],
    'td.v.lesenDigital': ['7 Aufgaben am Computer', '7 tareas en computadora', '7 tasks on the computer', 'bilgisayarda 7 görev', '7 zadań na komputerze', 'कंप्यूटर पर 7 कार्य'],
    'td.row.hoeren': ['Hören', 'Hören', 'Listening', 'Hören', 'Hören', 'Hören'],
    'td.v.hoerenPaper': ['3 Aufgaben (Hörtexte), Tonträger', '3 tareas (textos), soporte de audio', '3 tasks (texts), audio recording', '3 görev (metin), ses kaydı', '3 zadania (teksty), nagranie', '3 कार्य (पाठ), ऑडियो रिकॉर्डिंग'],
    'td.v.hoerenDigital': ['7 Aufgaben am Computer mit Kopfhörern; Kurzantworten werden getippt', '7 tareas en computadora con auriculares; las respuestas cortas se escriben', '7 tasks on the computer with headphones; short answers are typed', 'kulaklıkla bilgisayarda 7 görev; kısa cevaplar yazılır', '7 zadań na komputerze ze słuchawkami; krótkie odpowiedzi się wpisuje', 'हेडफ़ोन के साथ कंप्यूटर पर 7 कार्य; छोटे उत्तर टाइप किए जाते हैं'],
    'td.row.schreiben': ['Schreiben', 'Schreiben', 'Writing', 'Schreiben', 'Schreiben', 'Schreiben'],
    'td.v.schreibenPaper': ['1 Aufgabe (Grafiken beschreiben, argumentieren), auf Papier', '1 tarea (describir gráficos, argumentar), en papel', '1 task (describe graphs, argue), on paper', '1 görev (grafikleri betimle, tartış), kâğıtta', '1 zadanie (opisać wykresy, argumentować), na papierze', '1 कार्य (ग्राफ़ का वर्णन, तर्क), कागज़ पर'],
    'td.v.schreibenDigital': ['2 Aufgaben, Text am Computer getippt', '2 tareas, texto escrito en computadora', '2 tasks, text typed on the computer', '2 görev, metin bilgisayarda yazılır', '2 zadania, tekst pisany na komputerze', '2 कार्य, पाठ कंप्यूटर पर टाइप'],
    'td.row.sprechen': ['Sprechen', 'Sprechen', 'Speaking', 'Sprechen', 'Sprechen', 'Sprechen'],
    'td.v.sprechenBoth': ['7 Aufgaben am Computer mit Kopfhörern, Antworten werden aufgenommen', '7 tareas en computadora con auriculares, las respuestas se graban', '7 tasks on the computer with headphones, answers are recorded', 'kulaklıkla bilgisayarda 7 görev, cevaplar kaydedilir', '7 zadań na komputerze ze słuchawkami, odpowiedzi są nagrywane', 'हेडफ़ोन के साथ कंप्यूटर पर 7 कार्य, उत्तर रिकॉर्ड होते हैं'],
    'td.row.result': ['Ergebnis', 'Resultado', 'Result', 'Sonuç', 'Wynik', 'परिणाम'],
    'td.v.resultBoth': ['Stufe TDN 3 bis 5 je Prüfungsteil; für die Zulassung an deutschen Hochschulen wird in der Regel TDN 4 in allen Teilen verlangt', 'nivel TDN 3 a 5 por parte; para la admisión en universidades alemanas suele exigirse TDN 4 en todas las partes', 'level TDN 3 to 5 per part; admission to German universities usually requires TDN 4 in all parts', 'her bölüm için TDN 3–5 düzeyi; Alman üniversitelerine kabul için genellikle tüm bölümlerde TDN 4 istenir', 'poziom TDN 3–5 w każdej części; do przyjęcia na niemieckie uczelnie zwykle wymagany jest TDN 4 we wszystkich częściach', 'प्रत्येक भाग के लिए TDN 3 से 5; जर्मन विश्वविद्यालयों में प्रवेश के लिए आम तौर पर सभी भागों में TDN 4 चाहिए'],
    'td.src': ['Quellen: TestDaF-Institut und Vergleichstabelle der Ruhr-Universität Bochum (Stand der Recherche: Oktober 2026). Bitte vor der Anmeldung auf testdaf.de prüfen, welche Version dein Testzentrum anbietet und welche Ergebnisse deine Hochschule verlangt.', 'Fuentes: TestDaF-Institut y tabla comparativa de la Ruhr-Universität Bochum (investigado en octubre de 2026). Antes de inscribirte verificá en testdaf.de qué versión ofrece tu centro y qué resultados pide tu universidad.', 'Sources: TestDaF-Institut and comparison table of Ruhr-Universität Bochum (researched October 2026). Before registering, check on testdaf.de which version your test centre offers and which results your university requires.', 'Kaynaklar: TestDaF-Institut ve Ruhr-Universität Bochum karşılaştırma tablosu (Ekim 2026’da araştırıldı). Kayıttan önce testdaf.de’de sınav merkezinin hangi sürümü sunduğunu ve üniversitenin hangi sonuçları istediğini kontrol et.', 'Źródła: TestDaF-Institut i tabela porównawcza Ruhr-Universität Bochum (stan badania: październik 2026). Przed rejestracją sprawdź na testdaf.de, którą wersję oferuje Twoje centrum i jakich wyników wymaga uczelnia.', 'स्रोत: TestDaF-Institut और Ruhr-Universität Bochum की तुलना तालिका (अक्टूबर 2026 में खोजा गया)। पंजीकरण से पहले testdaf.de पर जाँचें कि आपका केंद्र कौन-सा संस्करण देता है और आपका विश्वविद्यालय कौन-से परिणाम माँगता है।']
  };

  // ---------- Helfer ----------
  function lang() { try { return I18n.getLang(); } catch (e) { return 'de'; } }
  function t(k, v) {
    const a = D[k]; let s = a ? (a[LANGS.indexOf(lang())] || a[0]) : k;
    if (v) s = s.replace(/\{(\w+)\}/g, (m, x) => v[x] != null ? v[x] : m);
    return s;
  }
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const mmss = n => { n = Math.max(0, Math.round(n)); return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  const svg = inner => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  const CLOCK = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>';
  function config(exam) { return CONFIG[exam] || null; }
  function partsOf(exam) { const c = CONFIG[exam]; return c ? PART_ORDER.filter(p => c.parts[p]) : []; }
  function tasksNeeded(pcfg) { return pcfg.tasks ? pcfg.tasks.length : 0; }

  // Zufall (mit optionalem Seed für Tests): mulberry32
  function rng(seed) {
    if (seed == null || seed === '') return Math.random;
    let a = (parseInt(seed, 10) || 1) >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  }
  // Je Aufgabe der Prüfung eine Übung ziehen (bevorzugt noch nicht gelöste); ids = feste Auswahl (Tests)
  function pickExercises(exam, part, pcfg, opts) {
    const all = (window.EXERCISES || []).filter(e => e.exam === exam && e.module === part);
    const rand = rng(opts && opts.seed), picks = [];
    (pcfg.tasks || []).forEach((task, i) => {
      let ex = null;
      if (opts && opts.ids && opts.ids[i]) ex = all.find(e => e.id === opts.ids[i]) || null;
      else {
        const pool = all.filter(e => task.group ? e.group === task.group : e.aufgabe === task.aufgabe);
        const fresh = pool.filter(e => !(window.Progress && Progress.isCompleted(e.id)));
        const from = fresh.length ? fresh : pool;
        ex = from.length ? from[Math.floor(rand() * from.length)] : null;
      }
      if (ex) picks.push({ task, ex });
    });
    return picks;
  }

  // ---------- Einstiegskarten (pruefung.html) und Hinweis (modul.html) ----------
  function entryCardsHtml(exam, level) {
    const c = CONFIG[exam]; if (!c || c.level !== level) return '';
    const cards = partsOf(exam).map(p => {
      const pc = c.parts[p], name = PART_NAME[p];
      const meta = pc.audio ? t('em.audioSoon') : (pc.sequence ? t('em.approx', { n: pc.approx }) + ' · ' + t('em.tasksN', { n: pc.tasks.length }) : t('em.min', { n: pc.minutes }) + ' · ' + (pc.digital ? t('em.tasksN', { n: pc.tasks.length }) : (p === 'lesen' ? t('em.texts', { n: pc.tasks.length }) : t('em.taskN', { n: pc.tasks.length }))));
      const href = 'pruefungsmodus.html?exam=' + encodeURIComponent(exam) + '&module=' + p;
      const attrs = pc.audio ? ' class="test-card test-card--soon"' : ' class="test-card" href="' + href + '"';
      return '<a' + attrs + '><div class="icon-badge">' + svg(CLOCK) + '</div><h3>' + esc(name) + '</h3><p>' + esc(pc.audio ? t(c.digital ? 'em.d.hoerenNote' : 'em.hoerenNote') : t(c.digital ? 'em.d.cardsLead' : 'em.cardsLead')) + '</p>' +
        '<div class="meta"><span>' + esc(meta) + '</span></div>' + (pc.audio ? '' : '<div class="go">' + esc(t('em.start')) + '</div>') + '</a>';
    }).join('');
    return '<div style="max-width:var(--max); margin:0 auto 56px; padding:0 24px; box-sizing:border-box;"><h2 style="font-size:20px; margin:0 0 6px;">' + esc(t('em.title')) + '</h2>' +
      '<p style="margin:0 0 14px; color:var(--muted,#555);">' + esc(t(c.digital ? 'em.d.cardsLead' : 'em.cardsLead')) + (c.digital ? ' ' + esc(t('em.d.accessLead')) : '') + '</p><div class="card-grid" style="padding:0; margin:0;">' + cards + '</div></div>';
  }
  function bannerHtml(exam, level, module) {
    const c = CONFIG[exam]; if (!c || c.level !== level || !c.parts[module] || c.parts[module].audio) return '';
    return '<a class="level-pill" style="border-color:var(--accent);color:var(--accent);font-weight:700;" href="pruefungsmodus.html?exam=' + encodeURIComponent(exam) + '&module=' + module + '">⏱ ' + esc(t('em.title')) + ' · ' + esc(PART_NAME[module]) + '</a>';
  }

  // ---------- Auswahl digital oder Papier (testdaf.html) ----------
  function renderChoice(mount) {
    const level = 'B2';
    const row = (k, p, d) => '<tr><th scope="row">' + esc(t(k)) + '</th><td>' + esc(t(p)) + '</td><td>' + esc(t(d)) + '</td></tr>';
    mount.innerHTML =
      '<div class="card-grid" style="max-width:var(--max); margin:0 auto 28px; padding:0 24px; box-sizing:border-box;">' +
        '<a class="test-card" href="pruefung.html?exam=testdafp&level=' + level + '"><div class="icon-badge">' + svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>') + '</div><h3>' + esc(t('td.paper')) + ' · B2</h3><p>' + esc(t('td.paperDesc')) + '</p><div class="go">' + esc(t('td.open')) + '</div></a>' +
        '<a class="test-card" href="pruefung.html?exam=testdafd&level=' + level + '"><div class="icon-badge">' + svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>') + '</div><h3>' + esc(t('td.digital')) + ' · B2</h3><p>' + esc(t('td.digitalDesc')) + '</p><div class="meta"><span>' + esc(t('td.digitalMeta')) + '</span></div><div class="go">' + esc(t('td.openDigital')) + '</div></a>' +
      '</div>' +
      '<div style="max-width:var(--max); margin:0 auto 56px; padding:0 24px; box-sizing:border-box;"><h2 style="font-size:20px; margin:0 0 10px;">' + esc(t('td.cmp')) + '</h2>' +
      '<div style="overflow-x:auto;"><table class="td-cmp" style="border-collapse:collapse; width:100%; min-width:560px;"><thead><tr><th></th><th>' + esc(t('td.col.paper')) + '</th><th>' + esc(t('td.col.digital')) + '</th></tr></thead><tbody>' +
      row('td.row.dur', 'td.v.durPaper', 'td.v.durDigital') + row('td.row.lesen', 'td.v.lesenPaper', 'td.v.lesenDigital') + row('td.row.hoeren', 'td.v.hoerenPaper', 'td.v.hoerenDigital') +
      row('td.row.schreiben', 'td.v.schreibenPaper', 'td.v.schreibenDigital') + '<tr><th scope="row">' + esc(t('td.row.sprechen')) + '</th><td colspan="2">' + esc(t('td.v.sprechenBoth')) + '</td></tr>' +
      '<tr><th scope="row">' + esc(t('td.row.result')) + '</th><td colspan="2">' + esc(t('td.v.resultBoth')) + '</td></tr></tbody></table></div>' +
      '<p class="progress-note" style="margin-top:12px;">' + esc(t('td.src')) + '</p></div>' +
      '<style>.td-cmp th,.td-cmp td{border:1px solid var(--line,#ddd);padding:8px 10px;text-align:left;vertical-align:top;font-size:14px}.td-cmp thead th{background:var(--soft,#f4f4f6)}.td-cmp tbody th{width:130px;background:var(--soft,#f4f4f6)}</style>';
  }

  // ---------- Prüfungsablauf (pruefungsmodus.html) ----------
  const CSS = '.xm-bar{position:sticky;top:0;z-index:30;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;background:var(--card,#fff);border-bottom:2px solid var(--accent,#2563eb);padding:10px 16px;box-shadow:0 2px 8px rgba(0,0,0,.06)}' +
    '.xm-clock{font-size:30px;font-weight:700;font-variant-numeric:tabular-nums}.xm-clock.xm-low{color:#c62828}.xm-sub{font-size:14px;color:var(--muted,#555)}' +
    '.xm-banner{max-width:var(--max,960px);margin:10px auto;padding:10px 14px;border-radius:10px;background:#fff7e0;border:1px solid #f0c040}' +
    '.xm-tabs{max-width:var(--max,960px);margin:12px auto 0;padding:0 24px;display:flex;gap:8px;flex-wrap:wrap}.xm-tabs button{cursor:pointer}' +
    '.xm-pane{margin:0 auto}.xm-pane[hidden]{display:none}.xm-pane #checkBtn,.xm-pane #resetBtn,.xm-pane #solutionBtn,.xm-pane #factBtn,.xm-pane #progressNote{display:none!important}' +
    '.xm-wrap{max-width:var(--max,960px);margin:0 auto 56px;padding:0 24px;box-sizing:border-box}.xm-box{border:1px solid var(--line,#ddd);border-radius:12px;padding:16px 18px;margin:14px 0;background:var(--card,#fff)}' +
    '.xm-table{border-collapse:collapse;width:100%}.xm-table th,.xm-table td{border-bottom:1px solid var(--line,#ddd);padding:8px 6px;text-align:left}.xm-big{font-size:34px;font-weight:700}' +
    '.xm-dots{display:flex;gap:6px}.xm-dot{width:12px;height:12px;border-radius:50%;background:#d0d4dc}.xm-dot.on{background:var(--accent,#2563eb)}.xm-dot.cur{outline:2px solid var(--accent,#2563eb);outline-offset:2px}' +
    '.xm-dseq .results{display:none!important}.xm-dseq #timerBar{display:none!important}.xm-dtimes td,.xm-dtimes th{padding:6px 8px}.xm-dtimes td:last-child,.xm-dtimes th:last-child{text-align:right}.xm-rev h3{margin:22px 0 4px;font-size:16px}';

  function beep() { try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g); g.connect(c.destination); o.start(); setTimeout(() => { try { o.stop(); c.close(); } catch (e) {} }, 300); } catch (e) {} }

  async function mountPage(opts) {
    opts = opts || {};
    const Q = new URLSearchParams(location.search);
    const exam = Q.get('exam') || 'testdafp', part = Q.get('module') || 'lesen';
    const ids = Q.get('ids') ? Q.get('ids').split(',') : null, seed = Q.get('seed');
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    const mount = document.getElementById('appMount');
    const state = await Auth.init(); Auth.renderHeader(state);
    const C = window.LEVELS_CONFIG, cfg = config(exam), pcfg = cfg && cfg.parts[part];
    const label = C && C.label[exam] ? C.label[exam] : exam;
    const lvl = cfg ? cfg.level : 'B2';
    const backHref = 'pruefung.html?exam=' + encodeURIComponent(exam) + '&level=' + lvl;
    function head() {
      document.title = t('em.title') + ' · ' + label + ' · ' + (PART_NAME[part] || part) + ' — Dexamio';
      document.getElementById('pgEyebrow').textContent = (label + ' · ' + lvl).toUpperCase();
      document.getElementById('pgTitle').textContent = t('em.title') + ' · ' + (PART_NAME[part] || part);
      document.getElementById('pgLead').textContent = t(cfg && cfg.digital ? 'em.d.cardsLead' : 'em.cardsLead') + (cfg && cfg.digital ? ' ' + t('em.d.accessLead') : '');
      document.getElementById('pgPills').innerHTML = '<a class="level-pill" href="' + backHref + '">' + esc(t('em.back')) + '</a>' +
        partsOf(exam).map(p => '<a class="level-pill' + (p === part ? ' is-current' : '') + '" style="' + (p === part ? 'border-color:var(--accent);color:var(--accent);font-weight:700;' : '') + '" href="pruefungsmodus.html?exam=' + encodeURIComponent(exam) + '&module=' + p + '">' + esc(PART_NAME[p]) + (cfg.parts[p].audio ? ' ⏳' : '') + '</a>').join('');
    }
    if (!pcfg) { head(); document.getElementById('pgTitle').textContent = t('em.title'); mount.innerHTML = '<div class="lvl-empty">' + esc(t('em.unknown')) + '</div>'; return; }
    let running = null;   // { abort() }

    // Zugang zum digitalen Prüfungsmodus: nur angemeldet; kostenloses Konto = ein Versuch je Prüfungsteil; Premium = unbegrenzt.
    // (Papier-Prüfungsmodus und Hören sind davon nicht betroffen.) Die Prüfung gilt nur im Browser/Konto; echte Durchsetzung bräuchte eine serverseitige Regel.
    function gate() {
      if (!cfg || !cfg.digital || (pcfg && pcfg.audio)) return { ok: true };
      const access = Auth.getAccess(state.user, state.profile, exam, level);
      if (!access || access.status === 'anon') return { ok: false, reason: 'anon' };
      if (access.status === 'premium') return { ok: true, premium: true };
      if (state.user && Progress.hasExamRun(state.user.id, exam, part)) return { ok: false, reason: 'used' };
      return { ok: true, free: true };
    }

    // Zeit einer digitalen Aufgabe: timerSec der Übungen dieser Gruppe (Demo), sonst der Wert aus CONFIG
    function taskSec(task) { const e = (window.EXERCISES || []).find(x => x.exam === exam && x.group === task.group && x.timerSec); return e ? e.timerSec : task.sec; }

    function intro() {
      head();
      if (pcfg.audio) { mount.innerHTML = '<div class="xm-wrap"><div class="xm-box">' + esc(t(cfg.digital ? 'em.d.hoerenNote' : 'em.hoerenNote')) + '</div></div>'; return; }
      const micOk = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
      const dig = !!pcfg.digital, g = gate();
      const rules = dig ? [t(part === 'lesen' ? 'em.d.lesen1' : 'em.d.schreiben1', { m: pcfg.minutes }), t('em.d.noBack'), t('em.d.early'), t('em.d.noHelp')]
        : part === 'lesen' ? [t('em.r.lesen1', { m: pcfg.minutes }), t('em.r.lesen2'), t('em.r.lesen3')]
        : part === 'schreiben' ? [t('em.r.schreiben1', { m: pcfg.minutes }), t('em.r.schreiben2')]
        : [t('em.r.sprechen1', { m: pcfg.approx }), t('em.r.sprechen2'), t('em.r.sprechen3')];
      if (dig && g.free) rules.push(t('em.d.gateFree'));
      rules.push(t('em.r.quota', { n: tasksNeeded(pcfg) }));
      mount.innerHTML = '<div class="xm-wrap"><div class="xm-box"><h2 style="margin:0 0 8px;font-size:20px;">' + esc(t('em.rulesTitle')) + '</h2><ul class="points-list">' + rules.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' +
        (dig ? '<h3 style="margin:14px 0 6px;font-size:16px;">' + esc(t('em.d.timesTitle')) + '</h3><table class="xm-table xm-dtimes"><tbody>' + pcfg.tasks.map(k => '<tr><td>' + esc(k.label) + '</td><td>' + esc(k.name) + '</td><td>' + mmss(taskSec(k)) + '</td></tr>').join('') + '</tbody></table>' : '') +
        (part === 'sprechen' ? '<label class="check-row" style="margin-top:10px;"' + (micOk ? '' : ' hidden') + '><input type="checkbox" id="xmRec" checked> ' + esc(t('em.mic')) + '</label><div class="qa-tip"' + (micOk ? ' hidden' : '') + '>' + esc(t('em.micNo')) + '</div>' : '') +
        (g.ok ? '<div class=\"actions\" style=\"margin-top:14px;\"><button class=\"btn-check\" id=\"xmStart\">' + esc(t('em.start')) + '</button></div>'
          : '<div class=\"qa-tip\" id=\"xmGate\" style=\"margin-top:14px;\">' + esc(g.reason === 'anon' ? t('em.d.gateAnon') : t('em.d.gateUsed', { part: PART_NAME[part] })) + '</div><div class=\"actions\" style=\"margin-top:14px;\">' +
            (g.reason === 'anon' ? '<a class=\"btn-check\" style=\"text-decoration:none;display:inline-block;\" id=\"xmLogin\" href=\"login.html\">' + esc(t('em.d.login')) + '</a> ' : '') +
            '<a class=\"btn-reset\" style=\"text-decoration:none;display:inline-block;\" id=\"xmPremium\" href=\"cuenta.html\">' + esc(t('em.d.premium')) + '</a></div>') + '</div></div>';
      if (g.ok) document.getElementById('xmStart').addEventListener('click', begin);
    }

    async function begin() {
      const g = gate();
      if (!g.ok) { intro(); return; }   // auch bei direktem Aufruf: Sperre gilt
      const picks = pickExercises(exam, part, pcfg, { ids, seed });
      if (picks.length < tasksNeeded(pcfg)) { mount.innerHTML = '<div class="xm-wrap"><div class="xm-box">' + esc(t('em.noTasks')) + '</div></div>'; return; }
      const access = Auth.getAccess(state.user, state.profile, exam, level), tier = Progress.limitFor(access, window.APP_CONFIG);
      if (!tier.unlimited) {
        const q = Progress.getQuota(tier.limit), need = picks.filter(p => !q.alreadyOpened(p.ex.id)).length;
        if (need > q.remaining) { mount.innerHTML = '<div class="xm-wrap"><div class="xm-box">' + esc(t('em.limit', { n: need, r: q.remaining })) + '</div></div>'; return; }
      }
      const wantRec = !!(document.getElementById('xmRec') && document.getElementById('xmRec').checked);
      if (g.free && state.user) Progress.recordExamRun(state.user.id, exam, part);   // zählt ab dem Start (auch bei Abbruch)
      picks.forEach(p => Progress.recordOpen(p.ex.id));
      if (part === 'sprechen') runSpeaking(picks, wantRec); else if (pcfg.digital) runDigital(picks); else runTimed(picks);
    }

    // --- Lesen / Schreiben: eine Uhr, alle Aufgaben, Abgabe ---
    function runTimed(picks) {
      const total = window.__xmSeconds > 0 ? window.__xmSeconds : pcfg.minutes * 60, t0 = Date.now(), end = t0 + total * 1000, results = {};   // __xmSeconds: nur für Tests
      let finished = false, warned = {}, active = 0;
      mount.innerHTML = '<div class="xm-bar"><div><div class="xm-clock" id="xmClock">' + mmss(total) + '</div><div class="xm-sub">' + esc(PART_NAME[part]) + ' · ' + esc(t('em.min', { n: pcfg.minutes })) + '</div></div><div><button class="btn-check" id="xmFinish">' + esc(t('em.finish')) + '</button> <button class="btn-reset" id="xmAbort">' + esc(t('em.abort')) + '</button></div></div>' +
        '<div class="xm-banner" id="xmBanner" hidden></div><div id="xmSummary"></div><div class="xm-tabs" id="xmTabs"></div><div id="xmPanes"></div>';
      const $ = id => document.getElementById(id);
      const handles = picks.map((p, i) => {
        const pane = document.createElement('div'); pane.className = 'xm-pane'; pane.hidden = i !== 0; $('xmPanes').appendChild(pane);
        const eng = window.getEngine(p.ex.type); return { pick: p, pane, h: eng.render(pane, p.ex) };
      });
      if (picks.length > 1) {
        $('xmTabs').innerHTML = picks.map((p, i) => '<button class="btn-reset" data-i="' + i + '">' + esc(p.task.label) + '</button>').join('');
        $('xmTabs').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (!b || finished) return; active = +b.dataset.i; handles.forEach((x, i) => { x.pane.hidden = i !== active; }); });
      }
      const onGraded = ev => { const d = ev.detail || {}; if (handles.some(x => x.pick.ex.id === d.id)) { results[d.id] = { c: d.correct, t: d.total }; try { Progress.recordGraded(d.id, d.correct, d.total); } catch (e) {} } };
      document.addEventListener('exercise:graded', onGraded);
      const note = (txt) => { const b = $('xmBanner'); b.textContent = txt; b.hidden = false; };
      const iv = setInterval(() => {
        if (finished) return;
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); $('xmClock').textContent = mmss(left); $('xmClock').classList.toggle('xm-low', left <= 300);
        if (pcfg.transfer && left <= pcfg.transfer * 60 && !warned[10] && left > 300) { warned[10] = 1; note(t('em.warn10')); beep(); }
        if (left <= 300 && !warned[5]) { warned[5] = 1; note(t('em.warn5')); beep(); }
        if (left <= 60 && !warned[1]) { warned[1] = 1; note(t('em.warn1')); beep(); }
        if (left <= 0) finish(true);
      }, 250);
      function finish(timeUp) {
        if (finished) return; finished = true; clearInterval(iv);
        handles.forEach(x => { try { x.h.finish && x.h.finish(); } catch (e) {} });
        document.removeEventListener('exercise:graded', onGraded);
        handles.forEach(x => { x.pane.hidden = false; x.pane.classList.add('xm-done'); });
        $('xmTabs').hidden = true; $('xmBanner').hidden = !timeUp; if (timeUp) note(t('em.timeUp'));
        const used = Math.min(total, Math.round((Date.now() - t0) / 1000));
        let body = '';
        if (part === 'lesen') {
          let c = 0, tt = 0;
          const rows = handles.map(x => { const r = results[x.pick.ex.id] || { c: 0, t: (x.pick.ex.items || []).length }; c += r.c; tt += r.t; return '<tr><td>' + esc(x.pick.task.label) + '</td><td>' + esc(x.pick.ex.title) + '</td><td><b>' + r.c + ' / ' + r.t + '</b></td></tr>'; }).join('');
          body = '<table class="xm-table"><tbody>' + rows + '<tr><td colspan="2"><b>' + esc(t('em.total')) + '</b></td><td><b>' + c + ' / ' + tt + ' (' + (tt ? Math.round(c / tt * 100) : 0) + ' %)</b></td></tr></tbody></table><p class="progress-note" style="margin-top:10px;">' + esc(t('em.noTdn')) + '</p>';
          summary = { c, t: tt };
        } else {
          const txt = handles[0].h.getText ? handles[0].h.getText() : '', words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
          body = '<div class="xm-big">' + words + ' <span style="font-size:16px;font-weight:400;">' + esc(t('em.words')) + '</span></div><p>' + esc(t('em.selfEval')) + '</p>';
          summary = { words };
        }
        $('xmSummary').innerHTML = '<div class="xm-wrap"><div class="xm-box"><h2 style="margin:0 0 8px;font-size:20px;">' + esc(t('em.result')) + ' · ' + esc(PART_NAME[part]) + '</h2>' + body +
          '<p class="xm-sub">' + esc(t('em.elapsed')) + ': ' + mmss(used) + '</p><div class="actions"><a class="btn-check" style="text-decoration:none;display:inline-block;" href="pruefungsmodus.html?exam=' + encodeURIComponent(exam) + '&module=' + part + '">' + esc(t('em.again')) + '</a> <a class="btn-reset" style="text-decoration:none;display:inline-block;" href="' + backHref + '">' + esc(t('em.back')) + '</a></div></div></div>';
        $('xmFinish').hidden = true; $('xmAbort').hidden = true; window.scrollTo(0, 0);
      }
      let summary = null;
      $('xmFinish').addEventListener('click', () => { const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (confirm(t('em.confirmFinish', { t: mmss(left) }))) finish(false); });
      $('xmAbort').addEventListener('click', () => { if (confirm(t('em.confirmAbort'))) { clearInterval(iv); finished = true; document.removeEventListener('exercise:graded', onGraded); location.href = location.pathname + '?exam=' + encodeURIComponent(exam) + '&module=' + part; } });
      running = { abort() { clearInterval(iv); finished = true; document.removeEventListener('exercise:graded', onGraded); }, finishNow: () => finish(false), get summary() { return summary; } };
      window.__examRun = running;
    }


    // --- TestDaF digital (Lesen, Schreiben): Aufgaben nacheinander, feste Zeit je Aufgabe, kein Zurück, automatische Weiterleitung ---
    // Die Uhr gehört dem Prüfungsmodus: Die Übung wird ohne timerSec gerendert (keine Engine-Uhr), bei Zeitablauf oder «Aufgabe abgeben» ruft der Ablauf finish() der Engine auf.
    // Test-Hooks: window.__xmTaskSeconds (verkürzte Zeit je Aufgabe), window.__xmPauseMs (Pause zwischen den Aufgaben, Standard 2200 ms).
    function runDigital(picks) {
      const t0 = Date.now(), n = picks.length, done = [], results = {};
      const pause = window.__xmPauseMs != null ? +window.__xmPauseMs : 2200;
      let k = -1, cur = null, iv = null, nextT = null, ended = true, aborted = false, warned = false, summary = null;
      const $ = id => document.getElementById(id);
      const onGraded = ev => { const d = ev.detail || {}; if (cur && cur.pick.ex.id === d.id) { results[d.id] = { c: d.correct, t: d.total }; try { Progress.recordGraded(d.id, d.correct, d.total); } catch (e) {} } };
      document.addEventListener('exercise:graded', onGraded);
      const left = () => cur ? Math.max(0, Math.ceil((cur.endAt - Date.now()) / 1000)) : 0;
      function bar() {
        const p = picks[k], last = k === n - 1;
        return '<div class="xm-bar"><div><div class="xm-clock" id="xmTaskClock">' + mmss(cur.secs) + '</div><div class="xm-sub">' + esc(t('em.d.taskTime')) + '</div></div>' +
          '<div><b>' + esc(t('em.task', { k: k + 1, n })) + '</b> · ' + esc(p.task.label) + '<div class="xm-dots" style="margin-top:6px;">' + picks.map((q, i) => '<span class="xm-dot' + (i < k ? ' on' : '') + (i === k ? ' cur' : '') + '"></span>').join('') + '</div></div>' +
          '<div class="xm-sub">' + esc(t('em.elapsed')) + ': <span id="xmElapsed">00:00</span></div>' +
          '<div><button class="btn-check" id="xmSubmit">' + esc(t(last ? 'em.d.submitLast' : 'em.d.submit')) + '</button> <button class="btn-reset" id="xmAbort">' + esc(t('em.abort')) + '</button></div></div>';
      }
      function abortAll() { aborted = true; clearInterval(iv); clearTimeout(nextT); document.removeEventListener('exercise:graded', onGraded); }
      function wireAbort() { const b = $('xmAbort'); if (b) b.addEventListener('click', () => { if (confirm(t('em.confirmAbort'))) { abortAll(); location.href = location.pathname + '?exam=' + encodeURIComponent(exam) + '&module=' + part; } }); }
      function next() {
        if (aborted) return;
        k++; if (k >= n) return finishAll(false);
        const p = picks[k], eng = window.getEngine(p.ex.type);
        const secs = window.__xmTaskSeconds > 0 ? +window.__xmTaskSeconds : (p.ex.timerSec || p.task.sec || 600);
        const ex = JSON.parse(JSON.stringify(p.ex)); delete ex.timerSec;          // keine Engine-Uhr
        cur = { pick: p, secs };
        mount.innerHTML = bar() + '<div class="xm-banner" id="xmBanner" hidden></div><div id="xmPane" class="xm-pane xm-dseq"></div>';
        cur.pane = $('xmPane'); cur.h = eng.render(cur.pane, ex);
        cur.startedAt = Date.now(); cur.endAt = cur.startedAt + secs * 1000; ended = false; warned = false;
        $('xmSubmit').addEventListener('click', () => { if (ended) return; if (confirm(t('em.d.confirm', { t: mmss(left()) }))) endTask('submit'); });
        wireAbort(); window.scrollTo(0, 0); tick();
        clearInterval(iv); iv = setInterval(tick, 250);
      }
      function tick() {
        if (ended || aborted || !cur) return;
        const l = left(), c = $('xmTaskClock'); if (c) { c.textContent = mmss(l); c.classList.toggle('xm-low', l <= 60); }
        const el = $('xmElapsed'); if (el) el.textContent = mmss((Date.now() - t0) / 1000);
        if (l <= 60 && cur.secs >= 180 && !warned) { warned = true; const b = $('xmBanner'); if (b) { b.textContent = t('em.d.warn1'); b.hidden = false; } beep(); }
        if (l <= 0) endTask('timeup');
      }
      function endTask(reason) {
        if (ended || aborted) return; ended = true; clearInterval(iv);
        const used = Math.min(cur.secs, Math.round((Date.now() - cur.startedAt) / 1000));
        try { cur.h.finish && cur.h.finish(); } catch (e) {}
        const words = cur.h.getText ? (() => { const x = cur.h.getText(); return x && x.trim() ? x.trim().split(/\s+/).length : 0; })() : null;
        done[k] = { pick: cur.pick, pane: cur.pane, secs: cur.secs, used, reason, words };
        if (k >= n - 1) return finishAll(reason === 'timeup');
        mount.innerHTML = '<div class="xm-wrap"><div class="xm-box"><p><b>' + esc(t(reason === 'timeup' ? 'em.d.timeUp' : 'em.d.handedIn')) + '</b></p><p>' + esc(t('em.d.nextIn', { k: k + 2, n, label: picks[k + 1].task.label + ' · ' + picks[k + 1].task.name })) + '</p>' +
          '<div class="actions"><button class="btn-reset" id="xmAbort">' + esc(t('em.abort')) + '</button></div></div></div>';
        wireAbort(); window.scrollTo(0, 0);
        if (pause > 0) nextT = setTimeout(next, pause); else next();
      }
      function finishAll(timeUp) {
        clearInterval(iv); clearTimeout(nextT); document.removeEventListener('exercise:graded', onGraded);
        const used = Math.round((Date.now() - t0) / 1000);
        const endTxt = d => t(d.reason === 'timeup' ? 'em.d.timeUpShort' : 'em.d.submitted');
        let body, head;
        if (part === 'lesen') {
          let c = 0, tt = 0;
          const rows = done.map(d => { const r = results[d.pick.ex.id] || { c: 0, t: (d.pick.ex.items || []).length }; c += r.c; tt += r.t;
            return '<tr><td>' + esc(d.pick.task.label) + '<br><span class="xm-sub">' + esc(d.pick.task.name) + '</span></td><td><b>' + r.c + ' / ' + r.t + '</b></td><td>' + mmss(d.used) + ' / ' + mmss(d.secs) + '</td><td>' + esc(endTxt(d)) + '</td></tr>'; }).join('');
          head = '<tr><th>' + esc(t('em.d.col.task')) + '</th><th>' + esc(t('em.d.col.points')) + '</th><th>' + esc(t('em.d.col.used')) + ' / ' + esc(t('em.d.col.time')) + '</th><th>' + esc(t('em.d.col.end')) + '</th></tr>';
          body = '<table class="xm-table"><thead>' + head + '</thead><tbody>' + rows + '<tr><td><b>' + esc(t('em.total')) + '</b></td><td colspan="3"><b>' + c + ' / ' + tt + ' (' + (tt ? Math.round(c / tt * 100) : 0) + ' %)</b></td></tr></tbody></table><p class="progress-note" style="margin-top:10px;">' + esc(t('em.noTdn')) + '</p>';
          summary = { c, t: tt };
        } else {
          const rows = done.map(d => '<tr><td>' + esc(d.pick.task.label) + '<br><span class="xm-sub">' + esc(d.pick.task.name) + '</span></td><td><b>' + d.words + '</b></td><td>' + mmss(d.used) + ' / ' + mmss(d.secs) + '</td><td>' + esc(endTxt(d)) + '</td></tr>').join('');
          head = '<tr><th>' + esc(t('em.d.col.task')) + '</th><th>' + esc(t('em.d.col.words')) + '</th><th>' + esc(t('em.d.col.used')) + ' / ' + esc(t('em.d.col.time')) + '</th><th>' + esc(t('em.d.col.end')) + '</th></tr>';
          body = '<table class="xm-table"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table><p>' + esc(t('em.selfEval')) + '</p>';
          summary = { words: done.map(d => d.words) };
        }
        mount.innerHTML = '<div class="xm-wrap">' + (timeUp ? '<div class="xm-banner">' + esc(t('em.d.timeUp')) + '</div>' : '') +
          '<div class="xm-box"><h2 style="margin:0 0 8px;font-size:20px;">' + esc(t('em.result')) + ' · ' + esc(PART_NAME[part]) + '</h2>' + body +
          '<p class="xm-sub">' + esc(t('em.d.totalTime')) + ': ' + mmss(used) + '</p><div class="actions"><a class="btn-check" style="text-decoration:none;display:inline-block;" href="pruefungsmodus.html?exam=' + encodeURIComponent(exam) + '&module=' + part + '">' + esc(t('em.again')) + '</a> <a class="btn-reset" style="text-decoration:none;display:inline-block;" href="' + backHref + '">' + esc(t('em.back')) + '</a></div></div>' +
          '<h2 style="font-size:18px;margin:22px 0 0;">' + esc(t('em.d.review')) + '</h2><div id="xmReview" class="xm-rev"></div></div>';
        done.forEach(d => { const h = document.createElement('h3'); h.textContent = d.pick.task.label + ' · ' + d.pick.task.name; $('xmReview').appendChild(h);
          d.pane.hidden = false; d.pane.classList.remove('xm-dseq'); d.pane.classList.add('xm-done'); $('xmReview').appendChild(d.pane); });
        window.scrollTo(0, 0);
        running = { abort() {}, done, get summary() { return summary; } }; window.__examRun = running;
      }
      running = { abort: abortAll, endTask, get summary() { return summary; }, get done() { return done; } };
      window.__examRun = running;
      next();
    }

    // --- Sprechen: sieben Aufgaben nacheinander, vollautomatisch ---
    function runSpeaking(picks, wantRec) {
      const t0 = Date.now(), outs = []; let k = 0, cur = null, iv = null, aborted = false;
      function bar() {
        return '<div class="xm-bar"><div><div class="xm-clock" id="xmElapsed">00:00</div><div class="xm-sub">' + esc(t('em.elapsed')) + '</div></div><div><b>' + esc(t('em.task', { k: k + 1, n: picks.length })) + '</b><div class="xm-dots" style="margin-top:6px;">' + picks.map((p, i) => '<span class="xm-dot' + (i < k ? ' on' : '') + (i === k ? ' cur' : '') + '"></span>').join('') + '</div></div><div><button class="btn-reset" id="xmAbort">' + esc(t('em.abort')) + '</button></div></div>';
      }
      function tick() { const el = document.getElementById('xmElapsed'); if (el) el.textContent = mmss((Date.now() - t0) / 1000); }
      function next() {
        if (aborted) return;
        if (k >= picks.length) return done();
        const p = picks[k];
        mount.innerHTML = bar() + '<div id="xmPane" class="xm-pane"></div>';
        document.getElementById('xmAbort').addEventListener('click', () => { if (confirm(t('em.confirmAbort'))) { abortAll(); location.href = location.pathname + '?exam=' + encodeURIComponent(exam) + '&module=sprechen'; } });
        const eng = window.getEngine(p.ex.type), pane = document.getElementById('xmPane'), idx = k;
        cur = eng.render(pane, p.ex, { exam: true, record: wantRec, listenMs: window.__xmListenMs, onDone: info => { if (aborted) return; outs[idx] = { ex: p.ex, task: p.task, notes: info.notes, handle: cur, rec: cur && cur.getRecording ? cur.getRecording() : null }; k++; setTimeout(next, 900); } });
      }
      function abortAll() { aborted = true; clearInterval(iv); if (cur && cur.abort) cur.abort(); }
      function done() {
        clearInterval(iv); const used = Math.round((Date.now() - t0) / 1000);
        const items = outs.map((o, i) => { const rec = o.rec || (o.handle && o.handle.getRecording && o.handle.getRecording()); return '<div class="xm-box"><b>' + esc(o.task.label) + ' · ' + esc(o.ex.title.replace(/^Sprechen Aufgabe \d: /, '')) + '</b>' +
          (o.notes && o.notes.trim() ? '<div class="qa-tip" style="margin-top:8px;"><b>' + esc(t('em.yourNotes')) + ':</b><br>' + esc(o.notes).replace(/\n/g, '<br>') + '</div>' : '') +
          '<div style="margin-top:8px;"><b>' + esc(t('em.yourRec')) + ':</b> ' + (rec ? '<audio controls src="' + esc(rec) + '" style="width:100%;margin-top:4px;"></audio>' : '<span class="xm-sub">' + esc(t('em.noRec')) + '</span>') + '</div>' +
          '<div class="actions"><a class="btn-check" style="text-decoration:none;display:inline-block;" href="uebung.html?id=' + encodeURIComponent(o.ex.id) + '">' + esc(t('em.review')) + '</a></div></div>'; }).join('');
        mount.innerHTML = '<div class="xm-wrap"><div class="xm-box"><h2 style="margin:0 0 8px;font-size:20px;">' + esc(t('em.result')) + ' · ' + esc(PART_NAME.sprechen) + '</h2><p>' + esc(t('em.doneSpeak')) + '</p><p class="xm-sub">' + esc(t('em.elapsed')) + ': ' + mmss(used) + '</p>' +
          '<div class="actions"><a class="btn-check" style="text-decoration:none;display:inline-block;" href="pruefungsmodus.html?exam=' + encodeURIComponent(exam) + '&module=sprechen">' + esc(t('em.again')) + '</a> <a class="btn-reset" style="text-decoration:none;display:inline-block;" href="' + backHref + '">' + esc(t('em.back')) + '</a></div></div>' + items + '</div>';
        window.scrollTo(0, 0);
        running = { abort() {}, outs };
        window.__examRun = running;
      }
      iv = setInterval(tick, 500);
      running = { abort: abortAll };
      window.__examRun = running;
      next();
    }

    window.addEventListener('beforeunload', () => { if (running && running.abort) running.abort(); });
    document.addEventListener('i18n:applied', () => { if (!running) intro(); });
    // Daten laden, dann Einführung zeigen
    const show = () => { if (!running) intro(); };
    if (window.DataLoader) DataLoader.load(exam, show); else show();
  }

  return { t, config, partsOf, pickExercises, entryCardsHtml, bannerHtml, renderChoice, mountPage, mmss, D, CONFIG };
})();
