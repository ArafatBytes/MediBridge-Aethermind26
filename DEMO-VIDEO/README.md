# MediBridge demo video

The demo video for MediBridge by **Team_Apocalypse** (Aethermind 2026, Track 2.2 Medical & Healthcare).

- **Length:** 2 minutes 57 seconds (5,308 frames at 30 frames a second), inside the 3-minute limit
- **Size:** 1920 × 1080
- **Sound:** a female narrator, soft background music, and captions for every spoken line
- **Built with:** [Remotion](https://www.remotion.dev), which makes video from React code

The video is code, so the rendered file is not stored in this repository. Render it with the commands below; it appears at `out/medibridge-demo.mp4`.

## Watch it or render it

You need Node.js 20.19 or newer.

```bash
cd DEMO-VIDEO
npm install
npm run dev       # opens Remotion Studio in the browser, to preview and edit
npm run render    # writes out/medibridge-demo.mp4 (takes several minutes)
```

The first render downloads the browser Remotion draws with. After that, rendering needs no internet connection: the fonts, images, voice and music are all in `public/`.

## What is in the video

| Starts | Scene | What it shows |
|---|---|---|
| 0:00 | Meet Doel | Doel, the name, the promise and the team |
| 0:14 | The problem | Paper records, low health literacy, missed doses, blood from strangers |
| 0:32 | Three bridges | Paper to timeline, jargon to understanding, alone to together |
| 0:42 | Health Timeline | Adding a paper, the timeline, registry-verified medicines, flagged values |
| 0:59 | Plain-Bangla explainer | Read-aloud, picture schedules, questions for the doctor |
| 1:12 | Medicines and family care | Reminders, the tick list, missed-dose alerts, hereditary reminders |
| 1:30 | Blood Bridge | A request, ranked donors and the donor's card |
| 1:46 | Bridge Pack and more | The one-page history, then the emergency card, Care Finder and lessons |
| 2:01 | Built for everyone | Every accessibility setting, beside the screen it changes |
| 2:33 | Safe by design | The five-step pipeline and what Doel never does |
| 2:47 | Team_Apocalypse | The name, the promise in Bangla and English, and the team |

## What is real and what is planned

- **Every phone screen is the real prototype.** They are screenshots of the deployed site, each still showing its own "Prototype · sample data" banner. Every patient and record is invented.
- **The narration describes the whole product**, including parts the Round 1 prototype only simulates: reminders being delivered, the drug-registry match, donor ranking and the AI explanation.
- **Features that are not in the prototype are labelled on screen:** voice questions ("next"), Care Finder and the lessons ("Next in the build"). The accessibility standard is described as a target, as the app itself does.
- **The four statistics** in the problem scene come from the project proposal: 51.4% using paper records (Digital Health, 2024); 43% with limited health literacy (a nationwide study of 2,793 patients, 2024); 54.83% taking their medicines well at a hypertension centre in Rangpur, shown as the 45% who did not; and about 30% of the 950,000 units of blood needed each year coming from voluntary donors.

## How it is put together

```
src/
  MediBridgeDemo.tsx   the film: eleven scenes in order, plus the music
  Root.tsx             registers the film, each scene on its own, and the covers
  Thumbnails.tsx       four cover images, built from the same components
  scenes/              one file per scene, with its voice lines and captions
  components/          the phone, Doel, headlines, chips, cards and captions
  fonts.ts             loads the app's typefaces from public/fonts
public/
  screens/             screenshots of the prototype
  doel/                Doel artwork, copied from ../Assets
  voice/               the narration, one file per sentence, and its timings
  audio/music.mp3      the background music
  fonts/               Geist, Instrument Serif, Hind Siliguri and Tiro Bangla
scripts/               how the screenshots, voice, music and covers were made
thumbnails/            the four cover images, 1920 x 1080
```

Each scene holds its own narration and captions, so moving or trimming a scene in Studio keeps its sound with it. Neighbouring scenes cross-fade over 15 frames.

## Changing things

| To change | Do this |
|---|---|
| Wording on screen, layout or timing | Edit the scene in `src/scenes/`, or use Studio (`npm run dev`) |
| The narration | Edit `scripts/narration.mjs`, then follow the steps below |
| The screenshots | `npm run screens` (needs Python with `playwright` and `pillow`). It skips screens that already exist; name one to capture it again: `npm run screens -- https://medibridge-tan-three.vercel.app home` |
| The music | Edit `scripts/generate-music.mjs`, then `npm run music` |
| The cover images | Edit `src/Thumbnails.tsx`, then `npm run thumbnails` |
| Check a change without a full render | `npm run frames -- some-folder Intro:200,420 Blood:340` writes those frames, at half size, into `some-folder` |

**After changing the narration:**

1. `npm run voice` regenerates the speech. The first run downloads the voice model (about 330 MB). To redo single lines, name them: `npm run voice -- intro-1 outro-2`.
2. `npm run voice:check` listens back to it and prints what was heard beside the script, to catch a mispronounced word.
3. `npm run timing` prints the frame each line and caption starts on, each scene's length, and the total. Add `-- --words` for the frame of every word.
4. Copy any changed numbers into the scene files and into `src/MediBridgeDemo.tsx` and `src/Root.tsx`. Keep the total at or under 5,400 frames (3 minutes).

Names the voice would mispronounce have a phonetic spelling in `narration.mjs` (`say`), which the captions do not show: "Doel" is spoken from "Doh-el" and "Bangla" from "Bahngla".

## AI and third-party tools used for the video

Rulebook §7.2 asks for every AI tool, outside API and open-source tool. These are the ones this folder adds. The main [README](../README.md) lists them too; keep the two in step.

**AI tools**

| Tool | What it is used for |
|---|---|
| Kokoro-82M (via `kokoro-js`), voice "af_heart" | The narrator's voice. It is AI-generated speech, made on the team's own computer; no text is sent to a service. |
| Whisper base.en (via `@huggingface/transformers`) | Only to check the narration: it transcribes the generated speech so a wrong word can be caught. Nothing from it appears in the video. |
| Claude Code (Anthropic) | Helping write the video's code, the narration script and this file |
| ChatGPT image generation (OpenAI) | The Doel artwork in `public/doel/`, copied from `../Assets` and labelled there as AI-generated |

**Outside APIs:** none. The screenshots are taken from the team's own deployed prototype.

**Other media**

- The background music is not a recording. `scripts/generate-music.mjs` computes every sample: soft pads, a quiet bass and bell notes through a reverb.
- The app icon is `web/public/icon-512.png`.

**Open-source tools**

| Tool | Licence | What it is used for |
|---|---|---|
| Remotion (`remotion`, `@remotion/cli`, `@remotion/media`, `@remotion/transitions`, `@remotion/fonts`) | Remotion Licence (some packages MIT) | Composing and rendering the video. Some organisations need a company licence. [Read the terms.](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) |
| React and React DOM | MIT | The video's components |
| Lucide | ISC | Icons |
| kokoro-js | Apache-2.0 | Running the voice model |
| Playwright and Pillow | Apache-2.0 / MIT-CMU | Taking and joining the screenshots |
| FFmpeg | LGPL/GPL | Converting the music to MP3 |
| Geist, Instrument Serif, Hind Siliguri and Tiro Bangla (from Fontsource) | SIL Open Font License | The same typefaces as the app |
| TypeScript, ESLint, Prettier | Apache-2.0 / MIT | Type checking and linting |
