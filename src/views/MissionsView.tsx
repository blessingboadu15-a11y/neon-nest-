import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Coins,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  CYBER_MISSIONS,
  CyberMission,
  evaluatePasswordRule,
} from '../data/missionsData';
import { CyberGameState } from '../hooks/useCyberArcadeState';
import { useNeonNest } from '../context/NeonNestContext';
import { GuideCard } from '../components/GuideCard';

interface MissionsViewProps {
  gameState: CyberGameState;
  onCompleteMission: (missionId: number, xp: number, coins: number) => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  gameState,
  onCompleteMission,
}) => {
  const { completeChallenge, pushToast } = useNeonNest();
  const [active, setActive] = useState<CyberMission | null>(null);
  const [pretendPw, setPretendPw] = useState('');
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  const [completedNow, setCompletedNow] = useState(false);

  const openMission = (m: CyberMission) => {
    setActive(m);
    setPretendPw('');
    setSelectedAns(null);
    setCompletedNow(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (active) {
    const check = evaluatePasswordRule(pretendPw, active);
    const ansCorrect = selectedAns === active.correctIndex;
    const readyToFinish = check.passed && ansCorrect && !completedNow;
    const nextMission = CYBER_MISSIONS.find((m) => m.id === active.id + 1);

    const handleComplete = async () => {
      if (!readyToFinish) return;
      setCompletedNow(true);
      onCompleteMission(active.id, active.xp, active.coins);
      pushToast(
        `Mission ${active.id} cleared!`,
        `+${active.xp} XP · +${active.coins} coins earned`
      );
      await completeChallenge({
        challengeId: `mission-${active.slug}`,
        title: `Mission ${active.id}: ${active.title}`,
        subject: 'cybersecurity',
        score: 1,
        maxScore: 1,
        xp: active.xp,
        feedback: active.tip,
        reviewItems: [
          {
            prompt: active.question,
            selected: active.answers[active.correctIndex],
            correct: active.answers[active.correctIndex],
            isCorrect: true,
            explanation: active.tip,
          },
        ],
      });
    };

    return (
      <div className="space-y-6 max-w-3xl">
        <button
          onClick={() => setActive(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#AAB4CC] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Missions</span>
        </button>

        <div className="space-y-2">
          <p className="text-xs text-[#AAB4CC]">
            <span className="text-[#EC4899] font-semibold">{active.sector}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="text-[#34D399] font-semibold">+{active.xp} XP</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="text-[#22D3EE] font-semibold">+{active.coins} coins</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{active.title}</h1>
          <p className="text-sm text-[#AAB4CC] leading-relaxed">{active.guide}</p>
        </div>

        <GuideCard guideId="cipher" compact message={active.tip} />

        {/* Step 1: Pretend Password Sandbox */}
        <section className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">01. Passphrase Defense Check</h2>
            <span className="text-xs text-[#EC4899] inline-flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Pretend passwords only
            </span>
          </div>
          <p className="text-sm text-[#AAB4CC]">{active.rule}</p>

          <input
            type="text"
            autoComplete="off"
            value={pretendPw}
            onChange={(e) => setPretendPw(e.target.value)}
            placeholder="Type a pretend passphrase here (never a real password)..."
            className="w-full h-12 rounded-xl bg-[#080B1A] border border-white/12 px-4 text-sm font-mono text-[#F8FAFC] placeholder:text-[#AAB4CC]/60 focus:outline-none focus:border-[#22D3EE]"
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="text-[#AAB4CC]">Strength Meter</span>
              <span className={check.passed ? 'text-[#34D399] font-semibold' : 'text-[#C4B5FD]'}>
                {check.passed ? 'Mission rule met' : `${check.strengthPct}%`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#080B1A] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  check.passed
                    ? 'bg-[#34D399]'
                    : 'bg-gradient-to-r from-[#EC4899] via-[#8B5CF6] to-[#22D3EE]'
                }`}
                style={{ width: `${Math.max(4, check.strengthPct)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
            {[
              { ok: check.lengthOk, label: `${active.minLength}+ characters` },
              { ok: check.hasUpper, label: 'Uppercase (A-Z)' },
              { ok: check.hasLower, label: 'Lowercase (a-z)' },
              { ok: check.hasNumber, label: 'Number (0-9)' },
              { ok: check.hasSymbol, label: 'Symbol (!@#...)' },
              { ok: check.passed, label: 'Rule cleared' },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-lg px-2.5 py-2 border flex items-center gap-1.5 ${
                  item.ok
                    ? 'bg-[#34D399]/10 border-[#34D399]/35 text-[#34D399]'
                    : 'bg-[#10162B] border-white/6 text-[#AAB4CC]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Step 2: Real-World SHS Decision */}
        <section className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">02. Scenario Decision</h2>
          <p className="text-sm font-semibold text-[#F8FAFC]">{active.question}</p>
          <div className="grid gap-2.5">
            {active.answers.map((ans, idx) => {
              const picked = selectedAns === idx;
              const right = idx === active.correctIndex;
              let cls = 'bg-[#10162B] border-white/10 text-[#AAB4CC] hover:text-white hover:border-white/25';
              if (picked) {
                cls = right
                  ? 'bg-[#34D399]/15 border-[#34D399]/60 text-white'
                  : 'bg-[#EC4899]/15 border-[#EC4899]/60 text-white';
              }
              return (
                <button
                  key={ans}
                  onClick={() => setSelectedAns(idx)}
                  className={`p-3.5 rounded-xl border text-left text-sm flex items-center justify-between gap-3 cursor-pointer min-h-[48px] transition-colors ${cls}`}
                >
                  <span>{ans}</span>
                  {picked && right && <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />}
                  {picked && !right && <XCircle className="w-4 h-4 text-[#EC4899] shrink-0" />}
                </button>
              );
            })}
          </div>
          {selectedAns !== null && !ansCorrect && (
            <p className="text-xs text-[#EC4899]">
              Not the safest move — try evaluating the risk and pick another choice.
            </p>
          )}
        </section>

        {/* Submit / Next */}
        {!completedNow ? (
          <button
            disabled={!readyToFinish}
            onClick={handleComplete}
            className="h-12 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] disabled:opacity-40 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Complete Mission &amp; Claim Rewards</span>
          </button>
        ) : (
          <div className="rounded-2xl bg-[#10162B] border border-[#34D399]/40 p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold text-[#34D399]">
                Mission Cleared! +{active.xp} XP · +{active.coins} Coins
              </p>
              <p className="text-xs text-[#AAB4CC] mt-0.5">{active.tip}</p>
            </div>
            {nextMission ? (
              <button
                onClick={() => openMission(nextMission)}
                className="h-10 px-4 rounded-xl bg-[#22D3EE] text-[#080B1A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next Mission</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setActive(null)}
                className="h-10 px-4 rounded-xl bg-[#34D399] text-[#080B1A] text-xs font-bold cursor-pointer"
              >
                All 10 Cleared!
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  const clearedPct = Math.round(
    (gameState.completedMissions.length / CYBER_MISSIONS.length) * 100
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#EC4899]">
            CyberQuest × Neon Nest · Core Track
          </p>
          <h1 className="font-display text-3xl font-bold">Cybersecurity Missions</h1>
          <p className="text-sm text-[#AAB4CC] max-w-2xl">
            Ten progressive hands-on missions crafted for Senior High School students — build strong pretend passphrases, spot scams, secure accounts with MFA, and stay safe online.
          </p>
        </div>
        <div className="rounded-xl bg-[#151C35] border border-[#22D3EE]/30 px-4 py-2.5 flex items-center gap-2 text-sm font-bold tabular-nums text-[#22D3EE]">
          <Coins className="w-4 h-4" />
          <span>{gameState.coins} Coins</span>
        </div>
      </div>

      {/* Mission Map Progress */}
      <div className="rounded-2xl bg-[#10162B]/90 border border-white/10 p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs tabular-nums">
          <span className="text-[#AAB4CC]">
            {gameState.completedMissions.length} of {CYBER_MISSIONS.length} missions cleared
          </span>
          <span className="font-bold text-[#34D399]">{clearedPct}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-[#080B1A] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#22D3EE] transition-all duration-500"
            style={{ width: `${Math.max(4, clearedPct)}%` }}
          />
        </div>
      </div>

      {/* 10 Missions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CYBER_MISSIONS.map((m) => {
          const done = gameState.completedMissions.includes(m.id);
          const unlocked = m.id <= gameState.unlockedMission || done;
          return (
            <button
              key={m.id}
              disabled={!unlocked}
              onClick={() => openMission(m)}
              className={`rounded-2xl border p-5 text-left flex flex-col justify-between gap-4 transition-all ${
                done
                  ? 'bg-[#151C35]/95 border-[#34D399]/35 hover:border-[#34D399]/60 cursor-pointer'
                  : unlocked
                  ? 'bg-[#151C35]/95 border-white/10 hover:border-[#22D3EE]/50 cursor-pointer'
                  : 'bg-[#10162B]/55 border-white/6 opacity-60 cursor-not-allowed'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#EC4899] font-semibold">{m.sector}</span>
                  {done ? (
                    <span className="text-[#34D399] font-semibold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Cleared
                    </span>
                  ) : !unlocked ? (
                    <span className="text-[#AAB4CC] inline-flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      Locked
                    </span>
                  ) : (
                    <span className="text-[#34D399] font-semibold tabular-nums">
                      +{m.xp} XP · +{m.coins}c
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{m.title}</h2>
                <p className="text-xs sm:text-sm text-[#AAB4CC] leading-relaxed">{m.rule}</p>
              </div>
              {unlocked && (
                <span className="text-xs font-semibold text-[#22D3EE] inline-flex items-center gap-1">
                  <span>{done ? 'Replay mission' : 'Start mission'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
