// The same typefaces as the MediBridge app: Geist for text, Instrument Serif for
// headlines, and Hind Siliguri and Tiro Bangla for Bangla.
//
// They are loaded from public/fonts, not from the internet, so a render never
// waits on (or fails because of) a network connection. Importing this file
// loads them; rendering waits until they are ready.

import { loadFont } from "@remotion/fonts";
import { cancelRender, staticFile } from "remotion";

const faces = [
  // One variable file covers every weight of Geist.
  { family: "Geist", file: "geist-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
  { family: "Instrument Serif", file: "instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
  { family: "Instrument Serif", file: "instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  { family: "Hind Siliguri", file: "hind-siliguri-bengali-400-normal.woff2", weight: "400", style: "normal" },
  { family: "Hind Siliguri", file: "hind-siliguri-bengali-600-normal.woff2", weight: "600", style: "normal" },
  // Latin first, Bangla second: where both files hold a character, the later one is used.
  { family: "Tiro Bangla", file: "tiro-bangla-latin-400-normal.woff2", weight: "400", style: "normal" },
  { family: "Tiro Bangla", file: "tiro-bangla-bengali-400-normal.woff2", weight: "400", style: "normal" },
] as const;

for (const face of faces) {
  loadFont({
    family: face.family,
    url: staticFile(`fonts/${face.file}`),
    weight: face.weight,
    style: face.style,
  }).catch((error) => cancelRender(error));
}

export const SANS = "Geist, 'Hind Siliguri', system-ui, sans-serif";
export const SERIF = "'Instrument Serif', 'Tiro Bangla', Georgia, serif";
