import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  AssessmentAttempt,
  BattleRecord,
  BattleStanding,
  DifficultyLevel,
  GuideId,
  LabDraft,
  LanguageId,
  LeaderboardEntry,
  ReviewItem,
  SubjectId,
  UserProfile,
} from '../types/neon';

interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'success' | 'info' | 'warning';
}

interface NeonNestContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  loadingData: boolean;
  assessments: AssessmentAttempt[];
  battles: BattleRecord[];
  labDrafts: Record<string, LabDraft>;
  leaderboard: LeaderboardEntry[];
  battleStandings: BattleStanding[];
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshLeaderboard: () => Promise<void>;
  refreshBattleStandings: () => Promise<void>;
  completeLesson: (payload: {
    lessonId: string;
    title: string;
    subject: SubjectId;
    score: number;
    maxScore: number;
    xp: number;
    feedback: string;
    reviewItems: ReviewItem[];
  }) => Promise<boolean>;
  completeChallenge: (payload: {
    challengeId: string;
    title: string;
    subject: SubjectId;
    score: number;
    maxScore: number;
    xp: number;
    feedback: string;
    reviewItems: ReviewItem[];
  }) => Promise<boolean>;
  recordBattleResult: (payload: {
    battleSlug: string;
    title: string;
    difficulty: DifficultyLevel;
    language: LanguageId;
    passedTests: number;
    totalTests: number;
    durationSeconds: number;
    pointsAwarded: number;
    outcome: 'victory' | 'completed' | 'attempted';
  }) => Promise<boolean>;
  saveLabDraft: (payload: {
    exerciseId: string;
    language: LanguageId;
    code: string;
    completed: boolean;
    xpIfFirstComplete?: number;
    title?: string;
    subject?: SubjectId;
  }) => Promise<boolean>;
  updatePreferences: (payload: {
    displayName?: string;
    guideCharacter?: GuideId;
    learningFocus?: 'all' | 'coding' | 'cybersecurity' | 'computer-science';
    dailyGoalMinutes?: number;
    privacyPublicLeaderboard?: boolean;
    notificationsEnabled?: boolean;
  }) => Promise<boolean>;
  deleteUserAccountData: () => Promise<void>;
  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  dbConnected: boolean;
}

const NeonNestContext = createContext<NeonNestContextValue | null>(null);

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function calcLevel(xp: number): number {
  return Math.min(200, Math.max(1, Math.floor(xp / 200) + 1));
}

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80) || 'item';
}

function safeName(raw: string): string {
  const cleaned = raw.trim().slice(0, 50);
  return cleaned.length > 0 ? cleaned : 'Neon Learner';
}

function computeBadges(params: {
  existing: string[];
  completedLessons: string[];
  completedChallenges: string[];
  solvedLabOrBattle: boolean;
  xp: number;
}): string[] {
  const set = new Set(params.existing);
  const { completedLessons, completedChallenges, solvedLabOrBattle, xp } = params;

  if (completedLessons.length >= 1) set.add('first-steps');
  if (completedLessons.length >= 3) set.add('code-explorer');
  if (completedLessons.some((id) => id.startsWith('py-'))) set.add('python-beginner');
  if (solvedLabOrBattle) set.add('problem-solver');
  if (
    completedLessons.some((id) => id.startsWith('cyber-')) ||
    completedChallenges.includes('weekly-cyber-audit')
  ) {
    set.add('cyber-guardian');
  }
  if (completedChallenges.length >= 2) set.add('challenge-champion');
  if (xp >= 250) set.add('consistent-learner');

  return Array.from(set).slice(0, 50);
}

export const NeonNestProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [assessments, setAssessments] = useState<AssessmentAttempt[]>([]);
  const [battles, setBattles] = useState<BattleRecord[]>([]);
  const [labDrafts, setLabDrafts] = useState<Record<string, LabDraft>>({});
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [battleStandings, setBattleStandings] = useState<BattleStanding[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [dbConnected, setDbConnected] = useState(true);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Test Firestore connection once on boot
  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setDbConnected(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'leaderboard'),
        where('isPublic', '==', true),
        orderBy('xp', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const rows: LeaderboardEntry[] = [];
      snap.forEach((d) => rows.push(d.data() as LeaderboardEntry));
      setLeaderboard(rows);
    } catch {
      // Fallback without composite index if Firestore index is still building
      try {
        const q = query(
          collection(db, 'leaderboard'),
          where('isPublic', '==', true),
          limit(50)
        );
        const snap = await getDocs(q);
        const rows: LeaderboardEntry[] = [];
        snap.forEach((d) => rows.push(d.data() as LeaderboardEntry));
        rows.sort((a, b) => b.xp - a.xp);
        setLeaderboard(rows);
      } catch (err) {
        console.error('Leaderboard load error:', err);
      }
    }
  }, []);

  const refreshBattleStandings = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'battleSubmissions'),
        where('isPublic', '==', true),
        limit(40)
      );
      const snap = await getDocs(q);
      const rows: BattleStanding[] = [];
      snap.forEach((d) => rows.push({ id: d.id, ...(d.data() as BattleStanding) }));
      rows.sort((a, b) => b.pointsAwarded - a.pointsAwarded || a.durationSeconds - b.durationSeconds);
      setBattleStandings(rows);
    } catch (err) {
      console.error('Battle standings load error:', err);
    }
  }, []);

  const syncLeaderboardEntry = useCallback(async (u: UserProfile) => {
    const path = `leaderboard/${u.userId}`;
    const entry = {
      userId: u.userId,
      displayName: safeName(u.displayName),
      avatarGuide: u.guideCharacter,
      xp: u.xp,
      weeklyXp: u.weeklyXp,
      monthlyXp: u.monthlyXp,
      level: u.level,
      streak: u.streak,
      badgesCount: u.earnedBadges.length,
      completedLessonsCount: u.completedLessons.length,
      isPublic: u.privacyPublicLeaderboard,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'leaderboard', u.userId), entry);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }, []);

  const loadUserWorkspace = useCallback(
    async (user: User) => {
      setLoadingData(true);
      const uid = user.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const snap = await getDoc(userRef);

        let loadedProfile: UserProfile;
        if (!snap.exists()) {
          const initialName = safeName(
            user.displayName || user.email?.split('@')[0] || 'Neon Learner'
          );
          const initialData: UserProfile = {
            userId: uid,
            email: (user.email || 'learner@neon-nest.app').slice(0, 200),
            displayName: initialName,
            guideCharacter: 'nova',
            learningFocus: 'all',
            dailyGoalMinutes: 20,
            xp: 0,
            weeklyXp: 0,
            monthlyXp: 0,
            level: 1,
            streak: 1,
            lastActiveDate: todayIso(),
            completedLessons: [],
            completedChallenges: [],
            earnedBadges: [],
            privacyPublicLeaderboard: true,
            notificationsEnabled: true,
          };
          await setDoc(userRef, {
            ...initialData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          loadedProfile = initialData;
          await syncLeaderboardEntry(loadedProfile);
        } else {
          loadedProfile = snap.data() as UserProfile;
        }
        setProfile(loadedProfile);

        // Fetch assessments, battles, and lab drafts
        const [assessSnap, battleSnap, draftSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'users', uid, 'assessments'),
              where('userId', '==', uid),
              limit(60)
            )
          ),
          getDocs(
            query(
              collection(db, 'users', uid, 'battles'),
              where('userId', '==', uid),
              limit(40)
            )
          ),
          getDocs(
            query(
              collection(db, 'users', uid, 'labDrafts'),
              where('userId', '==', uid),
              limit(30)
            )
          ),
        ]);

        const assessRows: AssessmentAttempt[] = [];
        assessSnap.forEach((d) => assessRows.push({ id: d.id, ...(d.data() as AssessmentAttempt) }));
        assessRows.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
          const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
          return tb - ta;
        });
        setAssessments(assessRows);

        const battleRows: BattleRecord[] = [];
        battleSnap.forEach((d) => battleRows.push({ id: d.id, ...(d.data() as BattleRecord) }));
        battleRows.sort((a, b) => {
          const ta = (a.createdAt as { seconds?: number })?.seconds || 0;
          const tb = (b.createdAt as { seconds?: number })?.seconds || 0;
          return tb - ta;
        });
        setBattles(battleRows);

        const draftsMap: Record<string, LabDraft> = {};
        draftSnap.forEach((d) => {
          const data = d.data() as LabDraft;
          draftsMap[data.exerciseId] = data;
        });
        setLabDrafts(draftsMap);
      } catch (error) {
        console.error('Failed loading user workspace:', error);
        pushToast('Sync issue', 'Some saved data could not be loaded right now.', 'warning');
      } finally {
        setLoadingData(false);
      }
    },
    [pushToast, syncLeaderboardEntry]
  );

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        await loadUserWorkspace(user);
      } else {
        setProfile(null);
        setAssessments([]);
        setBattles([]);
        setLabDrafts({});
      }
    });
    return unsub;
  }, [loadUserWorkspace]);

  // Initial public reads (leaderboard & battle standings)
  useEffect(() => {
    refreshLeaderboard();
    refreshBattleStandings();
  }, [refreshLeaderboard, refreshBattleStandings]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      pushToast('Welcome to Neon Nest', 'Your progress is now synced to your account.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Could not sign in with Google. Please allow pop-ups and try again.');
      }
    }
  }, [pushToast]);

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      pushToast('Signed out', 'Come back soon to keep your streak alive.', 'info');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  }, [pushToast]);

  const applyProgressUpdate = useCallback(
    async (delta: {
      xpGain: number;
      addLessonId?: string;
      addChallengeId?: string;
      solvedLabOrBattle?: boolean;
    }) => {
      if (!firebaseUser || !profile) return null;
      const uid = firebaseUser.uid;

      const today = todayIso();
      let nextStreak = profile.streak;
      if (profile.lastActiveDate !== today) {
        nextStreak = profile.lastActiveDate === yesterdayIso() ? profile.streak + 1 : 1;
      }

      const nextLessons = delta.addLessonId
        ? Array.from(new Set([...profile.completedLessons, delta.addLessonId])).slice(0, 150)
        : profile.completedLessons;

      const nextChallenges = delta.addChallengeId
        ? Array.from(new Set([...profile.completedChallenges, delta.addChallengeId])).slice(0, 150)
        : profile.completedChallenges;

      const nextXp = Math.min(1000000, profile.xp + Math.max(0, Math.round(delta.xpGain)));
      const nextWeekly = Math.min(200000, profile.weeklyXp + Math.max(0, Math.round(delta.xpGain)));
      const nextMonthly = Math.min(500000, profile.monthlyXp + Math.max(0, Math.round(delta.xpGain)));
      const nextLevel = calcLevel(nextXp);
      const nextBadges = computeBadges({
        existing: profile.earnedBadges,
        completedLessons: nextLessons,
        completedChallenges: nextChallenges,
        solvedLabOrBattle: Boolean(delta.solvedLabOrBattle),
        xp: nextXp,
      });

      const newlyUnlocked = nextBadges.filter((b) => !profile.earnedBadges.includes(b));

      try {
        await updateDoc(doc(db, 'users', uid), {
          xp: nextXp,
          weeklyXp: nextWeekly,
          monthlyXp: nextMonthly,
          level: nextLevel,
          streak: nextStreak,
          lastActiveDate: today,
          completedLessons: nextLessons,
          completedChallenges: nextChallenges,
          earnedBadges: nextBadges,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }

      const updated: UserProfile = {
        ...profile,
        xp: nextXp,
        weeklyXp: nextWeekly,
        monthlyXp: nextMonthly,
        level: nextLevel,
        streak: nextStreak,
        lastActiveDate: today,
        completedLessons: nextLessons,
        completedChallenges: nextChallenges,
        earnedBadges: nextBadges,
      };
      setProfile(updated);
      await syncLeaderboardEntry(updated);
      refreshLeaderboard();

      if (newlyUnlocked.length > 0) {
        pushToast('New badge unlocked', `Earned ${newlyUnlocked.length} badge(s) in My Progress.`);
      }
      return updated;
    },
    [firebaseUser, profile, pushToast, refreshLeaderboard, syncLeaderboardEntry]
  );

  const completeLesson = useCallback<NeonNestContextValue['completeLesson']>(
    async (payload) => {
      if (!firebaseUser || !profile) {
        pushToast('Preview mode', 'Sign in with Google to save lesson scores & XP.', 'info');
        return false;
      }
      const uid = firebaseUser.uid;
      const pct = Math.round((payload.score / Math.max(1, payload.maxScore)) * 100);
      const isFirstTime = !profile.completedLessons.includes(payload.lessonId);
      const xpAwarded = isFirstTime ? payload.xp : Math.round(payload.xp * 0.25);

      const attemptData: AssessmentAttempt = {
        userId: uid,
        itemId: safeId(payload.lessonId),
        title: payload.title.slice(0, 120),
        subject: payload.subject,
        kind: 'quiz',
        score: payload.score,
        maxScore: payload.maxScore,
        percentage: pct,
        xpAwarded,
        feedback: payload.feedback.slice(0, 400),
        reviewItems: payload.reviewItems.slice(0, 15),
      };

      try {
        const ref = await addDoc(collection(db, 'users', uid, 'assessments'), {
          ...attemptData,
          createdAt: serverTimestamp(),
        });
        setAssessments((prev) => [{ ...attemptData, id: ref.id, createdAt: Date.now() }, ...prev]);
        await applyProgressUpdate({ xpGain: xpAwarded, addLessonId: payload.lessonId });
        pushToast(`+${xpAwarded} XP earned`, `Saved score: ${payload.score}/${payload.maxScore} (${pct}%)`);
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}/assessments`);
      }
    },
    [applyProgressUpdate, firebaseUser, profile, pushToast]
  );

  const completeChallenge = useCallback<NeonNestContextValue['completeChallenge']>(
    async (payload) => {
      if (!firebaseUser || !profile) {
        pushToast('Preview mode', 'Sign in with Google to save challenge results.', 'info');
        return false;
      }
      const uid = firebaseUser.uid;
      const pct = Math.round((payload.score / Math.max(1, payload.maxScore)) * 100);
      const isFirstTime = !profile.completedChallenges.includes(payload.challengeId);
      const xpAwarded = isFirstTime ? payload.xp : Math.round(payload.xp * 0.3);

      const attemptData: AssessmentAttempt = {
        userId: uid,
        itemId: safeId(payload.challengeId),
        title: payload.title.slice(0, 120),
        subject: payload.subject,
        kind: 'challenge',
        score: payload.score,
        maxScore: payload.maxScore,
        percentage: pct,
        xpAwarded,
        feedback: payload.feedback.slice(0, 400),
        reviewItems: payload.reviewItems.slice(0, 15),
      };

      try {
        const ref = await addDoc(collection(db, 'users', uid, 'assessments'), {
          ...attemptData,
          createdAt: serverTimestamp(),
        });
        setAssessments((prev) => [{ ...attemptData, id: ref.id, createdAt: Date.now() }, ...prev]);
        await applyProgressUpdate({ xpGain: xpAwarded, addChallengeId: payload.challengeId });
        pushToast(`Challenge saved`, `+${xpAwarded} XP · ${pct}% accuracy`);
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}/assessments`);
      }
    },
    [applyProgressUpdate, firebaseUser, profile, pushToast]
  );

  const recordBattleResult = useCallback<NeonNestContextValue['recordBattleResult']>(
    async (payload) => {
      if (!firebaseUser || !profile) {
        pushToast('Preview mode', 'Sign in with Google to record Code Battle standings.', 'info');
        return false;
      }
      const uid = firebaseUser.uid;
      const record: BattleRecord = {
        userId: uid,
        battleSlug: safeId(payload.battleSlug),
        title: payload.title.slice(0, 120),
        difficulty: payload.difficulty,
        language: payload.language,
        passedTests: payload.passedTests,
        totalTests: payload.totalTests,
        durationSeconds: Math.max(0, Math.min(86400, Math.round(payload.durationSeconds))),
        pointsAwarded: Math.max(0, Math.min(5000, Math.round(payload.pointsAwarded))),
        outcome: payload.outcome,
      };

      try {
        const bRef = await addDoc(collection(db, 'users', uid, 'battles'), {
          ...record,
          createdAt: serverTimestamp(),
        });
        setBattles((prev) => [{ ...record, id: bRef.id, createdAt: Date.now() }, ...prev]);

        const pct = Math.round((payload.passedTests / Math.max(1, payload.totalTests)) * 100);
        const attempt: AssessmentAttempt = {
          userId: uid,
          itemId: safeId(payload.battleSlug),
          title: `Code Battle: ${payload.title}`.slice(0, 120),
          subject: 'coding',
          kind: 'battle',
          score: payload.passedTests,
          maxScore: payload.totalTests,
          percentage: pct,
          xpAwarded: record.pointsAwarded,
          feedback:
            payload.outcome === 'victory'
              ? `All ${payload.totalTests} test cases passed in ${record.durationSeconds}s.`
              : `Passed ${payload.passedTests} of ${payload.totalTests} test cases.`,
          reviewItems: [],
        };
        const aRef = await addDoc(collection(db, 'users', uid, 'assessments'), {
          ...attempt,
          createdAt: serverTimestamp(),
        });
        setAssessments((prev) => [{ ...attempt, id: aRef.id, createdAt: Date.now() }, ...prev]);

        if (profile.privacyPublicLeaderboard && payload.passedTests > 0) {
          const standing: BattleStanding = {
            userId: uid,
            displayName: safeName(profile.displayName),
            battleSlug: record.battleSlug,
            battleTitle: record.title,
            difficulty: record.difficulty,
            language: record.language,
            passedTests: record.passedTests,
            totalTests: record.totalTests,
            durationSeconds: record.durationSeconds,
            pointsAwarded: record.pointsAwarded,
            isPublic: true,
          };
          await addDoc(collection(db, 'battleSubmissions'), {
            ...standing,
            createdAt: serverTimestamp(),
          });
          refreshBattleStandings();
        }

        await applyProgressUpdate({
          xpGain: record.pointsAwarded,
          solvedLabOrBattle: payload.outcome === 'victory',
        });

        pushToast(
          payload.outcome === 'victory' ? 'Code Battle Victory!' : 'Battle Recorded',
          `+${record.pointsAwarded} XP · ${payload.passedTests}/${payload.totalTests} tests passed`
        );
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${uid}/battles`);
      }
    },
    [applyProgressUpdate, firebaseUser, profile, pushToast, refreshBattleStandings]
  );

  const saveLabDraft = useCallback<NeonNestContextValue['saveLabDraft']>(
    async (payload) => {
      if (!firebaseUser || !profile) {
        pushToast('Preview mode', 'Sign in with Google to save your Coding Lab progress.', 'info');
        return false;
      }
      const uid = firebaseUser.uid;
      const exId = safeId(payload.exerciseId);
      const alreadyCompleted = labDrafts[exId]?.completed === true;

      const draft: LabDraft = {
        userId: uid,
        exerciseId: exId,
        language: payload.language,
        code: payload.code.slice(0, 12000),
        completed: payload.completed || alreadyCompleted,
      };

      try {
        await setDoc(doc(db, 'users', uid, 'labDrafts', exId), {
          ...draft,
          updatedAt: serverTimestamp(),
        });
        setLabDrafts((prev) => ({ ...prev, [exId]: draft }));

        if (payload.completed && !alreadyCompleted && payload.xpIfFirstComplete) {
          const attempt: AssessmentAttempt = {
            userId: uid,
            itemId: exId,
            title: `Lab: ${payload.title || exId}`.slice(0, 120),
            subject: payload.subject || 'coding',
            kind: 'lab',
            score: 1,
            maxScore: 1,
            percentage: 100,
            xpAwarded: payload.xpIfFirstComplete,
            feedback: 'Coding Lab exercise checks passed.',
            reviewItems: [],
          };
          const aRef = await addDoc(collection(db, 'users', uid, 'assessments'), {
            ...attempt,
            createdAt: serverTimestamp(),
          });
          setAssessments((prev) => [{ ...attempt, id: aRef.id, createdAt: Date.now() }, ...prev]);
          await applyProgressUpdate({
            xpGain: payload.xpIfFirstComplete,
            solvedLabOrBattle: true,
          });
          pushToast('Lab complete!', `+${payload.xpIfFirstComplete} XP saved to your profile.`);
        } else {
          pushToast('Draft saved', 'Your code is safely stored.');
        }
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${uid}/labDrafts/${exId}`);
      }
    },
    [applyProgressUpdate, firebaseUser, labDrafts, profile, pushToast]
  );

  const updatePreferences = useCallback<NeonNestContextValue['updatePreferences']>(
    async (payload) => {
      if (!firebaseUser || !profile) return false;
      const uid = firebaseUser.uid;
      const next: UserProfile = {
        ...profile,
        displayName: payload.displayName !== undefined ? safeName(payload.displayName) : profile.displayName,
        guideCharacter: payload.guideCharacter ?? profile.guideCharacter,
        learningFocus: payload.learningFocus ?? profile.learningFocus,
        dailyGoalMinutes:
          payload.dailyGoalMinutes !== undefined
            ? Math.max(5, Math.min(180, Math.round(payload.dailyGoalMinutes)))
            : profile.dailyGoalMinutes,
        privacyPublicLeaderboard:
          payload.privacyPublicLeaderboard ?? profile.privacyPublicLeaderboard,
        notificationsEnabled: payload.notificationsEnabled ?? profile.notificationsEnabled,
      };
      try {
        await updateDoc(doc(db, 'users', uid), {
          displayName: next.displayName,
          guideCharacter: next.guideCharacter,
          learningFocus: next.learningFocus,
          dailyGoalMinutes: next.dailyGoalMinutes,
          privacyPublicLeaderboard: next.privacyPublicLeaderboard,
          notificationsEnabled: next.notificationsEnabled,
          updatedAt: serverTimestamp(),
        });
        setProfile(next);
        await syncLeaderboardEntry(next);
        refreshLeaderboard();
        pushToast('Settings saved', 'Profile and privacy preferences updated.');
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [firebaseUser, profile, pushToast, refreshLeaderboard, syncLeaderboardEntry]
  );

  const deleteUserAccountData = useCallback(async () => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;
    try {
      await deleteDoc(doc(db, 'leaderboard', uid));
      await deleteDoc(doc(db, 'users', uid));
      await signOut(auth);
      pushToast('Profile removed', 'Your public leaderboard entry and profile doc were cleared.', 'info');
      refreshLeaderboard();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    }
  }, [firebaseUser, pushToast, refreshLeaderboard]);

  const value = useMemo<NeonNestContextValue>(
    () => ({
      authReady,
      firebaseUser,
      profile,
      loadingData,
      assessments,
      battles,
      labDrafts,
      leaderboard,
      battleStandings,
      authModalOpen,
      setAuthModalOpen,
      authError,
      signInWithGoogle,
      signOutUser,
      refreshLeaderboard,
      refreshBattleStandings,
      completeLesson,
      completeChallenge,
      recordBattleResult,
      saveLabDraft,
      updatePreferences,
      deleteUserAccountData,
      toasts,
      pushToast,
      dismissToast,
      dbConnected,
    }),
    [
      assessments,
      authError,
      authModalOpen,
      authReady,
      battleStandings,
      battles,
      completeChallenge,
      completeLesson,
      dbConnected,
      deleteUserAccountData,
      dismissToast,
      firebaseUser,
      labDrafts,
      leaderboard,
      loadingData,
      profile,
      pushToast,
      recordBattleResult,
      refreshBattleStandings,
      refreshLeaderboard,
      saveLabDraft,
      signInWithGoogle,
      signOutUser,
      toasts,
      updatePreferences,
    ]
  );

  return <NeonNestContext.Provider value={value}>{children}</NeonNestContext.Provider>;
};

export function useNeonNest() {
  const ctx = useContext(NeonNestContext);
  if (!ctx) throw new Error('useNeonNest must be used inside NeonNestProvider');
  return ctx;
}
