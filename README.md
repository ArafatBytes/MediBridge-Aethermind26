<div align="center">

# MediBridge · মেডিব্রিজ

**One health timeline for the whole family, explained in plain Bangla.**

আপনার পরিবারের স্বাস্থ্য, এক জায়গায়।

*Aethermind 2026 · Track 2.2 Medical & Healthcare*

</div>

> **This is the Round 1 prototype.** Under the Aethermind 2026 rules, this repository holds only the static frontend mock-up, the source of the demo video and documentation until **11 December 2026, 12:00 PM**. The app has no backend, database, API or AI code yet. The demo video's narration was made with an AI voice model, listed under [AI and third-party tools](#ai-and-third-party-tools). Every patient and record in the prototype is invented.

## What MediBridge does

MediBridge is a web app for Bangladeshi families. It:

- turns the paper prescriptions and lab reports a family already has into one visual health timeline;
- explains each document in plain Bangla, by text and voice;
- helps the family take medicines on time;
- connects them to the next step in care: a blood donor, a nearby hospital, or a second opinion at home or abroad.

| Bridge | From | To |
|---|---|---|
| **Paper → Timeline** | A drawer of files that gets lost or left behind | One record the patient owns and can carry anywhere |
| **Jargon → Understanding** | Prescriptions and reports many people cannot read | Plain Bangla, voice and pictures |
| **Person → Family and care** | Each person managing alone | Parents, children and carers looking after each other, with donors and hospitals close at hand |

## Documents

- [Feature list](docs/FEATURES.md): every feature, numbered (`TL-09`, `BB-06` and so on)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md): the phases from Round 1 to Demo Day
- [Implementation status](docs/IMPLEMENTATION_STATUS.md): what is built so far, updated with every change
- [Demo video](DEMO-VIDEO/README.md): what the video shows, how to render it and how it was made

## Repository layout

```
Assets/      Doel mascot artwork (AI-generated, labelled)
DEMO-VIDEO/  The demo video's source: a Remotion project
docs/        Feature list, implementation plan and implementation status
web/         The frontend: React, TypeScript, Vite and Tailwind CSS
```

## Run the prototype locally

You need Node.js 20.19 or newer.

```bash
cd web
npm install
npm run dev        # open http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Type-checks and builds the production site into `web/dist` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs ESLint, including the accessibility rules |
| `npm run test:invites` | Checks invitation limits, consent, referral rewards and organization-sponsored Family plans |

**Pages:**

| Page | What it shows |
|---|---|
| `/` | The homepage, open to everyone, with "Log in / Register" in the navigation bar and "Take the guided tour" |
| `/login`, `/register` | "Demo login" opens the dashboard with nothing typed. Email and Google login and registration are simulated, in Bangla and English, and every account screen says so. |
| `/forgot-password` | A preview of the password reset flow |
| `/home` | Today: Rima's carer view, or Abba's four big tiles in Simple Mode |
| `/timeline` | Screen 1: the family's health timeline, as a 3D graph or a list |
| `/records/:id` | One record beside its original paper |
| `/records/:id/explain` | Screen 2: the record in plain Bangla, read aloud |
| `/family` | Screen 3: the family dashboard |
| `/blood/request` | Screen 4: a blood request with ranked donors |
| `/blood` | The donor's side of Blood Bridge (as Nabila) |
| `/invite` | Doel’s invitations, referral rewards, a free Family plan through a partner organization and a 2D map of the demo network |
| `/join/:code` | A friend’s invitation to register and opt into the blood network |
| `/settings/accessibility` | Screen 5: the accessibility panel |
| `/add` | Adding a paper record (simulated) |
| `/bridge-pack` | A one-page history to print or share (as Shahed) |
| `/share/demo-nasima` | What a doctor sees after scanning the Bridge Pack QR code |
| `/design` | The Shetu design system: colours, themes, record shapes and type |

Add `?as=abba`, `?as=shahed` or `?as=nabila` to any in-app link to see it through that persona, and `?tour=1` to start the guided tour. Everything you add or tick stays in memory and resets when you reload.

Login and registration are simulated. Press **Demo login** to enter; the email and password fields can stay empty. Logging in opens the app at `/home`. The tab remembers its demo account. The browser stores anonymous identifiers for referral tracking and discards the email and password entries. An in-app link, including the guided tour, resumes after login. Shared Bridge Packs, invitation links and the design page open directly.

**Blood-network invitations.** Each account can create five single-use invitation links per Bangladesh calendar month. When a new invited member registers and opts into the network, the sender earns seven days of the demo Family plan. Further weeks extend an active plan. The frontend credits same-browser referrals automatically. Friends using separate devices can return a confirmation link to the sender’s issuing browser.

**Deploying:** on Vercel or Netlify, set the project's root directory to `web`. The single-page-app rewrites are already in `web/vercel.json` and `web/public/_redirects`.

## Render the demo video

The demo video (2 minutes 57 seconds) is code, so the rendered file is not stored in this repository.

```bash
cd DEMO-VIDEO
npm install
npm run render     # writes DEMO-VIDEO/out/medibridge-demo.mp4
```

Every phone in it shows a screenshot of the deployed prototype. [DEMO-VIDEO/README.md](DEMO-VIDEO/README.md) says which features in the narration are planned and not yet built.

## AI and third-party tools

Rulebook §7.2 asks every team to list each AI tool, outside API and open-source tool it uses. This section is updated with every change.

**AI tools**

| Tool | What it is used for |
|---|---|
| Claude Code (Anthropic) | Helping write the planning documents, the frontend code, and the demo video's code and narration script |
| Codex (OpenAI) | Helping author the interactive 3D Doel, the account screens and blood-network invitations |
| ChatGPT image generation (OpenAI) | The Doel mascot art in `Assets/Mascot Asset Library/`, labelled as AI-generated in `Assets/README.md` |
| Kokoro-82M text-to-speech (via kokoro-js), voice "af_heart" | The narrator's voice in the demo video. It is AI-generated speech, made on the team's own computer; no text is sent to a service. |
| Whisper base.en speech recognition (via transformers.js) | Only to check the demo video's narration, by transcribing the generated speech. Nothing from it appears in the video. |

**Planned for the build phase from 11 December, and not used yet:** Gemini 3 Flash or Google Vision to read documents and write plain-Bangla text, a Bengali text-to-speech service, and whisper-large-v3-turbo-bn for Bangla speech recognition.

**Outside APIs:** none in the Round 1 prototype.

**3D companion.** Doel greets visitors on the landing page and stays with them across screens. Tap Doel to wave, drag to turn, or use the arrow keys while the character has focus. The design page at `/design#doel` includes all six poses. The [asset library](Assets/README.md) documents the illustrated references, the reusable animated GLB and its authorship.

**Other media**

- The loading screen draws `Assets/Mascot Asset Library/7 Basic 2.png` (AI-generated, as above). Its pen strokes were traced from the picture with OpenCV.
- The logo and app icons show Doel in a doctor's coat. The bird is `Assets/Mascot Asset Library/7 Basic 2.png`, which is AI-generated (see the table above); the coat and the medical cross were drawn over it as SVG with Claude Code.
- The demo Google sign-in button uses the official locally bundled mark. [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines)
- The social preview image (`web/public/og.png`) was drawn as an HTML page with the logo, the brand colours and the bundled fonts, then rendered to PNG with Playwright.
- The focus sounds (white, pink and brown noise, and rain) are generated in the browser with the Web Audio API; there are no recordings.
- The sample "scans" of papers are drawn as SVG.
- The demo video (`DEMO-VIDEO/`) is built from screenshots of the deployed prototype, the Doel artwork above and the app's own fonts. Its narrator's voice is AI-generated (Kokoro, in the table above). Its background music is not a recording: `DEMO-VIDEO/scripts/generate-music.mjs` computes every sample.

**Open-source tools**

| Tool | Licence | What it is used for |
|---|---|---|
| React and React DOM | MIT | The user interface |
| Vite | MIT | Development server and production build |
| TypeScript | Apache-2.0 | Type checking |
| Tailwind CSS | MIT | Styling, on top of our own design tokens |
| Radix UI | MIT | Accessible building blocks (switches, sliders, dialogs) |
| Three.js and gltfpack | MIT | Rendering the 3D health timeline and the animated Doel model, and optimizing the model |
| Motion | MIT | Animation, with reduced-motion support |
| React Router | MIT | Page routing |
| i18next and react-i18next | MIT | Bangla and English text |
| Zustand | MIT | Saving the reader's accessibility settings, and the demo's in-memory state |
| @noble/hashes | MIT | Deriving anonymous account and referral identifiers on the device |
| TanStack Query | MIT | Data loading |
| d3-scale, d3-time, d3-shape | ISC | Timeline and chart geometry |
| Lucide | ISC | Icons |
| qrcode.react | ISC | The Bridge Pack's share QR code, drawn as SVG in the browser |
| clsx and tailwind-merge | MIT | Combining class names |
| Geist, Instrument Serif, Tiro Bangla, Hind Siliguri, Anek Bangla and OpenDyslexic fonts (via Fontsource) | SIL Open Font License | Body text, editorial headings in English and Bangla, and the dyslexia-friendly option |
| ESLint, typescript-eslint, eslint-plugin-jsx-a11y, eslint-plugin-react-hooks | MIT | Code and accessibility linting |
| Playwright and axe-core | Apache-2.0 / MPL-2.0 | Screenshots and automated accessibility checks during development, rendering the social preview image, and taking the demo video's screenshots |
| Remotion | Remotion Licence (some packages MIT) | Composing and rendering the demo video. Some organisations need a company licence: [read the terms](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) |
| kokoro-js and transformers.js | Apache-2.0 | Running the demo video's voice model, and the speech recognition that checks it |
| Pillow | MIT-CMU | Joining the demo video's screenshots of long pages |
| FFmpeg | LGPL/GPL | Converting the demo video's music to MP3 |

## Licence

MIT. See [LICENSE](LICENSE).
