# MediBridge — Implementation Status

Tracks progress against the [implementation plan](IMPLEMENTATION_PLAN.md). Feature IDs refer to the [feature list](FEATURES.md). This file is updated with every change pushed to the repository.

| | |
|---|---|
| **Last updated** | Mon 30 Nov 2026 |
| **Current phase** | Phase 1: Round 1 mock-up, deck and video (due **Sat 5 Dec**) |
| **Live mock-up** | Not deployed yet (connect the repo to Vercel or Netlify with root directory `web`) |
| **Code rule in force** | Frontend mock-up and docs only until 11 Dec, 12:00 PM ([plan §1](IMPLEMENTATION_PLAN.md#1-rules-and-dates-that-shape-the-plan)) |

**Legend:** ✅ done · 🚧 in progress · ⏳ not started · 👥 team task (not code)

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
| 1 | Core components | 🚧 | Done: Button, Card, Chip, record glyphs, theme picker, text-size slider, language switch, settings switches, app shell, sheet, toasts, skeletons, avatars. Still to build: the tick button and the audio player. |
| 2 | Landing page | ⏳ | A temporary start page is in place, with a "Try the demo as Rima" button |
| 3 | Core flow and guided tour | 🚧 | Home (Today) is built. The four screens still to come show a temporary "on its way" page until they land. |
| 4 | Screen 1 · Timeline | ⏳ | TL-05–13 |
| 5 | Screen 2 · Explainer | ⏳ | EX-01–06 |
| 6 | Screen 3 · Family dashboard | ⏳ | FC-01–07, HR-07 |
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

**Home (Today), Rima's view**
- A greeting with today's date in Bangla.
- A missed-dose alert for Abba's dose last night (FC-03), with "Call Abba" (simulated with a toast) and "See details".
- Abba's card: today's morning and night doses, each status shown with an icon and words (MED-04), and a weekly adherence ring at 12 of 14 (MED-05).
- Ayra's next vaccine, MR dose 2, due in 10 days (VX-01).
- The gentle hereditary reminder (HR-07). Its "Why am I seeing this?" sheet shows the exact rule row, its source and the consent behind it (SUP-06, HR-03, HR-04).
- Doel's daily tip (DL-02), marked as general advice, not treatment, plus quick actions.

**For the team to double-check before the demo:** the five brand → generic mappings against the DGDA registry, the lab reference ranges, the EPI schedule, and the 120-day gap between donations. All of these are marked as starter rules for the physician adviser.

**Quality checks passing on this commit**
- TypeScript strict mode: no errors
- ESLint, including `jsx-a11y` and the React hooks rules: no errors
- axe-core (WCAG 2.2 AA tags) on `/`, `/design` and `/home`, including the open sheets, across all six themes in both languages: **0 violations**. One near-miss fixed: amber text on the light amber background measured 4.49:1, so the token was darkened to `#A14A07`, about 5.4:1.
- Reflow at 200% text on 320px and 360px phones: **no horizontal scrolling**. Tab labels and large headings grow a little less than body text, so they still fit.
- Production build: the main script is about 143 KB gzipped, and each page loads as a separate chunk

---

## Changelog

| Date | Change |
|---|---|
| 30 Nov 2026 | App shell (top bar, bottom tabs, desktop side rail, skip link, Focus Mode exit), the Accessibility quick panel, the Home (Today) screen, the "Why am I seeing this?" sheet, and sheet, toast, skeleton and avatar components |
| 30 Nov 2026 | Doel character with five poses (added to `/design`); the invented family's mock data; the `DataSource` interface with TanStack Query hooks; and the donor matching rules (compatibility, a 120-day gap, ranking) |
| 30 Nov 2026 | Frontend scaffold: Vite, React and TypeScript in `web/`; the Shetu design tokens with six themes; the accessibility settings store; Bangla and English text; self-hosted fonts; the `/design` page; the Doel app icon; and deploy configuration for Vercel and Netlify |
| 30 Nov 2026 | Repository set up: README with AI and tools disclosure, MIT licence, `.gitignore` that excludes the proposal PDF, docs moved into `docs/`, and this status file added |
