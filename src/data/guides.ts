import { AppView, BadgeDef, GuideCharacter } from '../types/neon';

export const HERO_IMAGE = '/src/assets/images/hero_neon_nest_1798688817661.jpg';
export const APP_ICON_IMAGE = '/src/assets/images/neon_nest_app_icon_1798688817867.jpg';
export const VEX_IMAGE = '/src/assets/images/cyber_girl_mask_1798689576176.jpg';

export const GUIDE_CHARACTERS: Record<'nova' | 'cipher' | 'pixel', GuideCharacter> = {
  nova: {
    id: 'nova',
    name: 'Nova',
    role: 'Coding Companion',
    image: '/src/assets/images/guide_nova_1798688816419.jpg',
    accent: '#22D3EE',
    greeting: "Ready to build something real today? Let's break down big problems one clean line at a time.",
    specialty: 'Python, JavaScript, C++, HTML & CSS',
    tipPool: [
      'Read the problem inputs and expected outputs before writing your first line.',
      'Small functions are easier to test, debug, and reuse in Code Battle.',
      'Try tracing loops on paper with just three values to spot off-by-one bugs.',
      'If a bug feels stubborn, explain your code line-by-line out loud — it works like magic!',
    ],
  },
  cipher: {
    id: 'cipher',
    name: 'Cipher',
    role: 'Cybersecurity Guardian',
    image: '/src/assets/images/guide_cipher_1798688818328.jpg',
    accent: '#EC4899',
    greeting: 'Stay curious, stay sharp. Good defenders learn how systems think so they can protect people.',
    specialty: 'Digital safety, encryption basics & ethical defense',
    tipPool: [
      'Long passphrases beat tricky short passwords every time.',
      'Always inspect the full sender domain before clicking an urgent link.',
      'Multi-factor authentication stops most credential-stuffing attacks.',
      'Real cybersecurity pros always test with permission — ethics first, always.',
    ],
  },
  pixel: {
    id: 'pixel',
    name: 'Pixel',
    role: 'Logic & CS Guide',
    image: '/src/assets/images/guide_pixel_1798688819289.jpg',
    accent: '#C4B5FD',
    greeting: 'Every giant program starts with simple logic. Let us map out how computers really work together.',
    specialty: 'Algorithms, hardware, networks & databases',
    tipPool: [
      'Binary uses only 0 and 1 because circuits detect low and high voltage reliably.',
      'Big-O describes how runtime grows as input size gets larger.',
      'Think of a database table like a spreadsheet with strict rules for every column.',
      'Sorting data first often cuts search time from minutes to milliseconds.',
    ],
  },
};

export const CONTEXT_COMPANION_TIPS: Record<
  AppView,
  { speaker: 'nova' | 'cipher' | 'pixel' | 'vex'; lines: string[] }
> = {
  home: {
    speaker: 'vex',
    lines: [
      'Sector 09 is live. Start your 10 Cybersecurity Missions, hit Cyber Arcade, or play Signal Zero.',
      'Remember: practice with pretend passwords only — never type real ones here.',
      'Psst — press Ctrl+K (or the Search button) to jump anywhere inside Neon Nest.',
    ],
  },
  missions: {
    speaker: 'cipher',
    lines: [
      'Practice with pretend passwords only! Long random passphrases beat clever symbols.',
      'Clear each mission to unlock the next stop and earn Coins for the Agent Gear Shop.',
    ],
  },
  arcade: {
    speaker: 'vex',
    lines: [
      'Four fast modes — Spot the Threat, Digital Escape, Cyber Riddles, and Quiz Arena.',
      'Keep answering right in a row to build a Combo Streak for extra bragging rights!',
    ],
  },
  shop: {
    speaker: 'pixel',
    lines: [
      'Spend Coins you earned from Missions and Cyber Arcade to unlock new Agent Gear.',
      'Everything here unlocks purely through play — no real money needed.',
    ],
  },
  story: {
    speaker: 'vex',
    lines: [
      'Tap the dialogue box if you want a line to appear instantly.',
      'Every branch leads to a unique ending and XP — replay to unlock all three!',
    ],
  },
  dashboard: {
    speaker: 'nova',
    lines: [
      'Consistency beats marathons. Even 10 minutes today extends your streak.',
      'Check your lowest-scoring subject in Test Scores to pick your next win.',
    ],
  },
  learn: {
    speaker: 'pixel',
    lines: [
      'Use the Line-by-Line Code Walkthrough inside lessons to see how every statement behaves.',
      'Finish a lesson quiz, then test the idea immediately inside Coding Lab.',
    ],
  },
  lab: {
    speaker: 'nova',
    lines: [
      'JavaScript runs inside a safe browser sandbox; HTML & CSS update live right below.',
      'Hit Save anytime to keep your code draft synced to your account.',
    ],
  },
  challenges: {
    speaker: 'cipher',
    lines: [
      'Answer questions in a row to build a Combo Streak for bonus satisfaction!',
      'Filter by Daily, Weekly, or difficulty to match your mood today.',
    ],
  },
  battle: {
    speaker: 'vex',
    lines: [
      'Speed Blitz cuts your clock in half for a +50% XP multiplier. Ready?',
      'Run Tests as often as you want before clicking Submit Entry.',
    ],
  },
  leaderboard: {
    speaker: 'pixel',
    lines: [
      'Only real, opted-in learners appear here — no bots or fake rankings.',
      'You can toggle leaderboard visibility anytime in Profile settings.',
    ],
  },
  scores: {
    speaker: 'cipher',
    lines: [
      'Expand any past attempt to review exact answers and explanations.',
      'Notice the subject bar chart — it highlights where one quick lesson boosts you fastest.',
    ],
  },
  progress: {
    speaker: 'nova',
    lines: [
      'Tap Share Progress to copy a clean achievement card for friends or teammates.',
      'Each badge unlocks automatically from real completed lessons, labs, and battles.',
    ],
  },
  profile: {
    speaker: 'cipher',
    lines: [
      'Your email stays completely private — only your display name shows publicly if you opt in.',
      'Pick your favorite guide companion here and they will travel with you across the app.',
    ],
  },
};

export const BADGE_DEFINITIONS: BadgeDef[] = [
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Complete your first lesson or quiz in Neon Nest.',
    requirementLabel: '1 lesson completed',
    accent: '#22D3EE',
    icon: 'footprints',
  },
  {
    id: 'code-explorer',
    name: 'Code Explorer',
    description: 'Finish 3 lessons across any learning path.',
    requirementLabel: '3 lessons completed',
    accent: '#8B5CF6',
    icon: 'code',
  },
  {
    id: 'python-beginner',
    name: 'Python Beginner',
    description: 'Complete the Python Fundamentals starter lesson.',
    requirementLabel: 'Python lesson complete',
    accent: '#A855F7',
    icon: 'terminal',
  },
  {
    id: 'problem-solver',
    name: 'Problem Solver',
    description: 'Pass a Code Battle challenge or Coding Lab task.',
    requirementLabel: '1 lab or battle solved',
    accent: '#34D399',
    icon: 'puzzle',
  },
  {
    id: 'cyber-guardian',
    name: 'Cyber Guardian',
    description: 'Complete a Cybersecurity lesson or awareness challenge.',
    requirementLabel: '1 security module complete',
    accent: '#EC4899',
    icon: 'shield',
  },
  {
    id: 'challenge-champion',
    name: 'Challenge Champion',
    description: 'Complete 2 or more Neon Nest challenges.',
    requirementLabel: '2 challenges completed',
    accent: '#22D3EE',
    icon: 'trophy',
  },
  {
    id: 'consistent-learner',
    name: 'Consistent Learner',
    description: 'Earn 250 XP or keep an active learning streak.',
    requirementLabel: '250 XP earned',
    accent: '#C4B5FD',
    icon: 'flame',
  },
];

export const SUBJECT_META: Record<
  'coding' | 'cybersecurity' | 'computer-science' | 'logic',
  { label: string; short: string; accent: string; guideId: 'nova' | 'cipher' | 'pixel' }
> = {
  coding: {
    label: 'Programming & Coding',
    short: 'Coding',
    accent: '#22D3EE',
    guideId: 'nova',
  },
  cybersecurity: {
    label: 'Cybersecurity',
    short: 'Security',
    accent: '#EC4899',
    guideId: 'cipher',
  },
  'computer-science': {
    label: 'Computer Science',
    short: 'CS',
    accent: '#A855F7',
    guideId: 'pixel',
  },
  logic: {
    label: 'Logical Thinking',
    short: 'Logic',
    accent: '#34D399',
    guideId: 'pixel',
  },
};
