// Tiny synthesised sounds — a few WebAudio oscillator blips, no audio files.
export function createSound() {
  let context = null;
  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }
  function tone(freq, dur, type, gain, when = 0) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(gain, ctx.currentTime + when);
      amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
      osc.connect(amp).connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + dur + 0.02);
    } catch {
      // Headless or muted: sounds are decoration, never fatal.
    }
  }
  return {
    plant() { tone(420, 0.09, 'triangle', 0.12); },
    water() { tone(880, 0.08, 'sine', 0.08); tone(660, 0.12, 'sine', 0.07, 0.07); },
    harvest() { tone(523, 0.1, 'triangle', 0.14); tone(784, 0.16, 'triangle', 0.14, 0.09); },
    weed() { tone(220, 0.08, 'sawtooth', 0.05); },
    day() { tone(392, 0.12, 'sine', 0.1); tone(523, 0.2, 'sine', 0.1, 0.11); },
    over() { tone(523, 0.15, 'triangle', 0.12); tone(659, 0.15, 'triangle', 0.12, 0.14); tone(784, 0.3, 'triangle', 0.12, 0.28); },
    click() { tone(600, 0.05, 'square', 0.05); },
  };
}
