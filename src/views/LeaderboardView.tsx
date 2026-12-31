import React, { useMemo, useState } from 'react';
import { Flame, RefreshCw, Shield, Trophy } from 'lucide-react';
import { useNeonNest } from '../context/NeonNestContext';
import { GuideAvatar } from '../components/GuideCard';
import { AppView } from '../types/neon';

export const LeaderboardView: React.FC<{ onNavigate: (v: AppView) => void }> = ({ onNavigate }) => {
  const { leaderboard, profile, firebaseUser, refreshLeaderboard, setAuthModalOpen } = useNeonNest();
  const [period, setPeriod] = useState<'overall' | 'weekly' | 'monthly'>('overall');
  const [refreshing, setRefreshing] = useState(false);

  const ranked = useMemo(() => {
    const copy = [...leaderboard];
    copy.sort((a, b) => {
      if (period === 'weekly') return b.weeklyXp - a.weeklyXp;
      if (period === 'monthly') return b.monthlyXp - a.monthlyXp;
      return b.xp - a.xp;
    });
    return copy;
  }, [leaderboard, period]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshLeaderboard();
    setRefreshing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-bold">Leaderboard</h1>
          <p className="text-sm text-[#AAB4CC]">
            Real learner rankings updated from recorded Neon Nest activity. Only public display names are shown.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="h-10 px-4 rounded-xl bg-[#151C35] hover:bg-[#1e2747] border border-white/10 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/6">
          {([
            { id: 'overall', label: 'Overall' },
            { id: 'weekly', label: 'Weekly' },
            { id: 'monthly', label: 'Monthly' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPeriod(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[36px] ${
                period === tab.id ? 'bg-[#8B5CF6] text-white' : 'text-[#AAB4CC] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => (firebaseUser ? onNavigate('profile') : setAuthModalOpen(true))}
          className="inline-flex items-center gap-1.5 text-xs text-[#AAB4CC] hover:text-[#22D3EE] cursor-pointer"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>
            {profile
              ? profile.privacyPublicLeaderboard
                ? 'You are visible (manage privacy)'
                : 'You are hidden (opt in inside Profile)'
              : 'Sign in to join rankings'}
          </span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#151C35] border border-white/8 overflow-hidden">
        {ranked.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Trophy className="w-8 h-8 text-[#C4B5FD] mx-auto" />
            <h2 className="font-display text-lg font-bold">No public rankings yet</h2>
            <p className="text-sm text-[#AAB4CC] max-w-md mx-auto">
              Neon Nest only displays real recorded learners — never fabricated profiles. Sign in, earn XP from a lesson or challenge, and claim the top spot!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/8 text-xs text-[#AAB4CC]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Rank</th>
                  <th className="px-4 py-3.5 font-semibold">Learner</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Level</th>
                  <th className="px-4 py-3.5 font-semibold text-right hidden sm:table-cell">Streak</th>
                  <th className="px-4 py-3.5 font-semibold text-right hidden md:table-cell">Badges</th>
                  <th className="px-5 py-3.5 font-semibold text-right">
                    {period === 'weekly' ? 'Weekly XP' : period === 'monthly' ? 'Monthly XP' : 'Total XP'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 tabular-nums">
                {ranked.map((entry, idx) => {
                  const isMe = firebaseUser?.uid === entry.userId;
                  const scoreVal =
                    period === 'weekly'
                      ? entry.weeklyXp
                      : period === 'monthly'
                      ? entry.monthlyXp
                      : entry.xp;
                  return (
                    <tr
                      key={entry.userId}
                      className={isMe ? 'bg-[#8B5CF6]/12' : 'hover:bg-white/[0.02]'}
                    >
                      <td className="px-5 py-3.5 font-display font-bold text-[#F8FAFC]">
                        #{idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <GuideAvatar guideId={entry.avatarGuide || 'nova'} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#F8FAFC] truncate">
                              {entry.displayName} {isMe ? '(You)' : ''}
                            </p>
                            <p className="text-xs text-[#AAB4CC]">
                              {entry.completedLessonsCount} lessons
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#C4B5FD] font-semibold">
                        {entry.level}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#AAB4CC] hidden sm:table-cell">
                        <span className="inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-[#EC4899]" />
                          {entry.streak}d
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#AAB4CC] hidden md:table-cell">
                        {entry.badgesCount}
                      </td>
                      <td className="px-5 py-3.5 text-right font-display font-bold text-[#22D3EE]">
                        {scoreVal}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Honest Online Capabilities Overview */}
      <section className="rounded-2xl bg-[#10162B]/90 border border-white/8 p-5 grid grid-cols-1 md:grid-cols-2 gap-5 text-xs leading-relaxed">
        <div className="space-y-1.5">
          <p className="font-display text-sm font-bold text-[#34D399]">Live right now (Cloud-connected)</p>
          <p className="text-[#AAB4CC]">
            Real Google Sign-In accounts, saved cross-device progress, Test Score history, public opt-in leaderboard rankings, and verified Code Battle submissions powered by Firebase Firestore.
          </p>
        </div>
        <div className="space-y-1.5">
          <p className="font-display text-sm font-bold text-[#C4B5FD]">Needs extra server infrastructure</p>
          <p className="text-[#AAB4CC]">
            Synchronous real-time 1v1 matchmaking duels, live chat rooms, and remote Python/C++ code execution require dedicated WebSocket/container servers beyond the current client-plus-Firestore setup.
          </p>
        </div>
      </section>
    </div>
  );
};
