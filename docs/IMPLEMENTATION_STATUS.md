# MediBridge — Implementation Status

Tracks progress against the [implementation plan](IMPLEMENTATION_PLAN.md). Feature IDs refer to the [feature list](FEATURES.md). This file is updated with every change pushed to the repository.

| | |
|---|---|
| **Last updated** | Mon 30 Nov 2026 |
| **Current phase** | Phase 1: Round 1 mock-up, deck and video (due **Sat 5 Dec**) |
| **Live mock-up** | Not deployed yet |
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
| 10 | Design sprint: principles, style tile, wireframes | ⏳ | The style tile will live in code as design tokens |
| 11 | Doel as an SVG with poses | ⏳ | Taken from the proposal's own vector artwork |
| 12 | Frontend scaffold: Vite, React, TypeScript, tokens, themes, i18n, fonts, routing, lint | ⏳ | |
| 13 | Hand-written mock data for the invented family (matches Figure 1) | ⏳ | |

## Phase 1 — Round 1 mock-up, deck and video

| # | Step | Status | Notes |
|---|---|---|---|
| 1 | Core components | ⏳ | |
| 2 | Landing page | ⏳ | |
| 3 | Core flow and guided tour | ⏳ | |
| 4 | Screen 1 · Timeline | ⏳ | TL-05–13 |
| 5 | Screen 2 · Explainer | ⏳ | EX-01–06 |
| 6 | Screen 3 · Family dashboard | ⏳ | FC-01–07, HR-07 |
| 7 | Screen 4 · Blood request | ⏳ | BB-03–11 |
| 8 | Screen 5 · Accessibility panel | ⏳ | AX-01–18 |
| 9 | Demo extras: persona switcher, sample-data ribbon, social preview, favicon | ⏳ | |
| 10 | QA on Android phones, axe, Lighthouse, keyboard-only pass | ⏳ | |
| — | Pitch deck: up to 7 pages, PDF on Google Drive | 👥 | |
| — | Video: at most 3:00, on YouTube, following the rulebook timing | 👥 | |
| — | Record the Bangla voice clips for the explainer | 👥 | Human voice, not TTS |
| — | Submit the four public links | 👥 | **Sat 5 Dec** |

---

## Changelog

| Date | Change |
|---|---|
| 30 Nov 2026 | Repository set up: README with AI and tools disclosure, MIT licence, `.gitignore` that excludes the proposal PDF, docs moved into `docs/`, and this status file added |
