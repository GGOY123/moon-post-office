// Procedural WebAudio for The Moon Post Office: kettle steam, a stamp thunk,
// Mabel's soft hoot and the win arpeggio. No audio files, no network —
// every sound is synthesized, and M mutes the lot.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(start, dur, gain = 0.08, freq = 1800) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.7;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.05);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export function playSound(name) {
  if (!name || muted) return;
  if (name === 'pickup') { tone(660, 0, 0.12, 'triangle', 0.12); tone(990, 0.07, 0.16, 'triangle', 0.1); }
  else if (name === 'unlock') { tone(220, 0, 0.08, 'square', 0.06); tone(440, 0.08, 0.14, 'triangle', 0.12); }
  else if (name === 'locked') { tone(160, 0, 0.12, 'square', 0.07); tone(140, 0.1, 0.14, 'square', 0.06); }
  else if (name === 'steam') { noise(0, 0.7, 0.1, 2400); tone(880, 0.1, 0.3, 'sine', 0.04, 1320); }
  else if (name === 'stamp') { tone(90, 0, 0.18, 'sine', 0.22, 55); noise(0, 0.08, 0.12, 700); tone(523, 0.12, 0.2, 'triangle', 0.1); }
  else if (name === 'hoot') { tone(392, 0, 0.16, 'sine', 0.1, 330); tone(392, 0.22, 0.2, 'sine', 0.09, 300); }
  else if (name === 'chime') { tone(1318, 0, 0.3, 'sine', 0.08); tone(1760, 0.08, 0.35, 'sine', 0.06); }
  else if (name === 'door') { tone(180, 0, 0.2, 'triangle', 0.08, 120); noise(0.05, 0.15, 0.04, 500); }
  else if (name === 'pulley') { tone(140, 0, 0.3, 'sawtooth', 0.04, 190); tone(660, 0.25, 0.15, 'triangle', 0.09); }
  else if (name === 'click') { tone(740, 0, 0.05, 'triangle', 0.05); }
  else if (name === 'sparkle') { tone(1568, 0, 0.18, 'sine', 0.07); tone(2093, 0.07, 0.22, 'sine', 0.05); }
  else if (name === 'win') {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.32, 'triangle', 0.11));
    tone(262, 0, 0.7, 'sine', 0.06);
  }
}
