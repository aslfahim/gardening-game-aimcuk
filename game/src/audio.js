// Synthesized WebAudio sound effects — no audio files, everything is built
// from oscillators and filtered noise at play time.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export function sfxClick() { tone(660, 0.07, 'triangle', 0.12); }
export function sfxPlant() {
  tone(320, 0.12, 'sine', 0.16, 0, 520);
  noiseBurst(0.1, 0.08, 900, 0.02);
}
export function sfxWater() {
  noiseBurst(0.35, 0.16, 1600);
  tone(880, 0.3, 'sine', 0.05, 0.05, 420);
}
export function sfxHarvest() {
  tone(523, 0.12, 'triangle', 0.16);
  tone(659, 0.12, 'triangle', 0.16, 0.09);
  tone(784, 0.2, 'triangle', 0.18, 0.18);
}
export function sfxCoin() {
  tone(988, 0.1, 'square', 0.07);
  tone(1319, 0.18, 'square', 0.07, 0.08);
}
export function sfxError() { tone(160, 0.18, 'sawtooth', 0.1, 0, 110); }
export function sfxRain() {
  noiseBurst(0.6, 0.1, 2400);
  noiseBurst(0.5, 0.08, 1800, 0.15);
}
export function sfxDayEnd() {
  tone(392, 0.16, 'triangle', 0.14);
  tone(494, 0.16, 'triangle', 0.14, 0.14);
  tone(587, 0.16, 'triangle', 0.14, 0.28);
  tone(784, 0.3, 'triangle', 0.16, 0.42);
}
export function sfxSeasonEnd() {
  tone(523, 0.18, 'triangle', 0.16);
  tone(659, 0.18, 'triangle', 0.16, 0.16);
  tone(784, 0.18, 'triangle', 0.16, 0.32);
  tone(1047, 0.4, 'triangle', 0.18, 0.48);
}
