import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RotateCcw, Sparkles, Zap } from 'lucide-react';
import {
  CYBER_ALLEY_STORY,
  CYBER_CITY_HERO,
  CYBER_GIRL_MASK,
  CYBER_STORY_SCENES,
} from '../data/cyberStory';
import { AppView, AuraMode } from '../types/neon';
import { GlitchText } from '../components/CyberAtmosphere';
import { GuideAvatar } from '../components/GuideCard';
import { useNeonNest } from '../context/NeonNestContext';

interface CyberStoryViewProps {
  auraMode: AuraMode;
  onChangeAura: (mode: AuraMode) => void;
  onNavigate: (view: AppView) => void;
}

export const CyberStoryView: React.FC<CyberStoryViewProps> = ({
  auraMode,
  onChangeAura,
  onNavigate,
}) => {
  const { completeChallenge } = useNeonNest();
  const [sceneId, setSceneId] = useState<string>('intro');
  const [history, setHistory] = useState<string[]>(['intro']);
  const [glitchPulse, setGlitchPulse] = useState(false);
  const [typedLen, setTypedLen] = useState(0);
  const [claimedEnding, setClaimedEnding] = useState<string | null>(null);
  const [bgError, setBgError] = useState(false);
  const [vexError, setVexError] = useState(false);

  const scene = CYBER_STORY_SCENES[sceneId] || CYBER_STORY_SCENES.intro;

  // Typewriter reveal for cinematic story feel
  useEffect(() => {
    setTypedLen(0);
    const step = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= scene.text.length) {
          window.clearInterval(step);
          return scene.text.length;
        }
        return Math.min(scene.text.length, prev + 3);
      });
    }, 18);
    return () => window.clearInterval(step);
  }, [scene]);

  const triggerGlitch = () => {
    setGlitchPulse(true);
    window.setTimeout(() => setGlitchPulse(false), 450);
  };

  const handleChoice = async (nextId: string) => {
    triggerGlitch();
    setSceneId(nextId);
    setHistory((h) => [...h, nextId]);

    const nextScene = CYBER_STORY_SCENES[nextId];
    if (nextScene?.ending && claimedEnding !== nextId) {
      setClaimedEnding(nextId);
      await completeChallenge({
        challengeId: `story-${nextId.replace(/_/g, '-')}`,
        title: `Neon Story: ${nextScene.ending.rank}`,
        subject: nextId === 'ending_defender' ? 'cybersecurity' : 'coding',
        score: 1,
        maxScore: 1,
        xp: nextScene.ending.xpReward,
        feedback: nextScene.ending.summary,
        reviewItems: [],
      });
    }
  };

  const handleRestart = () => {
    triggerGlitch();
    setSceneId('intro');
    setHistory(['intro']);
    setClaimedEnding(null);
  };

  const backdropUrl = scene.backdrop === 'city' ? CYBER_CITY_HERO : CYBER_ALLEY_STORY;
  const visibleText = scene.text.slice(0, typedLen);
  const typingDone = typedLen >= scene.text.length;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#22D3EE]">
            Neon Nest 2.0 · Interactive Story
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            <GlitchText text="Signal Zero" active={auraMode !== 'clean'} burst={glitchPulse} />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/8">
            {([
              { id: 'aura', label: 'High Aura' },
              { id: 'subtle', label: 'Subtle' },
              { id: 'clean', label: 'Clean' },
            ] as const).map((m) => (
              <button
                key={m.id}
                onClick={() => onChangeAura(m.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer min-h-[34px] whitespace-nowrap ${
                  auraMode === m.id
                    ? 'bg-[#8B5CF6] text-white'
                    : 'text-[#AAB4CC] hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            onClick={triggerGlitch}
            className="h-10 px-3.5 rounded-xl bg-[#EC4899]/15 hover:bg-[#EC4899]/25 border border-[#EC4899]/35 text-[#F8FAFC] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5 text-[#EC4899]" />
            <span>Glitch Pulse</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Story Stage */}
      <section
        className={`relative rounded-3xl overflow-hidden bg-[#0B1024] border border-white/12 min-h-[540px] flex flex-col justify-end transition-transform ${
          glitchPulse ? 'translate-x-[2px] -translate-y-[1px]' : ''
        } ${auraMode === 'aura' ? 'aura-frame' : ''}`}
      >
        {/* Dynamic Backdrop */}
        <AnimatePresence mode="wait">
          <motion.div
            key={backdropUrl}
            initial={{ opacity: 0.2, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0"
          >
            {!bgError && (
              <img
                src={backdropUrl}
                alt="Cyberpunk rain-slicked futuristic city scene"
                referrerPolicy="no-referrer"
                onError={() => setBgError(true)}
                className="w-full h-full object-cover object-center opacity-75"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Gradient Scrim for guaranteed WCAG AA readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080B1A] via-[#080B1A]/75 to-[#080B1A]/25"
        />
        {auraMode !== 'clean' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 cyber-scanlines opacity-25 pointer-events-none"
          />
        )}

        {/* Interactive Content Layout */}
        <div className="relative z-10 p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* Vex Character Portrait Spotlight */}
          {scene.showVex && (
            <motion.div
              key={`vex-${scene.id}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-4 flex justify-center lg:justify-start"
            >
              <div className="relative w-48 sm:w-56 lg:w-full max-w-[260px] rounded-2xl overflow-hidden border border-[#22D3EE]/35 bg-[#10162B] shadow-2xl">
                {!vexError && (
                  <img
                    src={CYBER_GIRL_MASK}
                    alt="Vex, masked cyber courier with glowing cyan respirator mask and violet vapor"
                    referrerPolicy="no-referrer"
                    onError={() => setVexError(true)}
                    className="w-full aspect-[3/4] object-cover object-top"
                  />
                )}
                {/* Subtle animated neon vapor aura rising over mask corner */}
                {auraMode !== 'clean' && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[34%] left-[12%] w-20 h-20 rounded-full bg-[#22D3EE]/25 blur-2xl vapor-wisp"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[26%] left-[22%] w-24 h-24 rounded-full bg-[#8B5CF6]/25 blur-2xl vapor-wisp-delayed"
                    />
                  </>
                )}
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#080B1A] via-[#080B1A]/80 to-transparent">
                  <p className="font-display text-sm font-bold text-[#F8FAFC]">Vex</p>
                  <p className="text-[11px] text-[#22D3EE]">Sector 09 · Signal Courier</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Dialogue & Branching Choices */}
          <div className="lg:col-span-8 space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl bg-[#10162B]/88 backdrop-blur-md border border-white/12 p-5 sm:p-6 space-y-4"
                onClick={() => {
                  if (!typingDone) setTypedLen(scene.text.length);
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#AAB4CC]">
                  <span>{scene.chapter}</span>
                  <span className="tabular-nums">Step {history.length}</span>
                </div>

                <div className="flex items-center gap-3">
                  {scene.guideId && <GuideAvatar guideId={scene.guideId} size="sm" />}
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
                      <GlitchText
                        text={scene.title}
                        active={auraMode === 'aura'}
                        burst={glitchPulse}
                      />
                    </h2>
                    <p className="text-xs text-[#C4B5FD]">
                      {scene.speaker} · {scene.speakerRole}
                    </p>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#F8FAFC]/92 leading-relaxed min-h-[4.5rem]">
                  {visibleText}
                  {!typingDone && (
                    <span className="inline-block w-2 h-4 bg-[#22D3EE] ml-1 align-middle animate-pulse" />
                  )}
                </p>

                {scene.codeSnippet && (
                  <pre className="rounded-xl bg-[#080B1A] border border-[#22D3EE]/25 p-4 text-xs sm:text-sm font-mono text-[#22D3EE] overflow-x-auto leading-relaxed">
                    <code>{scene.codeSnippet}</code>
                  </pre>
                )}

                {scene.ending ? (
                  <div className="rounded-2xl bg-[#151C35] border border-[#34D399]/35 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#34D399]">
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {scene.ending.badgeNote} · +{scene.ending.xpReward} XP
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
                      Unlocked: {scene.ending.rank}
                    </h3>
                    <p className="text-sm text-[#AAB4CC] leading-relaxed">
                      {scene.ending.summary}
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <button
                        onClick={handleRestart}
                        className="h-10 px-4 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Play Another Path</span>
                      </button>
                      <button
                        onClick={() => onNavigate('battle')}
                        className="h-10 px-4 rounded-xl bg-[#22D3EE] text-[#080B1A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Enter Code Battle</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 pt-1">
                    {scene.choices.map((choice) => (
                      <button
                        key={choice.label}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleChoice(choice.nextId);
                        }}
                        className="group rounded-xl bg-[#151C35]/95 hover:bg-[#1e274b] border border-white/10 hover:border-[#22D3EE]/55 p-3.5 sm:p-4 text-left flex items-center justify-between gap-3 transition-all cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                            {choice.label}
                          </p>
                          <p className="text-xs text-[#AAB4CC] mt-0.5">{choice.hint}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#C4B5FD] shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Scene Timeline Strip */}
      <section className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#AAB4CC]">
        <div className="flex flex-wrap items-center gap-2">
          <span>Path taken:</span>
          {history.map((id, i) => (
            <React.Fragment key={`${id}-${i}`}>
              {i > 0 && <span aria-hidden="true">/</span>}
              <span className="text-[#F8FAFC] font-semibold">
                {CYBER_STORY_SCENES[id]?.title || id}
              </span>
            </React.Fragment>
          ))}
        </div>
        <button
          onClick={handleRestart}
          className="text-[#22D3EE] font-semibold hover:underline cursor-pointer"
        >
          Restart story
        </button>
      </section>
    </div>
  );
};
