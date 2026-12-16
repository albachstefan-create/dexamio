/* ============================================================
   STEMPI SOUND — Web Audio API feedback per German grade (1–6)
   Satisfying chimes for passed grades (1–4), gentle negative
   nudges for failed grades (5–6). Respects mute preference.
   ============================================================ */
(function () {
  'use strict';
  let ctx = null;
  const MUTE_KEY = 'dexamio_sound_muted';

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(c, freq, startOffset, duration, type, peak) {
    const t0 = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak || 0.14, t0 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function isMuted() {
    try { return localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { return false; }
  }
  function setMuted(v) {
    try { localStorage.setItem(MUTE_KEY, v ? '1' : '0'); } catch (e) {}
  }

  function playGradeSound(note) {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    const n = Number(note) || 2;
    if (n === 1) {
      // Bright celebratory fanfare
      tone(c, 523.25, 0.00, 0.14, 'triangle', 0.14); // C5
      tone(c, 659.25, 0.08, 0.14, 'triangle', 0.14); // E5
      tone(c, 783.99, 0.16, 0.16, 'triangle', 0.15); // G5
      tone(c, 1046.50, 0.25, 0.28, 'sine', 0.16);    // C6
    } else if (n === 2) {
      // Warm uplifting chime
      tone(c, 587.33, 0.00, 0.14, 'triangle', 0.13); // D5
      tone(c, 880.00, 0.10, 0.24, 'sine', 0.14);     // A5
    } else if (n === 3) {
      // Friendly steady confirmation
      tone(c, 523.25, 0.00, 0.14, 'sine', 0.12);     // C5
      tone(c, 659.25, 0.11, 0.20, 'sine', 0.12);     // E5
    } else if (n === 4) {
      // Relieved resolve (just passed)
      tone(c, 440.00, 0.00, 0.12, 'sine', 0.11);     // A4
      tone(c, 493.88, 0.10, 0.12, 'sine', 0.11);     // B4
      tone(c, 523.25, 0.20, 0.20, 'sine', 0.12);     // C5
    } else if (n === 5) {
      // Gentle negative nudge
      tone(c, 349.23, 0.00, 0.16, 'triangle', 0.12); // F4
      tone(c, 277.18, 0.13, 0.26, 'triangle', 0.12); // C#4
    } else {
      // Note 6: Clear negative reset tone
      tone(c, 293.66, 0.00, 0.16, 'triangle', 0.13); // D4
      tone(c, 220.00, 0.14, 0.30, 'triangle', 0.13); // A3
    }
    return true;
  }

  function playStreakSound() {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    // Sparkling ascending streak chime (F5 -> A5 -> C6 -> F6)
    tone(c, 698.46, 0.00, 0.12, 'triangle', 0.13);
    tone(c, 880.00, 0.08, 0.12, 'triangle', 0.13);
    tone(c, 1046.50, 0.16, 0.14, 'triangle', 0.14);
    tone(c, 1396.91, 0.24, 0.30, 'sine', 0.15);
    return true;
  }

  function playStampSound() {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    // Tactile rubber-stamp thump + crisp ink pop
    tone(c, 130.81, 0.00, 0.08, 'sine', 0.18);
    tone(c, 783.99, 0.04, 0.10, 'triangle', 0.11);
    return true;
  }

  function playCardFlip() {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    tone(c, 420.00, 0.00, 0.05, 'sine', 0.05);
    tone(c, 560.00, 0.03, 0.05, 'sine', 0.05);
    return true;
  }

  function playCorrectPop(combo) {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    const steps = [523.25, 587.33, 659.25, 783.99, 880.00, 987.77, 1046.50];
    const base = steps[Math.min(Math.max(0, (Number(combo) || 1) - 1), steps.length - 1)];
    tone(c, base, 0.00, 0.09, 'triangle', 0.12);
    tone(c, base * 1.25, 0.06, 0.14, 'sine', 0.12);
    return true;
  }

  function playWrongNudge() {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    tone(c, 246.94, 0.00, 0.11, 'triangle', 0.10);
    tone(c, 196.00, 0.09, 0.18, 'triangle', 0.10);
    return true;
  }

  function playLevelUpSound() {
    if (isMuted()) return false;
    const c = getCtx();
    if (!c) return false;
    tone(c, 523.25, 0.00, 0.11, 'triangle', 0.12);
    tone(c, 659.25, 0.07, 0.11, 'triangle', 0.12);
    tone(c, 783.99, 0.14, 0.11, 'triangle', 0.13);
    tone(c, 1046.50, 0.21, 0.28, 'sine', 0.15);
    return true;
  }

  window.StempiSound = {
    playGradeSound,
    playStreakSound,
    playStampSound,
    playCardFlip,
    playCorrectPop,
    playWrongNudge,
    playLevelUpSound,
    isMuted,
    setMuted
  };
})();
