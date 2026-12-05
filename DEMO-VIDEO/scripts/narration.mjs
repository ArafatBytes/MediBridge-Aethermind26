// The narration, one entry per spoken sentence.
// `text` is what the caption shows. `say` (optional) is what the voice engine reads
// when a name needs a phonetic spelling.
// Scenes play in this order; each scene's length follows its lines.

export const VOICE = process.env.VOICE ?? "af_heart"; // a soft female voice (Kokoro)
export const SPEED = Number(process.env.SPEED ?? 1);

export const scenes = [
  {
    id: "intro",
    lines: [
      {
        text: "Meet Doel, your family's health companion, named after Bangladesh's national bird.",
        say: "Meet Doh-el, your family's health companion, named after Bangladesh's national bird.",
      },
      {
        text: "This is MediBridge, by Team Apocalypse: one health timeline for the whole family, explained in English and Bangla.",
        say: "This is Medi Bridge, by Team Apocalypse: one health timeline for the whole family, explained in English and Bahngla.",
      },
    ],
  },
  {
    id: "problem",
    lines: [
      { text: "In Bangladesh, a family's medical history lives in a drawer of paper. Files get lost, and tests get repeated." },
      { text: "Four in ten chronic-disease patients have limited health literacy. Doses get missed." },
      { text: "And when blood is needed, families turn to strangers." },
    ],
  },
  {
    id: "bridges",
    lines: [
      {
        text: "MediBridge builds three bridges: from paper to a timeline, from jargon to understanding, and from coping alone to a family caring together.",
        say: "Medi Bridge builds three bridges: from paper, to a timeline. From jargon, to understanding. And from coping alone, to a family caring together.",
      },
    ],
  },
  {
    id: "timeline",
    lines: [
      { text: "Start with a photo. Any prescription or lab report becomes a point on one visual health timeline." },
      { text: "Every record type has its own shape and colour, and related records are linked." },
      { text: "Medicines are checked against the national drug registry, and abnormal values are flagged." },
    ],
  },
  {
    id: "explain",
    lines: [
      {
        text: "Tap any record, and Doel explains it in plain Bangla, read aloud sentence by sentence.",
        say: "Tap any record, and Doh-el explains it in plain Bahngla, read aloud, sentence by sentence.",
      },
      { text: "Picture schedules show a sun for morning and a moon for night, with questions to ask your doctor." },
    ],
  },
  {
    id: "family",
    lines: [
      { text: "Reminders arrive at every dose time, and each dose is ticked off as it is taken." },
      { text: "So a daughter in Dhaka can see that her father back home took his medicine, and she is alerted if a dose is missed." },
      { text: "With consent, family links also prompt relatives to screen for hereditary conditions." },
    ],
  },
  {
    id: "blood",
    lines: [
      { text: "When blood is needed, Blood Bridge ranks compatible donors nearby by distance, eligibility and reliability." },
      { text: "Every donor card shows a verified blood group and donation history. It is always free, and no money ever changes hands." },
    ],
  },
  {
    id: "more",
    lines: [
      { text: "Travelling for treatment? The Bridge Pack puts a whole history on one page, with every brand mapped to its generic name, shared by QR code." },
      { text: "Plus a free emergency card, a care finder, and lessons for living well." },
    ],
  },
  {
    id: "inclusive",
    lines: [
      {
        text: "And MediBridge is built for everyone.",
        say: "And Medi Bridge is built for everyone.",
      },
      { text: "Simple Mode gives older users large buttons and one action per screen." },
      { text: "For people who cannot read, every screen can be read aloud, and voice questions are coming next." },
      { text: "For colour blindness, there are three colour-safe themes, and shapes carry the meaning, never colour alone." },
      { text: "Text grows to two hundred percent, with high contrast, a dyslexia-friendly font, Focus Mode and reduced motion." },
      {
        text: "And it works fully by keyboard and screen reader, in Bangla and in English.",
        say: "And it works fully by keyboard and screen reader, in Bahngla and in English.",
      },
    ],
  },
  {
    id: "trust",
    lines: [
      { text: "Rules and official data decide what is true. The AI only puts it into words, and must cite a fact or decline." },
      {
        text: "Doel never diagnoses, never changes a dose, and your records always stay yours.",
        say: "Doh-el never diagnoses, never changes a dose, and your records always stay yours.",
      },
    ],
  },
  {
    id: "outro",
    lines: [
      {
        text: "MediBridge. Your family's health, in one place.",
        say: "Medi Bridge. Your family's health, in one place.",
      },
      { text: "Made with care, by Team Apocalypse." },
    ],
  },
];
