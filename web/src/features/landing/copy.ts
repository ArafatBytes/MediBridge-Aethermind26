import type { Localized } from '@/data/types'

/** Landing page words, Bangla first. Kept beside the page so both languages are edited together. */
const L = (bn: string, en: string): Localized => ({ bn, en })

export const COPY = {
  skip: L('মূল অংশে যান', 'Skip to content'),
  nav: {
    label: L('প্রধান', 'Main'),
    bridges: L('ফিচার', 'Features'),
    how: L('কীভাবে কাজ করে', 'How it works'),
    access: L('সবার জন্য', 'Accessibility'),
    impact: L('কেন দরকার', 'Why it matters'),
    demo: L('ট্যুর শুরু করুন', 'Take the tour'),
    menu: L('মেনু', 'Menu'),
    close: L('মেনু বন্ধ করুন', 'Close menu'),
  },

  hero: {
    badge: L('বাংলাদেশের পরিবারের জন্য তৈরি', 'Made for families in Bangladesh'),
    badgeTag: L('প্রোটোটাইপ', 'Prototype'),
    titleA: L('ছড়ানো কাগজ থেকে', 'From loose papers to'),
    titleEm: L('এক টাইমলাইনে,', 'one health timeline'),
    titleB: L('পুরো পরিবারের স্বাস্থ্য।', 'for the whole family.'),
    sub: L(
      'পরিবারের সব প্রেসক্রিপশন আর রিপোর্ট তারিখ ধরে এক জায়গায়। মেডিব্রিজ প্রতিটি কাগজ সহজ বাংলায় লিখে ও পড়ে বোঝায়, সময়মতো ওষুধের কথা মনে করায়, আর দরকারে রক্তদাতা বা কাছের হাসপাতাল খুঁজতে সাহায্য করে।',
      'Every prescription and lab report your family has, in date order. MediBridge explains each one in plain Bangla, by text and voice, helps everyone take medicines on time, and points to the next step in care: a blood donor or a nearby hospital.',
    ),
    ctaPrimary: L('গাইডেড ট্যুর শুরু করুন', 'Take the guided tour'),
    ctaSecondary: L('কীভাবে কাজ করে', 'See how it works'),
    ctaOwn: L('অথবা নিজে ঘুরে দেখুন', 'or explore on your own'),
    trust: [
      L('রেকর্ড পরিবারের নিজের হাতে', 'Records your family owns'),
      L('লেখা, কণ্ঠ আর ছবিতে বোঝা', 'Text, voice and pictures'),
      L('দূর থেকেও মা-বাবার যত্ন', 'Care for parents from afar'),
      L('বয়স্কদের জন্যও সহজ', 'Easy for older people too'),
    ],
    stageLabel: L(
      'মেডিব্রিজ অ্যাপের ছবি: রিমার ফোনে আব্বার ওষুধের হিসাব, পাশে আব্বার স্বাস্থ্য টাইমলাইন, সহজ ভাষায় একটি রিপোর্ট আর একটি রক্তের অনুরোধ।',
      'The MediBridge app: Abba’s medicines on Rima’s phone, with his health timeline, a lab result in plain words and a blood request beside it.',
    ),
  },

  phone: {
    greeting: L('শুভ সকাল, রিমা', 'Good morning, Rima'),
    date: L('সোমবার, ৩০ নভেম্বর', 'Monday, 30 November'),
    alertTitle: L('আব্বা কাল রাতের ওষুধ খাননি', 'Abba missed last night’s dose'),
    alertBody: L('মেটফরমিন আর অ্যাটোরভাস্ট্যাটিন', 'Metformin and atorvastatin'),
    call: L('কল', 'Call'),
    dosesTitle: L('আব্বার আজকের ওষুধ', 'Abba’s medicines today'),
    morning: L('সকাল ৮:০০', '8:00 am'),
    night: L('রাত ৯:০০', '9:00 pm'),
    taken: L('খেয়েছেন', 'Taken'),
    upcoming: L('বাকি', 'Upcoming'),
    week: L('এই সপ্তাহে', 'This week'),
    vaccine: L('আয়রার এমআর টিকা', 'Ayra’s MR vaccine'),
    vaccineWhen: L('১০ দিন পর', 'In 10 days'),
    tabs: [L('হোম', 'Home'), L('টাইমলাইন', 'Timeline'), L('পরিবার', 'Family'), L('রক্ত', 'Blood')],
  },

  float: {
    timelineTitle: L('আব্বার টাইমলাইন', 'Abba’s timeline'),
    timelineNote: L('রক্ত পরীক্ষা থেকে নতুন প্রেসক্রিপশন', 'Lab report led to a new prescription'),
    takenTitle: L('আব্বা সকালের ওষুধ খেয়েছেন', 'Abba took his morning medicine'),
    takenWhen: L('সকাল ৮:১২ · এইমাত্র', '8:12 am · just now'),
    labName: L('HbA1c (৩ মাসের গড় চিনি)', 'HbA1c (3-month sugar)'),
    labValue: L('৮.১%', '8.1%'),
    labPlain: L('লক্ষ্যের চেয়ে বেশি। লক্ষ্য ৭%-এর নিচে।', 'Above target. The goal is under 7%.'),
    bloodTitle: L('B+ রক্ত দরকার', 'B+ blood needed'),
    bloodWhere: L('রংপুর মেডিকেল · আজ বিকেল ৪টা', 'Rangpur Medical · today, 4 pm'),
    bloodFound: L('কাছেই ৩ জন দাতা', '3 donors nearby'),
  },

  marquee: [
    L('পরিবারের স্বাস্থ্য টাইমলাইন', 'Family health timeline'),
    L('সহজ বাংলায় ব্যাখ্যা', 'Plain-Bangla explainer'),
    L('বাক্সের নাম থেকে আসল ওষুধ', 'Brand to generic medicine'),
    L('সময়মতো ওষুধের রিমাইন্ডার', 'Medicine reminders'),
    L('মা-বাবা ও সন্তানের যত্ন', 'Care for parents and children'),
    L('তথ্য কার্ডসহ রক্তদাতা', 'Donors you can trace'),
    L('রঙ-নিরাপদ থিম', 'Colour-safe themes'),
    L('ডাক্তারের জন্য ব্রিজ প্যাক', 'Bridge Pack for a new doctor'),
    L('ছবিতে ওষুধের সময়', 'Picture schedule'),
    L('রক্তের শর্করার ধারা', 'Blood sugar trends'),
    L('শিশুর টিকার সময়সূচি', 'Child vaccine schedule'),
    L('পড়ে শোনানো', 'Read aloud'),
  ],

  bridges: {
    eyebrow: L('তিনটি সেতু', 'Three bridges'),
    title: L('কাগজ থেকে টাইমলাইন, জটিল থেকে সহজ, একা থেকে পরিবার।', 'Paper to timeline. Jargon to understanding. Person to family.'),
    sub: L(
      'এই তিনটি দূরত্ব ঘোচাতেই মেডিব্রিজ। প্রতিটি কার্ড ছুঁয়ে দেখুন, এগুলো অ্যাপের মতোই কাজ করে।',
      'These are the three gaps MediBridge closes. Tap any card; it works as it does in the app.',
    ),
    records: {
      tag: L('সেতু ১ · কাগজ → টাইমলাইন', 'Bridge 1 · Paper → Timeline'),
      title: L('ড্রয়ারভর্তি ফাইল নয়, একটি টাইমলাইন', 'A drawer of files becomes one timeline'),
      body: L(
        'প্রেসক্রিপশন, রিপোর্ট, হাসপাতালে ভর্তি আর টিকা, সব তারিখ ধরে। একটি বেছে নিন, দেখুন কোনটা থেকে কোনটা এল।',
        'Prescriptions, reports, hospital stays and vaccines, in date order. Pick one to see what led to what.',
      ),
      led: L('এর ফলে', 'Led to'),
    },
    explain: {
      tag: L('সেতু ২ · জটিল → সহজ', 'Bridge 2 · Jargon → Plain'),
      title: L('যে রিপোর্ট পড়ে সত্যিই বোঝা যায়', 'Reports your family can understand'),
      report: L('রিপোর্টে লেখা', 'Report says'),
      plain: L('মেডিব্রিজ বলে', 'MediBridge says'),
      reportText: L('HbA1c: 8.1 % (Ref 4.0–5.6). Impression: poorly controlled T2DM.', 'HbA1c: 8.1 % (Ref 4.0–5.6). Impression: poorly controlled T2DM.'),
      plainText: L(
        'গত তিন মাসে আব্বার রক্তে গড় চিনি বেশি ছিল। লক্ষ্য ৭%-এর নিচে। ডাক্তারকে জিজ্ঞেস করুন ওষুধ বদলাতে হবে কি না।',
        'Abba’s average blood sugar over the last three months was high. The goal is under 7%. Ask the doctor whether his medicines need to change.',
      ),
      note: L('এটি তথ্য, চিকিৎসা পরামর্শ নয়।', 'Information, not medical advice.'),
    },
    care: {
      tag: L('সেতু ৩ · সময়মতো ওষুধ', 'Bridge 3 · Medicines on time'),
      title: L('“১+০+১” মানে সকাল আর রাত', '“1+0+1” becomes morning and night'),
      med: L('কমেট ৫০০', 'Comet 500'),
      generic: L('মেটফরমিন · ডায়াবেটিসের জন্য', 'Metformin · for diabetes'),
      food: L('খাবারের পরে', 'After food'),
      schedule: L('সকালে ১টি, দুপুরে নেই, রাতে ১টি', '1 in the morning, none at noon, 1 at night'),
      mark: L('রাতের ডোজ খেয়েছেন', 'Mark night dose taken'),
      marked: L('রিমাকে জানানো হয়েছে', 'Rima has been notified'),
      undo: L('আবার করুন', 'Undo'),
      week: L('এই সপ্তাহে', 'This week'),
    },
    family: {
      tag: L('সেতু ৩ · পরিবারের যত্ন', 'Bridge 3 · Family care'),
      title: L('দূরে থেকেও মা-বাবা আর সন্তানের খোঁজ', 'Look after parents and children, near or far'),
      roles: {
        rima: L('অ্যাকাউন্ট চালান · সব দেখেন', 'Runs the account · sees everything'),
        abba: L('রিমা দেখাশোনা করেন · ১টি ডোজ বাকি', 'Rima manages · 1 dose missed'),
        ayra: L('রিমা দেখাশোনা করেন · টিকা ১০ দিনে', 'Rima manages · vaccine in 10 days'),
      },
    },
    blood: {
      tag: L('সেতু ৩ · ব্লাড ব্রিজ', 'Bridge 3 · Blood Bridge'),
      title: L('রক্ত কোথা থেকে আসছে, জেনে নিন', 'Know where the blood comes from'),
      pick: L('রক্তের গ্রুপ বেছে নিন', 'Choose a blood group'),
      verified: L('যাচাই করা', 'Verified'),
      ready: L('এখন দিতে পারবেন', 'Can give now'),
      wait: L('{{n}} দিন পর', 'In {{n}} days'),
      none: L('এই এলাকায় এখন কেউ নেই। আরও দূরে খোঁজা হবে।', 'Nobody nearby yet. MediBridge would widen the search.'),
      km: L('{{n}} কিমি', '{{n}} km'),
    },
  },

  how: {
    eyebrow: L('কীভাবে কাজ করে', 'How it works'),
    title: L('হাতের কাগজ থেকে পরিবারের যত্ন, তিন ধাপে।', 'From a paper in hand to family care, in three steps.'),
    steps: [
      {
        title: L('কাগজটি যোগ করুন', 'Add the paper'),
        body: L(
          'ছবি, স্ক্যান বা পিডিএফ দিন, অথবা নিজে টাইপ করুন। হাতে লেখা হলে ওষুধের নাম আপনি মিলিয়ে নেবেন।',
          'A photo, scan or PDF, or type it in. If it is handwritten, you confirm the medicine names.',
        ),
      },
      {
        title: L('যাচাই হয়ে সহজ বাংলায়', 'Checked, then explained'),
        body: L(
          'বাক্সের নাম মেলে আসল ওষুধের সঙ্গে, পরীক্ষার ফল স্বাভাবিক সীমার সঙ্গে। তারপর সহজ কথায়: ওষুধটি কেন, কখন খাবেন।',
          'Brands are matched to their generic medicines and results to normal ranges. Then, in simple words: what each is for and when to take it.',
        ),
      },
      {
        title: L('টাইমলাইনে রেকর্ড, সময়মতো ওষুধ', 'On the timeline, and on time'),
        body: L(
          'রেকর্ডটি আব্বার টাইমলাইনে বসে আর তাঁর ফোনে রিমাইন্ডার চালু হয়। ওষুধ বাদ পড়লে রিমা জানতে পারেন।',
          'The record joins Abba’s timeline and his phone starts the reminders. If he misses a dose, Rima knows.',
        ),
      },
    ],
    scanning: L('পড়া হচ্ছে…', 'Reading…'),
    sample: L('নমুনা প্রেসক্রিপশন, ২ এপ্রিল', 'Sample prescription, 2 April'),
    found: L('৫টি ওষুধ পাওয়া গেছে', '5 medicines found'),
    addedTitle: L('নতুন প্রেসক্রিপশন যোগ হয়েছে', 'New prescription added'),
    addedBody: L('আব্বার টাইমলাইনে · ২ এপ্রিল', 'On Abba’s timeline · 2 April'),
    remindersOn: L('রিমাইন্ডার চালু: সকাল ৮টা আর রাত ৯টা', 'Reminders on: 8 am and 9 pm'),
    simulated: L('এই প্রোটোটাইপে পড়ার ধাপটি অনুকরণ করা।', 'Reading is simulated in this prototype.'),
    pause: L('থামান', 'Pause'),
    play: L('চালান', 'Play'),
  },

  access: {
    eyebrow: L('সবার জন্য', 'Built for everyone'),
    title: L('যিনি পড়তে পারেন না, তাঁর জন্যও।', 'For those who can’t read it, too.'),
    sub: L(
      'বয়স্ক মানুষ, যাঁরা চোখে কম দেখেন, রঙ আলাদা করতে পারেন না বা পড়তে জানেন না, সবার নিজের স্বাস্থ্যের কথা বোঝার অধিকার আছে। নিজে বদলে দেখুন।',
      'Older people, people with low vision or colour blindness, and people who cannot read should all be able to follow their own health. Try it yourself.',
    ),
    theme: L('থিম', 'Theme'),
    themes: {
      default: L('সাধারণ', 'Default'),
      dark: L('ডার্ক', 'Dark'),
      contrast: L('উচ্চ কনট্রাস্ট', 'High contrast'),
      'cvd-rg': L('লাল-সবুজ নিরাপদ', 'Red-green safe'),
      'cvd-by': L('নীল-হলুদ নিরাপদ', 'Blue-yellow safe'),
      mono: L('ধূসর', 'Greyscale'),
    },
    size: L('লেখার আকার', 'Text size'),
    dyslexia: L('ডিসলেক্সিয়া-বান্ধব লেখা', 'Dyslexia-friendly text'),
    apply: L('পুরো অ্যাপে চালু করুন', 'Use these settings everywhere'),
    applied: L('চালু হয়েছে', 'Applied'),
    preview: L('প্রিভিউ', 'Preview'),
    previewTitle: L('আব্বার রাতের ওষুধ', 'Abba’s night medicines'),
    previewTime: L('রাত ৯:০০ · খাবারের পরে', '9:00 pm · after food'),
    flagHigh: L('বেশি', 'High'),
    flagOk: L('স্বাভাবিক', 'Normal'),
    features: [
      L('লেখা ২০০% পর্যন্ত, লেআউট ভাঙে না', 'Text up to 200% without breaking the layout'),
      L('প্রতিটি অবস্থা আকার আর শব্দেও বলা', 'Every status also told by shape and words'),
      L('পড়ে শোনানো, আর বড় বোতামের সহজ মোড', 'Read-aloud, and a Simple Mode with large buttons'),
      L('স্ক্রিন রিডার আর কিবোর্ডে পুরো ব্যবহার', 'Fully usable by screen reader and keyboard'),
    ],
  },

  impact: {
    eyebrow: L('কেন দরকার', 'Why it matters'),
    title: L('কাগজ হারায়, লেখা বোঝা যায় না, ওষুধ বাদ পড়ে।', 'Papers get lost, words aren’t understood, doses get missed.'),
    stats: [
      {
        value: 51.4,
        suffix: L('%', '%'),
        decimals: 1,
        label: L('অংশগ্রহণকারী এখনো কাগজেই ভরসা করেন (২০২৪ সালের একটি গবেষণা)', 'of participants in a 2024 study used paper-based methods'),
      },
      {
        value: 62.92,
        suffix: L('%', '%'),
        decimals: 2,
        label: L('কার্যকর সাক্ষরতার হার, তাই অনেকেই নিজের রিপোর্ট পড়ে বোঝেন না', 'functional literacy, so many people can’t read their own reports'),
      },
      {
        value: 54.83,
        suffix: L('%', '%'),
        decimals: 2,
        label: L('রোগী ঠিকমতো ওষুধ খান (রংপুরের একটি উচ্চ রক্তচাপ কেন্দ্রে)', 'of patients at a Rangpur hypertension centre took their medicines well'),
      },
      {
        value: 13.9,
        suffix: L(' মিলিয়ন', 'M'),
        decimals: 1,
        label: L('মানুষের ডায়াবেটিস আছে, অন্তত অর্ধেকই তা জানেন না', 'people live with diabetes, and at least half don’t know it'),
      },
    ],
    source: L('সূত্র: আমাদের প্রস্তাবনার §২-এ উদ্ধৃত গবেষণা।', 'Sources: studies cited in our proposal, §2.'),
    sdg: L('জাতিসংঘের টেকসই উন্নয়ন লক্ষ্যমাত্রা ৩.৮, ৩.৪ ও ১০.২', 'UN Sustainable Development targets 3.8, 3.4 and 10.2'),
  },

  cta: {
    title: L('কাগজ থেকে টাইমলাইন,', 'From paper to timeline,'),
    titleEm: L('নিজেই দেখে নিন।', 'see it for yourself.'),
    body: L(
      'রিমা ঢাকায়, আব্বা রংপুরে। দেখুন, আব্বার কাগজ কীভাবে টাইমলাইনে বসে, সহজ বাংলায় বোঝা যায়, আর ওষুধ বাদ পড়লে রিমা জানতে পারেন।',
      'Rima is in Dhaka, her father in Rangpur. See his papers join one timeline, explained in plain Bangla, and how she knows when he misses a dose.',
    ),
    primary: L('গাইডেড ট্যুর শুরু করুন', 'Start the guided tour'),
    secondary: L('ডিজাইন সিস্টেম', 'Design system'),
    note: L('কাল্পনিক পরিবারের তথ্য। কোনো আসল রোগীর তথ্য নেই।', 'An invented family. No real patient data.'),
  },

  footer: {
    tagline: L('পুরো পরিবারের জন্য একটি স্বাস্থ্য টাইমলাইন, সহজ বাংলায়।', 'One health timeline for the whole family, in plain Bangla.'),
    product: L('অ্যাপ', 'Product'),
    project: L('প্রকল্প', 'Project'),
    links: {
      timeline: L('টাইমলাইন', 'Timeline'),
      home: L('হোম', 'Home'),
      design: L('ডিজাইন সিস্টেম', 'Design system'),
      code: L('সোর্স কোড', 'Source code'),
    },
    event: L('Aethermind 2026 · ট্র্যাক ২.২ · চিকিৎসা ও স্বাস্থ্যসেবা', 'Aethermind 2026 · Track 2.2 · Medical & Healthcare'),
    licence: L('MIT লাইসেন্সে ওপেন সোর্স', 'Open source under the MIT licence'),
  },
} as const

export const REPO_URL = 'https://github.com/ArafatBytes/MediBridge-Aethermind26'
