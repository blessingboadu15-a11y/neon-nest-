import React from 'react';
import { Award, Code2, Flame, Footprints, Lock, Puzzle, Share2, Shield, Terminal, Trophy } from 'lucide-react';
import { useNeonNest } from '../context/NeonNestContext';
import { ALL_LESSONS, LEARNING_PATHS } from '../data/curriculum';
import { BADGE_DEFINITIONS } from '../data/guides';
import { BadgeDef } from '../types/neon';

const BadgeIcon: React.FC<{ icon: BadgeDef['icon']; className?: string }> = ({ icon, className }) => {
  switch (icon) {
    case 'footprints':
      return <Footprints className={className} />;
    case 'code':
      return <Code2 className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'puzzle':
      return <Puzzle className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'flame':
      return <Flame className={className} />;
  }
};

export const ProgressView: React.FC = () => {
  const { profile, assessments, pushToast } = useNeonNest();

  const completedLessons = profile?.completedLessons || [];
  const earnedBadges = profile?.earnedBadges || [];
  const overallPct = Math.round((completedLessons.length / Math.max(1, ALL_LESSONS.length)) * 100);
  const xp = profile?.xp || 0;
  const level = profile?.level || 1;
  const xpIntoLevel = xp % 200;

  const handleShareProgress = async () => {
    const name = profile?.displayName || 'Neon Nest Learner';
    const text = `${name} is Level ${level} on Neon Nest 2.0 (${xp} XP · ${overallPct}% curriculum mastery · ${earnedBadges.length}/${BADGE_DEFINITIONS.length} badges unlocked)!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My Neon Nest 2.0 Progress', text });
      } else {
        await navigator.clipboard.writeText(text);
        pushToast('Progress copied', 'Paste anywhere to share your achievements.');
      }
    } catch {
      pushToast('Achievement card ready', text, 'info');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">My Progress &amp; Achievements</h1>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Every badge unlocks automatically from real completed lessons, labs, challenges, and Code Battles.
          </p>
        </div>
        <button
          onClick={handleShareProgress}
          className="h-10 px-4 rounded-xl bg-[#22D3EE]/15 hover:bg-[#22D3EE]/25 border border-[#22D3EE]/35 text-[#22D3EE] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Achievements</span>
        </button>
      </div>

      {/* Overview */}
      <section className="rounded-3xl bg-[#151C35] border border-white/8 p-6 sm:p-7 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div>
            <p className="text-xs text-[#AAB4CC]">Overall Mastery</p>
            <p className="font-display text-3xl font-bold text-[#22D3EE] mt-1">{overallPct}%</p>
          </div>
          <div>
            <p className="text-xs text-[#AAB4CC]">Current Level</p>
            <p className="font-display text-3xl font-bold text-[#C4B5FD] mt-1">Level {level}</p>
          </div>
          <div>
            <p className="text-xs text-[#AAB4CC]">Total XP</p>
            <p className="font-display text-3xl font-bold text-[#F8FAFC] mt-1">{xp}</p>
          </div>
          <div>
            <p className="text-xs text-[#AAB4CC]">Badges Earned</p>
            <p className="font-display text-3xl font-bold text-[#34D399] mt-1">
              {earnedBadges.length}/{BADGE_DEFINITIONS.length}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#AAB4CC] tabular-nums">
            <span>Progress to Level {level + 1}</span>
            <span>{xpIntoLevel}/200 XP</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#080B1A] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE]"
              style={{ width: `${Math.max(4, Math.round((xpIntoLevel / 200) * 100))}%` }}
            />
          </div>
        </div>
      </section>

      {/* Course Progress */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold">Course Progress</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LEARNING_PATHS.map((p) => {
            const done = p.lessons.filter((l) => completedLessons.includes(l.id)).length;
            const pct = Math.round((done / Math.max(1, p.lessons.length)) * 100);
            return (
              <div
                key={p.id}
                className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#F8FAFC]">{p.title}</h3>
                  <span className="text-xs font-bold text-[#22D3EE] tabular-nums">{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#080B1A] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8B5CF6]"
                    style={{ width: `${Math.max(3, pct)}%` }}
                  />
                </div>
                <p className="text-xs text-[#AAB4CC] tabular-nums">
                  {done} of {p.lessons.length} lessons completed
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-[#C4B5FD]" />
          <h2 className="font-display text-xl font-bold">Achievements &amp; Badges</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 flex items-start gap-4 transition-colors ${
                  unlocked
                    ? 'bg-[#151C35] border-white/15'
                    : 'bg-[#10162B]/60 border-white/6 opacity-75'
                }`}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border border-white/10"
                  style={{
                    backgroundColor: unlocked ? `${badge.accent}22` : '#080B1A',
                    color: unlocked ? badge.accent : '#64748B',
                  }}
                >
                  {unlocked ? <BadgeIcon icon={badge.icon} className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <div className="min-w-0 space-y-1">
                  <h3 className="font-display text-base font-bold text-[#F8FAFC]">{badge.name}</h3>
                  <p className="text-xs text-[#AAB4CC] leading-relaxed">{badge.description}</p>
                  <p
                    className={`text-[11px] font-semibold pt-0.5 ${
                      unlocked ? 'text-[#34D399]' : 'text-[#AAB4CC]'
                    }`}
                  >
                    {unlocked ? 'Unlocked' : badge.requirementLabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {assessments.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Milestones Log</h2>
          <div className="rounded-2xl bg-[#151C35] border border-white/8 divide-y divide-white/6">
            {assessments.slice(0, 6).map((a, i) => (
              <div key={a.id || i} className="px-5 py-3.5 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#F8FAFC] truncate">{a.title}</p>
                <span className="text-xs font-bold text-[#34D399] tabular-nums shrink-0">
                  +{a.xpAwarded} XP
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
