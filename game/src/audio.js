// Procedural sound: a soft plucked scale for the vale, chimes for loot,
// a low thump for bites. No audio files, started on the first gesture.
export function makeAudio() {
  let ctx = null, master = null, muted = false, nextNote = 0, step = 0;
  const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
  const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.32;
      master.connect(ctx.destination);
    } catch { return false; }
    return true;
  }

  function tone(freq, dur, type = "triangle", gain = 0.5, slideTo = null) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    env.gain.setValueAtTime(gain, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(env).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    unlock() { if (ensure() && ctx.state === "suspended") ctx.resume(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    // A slow wandering tune, one note every other beat, under everything.
    update(time) {
      if (!ctx || muted || time < nextNote) return;
      nextNote = time + 0.62;
      const note = SCALE[MELODY[step++ % MELODY.length]];
      tone(note, 1.5, "triangle", 0.16);
      if (step % 4 === 0) tone(note / 2, 2.4, "sine", 0.12);
    },
    swing() { tone(720, 0.14, "sawtooth", 0.10, 240); },
    hit() { tone(190, 0.16, "square", 0.20, 90); },
    hurt() { tone(140, 0.28, "sawtooth", 0.26, 70); },
    coin() { tone(1180, 0.12, "sine", 0.28); setTimeout(() => tone(1560, 0.2, "sine", 0.24), 70); },
    quest() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.5, "triangle", 0.3), i * 120)); },
    level() { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.6, "triangle", 0.3), i * 110)); },
    neigh() { tone(620, 0.4, "sawtooth", 0.14, 380); },
    splash() { tone(300, 0.2, "sine", 0.14, 140); },
  };
}

// The vale at night is quieter: the caller lowers the tune's density
// by simply not calling update as often. Nothing else changes.
export const AUDIO_NOTE = "procedural WebAudio, no files";
