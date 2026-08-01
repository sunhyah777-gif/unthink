"use client";

export type SoundId = "white" | "brown" | "rain" | "monaural-delta" | "monaural-theta";

type ActiveSound = {
  nodes: AudioNode[];
  gain: GainNode;
};

let audioContext: AudioContext | null = null;
let active: ActiveSound | null = null;

function getContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioContext;
}

function makeNoiseBuffer(ctx: AudioContext, kind: "white" | "brown"): AudioBuffer {
  const bufferSize = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  if (kind === "white") {
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  } else {
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }
  }
  return buffer;
}

function startNoise(ctx: AudioContext, kind: "white" | "brown", gain: GainNode): AudioNode[] {
  const buffer = makeNoiseBuffer(ctx, kind);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain);
  source.start();
  return [source];
}

function startRain(ctx: AudioContext, gain: GainNode): AudioNode[] {
  const buffer = makeNoiseBuffer(ctx, "white");
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1200;
  filter.Q.value = 0.6;

  source.connect(filter).connect(gain);
  source.start();
  return [source, filter];
}

function startMonaural(ctx: AudioContext, base: number, beat: number, gain: GainNode): AudioNode[] {
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  oscA.type = "sine";
  oscB.type = "sine";
  oscA.frequency.value = base;
  oscB.frequency.value = base + beat;

  const mix = ctx.createGain();
  mix.gain.value = 0.5;

  oscA.connect(mix);
  oscB.connect(mix);
  mix.connect(gain);
  oscA.start();
  oscB.start();
  return [oscA, oscB, mix];
}

export function playSound(id: SoundId, volume = 0.5) {
  stopSound();
  const ctx = getContext();
  if (ctx.state === "suspended") ctx.resume();

  const gain = ctx.createGain();
  gain.gain.value = volume;
  gain.connect(ctx.destination);

  let nodes: AudioNode[];
  switch (id) {
    case "white":
      nodes = startNoise(ctx, "white", gain);
      break;
    case "brown":
      nodes = startNoise(ctx, "brown", gain);
      break;
    case "rain":
      nodes = startRain(ctx, gain);
      break;
    case "monaural-delta":
      // ~2Hz beat: associated with deep sleep
      nodes = startMonaural(ctx, 120, 2, gain);
      break;
    case "monaural-theta":
      // ~6Hz beat: associated with relaxed drowsiness
      nodes = startMonaural(ctx, 150, 6, gain);
      break;
  }

  active = { nodes, gain };
}

export function setVolume(volume: number) {
  if (active) active.gain.gain.value = volume;
}

export function stopSound() {
  if (!active) return;
  for (const node of active.nodes) {
    if (node instanceof AudioScheduledSourceNode) {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    }
    node.disconnect();
  }
  active.gain.disconnect();
  active = null;
}

export function isPlaying(): boolean {
  return active !== null;
}
