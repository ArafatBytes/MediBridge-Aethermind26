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
| 11 | Doel as an SVG with poses | 🚧 | App icon and favicon done, using the proposal's own vector paths. The full character with poses is next. |
| 12 | Frontend scaffold: Vite, React, TypeScript, tokens, themes, i18n, fonts, routing, lint | ✅ | Exit criterion met: the theme switcher restyles the whole page |
| 13 | Hand-written mock data for the invented family (matches Figure 1) | ⏳ | Next |

## Phase 1 — Round 1 mock-up, deck and video

| # | Step | Status | Notes |
|---|---|---|---|
| 1 | Core components | 🚧 | Done: Button, Card, Chip, record glyphs, theme picker, text-size slider, language switch, settings switches. Next: app shell, sheets, dialogs, toasts, tick button, audio player. |
| 2 | Landing page | ⏳ | A temporary start page is in place |
| 3 | Core flow and guided tour | ⏳ | |
| 4 | Screen 1 · Timeline | ⏳ | TL-05–13 |
| 5 | Screen 2 · Explainer | ⏳ | EX-01–06 |
| 6 | Screen 3 · Family dashboard | ⏳ | FC-01–07, HR-07 |
| 7 | Screen 4 · Blood request | ⏳ | BB-03–11 |
| 8 | Screen 5 · Accessibility panel | 🚧 | The controls exist and already work (themes, text size, Simple Mode, dyslexia, motion). The panel screen itself is still to build. |
| 9 | Demo extras: persona switcher, sample-data ribbon, social preview, favicon | 🚧 | Favicon done |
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

**Quality checks passing on this commit**
- TypeScript strict mode: no errors
- ESLint, including `jsx-a11y` and the React hooks rules: no errors
- axe-core (WCAG 2.2 AA tags) on `/` and `/design` in the default, dark, monochrome, red–green and high-contrast themes: **0 violations**
- Reflow at 200% text on 320px and 360px phones: **no horizontal scrolling**
- Production build: the main script is about 143 KB gzipped, and each page loads as a separate chunk

---

## Changelog

| Date | Change |
|---|---|
| 30 Nov 2026 | Frontend scaffold: Vite, React and TypeScript in `web/`; the Shetu design tokens with six themes; the accessibility settings store; Bangla and English text; self-hosted fonts; the `/design` page; the Doel app icon; and deploy configuration for Vercel and Netlify |
| 30 Nov 2026 | Repository set up: README with AI and tools disclosure, MIT licence, `.gitignore` that excludes the proposal PDF, docs moved into `docs/`, and this status file added |
