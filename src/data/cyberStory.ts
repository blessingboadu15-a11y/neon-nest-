export const CYBER_CITY_HERO = '/src/assets/images/cyber_city_hero_1798689576055.jpg';
export const CYBER_GIRL_MASK = '/src/assets/images/cyber_girl_mask_1798689576176.jpg';
export const CYBER_ALLEY_STORY = '/src/assets/images/cyber_alley_story_1798689577613.jpg';

export interface StoryChoice {
  label: string;
  hint: string;
  nextId: string;
  correct?: boolean;
}

export interface StoryScene {
  id: string;
  chapter: string;
  title: string;
  speaker: string;
  speakerRole: string;
  backdrop: 'city' | 'rooftop';
  showVex: boolean;
  guideId?: 'nova' | 'cipher' | 'pixel';
  text: string;
  codeSnippet?: string;
  choices: StoryChoice[];
  ending?: {
    rank: string;
    summary: string;
    xpReward: number;
    badgeNote: string;
  };
}

export const CYBER_STORY_SCENES: Record<string, StoryScene> = {
  intro: {
    id: 'intro',
    chapter: 'Scene 01 · Signal Fracture',
    title: 'Midnight Above Sector 09',
    speaker: 'Vex',
    speakerRole: 'Masked Signal Courier',
    backdrop: 'city',
    showVex: true,
    text: 'Rain hits the glass bridge like static. Behind my respirator mask, a violet haze curls into the sky as the Neon Nest tower flickers across the horizon. Every screen in the district just glitched with the same pulse — someone locked out the open learning grid.',
    choices: [
      {
        label: 'Follow the glitching pulse up to the Skybridge',
        hint: 'Direct route · Meet Nova & trace the corrupted signal',
        nextId: 'skybridge',
      },
      {
        label: 'Scan the rooftop relay first with Cipher',
        hint: 'Stealth route · Check for phishing traps before entering',
        nextId: 'relay',
      },
    ],
  },
  skybridge: {
    id: 'skybridge',
    chapter: 'Scene 02 · Skybridge Intercept',
    title: 'Broken Loop on the Mainframe',
    speaker: 'Nova',
    speakerRole: 'Coding Companion',
    backdrop: 'rooftop',
    showVex: true,
    guideId: 'nova',
    text: 'Glad you made it, Vex. The transit lights and school terminals are stuck inside an infinite loop. One missing exit condition is flooding the whole skyline. Spot the bug so we can unlock the bridge.',
    codeSnippet: `let retries = 3;\nwhile (retries > 0) {\n  syncSignal();\n  // missing line here!\n}`,
    choices: [
      {
        label: 'Add `retries--;` inside the loop so it reaches 0',
        hint: 'Ends the loop cleanly after 3 attempts',
        nextId: 'core_gate',
        correct: true,
      },
      {
        label: 'Change the condition to `while (true)` to boost speed',
        hint: 'Makes the loop run forever',
        nextId: 'glitch_warning',
        correct: false,
      },
    ],
  },
  relay: {
    id: 'relay',
    chapter: 'Scene 02 · Rooftop Relay',
    title: 'Decoy Domain in the Mist',
    speaker: 'Cipher',
    speakerRole: 'Cybersecurity Guardian',
    backdrop: 'rooftop',
    showVex: true,
    guideId: 'cipher',
    text: 'Hold on the ledge. Two emergency beacons are blinking below, asking for our Nest access pass. One is authentic; the other is a phishing mirror stealing keys in the dark.',
    codeSnippet: `Beacon A: https://neon-nest.app/relay\nBeacon B: https://neon-nest.app.free-fix.example/relay`,
    choices: [
      {
        label: 'Connect to Beacon A — the real domain is neon-nest.app',
        hint: 'Always read the domain right before the first slash',
        nextId: 'core_gate',
        correct: true,
      },
      {
        label: 'Enter credentials into Beacon B because it says "free-fix"',
        hint: 'Urgent lookalike domain risk',
        nextId: 'glitch_warning',
        correct: false,
      },
    ],
  },
  glitch_warning: {
    id: 'glitch_warning',
    chapter: 'Scene 02B · Signal Rebound',
    title: 'Chromatic Overload',
    speaker: 'Pixel',
    speakerRole: 'Logic & CS Guide',
    backdrop: 'city',
    showVex: true,
    guideId: 'pixel',
    text: 'Whoa — the grid surged magenta and kicked us back to the ledge! No stress, every great engineer recovers fast. Let me patch the buffer so you can take another run at the core gate.',
    choices: [
      {
        label: 'Reboot the relay with a clean check & head to the Core Gate',
        hint: 'Recover calmly and continue the story',
        nextId: 'core_gate',
      },
    ],
  },
  core_gate: {
    id: 'core_gate',
    chapter: 'Scene 03 · The Nest Spire',
    title: 'Choosing the Next Frequency',
    speaker: 'Vex',
    speakerRole: 'Masked Signal Courier',
    backdrop: 'rooftop',
    showVex: true,
    text: 'The glass doors slide open, humming electric violet. Inside, the entire city hums in sync. Vapor drifts off my mask as the master console awaits one final choice: how do we bring Neon Nest 2.0 back online for everyone below?',
    choices: [
      {
        label: 'Broadcast open lessons & live coding tools across every district',
        hint: 'Ending: Street Architect',
        nextId: 'ending_architect',
        correct: true,
      },
      {
        label: 'Encrypt every node with MFA and zero-trust shields first',
        hint: 'Ending: Ghost Defender',
        nextId: 'ending_defender',
        correct: true,
      },
      {
        label: 'Link the spire straight into Code Battle for a citywide sprint',
        hint: 'Ending: Signal Sovereign',
        nextId: 'ending_sovereign',
        correct: true,
      },
    ],
  },
  ending_architect: {
    id: 'ending_architect',
    chapter: 'Ending 01 · Street Architect',
    title: 'Lights Back Across Sector 09',
    speaker: 'Vex',
    speakerRole: 'Masked Signal Courier',
    backdrop: 'city',
    showVex: true,
    text: 'One keystroke sends clean cyan pathways racing across every rooftop. Libraries, phones, and labs glow warm again. Knowledge shouldn’t stay locked behind corporate glass — tonight, the whole city builds together.',
    choices: [],
    ending: {
      rank: 'Street Architect',
      summary: 'You restored Neon Nest 2.0 as an open creative hub for every learner in Sector 09.',
      xpReward: 90,
      badgeNote: 'Story Ending 1 of 3 completed',
    },
  },
  ending_defender: {
    id: 'ending_defender',
    chapter: 'Ending 02 · Ghost Defender',
    title: 'Shielded in the Neon Rain',
    speaker: 'Vex',
    speakerRole: 'Masked Signal Courier',
    backdrop: 'rooftop',
    showVex: true,
    text: 'Cipher nods as hardened locks snap silently across every relay. The phishing beacons vanish into static. Learners stay safe, their progress stays private, and the skyline breathes easier under your watch.',
    choices: [],
    ending: {
      rank: 'Ghost Defender',
      summary: 'You protected Neon Nest 2.0 with smart verification, encryption, and ethical security.',
      xpReward: 95,
      badgeNote: 'Story Ending 2 of 3 completed',
    },
  },
  ending_sovereign: {
    id: 'ending_sovereign',
    chapter: 'Ending 03 · Signal Sovereign',
    title: 'Aura Overdrive',
    speaker: 'Vex',
    speakerRole: 'Masked Signal Courier',
    backdrop: 'city',
    showVex: true,
    text: 'The skyline flashes magenta, violet, and electric cyan as the first citywide Code Battle lights up the skybridges. Thousands of builders jump in at once. That aura? You built it.',
    choices: [],
    ending: {
      rank: 'Signal Sovereign',
      summary: 'You turned the Neon Nest 2.0 recovery into a live citywide coding festival.',
      xpReward: 100,
      badgeNote: 'Story Ending 3 of 3 completed',
    },
  },
};
