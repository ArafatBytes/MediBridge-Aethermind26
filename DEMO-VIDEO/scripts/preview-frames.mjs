// Renders single frames from chosen scenes, at half size, for a quick look
// without rendering the whole film.
//
//   node scripts/preview-frames.mjs <output-folder> Intro:200,420 Problem:150,300
//
// Each argument is a composition id, a colon, and the frames wanted.

import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [folder, ...wanted] = process.argv.slice(2);
if (!folder || !wanted.length) {
  console.error("Usage: node scripts/preview-frames.mjs <output-folder> Intro:200,420 ...");
  process.exit(1);
}
const out = resolve(folder);
mkdirSync(out, { recursive: true });

const serveUrl = await bundle({ entryPoint: join(root, "src/index.ts"), publicDir: join(root, "public") });
for (const item of wanted) {
  const [id, frames] = item.split(":");
  const composition = await selectComposition({ serveUrl, id });
  for (const frame of frames.split(",").map(Number)) {
    const output = join(out, `${id}-${String(frame).padStart(4, "0")}.png`);
    await renderStill({ serveUrl, composition, frame, output, scale: 0.5 });
    console.log("rendered", id, frame);
  }
}
