// Listens back to the generated narration with a local speech-recognition model
// (Whisper, via transformers.js) and prints what it heard beside the script, with
// the time each word starts. A quick way to catch a mispronounced or dropped word.
//
//   node scripts/check-voiceover.mjs
//
// Writes public/voice/words.json (word timings per line).

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "@huggingface/transformers";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const voiceDir = join(root, "public", "voice");
const manifest = JSON.parse(readFileSync(join(voiceDir, "manifest.json"), "utf8"));

/** 16-bit mono WAV at 24 kHz, resampled to the 16 kHz the recogniser expects. */
function load(path) {
  const file = readFileSync(path);
  const rate = file.readUInt32LE(24);
  const count = (file.length - 44) / 2;
  const source = new Float32Array(count);
  for (let i = 0; i < count; i++) source[i] = file.readInt16LE(44 + i * 2) / 32768;
  const out = new Float32Array(Math.floor((count * 16000) / rate));
  for (let i = 0; i < out.length; i++) {
    const x = (i * rate) / 16000;
    const a = Math.floor(x);
    const b = Math.min(count - 1, a + 1);
    out[i] = source[a] + (source[b] - source[a]) * (x - a);
  }
  return out;
}

const listen = await pipeline("automatic-speech-recognition", "onnx-community/whisper-base.en_timestamped", {
  dtype: "fp32",
  device: "cpu",
});

const words = {};
for (const [id, clip] of Object.entries(manifest)) {
  if (id.startsWith("__")) continue;
  const heard = await listen(load(join(voiceDir, `${id}.wav`)), { return_timestamps: "word" });
  words[id] = heard.chunks.map((chunk) => ({ word: chunk.text.trim(), at: chunk.timestamp[0] }));
  console.log(`\n${id}  (${clip.seconds}s)\n  script: ${clip.text}\n  heard:  ${heard.text.trim()}`);
}
writeFileSync(join(voiceDir, "words.json"), JSON.stringify(words) + "\n");
