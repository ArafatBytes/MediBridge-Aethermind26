/**
 * Words for the guided tour. Bangla is the source language; English must mirror its keys.
 * Button names from the finished screens arrive as {{variables}}, so a hint always
 * quotes a button exactly as its screen shows it.
 */
export const tourBn = {
  title: 'গাইডেড ট্যুর',
  stepOf: 'ধাপ {{n}} / {{total}}',
  pill: 'ট্যুর · {{n}} / {{total}}',
  pillDone: 'ট্যুর · শেষ',
  minimise: 'ট্যুরের কার্ড ছোট করুন',
  screen: 'রাউন্ড ১ · স্ক্রিন {{n}}',
  tryThis: 'চেষ্টা করে দেখুন',
  back: 'আগের ধাপ',
  end: 'ট্যুর শেষ করুন',
  restart: 'আবার শুরু করুন',
  away: 'আপনি এখন অন্য স্ক্রিনে আছেন।',
  goToStep: 'এই ধাপে নিয়ে যান',
  announce: 'ধাপ {{n}} / {{total}}: {{title}}। {{body}}',
  announceClosing: '{{title}}। {{body}}',
  ended: 'ট্যুর শেষ হয়েছে',
  endedBody: 'আবার দেখতে চাইলে মেডিব্রিজের প্রথম পাতায় “গাইডেড ট্যুর শুরু করুন” চাপুন।',
  steps: {
    home: {
      title: 'রিমার সকাল',
      body: 'রিমা থাকেন ঢাকায়, আব্বা রংপুরে। এক স্ক্রিনেই তিনি জানতে পারেন আব্বার দিন কেমন যাচ্ছে।',
      hints: [
        'ওপরে দেখুন, গত রাতের ওষুধ বাদ পড়েছে।',
        'আব্বার আজকের ওষুধগুলো দেখুন।',
        'মনে করিয়ে দেওয়ার কার্ডে “{{why}}” চাপুন।',
      ],
    },
    add: {
      title: 'কাগজ থেকে রেকর্ড',
      body: 'কাগজের রিপোর্টের ছবি টাইমলাইনের একটি রেকর্ড হয়ে যায়। এই প্রোটোটাইপে পড়ার ধাপটি শুধু দেখানো হয়েছে।',
      hints: ['নমুনা ল্যাব রিপোর্টটি বেছে নিন।', 'দেখুন সেটি কীভাবে পড়া, যাচাই করা আর টাইমলাইনে বসানো হয়।'],
    },
    timeline: {
      title: 'স্বাস্থ্য টাইমলাইন',
      body: 'আব্বার সব কাগজ তারিখ অনুযায়ী সাজানো। প্রতিটি ধরনের রেকর্ডের নিজস্ব আকার আছে।',
      hints: ['কোনো রেকর্ডে মাউস রাখুন বা চাপুন, তার সঙ্গে সংযুক্ত রেকর্ডগুলো উজ্জ্বল হয়ে উঠবে।', 'নিচে রক্তের শর্করার ধারা দেখুন।'],
    },
    record: {
      title: 'একটি রেকর্ড, কাছ থেকে',
      body: 'কাগজের পাশেই তার তথ্য। প্রতিটি ব্র্যান্ড নাম থেকে আসল ওষুধ মেলানো হয়েছে।',
      hints: [
        'প্রতিটি ওষুধের পাশে “{{verified}}” চিহ্নটি দেখুন।',
        'ল্যাব রিপোর্টে “{{whyFlag}}” চাপলে দেখা যায়, ফলটি কেন বেশি বা কম লেখা হয়েছে।',
      ],
    },
    explain: {
      title: 'সহজ বাংলায় ব্যাখ্যা',
      body: 'প্রেসক্রিপশনটি সহজ বাংলায় বোঝানো হয়, পড়েও শোনানো হয়। প্রতিটি বাক্য কোন তথ্য থেকে এসেছে, তা-ও দেখা যায়।',
      hints: ['“{{listen}}” চাপুন।', 'বাক্যের নম্বর ধরে নিচের তথ্যগুলো মিলিয়ে দেখুন।'],
    },
    family: {
      title: 'পরিবার, এক জায়গায়',
      body: 'কে ওষুধ খেয়েছেন আর কে কী দেখতে পারেন, সব এক নজরে। আব্বা নিজের ফোনে টিক দিলে রিমার ফোনে তা দেখা যায়।',
      hints: [
        'গত রাতের ডোজে “{{late}}” চাপুন।',
        'ওপরে ডান দিকে রিমার ছবিতে চাপুন (“{{viewAs}}”), তারপর আব্দুল করিমকে বেছে নিন।',
        'তাঁর হয়ে ডোজে টিক দিন। তারপর আবার রিমাকে বেছে নিয়ে দেখুন, খবরটি পৌঁছে গেছে।',
      ],
    },
    blood: {
      title: 'এক মিনিটে রক্তের খোঁজ',
      body: 'চারটি ছোট ধাপ, পাশে সময় গোনার ঘড়ি। প্রতিটি দাতার কার্ডে লেখা থাকে, তাঁর তথ্য কীভাবে যাচাই করা হয়েছে।',
      hints: ['অনুরোধটি পূরণ করে দাতা খুঁজুন।', 'কোনো দাতার কার্ড খুলে দেখুন।'],
    },
    access: {
      title: 'অ্যাপ নিজেই বদলে যায়',
      body: 'সেটিং বদলালেই পুরো অ্যাপ সঙ্গে সঙ্গে বদলে যায়। কোনো তথ্য শুধু রঙ দিয়ে বলা হয় না।',
      hints: ['“{{theme}}” বদলান।', '“{{textSize}}” বড় করুন।', '“{{simple}}” চালু করে দেখুন।'],
    },
  },
  closing: {
    title: 'মূল গল্পটা এখানেই শেষ',
    body: 'কাগজের প্রেসক্রিপশন থেকে শুরু করে পরিবারের সবার খোঁজ রাখা পর্যন্ত। দেখার আরও কিছু আছে।',
    more: 'আরও যা দেখতে পারেন',
    nabila: 'নাবিলা, একজন রক্তদাতা',
    shahed: 'শাহেদ, ডাক্তারের জন্য ব্রিজ প্যাক নিয়ে',
    design: 'ডিজাইন সিস্টেম',
    switchHint: 'ওপরে ডান দিকের ছবিতে চাপলে (“{{viewAs}}”) যেকোনো সময় অন্য কারও হয়ে অ্যাপটি দেখতে পারবেন।',
  },
}

export const tourEn: typeof tourBn = {
  title: 'Guided tour',
  stepOf: 'Step {{n}} of {{total}}',
  pill: 'Tour · {{n}} of {{total}}',
  pillDone: 'Tour · finished',
  minimise: 'Minimise the tour card',
  screen: 'Round 1 · Screen {{n}}',
  tryThis: 'Try this',
  back: 'Back',
  end: 'End tour',
  restart: 'Start again',
  away: 'You are on a different screen now.',
  goToStep: 'Take me to this step',
  announce: 'Step {{n}} of {{total}}: {{title}}. {{body}}',
  announceClosing: '{{title}}. {{body}}',
  ended: 'The tour has ended',
  endedBody: 'To take it again, press “Take the guided tour” on MediBridge’s first page.',
  steps: {
    home: {
      title: 'Rima’s morning',
      body: 'Rima lives in Dhaka; her father is in Rangpur. One screen tells her how his day is going.',
      hints: [
        'See last night’s missed dose at the top.',
        'Check Abba’s medicines for today.',
        'On the gentle reminder, press “{{why}}”.',
      ],
    },
    add: {
      title: 'Paper becomes a record',
      body: 'A photo of a paper report becomes a record on the timeline. In this prototype the reading is simulated.',
      hints: ['Choose the sample lab report.', 'Watch it being read, checked and placed on the timeline.'],
    },
    timeline: {
      title: 'The health timeline',
      body: 'Every paper Abba has, in date order. Each kind of record keeps its own shape.',
      hints: ['Point at or tap a record: the records linked to it light up.', 'See the blood sugar trend below.'],
    },
    record: {
      title: 'One record, up close',
      body: 'The paper sits beside its details. Every brand name is matched to its generic medicine.',
      hints: [
        'Look for “{{verified}}” beside each medicine.',
        'On a lab report, “{{whyFlag}}” shows the rule behind a flag.',
      ],
    },
    explain: {
      title: 'Explained in plain words',
      body: 'The prescription in plain Bangla, read aloud. Every sentence points to the fact it came from.',
      hints: ['Press “{{listen}}”.', 'Follow the numbers to the list of facts below.'],
    },
    family: {
      title: 'The family, in one place',
      body: 'Who took their medicines, and who can see what. A tick on Abba’s phone shows up on Rima’s.',
      hints: [
        'Press “{{late}}” on last night’s dose.',
        'At the top right, press Rima’s picture (“{{viewAs}}”) and choose Abdul Karim.',
        'Tick his dose on his phone, then switch back to Rima to see it arrive.',
      ],
    },
    blood: {
      title: 'Blood in under a minute',
      body: 'Four short steps and a timer. Each donor’s card says how their details were verified.',
      hints: ['Fill in the request and find donors.', 'Open a donor’s provenance card.'],
    },
    access: {
      title: 'The app reshapes itself',
      body: 'Each setting restyles the whole app at once. Nothing is ever said by colour alone.',
      hints: ['Change the “{{theme}}”.', 'Make the “{{textSize}}” larger.', 'Try “{{simple}}”.'],
    },
  },
  closing: {
    title: 'That was the core flow',
    body: 'From a paper prescription to a family that stays in step. There is more to look at.',
    more: 'More to try',
    nabila: 'Nabila, a blood donor',
    shahed: 'Shahed, with a Bridge Pack for a doctor',
    design: 'The design system',
    switchHint: 'Press the picture at the top right (“{{viewAs}}”) to see the app through anyone’s eyes, at any time.',
  },
}
