export interface AgentRank {
  name: string;
  min: number;
  next: number;
}

export const AGENT_RANKS: AgentRank[] = [
  { name: 'Rookie Agent', min: 0, next: 100 },
  { name: 'Cadet', min: 100, next: 250 },
  { name: 'Cyber Explorer', min: 250, next: 500 },
  { name: 'Cyber Specialist', min: 500, next: 1000 },
  { name: 'Elite Agent', min: 1000, next: 2000 },
  { name: 'Cyber Commander', min: 2000, next: 4000 },
  { name: 'Cyber Legend', min: 4000, next: 4000 },
];

export function getAgentRank(xp: number): {
  current: AgentRank;
  pct: number;
  toNext: number;
} {
  const current =
    [...AGENT_RANKS].reverse().find((r) => xp >= r.min) || AGENT_RANKS[0];
  if (current.next <= current.min) {
    return { current, pct: 100, toNext: 0 };
  }
  const pct = Math.min(
    100,
    Math.round(((xp - current.min) / (current.next - current.min)) * 100)
  );
  return { current, pct, toNext: Math.max(0, current.next - xp) };
}

export type CharType = 'upper' | 'lower' | 'number' | 'symbol';

export interface CyberMission {
  id: number;
  slug: string;
  title: string;
  sector: string;
  rule: string;
  minLength: number;
  requiredTypes?: CharType[];
  minTypes?: number;
  guide: string;
  tip: string;
  question: string;
  answers: string[];
  correctIndex: number;
  xp: number;
  coins: number;
}

export const CYBER_MISSIONS: CyberMission[] = [
  {
    id: 1,
    slug: 'password-meadow',
    title: 'Password Meadow',
    sector: 'Mission 01',
    rule: 'Build a pretend passphrase with 8 or more characters.',
    minLength: 8,
    guide: 'Every cyber defender starts with strong credentials. Length is your first line of defense against automated guessing.',
    tip: 'Never reuse the same password across school portals, social media, and gaming accounts.',
    question: 'Which password habit keeps your accounts safest?',
    answers: [
      'Use one easy password everywhere so you remember it',
      'Use a unique password for each important account',
      'Share your password with a close classmate',
    ],
    correctIndex: 1,
    xp: 45,
    coins: 25,
  },
  {
    id: 2,
    slug: 'uppercase-canyon',
    title: 'Uppercase Canyon',
    sector: 'Mission 02',
    rule: 'Use 10+ characters with uppercase, lowercase, and a number.',
    minLength: 10,
    requiredTypes: ['upper', 'lower', 'number'],
    guide: 'Mixing letter cases and numbers expands the combinations attackers must guess.',
    tip: 'A reputable password manager helps store unique passwords safely without memorizing them all.',
    question: 'An unexpected email asks for your school account password. What should you do?',
    answers: [
      'Click the link and sign in quickly',
      'Reply with your password so they verify it',
      'Do not click; open the official site directly or ask a trusted adult',
    ],
    correctIndex: 2,
    xp: 55,
    coins: 30,
  },
  {
    id: 3,
    slug: 'symbol-swamp',
    title: 'Symbol Swamp',
    sector: 'Mission 03',
    rule: 'Use 12+ characters including upper, lower, number, and a symbol.',
    minLength: 12,
    requiredTypes: ['upper', 'lower', 'number', 'symbol'],
    guide: 'Symbols multiply keyspace further. Try combining random words with numbers and punctuation.',
    tip: 'One-time login codes (OTPs) are strictly private — real support staff will never ask for them.',
    question: 'What should you do with a one-time SMS or authenticator code?',
    answers: [
      'Keep it completely private, even if someone claims to be support',
      'Post it in a study group chat',
      'Forward it to whoever messages you first',
    ],
    correctIndex: 0,
    xp: 65,
    coins: 35,
  },
  {
    id: 4,
    slug: 'phishing-peaks',
    title: 'Phishing Peaks',
    sector: 'Mission 04',
    rule: 'Use 14+ characters with at least 3 character types.',
    minLength: 14,
    minTypes: 3,
    guide: 'Scammers weaponize urgency and fake prizes to rush students into clicking lookalike links.',
    tip: 'Read the domain right before the first single slash `/` — that reveals who really owns the link.',
    question: 'A message screams "You won data bundles! Log in within 5 minutes!" What is safest?',
    answers: [
      'Tap fast before the offer expires',
      'Ignore the link and verify independently through an official channel',
      'Enter your password just to preview the prize',
    ],
    correctIndex: 1,
    xp: 70,
    coins: 40,
  },
  {
    id: 5,
    slug: 'mfa-moonbase',
    title: 'MFA Moonbase',
    sector: 'Mission 05',
    rule: 'Use 16+ characters with at least 3 character types.',
    minLength: 16,
    minTypes: 3,
    guide: 'Even strong passwords can leak in data breaches. Multi-Factor Authentication adds a crucial second lock.',
    tip: 'Authenticator apps and security keys are even stronger than SMS text codes.',
    question: 'What does Multi-Factor Authentication (MFA) actually do?',
    answers: [
      'Adds a second verification check before anyone can sign in',
      'Makes your password visible to classmates',
      'Removes the need for keeping software updated',
    ],
    correctIndex: 0,
    xp: 75,
    coins: 45,
  },
  {
    id: 6,
    slug: 'privacy-harbor',
    title: 'Privacy Harbor',
    sector: 'Mission 06',
    rule: 'Use 16+ characters with all 4 character types.',
    minLength: 16,
    requiredTypes: ['upper', 'lower', 'number', 'symbol'],
    guide: 'Protect personal data — your school, home address, phone number, and ID photos — just like your passwords.',
    tip: 'Check privacy settings on every new app so strangers cannot see your location or contact info.',
    question: 'A free app asks for your home address, school name, and phone number to play. What should you do?',
    answers: [
      'Enter everything immediately to unlock the game',
      'Do not share private details; check with a trusted adult or skip the app',
      'Post them publicly in your bio so friends find you',
    ],
    correctIndex: 1,
    xp: 80,
    coins: 45,
  },
  {
    id: 7,
    slug: 'update-jungle',
    title: 'Update Jungle',
    sector: 'Mission 07',
    rule: 'Use 17+ characters with all 4 character types.',
    minLength: 17,
    requiredTypes: ['upper', 'lower', 'number', 'symbol'],
    guide: 'Outdated phones and browsers leave known security holes wide open. Official updates patch them.',
    tip: 'Always download apps and updates from official app stores or system settings — never pop-up links.',
    question: 'A random browser pop-up warns "Your phone has 12 viruses! Tap to update." What is safest?',
    answers: [
      'Download the update file from the pop-up right away',
      'Close the pop-up and check your device’s official Settings updates instead',
      'Forward the pop-up link to friends',
    ],
    correctIndex: 1,
    xp: 85,
    coins: 50,
  },
  {
    id: 8,
    slug: 'kindness-kingdom',
    title: 'Kindness & Safety Grid',
    sector: 'Mission 08',
    rule: 'Use 18+ characters with all 4 character types.',
    minLength: 18,
    requiredTypes: ['upper', 'lower', 'number', 'symbol'],
    guide: 'Cybersecurity also protects people’s wellbeing. Digital respect keeps communities healthy and safe.',
    tip: 'When dealing with harassment online: save evidence, block/report the account, and tell a trusted adult.',
    question: 'Someone keeps sending threatening or unkind messages online. What is the smartest response?',
    answers: [
      'Retaliate with harsher messages',
      'Keep quiet and handle it completely alone',
      'Screenshot evidence, block or report them, and talk to a trusted adult',
    ],
    correctIndex: 2,
    xp: 90,
    coins: 55,
  },
  {
    id: 9,
    slug: 'signal-summit',
    title: 'Signal Summit',
    sector: 'Mission 09',
    rule: 'Use 19+ characters with all 4 character types.',
    minLength: 19,
    requiredTypes: ['upper', 'lower', 'number', 'symbol'],
    guide: 'Public Wi-Fi at cafés or campuses can expose unencrypted traffic. Lock your screen whenever you step away.',
    tip: 'Avoid sensitive banking or account changes on unknown open Wi-Fi networks without HTTPS/VPN protection.',
    question: 'You need to change an important password while on open public Wi-Fi. What should you do?',
    answers: [
      'Wait for a trusted private connection (or mobile data) first',
      'Use any unlocked hotspot without checking',
      'Read your password aloud to a friend typing for you',
    ],
    correctIndex: 0,
    xp: 95,
    coins: 60,
  },
  {
    id: 10,
    slug: 'cyber-champion-castle',
    title: 'Cyber Champion Spire',
    sector: 'Final Mission 10',
    rule: 'Final test: 20+ characters with all 4 character types.',
    minLength: 20,
    requiredTypes: ['upper', 'lower', 'number', 'symbol'],
    guide: 'Combine every habit you built — strong passphrases, domain checks, MFA, privacy, and calm incident response.',
    tip: 'When you spot an unrecognized login alert, change the password via the official app and enable MFA.',
    question: 'You receive a real-looking alert about an unknown sign-in to your account. What is your best move?',
    answers: [
      'Ignore it and screenshot it publicly online',
      'Open the official app directly, reset your password, check MFA, and alert a trusted adult',
      'Reply to the email with your old password',
    ],
    correctIndex: 1,
    xp: 120,
    coins: 100,
  },
];

export interface ArcadeQuestion {
  q: string;
  options: string[];
  correctIndex: number;
  why: string;
}

export interface ArcadeMode {
  id: 'riddles' | 'quiz' | 'escape' | 'threat';
  title: string;
  kicker: string;
  description: string;
  xp: number;
  coins: number;
  accent: string;
  questions: ArcadeQuestion[];
}

export const CYBER_ARCADE_MODES: ArcadeMode[] = [
  {
    id: 'threat',
    title: 'Spot the Threat',
    kicker: 'Investigation Case Files',
    description: 'Examine suspicious links, fake support callers, and personal data traps like a real analyst.',
    xp: 65,
    coins: 40,
    accent: '#EC4899',
    questions: [
      {
        q: 'CASE FILE 01: "Your account closes in 10 minutes! Verify at secure-prize-login.example." What is the biggest red flag?',
        options: [
          'It mentions an account',
          'Artificial urgency paired with an unfamiliar lookalike link',
          'It uses capital letters',
        ],
        correctIndex: 1,
        why: 'Urgency plus an untrusted domain is the classic phishing signature.',
      },
      {
        q: 'CASE FILE 02: A caller claims to be telecom support and asks for your 6-digit OTP code. What do you do?',
        options: [
          'Share the code quickly to keep your line active',
          'Ask for their first name and then share the code',
          'Refuse to share it and call the official support number yourself',
        ],
        correctIndex: 2,
        why: 'One-time codes act as keys to your account. Legitimate support never asks for them.',
      },
      {
        q: 'CASE FILE 03: A "free exam leak" site asks you to install an unknown APK and allow contact access. Safest move?',
        options: [
          'Install it and uninstall after checking',
          'Close the site immediately — unknown APKs often hide spyware or scams',
          'Send it to the class group first to see if it works',
        ],
        correctIndex: 1,
        why: 'Sideloaded apps asking for extra permissions are a major source of malware on student phones.',
      },
    ],
  },
  {
    id: 'escape',
    title: 'Digital Escape',
    kicker: 'Mystery & Cipher Mission',
    description: 'Crack number patterns, vault logic clues, and Caesar letter shifts to escape the locked terminal.',
    xp: 75,
    coins: 45,
    accent: '#22D3EE',
    questions: [
      {
        q: 'Terminal screen: 2, 4, 8, 16, __. Which number completes the security sequence?',
        options: ['18', '24', '32'],
        correctIndex: 2,
        why: 'Each value doubles the previous number (16 × 2 = 32).',
      },
      {
        q: 'Vault code clue: first digit is 4, second is 2 less than first, third is the sum of the first two. Code?',
        options: ['426', '462', '424'],
        correctIndex: 0,
        why: '4, (4 − 2) = 2, (4 + 2) = 6 → 426.',
      },
      {
        q: 'Caesar shift clue: each letter in "DBU" was shifted +1 forward. Shift back 1 letter to decode the word:',
        options: ['CAT', 'BAT', 'DOG'],
        correctIndex: 0,
        why: 'D→C, B→A, U→T reveals CAT — a classic introductory cipher!',
      },
    ],
  },
  {
    id: 'riddles',
    title: 'Cyber Riddles',
    kicker: 'Brain Power Clues',
    description: 'Decode clever riddles about everyday cybersecurity tools, threats, and digital habits.',
    xp: 55,
    coins: 35,
    accent: '#C4B5FD',
    questions: [
      {
        q: 'I scramble your readable message so snoops only see gibberish until the right key arrives. What am I?',
        options: ['Encryption', 'Wallpaper', 'Screen brightness'],
        correctIndex: 0,
        why: 'Encryption converts plaintext into protected ciphertext.',
      },
      {
        q: 'I pretend to be a trusted friend, school, or prize message hoping you click fast. What am I?',
        options: ['A software patch', 'Phishing', 'A battery saver'],
        correctIndex: 1,
        why: 'Phishing relies on deception and social engineering.',
      },
      {
        q: 'I wait like a guard behind your password, asking for a second code or tap before opening the gate. What am I?',
        options: ['Two-Factor Authentication (2FA/MFA)', 'Auto-correct', 'Airplane mode'],
        correctIndex: 0,
        why: '2FA/MFA adds an independent second layer of account security.',
      },
    ],
  },
  {
    id: 'quiz',
    title: 'Quiz Arena',
    kicker: 'Knowledge Check',
    description: 'Fast-fire Senior High School cybersecurity scenarios on updates, privacy, and safe browsing.',
    xp: 60,
    coins: 35,
    accent: '#34D399',
    questions: [
      {
        q: 'What is the main cybersecurity purpose of regular software updates?',
        options: [
          'Change your phone ringtone',
          'Patch newly discovered bugs and security vulnerabilities',
          'Share passwords with the cloud',
        ],
        correctIndex: 1,
        why: 'Updates fix vulnerabilities before attackers can exploit them.',
      },
      {
        q: 'You see a padlock (HTTPS) on a suspicious shopping link. Does that guarantee the site is honest?',
        options: [
          'Yes, HTTPS sites are never scams',
          'No — HTTPS only encrypts the connection; you must still verify the domain',
          'HTTPS only works offline',
        ],
        correctIndex: 1,
        why: 'Phishing sites also use free HTTPS certificates. Always inspect the domain name.',
      },
      {
        q: 'Which piece of information must NEVER be posted on a public profile?',
        options: [
          'Your favorite school subject',
          'Your home address and one-time login code',
          'A nickname you made up',
        ],
        correctIndex: 1,
        why: 'Personal identifiers and OTPs can enable impersonation or account takeover.',
      },
    ],
  },
];

export interface ShopGearItem {
  id: string;
  name: string;
  category: 'Character' | 'Outfit' | 'Accessory';
  price: number;
  accent: string;
  icon: 'shield' | 'fox' | 'bot' | 'owl' | 'cape' | 'visor' | 'crown' | 'spark';
  description: string;
}

export const AGENT_SHOP_ITEMS: ShopGearItem[] = [
  {
    id: 'cadet-badge',
    name: 'Starter Shield',
    category: 'Character',
    price: 0,
    accent: '#34D399',
    icon: 'shield',
    description: 'Standard-issue Neon Nest defender crest.',
  },
  {
    id: 'cyber-owl',
    name: 'Cipher Owl Emblem',
    category: 'Character',
    price: 60,
    accent: '#EC4899',
    icon: 'owl',
    description: 'Sharp-eyed emblem for phishing analysts.',
  },
  {
    id: 'byte-bot',
    name: 'Nova Bot Emblem',
    category: 'Character',
    price: 80,
    accent: '#22D3EE',
    icon: 'bot',
    description: 'Sleek companion badge synced with Sector 09.',
  },
  {
    id: 'pixel-spark',
    name: 'Pixel Prism Crest',
    category: 'Character',
    price: 100,
    accent: '#C4B5FD',
    icon: 'spark',
    description: 'Luminous badge for logic & escape masters.',
  },
  {
    id: 'stealth-cape',
    name: 'Shadow Jacket',
    category: 'Outfit',
    price: 45,
    accent: '#8B5CF6',
    icon: 'cape',
    description: 'Midnight techwear gear inspired by Vex.',
  },
  {
    id: 'holo-visor',
    name: 'Cyan Visor',
    category: 'Accessory',
    price: 35,
    accent: '#22D3EE',
    icon: 'visor',
    description: 'Optical lens tint for spotting lookalike links.',
  },
  {
    id: 'star-crown',
    name: 'Legend Crown',
    category: 'Accessory',
    price: 90,
    accent: '#A855F7',
    icon: 'crown',
    description: 'Earned crown for dedicated Cyber Champions.',
  },
  {
    id: 'fox-badge',
    name: 'Signal Fox',
    category: 'Outfit',
    price: 70,
    accent: '#EC4899',
    icon: 'fox',
    description: 'Agile scout emblem for fast investigation runs.',
  },
];

export function evaluatePasswordRule(
  pw: string,
  mission: CyberMission
): {
  lengthOk: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSymbol: boolean;
  typesCount: number;
  passed: boolean;
  strengthPct: number;
} {
  const lengthOk = pw.length >= mission.minLength;
  const hasUpper = /[A-Z]/.test(pw);
  const hasLower = /[a-z]/.test(pw);
  const hasNumber = /[0-9]/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const typesCount = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;

  let passed = lengthOk;
  if (mission.requiredTypes) {
    const typeMap: Record<CharType, boolean> = {
      upper: hasUpper,
      lower: hasLower,
      number: hasNumber,
      symbol: hasSymbol,
    };
    passed = passed && mission.requiredTypes.every((t) => typeMap[t]);
  }
  if (mission.minTypes) {
    passed = passed && typesCount >= mission.minTypes;
  }

  const lenScore = Math.min(60, Math.round((pw.length / Math.max(1, mission.minLength)) * 60));
  const typeScore = Math.round((typesCount / 4) * 40);
  return {
    lengthOk,
    hasUpper,
    hasLower,
    hasNumber,
    hasSymbol,
    typesCount,
    passed,
    strengthPct: Math.min(100, lenScore + typeScore),
  };
}
