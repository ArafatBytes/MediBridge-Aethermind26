// Renders the cover images in src/Thumbnails.tsx to thumbnails/*.jpg (1920 x 1080).
// Each cover is a short composition whose pieces animate in; frame 200 is the finished picture.
//
//   node scripts/render-thumbnails.mjs

import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "thumbnails");
mkdirSync(out, { recursive: true });

// Composition id (see src/Root.tsx) and the file it becomes.
const covers = [
  ["Thumbnail-Doel", "thumbnail-1-doel.jpg"],
  ["Thumbnail-Papers", "thumbnail-2-papers.jpg"],
  ["Thumbnail-Screens", "thumbnail-3-screens.jpg"],
  ["Thumbnail-Everyone", "thumbnail-4-everyone.jpg"],
];

const serveUrl = await bundle({ entryPoint: join(root, "src/index.ts"), publicDir: join(root, "public") });
for (const [id, file] of covers) {
  const composition = await selectComposition({ serveUrl, id });
  await renderStill({ serveUrl, composition, frame: 200, output: join(out, file), imageFormat: "jpeg", jpegQuality: 92 });
  console.log("rendered", file);
}
