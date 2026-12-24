// Background romantic song with Web Audio API subtle reverb + Museum track & SFX
export function createAudioEngine() {
  let ctx = null;
  let playing = false;
  let inMuseumMode = false;

  let bgAudioEl = null;
  let bgSourceConnected = false;
  let bgMasterGain = null;

  let museumAudioEl = null;
  let museumAudioUrl = null;
  let currentVolume = 0.10;

  function createReverbImpulse(audioCtx, duration = 2.1, decay = 2.6) {
    const rate = audioCtx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = audioCtx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        // Gently low-pass the noise for warm, non-harsh reverb tail
        const white = (Math.random() * 2 - 1) * env;
        prev = prev * 0.45 + white * 0.55;
        data[i] = prev;
      }
    }
    return impulse;
  }

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function ensureBgAudio() {
    const audioCtx = ensureCtx();
    if (!bgAudioEl) {
      bgAudioEl = new Audio('./audio/bg-song.mp3');
      bgAudioEl.loop = true;
      bgAudioEl.preload = 'auto';
    }
    if (!bgSourceConnected) {
      bgSourceConnected = true;
      try {
        const src = audioCtx.createMediaElementSource(bgAudioEl);
        const dryGain = audioCtx.createGain();
        const wetGain = audioCtx.createGain();
        const convolver = audioCtx.createConvolver();
        bgMasterGain = audioCtx.createGain();

        convolver.buffer = createReverbImpulse(audioCtx, 2.1, 2.6);
        dryGain.gain.value = 0.82;
        wetGain.gain.value = 0.24; // Subtle, warm reverb
        bgMasterGain.gain.value = currentVolume;

        src.connect(dryGain);
        src.connect(convolver);
        convolver.connect(wetGain);
        dryGain.connect(bgMasterGain);
        wetGain.connect(bgMasterGain);
        bgMasterGain.connect(audioCtx.destination);
      } catch {
        // Fallback: direct HTMLAudioElement playback if Web Audio routing is restricted
        bgAudioEl.volume = currentVolume;
      }
    }
  }

  function playNote(freq, duration = 0.28, gainVal = 0.06, type = 'sine') {
    if (!freq || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  function startMusic() {
    ensureBgAudio();
    if (playing) return;
    playing = true;
    if (inMuseumMode && museumAudioEl) {
      museumAudioEl.play().catch(() => {});
    } else {
      bgAudioEl.play().catch(() => {});
    }
  }

  function stopMusic() {
    playing = false;
    if (bgAudioEl) bgAudioEl.pause();
    if (museumAudioEl) museumAudioEl.pause();
  }

  function toggle() {
    if (playing) {
      stopMusic();
      return false;
    }
    startMusic();
    return true;
  }

  function setMuseumAudio(dataUrl) {
    if (museumAudioEl) {
      museumAudioEl.pause();
      museumAudioEl = null;
    }
    museumAudioUrl = dataUrl || null;
    if (museumAudioUrl) {
      museumAudioEl = new Audio(museumAudioUrl);
      museumAudioEl.loop = true;
      museumAudioEl.volume = currentVolume;
      if (playing && inMuseumMode) {
        if (bgAudioEl) bgAudioEl.pause();
        museumAudioEl.play().catch(() => {});
      }
    }
  }

  function enterMuseumMusic() {
    inMuseumMode = true;
    if (playing && museumAudioEl) {
      if (bgAudioEl) bgAudioEl.pause();
      museumAudioEl.currentTime = 0;
      museumAudioEl.play().catch(() => {});
    }
  }

  function exitMuseumMusic() {
    inMuseumMode = false;
    if (museumAudioEl) museumAudioEl.pause();
    if (playing && bgAudioEl) {
      bgAudioEl.play().catch(() => {});
    }
  }

  function playChime() {
    ensureCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playNote(f, 0.35, 0.07, 'sine'), i * 75);
    });
  }

  function playShutter() {
    ensureCtx();
    playNote(1200, 0.06, 0.09, 'square');
    setTimeout(() => playNote(900, 0.08, 0.07, 'triangle'), 45);
  }

  function setVolume(vol) {
    currentVolume = Math.max(0, Math.min(1, vol));
    if (bgMasterGain) bgMasterGain.gain.value = currentVolume;
    if (bgAudioEl) bgAudioEl.volume = currentVolume;
    if (museumAudioEl) museumAudioEl.volume = currentVolume;
    return currentVolume;
  }

  return {
    startMusic,
    stopMusic,
    toggle,
    setVolume,
    getVolume: () => currentVolume,
    setMuseumAudio,
    enterMuseumMusic,
    exitMuseumMusic,
    playChime,
    playShutter,
    isPlaying: () => playing,
  };
}
