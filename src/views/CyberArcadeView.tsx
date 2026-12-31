import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Flame,
  KeyRound,
  Puzzle,
  Search,
  Target,
  XCircle,
} from 'lucide-react';
import { ArcadeMode, CYBER_ARCADE_MODES } from '../data/missionsData';
import { CyberGameState } from '../hooks/useCyberArcadeState';
import { useNeonNest } from '../context/NeonNestContext';

const ModeIcon: React.FC<{ id: ArcadeMode['id']; className?: string }> = ({ id, className }) => {
  switch (id) {
    case 'threat':
      return <Search className={className} />;
    case 'escape':
      return <KeyRound className={className} />;
    case 'riddles':
      return <Puzzle className={className} />;
    case 'quiz':
      return <Target className={className} />;
  }
};

export const CyberArcadeView: React.FC<{
  gameState: CyberGameState;
  onCompleteArcade: (modeId: string, xp: number, coins: number) => void;
}> = ({ gameState, onCompleteArcade }) => {
  const { completeChallenge, pushToast } = useNeonNest();
  const [active, setActive] = useState<ArcadeMode | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);

  const openMode = (mode: ArcadeMode) => {
    setActive(mode);
    setAnswers({});
    setCombo(0);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (active) {
    const answeredCount = Object.keys(answers).length;
    const score = active.questions.reduce(
      (sum, q, idx) => sum + (answers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const ready = answeredCount === active.questions.length;

    const handleFinish = async () => {
      setFinished(true);
      onCompleteArcade(active.id, active.xp, active.coins);
      pushToast(
        `${active.title} complete!`,
        `Score ${score}/${active.questions.length} · +${active.xp} XP · +${active.coins} coins`
      );
      await completeChallenge({
        challengeId: `arcade-${active.id}`,
        title: `Cyber Arcade: ${active.title}`,
        subject: 'cybersecurity',
        score,
        maxScore: active.questions.length,
        xp: active.xp,
        feedback: `Solved ${score}/${active.questions.length} inside ${active.title}.`,
        reviewItems: active.questions.map((q, i) => ({
          prompt: q.q,
          selected: answers[i] !== undefined ? q.options[answers[i]] : 'No answer',
          correct: q.options[q.correctIndex],
          isCorrect: answers[i] === q.correctIndex,
          explanation: q.why,
        })),
      });
    };

    return (
      <div className="space-y-6 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setActive(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#AAB4CC] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Cyber Arcade</span>
          </button>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold tabular-nums ${
              combo >= 2 ? 'text-[#EC4899]' : 'text-[#AAB4CC]'
            }`}
          >
            <Flame className="w-4 h-4" />
            {combo}x streak
          </span>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold" style={{ color: active.accent }}>
            {active.kicker} · +{active.xp} XP · +{active.coins} coins
          </p>
          <h1 className="font-display text-3xl font-bold">{active.title}</h1>
          <p className="text-sm text-[#AAB4CC]">{active.description}</p>
        </div>

        <div className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 sm:p-6 space-y-6">
          {active.questions.map((q, qi) => {
            const picked = answers[qi];
            const locked = picked !== undefined;
            return (
              <div key={q.q} className="space-y-3">
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  {qi + 1}. {q.q}
                </p>
                <div className="grid gap-2">
                  {q.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const right = oi === q.correctIndex;
                    let cls = 'bg-[#10162B] border-white/10 text-[#AAB4CC] hover:text-white';
                    if (locked) {
                      if (right) cls = 'bg-[#34D399]/15 border-[#34D399]/60 text-white';
                      else if (isPicked) cls = 'bg-[#EC4899]/15 border-[#EC4899]/60 text-white';
                    }
                    return (
                      <button
                        key={opt}
                        disabled={locked}
                        onClick={() => {
                          setAnswers((p) => ({ ...p, [qi]: oi }));
                          setCombo((c) => (oi === q.correctIndex ? c + 1 : 0));
                        }}
                        className={`px-4 py-3 rounded-xl border text-left text-sm flex items-center justify-between gap-2 cursor-pointer disabled:cursor-default min-h-[46px] ${cls}`}
                      >
                        <span>{opt}</span>
                        {locked && right && <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />}
                        {locked && isPicked && !right && <XCircle className="w-4 h-4 text-[#EC4899] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {locked && (
                  <p className="text-xs text-[#C4B5FD] leading-relaxed pl-1">{q.why}</p>
                )}
              </div>
            );
          })}

          {!finished ? (
            <button
              disabled={!ready}
              onClick={handleFinish}
              className="h-12 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] disabled:opacity-40 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed"
            >
              Finish &amp; Claim Coins + XP
            </button>
          ) : (
            <div className="rounded-xl bg-[#10162B] border border-[#34D399]/35 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-lg font-bold tabular-nums text-[#34D399]">
                Case Closed: {score}/{active.questions.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openMode(active)}
                  className="h-10 px-4 rounded-xl bg-white/8 text-xs font-semibold text-[#F8FAFC] cursor-pointer"
                >
                  Play Again
                </button>
                <button
                  onClick={() => setActive(null)}
                  className="h-10 px-4 rounded-xl bg-[#22D3EE] text-[#080B1A] text-xs font-bold cursor-pointer"
                >
                  Back to Arcade
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#22D3EE]">
            Cyber Arcade · Investigate &amp; Defend
          </p>
          <h1 className="font-display text-3xl font-bold">The Cyber Arcade</h1>
          <p className="text-sm text-[#AAB4CC] max-w-2xl">
            Four fast, interactive cybersecurity game modes — investigate phishing scams, escape cipher locks, solve riddles, and test your instincts.
          </p>
        </div>
        <div className="rounded-xl bg-[#151C35] border border-[#22D3EE]/30 px-4 py-2.5 flex items-center gap-2 text-sm font-bold tabular-nums text-[#22D3EE]">
          <Coins className="w-4 h-4" />
          <span>{gameState.coins} Coins</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CYBER_ARCADE_MODES.map((mode) => {
          const cleared = gameState.completedArcade.includes(mode.id);
          return (
            <button
              key={mode.id}
              onClick={() => openMode(mode)}
              className="group rounded-2xl bg-[#151C35]/95 border border-white/10 hover:border-[#22D3EE]/50 p-6 text-left flex flex-col justify-between gap-5 transition-all cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center bg-[#10162B] border border-white/10"
                    style={{ color: mode.accent }}
                  >
                    <ModeIcon id={mode.id} className="w-5 h-5" />
                  </div>
                  {cleared ? (
                    <span className="text-xs font-semibold text-[#34D399] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Cleared
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-[#34D399] tabular-nums">
                      +{mode.xp} XP · +{mode.coins}c
                    </span>
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold" style={{ color: mode.accent }}>
                    {mode.kicker}
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#F8FAFC] mt-0.5 group-hover:text-[#22D3EE] transition-colors">
                    {mode.title}
                  </h2>
                  <p className="text-sm text-[#AAB4CC] mt-1 leading-relaxed">{mode.description}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-[#C4B5FD]">
                {cleared ? 'Play again' : 'Launch mode'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
