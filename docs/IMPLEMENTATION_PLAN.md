# MediBridge — Implementation Plan

> From proposal to Demo Day, phase by phase, with the UI and frontend leading.

Prepared on **Mon 30 Nov 2026** from `MediBridge-Proposal.pdf` (Draft 1) and the *Aethermind 2026 Official Rulebook*. Feature IDs such as `TL-09` refer to [FEATURES.md](FEATURES.md). Keep both files together, for example in `docs/` in the repository.

## Contents

1. [Rules and dates that shape the plan](#1-rules-and-dates-that-shape-the-plan)
2. [Strategy: make the UI carry the score](#2-strategy-make-the-ui-carry-the-score)
3. [Team roles](#3-team-roles)
4. [Tech stack and architecture](#4-tech-stack-and-architecture)
5. [The UI and frontend playbook](#5-the-ui-and-frontend-playbook)
6. [Screen inventory](#6-screen-inventory)
7. [The phases](#7-the-phases)
8. [Features the proposal's day plan left out](#8-features-the-proposals-day-plan-left-out)
9. [Build risks](#9-build-risks)
10. [Compliance checklist](#10-compliance-checklist)
11. [Data sources and links](#11-data-sources-and-links)

---

## 1. Rules and dates that shape the plan

Round 1 is due in five days.

| When | What | Rulebook |
|---|---|---|
| Fri 4 Dec | **Team registration deadline.** Members must be registered before you submit. | 3.1 |
| **Sat 5 Dec** | **Round 1 submission:** four public links (listed below) | 3.2 |
| Wed 9 Dec, 12:00 PM | Top 50 announced and the team list locks. The 48-hour finalist confirmation opens, and **the first 40 teams to pay and submit the form get build slots.** | 1.3, 4.1–4.3 |
| Fri 11 Dec, 11:59 AM | Confirmation closes | 4.3 |
| **Fri 11 Dec 12:00 PM to Sun 20 Dec 11:59 PM** | **The 10-day build.** Backend, database, API and AI code are allowed from here. | 5.1 |
| **Mon 21 Dec** | **Demo Day**, BRAC University Multipurpose Hall, Merul Badda. Final integration and UI polish from 10:00 AM to 12:30 PM, **code freeze at 2:00 PM**, then judging in 20-minute slots. | 5.2, 6.1–6.2 |

**The four Round 1 links (all public)**

1. Pitch deck or Lean Canvas: a PDF on Google Drive, up to 7 pages, shared as "Anyone with the link can view".
2. Video: public or unlisted on YouTube, at most 3:00, following the rulebook's time plan (see Phase 1).
3. GitHub repository: public, created on or after 25 Nov 2026.
4. Deployed frontend mock-up: on Vercel, Netlify or GitHub Pages, or as a public Figma prototype.

**When code may be written, and how this plan reads the rule**

- From 25 Nov to 5 Dec, teams may build a static frontend mock-up "solely for their Round 1 preliminary submission" (5.3).
- Until 11 Dec at 12:00 PM the repository may contain only that mock-up and documentation. Functional backend logic, database schemas, API integrations and AI or ML code are banned until then (3.2, 5.3).
- Bulk-uploading pre-written code during the build window means disqualification (5.3).

So this plan **freezes all code from the Round 1 submission on 5 Dec until 11 Dec at noon**. Those days go to design, content, data and preparation. If you want to change frontend code in that window, get written permission from the organisers first.

**How you'll be scored**

| Round 1 (judged 9 Dec) | Weight |
|---|---|
| Problem statement and solution fit | 30% |
| Market research and target audience | 25% |
| Business model and scalability | 20% |
| Technical feasibility and frontend mock-up: *"does the deployed static frontend mockup clearly demonstrate the core user flow?"* | 15% |
| UN SDG alignment | 10% |

| Demo Day (21 Dec) | Weight |
|---|---|
| Working product: *"work smoothly, reliably, and as promised … built properly as a complete product"* | 35% |
| Business model, scalability and practicality | 30% |
| AI integration: *"beyond a basic prompt wrapper"* | 15% |
| Real problem and SDG impact | 10% |
| Final presentation | 10% |

Ties are broken by working product first, then business model, then AI integration.

```mermaid
gantt
    title Road to Demo Day
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Round 1
    Phase 0 Kick-off and foundations       :p0, 2026-11-30, 2d
    Phase 1 Mock-up deck and video         :p1, 2026-12-01, 5d
    Round 1 submission                     :milestone, m1, 2026-12-05, 0d
    section Between rounds
    Phase 2 Design and content - no code   :p2, 2026-12-06, 5d
    Top 50 results - pay the fee at once   :milestone, m2, 2026-12-09, 0d
    section Build
    Phase 3 Ten-day build                  :crit, p3, 2026-12-11, 10d
    section Showcase
    Phase 4 Demo Day and code freeze       :milestone, m3, 2026-12-21, 0d
```

---

## 2. Strategy: make the UI carry the score

You expect the judges to weigh the UI and frontend most. The written rubric has no separate design line, so the UI has to earn its points inside the criteria that do exist. Five rules follow from that.

1. **The mock-up is one story, not five screens.** Round 1 asks whether the mock-up "clearly demonstrates the core user flow". Link the five required screens into Rima's journey and add a guided tour.
2. **Polish is how "works smoothly" gets judged.** At Demo Day, 35% goes to a product that works "smoothly, reliably, and as promised". That means no dead ends, no placeholder buttons, no layout jumps, and every state designed. As the proposal says, one complete path beats four half-built ones.
3. **Make the AI visible.** AI integration (15%) rewards more than a prompt wrapper, so show the pipeline working. Show the processing stages and the "registry verified" chips. Put a source chip on every explained fact, and add a "Why this flag?" sheet that opens the rule table (SUP-06).
4. **Put the business model on screen.** It is 30% at Demo Day. Show the plans, the free-tier counter and a bKash or Nagad checkout (sandbox) in the product itself, not only on slides.
5. **Make accessibility the showpiece.** It serves SDG 10.2, it is a Round 1 screen and it is the final demo step. Settings that visibly reshape the whole app in real time are what a UI judge will remember.

---

## 3. Team roles

Teams have 2–4 members, and every registered member must take part in building (Rulebook 1.2, 7.3). A suggested split for four:

| Role | Owns | Main feature areas |
|---|---|---|
| **A · Design and frontend lead** | Design system, Figma, Doel's art and animation, motion, the accessibility panel, the landing page, the daily UI review | AX, DL (UI), EX (UI) |
| **B · Frontend engineer** | Timeline, charts, maps, PWA and offline, notifications, family dashboard, blood request flow | TL, MED (UI), FC, BB (UI), CF (UI) |
| **C · Backend and data** | Supabase (schema, row-level security, auth, storage, realtime, cron), registry import, rule engines, reminders, payments, seed data | PL-02–11, MED, FC, BB, PAY |
| **D · AI, pipeline and pitch** | Extraction, explainer, Doel's guardrails, voice, lessons; owns the deck, the video and the business pitch | PL-01, PL-12–13, EX, DL, ED |

With three people, merge C and D. With two, one person owns A and B (frontend) and the other owns C and D (backend and AI). Everyone shares the interviews, the deck and the video.

---

## 4. Tech stack and architecture

This keeps the proposal's stack (§4: a React PWA, a Python or Node backend, Postgres on Supabase, Leaflet with OpenStreetMap, web push with SMS fallback, SSLCommerz, free tiers with no international card) and fills in the frontend choices.

| Layer | Choice | Why |
|---|---|---|
| App | React + TypeScript + Vite, React Router | Fast to build, deploys as a static site for Round 1, and the same code carries into the build |
| PWA | vite-plugin-pwa (Workbox) | Installable app, offline records and web push (AX-16, AX-17, MED-03) |
| Styling | Tailwind CSS on CSS-variable design tokens | Switching one attribute on `<html>` changes the theme: colour-safe, high contrast, dark or Simple Mode |
| Accessible components | shadcn/ui on Radix primitives, **fully restyled** | Keyboard and screen-reader behaviour comes built in (AX-13–15). Judges have seen default shadcn many times, so never ship it unstyled. |
| Motion | Motion (formerly Framer Motion) | Shared-element transitions for "paper → node"; respects reduced motion |
| Timeline | Custom SVG with d3-scale and d3-time | The signature component. No chart library looks like Figure 1. |
| Charts | Recharts or visx | Trend charts with shaded reference ranges (TL-13, VL-03) |
| Maps | Leaflet, react-leaflet and OpenStreetMap | The proposal's choice. Use a muted basemap so the teal and amber markers stand out. |
| Forms | React Hook Form + Zod | Zod schemas can be shared with the backend |
| Data access | TanStack Query behind a `DataSource` interface | A `mock` source for Round 1 and a `supabase` source from 11 Dec. The screens don't change. |
| Language | i18next, plus `Intl` with `bn-BD` | Bangla first, with Bangla digits, dates and Taka (৳) formatting |
| Fonts | Self-hosted with Fontsource: Hind Siliguri (UI and body, Bangla and Latin) and Anek Bangla (display); a dyslexia font for Latin text | Readable Bangla; self-hosted fonts work offline |
| Audio | Web Audio API | Generates white, pink and brown noise in the browser (AX-09). Only the rain sound needs a file. |
| QR and export | A QR library, canvas export, print CSS | Emergency-card wallpaper (EC-01) and a printable Bridge Pack (BP-01) |
| Backend | Supabase: Postgres with row-level security, Auth, Storage, Realtime, Edge Functions, pg_cron, pg_trgm | Row-level security enforces "can view" and "can manage" (FC-06), Realtime powers the live carer view (FC-02), and pg_trgm handles fuzzy medicine search (TL-04) |
| Pipeline | Supabase Edge Functions in TypeScript, or a small Python or Node service (the proposal allows either) | TypeScript shares types with the frontend and stays on free tiers |
| AI | Gemini 3 Flash for structured extraction and Bangla text; Google Vision as the OCR alternative | As proposed |
| Voice | A Bengali TTS provider (to be chosen) with the browser's speech engine as fallback; whisper-large-v3-turbo-bn for speech recognition, also with a fallback | As proposed. The fallbacks keep the live demo safe. |
| Notifications | Web Push (VAPID), plus SMS through sms.net.bd | As proposed. SMS is only for missed-dose alerts. |
| Payments | SSLCommerz sandbox | bKash, Nagad and card (PAY-04) |
| Hosting | Vercel or Netlify for the frontend, Supabase for the backend | Free, no card needed, and the rulebook names them |
| Quality | ESLint with jsx-a11y, Vitest, Playwright with axe, Lighthouse | Accessibility and performance are checked on every deploy |

**Data model note.** Shape records on FHIR R4 resources: a prescription is a `MedicationRequest`, a lab report is a `DiagnosticReport` with `Observation`s, a hospital stay or doctor visit is an `Encounter`, and a vaccination is an `Immunization`. Allergies and conditions map to `AllergyIntolerance` and `Condition`. FHIR export (SP-10) then becomes a straight mapping. Plan this on a whiteboard now and write it as code only after 11 Dec.

```mermaid
flowchart LR
    subgraph Phone["React PWA on a phone or laptop"]
        UI["Screens and design system"]
        SW["Service worker: offline records and web push"]
    end
    subgraph SB["Supabase"]
        AUTH["Auth"]
        DB[("Postgres with row-level security")]
        STO["Storage: scans and PDFs"]
        RT["Realtime: live family view"]
        EF["Edge Functions: pipeline and rules"]
        CRON["pg_cron: reminders and missed doses"]
    end
    UI --> AUTH
    UI <--> DB
    UI --> STO
    RT --> UI
    UI --> EF
    EF --> DB
    EF --> AI["Gemini 3 Flash or Google Vision"]
    EF --> VOICE["Bengali TTS and Bangla speech recognition"]
    CRON --> PUSH["Web Push"]
    CRON --> SMS["SMS via sms.net.bd"]
    PUSH --> SW
    UI --> PAY["SSLCommerz sandbox: bKash, Nagad, card"]
```

---

## 5. The UI and frontend playbook

### 5.1 Design principles

1. **Calm over clever.** Health is stressful. Use soft surfaces, generous space and one focal point per screen.
2. **Bangla first, plain always.** Every screen works fully in Bangla, and every number comes with what it means.
3. **Never colour alone.** Every coded element carries a shape and a label as well as a colour (AX-02).
4. **One action when it matters.** Ticking a dose, requesting blood and calling for help are each one obvious action.
5. **Show the bridge.** Each of the three bridges gets a visible transformation: paper becomes a node, jargon becomes plain Bangla, and a lone patient becomes a family.

### 5.2 Visual identity, taken from the proposal

Suggested name for the design system: **Shetu (সেতু)**, Bangla for "bridge". The colours below were sampled directly from the proposal PDF, so the app, deck and video all match.

| Token | Hex | Where the proposal uses it | Use in the app |
|---|---|---|---|
| `brand-900` | `#0B4F4F` | Headings | Headings and strong text |
| `brand-800` | `#0B5E5E` | Cover banner | App bar and primary buttons |
| `brand-700` | `#0F766E` | Prescription nodes | Prescription glyph, links, focus ring |
| `brand-50` | `#E6F4F1` | Table headers | Selected states and section backgrounds |
| `surface` | `#F5FAF9` | Figure backgrounds | App background |
| `line` | `#C7DEDB` | Borders | Card borders and dividers |
| `accent-600` | `#D97706` | Section rules and lab-report nodes | Lab glyph, highlights, large accents |
| `accent-700` | `#B45309` | *(added)* | Amber text at small sizes |
| `accent-400` | `#F59E0B` | Doel's beak and legs | Doel, streaks, celebrations |
| `accent-50` | `#FDF1DC` | The "Explain" box | Explainer cards and AI-written content |
| `ink` | `#1C2430` | Body text | Body text |
| `muted` | `#475569` | Captions | Secondary text |
| `danger` | `#B91C1C` | Hospital-stay nodes | Hospital glyph, emergencies, missed doses |
| `info` | `#1D4ED8` | Vaccine and donation nodes | Vaccine and blood glyphs, Blood Bridge |
| `ember` | `#7C2D12` | The "Language model" label | Labels on AI-generated content |

**Contrast checks.** `#0B5E5E`, `#0F766E`, `#B91C1C`, `#1D4ED8` and `#475569` all pass AA for text on white. `#D97706` on white is only about 3.2:1, so use it for shapes, icons and large text, and use `#B45309` (about 5:1) for small amber text. Check every new pairing: 4.5:1 for text, 3:1 for icons and chart lines.

**Record glyphs.** These come from Figure 1. Use the same glyph in legends, filters, lists, notifications and the Bridge Pack, so a shape means the same thing everywhere.

| Record | Glyph | Colour |
|---|---|---|
| Prescription | Circle | `brand-700` |
| Lab report | Square | `accent-600` |
| Hospital stay | Diamond | `danger` |
| Vaccine or blood donation | Triangle | `info` |
| Linked records | Dashed arc | `muted` |
| Doctor visit *(suggested)* | Ring, a hollow circle, since visits lead to prescriptions | `brand-700` |
| Home vitals *(suggested)* | Small dots in a separate "vitals lane" under the main axis, so daily readings don't crowd the documents | `brand-700` at low opacity |

**Doel.** Turn the mascot into a clean SVG with a few poses: idle, listening, speaking, happy and concerned. Doel appears in onboarding, empty states, daily tips and the chat. If any artwork is made entirely by AI, it must carry a label or watermark (Rulebook 7.2).

### 5.3 Bangla typography rules

- Use a body line height of 1.6–1.75, because Bangla vowel signs and conjuncts need the room. Headings can use about 1.3.
- **Never letter-space Bangla text.** It breaks the headstroke (মাত্রা) that joins the letters. For the "wider spacing" setting (AX-11), increase word spacing and line height instead.
- Don't uppercase mixed-script text or fake bold weights; load the real font weights.
- Mark the language on every switch of script with `lang="bn"` or `lang="en"` (WCAG 3.1.2), so screen readers pronounce words correctly.
- Show Bangla digits and dates in the Bangla interface through `Intl` (`bn-BD`), for example ১২ মার্চ ২০২৬ and ৳২৫০.
- Show medicine brand names and strengths exactly as printed on the box (Seclo 20), with the plain-Bangla explanation beside them. People match the box in their hand.
- Set the base size to 16 px (18 px in Simple Mode) and size everything in `rem`, so the 200% text setting (AX-03) scales the whole layout. Test every screen at 200%.
- Use tabular numerals for doses, lab values and prices.

### 5.4 Layout, navigation and modes

- **Mobile first.** Design for a 360 × 800 Android phone first; 75.1% of households have a smartphone. On phones, use a bottom navigation bar: Home, Timeline, ➕ Add, Family and Doel. On desktop, use a left rail and split views.
- **Every hover has a touch equivalent.** On a phone, tapping a node opens its summary in a small sheet, and "Open record" goes to the full view (TL-09, TL-10).
- **The timeline** runs horizontally on desktop, as in Figure 1, and as a vertical spine on phones. Both have year and month zoom, buttons as well as dragging (WCAG 2.5.7), and arrow-key navigation between nodes.
- **List view.** Every visual (timeline, charts, map) can switch to the same data as an accessible list or table.
- **Simple Mode (AX-05).** The navigation becomes four large tiles: *Today's medicines*, *Listen to my prescription*, *Call my family* and *Emergency*. Each screen has one action, targets are 64 px, and read-aloud is on by default.
- **Focus Mode (AX-10).** Hides the navigation and side panels so only the current task is left, with one "Exit focus" button.
- **Help stays in one place.** The Listen button and Doel sit in the same place on every screen (WCAG 3.2.6).

### 5.5 Signature moments

These are the interactions judges will remember. Give them extra care, because they carry the demo.

| # | Moment | Screen | What the user sees | Build notes | IDs |
|---|---|---|---|---|---|
| 1 | **Paper → node** | Add record | The photo appears as a paper card and a scan line sweeps across it. The fields it finds lift off and snap into a structured card, which shrinks into a node and flies onto the timeline. | A shared-element animation. Each stage follows a real pipeline status, never a fake timer. | TL-02–03, PL-01–05 |
| 2 | **The living timeline** | Timeline | Shape-coded nodes, with dashed arcs drawing in between linked records. Hover or tap for a summary; click for the scan beside the details. Selecting a node lights up its whole illness story and dims everything else. | SVG with d3 scales; animated dashed strokes; zoom by buttons, wheel and pinch | TL-06–10 |
| 3 | **"Registry verified"** | Record detail | *Seclo 20 → omeprazole 20 mg* appears with a check mark that stamps in. Tapping it shows the DGDA registry entry. | This is your clearest evidence of AI grounding | TL-11, PL-03 |
| 4 | **Read-along explainer** | Explainer | Bangla audio plays and each sentence lights up as it is read. The picture schedule shows sun, midday-sun and moon icons with tablet counts, and every fact has a small source chip. | Sentence-level highlighting works with any TTS; go word-level only if the provider returns timings. | EX-01–05 |
| 5 | **The tick** | Today | A big round tick button with a springy check mark and a short vibration on Android. The weekly ring fills, and a gentle banner appears when a course is about to run out. | Update the screen at once, before the server confirms; ticks made offline sync later. | MED-04–06 |
| 6 | **Live family pulse** | Family dashboard | Abba ticks on his phone, and Rima's card updates within a second with a soft pulse. A missed dose turns the card red and shows a "Call Abba" button. | Supabase Realtime | FC-02–03 |
| 7 | **Blood in a minute** | Blood request | Four big steps (group, units, hospital, time) with a visible timer. A radar sweep runs while matching, ranked donor cards fan in, and a provenance card flips open. | The timer proves "under a minute" | BB-03–07 |
| 8 | **Doel comes alive** | Doel | Doel blinks while idle, leans in while listening (with a live microphone waveform) and moves its beak while speaking. A warning sign switches the whole screen to a calm emergency card with the nearest emergency department and a one-tap 999 call. | SVG states animated with CSS or Motion. Fixed rules trigger the emergency card, not the model. | DL-01–09 |
| 9 | **The app reshapes itself** | Accessibility panel | Each toggle restyles the whole app at once, with a before-and-after preview card. Simple Mode turns the home screen into four big tiles. | Tokens plus `data-*` attributes on `<html>`; no reload | AX-01–18 |
| 10 | **Teaspoons don't lie** | Nutrition Corner | Picking a burger, fries and a soft drink drops sugar teaspoons into a glass and fills a salt meter against WHO's 5 g line. A local swap slides in beside it. | Numbers come from the food composition table | NC-02–03 |
| 11 | **Lock-screen wallpaper** | Emergency card | One tap makes a lock-screen wallpaper with the QR code and blood group, plus a printable wallet card. | Canvas export and print CSS | EC-01–02 |
| 12 | **Why this flag?** | Any flag | A sheet shows the exact rule row, the value that triggered it and its source: the registry, a reference range or a rule table. | Needed for demo step 8 | SUP-06, PL-14 |

### 5.6 Motion

- **Durations:** 120 ms for small feedback, 200 ms for standard transitions, 320 ms for panels, and 600–900 ms only for signature moments.
- **Easing:** ease-out for things entering, ease-in for things leaving, and springs for nodes and ticks.
- **Reduced motion:** respect both `prefers-reduced-motion` and the in-app setting (AX-12). Replace movement with fades and never animate layout.
- **Pause controls:** nothing moves for more than five seconds without a way to pause it (WCAG 2.2.2), including Doel's idle animation.
- **Page transitions:** use the View Transitions API between routes where the browser supports it.

### 5.7 Accessibility to WCAG 2.2 AA (AX-15)

Beyond the basics of contrast, labels and focus order, these criteria matter most for MediBridge.

| WCAG criterion | What it means here |
|---|---|
| 1.4.1 Use of Color | A shape and a label on every colour-coded element (AX-02) |
| 1.4.4 Resize Text and 1.4.10 Reflow | 200% text and a 320 px width, with nothing lost and no sideways scrolling (AX-03) |
| 1.4.11 Non-text Contrast | Node glyphs, chart lines and focus rings at 3:1 or better |
| 2.2.2 Pause, Stop, Hide | Doel's idle animation and the focus sounds can be paused |
| 2.4.11 Focus Not Obscured | Sticky bars and sheets never cover the focused element |
| 2.5.7 Dragging Movements | Timeline pan and zoom, and the map, have button alternatives |
| 2.5.8 Target Size | At least 24 × 24 px everywhere; 48 px by default; 64 px in Simple Mode |
| 3.1.2 Language of Parts | A `lang` attribute on every switch between Bangla and English |
| 3.2.6 Consistent Help | Doel and the Listen button in the same place on every screen |
| 3.3.7 Redundant Entry | Never ask for the same thing twice; for example, a blood request pre-fills the group from the profile |
| 3.3.8 Accessible Authentication | No puzzles; allow pasting and password managers; offer a magic link or a one-time code |

**Themes (AX-01, AX-04).** Make one colour-safe theme per type of colour blindness:

- **Red-green safe** (protanopia and deuteranopia), built on blue and orange contrast.
- **Blue-yellow safe** (tritanopia).
- **Monochrome**, for no colour vision, relying entirely on shape, pattern and lightness.

Add a **high-contrast** theme at 7:1 and, optionally, a dark theme.

**Test matrix.** Run each of these:

- axe and Lighthouse on every page
- a full pass using only the keyboard
- NVDA with Chrome on Windows, and TalkBack with Chrome on Android
- Chrome DevTools' colour-vision emulation for each theme
- 200% text, reduced motion and Simple Mode, ideally tried by a real older user

### 5.8 Content, tone and states

The voice is calm, kind and unhurried (§3.9). Write one idea per sentence, avoid frightening words, and give every number its meaning.

| Instead of | Write |
|---|---|
| "Adherence 86%" | এই সপ্তাহে ১৪টি ডোজের মধ্যে ১২টি নিয়েছেন। *(You took 12 of 14 doses this week.)* |
| "HbA1c 8.1% (H)" | HbA1c ৮.১% — লক্ষ্যমাত্রার চেয়ে বেশি। *(Above the target.)* |
| "1+0+1 after meals" | সকালে ১টি, রাতে ১টি — খাবারের পরে। *(One in the morning, one at night, after food.)* |
| Doel, when asked to change a dose | আমি রোগ নির্ণয় করি না, ওষুধের মাত্রাও বদলাই না। এ বিষয়ে আপনার ডাক্তারের সাথে কথা বলুন। |
| Doel, on a warning sign | এখনই ডাক্তার দেখান। জরুরি সাহায্যের জন্য ৯৯৯-এ ফোন করুন। |

Have a native Bangla speaker check every string, and ask the physician adviser to check the medical wording.

**Design every state, not just the happy path:**

- **Loading:** skeletons shaped like the real content, and the pipeline stages during uploads.
- **Empty:** Doel with one clear next action.
- **Error:** plain Bangla and a retry button.
- **Offline:** a banner, with cached records still showing.
- **Low confidence:** when OCR is unsure, highlight the fields for the person to confirm.
- **Success:** a small, quick celebration.

**Disclaimers are designed, not buried.** Show a short "Information, not medical advice" line under every explanation and in Doel's chat (SP-01, SP-04).

### 5.9 Performance, PWA and offline

- **Budgets:**
  - largest contentful paint under 2.5 s on a mid-range Android phone over 4G
  - initial JavaScript under about 200 KB gzipped
  - layout shift under 0.1
  - animations at 60 fps
- **Code splitting by route:** the map, charts, Doel and Nutrition Corner load only when opened.
- **Uploads:** compress photos in the browser before uploading, to about 1600 px on the longest side. That is faster on weak connections and cheaper to process.
- **Fonts:** subset them to Bangla and Latin, and preload only the body weight.
- **Offline:** cache the app shell and the person's own records (AX-17). Queue ticks made offline and sync them later, and show an offline banner.
- **Install:** add a custom install prompt, a teal theme colour, a Doel app icon and a splash screen.
- **iPhones:** web push works only after the app is added to the Home Screen (iOS 16.4 and later). Show reminders on Android Chrome in the demo; the SMS fallback covers the rest.

### 5.10 Built for the demo

- **Persona switcher** (Rima, Abdul Karim, Shahed, Nabila), so judges can see each person's view in one click.
- **Guided tour** that walks the eight demo steps with a small step counter. It matters most in Round 1, when judges click through alone.
- **Demo clock.** A control only the presenter can see moves the app's clock forward, for example to 9:30 PM, so the missed-dose alert in step 4 fires live without waiting.
- **"Prototype · sample data" ribbon** on the Round 1 mock-up and a "Demo data" label in the build. The proposal itself insists on this honesty (§13).
- **Reset demo** button that restores the seed family in one tap.
- **Finishing touches:** a social preview image and a Doel favicon, so the link looks finished when pasted into a chat.

### 5.11 UI definition of done (every screen, every pull request)

- [ ] Bangla and English strings, checked by a native speaker
- [ ] Layouts at 360 px (mobile) and 1440 px (desktop)
- [ ] Loading, empty, error and offline states
- [ ] Works with the keyboard alone; focus is visible; screen-reader labels are set
- [ ] axe reports zero violations; Lighthouse accessibility score is 100
- [ ] Works at 200% text, in Simple Mode, in all three colour-safe themes and high contrast, and with reduced motion
- [ ] Uses design tokens only, with no raw hex values or one-off spacing
- [ ] No dead buttons; anything unfinished is hidden behind a feature flag
- [ ] Passed the daily 10-minute UI review

---

## 6. Screen inventory

The five Round 1 screens are in **bold**. "Day" is the build day when the screen gets real data or is first built (see Phase 3).

| Route | Screen | Feature IDs | Round 1 | Day |
|---|---|---|---|---|
| `/` | Landing: tagline, animated mini timeline, the three bridges, how it works, pricing, SDGs, "Try the demo" | — | Yes | Polish on D10 |
| `/onboarding` | Language, then accessibility quick setup, then profile basics, then family | SUP-01–02, AX | Simulated | D1 |
| `/home` | Today: doses to tick, gentle reminders, Doel's tip, upcoming visits and refills | MED-04–08, HR-07, DL-02 | Yes | D6 |
| `/add` | Add record: upload or guided form, pipeline stages, review and confirm | TL-01–04, PL-01–05 | Simulated | D2–3 |
| `/timeline` | **Health timeline**, with filters, story mode and list view | TL-05–10, TL-13 | **Screen 1** | D4 |
| `/records/:id` | Record detail: scan beside structured details, registry chips, flags, safety warnings | TL-10–12, MED-09–10, SUP-06 | Yes | D3–4 |
| `/records/:id/explain` | **Plain-Bangla explainer**, with read-along and picture schedule | EX-01–06 | **Screen 2** | D5 |
| `/medicines` | Active courses, schedules, reminder switches, adherence | MED-01–08 | — | D6 |
| `/trends` | Lab and vitals trends; log a reading | TL-13, VL-01–03 | — | D4 |
| `/family` | **Family dashboard**: members, roles, live doses, alerts | FC-01–07, HR-01 | **Screen 3** | D6 |
| `/family/:id` | Member view: pair a device, release the profile, vaccination tracker | SUP-04, FC-05, VX-01–02 | — | D6–7 |
| `/blood` | Blood Bridge home: my blood group (verified or not), donor status, eligibility countdown, donations | BB-01–02, BB-08–09, SUP-08 | — | D7 |
| `/blood/request` | **Blood request**: request flow, ranked donors, provenance cards | BB-03–07, BB-10–11 | **Screen 4** | D7 |
| `/care` | Care Finder: map and list, specialty filters, suggestions from records | CF-01–06 | — | D8 |
| `/doel` | Doel chat, with voice | DL-01–10 | — | D8 |
| `/learn` | Condition lessons | ED-01–03 | — | D8 |
| `/nutrition` | Food search, fast-food check, swaps, quiz, streak | NC-01–06 | — | D9 |
| `/bridge-pack` | Build, preview, print and share (QR code or expiring link) | BP-01–05 | — | D9 |
| `/follow-up` | Foreign discharge summary to a Bangla follow-up plan | FB-01–02 | — | D9 |
| `/emergency-card` | Card editor, wallpaper, wallet card, QR code | EC-01–03 | — | D9 |
| `/e/:token` | Public emergency view: what a first responder sees after scanning | EC-02 | — | D9 |
| `/share/:token` | Shared Bridge Pack, which expires | BP-04–05 | — | D9 |
| `/settings/accessibility` | **Accessibility panel**, also opened as a quick panel from every screen | AX-01–18 | **Screen 5** | D9 (saved to profile) |
| `/settings/privacy` | Sharing and consent; export as FHIR; delete | SP-05–10, SUP-09 | — | D7, D9 |
| `/settings/plan` | Plans, free-tier usage, checkout (sandbox) | PAY-01–04, SUP-10 | — | D9 |
| `/notifications` | Inbox of reminders and alerts | MED-03, FC-03 | — | D6 |
| `/rules` | "How MediBridge decides": the rule tables and their review status | PL-14, HR-05, SUP-06 | — | D3, D10 |
| `/impact` | SDG metrics from the demo data | IMP-01–03 | — | D10 |
| `/design` | *(Optional)* The design system: tokens, glyphs and components, for judges who look closely | — | Optional | Any time |

---

## 7. The phases

### Phase 0 — Kick-off and foundations · Mon 30 Nov – Tue 1 Dec

**Goal:** decisions made, the repository and design foundations in place, and interviews started.

**Decide** (proposal §13)

1. Add the team name and members to the cover, and agree the roles in section 3.
2. Settle the yearly price and the free tier.
3. Fix the Care Finder wording: "curated by hand; update agents are the next phase".

**Set up**

4. Register the team before **Fri 4 Dec**.
5. Create the public GitHub repository with an MIT or Apache-2.0 licence. From day one, give the README an "AI and third-party tools" section (Rulebook 7.1–7.2).
6. Put FEATURES.md and this plan in `docs/`, and create a project board with one issue per feature ID.

**Research** (this feeds the 25% for market research and the 30% for problem fit in Round 1)

7. Interview 5–10 families, pharmacists or carers. Ask:
   - How do you keep medical records today?
   - When was a record last lost, or a test repeated?
   - Who manages a parent's medicines?
   - Would you pay Tk 100 a month, or Tk 250 for the family?
   - What makes health apps hard for you?

   Collect quotes, and photos where people agree, for the deck.
8. Check Daktarbhai's current features, and whether the national health record lets outside apps connect.
9. Ask a doctor to review the hereditary and warning-sign rule tables.

**Design**

10. Hold a half-day design sprint: a moodboard, the principles in 5.1, a style tile (colours from 5.2, type, glyphs, Doel) and paper wireframes of the core flow.
11. Draw Doel as an SVG with a few poses.

**Scaffold the frontend (frontend code only)**

12. Set up Vite, React and TypeScript with Tailwind tokens, theme switching, i18n, fonts, routing, and lint and accessibility checks. Turn on preview deploys on Vercel or Netlify.
13. Write the mock data by hand: an invented family whose records match Figure 1. That means Abdul Karim's prescriptions, the 12 Mar 2026 lab report with HbA1c 8.1%, and the 2 Apr 2026 prescription. Add Rima, her daughter, and donors including Nabila.

**Exit:** a deployed shell where the theme switcher already restyles the page.

### Phase 1 — Round 1 mock-up, deck and video · Tue 1 Dec – Sat 5 Dec

**Goal:** a deployed, clickable and polished frontend-only prototype that walks the core user flow, plus the deck and the video.

**Rules for this phase**

- Frontend code and mock data only: no backend, database, external API or AI code.
- Use a stylised SVG map instead of live map tiles.
- Use human-recorded Bangla audio instead of TTS; it also sounds more natural.

**The click path judges will follow**

```mermaid
flowchart LR
    L["Landing"] --> H["Home"] --> A["Add record (simulated)"] --> T["1 · Timeline"] --> X["2 · Explainer"] --> F["3 · Family dashboard"] --> B["4 · Blood request"] --> AX["5 · Accessibility panel"]
```

**Build**

1. **Core components:** buttons, cards, chips, record glyphs, bottom navigation, sheets, dialogs, toasts, the tick button, the audio player and empty states.
2. **Landing page.** It is the judges' first impression.
3. **The core flow**, linked by the guided tour. It runs from "Try as Rima" to Home, then a simulated "paper → node" upload, then the five screens in order.
4. **Screen 1 · Timeline.** Abba's timeline as in Figure 1, with hover and tap summaries, the scan beside the details on click, the registry chip and the sugar trend.
5. **Screen 2 · Explainer.** Plain-Bangla text, read-along audio, the picture schedule, questions for the doctor and the disclaimer.
6. **Screen 3 · Family dashboard.** Father and daughter, with ticked and missed doses, the missed-dose alert, the gentle hereditary reminder, role chips and the daughter's next vaccine.
7. **Screen 4 · Blood request.** Four steps with a timer, the matching animation, three ranked donors, a provenance card and the safety note.
8. **Screen 5 · Accessibility panel, fully working.** It is all frontend, so build all of it now:
   - colour-safe themes and high contrast
   - text size up to 200%, and Simple Mode
   - the dyslexia font and spacing, and reduced motion
   - Focus Mode and focus sounds. Generate the noise in the browser and use a CC0 rain recording, credited in the README.
   - read-aloud
9. **Demo extras:** the persona switcher, the sample-data ribbon, the social preview and the favicon.
10. **QA:** test on real Android phones, run axe and Lighthouse, and do a keyboard-only pass.

**Pitch deck** (up to 7 pages, PDF on Google Drive). One slide per scoring area:

1. **The problem in Bangladesh**, using the §2 numbers. *Problem and solution fit, 30%.*
2. **MediBridge**: the three bridges and a timeline screenshot. *30%.*
3. **How it works**: the five-step grounded pipeline and the architecture, showing it is not a wrapper. *Technical feasibility, 15%.*
4. **Users and market**: personas, market numbers, competition and interview quotes. *Market research, 25%.*
5. **Business model**: plans, the free tier, unit economics (about Tk 50 to serve a family of four, about 80% gross margin) and how families will find it. *Business model, 20%.*
6. **SDG 3.8, 3.4 and 10.2**, with the metrics from §8. *SDG, 10%.*
7. **The 10-day build plan, roadmap and team**, with links to the mock-up.

**Video** (at most 3:00, public or unlisted on YouTube). The rulebook fixes the timing:

| Time | Content |
|---|---|
| 0:00–0:30 | Team name, product name and the main problem |
| 0:30–2:25 | How it works: screen-record Rima's journey through the mock-up, then the pipeline and architecture slides |
| 2:25–2:45 | SDG targets 3.8, 3.4 and 10.2, and how you will measure them |
| 2:45–3:00 | Launch and growth: QR codes at the point of paper, partners, and the children who pay |

**Submit by Sat 5 Dec.** Aim for midday, not midnight. Open all four links in a private browser window to confirm they are public, then tag the repository `round-1`.

**Suggested days**

| Day | Focus |
|---|---|
| Tue 1 Dec | Tokens, core components, mock data, landing-page skeleton |
| Wed 2 Dec | Timeline and record detail; family dashboard |
| Thu 3 Dec | Explainer and blood request; first draft of the deck |
| Fri 4 Dec | Accessibility panel, core-flow links and the guided tour. **Register the team.** Record the Bangla voice clips and write the video script. |
| Sat 5 Dec | Polish and QA; record and edit the video; finish the deck; **submit** |

**Exit:** all four links are public and live, the core flow clicks through end to end on a phone, and axe finds no violations on the five screens.

### Phase 2 — Design everything, code nothing · Sun 6 Dec – Fri 11 Dec, 11:59 AM

**Goal:** start the build with every screen designed, every rule written and every dataset in hand, so the 10 days go on building instead of deciding.

1. **Code freeze.** Only documentation goes into the repository until 11 Dec at 12:00 PM.
2. **High-fidelity Figma designs** for every screen in section 6 that the mock-up doesn't have. Cover both languages, mobile and desktop, Simple Mode, and every state in 5.8. Build a Figma prototype of the eight-minute demo path.
3. **Content pack**, in a shared document or sheet rather than in code:
   - every Bangla UI string
   - explainer templates
   - Doel's fixed messages for refusals and emergency hand-over
   - first lessons for the demo conditions: diabetes, high blood pressure, thalassaemia carrier status and kidney health
   - fast-food items and their local swaps
4. **Rule tables for the physician**, in a shared sheet:
   - the hereditary rules (HR-05)
   - warning signs (DL-08), such as chest pain and the threshold for very high sugar
   - lab reference ranges
   - the dose-pattern grammar: 1+0+1, 1+1+1, 0+0+1, half tablets, before or after food, and course length
   - donor eligibility intervals and blood-group compatibility
   - which flag routes to which specialty
   - the national immunisation schedule
5. **Collect the data.** Download and read it only; write no import scripts yet:
   - the DGDA registry from the DGHS FHIR server
   - the Mendeley medicines dataset
   - the Food Composition Table for Bangladesh
   - DGHS facility-registry entries for one pilot area, chosen to match the demo story

   Check doctor lists against hospital websites by hand and note the date of each check (CF-03, CF-04).
6. **Create accounts and keys** (no code):
   - Supabase, in the nearest region (Mumbai or Singapore)
   - Google AI Studio, and the chosen TTS provider
   - the SSLCommerz sandbox and sms.net.bd
   - Vercel or Netlify

   Confirm the payment gateway's fee (§13).
7. **Plan the data model and APIs on a whiteboard.** Don't commit schema files until 11 Dec.
8. **Wed 9 Dec, 12:00 PM.** If you are in the Top 50, pay the finalist fee by bKash or bank transfer straight away. Then submit the confirmation form with the transaction ID and a screenshot of the receipt. Only the first 40 teams to confirm get build slots. The fee is Tk 1,500 for two members, Tk 2,000 for three and Tk 2,500 for four.
9. **Build backlog.** Write one GitHub issue per feature ID, with acceptance criteria and its build day from Phase 3.
10. **Rehearse** the eight-minute demo on the Figma prototype.

**Exit:** every screen is designed, the rule tables are with the physician, the data is downloaded, the backlog is ready and the finalist slot is confirmed.

### Phase 3 — The 10-day build · Fri 11 Dec 12:00 PM – Sun 20 Dec 11:59 PM

**Order of work:** first the core path, working end to end on live data; then the working modules on seeded data; then the light modules (§10).

**Every day:**

- Every coder commits from their own GitHub account. The rule is at least 8 of the 10 days; aim for all 10, with small commits and no bulk pushes.
- Deploy to staging every evening.
- Hold a 10-minute UI review against 5.11.
- Run that day's demo step on a real phone.

| Day | Date | Track A: data, rules and AI | Track B: frontend and UI | Demo check at the end of the day |
|---|---|---|---|---|
| 1 | Fri 11 Dec (from noon) | Supabase schema with row-level security for family roles; auth; storage; dependent profiles; import the DGDA registry and the Mendeley dataset with fuzzy search | Switch `DataSource` from mock to Supabase for auth and profiles; sign-up, sign-in, onboarding and profile basics | Rima signs up and adds her father and daughter (step 1) |
| 2 | Sat 12 Dec | Upload, then extraction (Gemini multimodal or Google Vision), then a structured record in a FHIR-shaped format; job-status updates | Add-record flow on real data: upload, live pipeline stages, review and confirm; guided form with registry autocomplete for handwriting | A printed prescription becomes a structured record |
| 3 | Sun 13 Dec | Brand → generic → strength matching; lab reference ranges; dose parser; duplicate-medicine and allergy checks | "Registry verified" chips; flags with "Why this flag?"; safety warning banners; the `/rules` page | *Seclo 20 → omeprazole 20 mg, registry verified*, and a warning for Napa with Ace |
| 4 | Mon 14 Dec | Record linking (a lab report to the prescription it led to); trend series from lab results and home vitals | Timeline on real data (hover, click, scan beside details, story mode); trend chart; vitals entry | Step 2: two nodes, hover summary and sugar trend |
| 5 | Tue 15 Dec | Explainer written only from structured facts, with a source for each fact and a cite-or-decline check; cached TTS; questions for the doctor | Explainer with read-along highlighting, picture schedule and source chips | Step 3: the prescription read aloud in Bangla |
| 6 | Wed 16 Dec | Dose schedules; web push with SMS fallback; cron jobs for reminders and missed doses (with a grace period); adherence score; course run-out; visit and refill reminders; device pairing; the vaccination schedule | Today's tick list; live family dashboard with Realtime; notification inbox; "Set up Abba's phone" pairing by QR code; vaccination tracker; the demo clock | Step 4: Abba ticks on the second phone, Rima sees it, and a missed evening dose alerts her |
| 7 | Thu 17 Dec | Hereditary rules with consent; profile release; donor matching (compatibility, distance, eligibility, reliability); provenance card; donation nodes; eligible-again reminders | Consent toggles; hereditary reminder card; release flow; live blood request and provenance cards; donor home | Steps 5 and 6 |
| 8 | Fri 18 Dec | Care Finder: load the curated directory with sources and dates; specialty routing. Doel: answers from the person's records and from Care Finder, fixed warning-sign rules, refusals, daily tips, speech in and out. Condition lessons. | Map and list with specialty filters and sponsored labels; Doel chat with animated states and voice; lessons | Step 7: Doel suggests nearby diabetes clinics on the map |
| 9 | Sat 19 Dec | Payment sandbox (bKash, Nagad, card) and the free-tier limit; nutrition data; public emergency-card link; Bridge Pack with generic names and expiring links; follow-up bridge; FHIR export and account deletion | Accessibility settings saved to the profile, plus a final accessibility audit; Nutrition Corner; emergency card and wallpaper; Bridge Pack print and share; plans and checkout; offline caching | Step 8, with every light module reachable and complete |
| 10 | Sun 20 Dec (until 11:59 PM) | Seed script for the demo family; end-to-end tests of the core path; README listing every AI tool, API and open-source tool; measured cost per document | Polish pass on every screen; empty and error states; Lighthouse and axe; the `/impact` page; record the backup video | The full eight-minute demo runs twice in a row without a hitch |

**If you fall behind, cut from this list in order, starting at the top.** Never cut the core path.

1. The agent stretch goal (CF-08)
2. The follow-up bridge
3. Quizzes and streaks
4. Depth in the condition lessons
5. Bridge Pack sharing options
6. The dark theme

Hide anything unfinished behind a feature flag. Never show a dead button.

**Stretch goal, only if Day 9 ends with everything working:** one directory-update agent that reads three to five hospital websites and proposes changes for a person to approve (CF-08). It is strong evidence for the AI-integration score.

**Throughout the build:** log tokens and cost for every pipeline run, so the Demo Day business pitch uses measured numbers rather than the proposal's estimates (§13).

### Phase 4 — Demo Day · Mon 21 Dec, BRAC University, Merul Badda

**Before you arrive**

1. Freeze features on the night of Sun 20 Dec and tag the release `v1.0-demo`.
2. Pack two charged Android phones (Rima's and Abba's), a laptop, your own mobile hotspot, power banks and the backup video saved locally.
3. At least two registered members must be there in person, or the team is disqualified.

**10:00 AM – 12:30 PM:** integration and UI polish only, with no new features. Run the demo twice, then reset the seed data.

**2:00 PM:** code freeze.

**The eight-minute demo** (proposal §10), with the features each step proves:

| Step | What happens | Feature IDs |
|---|---|---|
| 1 | Rima signs up and adds her father and daughter as dependents | SUP-01, FC-01 |
| 2 | She uploads her father's prescription and a lab report. Two nodes appear; hover shows the summary; click shows *"Seclo 20 → omeprazole 20 mg, registry verified"* and his sugar trend. | TL-02–13, PL-01–05 |
| 3 | The explainer reads the prescription aloud in Bangla with the picture schedule | EX-01–03 |
| 4 | Reminders go on. Her father ticks his morning dose on a second phone, and a missed evening dose alerts Rima. Use the demo clock here. | MED-01–04, FC-02–03, SUP-04 |
| 5 | Rima's own profile shows a gentle reminder: a parent has diabetes, consider a sugar check | HR-02–07 |
| 6 | A blood request finds three eligible donors with provenance cards | BB-03–07 |
| 7 | Doel suggests nearby diabetes clinics on the map | DL-06, CF-01–02 |
| 8 | The accessibility panel switches to large text and a colour-safe theme, then "Why this flag?" shows the rule table behind one flag | AX-18, SUP-06 |

Ending on step 8 proves the UI and the AI depth in a single move.

**Your 20-minute slot**

| Minutes | What | Notes |
|---|---|---|
| 8 | Live demo | About a minute per step; practise with a timer. One member narrates Rima's story while another drives the phones. |
| 5 | Business model and market (30% of the score) | Pricing, free tier, measured cost per family, margin, first-year target, channels, later revenue |
| 5 | Judges' questions | Prepare answers on the risks in §11: wrong explanations, privacy, handwriting, the government e-health card, "another blood app", willingness to pay and the Bangla voice accent |
| 2 | Changeover | — |

### Phase 5 — After the hackathon (proposal §12)

| When | Milestones |
|---|---|
| Jan–Mar 2027 | Pilot with one diagnostic centre and one university blood club; physician review of all rule tables; Android app |
| Apr–Sep 2027 | Directory update agents; link to the national health record; QR onboarding at pharmacies and diagnostic centres; employer plans |
| Later | Drug-interaction checks; insurer partnerships; more languages; handwritten medicine-name recogniser |

---

## 8. Features the proposal's day plan left out

The proposal says every feature is built at one of three depths, but these features appear in neither its depth table nor its day-by-day plan. This plan places them as follows.

| Feature | IDs | Build day | Depth |
|---|---|---|---|
| Medicine safety checks | MED-09–10 | Day 3, since they need brand → generic matching | Working |
| "Why this flag?" and the rules page | SUP-06, PL-14 | Day 3, since demo step 8 needs them | Core |
| Vitals log | VL-01–03 | Day 4, with the trend charts | Light |
| Visit and refill reminders | MED-07–08 | Day 6, with the other reminders | Light |
| Child vaccination tracker | VX-01–02 | Day 6, with dependents. Also shown on the Round 1 family dashboard. | Light |
| A dependent's own phone | SUP-04 | Day 6, since demo step 4 needs it | Core |
| Follow-up bridge | FB-01–02 | Day 9, reusing the pipeline | Light |
| FHIR export, export and delete | SP-07, SP-08, SP-10 | Day 9 | Light |
| Offline records and the installable app | AX-16–17 | Day 9 | Working |
| Quizzes and streaks | NC-05–06 | Day 9 | Light |
| Impact metrics | IMP-01–03 | Day 10, from event counts | Light |

---

## 9. Build risks

These add frontend and demo risks to the proposal's §11.

| Risk | Response |
|---|---|
| The Bangla TTS voice sounds unnatural | Use human-recorded audio in Round 1. In the build, disclose the accent (EX-06), keep text and pictures as the main channel, and cache audio. |
| The language model is slow or rate-limited during the live demo | Show the real pipeline stages, pre-process the demo documents, cache explanations and keep a recorded fallback |
| Venue Wi-Fi fails | Bring your own hotspot; rely on the offline PWA; keep the backup video ready |
| Web push is limited on iPhones | Demo on Android; use the SMS fallback and the in-app inbox |
| Handwriting can't be read | Use assisted entry with registry suggestions (TL-04), and demo with a printed prescription |
| Four people build in four different styles | Use design tokens and shared components only; hold the daily UI review; keep one design owner |
| The team accidentally breaks a code rule | Keep the code freeze from 6 to 11 Dec; make small daily commits; keep the README disclosures current |
| Scope grows | Build the core path first; follow the cut list; use feature flags |
| The demo waits on real time | Use the demo clock and the reset button (5.10) |

---

## 10. Compliance checklist

- [ ] Team registered by Fri 4 Dec, with 2–4 undergraduates including at least one STEM student
- [ ] Repository public, created on or after 25 Nov, with an MIT or Apache-2.0 licence
- [ ] Until 11 Dec at 12:00 PM, only the Round 1 mock-up and docs in the repository, and no code written between 6 and 11 Dec
- [ ] Deck PDF of at most 7 pages, set to "Anyone with the link can view"; video at most 3:00, following the rulebook's timing
- [ ] Finalist fee paid and form submitted as soon as results come out on 9 Dec
- [ ] Commits on at least 8 of the 10 build days, every coder from their own account, and no bulk uploads
- [ ] README lists every AI tool used for code, data, audio or docs (including coding assistants), every outside API and every open-source tool
- [ ] Every image or video made entirely by AI is labelled or watermarked
- [ ] The demo uses invented patients only (SP-11)
- [ ] At least two members at BRAC University on 21 Dec, and the 2:00 PM code freeze respected

---

## 11. Data sources and links

All of these come from the proposal.

| What | Link |
|---|---|
| DGDA registered drugs (DGHS FHIR server) | https://fhir.dghs.gov.bd/core/ValueSet-dgda-registered-drugs.html |
| Bangladeshi medicines dataset, CC-BY (Mendeley) | https://data.mendeley.com/datasets/zhtvkny53n |
| DGHS facility registry | https://facilityregistry.dghs.gov.bd/ |
| Shareable Health Record (DGHS) | https://info.shr.dghs.gov.bd/about |
| Food Composition Table for Bangladesh (FAO INFOODS) | https://www.fao.org/infoods/infoods/tables-and-databases/asia/en/ |
| Bangla speech recognition model | https://huggingface.co/mozilla-ai/whisper-large-v3-turbo-bn |
| Handwritten prescriptions: 78 medicine classes | https://data.mendeley.com/datasets/zjjtptvn6f |
| Handwritten prescriptions: RxHandBD | https://data.mendeley.com/datasets/dsb5r6vskg |
| Gemini pricing | https://aistudio.google.com/docs/pricing |
| SMS pricing (sms.net.bd) | https://sms.net.bd/Pricing |
| Aethermind 2026 Official Rulebook | https://media.aethermind.bracucc.org/Aethermind%202026%20Official%20Rulebook.pdf |
| Judging notes cited in the proposal (JetBrains) | https://blog.jetbrains.com/ai/2026/06/how-to-win-a-hackathon-notes-from-the-judging-table/ |
