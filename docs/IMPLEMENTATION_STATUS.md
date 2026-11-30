# MediBridge — Implementation Status

Tracks progress against the [implementation plan](IMPLEMENTATION_PLAN.md). Feature IDs refer to the [feature list](FEATURES.md). This file is updated with every change pushed to the repository.

| | |
|---|---|
| **Last updated** | Tue 1 Dec 2026 |
| **Current phase** | Phase 1: Round 1 mock-up, deck and video (due **Sat 5 Dec**) |
| **Live mock-up** | Not deployed yet (connect the repo to Vercel or Netlify with root directory `web`) |
| **Code rule in force** | Frontend mock-up and docs only until 11 Dec, 12:00 PM ([plan §1](IMPLEMENTATION_PLAN.md#1-rules-and-dates-that-shape-the-plan)) |

**Legend:** ✅ done · 🚧 in progress · ⏳ not started · 👥 team task (not code)

### Next up (in order)

1. Screen 4 · Blood request: four steps against a timer, ranked donors, provenance cards
2. Screen 5 · Accessibility panel: the full page, including focus sounds and read-aloud
3. The simulated "paper → node" upload; the guided tour and persona switcher
4. Deploy (connect the repo to Vercel or Netlify with root directory `web`) and run QA on real Android phones

---

## Phase 0 — Kick-off and foundations

| # | Step | Status | Notes |
|---|---|---|---|
| 1 | Team name and members on the cover; agree roles | 👥 | |
| 2 | Decide the yearly price and the free tier | 👥 | |
| 3 | Agree the Care Finder wording | 👥 | "Curated by hand; update agents are the next phase" |
| 4 | Register the team | 👥 | **Deadline Fri 4 Dec** |
| 5 | Public repository, MIT licence, README with an AI and tools section | ✅ | |
| 6 | Docs in `docs/`; project board with one issue per feature ID | 🚧 | Docs moved. The project board is still to create. |
| 7 | Interview 5–10 families, pharmacists or carers | 👥 | Feeds 25% + 30% of the Round 1 score |
| 8 | Check Daktarbhai and access to the national health record | 👥 | |
| 9 | Find a doctor to review the rule tables | 👥 | |
| 10 | Design sprint: principles, style tile, wireframes | ✅ | The style tile lives in code at `/design` (the Shetu design system). Paper or Figma wireframes are optional. |
| 11 | Doel as an SVG with poses | ✅ | Rebuilt from the proposal's own vector paths. Five poses: idle, listening, speaking, happy and concerned. |
| 12 | Frontend scaffold: Vite, React, TypeScript, tokens, themes, i18n, fonts, routing, lint | ✅ | Exit criterion met: the theme switcher restyles the whole page |
| 13 | Hand-written mock data for the invented family (matches Figure 1) | ✅ | Behind a `DataSource` interface, so Supabase can replace it on 11 Dec without touching screens |

## Phase 1 — Round 1 mock-up, deck and video

| # | Step | Status | Notes |
|---|---|---|---|
| 1 | Core components | 🚧 | Done: Button, Card, Chip, record glyphs, theme picker, text-size slider, language switch, settings switches, app shell, sheet, toasts, skeletons, avatars. Still to build: the tick button. The read-along player is done (Screen 2). |
| 2 | Landing page | ✅ | Redesigned: hero with a live product stage, feature marquee, five interactive "bridge" cards, an auto-playing "how it works", an accessibility playground, impact numbers and a closing call to action. Approved by the team on 30 Nov; its look is now the app-wide design language |
| 3 | Core flow and guided tour | 🚧 | Home (Today) is built. The four screens still to come show a temporary "on its way" page until they land. |
| 4 | Screen 1 · Timeline | ✅ | TL-05–13, plus the record detail page with the original "scan" (TL-10, TL-11) |
| 5 | Screen 2 · Explainer | ✅ | EX-01–06 at `/records/:id/explain`, for every prescription and lab report. Recorded human voice clips still to come from the team |
| 6 | Screen 3 · Family dashboard | ✅ | FC-01–07, HR-07 at `/family`. FC-05 (release) shown as Light, as planned |
| 7 | Screen 4 · Blood request | ⏳ | BB-03–11 |
| 8 | Screen 5 · Accessibility panel | 🚧 | The controls exist and already work (themes, text size, Simple Mode, dyslexia, motion). The panel screen itself is still to build. |
| 9 | Demo extras: persona switcher, sample-data ribbon, social preview, favicon | 🚧 | Favicon and the "Prototype · sample data" ribbon done |
| 10 | QA on Android phones, axe, Lighthouse, keyboard-only pass | 🚧 | Automated checks run on every change (see below) |
| — | Pitch deck: up to 7 pages, PDF on Google Drive | 👥 | |
| — | Video: at most 3:00, on YouTube, following the rulebook timing | 👥 | |
| — | Record the Bangla voice clips for the explainer | 👥 | Human voice, not TTS |
| — | Submit the four public links | 👥 | **Sat 5 Dec** |

---

## What is built so far

**Design system (Shetu)**
- Colour tokens taken from the proposal PDF. Components can only use tokens; Tailwind's default palette is switched off.
- Six themes (AX-01, AX-04): MediBridge, Dark, High contrast, Red–green safe, Blue–yellow safe and Monochrome. The two colour-safe palettes were chosen by simulating colour blindness, keeping record colours at least ΔE₀₀ ≈ 35 apart.
- Record glyphs from Figure 1 (TL-07): circle, square, diamond, triangle and the dashed linked-record arc, plus a suggested ring for doctor visits. In Monochrome they differ by fill style as well as shape (AX-02).
- Text size from 100% to 200% (AX-03). Text is sized in rem and spacing in px, so layouts still fit a 320px phone at 200%. Large headings grow a little less than body text.
- Simple Mode sizing (AX-05), dyslexia-friendly spacing with OpenDyslexic for English text (AX-11), and reduced motion that follows the device or the app setting (AX-12).
- Bangla-first i18n with typed keys: a missing English string fails the type check. Numbers and dates appear in Bangla digits (১২ মার্চ ২০২৬, ৳২৫০).
- Settings are saved on the device, and an inline script applies them before first paint, so there is no flash of the wrong theme.

**Doel, the companion**
- Built from the exact vector paths of the Doel artwork in the proposal, so it is the team's own art, not AI-generated imagery.
- Five poses: idle (blinks and bobs), listening (head tilt, sound coming in), speaking (beak moves, sound going out), happy (hop and tail wag) and concerned (brow and lowered head).
- Ambient motion stops within 5 seconds (WCAG 2.2.2). Doel is fully still when animation is reduced, and a light disc keeps the dark bird visible in every theme.

**The invented family (mock data)**
- **Abdul Karim (Abba), 68, Rangpur.** Seven records that reproduce Figure 1 exactly. The Feb 2024 hospital stay links to the Mar 2024 prescription, and the 12 Mar 2026 lab report (HbA1c 8.1%, above target; creatinine normal) links to the 2 Apr 2026 prescription. That prescription lists five Bangladeshi brands, each mapped to its generic name and strength (Seclo 20 → omeprazole 20 mg).
- **Rima, 34, Dhaka**, the account holder, and **Ayra**, her daughter. Ayra's vaccines follow the national EPI schedule; her MR dose 2 is always due 10 days from today.
- **Doses:** Abba's "1+0+1"-style schedule for this week gives 12 of 14 doses taken. Last night's dose was missed, which feeds the carer alert.
- **Blood Bridge:** a B+ request ranks exactly three eligible, verified donors (Tanvir, Nabila, Sharmin). An unverified donor ranks lower, a donor who gave 41 days ago shows "eligible again in 79 days", and an incompatible A+ donor is filtered out.
- All dates are relative to today, so the demo looks the same on any day.

**App shell**
- A skip link; the "Prototype · sample data" ribbon; and a sticky top bar with a language toggle, the Accessibility button and Rima's avatar.
- Phones get five labelled tabs with a raised Add button. Desktop gets a side rail with a large "Add a record" button.
- After every navigation, focus moves to the new content, for screen-reader and keyboard users.
- Focus Mode hides everything except the current screen and shows a "Turn off Focus Mode" button (AX-10).
- The Accessibility quick panel (AX-18) opens as a sheet from every screen, with text size, theme, Simple Mode, dyslexia text, Focus Mode, animation and language.

**Landing page (`/`)**
- Visual language: editorial serif headlines (Instrument Serif for English, Tiro Bangla for Bangla), Geist for body text, soft studio-light gradients with faint light rays and film grain, glass cards and dark pill buttons with an arrow in a circle.
- **Navigation:** a floating pill bar that turns to glass on scroll, with a sliding highlight on the section you are reading, a language toggle and "Try the demo". Phones get a full menu sheet.
- **Hero:** the headline reveals word by word. Below it, a product stage: Rima's phone showing the Home screen, surrounded by floating cards (Abba's timeline, a dose-taken notification, the HbA1c result in plain words, a B+ blood request) and Doel. The cards drift with the mouse in layers, and the stage straightens as it scrolls into view.
- **Feature marquee:** a dark strip of twelve features that pauses on hover.
- **Three bridges:** five live cards using the real mock data and rules.
  - Abba's timeline: pick a record (by mouse or arrow keys) to light its chain.
  - A "Report says / MediBridge says" toggle.
  - A picture schedule with "Mark night dose taken", which moves the weekly ring from 12/14 to 13/14.
  - The family circle.
  - A blood-group picker that re-ranks donors with the real 120-day rule.
- **How it works:** three steps that advance every six seconds, with a pause button; it also pauses on hover and stops under reduced motion. The steps show the prescription being scanned, the five medicines decoded, and the new record landing on the timeline with the family notified. The page says plainly that reading is simulated.
- **Accessibility playground:** try all six themes, text size up to 200% and dyslexia-friendly text on a live medicine card, then apply them to the whole app in one tap.
- **Why it matters:** four counting figures from the proposal's §2, with their source and the SDG 3 tag.
- **Closing call to action and footer:** "Spend a day with Rima's family", the demo and design-system links, a note that the family is invented, and a link to the source code.
- Every animation respects reduced motion, and decorative mock-ups are hidden from screen readers behind one plain description.

**App-wide look (approved 30 Nov)**
- The landing page's style is now the app's design language. It lives in `web/src/styles/look.css` as theme tokens, so all six themes keep working.
- Buttons are pills. The main button is a dark ink pill. Cards have 24px corners, soft neutral shadows and hairline borders. Sheets float as rounded panels, with serif titles.
- The shell has a frosted-glass top bar, a floating glass dock with a sliding highlight on phones, and a glass side rail with a dark "Add a record" pill on desktop. A soft studio light sits behind every screen.
- Timeline and record detail are restyled to match:
  - serif page titles with small eyebrow labels
  - a frosted person switcher with a dark active pill
  - a dotted canvas behind the desktop timeline, with more room above the axis for the summary card
  - serif year headings in the phone list, and a serif trend title
  - on desktop, the paper scan stays in view while the details scroll

**Home (Today), Rima's view**
- A serif greeting with Rima's name in the gradient italic, and today's date in Bangla.
- A missed-dose alert for Abba's dose last night (FC-03), with "Call Abba" (simulated with a toast) and "See details".
- Abba's card: today's morning and night doses, each status shown with an icon and words (MED-04), and a weekly adherence ring at 12 of 14 (MED-05).
- Ayra's next vaccine, MR dose 2, due in 10 days (VX-01).
- The gentle hereditary reminder (HR-07). Its "Why am I seeing this?" sheet shows the exact rule row, its source and the consent behind it (SUP-06, HR-03, HR-04).
- Doel's daily tip (DL-02), marked as general advice, not treatment, plus quick actions.

**Screen 1 · Health timeline (`/timeline`)**
- **Desktop: Figure 1, live.** Shape-coded nodes spring in, and dashed arcs link records to the record they led to (TL-06–08).
  - The axis is time-aware: every gap has a fixed minimum, so labels never collide, plus room that grows with the months between records. "Show everything" fits the whole story, and the axis ends at a Today marker.
  - Pointing at or focusing a record opens its summary card (TL-09) and lights up its whole illness story: related records stay bright, the arcs between them turn amber and march, and everything else dims. With nothing pointed at, the latest record is featured.
  - Clicking opens the full record (TL-10). There are zoom buttons, and arrow, Home and End keys move between records, so nothing needs dragging (WCAG 2.5.7).
- **Phones and the list view:** a vertical spine, newest first, grouped by year. Each card shows the summary and its "Led to" link, and a tap opens the record.
- A person switcher (Abba, Rima, Ayra) kept in the URL (`?p=abba`); type filters using the same shapes, with counts; and the Figure 1 legend.
- **Trend (TL-13):** HbA1c over time with the target band shaded, a plain-language summary, and a "See the numbers" table.

**Record detail (`/records/:id`)**
- The original paper beside the structured details on desktop; on phones, details first. Two sample "scans" are drawn as inline SVG paper, each with a faint "নমুনা · SAMPLE" watermark: Dr Farhana Islam's printed prescription and the Teesta Diagnostic Centre report. Both open full screen.
- Medicines: the brand as printed (Seclo 20), then its generic name and strength (Omeprazole 20 mg), with a "Registry verified" chip that stamps in (TL-11). Each also shows what it is for in plain words, a picture schedule (sun, midday sun, moon and tablet count, EX-03) and before or after food.
- Lab results show "High" or "Normal" with an icon and words. "Why?" opens the measured value, the reference rule, what it means and the rule's source (SUP-06).
- Also shown: the verified blood group, hospital stays, vaccines, and linked records in both directions.
- Actions: "Explain in plain Bangla" (opens Screen 2) and "Turn on reminders" (a toast with the real dose times taken from the prescription).

**Screen 2 · Plain-language explainer (`/records/:id/explain`)**
- Works for every prescription and lab report. The text is built from the record's structured facts, so nothing in it is made up:
  - who wrote the prescription and when, and what it is for
  - the blood test that led to it, with its out-of-range values
  - each brand turned into its generic name and strength, its purpose, and "1 in the morning and 1 at night, after food" (EX-01)
  - each lab value with its range, its meaning and whether it is above, below or within the range
- **Facts first (EX-05):**
  - Every sentence carries small numbered links to the facts it comes from: the record, the diagnosis, each medicine, each lab value, the linked record and the safety rules.
  - A "Written only from these facts" card lists all of them, and says that in the build the language model must cite a fact or say nothing.
- **Read-along with Doel (EX-02, EX-06):**
  - A dark player card. Doel speaks while the text plays; the current sentence shows large in the card and is highlighted in the text.
  - There is a progress bar with one segment per sentence; previous, next and start-again buttons; a Slower or Normal speed; and an option to scroll along with the reading.
  - It uses the device's own voice through the browser's built-in speech feature, and names that voice. It also says plainly that device voices can sound robotic or carry an Indian accent.
  - With no voice for the language, Doel highlights each sentence at a reading pace instead.
- **Picture schedule (EX-03):** every medicine card has the sun, midday sun and moon tiles with tablet counts and a food chip. A sticky "day at a glance" card groups the medicines by morning, midday and night; for lab reports it is a "results at a glance" card instead.
- **Questions for the doctor (EX-04):** the questions come from rules, for example a low-sugar question when gliclazide is prescribed, or a goal question when HbA1c is high. You tick which ones to ask, and "Send to the family" is simulated.
- **Safety:** a "not medical advice" note, and safety lines such as "never stop a medicine without asking the doctor", each citing its starter rule.

**Screen 3 · Family dashboard (`/family`)**
- **Missed-dose alert (FC-03):**
  - It shows Abba's night medicines by brand and an alert trail: the reminder to his phone at 9 pm, the two-hour grace period ending at 11 pm, and Rima alerted in the app with SMS as a backup.
  - "Call Abba" is simulated. "Took it late" turns the alert into a green confirmation with Undo, and the week grid and adherence ring update live (12/14 → 13/14).
- **Abba's card (FC-02, FC-04):**
  - His relation, his access level and a "lives in Rangpur · you follow from Dhaka" pill.
  - The weekly ring, and the last seven days plus today as a real table. Each cell is a shape and a word as well as a colour: taken, taken late, missed, due, later today. A screen reader reads each cell's day and status.
  - A "Remind Abba now" button for tonight's dose, his current medicines, and links to his timeline and the medicines explainer.
- **Ayra's card (VX-01):** her age in years and months, the next vaccine with a countdown, her EPI visits as a row of ticks with the next one dashed, and a link to her vaccine schedule.
- **Rima's card (HR-07):** her verified blood group, the gentle hereditary reminder with "Why am I seeing this?", and her own records.
- **Who can see what (FC-05, FC-06):**
  - Every member shows whether they share conditions for family reminders, and a "Can view / Can manage" switch (changes are simulated with a toast).
  - Ayra has "Release to independence", explained and available from age 18.
  - There is an "Invite a relative far away" card.

**For the team to double-check before the demo:** the five brand → generic mappings against the DGDA registry, the lab reference ranges, the EPI schedule, and the 120-day gap between donations. All of these are marked as starter rules for the physician adviser.

**Quality checks passing on this commit**
- TypeScript strict mode: no errors
- ESLint, including `jsx-a11y` and the React hooks rules: no errors
- axe-core (WCAG 2.2 AA tags) on the new landing page: desktop and phone, both languages, all six themes, 200% text, reduced motion and the open phone menu, **0 violations**. Also on `/design`, `/home`, `/timeline` and `/records/…`, including the open sheets, across all six themes in both languages: **0 violations**. One near-miss fixed: amber text on the light amber background measured 4.49:1, so the token was darkened to `#A14A07`, about 5.4:1.
- Reflow at 200% text on 320px and 360px phones: **no horizontal scrolling**. Tab labels and large headings grow a little less than body text, so they still fit.
- Production build: the shared script is about 149 KB gzipped; each page loads as its own chunk (the landing page is about 32 KB gzipped)

---

## Changelog

| Date | Change |
|---|---|
| 1 Dec 2026 | Screen 3: the family dashboard, with the missed-dose alert and its trail, "took it late", the weekly dose table, Ayra's vaccines, the hereditary reminder, access roles, release to independence and invites |
| 1 Dec 2026 | Screen 2: the plain-language explainer, with fact-cited sentences, the read-along player with Doel, picture schedules, questions for the doctor and the facts list. Lab values now keep their decimal (creatinine 1.0) |
| 30 Nov 2026 | Timeline, trend card and record detail restyled in the approved look |
| 30 Nov 2026 | The approved landing look made app-wide: global look tokens, pill buttons, softer cards, floating sheets, a glass shell (top bar, phone dock, desktop rail) and a restyled Home screen |
| 30 Nov 2026 | Landing page redesigned after team feedback (Phase 1, step 2), and new fonts across the app: Geist (body text), Instrument Serif and Tiro Bangla (display headings) |
| 30 Nov 2026 | Screen 1: the health timeline (desktop Figure 1 with story mode, phone spine, list view, filters, person switcher, HbA1c trend) and the record detail page (sample scans, registry chips, picture schedule, lab flags with "Why?", linked records) |
| 30 Nov 2026 | App shell (top bar, bottom tabs, desktop side rail, skip link, Focus Mode exit), the Accessibility quick panel, the Home (Today) screen, the "Why am I seeing this?" sheet, and sheet, toast, skeleton and avatar components |
| 30 Nov 2026 | Doel character with five poses (added to `/design`); the invented family's mock data; the `DataSource` interface with TanStack Query hooks; and the donor matching rules (compatibility, a 120-day gap, ranking) |
| 30 Nov 2026 | Frontend scaffold: Vite, React and TypeScript in `web/`; the Shetu design tokens with six themes; the accessibility settings store; Bangla and English text; self-hosted fonts; the `/design` page; the Doel app icon; and deploy configuration for Vercel and Netlify |
| 30 Nov 2026 | Repository set up: README with AI and tools disclosure, MIT licence, `.gitignore` that excludes the proposal PDF, docs moved into `docs/`, and this status file added |
