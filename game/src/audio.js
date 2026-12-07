// audio.js — all sound is synthesised here with WebAudio.
// One job: original sounds, no audio files, no network.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

// AudioContext only starts after a user gesture; call this from input handlers.
export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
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
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Soft click when the player picks a hotspot.
export function playClick() {
  tone(660, 0.07, "triangle", 0.12);
}

// Two-note pickup chime when an item is taken.
export function playPickup() {
  tone(523.25, 0.12, "sine", 0.16);
  tone(783.99, 0.2, "sine", 0.16, 0.09);
}

// A clock tick (used after the clock is wound).
export function playTick() {
  tone(1200, 0.03, "square", 0.05);
}

// The win chime: a small rising arpeggio, clock bells.
export function playChime() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, 0.5, "sine", 0.18, i * 0.16));
  tone(261.63, 0.9, "triangle", 0.1, 0.1);
}

// Moth flutter: a short breath of filtered noise.
export function playFlutter() {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const dur = 0.35;
  const t0 = ac.currentTime;
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.5;
  }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2400;
  filter.Q.value = 1.2;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

// Soft blip when a dialogue line appears.
export function playTalk() {
  tone(392, 0.06, "sine", 0.07);
  tone(494, 0.06, "sine", 0.05, 0.05);
}
