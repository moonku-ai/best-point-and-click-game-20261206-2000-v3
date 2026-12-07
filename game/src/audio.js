// Synthesised sound: short effects plus a soft pentatonic music loop, all Web Audio,
// no files. The context starts suspended until the first user gesture; every call
// is safe before that (it simply does nothing until resumed).
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let musicTimer = null;
  let step = 0;
  let enabled = true;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.12;
      musicGain.connect(master);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!ctx || !enabled) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, freq, when = 0) {
    if (!ctx || !enabled) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  return {
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    setEnabled(value) {
      enabled = value;
      if (master) master.gain.value = value ? 0.5 : 0;
    },
    click() {
      tone(660, 0.07, 'triangle', 0.25);
    },
    pickup() {
      tone(523.25, 0.1, 'sine', 0.3);
      tone(783.99, 0.14, 'sine', 0.3, 0.08);
    },
    talk() {
      tone(392.0, 0.09, 'triangle', 0.2);
      tone(329.63, 0.09, 'triangle', 0.18, 0.09);
    },
    success() {
      tone(523.25, 0.12, 'sine', 0.3);
      tone(659.25, 0.12, 'sine', 0.3, 0.1);
      tone(783.99, 0.22, 'sine', 0.32, 0.2);
    },
    combine() {
      noise(0.15, 0.2, 1200);
      tone(440, 0.12, 'triangle', 0.25, 0.05, 660);
      tone(880, 0.2, 'sine', 0.25, 0.16);
    },
    splash() {
      noise(0.35, 0.25, 700);
    },
    bell() {
      tone(1046.5, 0.5, 'sine', 0.22);
      tone(1568, 0.4, 'sine', 0.12, 0.02);
    },
    step() {
      noise(0.05, 0.08, 500);
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      const playNote = () => {
        if (!ctx || !enabled) return;
        const idx = [0, 2, 4, 7, 4, 2, 1, 3][step % 8];
        const freq = PENTA[idx % PENTA.length];
        const t0 = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0, t0);
        gain.gain.linearRampToValueAtTime(0.5, t0 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 1.4);
        osc.connect(gain);
        gain.connect(musicGain);
        osc.start(t0);
        osc.stop(t0 + 1.5);
        step += 1;
      };
      musicTimer = window.setInterval(playNote, 520);
    },
  };
}
