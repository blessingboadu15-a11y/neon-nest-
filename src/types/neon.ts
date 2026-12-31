export type AppView =
  | 'home'
  | 'missions'
  | 'arcade'
  | 'shop'
  | 'story'
  | 'dashboard'
  | 'learn'
  | 'lab'
  | 'challenges'
  | 'battle'
  | 'leaderboard'
  | 'scores'
  | 'progress'
  | 'profile';

export type AuraMode = 'aura' | 'subtle' | 'clean';

export type GuideId = 'nova' | 'cipher' | 'pixel';
export type SubjectId = 'coding' | 'cybersecurity' | 'computer-science' | 'logic';
export type LanguageId = 'javascript' | 'python' | 'cpp' | 'html';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface GuideCharacter {
  id: GuideId;
  name: string;
  role: string;
  image: string;
  accent: string;
  greeting: string;
  specialty: string;
  tipPool: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonItem {
  id: string;
  title: string;
  duration: string;
  summary: string;
  conceptSteps: {
    heading: string;
    body: string;
    example?: string;
    exampleLang?: string;
  }[];
  interactivePrompt: string;
  interactiveChoices: string[];
  interactiveAnswerIndex: number;
  interactiveFeedback: string;
  quiz: QuizQuestion[];
  xp: number;
}

export interface LearningPath {
  id: string;
  title: string;
  subject: SubjectId;
  difficulty: DifficultyLevel;
  description: string;
  guideId: GuideId;
  estimatedHours: string;
  topics: string[];
  lessons: LessonItem[];
}

export interface LabExercise {
  id: string;
  title: string;
  language: LanguageId;
  difficulty: DifficultyLevel;
  category: string;
  description: string;
  instructions: string[];
  starterCode: string;
  solutionHint: string;
  exampleOutput: string;
  xp: number;
  requiredPatterns?: string[];
  testFnSource?: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  cadence: 'Daily' | 'Weekly' | 'Practice';
  subject: SubjectId;
  difficulty: DifficultyLevel;
  description: string;
  xp: number;
  estimatedMinutes: number;
  questions: QuizQuestion[];
}

export interface BattleArena {
  id: string;
  title: string;
  difficulty: DifficultyLevel;
  language: LanguageId;
  durationLimitSec: number;
  points: number;
  description: string;
  prompt: string;
  starterCode: string;
  fnName: string;
  testCases: {
    label: string;
    args: unknown[];
    expected: unknown;
  }[];
  hint: string;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  requirementLabel: string;
  accent: string;
  icon: 'footprints' | 'code' | 'terminal' | 'puzzle' | 'shield' | 'trophy' | 'flame';
}

export interface ReviewItem {
  prompt: string;
  selected: string;
  correct: string;
  isCorrect: boolean;
  explanation: string;
}

export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  guideCharacter: GuideId;
  learningFocus: 'all' | 'coding' | 'cybersecurity' | 'computer-science';
  dailyGoalMinutes: number;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  completedLessons: string[];
  completedChallenges: string[];
  earnedBadges: string[];
  privacyPublicLeaderboard: boolean;
  notificationsEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  avatarGuide: GuideId;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  streak: number;
  badgesCount: number;
  completedLessonsCount: number;
  isPublic: boolean;
  updatedAt?: unknown;
}

export interface AssessmentAttempt {
  id?: string;
  userId: string;
  itemId: string;
  title: string;
  subject: SubjectId;
  kind: 'quiz' | 'challenge' | 'battle' | 'lab';
  score: number;
  maxScore: number;
  percentage: number;
  xpAwarded: number;
  feedback: string;
  reviewItems: ReviewItem[];
  createdAt?: { seconds?: number; toDate?: () => Date } | string | number;
}

export interface BattleRecord {
  id?: string;
  userId: string;
  battleSlug: string;
  title: string;
  difficulty: DifficultyLevel;
  language: LanguageId;
  passedTests: number;
  totalTests: number;
  durationSeconds: number;
  pointsAwarded: number;
  outcome: 'victory' | 'completed' | 'attempted';
  createdAt?: { seconds?: number; toDate?: () => Date } | string | number;
}

export interface BattleStanding {
  id?: string;
  userId: string;
  displayName: string;
  battleSlug: string;
  battleTitle: string;
  difficulty: DifficultyLevel;
  language: LanguageId;
  passedTests: number;
  totalTests: number;
  durationSeconds: number;
  pointsAwarded: number;
  isPublic: boolean;
  createdAt?: { seconds?: number; toDate?: () => Date } | string | number;
}

export interface LabDraft {
  userId: string;
  exerciseId: string;
  language: LanguageId;
  code: string;
  completed: boolean;
  updatedAt?: unknown;
}
