import type { Localized } from '@/data/types'

const L = (bn: string, en: string): Localized => ({ bn, en })

export const INVITE = {
  from: L('ব্লাড ব্রিজের দোয়েল বলছি', 'A note from Doel at Blood Bridge'),
  title: L('পরিবারগুলোকে যাচাই করা রক্তদাতা পেতে সাহায্য করবেন?', 'Will you help families find donors they can trace?'),
  story: L(
    'রক্তের দরকারে অনেক পরিবারকে শেষ মুহূর্তে অচেনা কারও ওপর ভরসা করতে হয়। পরিচিত কাউকে ব্লাড ব্রিজে আমন্ত্রণ জানান। রক্ত দেওয়া আর চাওয়া, দুটোই বিনামূল্যে।',
    'Many families have to rely on a stranger found at the last minute. Invite someone you know to Blood Bridge. Giving and requesting blood are both free.',
  ),
  bar: L(
    'দোয়েল বলছি। ব্লাড ব্রিজ সবার জন্য ফ্রি। একজন বন্ধুকে আমন্ত্রণ জানাবেন?',
    'Doel here. Blood Bridge is free for everyone. Will you invite a friend?',
  ),
  barLink: L('আমন্ত্রণ জানান', 'Invite a friend'),
  month: L('এই মাসের আমন্ত্রণ', 'Your invitations this month'),
  left: (remaining: string, cap: string) =>
    L(`${cap}টির মধ্যে ${remaining}টি বাকি`, `${remaining} of ${cap} available`),
  renew: (date: string) => L(`${date} থেকে আবার পাঁচটি আমন্ত্রণ জানাতে পারবেন।`, `Five new invitations on ${date}.`),
  issue: L('আমন্ত্রণ লিংক তৈরি করুন', 'Create an invite link'),
  full: L('এই মাসের পাঁচটি লিংকই তৈরি হয়েছে', 'All five links created this month'),
  reuse: L(
    'প্রতি জনের জন্য একটি লিংক। একই লিংক আবার শেয়ার করলে নতুন আমন্ত্রণ খরচ হয় না।',
    'Create one link per person. Sharing the same link again uses no extra invitation.',
  ),
  reward: L('আপনার পরিবারের প্ল্যান', 'Your Family plan'),
  sevenDays: L('প্রতি যোগ্য আমন্ত্রণে ৭ দিন', '7 days per qualifying invite'),
  criteria: L(
    'আপনার লিংকে নতুন কেউ অ্যাকাউন্ট খুলে স্বেচ্ছায় রক্তের নেটওয়ার্কে যোগ দিলে আপনি সাত দিন বিনা খরচে পরিবারের প্ল্যান পাবেন। আগের আমন্ত্রণ থেকে পাওয়া দিন বাকি থাকলে তার সঙ্গে নতুন সাত দিন যোগ হবে।',
    'You earn seven free days of the Family plan when someone new registers through your link and opts into the blood network. New days are added to any referral days you have left.',
  ),
  active: (date: string) => L(`${date} পর্যন্ত পরিবারের প্ল্যান চালু`, `Family plan active until ${date}`),
  ended: (date: string) => L(`${date}-এ পরিবারের প্ল্যানের মেয়াদ শেষ হয়েছে`, `Family plan expired on ${date}`),
  referralReward: L('আমন্ত্রণের পুরস্কার', 'Your referral rewards'),
  referralThrough: (date: string) => L(`আমন্ত্রণ থেকে পাওয়া দিনগুলোর শেষ তারিখ ${date}।`, `Referral credit through ${date}.`),
  list: L('আপনার আমন্ত্রণ লিংক', 'Your invite links'),
  none: L(
    'প্রথম লিংক তৈরি হলে এখান থেকে কপি বা শেয়ার করতে পারবেন।',
    'Your first link will appear here, ready to copy or share.',
  ),
  item: (n: string) => L(`আমন্ত্রণ ${n}`, `Invitation ${n}`),
  ready: L('যোগ দেওয়ার অপেক্ষায়', 'Awaiting sign-up'),
  opting: L('অ্যাকাউন্ট খোলা হয়েছে · যোগ দেওয়ার অপেক্ষায়', 'Registered · awaiting opt-in'),
  earned: L('পরিবারের প্ল্যানে ৭ দিন যোগ হয়েছে', '7 Family plan days earned'),
  shareInvite: L('আমন্ত্রণ শেয়ার করুন', 'Share invitation'),
  sharePrompt: L(
    'একজন বন্ধুকে এই লিংকটি দিন। তিনি নিজেই ঠিক করবেন নেটওয়ার্কে যোগ দেবেন কি না।',
    'Send this link to one friend. They can decide whether to join the network.',
  ),
  link: L('আমন্ত্রণ লিংক', 'Invitation link'),
  share: L('শেয়ার', 'Share'),
  copy: L('লিংক কপি করুন', 'Copy link'),
  copied: L('লিংক কপি হয়েছে।', 'Link copied.'),
  manual: L('লিংকটি নির্বাচন করে কপি করুন।', 'Select the link and copy it.'),
  sharedText: L(
    'দোয়েলের সঙ্গে মেডিব্রিজের রক্তের নেটওয়ার্কে যোগ দিতে আমার আমন্ত্রণ রইল।',
    'Join me and Doel in the MediBridge blood network.',
  ),
  joinTitle: L('রক্তের নেটওয়ার্কে আপনার আমন্ত্রণ।', 'You’re invited to the blood network.'),
  joinIntro: L(
    'আপনার এক বন্ধু আমন্ত্রণ জানিয়েছেন। নতুন অ্যাকাউন্ট খুলে চাইলে নেটওয়ার্কে যোগ দিন। যোগ দিলে আপনার বন্ধু সাত দিন বিনা খরচে পরিবারের প্ল্যান পাবেন।',
    'A friend invited you. Create an account, then choose whether to join. If you do, your friend earns seven free days of the Family plan.',
  ),
  register: L('রেজিস্টার করুন', 'Register'),
  resume: L('আগেই রেজিস্টার করেছেন? লগইন করুন', 'Already registered? Log in'),
  choose: L('রক্তের নেটওয়ার্কে যোগ দেবেন?', 'Would you like to join the blood network?'),
  consent: L('আমি মেডিব্রিজের রক্তের নেটওয়ার্কে যোগ দিতে চাই।', 'I want to join the MediBridge blood network.'),
  join: L('নেটওয়ার্কে যোগ দিন', 'Join the network'),
  later: L('এখন নয়', 'Maybe later'),
  revisit: L('আপনার পাওয়া আমন্ত্রণটি দেখুন', 'Open the invitation you received'),
  joined: L('রক্তের নেটওয়ার্কে আপনাকে স্বাগতম!', 'Welcome to the blood network!'),
  thanks: L('আমি দোয়েল। পাশে থাকার জন্য ধন্যবাদ!', 'Thank you for joining me and your community!'),
  localCredit: L(
    'আপনার বন্ধুর পরিবারের প্ল্যানে সাত দিন যোগ হয়েছে।',
    'Seven days have been added to your friend’s Family plan.',
  ),
  returnHelp: L(
    'ডেমোর তথ্য এই ডিভাইসে থাকে। বন্ধুকে এই নিশ্চিতকরণ লিংক পাঠান, যাতে তিনি নিজের ডিভাইসে পাওয়া দিনগুলো যোগ করতে পারেন।',
    'This demo stores rewards on each device. Send your friend this confirmation so they can add the seven days on theirs.',
  ),
  receipt: L('নিশ্চিতকরণ লিংক', 'Confirmation link'),
  receiptText: L(
    'আমি আপনার আমন্ত্রণে রক্তের নেটওয়ার্কে যোগ দিয়েছি। পরিবারের প্ল্যানে আপনার সাত দিন যোগ করতে লিংকটি খুলুন।',
    'I joined Blood Bridge through your invitation. Open this confirmation to claim your Family plan days.',
  ),
  claimTitle: L('বন্ধুর যোগদানের নিশ্চিতকরণ', 'Your friend’s confirmation'),
  claim: L('আমন্ত্রণ যাচাই করুন', 'Check referral'),
  already: L('এই আমন্ত্রণের পুরস্কার আগেই যোগ হয়েছে।', 'This referral has already been credited.'),
  declined: L(
    'এই অ্যাকাউন্টে এই আমন্ত্রণের পুরস্কার যোগ করা যাচ্ছে না।',
    'This referral cannot be credited to this account.',
  ),
  own: L(
    'এই লিংকটি আপনার। নতুন কাউকে আমন্ত্রণ জানাতে লিংকটি শেয়ার করুন।',
    'This is your invite. Share it with someone new to MediBridge.',
  ),
  existing: L(
    'এই পুরস্কার নতুন সদস্যদের আমন্ত্রণের জন্য। এই অ্যাকাউন্ট দিয়ে আপনি নিজেও বন্ধুদের আমন্ত্রণ জানাতে পারেন।',
    'This invitation is for a new member. You can invite friends from your existing account.',
  ),
  used: L('এই আমন্ত্রণে অন্য একজন ইতিমধ্যে যোগ দিয়েছেন।', 'Someone has already joined through this invitation.'),
  invalid: L('এই আমন্ত্রণ লিংকটি ব্যবহার করা যাচ্ছে না।', 'This invitation link is unavailable.'),
  manage: L('আমার আমন্ত্রণ দেখুন', 'View my invitations'),
  home: L('মেডিব্রিজে যান', 'Go to MediBridge'),
  retry: L('আবার চেষ্টা করুন', 'Try again'),
  error: L('আমন্ত্রণের তথ্য খোলা বা সংরক্ষণ করা যায়নি।', 'Couldn’t load or save the invitations.'),
}

export const ORG_PRO = {
  question: L('এনজিও বা সমাজসেবী সংগঠনের সঙ্গে যুক্ত?', 'Part of an NGO or social service group?'),
  title: L('পরিবারের প্ল্যান আমাদের পক্ষ থেকে।', 'Your Family plan is on us.'),
  offer: L(
    'যে সংগঠনে আপনি কাজ করেন বা স্বেচ্ছাসেবা দেন, সেটি বেছে নিন। সেই সংগঠনের সদস্য হিসেবে ডেমোতে বিনা খরচে পরিবারের প্ল্যান পাবেন।',
    'Staff and volunteers at partner organizations get the Family plan free. Choose your organization to activate it in this demo.',
  ),
  organization: L('আপনার সংগঠন', 'Your organization'),
  choose: L('একটি সংগঠন বেছে নিন', 'Choose an organization'),
  activate: L('পরিবারের প্ল্যান চালু করুন', 'Activate free Family plan'),
  change: L('সংগঠন পরিবর্তন করুন', 'Switch organization'),
  active: (name: string) => L(`আপনার পরিবারের প্ল্যানের খরচ দিচ্ছে ${name}।`, `Your Family plan is covered by ${name}.`),
  saveError: L('সংগঠনটি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', 'Couldn’t save your organization. Please try again.'),
  connected: L('সংগঠন আমাদের ডেমো রক্তের নেটওয়ার্কে যুক্ত', 'organizations connected in our demo blood network'),
  graph: L(
    'প্রতিটি চিহ্ন ব্লাড ব্রিজের সঙ্গে যুক্ত একটি সংগঠন। বেছে নেওয়া সংগঠনটির চারপাশে একটি বৃত্ত দেখা যাবে।',
    'Each shape is an organization connected to Blood Bridge. A ring marks the organization you choose.',
  ),
}
