# MediBridge — Implementation Status

Tracks progress against the [implementation plan](IMPLEMENTATION_PLAN.md). Feature IDs refer to the [feature list](FEATURES.md). This file is updated with every change pushed to the repository.

| | |
|---|---|
| **Last updated** | Thu 3 Dec 2026 |
| **Current phase** | Phase 1: Round 1 mock-up, deck and video (due **Sat 5 Dec**) |
| **Live mock-up** | https://medibridge-tan-three.vercel.app (Vercel, deployed from `main`) |
| **Code rule in force** | Frontend mock-up and docs only until 11 Dec, 12:00 PM ([plan §1](IMPLEMENTATION_PLAN.md#1-rules-and-dates-that-shape-the-plan)) |

**Legend:** ✅ done · 🚧 in progress · ⏳ not started · 👥 team task (not code)

### Next up (in order)

All five Round 1 screens, the guided tour and the four personas are built. What is left before the 5 Dec submission:

1. Make the GitHub repository public, then make `og:image` in `web/index.html` an absolute URL and add `og:url`
2. QA on real Android phones, including a real Bangla device voice and the focus sounds on headphones
3. The team's checks listed under "For the team to double-check" below, especially the Bangla copy and the new medicines
4. First-load JavaScript is about 263 KB gzipped against the plan's 200 KB budget (it was 254 KB at Screen 3). Most of it is React DOM, the router, i18next and Motion; trimming it means lazy-loading Motion and similar structural work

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
| 11 | Doel and its poses | ✅ | The logo and app icons show the illustrated Doel in a doctor's coat, with a stethoscope and a medical cross on the sleeve. The interactive 3D companion has six poses on `/design#doel`. |
| 12 | Frontend scaffold: Vite, React, TypeScript, tokens, themes, i18n, fonts, routing, lint | ✅ | Exit criterion met: the theme switcher restyles the whole page |
| 13 | Hand-written mock data for the invented family (matches Figure 1) | ✅ | Behind a `DataSource` interface, so Supabase can replace it on 11 Dec without touching screens |

## Phase 1 — Round 1 mock-up, deck and video

| # | Step | Status | Notes |
|---|---|---|---|
| 1 | Core components | ✅ | Button, Card, Chip, record glyphs, theme picker, text-size slider, language switch, settings switches, app shell, sheet, toasts, skeletons, avatars, the read-along player (Screen 2) and the 128px tick button |
| 2 | Landing page | ✅ | Redesigned: hero with a live product stage, feature marquee, five interactive "bridge" cards, an auto-playing "how it works", an accessibility playground, impact numbers and a closing call to action. Approved by the team on 30 Nov; its look is now the app-wide design language |
| 3 | Core flow and guided tour | ✅ | Home, the simulated "paper → node" upload, and an eight-step guided tour from the landing page through all five screens |
| 4 | Screen 1 · Timeline | ✅ | TL-05–13, plus the record detail page with the original "scan" (TL-10, TL-11) |
| 5 | Screen 2 · Explainer | ✅ | EX-01–06 at `/records/:id/explain`, for every prescription and lab report with measured values. Recorded human voice clips still to come from the team |
| 6 | Screen 3 · Family dashboard | ✅ | FC-01–07, HR-07 at `/family`. FC-05 (release) shown as Light, as planned |
| 7 | Screen 4 · Blood request | ✅ | BB-03–12 at `/blood/request`, plus the donor's side at `/blood` (BB-01, BB-02, BB-07–09) |
| 8 | Screen 5 · Accessibility panel | ✅ | AX-01–18 at `/settings/accessibility`, with focus sounds generated in the browser and a Listen button on every screen |
| 9 | Demo extras: persona switcher, sample-data ribbon, social preview, favicon | ✅ | Four personas (Rima, Abba, Shahed, Nabila), the Bridge Pack for Shahed, and `og.png` |
| 10 | QA on Android phones, axe, Lighthouse, keyboard-only pass | 🚧 | Automated browser checks and keyboard walks run on every change (see below). Real phones still to do |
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
- One interactive 3D Doel greets the visitor on the landing page, joins the current screen, and moves to the side menu on desktop when its place on the page scrolls out of view (a corner on the homepage and account screens; on phones it stays in the page, clear of the content). Drag or use the arrow keys to turn the character, press Home to face forward, and tap or press Enter to exchange a wave.
- The animated GLB includes six articulated poses, a clipboard for record screens and a Blood Bridge pin. Playback in the explainer moves Doel's beak, and recording a dose or adding a timeline record triggers a celebration. The design page offers all six poses.
- Ambient clips settle within five seconds. Reduced motion shows a still pose and allows manual rotation. Browsers without WebGL draw the same model with a software renderer. Small decorative portraits are stills rendered from the model.

**The invented family (mock data)**
- **Abdul Karim (Abba), 68, Rangpur.** Seven records that reproduce Figure 1 exactly. The Feb 2024 hospital stay links to the Mar 2024 prescription, and the 12 Mar 2026 lab report (HbA1c 8.1%, above target; creatinine normal) links to the 2 Apr 2026 prescription. That prescription lists five Bangladeshi brands, each mapped to its generic name and strength (Seclo 20 → omeprazole 20 mg).
- **Rima, 34, Dhaka**, the account holder, and **Ayra**, her daughter. Ayra's vaccines follow the national EPI schedule; her MR dose 2 is always due 10 days from today.
- **Doses:** Abba's "1+0+1"-style schedule for this week gives 12 of 14 doses taken. Last night's dose was missed, which feeds the carer alert.
- **Doses:** today's dose is "upcoming" until an hour before its time, "due" until two hours after it (the FC-03 grace), then "missed" unless someone ticks it. Every weekly ring counts the past seven days plus today's settled doses, so Abba's phone, Home and Family always agree.
- **Blood Bridge:** a B+ request ranks exactly three eligible, verified donors (Tanvir, Nabila, Sharmin). An unverified donor ranks lower, a donor who gave 41 days ago shows "eligible again in 79 days", and an incompatible A+ donor is filtered out.
- **Nabila, 21, Rangpur**, a student donor: her lab report (blood group O+, verified) and six blood donations, which agree with her donor entry.
- **Shahed, 45, Chattogram**, and his wife **Nasima**: seven invented records from May 2024 to Oct 2026 (thyroid tests, a dengue stay, an ultrasound, a biopsy result and prescriptions), linked into one story, with three new medicines (Thyrox 50, Angilock 50, Calbo-D).
- All dates are relative to today, so the demo looks the same on any day.

**Loading and moving between screens**
- **First load:** Doel, from the mascot library, is drawn line by line from the feet up while his colour rises behind the pen. It is plain HTML and CSS in `web/index.html`, so it shows before any script arrives. It goes once the first screen, its data, the fonts and the 3D Doel are ready and the drawing is finished. Under reduced motion the finished picture is shown instead.
- **Every screen has a skeleton** shaped like itself (`components/layout/ScreenSkeleton.tsx`). A tap answers at once with that outline and the real screen fades in over it, while the navigation and Doel stay in place. Back and forward show the screen directly and keep the scroll position.
- After the first screen, the others are fetched quietly in the background, except when the device is saving data.

**App shell**
- A skip link; the "Prototype · sample data" ribbon; and a sticky top bar with a language toggle, the Accessibility button and the persona switcher.
- Phones get labelled tabs with a raised Add button. Desktop gets a side rail with a large "Add a record" button. The tabs follow the persona: Rima has five, Nabila three (Blood Bridge, Timeline, Request blood) and Shahed two (Bridge Pack, Timeline). In Simple Mode they give way to one large Home button.
- After every navigation, focus moves to the new content, for screen-reader and keyboard users. Sheets hand focus back to whatever opened them, and on phones keyboard focus is kept clear of the dock.
- Focus Mode hides everything except the current screen and shows a "Turn off Focus Mode" button (AX-10).
- The Accessibility quick panel (AX-18) opens as a sheet from every screen, with text size, theme, Simple Mode, dyslexia text, Focus Mode, animation and language. It shows "now playing" with Stop while a focus sound plays.
- **Listen (AX-06):** when read-aloud or Simple Mode is on, a Listen button reads the screen aloud with the device's own voice, choosing Bangla or English per sentence. Only voices on the device are used, so nothing is sent to a server. With no voice, a toast says so and points to the explainer's read-along.
- **Persona switcher (plan §5.10):** "View the app as" opens a sheet with Rima, Abba, Shahed and Nabila, each with their age, city and what you will see. Choosing one goes to their home. Abba turns on Simple Mode and read-aloud, and leaving him puts back the earlier settings. A strip says whose eyes you are seeing through, with "Back to Rima". The sheet also has "Restart the guided tour" and "Reset the demo". `?as=abba` and the other ids work in any link.

**Simulated login and registration (SUP-01)**

The homepage is open to everyone, with a "Log in / Register" button in its navigation bar. It leads to the login screen, which links to registration and a password reset preview. Every account screen carries a notice that login, registration, Google sign-in and password reset are simulated, that no real account is created and that nothing is sent to a server.

"Demo login" opens the dashboard at once, with the email and password left empty or filled with anything, and the Google button does the same. Registration takes any made-up details. No NID number is asked for. The bilingual forms include field validation and a password visibility control, and form entries are discarded. Logging in opens Home; a visitor who followed an in-app link, or pressed "Take the guided tour", continues there. The tab remembers its demo account. Log out is on the homepage and in the persona menu.

**Blood-network invitations (GRO-04)**

Invite appears in the main navigation and Doel asks for invitations on both sides of Blood Bridge and on the Simple Mode home. Each demo account has five link slots per Bangladesh calendar month. Registration and voluntary network opt-in through a single-use link earn the sender seven days of the Family plan. The Invite page and the persona menu show active Family plan access. Browser storage keeps allowances and rewards across reloads. Web Locks coordinate tabs on HTTPS and localhost. A recipient on another device can share a confirmation back to the issuing browser. Production account verification and billing belong to the backend phase.

**Organization-sponsored Family plan (PAY-06)**

On Invite, staff and volunteers can select a partner organization and activate a free demo Family plan. The account remembers the organization on this device and shows its name in the persona menu. A 2D network diagram shows all 19 fictional partners, grouped into community NGOs, donor groups and social service teams. Selecting a partner highlights it in the diagram. Sponsorship and earned referral weeks are tracked separately.

**Doel homepage (`/`)**
- Visual language: editorial serif headlines (Instrument Serif for English, Tiro Bangla for Bangla), Geist for body text, soft studio-light gradients with faint light rays and film grain, glass cards and dark pill buttons with an arrow in a circle.
- **Navigation:** a floating pill bar that turns to glass on scroll, with a sliding highlight on the section you are reading, a language toggle and "Log in / Register" (after login, "Log out" and "Take the tour"). Phones get a full menu sheet.
- **Hero:** the headline says what MediBridge is for, scattered papers on one family health timeline, and reveals word by word. Below it, a product stage: Rima's phone showing the Home screen, surrounded by floating cards (Abba's timeline, a dose-taken notification, the HbA1c result in plain words, a B+ blood request) and Doel. The cards drift with the mouse in layers, and the stage straightens as it scrolls into view.
- **Feature marquee:** a dark strip of twelve features that pauses on hover.
- **Three bridges:** the proposal's own three (paper to timeline, jargon to understanding, person to family and care), shown by five live cards using the real mock data and rules.
  - Abba's timeline: pick a record (by mouse or arrow keys) to light its chain.
  - A "Report says / MediBridge says" toggle.
  - A picture schedule with "Mark night dose taken", which moves the weekly ring from 12/14 to 13/14.
  - The family circle.
  - A blood-group picker that re-ranks donors with the real 120-day rule.
- **How it works:** three steps that advance every six seconds, with a pause button; it also pauses on hover and stops under reduced motion. The steps show the prescription being scanned, the five medicines decoded, and the new record landing on the timeline with the family notified. The page says plainly that reading is simulated.
- **Accessibility playground:** try all six themes, text size up to 200% and dyslexia-friendly text on a live medicine card, then apply them to the whole app in one tap.
- **Why it matters:** four counting figures from the proposal's §2, on paper records, literacy, missed medicines and diabetes, with their source and the SDG targets (3.8, 3.4 and 10.2).
- **Closing call to action and footer:** "From paper to timeline, see it for yourself", the demo and design-system links, a note that the family is invented, and a link to the source code.
- **Guided tour:** "Take the guided tour" in the hero, the navigation bar, the phone menu and the closing section starts the tour; a quiet "or explore on your own" opens the app without it.
- Every animation respects reduced motion, and decorative mock-ups are hidden from screen readers behind one plain description.

**App-wide look (approved 30 Nov)**
- The landing page's style is now the app's design language. It lives in `web/src/styles/look.css` as theme tokens, so all six themes keep working.
- Buttons are pills. The main button is a dark ink pill. Cards have 24px corners, soft neutral shadows and hairline borders. Sheets float as rounded panels, with serif titles.
- The shell has a frosted-glass top bar, a floating glass dock with a sliding highlight on phones, and a glass side rail with a dark "Add a record" pill on desktop. A soft studio light sits behind every screen.
- Timeline and record detail are restyled to match:
  - serif page titles with small eyebrow labels
  - a frosted person switcher with a dark active pill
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
- **Figure 1 as a live 3D graph, on phones and desktop.** Drawn with Three.js on the app's own light studio background, in whichever of the six themes is on. Records keep their shapes in 3D (sphere, cube, octahedron, cone) and spring in along a winding path in date order, where a longer gap in time is a longer step, up to a Today marker (TL-06, TL-07).
  - Each record sits in a glass bubble with the medicines, results, findings or vaccines it holds; results outside their range stand out. Dashed amber arcs link a record to the one it led to (TL-08), and thin threads follow the same medicine from record to record.
  - Pointing at a record, or moving to it with the keyboard, lights up its whole illness story, dims the rest and shows its summary in the panel (TL-09). Choosing it moves the camera close, names what is inside, and offers its connected records and "Open the full record" (TL-10).
  - Drag to turn, pinch or use the buttons to zoom, "Spin", "Show everything" and full screen. On phones the timeline stands upright, newest first, and an up-and-down swipe still scrolls the page.
  - Every record is a real button in date order, so arrow keys, Enter and screen readers work. The shapes use each theme's own record colours. Under reduced motion nothing spins, springs or flows. The 3D code loads only with this view.
- **List view:** a vertical spine, newest first, grouped by year. Each card shows the summary and its "Led to" link, and a tap opens the record. It is one tap away from the graph, opens first in Simple Mode and at very large text sizes, and replaces the graph on a device without WebGL 2.
- A person switcher (Abba, Rima, Ayra) kept in the URL (`?p=abba`); type filters using the same shapes, with counts; and the Figure 1 legend.
- **Trend (TL-13):** HbA1c over time with the target band shaded, a plain-language summary, and a "See the numbers" table.

**Record detail (`/records/:id`)**
- The original paper beside the structured details on desktop; on phones, details first. Two sample "scans" are drawn as inline SVG paper, each with a faint "নমুনা · SAMPLE" watermark: Dr Farhana Islam's printed prescription and the Teesta Diagnostic Centre report. Both open full screen.
- Medicines: the brand as printed (Seclo 20), then its generic name and strength (Omeprazole 20 mg), with a "Registry verified" chip that stamps in (TL-11). Each also shows what it is for in plain words, a picture schedule (sun, midday sun, moon and tablet count, EX-03) and before or after food.
- Lab results show "High" or "Normal" with an icon and words. "Why?" opens the measured value, the reference rule, what it means and the rule's source (SUP-06).
- Also shown: the verified blood group, hospital stays, vaccines, and linked records in both directions.
- Actions: "Explain in plain Bangla" (opens Screen 2) and "Turn on reminders" (a toast with the real dose times taken from the prescription).

**Screen 2 · Plain-language explainer (`/records/:id/explain`)**
- Works for every prescription and every lab report with measured values. The text is built from the record's structured facts, so nothing in it is made up:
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

**Screen 4 · Blood request (`/blood/request`)**
- A stopwatch chip starts when the screen opens and stops when donors appear; the final time is announced once (BB-03).
- "Who needs blood?" offers the family as avatars plus "Someone else". Choosing a person fills in their blood group, says where it came from ("From Abba's lab report · verified") and picks a hospital in their city, so nothing is typed twice (WCAG 3.3.7).
- Four numbered steps: the blood group (the eight groups with a true minus sign and the name in words), the number of bags, the hospital, and when. A live summary card holds "Find donors".
- **Matching (BB-04):** a radar picture (not a map) with the hospital in the centre, rings at 1, 2 and 5 km and donor dots. The search and its result are announced. Under reduced motion the sweep is skipped.
- **Ranked donors (BB-05):** each card shows why the donor is compatible ("O+ can give to B+"), a verified or "not verified yet" chip, the distance, days since their last donation, reliability, an "Ask this donor" checkbox (the first three ticked), a simulated Call and a "Provenance card" button. "Cannot give yet" lists Rafiq, who can give again in 79 days.
- **Provenance card (BB-06, BB-07):** the verified group and how it was verified, the last donation, the number of donations and five screening answers with icons and words. Anything a donor hides reads "Chose not to share".
- "How donors are ranked" shows the exact compatibility row, the 120-day gap and the order of the list, marked as starter rules pending physician review. O− and A− reach a calm empty state with Doel and "Widen the search".
- **Send (simulated):** chosen donors show "Request sent · waiting for a reply". A prototype button opens the request as Nabila; her answer comes back on her card ("Nabila can donate").
- "Always free, no money changes hands" and the hospital-screening note are always shown beside the results (BB-10–12).

**Blood Bridge, the donor's side (`/blood`)**
- For Nabila: her blood group, "Verified by your lab report of 11 February 2025" linking to the record (BB-01, BB-02); "Can I donate now?" or a countdown to her next date (BB-09); reminder and "I am available" switches; her donation count.
- The request from Screen 4 (or a marked sample) with "I can donate" and "Not this time", each confirmed calmly with the hospital, the time and the screening and no-money notes.
- "What a family sees about you": four share switches with a live preview of her provenance card (BB-07), and her screening answers in a sheet of five neutral questions.
- Her donation history, newest first, each linking to its record (BB-08). Other personas see their blood group and a "Become a donor" card.

**Screen 5 · Accessibility panel (`/settings/accessibility`)**
- A live before-and-after: the same dose card shown as Standard and with your settings, plus a line saying what changed. On desktop it stays in view as you scroll; on phones a toggle switches between the two.
- Sections that say who each helps: Seeing (six themes, text size up to 200%, dyslexia-friendly text), Simple Mode (an honest list of what changes), Listening (the read-aloud switch, the name of the device voice or an honest "no voice" note, the EX-06 caveat and "Try it"), Focus, Movement and Language. Then "Built in for everyone", "Coming with the December build", and "Reset everything to standard".
- **Focus sounds (AX-09):** white, pink, brown or rain, made live in the browser with the Web Audio API. There are no audio files and nothing is downloaded. Pink noise uses Paul Kellet's filter, brown noise a leaky integrator, and rain is filtered noise with a slow swell and sparse drops. The volume is hard-capped, changes fade without clicks, a 15, 30 or 60-minute timer fades out, and the sound is always off after a reload.
- A playing sound shows a "sound on" button in the top bar that stops it. On narrow phones and in Focus Mode a stop button floats on screen, so a sound can always be stopped (WCAG 1.4.2).

**Add a record (`/add`), simulated**
- Two built-in sample papers for Abba, drawn as SVG: a follow-up lab report from Teesta Diagnostic Centre (3 days ago) and a flu vaccination card (12 days ago). One line says plainly that the prototype cannot read your own papers until the build from 11 December (TL-01–04).
- **The paper's journey:** five named stages (Reading, Structuring, Checking, Linking, Explaining), each marked done, now or to come in words and with an icon. A scan line sweeps the paper, the fields lift into a structured card, and lab flags stamp in. The lab report is linked by a rule to the 2 April prescription. The screen says the stages are simulated, and that steps 1–4 are our own rules and official data while step 5, the language model, must cite a fact or say nothing.
- Next, Pause and Skip buttons; each stage is announced. A low-confidence date is marked "Please check" and must be confirmed before adding (plan §5.8).
- **Landing (TL-06–08):** the card shrinks into its record shape, the timeline opens, and the new node springs in with a "New" badge and a toast. For the lab report, the dashed arc from the 2 April prescription appears and the HbA1c trend gains 7.6%. A paper already added says so and offers "Remove it and try again".

**Abba's Simple Mode home and the tick (AX-05, MED-04)**
- Abba's home is four big tiles with a greeting by time of day: Today's medicines, Listen to my prescription, Call my family (a prototype toast) and Emergency.
- **Today's medicines:** one dose at a time, with its time, a picture row per medicine and a 128px round tick. Ticking records the time, fills the weekly ring and says "Taken at 8:05 am. Rima can see this now", with Undo; the tick then shows on Rima's Home and Family screens. A dose not due yet has no tick ("Come back at 9:00 pm"). An unticked past dose says to ask Rima or the doctor before taking it now.
- **Emergency:** a large "Call 999" (a prototype toast, no real call), the nearest emergency department in his city, and his blood group, allergies, conditions, current medicines and whom to call.

**Bridge Pack (`/bridge-pack`), Shahed's view (BP-01–05)**
- One sheet of paper with a person's whole history, built only from their records: the purpose and date; blood group with the report that verified it; conditions; allergies; current medicines (brand as printed, generic and strength, dose in words, since when); key results with their flags and ranges; text reports in full; and the history, newest first. It ends by saying it is information, not a medical opinion.
- Choose whose pack, what it is for (new doctor, second opinion, treatment abroad) and its language (English by default, or Bangla), independent of the app's language.
- "Print or save as PDF" prints only the sheet, black on white, on one A4 page.
- **Share with a doctor:** a real, scannable QR code, the link with a working "Copy link", an expiry of 24 hours, 7 days or 30 days, and "Stop sharing". A line says that in the prototype nothing is uploaded and the link does not really expire.
- **The doctor's view (`/share/demo-nasima`):** the read-only pack with no app shell, its expiry date, a language switch and Print. Any other link shows a calm "expired or not valid" page.

**Guided tour**
- Eight steps through Rima's core flow, plus a closing card that points to Nabila's and Shahed's views and the design system. It starts from the landing page or `?tour=1` on any screen, and a reload continues where you were.
- A floating card that never covers the page: the step, one or two sentences, "Try this" hints that quote each button exactly as its screen shows it, and Back, Next and End. It shrinks to a "Tour · 3 of 8" pill, and offers "Take me to this step" if you wander off. Steps are announced, Escape shrinks the card, and Focus Mode hides it.
- **Social preview:** `og.png` (1200 × 630) shows Doel, the name in both scripts, the promise in English and Bangla, and the four record shapes. It was drawn as an HTML page with inline SVG from the team's own artwork, brand colours and fonts, then rendered to PNG with Playwright; it is not AI-generated. `index.html` has the Open Graph and Twitter card tags.

**For the team to double-check before the demo:**
- **Rules and medicine:** the five brand → generic mappings, plus Thyrox 50, Angilock 50 and Calbo-D, against the DGDA registry; the lab reference ranges, including TSH and free T4; the EPI schedule; the 120-day gap between donations and the compatibility table; and the five donor screening questions. All are marked as starter rules for the physician adviser. A clinician should also read the wording of Nasima's biopsy result.
- **Persona doses:** agree the two-hour grace after which today's unticked dose counts as missed (Rima sees "Missed"; Abba sees "Not ticked" and can still log it), and that every weekly ring counts today's doses once they are taken or missed.
- **Bangla:** a native speaker should read the new copy in `web/src/features/*/strings.ts`, especially the blood, persona and tour strings and the Bangla line in `og.png`.
- **Facts:** 999 as the national emergency number, and the source of the focus-sound research note (a 2024 review of 13 studies).
- **Names:** that the invented names (Teesta Diagnostic Centre, Halda Diagnostic Centre, Dr Shirin Aziz, Dr Rezaul Kabir and others) match no real practitioner or clinic.
- **Real devices:** test Listen and "Try it" with a real Bangla device voice, and listen to the focus sounds on speakers and headphones.
- **Scan and biopsy explainers:** these reports have no values for the explainer to read yet, so the explainer is not offered for them. Wording for them can come with the build.

**Quality checks passing on this commit**
- TypeScript strict mode: no errors
- ESLint, including `jsx-a11y` and the React hooks rules: no errors
- axe-core (WCAG 2.2 AA tags) on the new landing page: desktop and phone, both languages, all six themes, 200% text, reduced motion and the open phone menu, **0 violations**. Also on `/design`, `/home`, `/timeline` and `/records/…`, including the open sheets, across all six themes in both languages: **0 violations**. One near-miss fixed: amber text on the light amber background measured 4.49:1, so the token was darkened to `#A14A07`, about 5.4:1.
- Reflow at 200% text on 320px and 360px phones: **no horizontal scrolling**. Tab labels and large headings grow a little less than body text, so they still fit.
- **Browser sweep on 2 Dec, 330 of 330 views passed.** 22 routes, covering every screen, each persona's home, the shared Bridge Pack link and the not-found page. Each route was checked in 15 views: desktop and phone, both languages, all six themes, 200% text on a 320px phone, Simple Mode and dyslexia text. Every view had **0 axe violations** (WCAG 2.2 AA tags), no horizontal scrolling and no console errors.
- Every screen's main flows were also driven by keyboard and by script in their own checks. These covered the blood request end to end, the donor's answer, adding both sample papers, ticking a dose, the persona switches, printing and sharing the pack, and all eight tour steps on desktop and phone. Each was checked for focus order, focus return and live announcements.
- Every user-facing string exists in both languages, which the type check enforces, and no screen shows an untranslated key.
- Production build: each page loads as its own chunk. First-load JavaScript is **about 263 KB gzipped on the landing page** and about 305 KB inside the app, above the plan's budget of about 200 KB; see "Next up".

---

## Changelog

| Date | Change |
|---|---|
| 3 Dec 2026 | Wording reworked against the proposal, in Bangla and English: the homepage, page introductions, guided tour and invitations now lead with the family health timeline, with blood as a supporting service. The "Pro" plan in the invitations is now the proposal's Family plan. The homepage no longer says handwriting is read automatically |
| 3 Dec 2026 | "Demo login" that needs nothing typed; a loading screen on which Doel is drawn from the feet up; a skeleton for every screen; and the 3D timeline in the app's own light look, following all six themes |
| 3 Dec 2026 | A new logo for the app, browser tab, installed app icon and link preview: Doel in a doctor's coat, with a stethoscope and a medical cross on the sleeve. On phones the logo replaces the moving Doel in the top bar |
| 3 Dec 2026 | The timeline is now a 3D graph on phones and desktop. Added a web app manifest. Fixed the cut-off "How it works" section on phones and the oversized Bangla titles on the account screens |
| 3 Dec 2026 | The homepage opens first for everyone, with "Log in / Register" in its navigation bar. Login and registration no longer ask for an NID number, and every account screen says they are simulated |
| 2 Dec 2026 | Integrated the interactive 3D Doel model, its page-specific poses and accessories, and the pose viewer on the design page. |
| 2 Dec 2026 | Fixes after review: read-aloud uses only voices on the device; the explainer is offered only for prescriptions and for lab reports with measured values; sheets return focus to whatever opened them; on phones, keyboard focus stays clear of the dock on every screen; `/family` opened as another persona goes to their home; the Family ring counts doses as Home does; under reduced motion, stamps and the timeline card appear without fading. The newer screens' text now loads with the app, not on the landing page |
| 2 Dec 2026 | The guided tour (eight steps and a closing card), "Take the guided tour" on the landing page, the social preview image and its meta tags |
| 2 Dec 2026 | The Bridge Pack for Shahed: a one-page printable history, a real QR code, the doctor's read-only view at `/share/:token`, and Nasima's invented records |
| 2 Dec 2026 | Personas: the "View the app as" switcher for Rima, Abba, Shahed and Nabila; navigation that follows the persona; Abba's four-tile Simple Mode home; one dose at a time with the big tick; the emergency view |
| 2 Dec 2026 | Add a record (simulated): two sample papers, the five-stage journey, a "Please check" step, and the new record landing on the timeline with its link |
| 2 Dec 2026 | Screen 5: the accessibility panel with a live before-and-after, focus sounds generated in the browser (white, pink, brown, rain) and a Listen button on every screen |
| 2 Dec 2026 | Screen 4: the blood request with a stopwatch, ranked donors, provenance cards and a simulated send; the donor's side for Nabila at `/blood`, with her records |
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
