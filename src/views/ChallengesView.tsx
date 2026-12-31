import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Flame, Trophy, XCircle } from 'lucide-react';
import { CHALLENGES } from '../data/curriculum';
import { SUBJECT_META } from '../data/guides';
import { ChallengeItem, DifficultyLevel, ReviewItem } from '../types/neon';
import { useNeonNest } from '../context/NeonNestContext';

export const ChallengesView: React.FC = () => {
  const { profile, assessments, completeChallenge } = useNeonNest();
  const [filter, setFilter] = useState<'All' | 'Daily' | 'Weekly' | 'Practice'>('All');
  const [difficulty, setDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [active, setActive] = useState<ChallengeItem | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const filtered = useMemo(() => {
    return CHALLENGES.filter((c) => {
      const okCadence = filter === 'All' || c.cadence === filter;
      const okDiff = difficulty === 'All' || c.difficulty === difficulty;
      return okCadence && okDiff;
    });
  }, [difficulty, filter]);

  const challengeHistory = assessments.filter((a) => a.kind === 'challenge');

  const bestByChallenge = useMemo(() => {
    const map: Record<string, number> = {};
    challengeHistory.forEach((a) => {
      const prev = map[a.itemId] ?? -1;
      if (a.percentage > prev) map[a.itemId] = a.percentage;
    });
    return map;
  }, [challengeHistory]);

  const startChallenge = (c: ChallengeItem) => {
    setActive(c);
    setAnswers({});
    setCombo(0);
    setMaxCombo(0);
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAnswer = (qId: string, optionIdx: number, correctIdx: number) => {
    if (submitted || answers[qId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    if (optionIdx === correctIdx) {
      setCombo((c) => {
        const next = c + 1;
        setMaxCombo((m) => Math.max(m, next));
        return next;
      });
    } else {
      setCombo(0);
    }
  };

  const handleSubmit = async () => {
    if (!active) return;
    setSubmitted(true);
    let score = 0;
    const reviewItems: ReviewItem[] = active.questions.map((q) => {
      const picked = answers[q.id];
      const ok = picked === q.correctIndex;
      if (ok) score++;
      return {
        prompt: q.prompt,
        selected: picked !== undefined ? q.options[picked] : 'No answer',
        correct: q.options[q.correctIndex],
        isCorrect: ok,
        explanation: q.explanation,
      };
    });
    const pct = Math.round((score / Math.max(1, active.questions.length)) * 100);
    const comboBonus = maxCombo >= 2 ? maxCombo * 5 : 0;
    await completeChallenge({
      challengeId: active.id,
      title: active.title,
      subject: active.subject,
      score,
      maxScore: active.questions.length,
      xp: active.xp + comboBonus,
      feedback:
        pct === 100
          ? `Flawless run! Max combo ${maxCombo}x (+${comboBonus} combo bonus XP).`
          : `Scored ${score}/${active.questions.length} · Best combo ${maxCombo}x. Review explanations to sharpen your skills.`,
      reviewItems,
    });
  };

  if (active) {
    const answeredCount = Object.keys(answers).length;
    const score = active.questions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const ready = answeredCount === active.questions.length;
    const progressPct = Math.round((answeredCount / Math.max(1, active.questions.length)) * 100);

    return (
      <div className="space-y-6 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setActive(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#AAB4CC] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Challenges</span>
          </button>

          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span
              className={`inline-flex items-center gap-1 font-bold ${
                combo >= 2 ? 'text-[#EC4899]' : 'text-[#AAB4CC]'
              }`}
            >
              <Flame className="w-4 h-4" />
              {combo}x combo
            </span>
            <span className="text-[#34D399] font-semibold">+{active.xp} XP base</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-[#AAB4CC]">
            <span>{active.cadence}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{active.difficulty}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="tabular-nums">{answeredCount}/{active.questions.length} answered</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{active.title}</h1>
          <div className="h-2 rounded-full bg-[#10162B] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE] transition-all duration-300"
              style={{ width: `${Math.max(5, progressPct)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 sm:p-6 space-y-6">
          {active.questions.map((q, idx) => {
            const picked = answers[q.id];
            const locked = picked !== undefined;
            return (
              <div key={q.id} className="space-y-3">
                <p className="text-sm font-semibold text-[#F8FAFC]">
                  {idx + 1}. {q.prompt}
                </p>
                <div className="grid gap-2">
                  {q.options.map((opt, oi) => {
                    const isPicked = picked === oi;
                    const right = oi === q.correctIndex;
                    let cls = 'bg-[#10162B] border-white/8 text-[#AAB4CC] hover:text-white hover:border-white/20';
                    if (locked || submitted) {
                      if (right) cls = 'bg-[#34D399]/15 border-[#34D399]/60 text-white';
                      else if (isPicked) cls = 'bg-[#EC4899]/15 border-[#EC4899]/60 text-white';
                    }
                    return (
                      <button
                        key={opt}
                        disabled={locked || submitted}
                        onClick={() => handleSelectAnswer(q.id, oi, q.correctIndex)}
                        className={`px-4 py-3 rounded-xl border text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default min-h-[44px] ${cls}`}
                      >
                        <span>{opt}</span>
                        {(locked || submitted) && right && (
                          <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                        )}
                        {(locked || submitted) && isPicked && !right && (
                          <XCircle className="w-4 h-4 text-[#EC4899] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {(locked || submitted) && (
                  <p className="text-xs text-[#C4B5FD] leading-relaxed pl-1">
                    {picked === q.correctIndex ? 'Spot on — ' : 'Quick tip — '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}

          {!submitted ? (
            <button
              disabled={!ready}
              onClick={handleSubmit}
              className="h-12 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] disabled:opacity-40 text-white text-sm font-semibold cursor-pointer disabled:cursor-not-allowed"
            >
              Finish &amp; Claim XP
            </button>
          ) : (
            <div className="rounded-xl bg-[#10162B] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="tabular-nums">
                <p className="font-display text-lg font-bold flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#22D3EE]" />
                  <span>
                    {score}/{active.questions.length} ({Math.round((score / active.questions.length) * 100)}%)
                  </span>
                </p>
                <p className="text-xs text-[#AAB4CC] mt-0.5">
                  Best combo: {maxCombo}x {maxCombo >= 2 ? `(+${maxCombo * 5} bonus XP)` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => startChallenge(active)}
                  className="h-10 px-4 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold text-[#F8FAFC] cursor-pointer"
                >
                  Replay
                </button>
                <button
                  onClick={() => setActive(null)}
                  className="h-10 px-4 rounded-xl bg-[#22D3EE] text-[#080B1A] text-xs font-bold cursor-pointer"
                >
                  Done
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
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Challenges</h1>
        <p className="text-sm text-[#AAB4CC]">
          Daily logic sprints, weekly cybersecurity drills, and live combo streaks with instant feedback.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/8 w-fit">
          {(['All', 'Daily', 'Weekly', 'Practice'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                filter === tab ? 'bg-[#8B5CF6] text-white' : 'text-[#AAB4CC] hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/8 w-fit">
          {(['All', 'Beginner', 'Intermediate'] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[36px] ${
                difficulty === d ? 'bg-[#22D3EE]/20 text-[#22D3EE]' : 'text-[#AAB4CC] hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <p className="text-sm text-[#AAB4CC] col-span-full text-center py-8">
            No challenges match that filter yet — try switching back to All.
          </p>
        ) : (
          filtered.map((ch) => {
            const completed = profile?.completedChallenges.includes(ch.id);
            const best = bestByChallenge[ch.id];
            return (
              <button
                key={ch.id}
                onClick={() => startChallenge(ch)}
                className="group rounded-2xl bg-[#151C35]/95 border border-white/10 hover:border-[#22D3EE]/50 p-6 text-left flex flex-col justify-between gap-4 transition-all cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#AAB4CC]">
                    <span>
                      <span style={{ color: SUBJECT_META[ch.subject].accent }} className="font-semibold">
                        {ch.cadence}
                      </span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{ch.difficulty}</span>
                    </span>
                    {completed ? (
                      <span className="text-[#34D399] font-semibold inline-flex items-center gap-1 tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {best !== undefined ? `Best ${best}%` : 'Completed'}
                      </span>
                    ) : (
                      <span className="text-[#34D399] font-semibold">+{ch.xp} XP</span>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                    {ch.title}
                  </h2>
                  <p className="text-sm text-[#AAB4CC] leading-relaxed">{ch.description}</p>
                </div>
                <p className="text-xs text-[#AAB4CC] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>~{ch.estimatedMinutes} min · {ch.questions.length} questions · Combo bonus enabled</span>
                </p>
              </button>
            );
          })
        )}
      </div>

      {/* Challenge History */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Challenge History</h2>
        <div className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5">
          {challengeHistory.length === 0 ? (
            <p className="text-sm text-[#AAB4CC] text-center py-4">
              {profile
                ? 'No challenges completed yet — pick one above to earn your first challenge record.'
                : 'Sign in with Google to save and view your completed challenge history.'}
            </p>
          ) : (
            <div className="divide-y divide-white/6">
              {challengeHistory.map((item, idx) => (
                <div key={item.id || idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC] truncate">{item.title}</p>
                    <p className="text-xs text-[#AAB4CC]">{item.feedback}</p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-bold text-[#34D399]">{item.percentage}%</p>
                    <p className="text-xs text-[#AAB4CC]">+{item.xpAwarded} XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
