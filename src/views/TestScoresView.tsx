import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, ChevronDown, ChevronUp, LogIn, XCircle } from 'lucide-react';
import { useNeonNest } from '../context/NeonNestContext';
import { SUBJECT_META } from '../data/guides';
import { SubjectId } from '../types/neon';

export const TestScoresView: React.FC = () => {
  const { assessments, firebaseUser, setAuthModalOpen } = useNeonNest();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const stats = useMemo(() => {
    if (assessments.length === 0) {
      return { avg: 0, best: 0, total: 0, weakest: 'None yet', bySubject: [], trend: [] };
    }
    const total = assessments.length;
    const avg = Math.round(assessments.reduce((s, a) => s + a.percentage, 0) / total);
    const best = Math.max(...assessments.map((a) => a.percentage));

    const buckets: Record<string, { sum: number; count: number }> = {};
    assessments.forEach((a) => {
      if (!buckets[a.subject]) buckets[a.subject] = { sum: 0, count: 0 };
      buckets[a.subject].sum += a.percentage;
      buckets[a.subject].count += 1;
    });

    const bySubject = Object.entries(buckets).map(([subj, v]) => ({
      subject: SUBJECT_META[subj as SubjectId]?.short || subj,
      score: Math.round(v.sum / v.count),
    }));

    const weakestRow = [...bySubject].sort((a, b) => a.score - b.score)[0];
    const trend = [...assessments]
      .reverse()
      .slice(-10)
      .map((a, idx) => ({
        attempt: `#${idx + 1}`,
        score: a.percentage,
        title: a.title,
      }));

    return {
      avg,
      best,
      total,
      weakest: weakestRow ? `${weakestRow.subject} (${weakestRow.score}%)` : 'None yet',
      bySubject,
      trend,
    };
  }, [assessments]);

  if (!firebaseUser) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Test Scores &amp; Assessments</h1>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Review every quiz, challenge, lab, and Code Battle score with charts and explanations.
          </p>
        </div>
        <div className="rounded-3xl bg-[#151C35] border border-white/10 p-8 text-center space-y-4 max-w-xl mx-auto">
          <h2 className="font-display text-xl font-bold">Sign in to track your real test scores</h2>
          <p className="text-sm text-[#AAB4CC] leading-relaxed">
            Every completed lesson quiz, challenge, and Code Battle saves its detailed answer breakdown here so you can spot improvement over time.
          </p>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="h-11 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Test Scores &amp; Assessments</h1>
        <p className="text-sm text-[#AAB4CC] mt-1">
          Measure accuracy across subjects, spot areas needing practice, and review past answers.
        </p>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5">
          <p className="text-xs text-[#AAB4CC]">Completed Tests</p>
          <p className="font-display text-2xl font-bold mt-1">{stats.total}</p>
        </div>
        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5">
          <p className="text-xs text-[#AAB4CC]">Average Score</p>
          <p className="font-display text-2xl font-bold text-[#22D3EE] mt-1">{stats.avg}%</p>
        </div>
        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5">
          <p className="text-xs text-[#AAB4CC]">Best Score</p>
          <p className="font-display text-2xl font-bold text-[#34D399] mt-1">{stats.best}%</p>
        </div>
        <div className="rounded-2xl bg-[#151C35] border border-white/8 p-5">
          <p className="text-xs text-[#AAB4CC]">Focus Area</p>
          <p className="font-display text-lg font-bold text-[#EC4899] mt-1.5 truncate">
            {stats.weakest}
          </p>
        </div>
      </div>

      {assessments.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-4">
            <h2 className="font-display text-lg font-bold">Subject Performance</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.bySubject}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="subject" stroke="#AAB4CC" fontSize={12} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#AAB4CC" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#10162B',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="score" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-4">
            <h2 className="font-display text-lg font-bold">Improvement Over Time</h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.trend}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="attempt" stroke="#AAB4CC" fontSize={12} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#AAB4CC" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#10162B',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 12,
                      color: '#F8FAFC',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#22D3EE"
                    strokeWidth={3}
                    dot={{ fill: '#22D3EE', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}

      {/* Attempt History */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Recorded Attempts</h2>
        {assessments.length === 0 ? (
          <div className="rounded-2xl bg-[#151C35] border border-white/8 p-8 text-center text-sm text-[#AAB4CC]">
            No assessments recorded yet. Finish a lesson quiz, challenge, or Code Battle to generate your report.
          </div>
        ) : (
          <div className="space-y-3">
            {assessments.map((a, idx) => {
              const key = a.id || String(idx);
              const isOpen = expandedId === key;
              const hasReview = a.reviewItems && a.reviewItems.length > 0;
              return (
                <div
                  key={key}
                  className="rounded-2xl bg-[#151C35] border border-white/8 overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedId(isOpen ? null : key)}
                    className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold text-[#F8FAFC] truncate">
                        {a.title}
                      </p>
                      <p className="text-xs text-[#AAB4CC] mt-0.5 capitalize">
                        {a.kind} · {a.subject.replace('-', ' ')} · {a.score}/{a.maxScore}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right tabular-nums">
                        <p
                          className={`font-display text-lg font-bold ${
                            a.percentage >= 80
                              ? 'text-[#34D399]'
                              : a.percentage >= 50
                              ? 'text-[#22D3EE]'
                              : 'text-[#EC4899]'
                          }`}
                        >
                          {a.percentage}%
                        </p>
                        <p className="text-xs text-[#AAB4CC]">+{a.xpAwarded} XP</p>
                      </div>
                      {hasReview &&
                        (isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#AAB4CC]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#AAB4CC]" />
                        ))}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 border-t border-white/6 pt-4 space-y-3">
                      <p className="text-xs text-[#C4B5FD]">{a.feedback}</p>
                      {hasReview && (
                        <div className="space-y-2.5">
                          {a.reviewItems.map((rev, ri) => (
                            <div
                              key={ri}
                              className="rounded-xl bg-[#10162B] border border-white/6 p-3.5 text-xs space-y-1"
                            >
                              <p className="font-semibold text-[#F8FAFC] flex items-start gap-2">
                                {rev.isCorrect ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
                                )}
                                <span>{rev.prompt}</span>
                              </p>
                              <p className="text-[#AAB4CC] pl-6">
                                Your answer: <span className="text-[#F8FAFC]">{rev.selected}</span>
                                {!rev.isCorrect && (
                                  <>
                                    {' · '}Correct: <span className="text-[#34D399]">{rev.correct}</span>
                                  </>
                                )}
                              </p>
                              <p className="text-[#AAB4CC] pl-6">{rev.explanation}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
