// Prints the frame numbers the scenes use: where each narration line starts,
// where each caption starts, and how long each scene runs. Run it after
// regenerating the voice and copy any changed numbers into src/scenes/*.tsx
// and src/MediBridgeDemo.tsx.
//
//   node scripts/timing.mjs            the table
//   node scripts/timing.mjs --words    also the frame each word starts on

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { scenes } from "./narration.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "public/voice/manifest.json"), "utf8"));
const wordsPath = join(root, "public/voice/words.json");
const heard = existsSync(wordsPath) ? JSON.parse(readFileSync(wordsPath, "utf8")) : {};
const showWords = process.argv.includes("--words");

const FPS = 30;
const TRANSITION = 15; // frames two neighbouring scenes overlap
const LEAD = { default: 20, intro: 45 }; // frames before the first line
const GAP = 11; // frames between lines
const TAIL = { default: 8, outro: 100 }; // frames after the last line, before the transition out
const CAPTION_CHARS = 58;

/** Break a sentence into caption-sized pieces at word boundaries, preferring punctuation. */
function chunks(text) {
  const words = text.split(" ");
  const out = [];
  let current = [];
  const length = () => current.join(" ").length;
  words.forEach((word, index) => {
    current.push(word);
    const rest = words.slice(index + 1).join(" ").length;
    const atPunctuation = /[,.:?]$/.test(word);
    if (rest === 0) return;
    if ((atPunctuation && length() >= 26 && rest >= 14) || length() + words[index + 1].length + 1 > CAPTION_CHARS) {
      out.push(current.join(" "));
      current = [];
    }
  });
  if (current.length) out.push(current.join(" "));
  return out;
}

let total = 0;
let sceneStart = 0;
for (const scene of scenes) {
  let cursor = LEAD[scene.id] ?? LEAD.default;
  console.log(`\n=== ${scene.id}  (starts at ${(sceneStart / FPS).toFixed(1)} s in the video)`);
  scene.lines.forEach((line, index) => {
    const id = `${scene.id}-${index + 1}`;
    const frames = Math.ceil(manifest[id].seconds * FPS);
    console.log(`  ${id}  from=${cursor}  frames=${frames}  "${line.text}"`);
    const pieces = chunks(line.text);
    const characters = pieces.join(" ").length;
    const spoken = (line.say ?? line.text).split(" ").length;
    const words = heard[id];
    let at = cursor;
    let used = 0;
    let wordIndex = 0;
    pieces.forEach((piece, n) => {
      // With a word list of the same length as the script, captions follow the real word times.
      if (words && words.length === spoken && n > 0 && !line.say) at = cursor + Math.round(words[wordIndex].at * FPS) - 2;
      const share = n === pieces.length - 1 ? cursor + frames - at : Math.round((frames * (piece.length + 1)) / (characters + 1));
      let length = share;
      if (words && words.length === spoken && !line.say && n < pieces.length - 1) {
        const next = wordIndex + piece.split(" ").length;
        length = cursor + Math.round(words[next].at * FPS) - 2 - at;
      }
      console.log(`      caption from=${at} frames=${length}  ${piece}`);
      wordIndex += piece.split(" ").length;
      at += length;
      used += length;
    });
    if (showWords && words) {
      console.log("      words: " + words.map((w) => `${w.word}@${cursor + Math.round(w.at * FPS)}`).join(" "));
    }
    cursor += frames + (index === scene.lines.length - 1 ? 0 : GAP);
  });
  const duration = cursor + (TAIL[scene.id] ?? TAIL.default) + TRANSITION;
  console.log(`  durationInFrames=${duration}  (${(duration / FPS).toFixed(1)} s)`);
  total += duration;
  sceneStart += duration - TRANSITION;
}
total -= (scenes.length - 1) * TRANSITION;
console.log(`\nTotal: ${total} frames = ${(total / FPS).toFixed(1)} s  (limit 5400 frames = 180 s)`);
