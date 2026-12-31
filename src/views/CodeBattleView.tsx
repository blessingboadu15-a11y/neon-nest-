import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  RotateCcw,
  Share2,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import { BATTLE_ARENAS } from '../data/curriculum';
import { BattleArena, DifficultyLevel } from '../types/neon';
import { runJavaScriptInSandbox } from '../lib/sandbox';
import { useNeonNest } from '../context/NeonNestContext';

type BattleMode = 'standard' | 'blitz' | 'hardcore';

const MODE_META: Record<
  BattleMode,
  { label: string; desc: string; timeFactor: number; pointMult: number; hideHint: boolean }
> = {
  standard: {
    label: 'Standard',
    desc: 'Full timer with optional hint',
    timeFactor: 1,
    pointMult: 1,
    hideHint: false,
  },
  blitz: {
    label: 'Speed Blitz',
    desc: 'Half time limit · +50% points',
    timeFactor: 0.5,
    pointMult: 1.5,
    hideHint: false,
  },
  hardcore: {
    label: 'Hardcore',
    desc: 'No hints · +25% mastery bonus',
    timeFactor: 0.85,
    pointMult: 1.25,
    hideHint: true,
  },
};

export const CodeBattleView: React.FC = () => {
  const { battles, battleStandings, recordBattleResult, profile, pushToast } = useNeonNest();
  const [arena, setArena] = useState<BattleArena | null>(null);
  const [mode, setMode] = useState<BattleMode>('standard');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [code, setCode] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<
    { label: string; passed: boolean; actual: string; expected: string }[] | null
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [lastPoints, setLastPoints] = useState<number>(0);

  const timeLimit = arena ? Math.round(arena.durationLimitSec * MODE_META[mode].timeFactor) : 180;

  useEffect(() => {
    if (!arena || submitted) return;
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [arena, submitted]);

  const filteredArenas = useMemo(() => {
    if (difficultyFilter === 'All') return BATTLE_ARENAS;
    return BATTLE_ARENAS.filter((b) => b.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const bestByArena = useMemo(() => {
    const map: Record<string, { pts: number; time: number; won: boolean }> = {};
    battles.forEach((b) => {
      const prev = map[b.battleSlug];
      if (!prev || b.pointsAwarded > prev.pts) {
        map[b.battleSlug] = {
          pts: b.pointsAwarded,
          time: b.durationSeconds,
          won: b.outcome === 'victory',
        };
      }
    });
    return map;
  }, [battles]);

  const startArena = (selected: BattleArena) => {
    setArena(selected);
    setCode(selected.starterCode);
    setElapsed(0);
    setResults(null);
    setErrorMsg(null);
    setSubmitted(false);
    setLastPoints(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunTests = async () => {
    if (!arena) return;
    setRunning(true);
    setErrorMsg(null);
    const run = await runJavaScriptInSandbox(code, {
      fnName: arena.fnName,
      testCases: arena.testCases,
    });
    if (run.error) {
      setErrorMsg(run.error);
      setResults(null);
    } else {
      setResults(run.testResults || []);
    }
    setRunning(false);
  };

  const handleSubmitBattle = async () => {
    if (!arena) return;
    setRunning(true);
    setErrorMsg(null);
    const run = await runJavaScriptInSandbox(code, {
      fnName: arena.fnName,
      testCases: arena.testCases,
    });
    if (run.error) {
      setErrorMsg(run.error);
      setRunning(false);
      return;
    }
    const testRows = run.testResults || [];
    setResults(testRows);
    const passed = testRows.filter((r) => r.passed).length;
    const total = arena.testCases.length;
    const basePts = Math.round((passed / total) * arena.points * MODE_META[mode].pointMult);
    const speedBonus = passed === total && elapsed <= timeLimit ? (mode === 'blitz' ? 35 : 20) : 0;
    const pts = Math.min(5000, basePts + speedBonus);
    const outcome = passed === total ? 'victory' : passed > 0 ? 'completed' : 'attempted';

    setLastPoints(pts);
    setSubmitted(true);
    await recordBattleResult({
      battleSlug: arena.id,
      title: `${arena.title}${mode === 'standard' ? '' : ` (${MODE_META[mode].label})`}`,
      difficulty: arena.difficulty,
      language: arena.language,
      passedTests: passed,
      totalTests: total,
      durationSeconds: elapsed,
      pointsAwarded: pts,
      outcome,
    });
    setRunning(false);
  };

  const handleShareResult = async () => {
    if (!arena) return;
    const passed = results ? results.filter((r) => r.passed).length : 0;
    const text = `I just scored ${lastPoints} pts in Neon Nest 2.0 Code Battle — "${arena.title}" (${MODE_META[mode].label}, ${passed}/${arena.testCases.length} tests in ${fmtTime(elapsed)})!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Neon Nest Code Battle', text });
      } else {
        await navigator.clipboard.writeText(text);
        pushToast('Copied to clipboard', 'Share your Code Battle result with friends.');
      }
    } catch {
      pushToast('Ready to share', text, 'info');
    }
  };

  const fmtTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  if (arena) {
    const passedCount = results ? results.filter((r) => r.passed).length : 0;
    const overTime = elapsed > timeLimit;
    const testPct = results ? Math.round((passedCount / arena.testCases.length) * 100) : 0;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setArena(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#AAB4CC] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Arenas</span>
          </button>

          <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
            <span className="text-[#C4B5FD] font-semibold">{MODE_META[mode].label}</span>
            <span aria-hidden="true" className="text-[#AAB4CC]">·</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                overTime ? 'text-[#EC4899]' : 'text-[#22D3EE]'
              }`}
            >
              <Clock className="w-4 h-4" />
              {fmtTime(elapsed)} / {fmtTime(timeLimit)}
            </span>
            <span className="text-[#34D399] font-semibold">
              up to +{Math.round(arena.points * MODE_META[mode].pointMult) + (mode === 'blitz' ? 35 : 20)} pts
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-4 rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 space-y-4">
            <div>
              <p className="text-xs text-[#AAB4CC]">
                {arena.difficulty} · {arena.language.toUpperCase()} · {MODE_META[mode].label}
              </p>
              <h1 className="font-display text-2xl font-bold mt-1">{arena.title}</h1>
              <p className="text-sm text-[#AAB4CC] mt-2 leading-relaxed">{arena.prompt}</p>
            </div>

            {results && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[#AAB4CC]">Tests Passing</span>
                  <span className="font-bold text-[#F8FAFC]">
                    {passedCount}/{arena.testCases.length} ({testPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#080B1A] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#34D399] transition-all"
                    style={{ width: `${testPct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h2 className="text-xs font-semibold text-[#F8FAFC]">Test Cases</h2>
              <div className="space-y-2">
                {arena.testCases.map((tc, i) => {
                  const res = results?.[i];
                  return (
                    <div
                      key={tc.label}
                      className="rounded-xl bg-[#10162B] border border-white/8 px-3 py-2.5 text-xs flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[#F8FAFC] truncate">{tc.label}</p>
                        <p className="text-[#AAB4CC] mt-0.5">
                          Expected: <code className="text-[#22D3EE]">{JSON.stringify(tc.expected)}</code>
                        </p>
                        {res && !res.passed && (
                          <p className="text-[#EC4899] mt-0.5">Got: {res.actual}</p>
                        )}
                      </div>
                      {res &&
                        (res.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[#EC4899] shrink-0" />
                        ))}
                    </div>
                  );
                })}
              </div>
            </div>

            {!MODE_META[mode].hideHint ? (
              <p className="text-xs text-[#AAB4CC] bg-[#10162B] rounded-xl p-3 border border-white/8">
                Hint: {arena.hint}
              </p>
            ) : (
              <p className="text-xs text-[#EC4899] bg-[#EC4899]/10 rounded-xl p-3 border border-[#EC4899]/25">
                Hardcore Mode: hints disabled for +25% bonus points.
              </p>
            )}
          </section>

          <section className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl bg-[#10162B] border border-white/10 overflow-hidden">
              <div className="px-4 py-3 border-b border-white/8 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#AAB4CC]">battle.js</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setCode(arena.starterCode)}
                    className="h-9 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#AAB4CC] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    disabled={running}
                    onClick={handleRunTests}
                    className="h-9 px-3.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Run Tests</span>
                  </button>
                  <button
                    disabled={running || submitted}
                    onClick={handleSubmitBattle}
                    className="h-9 px-4 rounded-lg bg-[#8B5CF6] hover:bg-[#A855F7] disabled:opacity-45 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>{submitted ? 'Submitted' : 'Submit Entry'}</span>
                  </button>
                </div>
              </div>

              <textarea
                aria-label="Code Battle editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full h-72 sm:h-80 bg-[#080B1A] text-[#F8FAFC] font-mono text-xs sm:text-sm p-4 leading-relaxed focus:outline-none resize-y"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-[#EC4899]/12 border border-[#EC4899]/35 p-4 text-xs font-mono text-[#F8FAFC]">
                Runtime Error: {errorMsg}
              </div>
            )}

            {results && (
              <div className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold tabular-nums">
                    {passedCount}/{arena.testCases.length} tests passed
                    {submitted && (
                      <span className="text-[#34D399] ml-2">· +{lastPoints} pts</span>
                    )}
                  </p>
                  <p className="text-xs text-[#AAB4CC] mt-0.5">
                    {submitted
                      ? 'Saved to your Code Battle history and standings.'
                      : 'Click Submit Entry when ready to lock in your score and time.'}
                  </p>
                </div>
                {submitted && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleShareResult}
                      className="h-10 px-3.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                    <button
                      onClick={() => setArena(null)}
                      className="h-10 px-4 rounded-xl bg-[#22D3EE] text-[#080B1A] text-xs font-bold cursor-pointer"
                    >
                      Back to Arenas
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Code Battle</h1>
        <p className="text-sm text-[#AAB4CC]">
          Pick your game mode, solve timed coding arenas against sandboxed tests, earn bonus multipliers, and compare real verified standings.
        </p>
      </div>

      {/* Mode Selector + Difficulty Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 max-w-2xl">
          {(['standard', 'blitz', 'hardcore'] as const).map((m) => {
            const info = MODE_META[m];
            const active = mode === m;
            return (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-2xl p-3.5 border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#8B5CF6]/20 border-[#22D3EE]/50 shadow-[0_0_16px_rgba(34,211,238,0.12)]'
                    : 'bg-[#151C35]/90 border-white/8 hover:border-white/20'
                }`}
              >
                <p className="font-display text-sm font-bold text-[#F8FAFC] flex items-center gap-1.5">
                  {m === 'blitz' && <Flame className="w-3.5 h-3.5 text-[#EC4899]" />}
                  <span>{info.label}</span>
                </p>
                <p className="text-[11px] text-[#AAB4CC] mt-0.5">{info.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/8 w-fit overflow-x-auto">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setDifficultyFilter(lvl)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[36px] ${
                difficultyFilter === lvl ? 'bg-[#8B5CF6] text-white' : 'text-[#AAB4CC] hover:text-white'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Arenas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredArenas.map((b) => {
          const best = bestByArena[b.id];
          const adjustedPts = Math.round(b.points * MODE_META[mode].pointMult);
          const adjustedTime = Math.round(b.durationLimitSec * MODE_META[mode].timeFactor);
          return (
            <button
              key={b.id}
              onClick={() => startArena(b)}
              className="group rounded-2xl bg-[#151C35]/95 border border-white/10 hover:border-[#22D3EE]/50 p-6 text-left flex flex-col justify-between gap-4 transition-all cursor-pointer"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#AAB4CC]">
                  <span>
                    <span className="text-[#22D3EE] font-semibold">{b.difficulty}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{b.testCases.length} tests</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="text-[#34D399] font-semibold">+{adjustedPts} pts</span>
                  </span>
                  {best?.won && (
                    <span className="text-[#34D399] font-semibold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Best {best.pts}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                  {b.title}
                </h2>
                <p className="text-sm text-[#AAB4CC] leading-relaxed">{b.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#AAB4CC] tabular-nums">
                  {MODE_META[mode].label} clock: {fmtTime(adjustedTime)}
                </span>
                <span className="font-semibold text-[#C4B5FD] group-hover:text-[#22D3EE]">
                  Enter arena
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Standings + History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#22D3EE]" />
            <h2 className="font-display text-lg font-bold">Community Battle Standings</h2>
          </div>
          {battleStandings.length === 0 ? (
            <p className="text-sm text-[#AAB4CC] py-6 text-center">
              No public battle submissions yet. Complete an arena while signed in to set the first benchmark.
            </p>
          ) : (
            <div className="divide-y divide-white/6">
              {battleStandings.slice(0, 8).map((st, idx) => (
                <div key={st.id || idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                      {idx + 1}. {st.displayName}
                    </p>
                    <p className="text-xs text-[#AAB4CC] truncate">
                      {st.battleTitle} · {st.passedTests}/{st.totalTests} passed
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-bold text-[#34D399]">{st.pointsAwarded} pts</p>
                    <p className="text-xs text-[#AAB4CC]">{fmtTime(st.durationSeconds)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#C4B5FD]" />
            <h2 className="font-display text-lg font-bold">My Battle History</h2>
          </div>
          {battles.length === 0 ? (
            <p className="text-sm text-[#AAB4CC] py-6 text-center">
              {profile
                ? 'Your submitted Code Battle results will appear here.'
                : 'Sign in with Google to save your personal Code Battle history.'}
            </p>
          ) : (
            <div className="divide-y divide-white/6">
              {battles.slice(0, 8).map((b, idx) => (
                <div key={b.id || idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F8FAFC] truncate">{b.title}</p>
                    <p className="text-xs text-[#AAB4CC] capitalize">
                      {b.outcome} · {b.passedTests}/{b.totalTests} tests
                    </p>
                  </div>
                  <div className="text-right tabular-nums shrink-0">
                    <p className="text-sm font-bold text-[#22D3EE]">+{b.pointsAwarded} pts</p>
                    <p className="text-xs text-[#AAB4CC]">{fmtTime(b.durationSeconds)}</p>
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
