# MediBridge — Feature List

> **One health timeline for the whole family, explained in plain Bangla.**
> আপনার পরিবারের স্বাস্থ্য, এক জায়গায়।

**Aethermind 2026 · Track 2.2 Medical & Healthcare**

Compiled from `MediBridge-Proposal.pdf` (Draft 1, 30 November 2026). This file lists every feature in the proposal, point by point, including the supporting features its demo depends on. The build plan is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

---

## How to read this list

- **IDs** such as `TL-04` or `BB-06` are stable. Use them in issues, commits and the implementation plan.
- **§** points to the section of the proposal a feature comes from.
- **Build depth** follows the three depths in proposal §10:

| Tag | Meaning |
|---|---|
| **Core** | On the core path. Works end to end on realistic data, live. |
| **Working** | Working module. Works on seeded data. |
| **Light** | Light module. Simple and complete; depth added after the event. |
| **Unassigned** | In the proposal, but not placed in §10's depth table or day plan. [IMPLEMENTATION_PLAN.md §8](IMPLEMENTATION_PLAN.md#8-features-the-proposals-day-plan-left-out) places it. |
| **Later** | Phase 2 or the post-hackathon roadmap (§12). |

- **Free** marks what the proposal puts in the free tier (§7): the emergency card, Blood Bridge, Nutrition Corner and the first five records. The free tier itself is still a proposal for the team to confirm (§13).
- **Round 1** marks the five screens in the static mock-up due on 5 December (§10).

---

## At a glance

### What MediBridge is

A web app for Bangladeshi families that can be installed on a phone. It:

1. turns the paper prescriptions and lab reports a family already has into **one visual health timeline**;
2. **explains each document in plain Bangla**, by text and voice;
3. helps the family **take medicines on time**;
4. connects them to **the next step in care**: a blood donor, a nearby hospital, or a second opinion at home or abroad.

### The three bridges (§1)

| Bridge | From | To |
|---|---|---|
| **Paper → Timeline** | A drawer of files that gets lost or left behind | One record the patient owns and can carry anywhere |
| **Jargon → Understanding** | Prescriptions and reports many people cannot read | Plain Bangla, voice and pictures |
| **Person → Family and care** | Each person managing alone | Parents, children and carers looking after each other, with donors and hospitals close at hand |

### Core and supporting (§6)

- **The core four.** No competitor found in the research combines them: a patient-held timeline, plain-Bangla explanation, family dependents, and grounding in Bangladesh's own drug registry.
- **Supporting modules** that make the app worth opening every week: Blood Bridge, Care Finder and Nutrition Corner.

### Who it is for (§5)

| Persona | Situation | Features they rely on |
|---|---|---|
| **Rima, 34, Dhaka** | Manages her diabetic father's medicines and her daughter's vaccinations around a full-time job. Pays for the family plan. | FC, MED, VX, HR, PAY-02 |
| **Abdul Karim, 68** | Cannot read his prescriptions; sees three different doctors. Uses voice and Simple Mode. | EX, AX-05–07, MED-04, TL |
| **Shahed, 45, Chattogram** | Taking his wife to Chennai for treatment; needs her whole history in a form a foreign doctor can read. | BP, TL-11, FB |
| **Nabila, 21, university student** | Donates blood and uses the free tier. | BB, NC, PAY-03 |

### All modules

| # | Module | IDs | Build depth (§10) | Free | Round 1 |
|---|---|---|---|---|---|
| 1 | Health Timeline | `TL` | Core | First 5 records | Screen 1: timeline with hover and click |
| 2 | Medicines, reminders and adherence | `MED` | Core (MED-07–10 Unassigned) | | Shown inside screen 3 |
| 3 | Family and hereditary reminders | `HR` | Core | | Shown inside screen 3 |
| 4 | Family Care | `FC` | Core (FC-05 Light) | | Screen 3: family dashboard |
| 5 | Plain-language explainer | `EX` | Core | | Screen 2: plain-Bangla explainer |
| 6 | Blood Bridge | `BB` | Working | Yes | Screen 4: blood request |
| 7 | Care Finder | `CF` | Working (CF-07 Later, CF-08 stretch goal) | | |
| 8 | Doel, the health companion | `DL` | Working | | |
| 9 | Accessibility and comfort | `AX` | Working (AX-16–17 Unassigned) | | Screen 5: accessibility panel |
| 10 | Condition education | `ED` | Light | | |
| 11 | Nutrition Corner | `NC` | Light | Yes | |
| 12 | Bridge Pack | `BP` | Light (BP-06 Later) | | |
| 13 | Follow-up bridge | `FB` | Unassigned | | |
| 14 | Emergency card | `EC` | Light | Yes, for everyone | |
| 15 | Vitals log | `VL` | Unassigned | | |
| 16 | Child vaccination tracker | `VX` | Unassigned | | |
| 17 | The grounded AI pipeline | `PL` | Core (PL-15 Later) | | |
| 18 | Safety, privacy and ethics | `SP` | Cross-cutting | | |
| 19 | Plans, pricing and payments | `PAY` | Working (PAY-05–07 Later) | | |
| 20 | Growth and onboarding | `GRO` | Go-to-market | | |
| 21 | Impact measurement | `IMP` | Unassigned | | |
| 22 | Supporting features the flows depend on | `SUP` | Core | | |
| 23 | Roadmap | `RM` | Later | | |

---

## 1. Health Timeline · `TL`

> *The record a person owns.* — §3.1

**Depth:** Core · **Free:** first five records · **Round 1:** screen 1, the timeline with hover and click

**Why:** Bangladesh has "no centralized medical record system". Patients carry their own files from one chamber to the next, documents get damaged or lost, and tests are repeated. The government e-health card is targeted for 2028; families need something they control today (§2.1).

**Adding records**

- **TL-01 · Guided form.** Type a record into a guided form.
- **TL-02 · Upload a scan, photo or PDF.** People use whichever way they find easier.
- **TL-03 · Printed text read automatically.** Printed prescriptions and reports are read and turned into structured data (§4, Ingest).
- **TL-04 · Assisted entry for handwritten prescriptions.** No OCR service can yet read doctors' handwriting reliably. MediBridge stores the scan, suggests medicine names from the drug registry as the person types, and asks them to confirm (§4). A medicine-name recogniser is a later add-on (PL-15).

**Seeing records**

- **TL-05 · Record types.** Prescriptions, lab reports, hospital stays, vaccinations and doctor visits. Blood donations (BB-08), home vitals (VL-02) and foreign discharge summaries (FB-01) also land on the timeline.
- **TL-06 · Every record becomes a node** on one visual timeline, in date order.
- **TL-07 · Shape and colour for each record type** (Figure 1). Meaning is never carried by colour alone (AX-02).

  | Record type | Node |
  |---|---|
  | Prescription | Teal circle |
  | Lab report | Orange square |
  | Hospital stay | Red diamond |
  | Vaccine or blood donation | Blue triangle |
  | Linked records | Dashed arc between two nodes |

- **TL-08 · Linked records.** Related records are connected, for example a lab report and the prescription it led to, so a family can follow the whole story of an illness.
- **TL-09 · Hover for a summary.** Shows the date, the doctor or centre, the diagnosis, and the key medicines or abnormal values. Figure 1's example: *Lab report · 12 Mar 2026 — HbA1c 8.1%: above the target range · Creatinine: normal · Led to a new prescription on 2 Apr 2026.*
- **TL-10 · Click for everything.** Opens the original scan beside the structured details.
- **TL-11 · Registry-verified medicines.** Each brand is matched to its generic name and strength in the national drug registry and marked as verified, for example *"Seclo 20 → omeprazole 20 mg, registry verified"* (§4; demo step 2).
- **TL-12 · Abnormal values flagged.** Lab values are checked against reference ranges and marked, for example "above the target range" or "normal" (§4, Ground).
- **TL-13 · Trends across records.** Repeated values such as blood sugar or creatinine are charted over time, so the person can see where their health is heading. The demo shows the father's sugar trend (step 2).
- **TL-14 · Owned by the patient, carried anywhere.** The record belongs to the person, not to a hospital or a service, and covers private-chamber, pharmacy and foreign records (§1, §6).

---

## 2. Medicines, reminders and adherence · `MED`

> §3.1 and §3.10

**Depth:** Core for MED-01–06 · Unassigned for MED-07–10 · **Round 1:** shown inside the family dashboard

**Why:** At a hypertension centre in Rangpur only 54.83% of patients took their medicines well; forgetfulness and busy schedules were the main reasons (§2.3).

- **MED-01 · Reminders for a prescription.** Switch on notifications for a prescription.
- **MED-02 · Dose schedule built automatically** from the dose pattern on the prescription: "1+0+1" becomes morning and night (dose parser, PL-05).
- **MED-03 · A reminder at each dose time,** by web push, with SMS as a fallback (§4).
- **MED-04 · Daily tick list.** The person ticks each dose as they take it.
- **MED-05 · Weekly adherence score.**
- **MED-06 · Course run-out warning** when a course is about to run out.
- **MED-07 · Visit reminders** for follow-up appointments (§3.10).
- **MED-08 · Refill reminders** at the end of each medicine course (§3.10).
- **MED-09 · Duplicate-medicine check.** Warns when two prescribed brands contain the same medicine; Napa and Ace are both paracetamol (§3.10).
- **MED-10 · Allergy check.** Warns when a medicine matches a recorded allergy (§3.10).

---

## 3. Family and hereditary reminders · `HR`

> §3.1

**Depth:** Core (the last step of the core path) · **Round 1:** shown inside the family dashboard

**Why:** 11.4% of people aged 14–35 carry a thalassaemia gene and there is no national screening policy, so most carriers find out only after a child is born with the disease. 13.9 million people have diabetes and at least half are undiagnosed (§2.3).

- **HR-01 · Linked family profiles.** Family members link their profiles to each other.
- **HR-02 · Hereditary check.** MediBridge checks whether a blood relative has recorded a condition that runs in families, and reminds the others to get screened.
- **HR-03 · Consent first.** A person's condition is used for family reminders only if that person switches sharing on.
- **HR-04 · Minimal disclosure.** The reminder names the condition category without exposing the rest of the relative's record.
- **HR-05 · Starter rule table:**

  | Condition recorded by a blood relative | Reminder shown to linked relatives |
  |---|---|
  | Thalassaemia or carrier status | Ask for a carrier test before marriage or pregnancy |
  | Type 2 diabetes | Ask a doctor about regular blood sugar checks |
  | High blood pressure or early heart disease | Check blood pressure and cholesterol regularly |
  | Breast, ovarian or colorectal cancer | Discuss earlier screening with a doctor |
  | Haemophilia, G6PD deficiency | Tell your doctor before surgery or new medicines |

- **HR-06 · Physician review.** A physician adviser reviews the rule table before launch (§3.1, §13).
- **HR-07 · Gentle reminder on the relative's own profile,** for example "a parent has diabetes, consider a sugar check" (demo step 5).

---

## 4. Family Care · `FC`

> *Looking after parents and children.* — §3.3

**Depth:** Core (FC-05 is Light) · **Round 1:** screen 3, the family dashboard

**Why:** 15.3 million people are aged 60 or over, and 91% of older people live with or near a son. Care falls on the family (§2.3).

- **FC-01 · Dependent profiles.** One account holder creates profiles for a child or an elderly parent and manages their records and reminders.
- **FC-02 · "Did they take it?"** A parent's or child's ticked doses show on the carer's dashboard.
- **FC-03 · Missed-dose alert.** If a dose is missed past a grace period, the carer gets an alert. SMS is budgeted for these alerts; routine reminders use free web push (§7).
- **FC-04 · Care from far away.** A daughter in Dhaka or abroad can follow her father's medicines in Rangpur.
- **FC-05 · Release to independence.** When a child is old enough to manage their own health, the carer releases the profile. The full history moves to the new owner's own account, and the carer keeps access only if the new owner grants it.
- **FC-06 · Roles.** Each family link is either **can view** or **can manage**.
- **FC-07 · Family dashboard.** One screen showing the family's members, their doses and their alerts (Round 1 screen, §10).

---

## 5. Plain-language explainer · `EX`

> *For people who cannot read a prescription.* — §3.6

**Depth:** Core · **Round 1:** screen 2, the plain-Bangla explainer

**Why:** Functional literacy is 62.92%, and 43% of chronic-disease patients in a nationwide study had limited health literacy. Similar-looking names such as Inderal and Incidal get confused, and the same medicine is sold under many brand names (§2.2).

- **EX-01 · Simple Bangla, no jargon.** Each prescription or report is rewritten in everyday language: what each medicine is for, when to take it, and what an abnormal value means.
- **EX-02 · Voice first.** Every explanation can be played aloud, so a person who cannot read can still follow it.
- **EX-03 · Picture schedule.** Doses are shown as a sun, a midday sun and a moon, with the number of tablets.
- **EX-04 · Questions for the doctor.** Two or three suggested questions to ask at the next visit.
- **EX-05 · Written only from verified facts.** Explanations are generated only from the structured facts that pipeline steps 1–4 produce; the language model must cite a fact or decline (§4).
- **EX-06 · Honest about the voice.** Text and pictures stay the main channel. The available Bengali voice has an Indian accent, and the app says so (§11).

---

## 6. Blood Bridge · `BB`

> *Donors you can trace.* — §3.2

**Depth:** Working · **Free** · **Round 1:** screen 4, a blood request

**Why:** Bangladesh needs about 950,000 units of blood a year and only about 30% comes from voluntary donors. When blood comes from a stranger found at the last minute, the family has no way to check that person's donation or health history (§2.4).

- **BB-01 · Blood group on every profile.**
- **BB-02 · Verified blood group.** Marked "verified" when an uploaded lab report confirms it.
- **BB-03 · Request blood in under a minute.** Enter the blood group, units, hospital and time.
- **BB-04 · Compatible donors nearby.** MediBridge finds compatible donors near the person.
- **BB-05 · Ranked donors.** Ranked by distance, eligibility and reliability.
- **BB-06 · Donor provenance card.** Answers the question families cannot answer today: *where is this blood coming from?* Shows the donor's verified blood group, last donation date, number of past donations and screening answers.
- **BB-07 · Donors choose what to share** on their provenance card.
- **BB-08 · Donation history on the timeline.** Each donation is saved as a node on the donor's own timeline.
- **BB-09 · Eligible-again reminder.** The app reminds donors when they can donate again.
- **BB-10 · Complements hospital screening.** The provenance card adds information. It does not replace the hospital's mandatory screening of donated blood.
- **BB-11 · No money changes hands.** MediBridge never handles payment between donors and recipients.
- **BB-12 · Always free.** Blood donation stays free so the network can grow; donors never pay to give blood (§1, §7).

**Demo target** (§10, step 6): a blood request finds three eligible donors with provenance cards.

---

## 7. Care Finder · `CF`

> *The right hospital and doctor nearby.* — §3.4

**Depth:** Working · CF-07 is Later · CF-08 is a stretch goal for the build

- **CF-01 · Map of nearby hospitals and doctors by specialty,** built with Leaflet and OpenStreetMap (§4).
- **CF-02 · Suggestions follow the person's records.** A kidney value flagged in a report brings up nearby nephrology departments (specialty routing, PL-11).
- **CF-03 · Curated launch directory.** Hospital names and locations come from the DGHS facility registry, which lists 38,895 facilities. Doctor lists are checked by hand against hospital websites for one pilot area.
- **CF-04 · Source and "last verified" date** shown on every entry.
- **CF-05 · No paid ranking.** Any sponsored listing is labelled.
- **CF-06 · Feeds Doel.** Doel recommends hospitals from Care Finder (DL-06). Demo step 7: Doel suggests nearby diabetes clinics on the map.
- **CF-07 · Directory update agents (phase 2).** Software agents re-read hospital websites on a schedule and propose updates for a person to approve.
- **CF-08 · Stretch goal for the build.** One working agent does CF-07 for three to five hospital websites, to prove the approach on a small scale.
- **CF-09 · Honest wording.** The pitch must say that the launch directory is curated by hand and that the update agents are the next phase. The repository is public, so judges can check (§13).

---

## 8. Doel, the health companion · `DL`

> §3.5

**Depth:** Working

Doel (দোয়েল) is the MediBridge mascot, named after Bangladesh's national bird, the magpie-robin.

- **DL-01 · Mascot and guide.** Doel is the face of the app and the companion the person talks to.
- **DL-02 · Daily wellness tips** on sleep, water, exercise and food, matched to the person's age and recorded conditions.
- **DL-03 · Reads answers aloud.**
- **DL-04 · Accepts spoken Bangla questions.**
- **DL-05 · Finds information in the person's own records.**
- **DL-06 · Recommends hospitals from Care Finder.**
- **DL-07 · Never diagnoses and never changes a dose,** and says so plainly when asked.
- **DL-08 · Emergency hand-over.** Warning signs such as chest pain or very high sugar trigger a fixed message: see a doctor now, with the nearest emergency department and the 999 national helpline.
- **DL-09 · Rules raise warnings, not the model.** Warning signs come from fixed rules, never from the language model (§9).
- **DL-10 · Cite or decline.** Doel's replies are generated only from structured facts and the vetted library; the model must cite a fact or decline (§4, §9).

---

## 9. Accessibility and comfort · `AX`

> §3.7

**Depth:** Working (the accessibility panel) · AX-16–17 Unassigned · **Round 1:** screen 5, the accessibility panel

**Why:** 2.8% of the population has a disability, and about 8% of men have red-green colour blindness. Most health apps are designed for neither group, nor for older users (§2.5).

| ID | Need | What MediBridge offers |
|---|---|---|
| AX-01 | Colour blindness | Three colour-safe themes |
| AX-02 | Colour blindness | Shapes and labels carry the meaning, never colour alone |
| AX-03 | Older users and low vision | Text size up to 200% |
| AX-04 | Older users and low vision | High-contrast mode |
| AX-05 | Older users and low vision | Simple Mode: large buttons and one action per screen |
| AX-06 | People who cannot read | Read-aloud on every screen |
| AX-07 | People who cannot read | Voice input |
| AX-08 | People who cannot read | Picture schedules (see EX-03) |
| AX-09 | ADHD and focus | Optional white, pink and brown noise and rain sounds, with a volume cap and a timer |
| AX-10 | ADHD and focus | Focus Mode hides everything except the current task |
| AX-11 | Dyslexia | A dyslexia-friendly font and wider spacing |
| AX-12 | Motion sensitivity | A reduced-motion setting |
| AX-13 | Screen-reader users | Labelled controls |
| AX-14 | Keyboard users | Full keyboard navigation |
| AX-15 | Everyone | Built to the WCAG 2.2 AA standard |
| AX-16 | Weak connections | An installable web app |
| AX-17 | Weak connections | A person's own records stay viewable offline |
| AX-18 | All of the above | One accessibility panel that switches these settings. Demo step 8 switches to large text and a colour-safe theme. |

**Note on focus sounds:** they are a comfort setting, **off by default, with no treatment claim**. A 2024 review of 13 studies found a small benefit of white and pink noise for people with ADHD and found no studies of brown noise.

---

## 10. Condition education · `ED`

> *Understanding your own situation.* — §3.9

**Depth:** Light ("condition lessons" in §10)

- **ED-01 · Short lessons for each condition in the person's records:** what it is, what the medicines do, what to watch for, and how to live well with it.
- **ED-02 · Soft tone by design.** The agent is calm, kind and unhurried. It explains one idea at a time and checks whether the person wants more.
- **ED-03 · Vetted content.** Facts come from a library drawn from WHO and national guidance and reviewed by a physician adviser. The agent adapts the wording and order, never the facts.

---

## 11. Nutrition Corner · `NC`

> §3.8

**Depth:** Light · **Free**

**Why:** WHO names ultra-processed food as a major driver of the chronic-disease burden, and a national study found high consumption of unhealthy snacks and sugary drinks among adolescents (§2.5).

- **NC-01 · Food values for Bangladeshi food.** Search any local food and see calories, protein, sugar, salt and fat, based on the Food Composition Table for Bangladesh (FAO / University of Dhaka).
- **NC-02 · Fast-food reality check.** Pick a burger, fries and a soft drink and see the sugar in teaspoons and the salt against a day's limit. WHO advises under 5 g of salt a day and keeping free sugars below about 50 g, ideally 25 g.
- **NC-03 · Better swaps.** Each fast-food item shows a local alternative, with the numbers side by side.
- **NC-04 · Matched to the person.** Someone with diabetes sees sugar highlighted first; someone with high blood pressure sees salt.
- **NC-05 · Short quizzes** for younger users.
- **NC-06 · Streaks** that make the section worth returning to.

---

## 12. Bridge Pack · `BP`

> §3.10

**Depth:** Light · BP-06 is Later

**Why:** About 450,000 Bangladeshis were treated abroad in 2023. Patients describe repeated tests and conflicting results, and after the 2024 visa curbs two patients died after missing follow-ups (§2.1).

- **BP-01 · One-page summary** for a new doctor, a second opinion or treatment abroad.
- **BP-02 · Every brand mapped to its generic name and strength,** for example Seclo 20 → omeprazole 20 mg, which a doctor outside Bangladesh cannot otherwise work out.
- **BP-03 · Readable by a foreign doctor** (Shahed's need, §5).
- **BP-04 · Share by QR code.**
- **BP-05 · Share by a link that expires.**
- **BP-06 · Sold on its own** at Tk 999 to people who are not subscribers and are travelling for treatment (later revenue, §7).

---

## 13. Follow-up bridge · `FB`

> §3.10

**Depth:** Unassigned

- **FB-01 · Foreign discharge summary → Bangla follow-up plan.** A returning patient uploads a discharge summary from abroad and gets a follow-up plan in Bangla.
- **FB-02 · Follow-up reminders** set from that plan.

---

## 14. Emergency card · `EC`

> §3.10

**Depth:** Light · **Free for everyone**

- **EC-01 · A QR code for the lock screen or wallet.**
- **EC-02 · What the QR shows:** blood group, allergies, conditions, current medicines and emergency contacts.
- **EC-03 · Free for everyone,** so the network can grow (§1, §7).

---

## 15. Vitals log · `VL`

> §3.10

**Depth:** Unassigned

- **VL-01 · Readings entered at home:** blood pressure, blood sugar and weight.
- **VL-02 · Readings appear on the timeline.**
- **VL-03 · Trend charts** for each reading.

---

## 16. Child vaccination tracker · `VX`

> §3.10

**Depth:** Unassigned

- **VX-01 · Due dates** from the national immunisation schedule.
- **VX-02 · Reminders to the carer.**

---

## 17. The grounded AI pipeline · `PL`

> §4 How it works

> *"Rules and official data decide what is true. The language model only puts it into words."*

Four of the five steps are the team's own logic and data. This is MediBridge's answer to the rulebook's warning that products which "only put a simple screen over an outside AI API ... will lose a lot of marks" (Rulebook §7.2).

```mermaid
flowchart LR
    A["1 · Ingest"] --> B["2 · Structure"] --> C["3 · Ground"] --> D["4 · Reason"] --> E["5 · Explain"]
```

Steps 1–4 are the team's own code, official datasets and fixed rules. Step 5 is the language model, which must cite a fact or decline.

| Step | ID | What the team builds | Data and tools |
|---|---|---|---|
| 1 · Ingest | PL-01 | Upload flow; text extraction from PDFs and printed scans; guided form for typed entry | Gemini multimodal or Google Vision, which supports printed Bengali |
| 2 · Structure | PL-02 | One record format for medicines, doses, lab values, diagnoses and visits, with Bangla text normalised | A health-record schema modelled on the FHIR standard used by DGHS |
| 3 · Ground | PL-03 | Brand → generic → strength matching | DGDA registry of 39,196 products; a CC-BY dataset of Bangladeshi medicines (Mendeley) |
| | PL-04 | Reference-range engine for lab values | |
| | PL-05 | Parser for dose patterns such as 1+0+1 | |
| 4 · Reason | PL-06 | Timeline linking | Rule tables owned by the team and reviewed by a physician adviser |
| | PL-07 | Reminder scheduling | |
| | PL-08 | Duplicate-medicine and allergy checks | |
| | PL-09 | Hereditary rules | |
| | PL-10 | Donor matching | |
| | PL-11 | Specialty routing | |
| 5 · Explain | PL-12 | Summaries, plain-Bangla explanations, lessons and Doel's replies, generated only from structured facts | Gemini 3 Flash for Bangla text; Bengali text-to-speech; Bangla speech recognition (whisper-large-v3-turbo-bn) |

- **PL-13 · Cite or decline.** The language model must cite a fact or decline to answer.
- **PL-14 · Rule tables reviewed by a physician.** The team owns the rule tables (hereditary, warning signs and the other step-4 rules), and a physician adviser reviews them (§4, §13; a full review is on the roadmap).
- **PL-15 · Handwritten medicine-name recogniser (later).** Two public datasets of Bangladeshi handwritten prescriptions (78 medicine classes; RxHandBD) let the team add one later.

**Platform (§4)**

- React web app, installable on a phone
- Python or Node backend
- Postgres database on Supabase
- Leaflet with OpenStreetMap for maps
- Web push for reminders, with SMS as a fallback
- SSLCommerz for bKash, Nagad and card payments
- The whole stack runs on free tiers that need no international card

---

## 18. Safety, privacy and ethics · `SP`

> §9 and §11

**Depth:** Cross-cutting; applies to every module

- **SP-01 · Information, not medical advice.** Explanations come only from the person's own documents and the vetted library.
- **SP-02 · Refuses to diagnose or change a dose.**
- **SP-03 · Fixed rules raise warning signs,** not the language model.
- **SP-04 · Clear disclaimers** (§11).
- **SP-05 · Consent for family reminders.** Nothing about one person's health reaches a relative unless that person switches sharing on. Reminders name a condition category only.
- **SP-06 · Dependents.** A carer manages a child's profile; release hands full control to the new owner.
- **SP-07 · Export records at any time.**
- **SP-08 · Delete records at any time.**
- **SP-09 · Encrypted in storage and in transit.**
- **SP-10 · Exports in the national FHIR format,** so a person's records can fit into the government's Shareable Health Record and e-health card later (§6, §11).
- **SP-11 · The demo uses invented patients only.**
- **SP-12 · Production AI runs on a paid tier that does not train on user data.**
- **SP-13 · Follows Bangladesh's 2025 personal data protection ordinance.**
- **SP-14 · Blood safeguards.** No payment between donors and recipients, and the provenance card complements the hospital's screening (BB-10, BB-11).
- **SP-15 · AI transparency.** The README lists every AI tool used (§10, day 10).

---

## 19. Plans, pricing and payments · `PAY`

> §7

**Depth:** Working for payment, using a sandbox · PAY-05–07 are Later

| ID | Plan | Monthly | Yearly (proposed: pay for ten months) |
|---|---|---|---|
| PAY-01 | Individual | Tk 100 | Tk 1,000 |
| PAY-02 | Family | Tk 100 + Tk 50 for each additional member | Tk 1,000 + Tk 500 for each additional member |
| | *Example: family of four* | *Tk 250* | *Tk 2,500* |
| PAY-03 | Free tier (recommended) | Tk 0 | Emergency card, Blood Bridge, Nutrition Corner and the first five records |

- **PAY-04 · Pay by bKash, Nagad or card** through SSLCommerz, in sandbox mode during the build.
- **PAY-05 · Bridge Pack on its own** at Tk 999 for non-subscribers travelling for treatment.
- **PAY-06 · Employer and NGO plans** that sponsor family subscriptions for staff or low-income households (roadmap: April–September 2027).
- **PAY-07 · Second-opinion referrals** from private hospitals, always labelled and never affecting ranking.

**Status:** the monthly prices are the team's decision. The yearly discount and the free tier are proposals still to be decided (§13).

---

## 20. Growth and onboarding · `GRO`

> §7, *How families will find it*

- **GRO-01 · At the point of paper.** A QR code on the diagnostic centre's report envelope or at the pharmacy counter: *"Scan to keep this report forever."*
- **GRO-02 · Through people who already organise patients:** diabetic associations, thalassaemia foundations and university blood clubs.
- **GRO-03 · Through the children who pay:** sons and daughters in Dhaka or abroad who want to look after parents at home.
- **GRO-04 · Blood-network invitations.** Doel invites people to grow Blood Bridge. An account can issue five invitations per calendar month. Each new member who registers through the link and opts into the network earns the sender seven days of the Family plan.

The pilot and QR onboarding at pharmacies and diagnostic centres are on the roadmap (RM-01, RM-06).

---

## 21. Impact measurement · `IMP`

> §8 SDG alignment

**Depth:** Unassigned

| ID | SDG target | How MediBridge contributes | What it measures |
|---|---|---|---|
| IMP-01 | **3.8** Universal health coverage, including access to quality essential health-care services | A portable record cuts repeat tests and lost history. Plain-language explanation makes care usable. A local second opinion comes before costly travel. | Records digitised per user; share of users reporting an avoided repeat test; second opinions obtained locally |
| IMP-02 | **3.4** Reduce premature deaths from non-communicable diseases by one third by 2030 | Medicine reminders with family follow-up; hereditary reminders that prompt early screening; food awareness | Doses ticked as a share of doses scheduled; share of reminded relatives who record a screening test |
| IMP-03 | **10.2** Inclusion of all, irrespective of age or disability | Voice, pictures, large text and colour-safe themes | Share of sessions using an accessibility setting; task completion by users aged 60 and over |

---

## 22. Supporting features the flows depend on · `SUP`

The proposal doesn't list these as features, but its flows and its eight-minute demo can't work without them.

- **SUP-01 · Sign-up and sign-in.** Day 1 of the build includes sign-in, and demo step 1 is "Rima signs up".
- **SUP-02 · Health profile basics:** age, blood group, allergies, conditions and emergency contacts. EC-02, BB-01, MED-10, DL-02 and NC-04 all read them.
- **SUP-03 · Relationship type on family links.** Hereditary rules apply to *blood* relatives only, and a spouse is not one. Each link needs a relationship (parent, child, sibling, spouse and so on) as well as a role.
- **SUP-04 · A dependent can use their own phone.** In demo step 4 the father ticks his dose "on a second phone".
- **SUP-05 · Home (Today) screen** where today's doses and gentle reminders appear (demo step 5).
- **SUP-06 · "Why this flag?" view** that shows the rule behind a flag. In demo step 8 the team "shows the judges the rule table behind one flag".
- **SUP-07 · Location**, from GPS or an area picker, for finding donors and hospitals nearby (BB-04, CF-01).
- **SUP-08 · Donor opt-in and screening questionnaire,** which BB-04 to BB-07 depend on.
- **SUP-09 · Sharing and consent settings** in one place (HR-03, BB-07, BP-05).
- **SUP-10 · Plan limits.** The app counts records against the free tier's first five and offers an upgrade.
- **SUP-11 · Bangla-first interface,** with English for anything a foreign doctor must read, such as the Bridge Pack. More languages are a later roadmap item.
- **SUP-12 · Demo seed data:** an invented family (§9; build day 10).
- **SUP-13 · Notification delivery:** web push for reminders and SMS as the fallback for missed-dose alerts (§4, §7).

---

## 23. Roadmap · `RM`

> §12 and phase 2 items

| When | Milestones |
|---|---|
| By 5 Dec 2026 | User interviews, deck, video and static mock-up submitted |
| 11–21 Dec 2026 | Working product built and shown at Demo Day |
| Jan–Mar 2027 | **RM-01** pilot with one diagnostic centre and one university blood club · **RM-02** physician review of all rule tables · **RM-03** Android app |
| Apr–Sep 2027 | **RM-04** directory update agents (CF-07) · **RM-05** link to the national health record · **RM-06** QR onboarding at pharmacies and diagnostic centres · **RM-07** employer plans (PAY-06) |
| Later | **RM-08** drug-interaction checks · **RM-09** insurer partnerships · **RM-10** more languages · **RM-11** handwritten medicine-name recogniser (PL-15) |

---

## Coverage check: every proposal section is accounted for

| Proposal section | Covered by |
|---|---|
| Cover and §1 Summary | At a glance · BB-12 · EC-03 · PAY-01–03 |
| §2 The problem | The "Why" line in each module |
| §3.1 Health Timeline | TL-01–14 · MED-01–06 · HR-01–07 |
| §3.2 Blood Bridge | BB-01–12 |
| §3.3 Family Care | FC-01–07 |
| §3.4 Care Finder | CF-01–09 |
| §3.5 Doel | DL-01–10 |
| §3.6 Plain-language explainer | EX-01–06 |
| §3.7 Accessibility and comfort | AX-01–18 |
| §3.8 Nutrition Corner | NC-01–06 |
| §3.9 Condition education | ED-01–03 |
| §3.10 Additional features | BP-01–06 · FB-01–02 · EC-01–03 · MED-07–10 · VL-01–03 · VX-01–02 |
| §4 How it works | PL-01–15 · TL-03–04 · Platform |
| §5 Users and market | Personas (At a glance) |
| §6 Competition | Core and supporting (At a glance) · TL-14 · SP-10 |
| §7 Business model | PAY-01–07 · GRO-01–03 |
| §8 SDG alignment | IMP-01–03 |
| §9 Safety, privacy and ethics | SP-01–15 |
| §10 Build plan | Depth and Round 1 tags · SUP-01–13 |
| §11 Risks | SP-04 · EX-06 · CF-04 · CF-09 · TL-04 |
| §12 Roadmap | RM-01–11 |
| §13 Before submission | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md), Phase 0 |
