// Gobble's Great Escape — tiny synthesized sounds. No audio files: every
// effect is an oscillator blip through the Web Audio API, so the game stays
// fully offline and file-free. M toggles mute.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) return ctx;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  ctx = new AudioContext();
  return ctx;
}

// Resume the context on the first user gesture; browsers start it suspended.
export function unlockAudio() {
  const audio = ensureContext();
  if (audio && audio.state === 'suspended') audio.resume();
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(vol || 0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export const sfx = {
  flap() { tone(420, 0.12, 'triangle', 0.10, 700); },
  dash() { tone(300, 0.18, 'sawtooth', 0.07, 900); },
  corn() { tone(880, 0.09, 'sine', 0.12); setTimeout(() => tone(1318, 0.12, 'sine', 0.10), 70); },
  golden() { tone(660, 0.10, 'sine', 0.12); setTimeout(() => tone(990, 0.10, 'sine', 0.12), 80); setTimeout(() => tone(1320, 0.16, 'sine', 0.12), 160); },
  stumble() { tone(180, 0.25, 'square', 0.10, 90); },
  caught() { tone(392, 0.22, 'sawtooth', 0.12, 196); setTimeout(() => tone(311, 0.22, 'sawtooth', 0.12, 155), 200); setTimeout(() => tone(233, 0.5, 'sawtooth', 0.12, 110), 400); },
  escaped() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 130)); },
  click() { tone(600, 0.05, 'square', 0.06); },
};
