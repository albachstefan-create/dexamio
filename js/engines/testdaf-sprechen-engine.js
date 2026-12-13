/* ============================================================
   TESTDAF-SPRECHEN ENGINE — TestDaF (Papierversion) · Mündlicher Ausdruck
   Contrato: render(mountEl, exercise[, opts]) -> { onGraded, nextRowEl, resultsEl, stampRowEl, abort(), getRecording(), getNotes() }
   opts (Prüfungsmodus, js/exam-mode.js): { exam:true, record:bool, listenMs, onDone({id,notes}) } -> Ablauf vollautomatisch (Vorbereitung startet sofort, Sprechzeit nach der Aussage des Gesprächspartners,
   keine vorzeitige Beendigung, keine Musterantwort bis zum Ende); ohne opts verhält sich die Engine wie bisher.
   Optional ex.readText {title,text} (digitaler TestDaF, Sprechen Aufgabe 3 «Text zusammenfassen»): Der Text erscheint erst mit dem Start der Lesezeit (= prepSec), verschwindet danach
   und wird im Ergebnis zum Vergleich wieder gezeigt; Überschrift und Knöpfe der ersten Phase heißen dann «Lesezeit».
   Mit readText.kind = 'hear' (digitaler TestDaF, Sprechen Aufgabe 4 «Informationen abgleichen, Stellung nehmen») ist der Text die in der Prüfung gehörte Aussage: gleiche Sichtbarkeit (nur in der Vorbereitungszeit),
   aber die Phase heißt weiter «Vorbereitungszeit» und die Beschriftungen sprechen vom Hören (Dauer der Aufnahme: readText.hearSec, Standard 20 Sek.); das Bild (Grafik) bleibt immer sichtbar.
   Dispara 'exercise:graded' { id, correct, total } al autoevaluar (sin corrección automática: es un examen oral).

   Formato oficial (Modelltest 01 und «Hinweise und Tipps»): 7 Aufgaben, aufgenommen; je Aufgabe Situation + Arbeitsanweisungen,
   Vorbereitungszeit (30 Sek. bis 3 Min.), Aussage des Gesprächspartners (Aufnahme), Sprechzeit (30 Sek. bis 2 Min.), Signalton 5 Sek. vor Ende.
   Diese Engine bildet genau diesen Ablauf nach: Zeitgeber Vorbereitung (mit Notizfeld) → Gesprächspartner → Zeitgeber Sprechzeit
   (Signal 5 Sek. vor Ende, optionale Aufnahme zum Anhören) → Beispiel-Notizen, Musterantwort, Redemittel, Erklärung, Selbstbewertung.

   exercise: { id, exam, level, title, aufgabe, group, situation, anweisungen[], info[[label,wert]], image?,
               prepSec, speakSec, partner{name,text}, muster, notizen[], redemittel[{titel,saetze[]}], checkliste[],
               explanationEs, explanationI18n{de,en,tr,pl,hi} }
   ============================================================ */
window.TestdafSprechenEngine = (function () {

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function nl(s) { return esc(s).replace(/\n/g, '<br>'); }

  // Oberflächentexte der Engine in 6 Sprachen (lokal, damit i18n.js unverändert bleibt)
  const T = {
    de: { hearText: 'Gehörte Aussage (in der Prüfung hörst du sie nur einmal, ca. {n} Sekunden)', hearGone: 'Die Aussage ist jetzt ausgeblendet. Nimm aus dem Gedächtnis, mit deinen Notizen und mit der Grafik Stellung.', hearAgain: 'Die Aussage (zum Vergleich)', readRun: 'Lesezeit (der Text ist sichtbar)', readStart: 'Lesen starten', readEnd: 'Lesen beenden', readText: 'Text (verschwindet nach der Lesezeit)', readGone: 'Der Text ist jetzt ausgeblendet. Fasse ihn aus dem Gedächtnis und mit deinen Notizen zusammen.', readAgain: 'Der Text (zum Vergleich)', speakNow: 'Jetzt sprechen: Es gibt keinen Gesprächspartner, die Sprechzeit beginnt gleich.', sit: 'Situation und Aufgaben', facts: 'Rolle und Situation', tasks: 'Aufgaben', prepStart: 'Vorbereitung starten', prepRun: 'Vorbereitungszeit', prepEnd: 'Vorbereitung beenden', notes: 'Notizen (nur Stichworte, nicht alles aufschreiben)', notesPh: 'Stichworte …', partner: 'Ihr Gesprächspartner sagt:', speakStart: 'Sprechzeit starten', speakRun: 'Sprechzeit', speakEnd: 'Fertig', warn: 'Noch 5 Sekunden: kommen Sie zum Schluss.', over: 'Zeit abgelaufen.', sec: 'Sek.', rec: 'Meine Antwort aufnehmen (Mikrofon)', recNo: 'Mikrofon nicht verfügbar. Sprechen Sie laut und stoppen Sie die Zeit selbst.', recListen: 'Ihre Aufnahme:', show: 'Beispiel-Notizen und Musterantwort zeigen', sample: 'Musterantwort', exNotes: 'Beispiel-Notizen', redemittel: 'Redemittel', expl: 'Erklärung', self: 'Selbstbewertung', mark: 'Als geübt markieren', idle: 'Erst Vorbereitung, dann Gesprächspartner, dann Sprechzeit.', then: 'Jetzt antworten Sie.' },
    es: { hearText: 'Afirmación escuchada (en el examen la oís una sola vez, unos {n} segundos)', hearGone: 'La afirmación ya no se ve. Tomá postura de memoria, con tus notas y con el gráfico.', hearAgain: 'La afirmación (para comparar)', readRun: 'Tiempo de lectura (el texto está visible)', readStart: 'Empezar a leer', readEnd: 'Terminar de leer', readText: 'Texto (desaparece después del tiempo de lectura)', readGone: 'El texto ya no se ve. Resumilo de memoria y con tus notas.', readAgain: 'El texto (para comparar)', speakNow: 'Ahora hablás: no hay interlocutor, el tiempo de habla empieza enseguida.', sit: 'Situación y tareas', facts: 'Rol y situación', tasks: 'Tareas', prepStart: 'Empezar la preparación', prepRun: 'Tiempo de preparación', prepEnd: 'Terminar la preparación', notes: 'Notas (solo palabras clave, no escribas todo)', notesPh: 'Palabras clave …', partner: 'Tu interlocutor dice:', speakStart: 'Empezar el tiempo de habla', speakRun: 'Tiempo de habla', speakEnd: 'Listo', warn: 'Quedan 5 segundos: andá cerrando.', over: 'Se acabó el tiempo.', sec: 'seg.', rec: 'Grabar mi respuesta (micrófono)', recNo: 'Micrófono no disponible. Hablá en voz alta y controlá el tiempo vos mismo.', recListen: 'Tu grabación:', show: 'Mostrar notas de ejemplo y respuesta modelo', sample: 'Respuesta modelo', exNotes: 'Notas de ejemplo', redemittel: 'Expresiones útiles', expl: 'Explicación', self: 'Autoevaluación', mark: 'Marcar como practicado', idle: 'Primero la preparación, después el interlocutor, después el tiempo de habla.', then: 'Ahora respondé.' },
    en: { hearText: 'Heard statement (in the exam you hear it only once, about {n} seconds)', hearGone: 'The statement is now hidden. Take a position from memory, with your notes and with the graph.', hearAgain: 'The statement (for comparison)', readRun: 'Reading time (the text is visible)', readStart: 'Start reading', readEnd: 'Stop reading', readText: 'Text (disappears after the reading time)', readGone: 'The text is now hidden. Summarise it from memory and with your notes.', readAgain: 'The text (for comparison)', speakNow: 'Now speak: there is no conversation partner, the speaking time starts shortly.', sit: 'Situation and tasks', facts: 'Role and situation', tasks: 'Tasks', prepStart: 'Start preparation', prepRun: 'Preparation time', prepEnd: 'End preparation', notes: 'Notes (key words only, do not write everything)', notesPh: 'Key words …', partner: 'Your conversation partner says:', speakStart: 'Start speaking time', speakRun: 'Speaking time', speakEnd: 'Done', warn: '5 seconds left: wrap up.', over: 'Time is up.', sec: 'sec.', rec: 'Record my answer (microphone)', recNo: 'Microphone not available. Speak out loud and time yourself.', recListen: 'Your recording:', show: 'Show example notes and model answer', sample: 'Model answer', exNotes: 'Example notes', redemittel: 'Useful phrases', expl: 'Explanation', self: 'Self-assessment', mark: 'Mark as practised', idle: 'First preparation, then the partner, then speaking time.', then: 'Now answer.' },
    tr: { hearText: 'Duyulan ifade (sınavda yalnızca bir kez dinlersin, yaklaşık {n} saniye)', hearGone: 'İfade artık gizlendi. Hafızandan, notlarından ve grafikten yararlanarak görüş bildir.', hearAgain: 'İfade (karşılaştırma için)', readRun: 'Okuma süresi (metin görünür)', readStart: 'Okumayı başlat', readEnd: 'Okumayı bitir', readText: 'Metin (okuma süresinden sonra kaybolur)', readGone: 'Metin artık gizlendi. Onu hafızandan ve notlarınla özetle.', readAgain: 'Metin (karşılaştırma için)', speakNow: 'Şimdi konuş: konuşma ortağı yok, konuşma süresi birazdan başlar.', sit: 'Durum ve görevler', facts: 'Rol ve durum', tasks: 'Görevler', prepStart: 'Hazırlığı başlat', prepRun: 'Hazırlık süresi', prepEnd: 'Hazırlığı bitir', notes: 'Notlar (yalnızca anahtar sözcükler, her şeyi yazma)', notesPh: 'Anahtar sözcükler …', partner: 'Konuşma partnerin şunu söylüyor:', speakStart: 'Konuşma süresini başlat', speakRun: 'Konuşma süresi', speakEnd: 'Bitti', warn: '5 saniye kaldı: toparla.', over: 'Süre doldu.', sec: 'sn.', rec: 'Cevabımı kaydet (mikrofon)', recNo: 'Mikrofon kullanılamıyor. Yüksek sesle konuş ve süreyi kendin tut.', recListen: 'Kaydın:', show: 'Örnek notları ve örnek cevabı göster', sample: 'Örnek cevap', exNotes: 'Örnek notlar', redemittel: 'Kullanışlı kalıplar', expl: 'Açıklama', self: 'Kendini değerlendirme', mark: 'Çalışıldı olarak işaretle', idle: 'Önce hazırlık, sonra partner, sonra konuşma süresi.', then: 'Şimdi cevap ver.' },
    pl: { hearText: 'Usłyszana wypowiedź (na egzaminie słyszysz ją tylko raz, około {n} sekund)', hearGone: 'Wypowiedź jest teraz ukryta. Zajmij stanowisko z pamięci, z notatkami i z wykresem.', hearAgain: 'Wypowiedź (do porównania)', readRun: 'Czas czytania (tekst jest widoczny)', readStart: 'Rozpocznij czytanie', readEnd: 'Zakończ czytanie', readText: 'Tekst (znika po czasie czytania)', readGone: 'Tekst jest teraz ukryty. Streść go z pamięci i z notatkami.', readAgain: 'Tekst (do porównania)', speakNow: 'Teraz mów: nie ma rozmówcy, czas na wypowiedź zaraz się zaczyna.', sit: 'Sytuacja i zadania', facts: 'Rola i sytuacja', tasks: 'Zadania', prepStart: 'Rozpocznij przygotowanie', prepRun: 'Czas na przygotowanie', prepEnd: 'Zakończ przygotowanie', notes: 'Notatki (tylko słowa kluczowe, nie pisz wszystkiego)', notesPh: 'Słowa kluczowe …', partner: 'Twój rozmówca mówi:', speakStart: 'Rozpocznij czas na wypowiedź', speakRun: 'Czas na wypowiedź', speakEnd: 'Gotowe', warn: 'Zostało 5 sekund: zakończ wypowiedź.', over: 'Czas minął.', sec: 'sek.', rec: 'Nagraj moją odpowiedź (mikrofon)', recNo: 'Mikrofon niedostępny. Mów głośno i mierz czas sam.', recListen: 'Twoje nagranie:', show: 'Pokaż przykładowe notatki i odpowiedź wzorcową', sample: 'Odpowiedź wzorcowa', exNotes: 'Przykładowe notatki', redemittel: 'Przydatne zwroty', expl: 'Wyjaśnienie', self: 'Samoocena', mark: 'Oznacz jako przećwiczone', idle: 'Najpierw przygotowanie, potem rozmówca, potem czas na wypowiedź.', then: 'Teraz odpowiedz.' },
    hi: { hearText: 'सुना गया कथन (परीक्षा में आप इसे केवल एक बार सुनते हैं, लगभग {n} सेकंड)', hearGone: 'कथन अब छिपा है। याददाश्त, अपने नोट्स और ग्राफ़ के आधार पर अपनी राय दें।', hearAgain: 'कथन (तुलना के लिए)', readRun: 'पढ़ने का समय (पाठ दिख रहा है)', readStart: 'पढ़ना शुरू करें', readEnd: 'पढ़ना समाप्त करें', readText: 'पाठ (पढ़ने के समय के बाद गायब हो जाता है)', readGone: 'पाठ अब छिपा है। उसे याददाश्त और अपने नोट्स से संक्षेप में बताएँ।', readAgain: 'पाठ (तुलना के लिए)', speakNow: 'अब बोलें: कोई वार्ताकार नहीं है, बोलने का समय अभी शुरू होता है।', sit: 'स्थिति और कार्य', facts: 'भूमिका और स्थिति', tasks: 'कार्य', prepStart: 'तैयारी शुरू करें', prepRun: 'तैयारी का समय', prepEnd: 'तैयारी समाप्त करें', notes: 'नोट्स (केवल मुख्य शब्द, सब कुछ न लिखें)', notesPh: 'मुख्य शब्द …', partner: 'आपका वार्ताकार कहता है:', speakStart: 'बोलने का समय शुरू करें', speakRun: 'बोलने का समय', speakEnd: 'हो गया', warn: '5 सेकंड बाकी: बात समाप्त करें।', over: 'समय समाप्त।', sec: 'सेक.', rec: 'मेरा उत्तर रिकॉर्ड करें (माइक्रोफ़ोन)', recNo: 'माइक्रोफ़ोन उपलब्ध नहीं है। ज़ोर से बोलें और समय खुद देखें।', recListen: 'आपकी रिकॉर्डिंग:', show: 'उदाहरण-नोट्स और नमूना उत्तर दिखाएँ', sample: 'नमूना उत्तर', exNotes: 'उदाहरण-नोट्स', redemittel: 'उपयोगी वाक्यांश', expl: 'व्याख्या', self: 'स्व-मूल्यांकन', mark: 'अभ्यास किया, चिह्नित करें', idle: 'पहले तैयारी, फिर वार्ताकार, फिर बोलने का समय।', then: 'अब उत्तर दें।' }
  };
  function lang() { try { return I18n.getLang(); } catch (e) { return 'de'; } }
  function tr(k) { const L = T[lang()] || T.de; return L[k] != null ? L[k] : T.de[k]; }
  function localizedText(es, i18n) { const l = lang(); if (l === 'es') return es; return (i18n && i18n[l]) || es; }
  const mmss = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');

  function beep() {
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = new C(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(c.destination); o.start();
      setTimeout(() => { try { o.stop(); c.close(); } catch (e) {} }, 350);
    } catch (e) {}
  }

  function render(mountEl, ex, opts) {
    const EX = !!(opts && opts.exam);
    const brand = examBrand(ex.exam, ex.level);
    const total = ex.checkliste.length;
    const micOk = !!(window.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    const se = window.SprechenEngine || {};
    const useStempi = !EX && (ex.exam === 'testdafp' || ex.exam === 'testdafd') && typeof se.mountRecordingPanel === 'function';
    const speakText = se.speakGermanText || function () {};
    const formatTranscript = se.formatGermanTranscript || (s => String(s || '').trim());

    const leftCardHtml = `
          <div class="sheet-topbar">
            <div class="pin-note">${brand.pin} Sprechen · <b>${esc(ex.group || ('Aufgabe ' + ex.aufgabe))}</b></div>
          </div>
          <div class="head">
            <h1>${esc(ex.title)}</h1>
            <div class="meta"><span>${I18n.t('engine.formato')} <b>${brand.formato}</b></span><span>${I18n.t('hub.nivel')} ${esc(ex.level)}</span></div>
          </div>

          <div class="kv-form-title">${tr('sit')}</div>
          <article class="ltext ltext--note"><div class="ltext-body">${nl(ex.situation)}</div></article>
          ${ex.image ? `<div class="storycard" id="exImgCard" style="margin:14px 0;padding:8px;cursor:zoom-in;" title="Klicken zum Vergrößern"><img src="${esc(ex.image)}" alt="${esc(ex.title)}" style="width:100%;height:auto;display:block;"><button type="button" id="zoomImgBtn" class="acc-link" style="display:block;margin:6px auto 0;font-size:12px;">🔍 Grafik vergrößern</button></div>` : ''}
          <div class="kv-form-title">${tr('tasks')}</div>
          <ul class="points-list" id="tasks">${ex.anweisungen.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
          ${ex.readText ? `<div class="kv-form-title" id="readHead" hidden>${(ex.readText.kind === 'hear' ? tr('hearText').replace('{n}', String(ex.readText.hearSec || 20)) : tr('readText'))}</div><article class="ltext" id="readBox" hidden><div class="ltext-body"><b>${esc(ex.readText.title)}</b><br><br>${nl(ex.readText.text)}</div></article><div class="qa-tip" id="readGone" hidden>${tr(ex.readText.kind === 'hear' ? 'hearGone' : 'readGone')}</div>` : ''}
          <div class="qa-tip" id="facts" style="margin:8px 0 14px;"><b>${tr('facts')}:</b> ${ex.info.map(r => esc(r[0]) + ': ' + esc(r[1])).join(' · ')}</div>

          <div class="kv-form-title">1 · ${tr(ex.readText && ex.readText.kind !== 'hear' ? 'readRun' : 'prepRun')} (${ex.prepSec} ${tr('sec')})</div>
          <div id="prepClock" style="font-size:34px;font-weight:700;font-variant-numeric:tabular-nums;margin:4px 0 8px;">${mmss(ex.prepSec)}</div>
          <textarea class="write-area" id="notes" rows="4" placeholder="${esc(tr('notesPh'))}" aria-label="${esc(tr('notes'))}"></textarea>
          <div class="actions">
            <button class="btn-check" id="prepBtn">${tr(ex.readText && ex.readText.kind !== 'hear' ? 'readStart' : 'prepStart')}</button>
            <button class="btn-reset" id="prepEndBtn" hidden>${tr(ex.readText && ex.readText.kind !== 'hear' ? 'readEnd' : 'prepEnd')}</button>
          </div>
          <div class="progress-note" id="stateNote" style="margin:6px 0 0;">${tr('idle')}</div>

          <div id="speakPanel" hidden>
            ${ex.partner ? `<div class="kv-form-title" style="margin-top:18px;">2 · ${tr('partner')}</div>
            <article class="ltext ltext--note"><div class="ltext-body"><b>${esc(ex.partner.name)}:</b> «${esc(ex.partner.text)}»${useStempi ? ` <button type="button" class="st-tts-btn" id="partnerTtsBtn" style="margin-left:8px;">🔊 Vorlesen</button>` : ''}</div></article>` : ''}
            <div class="kv-form-title" style="margin-top:${ex.partner ? 14 : 18}px;">${ex.partner ? 3 : 2} · ${tr('speakRun')} (${ex.speakSec} ${tr('sec')})</div>
            <div id="speakClock" style="font-size:34px;font-weight:700;font-variant-numeric:tabular-nums;margin:4px 0 8px;">${mmss(ex.speakSec)}</div>
            <div id="warnNote" class="qa-tip" hidden>${tr('warn')}</div>
            <label class="check-row" id="recWrap" ${micOk ? '' : 'hidden'}><input type="checkbox" id="recBox"> ${tr('rec')}</label>
            <div class="qa-tip" id="recNote" ${micOk ? 'hidden' : ''}>${tr('recNo')}</div>
            <div class="actions">
              <button class="btn-check" id="speakBtn">${tr('speakStart')}</button>
              <button class="btn-reset" id="speakEndBtn" hidden>${tr('speakEnd')}</button>
            </div>
            <div id="recOut" hidden><div class="qa-tip">${tr('recListen')}</div><audio id="recAudio" controls style="width:100%;"></audio></div>
          </div>

          <div class="actions" style="margin-top:14px;">
            <button class="btn-reset" id="showBtn">${tr('show')}</button>
          </div>

          <div class="results" id="results" aria-live="polite">
            ${ex.readText ? `<div class="kv-form-title">${tr(ex.readText.kind === 'hear' ? 'hearAgain' : 'readAgain')}</div><article class="ltext"><div class="ltext-body"><b>${esc(ex.readText.title)}</b><br><br>${nl(ex.readText.text)}</div></article>` : ''}
            <div class="kv-form-title"${ex.readText ? ' style="margin-top:14px;"' : ''}>${tr('sample')}</div>
            <article class="ltext ltext--note"><div class="ltext-body">${nl(ex.muster)}</div></article>
            <div class="kv-form-title" style="margin-top:14px;">${tr('exNotes')}</div>
            <ul class="points-list">${ex.notizen.map(n => `<li>${esc(n)}</li>`).join('')}</ul>
            <div class="kv-form-title" style="margin-top:14px;">${tr('redemittel')}</div>
            <div class="qa-tip">${ex.redemittel.map(r => '<b>' + esc(r.titel) + ':</b><br>' + r.saetze.map(esc).join('<br>')).join('<br><br>')}</div>
            <div class="tips-title">${tr('expl')}</div>
            <div class="tip"><span class="es">${esc(localizedText(ex.explanationEs, ex.explanationI18n))}</span></div>

            <div class="kv-form-title" style="margin-top:18px;">${tr('self')}</div>
            <div class="checklist">
              ${ex.checkliste.map((c, i) => `<label class="check-row"><input type="checkbox" class="pt-check" data-i="${i}"> ${esc(c)}</label>`).join('')}
            </div>
            <div class="actions"><button class="btn-check" id="gradeBtn">${tr('mark')}</button></div>
            <div class="stamp-row" id="stampRow" hidden>
              <div class="stamp"><div class="score" id="scoreText">–</div><div class="level" id="levelText">–</div></div>
              <div class="result-text" id="resultSummary"></div>
            </div>
            <div class="next-row" id="nextRow"></div>
          </div>`;

    const examNameLabel = ex.exam === 'testdafd' ? 'TestDaF digital' : 'TestDaF Papier';
    const initFirstMsg = ex.partner
      ? `Hallo! Ich bin ${ex.partner.name} im TestDaF-Gespräch (Aufgabe ${ex.aufgabe}). „${ex.partner.text}“ — Du kannst jetzt antworten!`
      : `Hallo! Wir üben ${examNameLabel} Aufgabe ${ex.aufgabe}. ${ex.anweisungen && ex.anweisungen[0] ? 'Erster Punkt: „' + ex.anweisungen[0] + '“ — Du kannst jetzt antworten!' : 'Starte einfach mit deiner Antwort!'}`;
    const initTtsMsg = ex.partner ? ex.partner.text : (ex.anweisungen[0] || ex.situation);

    mountEl.innerHTML = useStempi ? `
      <div class="sheet-wrap">
        <div class="sprechen-workspace">
          <div class="sprechen-exam-card">${leftCardHtml}</div>
          <div class="sprechen-terminal-card" id="stempiStudioTestdafp">
            <div class="st-header">
              <div class="st-mascot-row">
                <div class="st-avatar-badge">
                  <img src="assets/stempi-speaker.svg" alt="Stempi" class="st-avatar-img">
                </div>
                <div>
                  <div class="st-badge-title">STEMPI · PRÜFUNGS-ASSISTENT</div>
                  <div class="st-badge-sub">Mündlicher Ausdruck (${brand.pin})</div>
                </div>
              </div>
              <div class="st-timer" id="stTimer">
                <span class="st-timer-lbl">Sprechzeit</span>
                <span class="st-timer-val" id="stTimerVal">${mmss(ex.speakSec)}</span>
              </div>
            </div>

            <div class="st-mode-tabs">
              <button type="button" class="st-tab-btn is-active" id="tabModeLive">💬 1. Training mit Stempi</button>
              <button type="button" class="st-tab-btn" id="tabModeRecord">🎙️ 2. Aufnahme & Note</button>
            </div>

            <div id="panelLive" style="display:block;">
              <div class="st-phase-banner">
                <span class="st-phase-dot"></span>
                <span>${examNameLabel} B2 · Aufgabe ${esc(ex.aufgabe)} mit Stempi</span>
              </div>
              <div class="st-chat-box" id="stLiveChat">
                <div class="st-chat-msg st-chat-msg-stempi">
                  <img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi">
                  <div class="st-chat-bubble">
                    <div class="st-chat-author">
                      <b>Stempi (${esc(ex.partner ? ex.partner.name : 'Prüfer')}):</b>
                      <button type="button" class="st-tts-btn" data-tts="${esc(initTtsMsg)}">🔊 Vorlesen</button>
                    </div>
                    <div>${esc(initFirstMsg)}</div>
                  </div>
                </div>
              </div>

              <div class="st-live-rec-status" id="stLiveRecStatus" style="display:none;">
                <span><span class="st-live-rec-dot"></span> <span id="stLiveRecLabel">Stempi hört zu... sprich jetzt deine Antwort!</span></span>
                <button type="button" class="st-live-rec-cancel" id="btnLiveRecCancel">Stoppen ⏹</button>
              </div>

              <div class="st-live-input-bar">
                <button type="button" class="st-live-mic-btn" id="btnLiveMic" title="Sprachaufnahme (Mikrofon)">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="22"/>
                    <line x1="8" y1="22" x2="16" y2="22"/>
                  </svg>
                </button>
                <input type="text" id="stLiveInput" placeholder="Sprechen (Mikrofon) oder tippen..." class="st-live-input">
                <button type="button" class="st-live-send-btn" id="btnLiveSend" title="Senden">
                  <span>Senden</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </button>
              </div>

              <button type="button" class="st-switch-step-btn" id="btnGoToRecord">
                <span>Bereit für die Prüfung? Weiter zu Schritt 2: Aufnahme & Analyse ➔</span>
              </button>
            </div>

            <div id="panelRecord" style="display:none;">
              <div id="testdafpRecMount"></div>
            </div>
          </div>
        </div>
      </div>` : `
      <div class="sheet-wrap">
        <div class="sheet">${leftCardHtml}</div>
      </div>`;

    const $ = sel => mountEl.querySelector(sel);
    const $$ = sel => Array.from(mountEl.querySelectorAll(sel));
    let timer = null, graded = false, stage = 0;   // 0 idle · 1 Vorbereitung · 2 Gesprächspartner · 3 Sprechzeit · 4 fertig
    let rec = null, chunks = [], stream = null, wantRec = false, autoT = null;

    function countdown(sec, onTick, onEnd) {
      const end = Date.now() + sec * 1000; let alive = true;
      const id = setInterval(() => {
        if (!mountEl.isConnected) { stop(); return; }
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        onTick(left);
        if (left <= 0) { stop(); onEnd(); }
      }, 200);
      onTick(sec);
      function stop() { if (alive) { alive = false; clearInterval(id); } }
      return { stop };
    }
    function showResults() {
      $('#results').classList.add('show');
      $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function endPrep() {
      if (stage !== 1) return; stage = 2;
      if (timer) timer.stop();
      $('#prepClock').textContent = '00:00'; $('#prepEndBtn').hidden = true; $('#prepBtn').disabled = true;
      $('#speakPanel').hidden = false; $('#stateNote').textContent = ex.partner ? tr('then') : tr('speakNow');
      if (ex.readText) { $('#readBox').hidden = true; $('#readHead').hidden = true; $('#readGone').hidden = false; }
      if (EX) {   // Prüfungsmodus: Sprechzeit beginnt automatisch, nachdem die Aussage des Gesprächspartners gelesen werden konnte
        const words = ((ex.partner && ex.partner.text) || '').split(/\s+/).length;
        const ms = (opts && opts.listenMs) || (ex.partner ? Math.min(12000, Math.max(4000, words * 380)) : 1500);
        autoT = setTimeout(() => { if (stage === 2) $('#speakBtn').click(); }, ms);
      }
    }
    $('#prepBtn').addEventListener('click', () => {
      if (stage !== 0) return; stage = 1;
      if (ex.readText) { $('#readHead').hidden = false; $('#readBox').hidden = false; }
      $('#prepBtn').disabled = true; $('#prepEndBtn').hidden = EX; $('#stateNote').textContent = tr('prepRun') + '…';
      $('#notes').focus && $('#notes').focus();
      timer = countdown(ex.prepSec, n => { $('#prepClock').textContent = mmss(n); }, endPrep);
    });
    $('#prepEndBtn').addEventListener('click', endPrep);

    async function recStart() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec = new MediaRecorder(stream); chunks = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = () => {
          try {
            const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
            $('#recAudio').src = URL.createObjectURL(blob); $('#recOut').hidden = false;
            stream.getTracks().forEach(t => t.stop());
          } catch (e) {}
        };
        rec.start();
      } catch (e) { rec = null; $('#recNote').hidden = false; }
    }
    function recStop() { try { if (rec && rec.state !== 'inactive') rec.stop(); } catch (e) {} }
    function endSpeak() {
      if (stage !== 3) return; stage = 4;
      if (timer) timer.stop();
      recStop();
      $('#speakClock').textContent = '00:00'; $('#warnNote').hidden = true; $('#speakEndBtn').hidden = true;
      $('#stateNote').textContent = tr('over');
      if (EX) { if (opts.onDone) setTimeout(() => opts.onDone({ id: ex.id, notes: $('#notes').value }), 700); }   // kurze Pause, damit die Aufnahme fertig ist
      else showResults();
    }
    $('#speakBtn').addEventListener('click', () => {
      if (stage !== 2) return; stage = 3; wantRec = !!($('#recBox') && $('#recBox').checked);
      $('#speakBtn').disabled = true; $('#speakEndBtn').hidden = EX;
      if (wantRec) recStart();
      let warned = false;
      timer = countdown(ex.speakSec, n => {
        $('#speakClock').textContent = mmss(n);
        if (n <= 5 && n > 0 && !warned) { warned = true; $('#warnNote').hidden = false; beep(); }
      }, endSpeak);
    });
    $('#speakEndBtn').addEventListener('click', endSpeak);
    $('#showBtn').addEventListener('click', showResults);
    if (EX) {   // Prüfungsmodus: nichts verraten, nichts abkürzen; Aufnahme (falls möglich) automatisch
      $('#showBtn').hidden = true; $('#speakBtn').hidden = true; $('#results').style.display = 'none';
      if (opts.record && micOk && $('#recBox')) $('#recBox').checked = true;
      setTimeout(() => $('#prepBtn').click(), 0);
    }

    let examLimitSec = ex.speakSec || 60, examLimitIv = null, onEscKey = null;
    if (ex.image) {
      const imgCard = $('#exImgCard');
      let lb = null;
      function closeLb() { if (lb) { lb.remove(); lb = null; } if (onEscKey) { document.removeEventListener('keydown', onEscKey); onEscKey = null; } }
      function openLb() {
        if (lb) return;
        lb = document.createElement('div');
        lb.id = 'imgLightbox';
        lb.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.78);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out;';
        lb.innerHTML = `<div style="background:#fff;border-radius:16px;padding:18px;max-width:94vw;max-height:92vh;overflow:auto;position:relative;box-shadow:0 24px 60px rgba(0,0,0,0.35);cursor:default;"><button type="button" id="lbCloseBtn" aria-label="Schließen" style="position:sticky;top:0;float:right;background:#f1f5f9;border:none;border-radius:999px;width:32px;height:32px;font-size:16px;font-weight:700;cursor:pointer;color:#0f172a;">✕</button><img src="${esc(ex.image)}" alt="${esc(ex.title)}" style="width:min(980px,86vw);height:auto;max-height:82vh;object-fit:contain;display:block;clear:both;"></div>`;
        lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
        lb.querySelector('#lbCloseBtn').addEventListener('click', closeLb);
        onEscKey = (e) => { if (e.key === 'Escape') closeLb(); };
        document.addEventListener('keydown', onEscKey);
        document.body.appendChild(lb);
      }
      if (imgCard) imgCard.addEventListener('click', openLb);
    }
    const pTts = $('#partnerTtsBtn');
    if (pTts && ex.partner) pTts.addEventListener('click', () => speakText(ex.partner.text));

    if (useStempi) {
      let dialogStep = 0;
      const liveChat = $('#stLiveChat');
      const liveInput = $('#stLiveInput');
      const liveMicBtn = $('#btnLiveMic');
      const liveRecStatus = $('#stLiveRecStatus');

      function startExamCountdown() {
        if (examLimitIv) return;
        examLimitIv = setInterval(() => {
          if (!mountEl.isConnected || examLimitSec <= 0) { clearInterval(examLimitIv); examLimitIv = null; return; }
          examLimitSec--;
          const el = $('#stTimerVal');
          if (el) el.textContent = mmss(examLimitSec);
        }, 1000);
      }

      function switchMode(mode) {
        const isLive = mode === 'live';
        $('#tabModeLive').classList.toggle('is-active', isLive);
        $('#tabModeRecord').classList.toggle('is-active', !isLive);
        $('#panelLive').style.display = isLive ? 'block' : 'none';
        $('#panelRecord').style.display = isLive ? 'none' : 'block';
        if (!isLive) startExamCountdown();
      }
      $('#tabModeLive').addEventListener('click', () => switchMode('live'));
      $('#tabModeRecord').addEventListener('click', () => switchMode('record'));
      $('#btnGoToRecord').addEventListener('click', () => switchMode('record'));

      liveChat.addEventListener('click', (e) => {
        const btn = e.target.closest('.st-tts-btn');
        if (btn && btn.dataset.tts) speakText(btn.dataset.tts);
      });

      function appendChatMsg(who, text, ttsText) {
        const div = document.createElement('div');
        div.className = 'st-chat-msg ' + (who === 'stempi' ? 'st-chat-msg-stempi' : 'st-chat-msg-user');
        if (who === 'stempi') {
          div.innerHTML = `<img src="assets/stempi-speaker.svg" class="st-chat-avatar" alt="Stempi"><div class="st-chat-bubble"><div class="st-chat-author"><b>Stempi (${esc(ex.partner ? ex.partner.name : 'Prüfer')}):</b><button type="button" class="st-tts-btn" data-tts="${esc(ttsText || text)}">🔊 Vorlesen</button></div><div>${esc(text)}</div></div>`;
        } else {
          div.innerHTML = `<div class="st-chat-bubble">${esc(text)}</div>`;
        }
        liveChat.appendChild(div);
        liveChat.scrollTop = liveChat.scrollHeight;
      }

      const prompts = (ex.anweisungen || []).map(a => `Gut! Achte jetzt noch auf diesen Punkt: „${a}“ — Wie würdest du das formulieren?`);
      function sendLiveMsg() {
        const txt = (liveInput.value || '').trim();
        if (!txt) return;
        startExamCountdown();
        appendChatMsg('user', formatTranscript(txt));
        liveInput.value = '';
        setTimeout(() => {
          if (dialogStep < prompts.length) {
            const reply = prompts[dialogStep++];
            appendChatMsg('stempi', reply, reply);
          } else {
            appendChatMsg(
              'stempi',
              'Sehr gut! Du hast alle Aufgabenpunkte geübt. Wechsle jetzt zu „2. Aufnahme & Note“, um deine komplette Antwort aufzunehmen und dein Prüfungssiegel zu erhalten!',
              'Sehr gut! Du hast alle Aufgabenpunkte geübt. Wechsle jetzt zu Aufnahme und Note.'
            );
          }
        }, 350);
      }
      $('#btnLiveSend').addEventListener('click', sendLiveMsg);
      liveInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); sendLiveMsg(); } });

      if (se.attachLiveChatMic) {
        se.attachLiveChatMic({
          micBtn: liveMicBtn,
          inputEl: liveInput,
          statusEl: liveRecStatus,
          cancelBtn: $('#btnLiveRecCancel'),
          activeClass: 'is-recording',
          format: false,
          alertOnUnsupported: false
        });
      }

      const stopW = new Set(['sie', 'ihre', 'ihren', 'ihrem', 'oder', 'und', 'für', 'von', 'wie', 'was', 'warum', 'sich', 'haben', 'können', 'ihnen', 'zum', 'zur', 'mit', 'auf', 'das', 'der', 'die', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'über', 'nach', 'dazu', 'noch', 'auch', 'wenn', 'dann', 'stellen', 'sagen', 'fragen', 'geben']);
      const minWords = (ex.speakSec || 60) <= 35 ? 25 : (ex.speakSec || 60) <= 65 ? 45 : 70;
      se.mountRecordingPanel($('#testdafpRecMount'), ex, {
        stampSub: 'AUFGABE ' + ex.aufgabe,
        instruction: `Tippe auf das Mikrofon und sprich deine Antwort (${ex.speakSec} Sek.)`,
        subNote: 'Decke alle Aufgabenpunkte ab und begründe deine Aussagen klar auf B2-Niveau.',
        metricLabel: 'Kriterien',
        getSampleText: () => ex.muster || '',
        evaluate: (text) => {
          const low = text.toLowerCase();
          const words = text.trim().split(/\s+/).filter(Boolean).length;
          const refText = (ex.situation || '') + ' ' + (ex.anweisungen || []).join(' ');
          const stems = refText.toLowerCase().replace(/[^a-zäöüß\s]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !stopW.has(w)).map(w => w.slice(0, 5));
          const matched = stems.some(s => low.includes(s));
          const hasStruct = /(weil|denn|deshalb|darum|außerdem|jedoch|allerdings|einerseits|andererseits|meiner meinung|ich würde|könnten sie|vielen dank|vorteil|nachteil|grafik|abbildung|zusammenfassend)/i.test(low);
          const sents = text.split(/[.!?]+/).filter(s => s.trim().length > 3).length;
          const results = [
            {
              label: `Sprechumfang (${ex.speakSec} Sek.)`,
              status: words >= minWords ? 'done' : words >= Math.floor(minWords * 0.6) ? 'tip' : 'warn',
              user: `${words} Wörter erkannt`,
              tip: words >= minWords ? 'Passender Umfang für diese TestDaF-Aufgabe!' : `Versuche, etwas ausführlicher zu sprechen (Richtwert: mind. ${minWords} Wörter).`
            },
            {
              label: 'Aufgabenbezug',
              status: matched ? 'done' : 'tip',
              user: matched ? 'Passende Stichwörter zur Situation erkannt' : 'Wenig themenspezifische Wörter erkannt',
              tip: matched ? 'Du hast die Situation und Aufgabenpunkte gut getroffen.' : 'Greife die konkreten Begriffe aus der Situation und den Aufgabenpunkten auf.'
            },
            {
              label: 'B2-Struktur & Redemittel',
              status: hasStruct ? 'done' : 'tip',
              user: hasStruct ? 'Verknüpfungen / B2-Redemittel genutzt' : 'Mehr Verknüpfungen empfohlen',
              tip: hasStruct ? 'Gute argumentative Verknüpfung auf B2-Niveau!' : 'Nutze Konnektoren wie „weil“, „deshalb“, „einerseits … andererseits“ oder „meiner Meinung nach“.'
            },
            {
              label: 'Ausführung & Satzbau',
              status: sents >= 3 && words >= Math.floor(minWords * 0.8) ? 'done' : 'tip',
              user: `${sents} Sätze erkannt`,
              tip: sents >= 3 && words >= Math.floor(minWords * 0.8) ? 'Klare und vollständige Ausführung!' : 'Formuliere vollständige Sätze mit Begründungen oder Beispielen.'
            }
          ];
          const count = results.filter(r => r.status === 'done').length;
          return { count, total: 4, results };
        },
        onGraded: () => {
          if (!graded) {
            graded = true;
            if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
            $('#gradeBtn').disabled = true;
            document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct: 1, total: 1 } }));
          }
        }
      });
    }

    $('#gradeBtn').addEventListener('click', () => {
      if (graded) return; graded = true;
      if (examLimitIv) { clearInterval(examLimitIv); examLimitIv = null; }
      $('#gradeBtn').disabled = true;
      const correct = $$('.pt-check').filter(c => c.checked).length;
      const pct = Math.round((correct / total) * 100);
      $('#stampRow').hidden = false;
      $('#scoreText').textContent = correct + '/' + total;
      $('#levelText').textContent = pct >= 60 ? 'bestanden' : 'üben';
      $('#resultSummary').innerHTML = I18n.tf('eng.marcaste', { c: correct, t: total });
      document.dispatchEvent(new CustomEvent('exercise:graded', { detail: { id: ex.id, correct, total } }));
    });

    return { onGraded(cb) { $('#gradeBtn').addEventListener('click', () => setTimeout(cb, 0)); },
      abort() { if (timer) timer.stop(); clearTimeout(autoT); if (examLimitIv) clearInterval(examLimitIv); if (onEscKey) document.removeEventListener('keydown', onEscKey); const lb = document.getElementById('imgLightbox'); if (lb) lb.remove(); recStop(); },
      getRecording() { const a = $('#recAudio'); return a && a.getAttribute('src') ? a.src : null; },
      getNotes() { return $('#notes').value; },
      nextRowEl: $('#nextRow'), resultsEl: $('#results'), stampRowEl: $('#stampRow') };
  }

  return { render };
})();
