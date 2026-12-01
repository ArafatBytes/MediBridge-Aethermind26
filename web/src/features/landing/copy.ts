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
    switchLang: L('Switch to English', 'বাংলায় দেখুন'),
    otherLang: L('EN', 'বাং'),
  },

  hero: {
    badge: L('বাংলাদেশের পরিবারের জন্য তৈরি', 'Made for families in Bangladesh'),
    badgeTag: L('প্রোটোটাইপ', 'Prototype'),
    titleA: L('পরিবারের সব স্বাস্থ্য তথ্য,', 'Your family’s health,'),
    titleEm: L('সহজ বাংলায়', 'explained'),
    titleB: L('বোঝানো।', 'in plain Bangla.'),
    sub: L(
      'কাগজের প্রেসক্রিপশন আর রিপোর্ট এক টাইমলাইনে। প্রতিটি ফল আব্বার বোঝার মতো ভাষায়। ওষুধের সময় মনে করিয়ে দেওয়া, আর দরকারের মুহূর্তে যাচাই করা রক্তদাতা।',
      'Paper prescriptions and lab reports become one family timeline. Every result in words Abba understands. Gentle medicine reminders, and a verified blood donor when minutes matter.',
    ),
    ctaPrimary: L('গাইডেড ট্যুর শুরু করুন', 'Take the guided tour'),
    ctaSecondary: L('কীভাবে কাজ করে', 'See how it works'),
    ctaOwn: L('অথবা নিজে ঘুরে দেখুন', 'or explore on your own'),
    trust: [
      L('বাংলা আগে', 'Bangla first'),
      L('WCAG 2.2 AA', 'WCAG 2.2 AA'),
      L('৬টি রঙ-নিরাপদ থিম', '6 colour-safe themes'),
      L('লেখা ২০০% পর্যন্ত বড়', 'Text up to 200%'),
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
    bloodFound: L('কাছেই ৩ জন যাচাই করা দাতা', '3 verified donors nearby'),
    doel: L('ওষুধের সময় হয়েছে!', 'Medicine time!'),
  },

  marquee: [
    L('পরিবারের টাইমলাইন', 'Family timeline'),
    L('সহজ বাংলায় ব্যাখ্যা', 'Plain-Bangla explainer'),
    L('ছবিতে ওষুধের সময়', 'Picture schedule'),
    L('ওষুধ মনে করানো', 'Dose reminders'),
    L('পরিবারে শেয়ার', 'Family sharing'),
    L('রক্তদাতা খোঁজা', 'Blood donor match'),
    L('রঙ-নিরাপদ থিম', 'Colour-safe themes'),
    L('লেখা ২০০%', 'Text up to 200%'),
    L('ডিসলেক্সিয়া ফন্ট', 'Dyslexia font'),
    L('ফোকাস মোড', 'Focus mode'),
    L('টিকার সময়সূচি', 'Vaccine schedule'),
    L('শুনে বোঝা', 'Read-along audio'),
  ],

  bridges: {
    eyebrow: L('তিনটি সেতু', 'Three bridges'),
    title: L('কাগজ, পরিবার আর রক্তদাতা, এক অ্যাপে।', 'Paper, family and donors, in one app.'),
    sub: L(
      'প্রতিটি কার্ড ছুঁয়ে দেখুন। এগুলো আসল অ্যাপের মতোই কাজ করে।',
      'Every card below is live. Tap around; it behaves like the real app.',
    ),
    records: {
      tag: L('রেকর্ডের সেতু', 'Records bridge'),
      title: L('সব কাগজ, এক টাইমলাইনে', 'Every paper, one timeline'),
      body: L(
        'প্রতিটি রেকর্ডের নিজস্ব আকার। একটি বেছে নিন, দেখুন কোনটা থেকে কোনটা এল।',
        'Each record type has its own shape. Pick one to see what led to what.',
      ),
      led: L('এর ফলে', 'Led to'),
    },
    explain: {
      tag: L('সহজ ভাষা', 'Plain words'),
      title: L('রিপোর্টের ভাষা থেকে মুখের ভাষায়', 'From report-speak to plain speech'),
      report: L('রিপোর্টে লেখা', 'Report says'),
      plain: L('মেডিব্রিজ বলে', 'MediBridge says'),
      reportText: L('HbA1c: 8.1 % (Ref 4.0–5.6). Impression: poorly controlled T2DM.', 'HbA1c: 8.1 % (Ref 4.0–5.6). Impression: poorly controlled T2DM.'),
      plainText: L(
        'গত তিন মাসে আব্বার রক্তে গড় চিনি বেশি ছিল। লক্ষ্য ৭%-এর নিচে। ডাক্তারকে জিজ্ঞেস করুন ওষুধ বদলাতে হবে কি না।',
        'Abba’s average blood sugar over the last three months was high. The goal is under 7%. Ask the doctor whether his medicines need to change.',
      ),
      note: L('পরামর্শ নয়, শুধু ব্যাখ্যা।', 'An explanation, never advice.'),
    },
    care: {
      tag: L('যত্নের সেতু', 'Care bridge'),
      title: L('ছবিতে বোঝা ওষুধের সময়', 'Medicine times anyone can read'),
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
      tag: L('পরিবার', 'Family'),
      title: L('যে যত্ন নেয়, সে-ই দেখে', 'The people who care, in the loop'),
      roles: {
        rima: L('অ্যাকাউন্ট চালান · সব দেখেন', 'Runs the account · sees everything'),
        abba: L('রিমা দেখাশোনা করেন · ১টি ডোজ বাকি', 'Rima manages · 1 dose missed'),
        ayra: L('রিমা দেখাশোনা করেন · টিকা ১০ দিনে', 'Rima manages · vaccine in 10 days'),
      },
    },
    blood: {
      tag: L('রক্তের সেতু', 'Blood bridge'),
      title: L('যাচাই করা দাতা, মিনিটের মধ্যে', 'Verified donors, in minutes'),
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
    title: L('একটি ছবি তুলুন। বাকিটা মেডিব্রিজের।', 'Snap one photo. MediBridge does the rest.'),
    steps: [
      {
        title: L('কাগজের ছবি তুলুন', 'Photograph the paper'),
        body: L(
          'প্রেসক্রিপশন, ল্যাব রিপোর্ট বা ছাড়পত্র। হাতের লেখাও চলবে।',
          'A prescription, a lab report or a discharge sheet. Handwriting works too.',
        ),
      },
      {
        title: L('সহজ বাংলায় বুঝে নিন', 'Understand it in plain Bangla'),
        body: L(
          'ব্র্যান্ড নাম থেকে আসল ওষুধ, কেন খাবেন, কখন খাবেন। অস্বাভাবিক ফলের সহজ ব্যাখ্যা।',
          'Brand names become real medicines, with why and when to take them. Unusual results explained simply.',
        ),
      },
      {
        title: L('পরিবার সঙ্গে থাকে', 'The family stays in step'),
        body: L(
          'রেকর্ড টাইমলাইনে যোগ হয়, রিমা খবর পান, আর আব্বার ফোনে ওষুধের সময় চলে আসে।',
          'The record joins the timeline, Rima is told, and Abba’s phone starts the reminders.',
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
    title: L('আব্বার চোখ, আয়রার মা, আর আপনার জন্যও।', 'For Abba’s eyes, Ayra’s mum, and you.'),
    sub: L(
      'দেশের প্রায় ৮% পুরুষ লাল-সবুজ রঙ আলাদা করতে পারেন না। তাই মেডিব্রিজে কোনো তথ্য শুধু রঙে বলা হয় না। নিজে চেষ্টা করুন।',
      'About 8% of men can’t tell red from green, so MediBridge never says anything with colour alone. Try it yourself.',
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
      L('অ্যানিমেশন কমানো ও ফোকাস মোড', 'Reduced motion and Focus Mode'),
      L('স্ক্রিন রিডার আর কিবোর্ডে পুরো ব্যবহার', 'Fully usable by screen reader and keyboard'),
    ],
  },

  impact: {
    eyebrow: L('কেন দরকার', 'Why it matters'),
    title: L('বাংলাদেশের আসল সমস্যার জন্য তৈরি।', 'Built for the problems Bangladesh actually has.'),
    stats: [
      {
        value: 13.9,
        suffix: L(' মিলিয়ন', 'M'),
        decimals: 1,
        label: L('মানুষের ডায়াবেটিস আছে, অর্ধেকই জানেন না', 'people live with diabetes, and at least half don’t know it'),
      },
      {
        value: 54.83,
        suffix: L('%', '%'),
        decimals: 2,
        label: L('রোগী ঠিকমতো ওষুধ খান (রংপুরের একটি কেন্দ্রে)', 'of patients at a Rangpur clinic took their medicines well'),
      },
      {
        value: 62.92,
        suffix: L('%', '%'),
        decimals: 2,
        label: L('কার্যকর সাক্ষরতার হার, তাই রিপোর্ট বোঝা কঠিন', 'functional literacy, so medical reports stay out of reach'),
      },
      {
        value: 30,
        suffix: L('%', '%'),
        decimals: 0,
        prefix: L('~', '~'),
        label: L('রক্ত আসে স্বেচ্ছা দাতার কাছ থেকে, বছরে দরকার ~৯.৫ লাখ ব্যাগ', 'of the ~950,000 blood units needed a year come from volunteers'),
      },
    ],
    source: L('সূত্র: আমাদের প্রস্তাবনার §২-এ উদ্ধৃত গবেষণা।', 'Sources: studies cited in our proposal, §2.'),
    sdg: L('জাতিসংঘের টেকসই উন্নয়ন লক্ষ্য ৩: সুস্বাস্থ্য ও কল্যাণ', 'UN Sustainable Development Goal 3: good health and well-being'),
  },

  cta: {
    title: L('রিমার পরিবারের সঙ্গে', 'Spend a day with'),
    titleEm: L('একটি দিন কাটান।', 'Rima’s family.'),
    body: L(
      'আব্বার ওষুধ, আয়রার টিকা আর একটি জরুরি রক্তের অনুরোধ। পুরো গল্পটা ডেমোতে।',
      'Abba’s medicines, Ayra’s vaccines and an urgent blood request. The whole story is in the demo.',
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
