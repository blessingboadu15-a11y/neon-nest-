import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Code2,
  Cpu,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Wrench,
  Zap,
} from 'lucide-react';
import { AppView, AuraMode, GuideId } from '../types/neon';
import { useNeonNest } from '../context/NeonNestContext';
import { GUIDE_CHARACTERS } from '../data/guides';
import { CYBER_CITY_HERO, CYBER_GIRL_MASK } from '../data/cyberStory';
import { ALL_LESSONS, CHALLENGES } from '../data/curriculum';
import { GuideAvatar } from '../components/GuideCard';
import { GlitchText } from '../components/CyberAtmosphere';

interface HomeViewProps {
  auraMode: AuraMode;
  onNavigate: (view: AppView) => void;
  onStartTrack: (subject?: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ auraMode, onNavigate, onStartTrack }) => {
  const { firebaseUser, profile, setAuthModalOpen } = useNeonNest();
  const [heroError, setHeroError] = useState(false);
  const [vexError, setVexError] = useState(false);
  const [burst, setBurst] = useState(false);

  const isSignedIn = Boolean(firebaseUser && profile);
  const completedCount = profile?.completedLessons.length ?? 2;
  const totalLessons = ALL_LESSONS.length;
  const progressPct = Math.round((completedCount / Math.max(1, totalLessons)) * 100);
  const streakVal = profile?.streak ?? 4;
  const xpVal = profile?.xp ?? 185;
  const levelVal = profile?.level ?? 1;

  const areas = [
    {
      title: 'Programming & Coding',
      desc: 'Python, C++, HTML, CSS, JavaScript, loops, functions, and data structures.',
      icon: Code2,
      accent: '#22D3EE',
      meta: '2 paths · 5 lessons',
      action: () => onStartTrack('coding'),
    },
    {
      title: 'Cybersecurity',
      desc: 'Password strength, phishing detection, safe browsing, and ethical defense.',
      icon: Shield,
      accent: '#EC4899',
      meta: '1 path · 2 lessons',
      action: () => onStartTrack('cybersecurity'),
    },
    {
      title: 'Computer Science',
      desc: 'Hardware, operating systems, binary logic, algorithms, and databases.',
      icon: Cpu,
      accent: '#A855F7',
      meta: '1 path · 2 lessons',
      action: () => onStartTrack('computer-science'),
    },
    {
      title: 'Logical Thinking',
      desc: 'Break complex problems down with step-by-step puzzles and pattern sprints.',
      icon: Brain,
      accent: '#34D399',
      meta: 'Daily sprints',
      action: () => onNavigate('challenges'),
    },
    {
      title: 'Code Battle',
      desc: 'Test functions against real automated checks and compare your results.',
      icon: Swords,
      accent: '#22D3EE',
      meta: '4 live arenas',
      action: () => onNavigate('battle'),
    },
    {
      title: 'Practical Digital Lab',
      desc: 'Hands-on code editor with live JS execution and HTML/CSS preview.',
      icon: Wrench,
      accent: '#C4B5FD',
      meta: '5 exercises',
      action: () => onNavigate('lab'),
    },
  ];

  const featuredChallenges = CHALLENGES.slice(0, 3);
  const guidesList: GuideId[] = ['nova', 'cipher', 'pixel'];

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Neon Nest 2.0 Cyberpunk Hero Showpiece */}
      <section
        className={`relative rounded-3xl overflow-hidden bg-[#0B1024] border border-[#8B5CF6]/30 ${
          auraMode === 'aura' ? 'aura-frame' : ''
        }`}
      >
        {!heroError && (
          <img
            src={CYBER_CITY_HERO}
            alt="Rain-soaked futuristic cyberpunk city skyline with neon reflections"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#080B1A] via-[#080B1A]/85 to-[#080B1A]/35"
        />
        {auraMode !== 'clean' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 cyber-scanlines opacity-20 pointer-events-none"
          />
        )}

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-semibold text-[#22D3EE] tracking-wide">
              Neon Nest 2.0 · Sector 09 Edition
            </p>

            <h1
              onMouseEnter={() => {
                setBurst(true);
                window.setTimeout(() => setBurst(false), 450);
              }}
              className="font-display text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-[#F8FAFC] cursor-default"
            >
              <GlitchText
                text="Enter the Future of Learning."
                active={auraMode !== 'clean'}
                burst={burst}
              />
            </h1>

            <p className="text-sm sm:text-base text-[#AAB4CC] leading-relaxed max-w-xl">
              Step into a rain-lit digital universe. Follow Vex through our interactive cyberpunk story, master coding &amp; cybersecurity, compete in Code Battle, and level up with real saved progress.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('story')}
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] hover:opacity-95 text-white font-semibold text-sm inline-flex items-center gap-2 transition-opacity cursor-pointer whitespace-nowrap shadow-[0_0_24px_rgba(236,72,153,0.28)]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Enter the Story</span>
              </button>
              <button
                onClick={() => onNavigate('learn')}
                className="h-12 px-6 rounded-xl bg-[#10162B]/90 hover:bg-[#1a2444] text-[#F8FAFC] border border-[#22D3EE]/35 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4 text-[#22D3EE]" />
              </button>
            </div>
          </div>

          {/* Right Atmospheric Portrait Spotlight: Vex (Masked Cyber Courier) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <button
              onClick={() => onNavigate('story')}
              className="group relative w-60 sm:w-64 lg:w-72 rounded-2xl overflow-hidden border border-[#22D3EE]/40 bg-[#10162B] text-left shadow-2xl cursor-pointer transition-transform hover:-translate-y-1"
            >
              {!vexError && (
                <img
                  src={CYBER_GIRL_MASK}
                  alt="Vex wearing glowing cyan cyberpunk respirator mask with neon vapor"
                  referrerPolicy="no-referrer"
                  onError={() => setVexError(true)}
                  className="w-full aspect-[3/4] object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              )}
              {auraMode !== 'clean' && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[34%] left-[10%] w-24 h-24 rounded-full bg-[#22D3EE]/28 blur-2xl vapor-wisp"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[24%] left-[22%] w-24 h-24 rounded-full bg-[#EC4899]/22 blur-2xl vapor-wisp-delayed"
                  />
                </>
              )}
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#080B1A] via-[#080B1A]/85 to-transparent space-y-0.5">
                <p className="text-[11px] font-semibold text-[#22D3EE]">Featured Story · Signal Zero</p>
                <p className="font-display text-base font-bold text-[#F8FAFC] flex items-center justify-between">
                  <span>Play with Vex</span>
                  <ArrowRight className="w-4 h-4 text-[#EC4899] transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </button>
          </motion.div>
        </div>
      </section>

      {/* Meet Your Original Guide Characters */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">Meet Your Guides</h2>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Three original companions built to explain concepts, share tips, and celebrate every milestone.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {guidesList.map((id) => {
            const g = GUIDE_CHARACTERS[id];
            return (
              <div
                key={id}
                className="rounded-2xl bg-[#151C35]/90 backdrop-blur-sm border border-white/10 hover:border-[#22D3EE]/35 p-5 flex items-start gap-4 transition-colors"
              >
                <div className="animate-float-slow shrink-0">
                  <GuideAvatar guideId={id} size="md" />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <h3 className="font-display text-base font-bold text-[#F8FAFC]">{g.name}</h3>
                  <p className="text-xs font-semibold" style={{ color: g.accent }}>
                    {g.role}
                  </p>
                  <p className="text-xs text-[#AAB4CC] leading-relaxed">{g.greeting}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Learning Areas */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">Explore Learning Areas</h2>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Hands-on paths designed to build real confidence step by step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {areas.map((area) => {
            const Icon = area.icon;
            return (
              <button
                key={area.title}
                onClick={area.action}
                className="group rounded-2xl bg-[#151C35]/90 backdrop-blur-sm border border-white/10 hover:border-[#22D3EE]/45 p-5 text-left transition-all flex flex-col justify-between gap-4 cursor-pointer min-h-[168px] hover:shadow-[0_0_24px_rgba(139,92,246,0.14)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#10162B] border border-white/10"
                      style={{ color: area.accent }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs text-[#AAB4CC]">{area.meta}</span>
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                      {area.title}
                    </h3>
                    <p className="text-sm text-[#AAB4CC] mt-1 leading-relaxed">{area.desc}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD] group-hover:text-[#22D3EE] transition-colors">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Dashboard Preview */}
      <section className="rounded-3xl bg-[#10162B]/90 backdrop-blur-sm border border-[#8B5CF6]/20 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
              {isSignedIn ? `Welcome back, ${profile!.displayName}` : 'Your Learning Snapshot'}
            </h2>
            <p className="text-xs sm:text-sm text-[#AAB4CC] mt-1">
              {isSignedIn
                ? 'Live progress synced to your Neon Nest account.'
                : 'Sample preview data — sign in to save your real progress, XP, and streaks.'}
            </p>
          </div>
          <button
            onClick={() => (isSignedIn ? onNavigate('dashboard') : setAuthModalOpen(true))}
            className="h-10 px-4 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 text-[#C4B5FD] border border-[#8B5CF6]/35 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {isSignedIn ? 'Full Dashboard' : 'Sign In to Save'}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Lessons Done</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {completedCount}/{totalLessons}
            </p>
            <p className="text-xs text-[#AAB4CC] tabular-nums">{progressPct}% complete</p>
          </div>

          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#A855F7]" />
              <span>Total XP</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">{xpVal}</p>
            <p className="text-xs text-[#AAB4CC] tabular-nums">Level {levelVal}</p>
          </div>

          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#EC4899]" />
              <span>Streak</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">{streakVal} days</p>
            <p className="text-xs text-[#AAB4CC]">Keep building daily</p>
          </div>

          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Badges</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {profile?.earnedBadges.length ?? 2}
            </p>
            <p className="text-xs text-[#AAB4CC]">Unlocked milestones</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#AAB4CC]">
            <span>Curriculum Mastery</span>
            <span className="tabular-nums font-semibold text-[#F8FAFC]">{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#080B1A] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#22D3EE] transition-all duration-500"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Featured Challenges */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">Featured Challenges</h2>
            <p className="text-sm text-[#AAB4CC] mt-1">
              Short, focused drills built for real problem solving.
            </p>
          </div>
          <button
            onClick={() => onNavigate('challenges')}
            className="text-xs font-semibold text-[#22D3EE] hover:underline whitespace-nowrap cursor-pointer"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredChallenges.map((ch) => (
            <button
              key={ch.id}
              onClick={() => onNavigate('challenges')}
              className="rounded-2xl bg-[#151C35]/90 backdrop-blur-sm border border-white/10 hover:border-[#22D3EE]/45 p-5 text-left transition-colors flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-2">
                <p className="text-xs text-[#AAB4CC]">
                  <span>{ch.cadence}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{ch.difficulty}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span className="text-[#34D399] font-semibold">+{ch.xp} XP</span>
                </p>
                <h3 className="font-display text-base font-bold text-[#F8FAFC]">{ch.title}</h3>
                <p className="text-sm text-[#AAB4CC] leading-relaxed">{ch.description}</p>
              </div>
              <span className="text-xs font-semibold text-[#22D3EE] inline-flex items-center gap-1">
                <span>Start challenge</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Motivation & Community */}
      <section className="rounded-3xl bg-gradient-to-br from-[#151C35]/95 to-[#10162B]/95 border border-[#8B5CF6]/25 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
            Curiosity turns learners into builders.
          </h2>
          <p className="text-sm text-[#AAB4CC] leading-relaxed">
            You do not need to memorize everything at once. Practice a little each day, debug bravely, learn from mistakes in Test Scores, and share your growth on the leaderboard when you are ready.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => onNavigate('battle')}
            className="h-11 px-5 rounded-xl bg-[#22D3EE] text-[#080B1A] font-bold text-sm hover:bg-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap"
          >
            Enter Code Battle
          </button>
          <button
            onClick={() => onNavigate('leaderboard')}
            className="h-11 px-5 rounded-xl bg-white/5 hover:bg-white/10 text-[#F8FAFC] border border-white/10 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            View Leaderboard
          </button>
        </div>
      </section>

      {/* Compact App Footer */}
      <footer className="border-t border-white/8 pt-6 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#AAB4CC]">
        <div className="space-y-1">
          <p className="font-display font-bold text-[#F8FAFC]">Neon Nest 2.0</p>
          <p>Interactive coding, cybersecurity &amp; cyberpunk learning app.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <button onClick={() => onNavigate('story')} className="hover:text-white cursor-pointer">
            Neon Story
          </button>
          <button onClick={() => onNavigate('learn')} className="hover:text-white cursor-pointer">
            Learn
          </button>
          <button onClick={() => onNavigate('lab')} className="hover:text-white cursor-pointer">
            Coding Lab
          </button>
          <button onClick={() => onNavigate('scores')} className="hover:text-white cursor-pointer">
            Test Scores
          </button>
          <button onClick={() => onNavigate('profile')} className="hover:text-white cursor-pointer">
            Privacy &amp; Settings
          </button>
        </div>
      </footer>
    </div>
  );
};
