// Generates small, seamless-ish looping WAV sound assets used by the Sounds
// screen. All audio here is synthesized (noise/sine waves) — no third-party
// samples — so there are no licensing concerns bundling it into the app.
const fs = require("fs");
const path = require("path");

const SAMPLE_RATE = 44100;
const OUT_DIR = path.join(__dirname, "..", "assets", "sounds");

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const blockAlign = 2; // mono, 16-bit
  const byteRate = SAMPLE_RATE * blockAlign;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
}

function applyFade(samples, fadeSamples) {
  for (let i = 0; i < fadeSamples; i++) {
    const gain = i / fadeSamples;
    samples[i] *= gain;
    samples[samples.length - 1 - i] *= gain;
  }
}

function whiteNoise(durationSec) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.random() * 2 - 1;
  applyFade(out, SAMPLE_RATE * 0.05);
  return out;
}

function brownNoise(durationSec) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    out[i] = last * 3.5;
  }
  applyFade(out, SAMPLE_RATE * 0.05);
  return out;
}

// Rough "rain" texture: band-limited noise (simple 1-pole low-pass followed
// by a 1-pole high-pass) plus sparse higher-pitched droplets.
function rainNoise(durationSec) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  let lp = 0;
  let hpPrev = 0;
  let hpPrevIn = 0;
  for (let i = 0; i < n; i++) {
    const white = Math.random() * 2 - 1;
    lp = lp + 0.15 * (white - lp);
    const hp = 0.98 * (hpPrev + lp - hpPrevIn);
    hpPrevIn = lp;
    hpPrev = hp;
    let sample = hp * 2.2;
    if (Math.random() < 0.0025) sample += (Math.random() * 2 - 1) * 0.6;
    out[i] = sample;
  }
  applyFade(out, SAMPLE_RATE * 0.05);
  return out;
}

function monauralBeat(durationSec, base, beat) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const a = Math.sin(2 * Math.PI * base * t);
    const b = Math.sin(2 * Math.PI * (base + beat) * t);
    out[i] = (a + b) * 0.4;
  }
  applyFade(out, SAMPLE_RATE * 0.05);
  return out;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

writeWav(path.join(OUT_DIR, "white.wav"), whiteNoise(12));
writeWav(path.join(OUT_DIR, "brown.wav"), brownNoise(12));
writeWav(path.join(OUT_DIR, "rain.wav"), rainNoise(12));
writeWav(path.join(OUT_DIR, "monaural-delta.wav"), monauralBeat(12, 120, 2));
writeWav(path.join(OUT_DIR, "monaural-theta.wav"), monauralBeat(12, 150, 6));

console.log("Generated sound assets in", OUT_DIR);
