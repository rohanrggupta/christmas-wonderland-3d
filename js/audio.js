// Synthesized Web Audio API festive music-box, sound effects & custom Museum track
export function createAudioEngine() {
  let ctx = null;
  let playing = false;
  let inMuseumMode = false;
  let timer = null;
  let step = 0;

  let museumAudioEl = null;
  let museumAudioUrl = null;

  // Gentle "Jingle Bells" music-box notes (Hz)
  const melody = [
    659.25, 659.25, 659.25, 0,
    659.25, 659.25, 659.25, 0,
    659.25, 783.99, 523.25, 587.33, 659.25, 0, 0, 0,
    698.46, 698.46, 698.46, 698.46,
    698.46, 659.25, 659.25, 659.25,
    659.25, 587.33, 587.33, 659.25, 587.33, 0, 783.99, 0,
  ];

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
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

  function startMusicBoxLoop() {
    if (timer) return;
    timer = setInterval(() => {
      if (!playing || (inMuseumMode && museumAudioEl)) return;
      const freq = melody[step % melody.length];
      playNote(freq, 0.34, 0.055, 'triangle');
      step++;
    }, 320);
  }

  function stopMusicBoxLoop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startMusic() {
    ensureCtx();
    if (playing) return;
    playing = true;
    if (inMuseumMode && museumAudioEl) {
      museumAudioEl.play().catch(() => {});
    } else {
      startMusicBoxLoop();
    }
  }

  function stopMusic() {
    playing = false;
    stopMusicBoxLoop();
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
      museumAudioEl.volume = 0.75;
      if (playing && inMuseumMode) {
        stopMusicBoxLoop();
        museumAudioEl.play().catch(() => {});
      }
    }
  }

  function enterMuseumMusic() {
    inMuseumMode = true;
    if (playing && museumAudioEl) {
      stopMusicBoxLoop();
      museumAudioEl.currentTime = 0;
      museumAudioEl.play().catch(() => {});
    }
  }

  function exitMuseumMusic() {
    inMuseumMode = false;
    if (museumAudioEl) museumAudioEl.pause();
    if (playing) startMusicBoxLoop();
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

  return {
    startMusic,
    stopMusic,
    toggle,
    setMuseumAudio,
    enterMuseumMusic,
    exitMuseumMusic,
    playChime,
    playShutter,
    isPlaying: () => playing,
  };
}
