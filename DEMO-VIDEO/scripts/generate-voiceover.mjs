// Generates the narration with Kokoro, a text-to-speech model that runs on this
// computer (no account, no API key; the model is downloaded once).
//
//   node scripts/generate-voiceover.mjs            every line
//   node scripts/generate-voiceover.mjs intro-1    only the named lines
//
// Writes public/voice/<scene>-<n>.wav and public/voice/manifest.json (durations).

import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { KokoroTTS } from "kokoro-js";
import { scenes, VOICE, SPEED } from "./narration.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "voice");
mkdirSync(outDir, { recursive: true });
const manifestPath = join(outDir, "manifest.json");
const only = new Set(process.argv.slice(2));

const RATE = 24000;
const GAIN = 0.84; // target peak (about -1.5 dB) after normalising the whole narration together

/**
 * Evens out the voice. Loud syllables are turned down a little, so the whole
 * narration can then be turned up and stays clear on laptop speakers.
 */
function compress(samples) {
  const threshold = 0.125; // about -18 dB
  const ratio = 2.5;
  const attack = Math.exp(-1 / (RATE * 0.004));
  const release = Math.exp(-1 / (RATE * 0.12));
  const out = new Float32Array(samples.length);
  let envelope = 0;
  for (let i = 0; i < samples.length; i++) {
    const level = Math.abs(samples[i]);
    const smooth = level > envelope ? attack : release;
    envelope = smooth * envelope + (1 - smooth) * level;
    out[i] = envelope > threshold ? samples[i] * (envelope / threshold) ** (1 / ratio - 1) : samples[i];
  }
  return limit(out);
}

/**
 * Holds the few sharp peaks under a ceiling. Only about 0.002% of samples are
 * that loud, but they alone decide how far the narration can be turned up.
 * It looks 5 ms ahead, so the gain is already down when a peak arrives.
 */
function limit(samples) {
  const ceiling = 0.5;
  const ahead = Math.round(RATE * 0.005);
  const release = Math.exp(-1 / (RATE * 0.06));
  const out = new Float32Array(samples.length);
  let gain = 1;
  for (let i = 0; i < samples.length; i++) {
    let loudest = 0;
    for (let j = i; j < Math.min(samples.length, i + ahead); j++) loudest = Math.max(loudest, Math.abs(samples[j]));
    const needed = loudest > ceiling ? ceiling / loudest : 1;
    gain = needed < gain ? needed : Math.min(1, release * gain + (1 - release));
    out[i] = samples[i] * gain;
  }
  return out;
}

/** Cut the silence at both ends, leaving a short breath of room. */
function trim(samples) {
  const threshold = 0.004;
  let start = 0;
  let end = samples.length - 1;
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end]) < threshold) end--;
  start = Math.max(0, start - Math.round(RATE * 0.03));
  end = Math.min(samples.length - 1, end + Math.round(RATE * 0.12));
  const out = samples.slice(start, end + 1);
  const fade = Math.round(RATE * 0.02);
  for (let i = 0; i < fade && i < out.length; i++) {
    out[i] *= i / fade;
    out[out.length - 1 - i] *= i / fade;
  }
  return out;
}

function wav(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write("WAVEfmt ", 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(RATE, 24);
  buffer.writeUInt32LE(RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buffer;
}

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: process.env.DTYPE ?? "fp32",
  device: "cpu",
});

const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const clips = [];
for (const scene of scenes) {
  for (const [index, line] of scene.lines.entries()) {
    const id = `${scene.id}-${index + 1}`;
    if (only.size && !only.has(id)) continue;
    const audio = await tts.generate(line.say ?? line.text, { voice: VOICE, speed: SPEED });
    if (audio.sampling_rate !== RATE) throw new Error(`Unexpected sample rate ${audio.sampling_rate}`);
    clips.push({ id, scene: scene.id, text: line.text, samples: compress(trim(Float32Array.from(audio.audio))) });
    console.log("spoke", id);
  }
}

// One gain for every line, so the voice keeps the same level from scene to scene.
let peak = 0;
for (const clip of clips) for (const s of clip.samples) peak = Math.max(peak, Math.abs(s));
const gain = only.size && manifest.__gain ? manifest.__gain : GAIN / peak;
manifest.__gain = gain;

for (const clip of clips) {
  writeFileSync(join(outDir, `${clip.id}.wav`), wav(clip.samples.map((s) => s * gain)));
  manifest[clip.id] = {
    scene: clip.scene,
    text: clip.text,
    seconds: Number((clip.samples.length / RATE).toFixed(3)),
  };
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

const total = Object.entries(manifest)
  .filter(([key]) => !key.startsWith("__"))
  .reduce((sum, [, clip]) => sum + clip.seconds, 0);
console.log(`voice: ${VOICE} · speed ${SPEED} · speech ${total.toFixed(1)} s`);
