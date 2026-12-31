import React from 'react';
import { ArrowRight, Coins, Flame, Gamepad2, LogIn, ShieldCheck, Swords, Zap } from 'lucide-react';
import { AppView } from '../types/neon';
import { useNeonNest } from '../context/NeonNestContext';
import { ALL_LESSONS, CHALLENGES } from '../data/curriculum';
import { CYBER_ARCADE_MODES, CYBER_MISSIONS, getAgentRank } from '../data/missionsData';
import { CyberGameState } from '../hooks/useCyberArcadeState';
import { GuideCard } from '../components/GuideCard';

export const DashboardView: React.FC<{
  gameState?: CyberGameState;
  onNavigate: (view: AppView) => void;
}> = ({ gameState, onNavigate }) => {
  const { firebaseUser, profile, assessments, battles, setAuthModalOpen } = useNeonNest();

  if (!firebaseUser || !profile) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">My Dashboard</h1>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Track your lessons, streaks, XP, and recommendations in one place.
          </p>
        </div>
        <div className="rounded-3xl bg-[#151C35] border border-white/10 p-8 text-center space-y-4 max-w-xl mx-auto">
          <h2 className="font-display text-xl font-bold">Sign in to unlock your personal dashboard</h2>
          <p className="text-sm text-[#AAB4CC] leading-relaxed">
            Your progress, test score history, Coding Lab drafts, and Code Battle victories save automatically when you sign in with Google.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => setAuthModalOpen(true)}
              className="h-11 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
            <button
              onClick={() => onNavigate('learn')}
              className="h-11 px-6 rounded-xl bg-white/5 hover:bg-white/10 text-[#F8FAFC] border border-white/10 text-sm font-semibold cursor-pointer"
            >
              Browse Lessons First
            </button>
          </div>
        </div>
      </div>
    );
  }

  const nextLesson = ALL_LESSONS.find((l) => !profile.completedLessons.includes(l.id));
  const nextChallenge = CHALLENGES.find((c) => !profile.completedChallenges.includes(c.id));
  const missionsDone = gameState?.completedMissions.length ?? 0;
  const arcadeDone = gameState?.completedArcade.length ?? 0;
  const coins = gameState?.coins ?? 0;
  const totalXp = profile.xp + (gameState?.localXp ?? 0);
  const agentRank = getAgentRank(totalXp);
  const xpIntoLevel = profile.xp % 200;
  const levelPct = Math.round((xpIntoLevel / 200) * 100);
  const missionPct = Math.round((missionsDone / Math.max(1, CYBER_MISSIONS.length)) * 100);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Welcome back, {profile.displayName}</h1>
          <p className="text-sm text-[#AAB4CC] mt-1 tabular-nums">
            {agentRank.current.name} · Level {profile.level} · {totalXp} total XP
          </p>
        </div>
        <button
          onClick={() => onNavigate('missions')}
          className="h-11 px-5 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <span>Continue Missions</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <GuideCard
        guideId={profile.guideCharacter}
        allowNextTip
        actionLabel="Change guide in Profile"
        onAction={() => onNavigate('profile')}
      />

      {/* Core Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#AAB4CC]">
            <Zap className="w-4 h-4 text-[#A855F7]" />
            <span>Level Progress</span>
          </div>
          <p className="font-display text-2xl font-bold tabular-nums">Lvl {profile.level}</p>
          <div className="h-1.5 rounded-full bg-[#080B1A] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#8B5CF6]"
              style={{ width: `${Math.max(5, levelPct)}%` }}
            />
          </div>
          <p className="text-xs text-[#AAB4CC] tabular-nums">{200 - xpIntoLevel} XP to Level {profile.level + 1}</p>
        </div>

        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#AAB4CC]">
            <ShieldCheck className="w-4 h-4 text-[#34D399]" />
            <span>Missions Cleared</span>
          </div>
          <p className="font-display text-2xl font-bold tabular-nums">
            {missionsDone}/{CYBER_MISSIONS.length}
          </p>
          <p className="text-xs text-[#AAB4CC] tabular-nums">{missionPct}% of CyberQuest</p>
        </div>

        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#AAB4CC]">
            <Coins className="w-4 h-4 text-[#FBBF24]" />
            <span>Agent Coins</span>
          </div>
          <p className="font-display text-2xl font-bold tabular-nums">{coins}</p>
          <p className="text-xs text-[#AAB4CC] tabular-nums">
            {arcadeDone}/{CYBER_ARCADE_MODES.length} arcade modes
          </p>
        </div>

        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#AAB4CC]">
            <Flame className="w-4 h-4 text-[#EC4899]" />
            <span>Learning Streak</span>
          </div>
          <p className="font-display text-2xl font-bold tabular-nums">{profile.streak} days</p>
          <p className="text-xs text-[#AAB4CC] tabular-nums">{battles.length} battle records</p>
        </div>
      </div>

      {/* Recommended Next + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-[#151C35] border border-white/8 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Recommended Next</h2>
          <div className="space-y-3">
            <button
              onClick={() => onNavigate('arcade')}
              className="w-full rounded-2xl bg-[#10162B] hover:bg-[#1a2240] border border-white/6 p-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
            >
              <div className="min-w-0 flex items-center gap-3">
                <Gamepad2 className="w-4 h-4 text-[#A855F7] shrink-0" />
                <div>
                  <p className="text-xs text-[#A855F7]">Cyber Arcade</p>
                  <p className="text-sm font-bold text-[#F8FAFC]">Spot the Threat, Escape &amp; Cyber Riddles</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#AAB4CC] shrink-0" />
            </button>

            {nextLesson ? (
              <button
                onClick={() => onNavigate('learn')}
                className="w-full rounded-2xl bg-[#10162B] hover:bg-[#1a2240] border border-white/6 p-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#22D3EE]">{nextLesson.pathTitle} · +{nextLesson.xp} XP</p>
                  <p className="text-sm font-bold text-[#F8FAFC] mt-0.5 truncate">{nextLesson.title}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#AAB4CC] shrink-0" />
              </button>
            ) : (
              <p className="text-sm text-[#34D399]">You have completed every lesson in the current curriculum!</p>
            )}

            {nextChallenge && (
              <button
                onClick={() => onNavigate('challenges')}
                className="w-full rounded-2xl bg-[#10162B] hover:bg-[#1a2240] border border-white/6 p-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs text-[#EC4899]">{nextChallenge.cadence} Drill · +{nextChallenge.xp} XP</p>
                  <p className="text-sm font-bold text-[#F8FAFC] mt-0.5 truncate">{nextChallenge.title}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#AAB4CC] shrink-0" />
              </button>
            )}

            <button
              onClick={() => onNavigate('battle')}
              className="w-full rounded-2xl bg-[#10162B] hover:bg-[#1a2240] border border-white/6 p-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
            >
              <div className="min-w-0 flex items-center gap-3">
                <Swords className="w-4 h-4 text-[#C4B5FD] shrink-0" />
                <div>
                  <p className="text-xs text-[#C4B5FD]">Bonus · Code Battle Arena</p>
                  <p className="text-sm font-bold text-[#F8FAFC]">Optional coding speed challenges</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#AAB4CC] shrink-0" />
            </button>
          </div>
        </section>

        <section className="rounded-2xl bg-[#151C35] border border-white/8 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">Recent Activity</h2>
            <button
              onClick={() => onNavigate('scores')}
              className="text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
            >
              View test scores
            </button>
          </div>

          {assessments.length === 0 ? (
            <p className="text-sm text-[#AAB4CC] py-6 text-center">
              Complete your first lesson quiz, lab task, or challenge to see recorded activity here.
            </p>
          ) : (
            <div className="divide-y divide-white/6">
              {assessments.slice(0, 5).map((item, idx) => (
                <div key={item.id || idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC] truncate">{item.title}</p>
                    <p className="text-xs text-[#AAB4CC] capitalize">
                      {item.kind} · {item.subject.replace('-', ' ')}
                    </p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="text-sm font-bold text-[#34D399]">{item.percentage}%</p>
                    <p className="text-xs text-[#AAB4CC]">+{item.xpAwarded} XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
