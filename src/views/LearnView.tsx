import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Code2, XCircle } from 'lucide-react';
import { LEARNING_PATHS } from '../data/curriculum';
import { SUBJECT_META } from '../data/guides';
import { useNeonNest } from '../context/NeonNestContext';
import { LearningPath, LessonItem, ReviewItem, SubjectId } from '../types/neon';
import { GuideCard } from '../components/GuideCard';

interface LearnViewProps {
  initialSubject?: string;
  onOpenLab?: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({ initialSubject = 'all', onOpenLab }) => {
  const { profile, completeLesson } = useNeonNest();
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubject);
  const [selectedPath, setSelectedPath] = useState<LearningPath | null>(null);
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [activeLines, setActiveLines] = useState<Record<number, number>>({});

  // Interactive check & quiz states
  const [checkChoice, setCheckChoice] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredPaths = useMemo(() => {
    if (subjectFilter === 'all') return LEARNING_PATHS;
    return LEARNING_PATHS.filter((p) => p.subject === subjectFilter);
  }, [subjectFilter]);

  const openLesson = (lesson: LessonItem) => {
    setActiveLesson(lesson);
    setCheckChoice(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitQuiz = async () => {
    if (!activeLesson || !selectedPath) return;
    setQuizSubmitted(true);
    setSaving(true);

    let score = 0;
    const reviewItems: ReviewItem[] = activeLesson.quiz.map((q) => {
      const picked = quizAnswers[q.id];
      const isCorrect = picked === q.correctIndex;
      if (isCorrect) score++;
      return {
        prompt: q.prompt,
        selected: picked !== undefined ? q.options[picked] : 'No answer',
        correct: q.options[q.correctIndex],
        isCorrect,
        explanation: q.explanation,
      };
    });

    const pct = Math.round((score / Math.max(1, activeLesson.quiz.length)) * 100);
    const feedback =
      pct === 100
        ? 'Outstanding work! You mastered every concept in this lesson.'
        : pct >= 60
        ? 'Good progress! Review the missed explanation to lock in the concept.'
        : 'Keep going! Re-read the examples above and retake the quiz whenever you are ready.';

    await completeLesson({
      lessonId: activeLesson.id,
      title: activeLesson.title,
      subject: selectedPath.subject as SubjectId,
      score,
      maxScore: activeLesson.quiz.length,
      xp: activeLesson.xp,
      feedback,
      reviewItems,
    });
    setSaving(false);
  };

  // --- Lesson Player ---
  if (activeLesson && selectedPath) {
    const score = activeLesson.quiz.reduce(
      (acc, q) => acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const allAnswered = activeLesson.quiz.every((q) => quizAnswers[q.id] !== undefined);
    const currentIdx = selectedPath.lessons.findIndex((l) => l.id === activeLesson.id);
    const nextLesson = selectedPath.lessons[currentIdx + 1];

    return (
      <div className="space-y-6 max-w-4xl">
        <button
          onClick={() => setActiveLesson(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#AAB4CC] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {selectedPath.title}</span>
        </button>

        <div className="space-y-2">
          <p className="text-xs text-[#AAB4CC]">
            <span>{SUBJECT_META[selectedPath.subject].label}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{activeLesson.duration}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="text-[#34D399] font-semibold">+{activeLesson.xp} XP</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{activeLesson.title}</h1>
          <p className="text-sm sm:text-base text-[#AAB4CC] leading-relaxed">{activeLesson.summary}</p>
        </div>

        <GuideCard
          guideId={selectedPath.guideId}
          compact
          message="Read each step carefully, try the quick check, then finish the quiz to save your score."
        />

        {/* Concept Steps with Interactive Line-by-Line Code Walkthrough */}
        <div className="space-y-4">
          {activeLesson.conceptSteps.map((step, i) => {
            const lines = step.example ? step.example.split('\n') : [];
            const activeLine = activeLines[i] ?? 0;
            return (
              <section
                key={step.heading}
                className="rounded-2xl bg-[#151C35]/95 border border-white/10 p-5 sm:p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                    0{i + 1}. {step.heading}
                  </h2>
                  {step.example && lines.length > 1 && (
                    <button
                      onClick={() =>
                        setActiveLines((prev) => ({
                          ...prev,
                          [i]: ((prev[i] ?? 0) + 1) % lines.length,
                        }))
                      }
                      className="text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer tabular-nums"
                    >
                      Step line {activeLine + 1}/{lines.length}
                    </button>
                  )}
                </div>
                <p className="text-sm text-[#AAB4CC] leading-relaxed">{step.body}</p>
                {step.example && (
                  <div className="rounded-xl bg-[#080B1A] border border-white/8 overflow-hidden">
                    <div className="p-3 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
                      {lines.map((line, li) => (
                        <button
                          key={li}
                          onClick={() => setActiveLines((prev) => ({ ...prev, [i]: li }))}
                          className={`w-full text-left px-2.5 py-0.5 rounded flex items-start gap-3 transition-colors cursor-pointer ${
                            li === activeLine
                              ? 'bg-[#22D3EE]/12 text-[#22D3EE]'
                              : 'text-[#AAB4CC] hover:text-[#F8FAFC]'
                          }`}
                        >
                          <span className="select-none opacity-45 tabular-nums w-4 text-right shrink-0">
                            {li + 1}
                          </span>
                          <code className="whitespace-pre">{line || ' '}</code>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
          {onOpenLab && selectedPath.subject === 'coding' && (
            <button
              onClick={onOpenLab}
              className="h-10 px-4 rounded-xl bg-[#22D3EE]/12 hover:bg-[#22D3EE]/22 border border-[#22D3EE]/30 text-xs font-semibold text-[#22D3EE] inline-flex items-center gap-2 cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              <span>Practice this in Coding Lab</span>
            </button>
          )}
        </div>

        {/* Interactive Activity Check */}
        <section className="rounded-2xl bg-[#10162B] border border-[#8B5CF6]/25 p-5 sm:p-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#C4B5FD]">Interactive Check</p>
            <h2 className="font-display text-lg font-bold mt-1">{activeLesson.interactivePrompt}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeLesson.interactiveChoices.map((choice, idx) => {
              const selected = checkChoice === idx;
              const isCorrect = idx === activeLesson.interactiveAnswerIndex;
              let cls = 'bg-[#151C35] border-white/10 text-[#F8FAFC] hover:border-[#22D3EE]/50';
              if (checkChoice !== null && selected) {
                cls = isCorrect
                  ? 'bg-[#34D399]/15 border-[#34D399]/60 text-[#F8FAFC]'
                  : 'bg-[#EC4899]/15 border-[#EC4899]/60 text-[#F8FAFC]';
              }
              return (
                <button
                  key={choice}
                  onClick={() => setCheckChoice(idx)}
                  className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer min-h-[48px] ${cls}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
          {checkChoice !== null && (
            <p
              className={`text-sm leading-relaxed ${
                checkChoice === activeLesson.interactiveAnswerIndex
                  ? 'text-[#34D399]'
                  : 'text-[#EC4899]'
              }`}
            >
              {checkChoice === activeLesson.interactiveAnswerIndex
                ? activeLesson.interactiveFeedback
                : 'Not quite — try comparing another option above.'}
            </p>
          )}
        </section>

        {/* Lesson Quiz */}
        <section className="rounded-2xl bg-[#151C35] border border-white/8 p-5 sm:p-6 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold">Knowledge Quiz</h2>
            <p className="text-xs text-[#AAB4CC] mt-1">
              Answer all questions and submit to record your score and unlock XP.
            </p>
          </div>

          <div className="space-y-6">
            {activeLesson.quiz.map((q, qi) => {
              const picked = quizAnswers[q.id];
              return (
                <div key={q.id} className="space-y-3">
                  <p className="text-sm font-semibold text-[#F8FAFC]">
                    {qi + 1}. {q.prompt}
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((opt, oi) => {
                      const isPicked = picked === oi;
                      const isRight = oi === q.correctIndex;
                      let cls = 'bg-[#10162B] border-white/8 text-[#AAB4CC] hover:text-white hover:border-white/20';
                      if (quizSubmitted) {
                        if (isRight) cls = 'bg-[#34D399]/15 border-[#34D399]/60 text-[#F8FAFC]';
                        else if (isPicked && !isRight)
                          cls = 'bg-[#EC4899]/15 border-[#EC4899]/60 text-[#F8FAFC]';
                      } else if (isPicked) {
                        cls = 'bg-[#8B5CF6]/20 border-[#8B5CF6]/60 text-[#F8FAFC]';
                      }

                      return (
                        <button
                          key={opt}
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                          className={`px-4 py-3 rounded-xl border text-left text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default min-h-[44px] ${cls}`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && isRight && (
                            <CheckCircle2 className="w-4 h-4 text-[#34D399] shrink-0" />
                          )}
                          {quizSubmitted && isPicked && !isRight && (
                            <XCircle className="w-4 h-4 text-[#EC4899] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-[#AAB4CC] leading-relaxed pl-1">
                      Explanation: {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <button
              disabled={!allAnswered || saving}
              onClick={handleSubmitQuiz}
              className="h-12 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {saving ? 'Saving...' : 'Submit Quiz & Save Score'}
            </button>
          ) : (
            <div className="rounded-2xl bg-[#10162B] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display text-lg font-bold tabular-nums">
                  Score: {score}/{activeLesson.quiz.length} (
                  {Math.round((score / Math.max(1, activeLesson.quiz.length)) * 100)}%)
                </p>
                <p className="text-xs text-[#AAB4CC] mt-0.5">
                  Review your explanations above or move to the next lesson.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                {nextLesson ? (
                  <button
                    onClick={() => openLesson(nextLesson)}
                    className="h-10 px-4 rounded-xl bg-[#22D3EE] text-[#080B1A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveLesson(null)}
                    className="h-10 px-4 rounded-xl bg-[#34D399] text-[#080B1A] text-xs font-bold cursor-pointer"
                  >
                    Path Complete
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // --- Path Detail View ---
  if (selectedPath) {
    const doneCount = selectedPath.lessons.filter((l) =>
      profile?.completedLessons.includes(l.id)
    ).length;

    return (
      <div className="space-y-6">
        <button
          onClick={() => setSelectedPath(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#AAB4CC] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Learning Paths</span>
        </button>

        <div className="rounded-3xl bg-[#151C35] border border-white/8 p-6 sm:p-8 space-y-4">
          <p className="text-xs text-[#AAB4CC]">
            <span>{SUBJECT_META[selectedPath.subject].label}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{selectedPath.difficulty}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{selectedPath.estimatedHours}</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{selectedPath.title}</h1>
          <p className="text-sm sm:text-base text-[#AAB4CC] max-w-2xl leading-relaxed">
            {selectedPath.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#AAB4CC]">
            <span className="tabular-nums font-semibold text-[#F8FAFC]">
              {doneCount}/{selectedPath.lessons.length} lessons completed
            </span>
            <span aria-hidden="true">·</span>
            <span>Topics: {selectedPath.topics.join(', ')}</span>
          </div>
        </div>

        <div className="space-y-3">
          {selectedPath.lessons.map((lesson, idx) => {
            const done = profile?.completedLessons.includes(lesson.id);
            return (
              <button
                key={lesson.id}
                onClick={() => openLesson(lesson)}
                className="w-full rounded-2xl bg-[#151C35] border border-white/8 hover:border-[#8B5CF6]/45 p-5 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-display font-bold text-sm tabular-nums ${
                      done
                        ? 'bg-[#34D399]/18 text-[#34D399]'
                        : 'bg-[#10162B] text-[#C4B5FD] border border-white/10'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold text-[#F8FAFC]">
                      {lesson.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#AAB4CC] mt-0.5 line-clamp-2">
                      {lesson.summary}
                    </p>
                    <p className="text-xs text-[#AAB4CC] mt-2 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{lesson.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#34D399] font-semibold">+{lesson.xp} XP</span>
                      {done && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#34D399]">Completed</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#AAB4CC] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Learning Paths Catalog ---
  const tabs = [
    { id: 'all', label: 'All Paths' },
    { id: 'coding', label: 'Coding' },
    { id: 'cybersecurity', label: 'Cybersecurity' },
    { id: 'computer-science', label: 'Computer Science' },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Learning Centre</h1>
        <p className="text-sm text-[#AAB4CC]">
          Interactive lessons with clear explanations, code examples, concept checks, and scored quizzes.
        </p>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#10162B] border border-white/6 overflow-x-auto w-fit max-w-full">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubjectFilter(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer min-h-[36px] ${
              subjectFilter === tab.id
                ? 'bg-[#8B5CF6] text-white'
                : 'text-[#AAB4CC] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPaths.map((path) => {
          const meta = SUBJECT_META[path.subject];
          const done = path.lessons.filter((l) => profile?.completedLessons.includes(l.id)).length;
          const pct = Math.round((done / Math.max(1, path.lessons.length)) * 100);
          return (
            <button
              key={path.id}
              onClick={() => setSelectedPath(path)}
              className="rounded-2xl bg-[#151C35] border border-white/8 hover:border-[#8B5CF6]/45 p-6 text-left flex flex-col justify-between gap-5 transition-colors cursor-pointer"
            >
              <div className="space-y-2.5">
                <p className="text-xs text-[#AAB4CC]">
                  <span style={{ color: meta.accent }} className="font-semibold">
                    {meta.label}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{path.difficulty}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{path.estimatedHours}</span>
                </p>
                <h2 className="font-display text-xl font-bold text-[#F8FAFC]">{path.title}</h2>
                <p className="text-sm text-[#AAB4CC] leading-relaxed">{path.description}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#AAB4CC] tabular-nums">
                  <span>
                    {done}/{path.lessons.length} lessons completed
                  </span>
                  <span className="font-semibold text-[#F8FAFC]">{pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#080B1A] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#22D3EE]"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
