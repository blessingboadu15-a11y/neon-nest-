import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Brain,
  Code2,
  Coins,
  Cpu,
  Flame,
  Gamepad2,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Swords,
  Wrench,
} from 'lucide-react';
import { AppView, AuraMode, GuideId } from '../types/neon';
import { useNeonNest } from '../context/NeonNestContext';
import { GUIDE_CHARACTERS } from '../data/guides';
import { CYBER_CITY_HERO, CYBER_GIRL_MASK } from '../data/cyberStory';
import { ALL_LESSONS, CHALLENGES } from '../data/curriculum';
import { CYBER_ARCADE_MODES, CYBER_MISSIONS, getAgentRank } from '../data/missionsData';
import { CyberGameState } from '../hooks/useCyberArcadeState';
import { GuideAvatar } from '../components/GuideCard';
import { GlitchText } from '../components/CyberAtmosphere';

interface HomeViewProps {
  auraMode: AuraMode;
  gameState: CyberGameState;
  onNavigate: (view: AppView) => void;
  onStartTrack: (subject?: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  auraMode,
  gameState,
  onNavigate,
  onStartTrack,
}) => {
  const { firebaseUser, profile, setAuthModalOpen } = useNeonNest();
  const [heroError, setHeroError] = useState(false);
  const [vexError, setVexError] = useState(false);
  const [burst, setBurst] = useState(false);

  const isSignedIn = Boolean(firebaseUser && profile);
  const missionsDone = gameState.completedMissions.length;
  const totalMissions = CYBER_MISSIONS.length;
  const arcadeDone = gameState.completedArcade.length;
  const totalArcade = CYBER_ARCADE_MODES.length;
  const totalXp = (profile?.xp ?? 0) + gameState.localXp;
  const agentRank = getAgentRank(totalXp);
  const missionPct = Math.round((missionsDone / Math.max(1, totalMissions)) * 100);
  const completedCount = profile?.completedLessons.length ?? 0;
  const totalLessons = ALL_LESSONS.length;
  const streakVal = profile?.streak ?? 1;

  const coreAreas = [
    {
      title: 'Cybersecurity Missions',
      desc: '10 hands-on CyberQuest missions from Password Meadow to Cyber Champion Spire.',
      icon: ShieldCheck,
      accent: '#34D399',
      meta: `${missionsDone}/${totalMissions} cleared`,
      action: () => onNavigate('missions'),
    },
    {
      title: 'Cyber Arcade',
      desc: 'Spot the Threat, Digital Escape, Cyber Riddles, and Quiz Arena with combo streaks.',
      icon: Gamepad2,
      accent: '#A855F7',
      meta: `${arcadeDone}/${totalArcade} modes`,
      action: () => onNavigate('arcade'),
    },
    {
      title: 'Digital Defense Lessons',
      desc: 'Password security, phishing detection, safe browsing, and ethical cyber habits.',
      icon: Shield,
      accent: '#EC4899',
      meta: 'Cybersecurity first',
      action: () => onStartTrack('cybersecurity'),
    },
    {
      title: 'Signal Zero Story',
      desc: 'Branching rain-lit cyberpunk story featuring Vex with multiple endings and XP.',
      icon: Sparkles,
      accent: '#22D3EE',
      meta: 'Interactive fiction',
      action: () => onNavigate('story'),
    },
    {
      title: 'Agent Gear Shop',
      desc: 'Spend Coins earned from missions and arcade drills to unlock outfits and gear.',
      icon: ShoppingBag,
      accent: '#FBBF24',
      meta: `${gameState.coins} coins`,
      action: () => onNavigate('shop'),
    },
    {
      title: 'Computer Science & Logic',
      desc: 'How devices, networks, binary data, and security systems work under the hood.',
      icon: Cpu,
      accent: '#C4B5FD',
      meta: '1 path · 2 lessons',
      action: () => onStartTrack('computer-science'),
    },
  ];

  const bonusTools = [
    {
      title: 'Coding Lab',
      desc: 'Optional sandboxed JavaScript, HTML/CSS preview, and guided Python/C++ checks.',
      icon: Wrench,
      accent: '#22D3EE',
      action: () => onNavigate('lab'),
    },
    {
      title: 'Code Battle',
      desc: 'Optional timed coding arenas for students who also enjoy programming puzzles.',
      icon: Swords,
      accent: '#8B5CF6',
      action: () => onNavigate('battle'),
    },
    {
      title: 'Quick Drills',
      desc: 'Short logic and phishing sprints to keep your daily streak alive.',
      icon: Brain,
      accent: '#34D399',
      action: () => onNavigate('challenges'),
    },
  ];

  const featuredChallenges = [...CHALLENGES].sort((a, b) =>
    a.subject === 'cybersecurity' ? -1 : b.subject === 'cybersecurity' ? 1 : 0
  ).slice(0, 3);
  const guidesList: GuideId[] = ['cipher', 'nova', 'pixel'];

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
              Neon Nest × CyberQuest × Cyber Arcade
            </p>

            <h1
              onMouseEnter={() => {
                setBurst(true);
                window.setTimeout(() => setBurst(false), 450);
              }}
              className="font-display text-3xl sm:text-5xl font-bold leading-[1.08] tracking-tight text-[#F8FAFC] cursor-default"
            >
              <GlitchText
                text="Become a Cyber Defender."
                active={auraMode !== 'clean'}
                burst={burst}
              />
            </h1>

            <p className="text-sm sm:text-base text-[#AAB4CC] leading-relaxed max-w-xl">
              Built for Senior High School students. Clear 10 hands-on cybersecurity missions, play Cyber Arcade drills, unlock agent gear, and explore Vex&apos;s interactive story — with optional coding tools whenever you want extra practice.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('missions')}
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] hover:opacity-95 text-white font-semibold text-sm inline-flex items-center gap-2 transition-opacity cursor-pointer whitespace-nowrap shadow-[0_0_24px_rgba(236,72,153,0.28)]"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Start Missions</span>
              </button>
              <button
                onClick={() => onNavigate('arcade')}
                className="h-12 px-6 rounded-xl bg-[#10162B]/90 hover:bg-[#1a2444] text-[#F8FAFC] border border-[#22D3EE]/35 font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Gamepad2 className="w-4 h-4 text-[#22D3EE]" />
                <span>Open Cyber Arcade</span>
              </button>
            </div>

            <p className="text-xs text-[#AAB4CC]/85">
              Safety reminder: Practice with pretend passwords only — never enter real passwords.
            </p>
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

      {/* Core Cybersecurity Hubs */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">Cybersecurity Hubs</h2>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Missions, arcade games, interactive story, and digital defense lessons built for everyday safety.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coreAreas.map((area) => {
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
                    <span className="text-xs text-[#AAB4CC] tabular-nums">{area.meta}</span>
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

      {/* Smaller Bonus Coding Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-[#AAB4CC]" />
          <h2 className="font-display text-lg font-bold text-[#F8FAFC]">Bonus Coding &amp; Drills</h2>
          <span className="text-xs text-[#AAB4CC]">· Optional practice tools</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {bonusTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.title}
                onClick={tool.action}
                className="group rounded-2xl bg-[#10162B]/85 border border-white/8 hover:border-[#22D3EE]/35 p-4 text-left flex items-start gap-3 transition-colors cursor-pointer"
              >
                <div
                  className="w-9 h-9 rounded-xl bg-[#151C35] border border-white/10 flex items-center justify-center shrink-0"
                  style={{ color: tool.accent }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-[#AAB4CC] mt-0.5 leading-relaxed">{tool.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Agent Progress Snapshot */}
      <section className="rounded-3xl bg-[#10162B]/90 backdrop-blur-sm border border-[#8B5CF6]/20 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
              {isSignedIn ? `Welcome back, ${profile!.displayName}` : 'Your Agent Snapshot'}
            </h2>
            <p className="text-xs sm:text-sm text-[#AAB4CC] mt-1">
              {isSignedIn
                ? 'Account XP synced with your local mission coins and unlocks.'
                : 'Missions and coins save automatically on this device — sign in to sync leaderboards.'}
            </p>
          </div>
          <button
            onClick={() => (isSignedIn ? onNavigate('dashboard') : setAuthModalOpen(true))}
            className="h-10 px-4 rounded-xl bg-[#8B5CF6]/20 hover:bg-[#8B5CF6]/35 text-[#C4B5FD] border border-[#8B5CF6]/35 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {isSignedIn ? 'Full Dashboard' : 'Sign In to Sync'}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Missions Cleared</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {missionsDone}/{totalMissions}
            </p>
            <p className="text-xs text-[#AAB4CC] tabular-nums">{missionPct}% complete</p>
          </div>

          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Agent Rank</span>
            </p>
            <p className="font-display text-lg sm:text-xl font-bold truncate">{agentRank.current.name}</p>
            <p className="text-xs text-[#AAB4CC] tabular-nums">{totalXp} total XP</p>
          </div>

          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-[#FBBF24]" />
              <span>Agent Coins</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">{gameState.coins}</p>
            <p className="text-xs text-[#AAB4CC] tabular-nums">
              {arcadeDone}/{totalArcade} arcade modes
            </p>
          </div>

          <div className="rounded-2xl bg-[#151C35]/90 border border-white/8 p-4 space-y-1">
            <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#EC4899]" />
              <span>Lessons &amp; Streak</span>
            </p>
            <p className="font-display text-2xl font-bold tabular-nums">
              {completedCount}/{totalLessons}
            </p>
            <p className="text-xs text-[#AAB4CC] tabular-nums">{streakVal}d streak</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#AAB4CC]">
            <span>CyberQuest Mission Progress</span>
            <span className="tabular-nums font-semibold text-[#F8FAFC]">{missionPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#080B1A] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#22D3EE] transition-all duration-500"
              style={{ width: `${Math.max(4, missionPct)}%` }}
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
            Stay sharp online. Defend your digital world.
          </h2>
          <p className="text-sm text-[#AAB4CC] leading-relaxed">
            Every mission teaches one real skill — spotting phishing scams, locking down accounts, checking links, and protecting your privacy. Rank up from Rookie Agent to Cyber Legend.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => onNavigate('missions')}
            className="h-11 px-5 rounded-xl bg-[#22D3EE] text-[#080B1A] font-bold text-sm hover:bg-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap"
          >
            Play Missions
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
          <p className="font-display font-bold text-[#F8FAFC]">Neon Nest × CyberQuest × Cyber Arcade</p>
          <p>Cybersecurity learning hub for Senior High School students. Practice with pretend passwords only.</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <button onClick={() => onNavigate('missions')} className="hover:text-white cursor-pointer">
            Missions
          </button>
          <button onClick={() => onNavigate('arcade')} className="hover:text-white cursor-pointer">
            Cyber Arcade
          </button>
          <button onClick={() => onNavigate('shop')} className="hover:text-white cursor-pointer">
            Gear Shop
          </button>
          <button onClick={() => onNavigate('story')} className="hover:text-white cursor-pointer">
            Neon Story
          </button>
          <button onClick={() => onNavigate('profile')} className="hover:text-white cursor-pointer">
            Privacy &amp; Settings
          </button>
        </div>
      </footer>
    </div>
  );
};
