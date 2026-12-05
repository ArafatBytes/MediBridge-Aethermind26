// Synthesises the soft background music: warm pads, a quiet bass and sparse
// bell-like notes through a reverb. Every sample is computed here, so there is
// no recording and no licence to clear.
//
//   node scripts/generate-music.mjs
//
// Writes public/audio/music.mp3 (needs ffmpeg on the PATH; otherwise keeps music.wav).

import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "audio");
mkdirSync(outDir, { recursive: true });

const SR = 44100;
const SECONDS = 186;
const N = SR * SECONDS;
const CHORD = 6; // seconds per chord
const BEAT = CHORD / 8;

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// A gentle, hopeful loop in C major. Each chord: bass note, pad notes, bell notes (MIDI numbers).
const A = [
  { bass: 36, pad: [48, 55, 62, 64, 67], bell: [72, 74, 76, 79, 84] }, // Cadd9
  { bass: 33, pad: [45, 52, 55, 60, 64], bell: [72, 76, 79, 81, 84] }, // Am7
  { bass: 29, pad: [53, 57, 60, 64, 67], bell: [72, 76, 77, 81, 84] }, // Fmaj9
  { bass: 31, pad: [55, 57, 62, 67, 71], bell: [74, 79, 81, 83, 86] }, // Gsus2 to G
];
const B = [
  { bass: 40, pad: [52, 55, 59, 62, 66], bell: [71, 74, 76, 79, 83] }, // Em9
  { bass: 33, pad: [45, 52, 55, 60, 64], bell: [72, 76, 79, 81, 84] }, // Am7
  { bass: 29, pad: [53, 57, 60, 64, 69], bell: [72, 76, 77, 81, 84] }, // Fmaj7
  { bass: 31, pad: [55, 59, 62, 64, 67], bell: [74, 76, 79, 83, 86] }, // G6
];
const FORM = [A, A, B, A, A, B, A, A];
const chords = FORM.flat();

// The same "random" choices on every run.
let seed = 20261205;
const random = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const padL = new Float32Array(N);
const padR = new Float32Array(N);
const bellL = new Float32Array(N);
const bellR = new Float32Array(N);
const TAU = Math.PI * 2;

/** A slow, breathing pad note. */
function pad(midi, start, length, amp, pan) {
  const attack = 2.2;
  const release = 3.4;
  const from = Math.max(0, Math.floor(start * SR));
  const to = Math.min(N, Math.floor((start + length + release) * SR));
  const f = hz(midi);
  const lfoPhase = random() * TAU;
  const lfoRate = 0.11 + random() * 0.09;
  const gl = amp * Math.cos((pan * Math.PI) / 2);
  const gr = amp * Math.sin((pan * Math.PI) / 2);
  for (let i = from; i < to; i++) {
    const t = i / SR - start;
    let env = 1;
    if (t < attack) env = Math.sin((t / attack) * Math.PI * 0.5) ** 2;
    else if (t > length) env = Math.cos(((t - length) / release) * Math.PI * 0.5) ** 2;
    const breathe = 0.82 + 0.18 * Math.sin(TAU * lfoRate * t + lfoPhase);
    const a = TAU * f * t;
    const s =
      Math.sin(a * 1.0022) +
      Math.sin(a * 0.9979) +
      0.22 * Math.sin(2 * a * 1.001) +
      0.06 * Math.sin(3 * a);
    const v = s * env * breathe * 0.5;
    padL[i] += v * gl;
    padR[i] += v * gr;
  }
}

/** A soft bell or felt-piano note that rings out. */
function bell(midi, start, amp, pan) {
  const from = Math.floor(start * SR);
  const to = Math.min(N, from + Math.floor(4.5 * SR));
  const f = hz(midi);
  const gl = amp * Math.cos((pan * Math.PI) / 2);
  const gr = amp * Math.sin((pan * Math.PI) / 2);
  for (let i = from; i < to; i++) {
    const t = (i - from) / SR;
    const attack = Math.min(1, t / 0.012);
    const a = TAU * f * t;
    const v =
      attack *
      (Math.sin(a) * Math.exp(-t / 1.15) +
        0.32 * Math.sin(2 * a) * Math.exp(-t / 0.5) +
        0.1 * Math.sin(3.01 * a) * Math.exp(-t / 0.22));
    bellL[i] += v * gl;
    bellR[i] += v * gr;
  }
}

chords.forEach((chord, index) => {
  const start = index * CHORD;
  if (start >= SECONDS) return;
  chord.pad.forEach((note, n) => pad(note, start, CHORD, 0.075, 0.25 + 0.5 * (n / (chord.pad.length - 1))));
  pad(chord.bass, start, CHORD, 0.11, 0.5);
  pad(chord.bass + 12, start, CHORD, 0.05, 0.5);

  // Bells enter after the first chord and thin out on the last of each loop.
  if (index === 0) return;
  let last = -1;
  for (let step = 0; step < 8; step++) {
    const strong = step % 2 === 0;
    if (random() > (strong ? 0.82 : 0.42)) continue;
    let pick = Math.floor(random() * chord.bell.length);
    if (pick === last) pick = (pick + 2) % chord.bell.length;
    last = pick;
    const humanise = (random() - 0.5) * 0.03;
    bell(chord.bell[pick], start + step * BEAT + humanise, (strong ? 0.085 : 0.06) * (0.75 + random() * 0.4), 0.2 + random() * 0.6);
  }
});

// A small plate-style reverb (comb filters into all-pass filters), one per ear.
function reverb(input, spread) {
  const out = new Float32Array(N);
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map((d) => d + spread);
  const feedback = 0.86;
  const damp = 0.28;
  for (const delay of combs) {
    const buffer = new Float32Array(delay);
    let pos = 0;
    let store = 0;
    for (let i = 0; i < N; i++) {
      const y = buffer[pos];
      store = y * (1 - damp) + store * damp;
      buffer[pos] = input[i] + store * feedback;
      pos = pos + 1 === delay ? 0 : pos + 1;
      out[i] += y;
    }
  }
  for (const delay of [556, 441, 341, 225].map((d) => d + spread)) {
    const buffer = new Float32Array(delay);
    let pos = 0;
    for (let i = 0; i < N; i++) {
      const buffered = buffer[pos];
      const x = out[i];
      out[i] = buffered - x;
      buffer[pos] = x + buffered * 0.5;
      pos = pos + 1 === delay ? 0 : pos + 1;
    }
  }
  return out;
}

const sendL = new Float32Array(N);
const sendR = new Float32Array(N);
for (let i = 0; i < N; i++) {
  sendL[i] = padL[i] * 0.35 + bellL[i];
  sendR[i] = padR[i] * 0.35 + bellR[i];
}
const wetL = reverb(sendL, 0);
const wetR = reverb(sendR, 23);

const left = new Float32Array(N);
const right = new Float32Array(N);
let peak = 0;
let lowL = 0;
let lowR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fade = Math.min(1, t / 3) * Math.min(1, (SECONDS - t) / 6);
  let l = (padL[i] + bellL[i] * 0.8 + wetL[i] * 0.028) * fade;
  let r = (padR[i] + bellR[i] * 0.8 + wetR[i] * 0.028) * fade;
  // A gentle low-pass keeps the top soft under the voice.
  lowL += 0.42 * (l - lowL);
  lowR += 0.42 * (r - lowR);
  l = lowL;
  r = lowR;
  left[i] = l;
  right[i] = r;
  peak = Math.max(peak, Math.abs(l), Math.abs(r));
}

const gain = 0.85 / peak;
const buffer = Buffer.alloc(44 + N * 4);
buffer.write("RIFF", 0);
buffer.writeUInt32LE(36 + N * 4, 4);
buffer.write("WAVEfmt ", 8);
buffer.writeUInt32LE(16, 16);
buffer.writeUInt16LE(1, 20);
buffer.writeUInt16LE(2, 22);
buffer.writeUInt32LE(SR, 24);
buffer.writeUInt32LE(SR * 4, 28);
buffer.writeUInt16LE(4, 32);
buffer.writeUInt16LE(16, 34);
buffer.write("data", 36);
buffer.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i] * gain)) * 32767), 44 + i * 4);
  buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i] * gain)) * 32767), 46 + i * 4);
}
const wavPath = join(outDir, "music.wav");
writeFileSync(wavPath, buffer);

try {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wavPath, "-codec:a", "libmp3lame", "-q:a", "2", join(outDir, "music.mp3")]);
  rmSync(wavPath);
  console.log(`music: ${SECONDS} s -> public/audio/music.mp3`);
} catch {
  console.log(`music: ${SECONDS} s -> public/audio/music.wav (ffmpeg not found, so it was not converted to mp3)`);
}
