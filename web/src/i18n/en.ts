import type { Translation } from './bn'

export const en: Translation = {
  app: {
    name: 'MediBridge',
    tagline: 'Your family’s health, in one place.',
    promise: 'One health timeline for the whole family, explained in plain Bangla.',
    prototype: 'Prototype · sample data',
    prototypeDetail: 'Every patient and record here is invented.',
  },
  common: {
    close: 'Close',
    back: 'Back',
    next: 'Next',
    reset: 'Reset to default',
    selected: 'Selected',
  },
  record: {
    rx: 'Prescription',
    lab: 'Lab report',
    stay: 'Hospital stay',
    vax: 'Vaccine or blood donation',
    visit: 'Doctor visit',
    linked: 'Linked records',
  },
  settings: {
    theme: {
      label: 'Colour theme',
      default: 'MediBridge',
      defaultHint: 'The standard colours',
      dark: 'Dark',
      darkHint: 'Easy on the eyes in low light',
      contrast: 'High contrast',
      contrastHint: 'The clearest text and lines',
      cvdRg: 'Red–green safe',
      cvdRgHint: 'If red and green are hard to tell apart',
      cvdBy: 'Blue–yellow safe',
      cvdByHint: 'If blue and yellow are hard to tell apart',
      mono: 'Monochrome',
      monoHint: 'No colour: tell records apart by shape and style',
    },
    textSize: {
      label: 'Text size',
      hint: 'Make all text up to 200% larger',
      smaller: 'Smaller text',
      larger: 'Larger text',
    },
    language: {
      label: 'Language',
    },
    simple: {
      label: 'Simple Mode',
      hint: 'Large buttons and one task per screen',
    },
    dyslexia: {
      label: 'Dyslexia-friendly text',
      hint: 'More space between words and lines',
    },
    motion: {
      label: 'Animation',
      system: 'Follow device',
      reduce: 'Reduced',
      full: 'Full',
    },
  },
  design: {
    eyebrow: 'Design system',
    title: 'Shetu',
    subtitle:
      'Every MediBridge screen takes its colours, type and shapes from here. Change the theme or the text size and the whole page restyles at once.',
    controls: 'Try it yourself',
    colours: 'Colour',
    coloursNote: 'A theme only swaps these colours; the screens themselves stay the same.',
    tokens: {
      brand: 'Brand',
      brandSoft: 'Brand, soft',
      accent: 'Accent',
      accentSoft: 'Accent, soft',
      ink: 'Text',
      muted: 'Secondary text',
      surface: 'Card',
      bg: 'Background',
      line: 'Line',
      danger: 'Warning',
      info: 'Information',
    },
    glyphs: 'Record shapes',
    glyphsNote:
      'Shape and label carry the meaning, never colour alone. Even in the monochrome theme, every record type is easy to tell apart.',
    suggested: 'suggested',
    onTimeline: 'How they sit on a timeline',
    cvdNote:
      'The colour-safe themes were chosen by simulating colour blindness, so record colours stay clearly apart.',
    type: 'Type',
    typeDisplay: 'Headings',
    typeBody: 'Body text',
    typeBodySample:
      'One in the morning, one at night, after food. Medicine names stay exactly as printed on the box.',
    numbers: 'Numbers, dates and money',
    components: 'Buttons and chips',
    buttonPrimary: 'Add a prescription',
    buttonSecondary: 'Explain in plain Bangla',
    buttonGhost: 'Maybe later',
    chipVerified: 'Registry verified',
    chipAbove: 'Above the target',
    chipNormal: 'Normal',
  },
  landing: {
    comingTitle: 'Prototype in progress',
    comingBody:
      'The Round 1 mock-up is being added step by step this week. Meanwhile, take a look at our design system.',
    seeDesign: 'See the design system',
  },
  notFound: {
    title: 'This page doesn’t exist',
    body: 'The address may have changed.',
    home: 'Back to the start',
  },
}
