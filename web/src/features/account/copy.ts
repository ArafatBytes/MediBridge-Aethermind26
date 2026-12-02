import type { Localized } from '@/data/types'

const L = (bn: string, en: string): Localized => ({ bn, en })

export type AccountMode = 'welcome' | 'login' | 'register' | 'reset'

export const ACCOUNT = {
  welcomeTitle: L('পরিবারের যত্ন', 'Family care'),
  welcomeEm: L('শুরু হোক এখানে।', 'starts here.'),
  welcomeBody: L(
    'প্রেসক্রিপশন, রিপোর্ট আর ওষুধের সময়সূচি রাখুন এক জায়গায়। দোয়েল আপনাকে পথ দেখাবে।',
    'Bring prescriptions, reports and medicine reminders together. Doel will show you around.',
  ),
  loginTitle: L('আবার স্বাগতম।', 'Welcome back.'),
  loginBody: L('ডেমোতে প্রবেশ করতে একটি নমুনা ইমেইল ও পাসওয়ার্ড দিন।', 'Enter a sample email and password to try the demo.'),
  registerTitle: L('অ্যাকাউন্ট খুলুন।', 'Create your account.'),
  registerBody: L('দোয়েলের সঙ্গে ডেমোটি দেখতে নমুনা তথ্য দিন।', 'Use sample details to explore the demo with Doel.'),
  resetTitle: L('পাসওয়ার্ড ভুলে গেছেন?', 'Forgot your password?'),
  resetBody: L('নমুনা ইমেইল দিয়ে পাসওয়ার্ড রিসেটের ধাপটি দেখুন।', 'Enter a sample email to try the password reset step.'),
  resetDone: L('রিসেটের ধাপটি সম্পন্ন হয়েছে।', 'Reset preview complete.'),
  resetDoneBody: L(
    'আসল অ্যাপে ইমেইলে রিসেট লিংক আসবে। এই ডেমোতে নমুনা পাসওয়ার্ড দিয়েই সাইন ইন করতে পারবেন।',
    'In the live app, a reset link would arrive by email. In this demo, you can sign in with any sample password.',
  ),
  create: L('অ্যাকাউন্ট খুলুন', 'Create an account'),
  signIn: L('সাইন ইন', 'Sign in'),
  signOut: L('সাইন আউট', 'Sign out'),
  google: L('Google দিয়ে সাইন ইন করুন', 'Sign in with Google'),
  or: L('অথবা', 'or'),
  back: L('শুরুর পাতায় ফিরুন', 'Back to welcome'),
  backToLogin: L('সাইন ইনে ফিরুন', 'Back to sign in'),
  hasAccount: L('আগেই অ্যাকাউন্ট খুলেছেন?', 'Already have an account?'),
  newHere: L('মেডিব্রিজে নতুন?', 'New to MediBridge?'),
  name: L('আপনার নাম', 'Your name'),
  email: L('ইমেইল ঠিকানা', 'Email address'),
  password: L('পাসওয়ার্ড', 'Password'),
  nameExample: L('রিমা', 'Rima'),
  passwordHint: L('অন্তত ৮টি অক্ষর ব্যবহার করুন।', 'Use at least 8 characters.'),
  show: L('পাসওয়ার্ড দেখান', 'Show password'),
  hide: L('পাসওয়ার্ড লুকান', 'Hide password'),
  forgot: L('পাসওয়ার্ড ভুলে গেছেন?', 'Forgot password?'),
  resetAction: L('রিসেটের ধাপ দেখুন', 'Preview password reset'),
  missingName: L('ডেমোর জন্য একটি নাম লিখুন।', 'Enter a name for the demo.'),
  missingEmail: L('একটি নমুনা ইমেইল ঠিকানা লিখুন।', 'Enter a sample email address.'),
  invalidEmail: L('ইমেইল ঠিকানাটি name@example.com এর মতো করে লিখুন।', 'Enter an email address such as name@example.com.'),
  missingPassword: L('একটি নমুনা পাসওয়ার্ড লিখুন।', 'Enter a sample password.'),
  shortPassword: L('অন্তত ৮টি অক্ষরের পাসওয়ার্ড লিখুন।', 'Enter a password with at least 8 characters.'),
  demo: L('এটি একটি ডেমো। Google সাইন ইনও পরীক্ষামূলক।', 'Demo only. Google sign-in is simulated.'),
  sampleDetails: L('নমুনা তথ্য দিন। আপনার তথ্য সংরক্ষণ করা হয় না।', 'Use sample details. Your entries are never saved.'),
  folder: L('পরিবারের স্বাস্থ্য ফাইল', 'Family health folder'),
  record: L('প্রেসক্রিপশন', 'Prescription'),
  meet: L('আপনার সঙ্গী দোয়েল', 'Meet Doel'),
  wave: L('ডানা নাড়তে দোয়েলকে ছুঁয়ে দেখুন।', 'Tap Doel for a wave.'),
}
