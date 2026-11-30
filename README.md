<div align="center">

# MediBridge · মেডিব্রিজ

**One health timeline for the whole family, explained in plain Bangla.**

আপনার পরিবারের স্বাস্থ্য, এক জায়গায়।

*Aethermind 2026 · Track 2.2 Medical & Healthcare*

</div>

> **This is the Round 1 prototype.** Under the Aethermind 2026 rules, this repository holds only the static frontend mock-up and documentation until **11 December 2026, 12:00 PM**. It has no backend, database, API or AI code yet. Every patient and record in the prototype is invented.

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

## Repository layout

```
docs/   Feature list, implementation plan and implementation status
web/    The frontend: React, TypeScript and Vite (being added in Phase 1)
```

## AI and third-party tools

Rulebook §7.2 asks every team to list each AI tool, outside API and open-source tool it uses. This section is updated with every change.

**AI tools**

| Tool | What it is used for |
|---|---|
| Claude Code (Anthropic) | Helping write the planning documents and the frontend code |

**Planned for the build phase from 11 December, and not used yet:** Gemini 3 Flash or Google Vision to read documents and write plain-Bangla text, a Bengali text-to-speech service, and whisper-large-v3-turbo-bn for Bangla speech recognition.

**Outside APIs:** none in the Round 1 prototype.

**AI-generated images and video:** none. Doel, the mascot, is the team's own artwork from the proposal, redrawn as SVG.

**Open-source tools:** listed here as they are added.

## Licence

MIT. See [LICENSE](LICENSE).
