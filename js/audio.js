// Audio engine for Thỏ Bông & Diệp Chi (Bundled MP3 + Piano Instruments + Playful SFX)
window.ThoAudio = (() => {
  let ctx = null;
  let activeAudio = null;
  let playToken = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureCtx();
  }

  function tone(freq, duration, type = "sine", vol = 0.14, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playPianoNote(freq, instrument = "xylophone") {
    const c = ensureCtx();
    if (!c) return;
    if (instrument === "bell") {
      tone(freq, 0.75, "sine", 0.22, 0);
      tone(freq * 2, 0.45, "sine", 0.09, 0);
      tone(freq * 3, 0.22, "sine", 0.04, 0);
    } else if (instrument === "marimba") {
      tone(freq, 0.42, "triangle", 0.26, 0);
      tone(freq * 2, 0.16, "sine", 0.08, 0);
    } else if (instrument === "piano") {
      tone(freq, 0.65, "sine", 0.22, 0);
      tone(freq, 0.35, "triangle", 0.10, 0);
      tone(freq * 2, 0.25, "sine", 0.06, 0);
    } else {
      tone(freq, 0.50, "triangle", 0.22, 0);
      tone(freq * 2.0, 0.30, "sine", 0.12, 0);
      tone(freq * 4.0, 0.10, "sine", 0.04, 0);
    }
  }

  function sfxTap() {
    tone(520, 0.08, "sine", 0.12);
    tone(660, 0.08, "sine", 0.10, 0.04);
  }

  function sfxPop() {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(280, t0);
    osc.frequency.exponentialRampToValueAtTime(760, t0 + 0.09);
    gain.gain.setValueAtTime(0.22, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.11);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + 0.12);
  }

  function sfxSnap() {
    tone(440, 0.09, "triangle", 0.16, 0);
    tone(659.25, 0.14, "triangle", 0.18, 0.05);
  }

  function sfxFlip() {
    tone(360, 0.08, "sine", 0.09, 0);
    tone(540, 0.10, "sine", 0.09, 0.04);
  }

  function sfxCheer() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      tone(f, 0.22, "triangle", 0.15, idx * 0.075);
    });
  }

  function sfxEncourage() {
    tone(392, 0.14, "sine", 0.10, 0);
    tone(440, 0.16, "sine", 0.10, 0.12);
  }

  function sfxSparkle() {
    [880, 1046.5, 1318.5].forEach((f, i) => {
      tone(f, 0.14, "sine", 0.09, i * 0.05);
    });
  }

  function sfxMunch() {
    tone(320, 0.09, "triangle", 0.14, 0);
    tone(420, 0.09, "triangle", 0.14, 0.12);
    tone(360, 0.09, "triangle", 0.14, 0.24);
  }

  function sfxLullaby() {
    [392, 329.63, 293.66, 261.63].forEach((f, i) => {
      tone(f, 0.55, "sine", 0.10, i * 0.42);
    });
  }

  function stopVoice() {
    playToken++;
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (_) {}
      activeAudio = null;
    }
  }

  function playOne(key, token) {
    return new Promise((resolve) => {
      if (token !== playToken) return resolve();
      const audio = new Audio(`audio/${key}.mp3`);
      activeAudio = audio;
      const done = () => {
        if (activeAudio === audio) activeAudio = null;
        resolve();
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
    });
  }

  async function playClips(keys) {
    stopVoice();
    const token = playToken;
    for (const k of keys) {
      if (token !== playToken) break;
      await playOne(k, token);
    }
  }

  return {
    unlock,
    stopVoice,
    playClips,
    playPianoNote,
    sfxTap,
    sfxPop,
    sfxSnap,
    sfxFlip,
    sfxCheer,
    sfxEncourage,
    sfxSparkle,
    sfxMunch,
    sfxLullaby,
  };
})();
