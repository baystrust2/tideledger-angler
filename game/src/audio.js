// Tideledger Angler — small WebAudio synth: splashes, bites, reels and catches. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gainValue, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  gain.gain.setValueAtTime(gainValue || 0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(gain); gain.connect(ac.destination);
  osc.start(); osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, gainValue, lowpass) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = lowpass || 900;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainValue || 0.12, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  src.connect(filter); filter.connect(gain); gain.connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noiseBurst(0.18, 0.05, 2400); tone(320, 0.22, 'sine', 0.04, 90); },
  splash() { noiseBurst(0.32, 0.14, 800); },
  nibble() { tone(660, 0.07, 'triangle', 0.05); },
  bite() { tone(880, 0.1, 'square', 0.06); setTimeout(() => tone(1174, 0.12, 'square', 0.06), 70); noiseBurst(0.2, 0.1, 1000); },
  reel() { tone(190 + Math.random() * 60, 0.03, 'square', 0.02); },
  run() { tone(140, 0.3, 'sawtooth', 0.03, 220); },
  snap() { tone(900, 0.08, 'square', 0.07, 120); noiseBurst(0.12, 0.08, 3000); },
  caught(legendary) {
    const notes = legendary ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => setTimeout(() => tone(n, 0.22, 'triangle', 0.09), i * 95));
    noiseBurst(0.4, 0.12, 700);
  },
  coin() { tone(1318, 0.09, 'square', 0.05); setTimeout(() => tone(1760, 0.14, 'square', 0.05), 60); },
  quest() { [659, 880, 1108].forEach((n, i) => setTimeout(() => tone(n, 0.16, 'triangle', 0.07), i * 80)); },
  levelUp() { [392, 523, 659, 784].forEach((n, i) => setTimeout(() => tone(n, 0.2, 'triangle', 0.08), i * 90)); },
};
