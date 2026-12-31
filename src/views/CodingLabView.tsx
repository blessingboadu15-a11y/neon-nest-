import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Lightbulb, Play, RotateCcw, Save } from 'lucide-react';
import { LAB_EXERCISES } from '../data/curriculum';
import { LabExercise } from '../types/neon';
import { runJavaScriptInSandbox } from '../lib/sandbox';
import { useNeonNest } from '../context/NeonNestContext';

export const CodingLabView: React.FC = () => {
  const { labDrafts, saveLabDraft } = useNeonNest();
  const [selectedId, setSelectedId] = useState<string>(LAB_EXERCISES[0].id);
  const exercise: LabExercise =
    LAB_EXERCISES.find((e) => e.id === selectedId) || LAB_EXERCISES[0];

  const [code, setCode] = useState(exercise.starterCode);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const [runError, setRunError] = useState<string | null>(null);
  const [checkStatus, setCheckStatus] = useState<'idle' | 'passed' | 'failed'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [htmlPreview, setHtmlPreview] = useState<string>('');
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const saved = labDrafts[exercise.id];
    setCode(saved ? saved.code : exercise.starterCode);
    setConsoleOutput([]);
    setRunError(null);
    setCheckStatus(saved?.completed ? 'passed' : 'idle');
    setShowHint(false);
    setHtmlPreview(exercise.language === 'html' ? (saved ? saved.code : exercise.starterCode) : '');
  }, [exercise, labDrafts]);

  const handleRun = async () => {
    setRunning(true);
    setRunError(null);
    setConsoleOutput([]);

    if (exercise.language === 'javascript') {
      const result = await runJavaScriptInSandbox(code, {
        testFnSource: exercise.testFnSource,
      });
      setConsoleOutput(
        result.logs.length > 0 ? result.logs : ['(Program ran with no console output)']
      );
      if (result.error) {
        setRunError(result.error);
        setCheckStatus('failed');
      } else if (result.passedTest) {
        setCheckStatus('passed');
        await saveLabDraft({
          exerciseId: exercise.id,
          language: exercise.language,
          code,
          completed: true,
          xpIfFirstComplete: exercise.xp,
          title: exercise.title,
          subject: exercise.category === 'Cybersecurity' ? 'cybersecurity' : 'coding',
        });
      } else {
        setCheckStatus('failed');
      }
    } else if (exercise.language === 'html') {
      setHtmlPreview(code);
      const patterns = exercise.requiredPatterns || [];
      const missing = patterns.filter((p) => !code.toLowerCase().includes(p.toLowerCase()));
      if (missing.length === 0) {
        setConsoleOutput(['Preview updated inside sandbox. All required HTML elements found!']);
        setCheckStatus('passed');
        await saveLabDraft({
          exerciseId: exercise.id,
          language: exercise.language,
          code,
          completed: true,
          xpIfFirstComplete: exercise.xp,
          title: exercise.title,
          subject: 'coding',
        });
      } else {
        setConsoleOutput([`Preview updated. Missing expected tags: ${missing.join(', ')}`]);
        setCheckStatus('failed');
      }
    } else {
      // Honest guided structural check for Python & C++ (no unsafe server exec)
      const patterns = exercise.requiredPatterns || [];
      const missing = patterns.filter((p) => !code.includes(p));
      if (missing.length === 0) {
        setConsoleOutput([
          `Guided check passed (${exercise.language.toUpperCase()} structural mode).`,
          `Expected output:\n${exercise.exampleOutput}`,
        ]);
        setCheckStatus('passed');
        await saveLabDraft({
          exerciseId: exercise.id,
          language: exercise.language,
          code,
          completed: true,
          xpIfFirstComplete: exercise.xp,
          title: exercise.title,
          subject: 'coding',
        });
      } else {
        setConsoleOutput([
          `Guided check needs a few more pieces: ${missing.join(', ')}`,
          'Note: Python and C++ use a client-side guided check editor — no remote server execution is performed.',
        ]);
        setCheckStatus('failed');
      }
    }

    setRunning(false);
  };

  const handleSaveDraft = async () => {
    await saveLabDraft({
      exerciseId: exercise.id,
      language: exercise.language,
      code,
      completed: checkStatus === 'passed',
    });
  };

  const isGuided = exercise.language === 'python' || exercise.language === 'cpp';

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold">Coding Lab</h1>
        <p className="text-sm text-[#AAB4CC]">
          Practice coding with a safe sandboxed JavaScript runner, live HTML/CSS preview, and guided Python &amp; C++ editors.
        </p>
      </div>

      {/* Exercise Picker */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {LAB_EXERCISES.map((ex) => {
          const active = ex.id === exercise.id;
          const done = labDrafts[ex.id]?.completed;
          return (
            <button
              key={ex.id}
              onClick={() => setSelectedId(ex.id)}
              className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 min-h-[42px] ${
                active
                  ? 'bg-[#8B5CF6]/20 border-[#8B5CF6]/50 text-[#F8FAFC]'
                  : 'bg-[#151C35] border-white/8 text-[#AAB4CC] hover:text-white'
              }`}
            >
              {done && <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" />}
              <span className="text-xs font-semibold">{ex.title}</span>
              <span className="text-[11px] uppercase opacity-70">{ex.language}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Instructions Deck */}
        <section className="lg:col-span-4 rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-4">
          <div>
            <p className="text-xs text-[#AAB4CC]">
              <span>{exercise.category}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{exercise.difficulty}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span className="text-[#34D399] font-semibold">+{exercise.xp} XP</span>
            </p>
            <h2 className="font-display text-xl font-bold mt-1">{exercise.title}</h2>
            <p className="text-sm text-[#AAB4CC] mt-2 leading-relaxed">{exercise.description}</p>
          </div>

          {isGuided && (
            <div className="rounded-xl bg-[#22D3EE]/10 border border-[#22D3EE]/25 p-3 flex items-start gap-2.5 text-xs text-[#F8FAFC]">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <span>
                Guided Demo Editor: verifies code structure in your browser rather than compiling on a remote server.
              </span>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#F8FAFC]">Task Steps</h3>
            <ul className="space-y-1.5 text-xs text-[#AAB4CC] leading-relaxed list-disc list-inside">
              {exercise.instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-1">
            <h3 className="text-xs font-semibold text-[#F8FAFC]">Example Output</h3>
            <pre className="rounded-xl bg-[#080B1A] border border-white/6 p-3 text-xs font-mono text-[#C4B5FD] overflow-x-auto whitespace-pre-wrap">
              {exercise.exampleOutput}
            </pre>
          </div>

          <button
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{showHint ? 'Hide hint' : 'Need a hint?'}</span>
          </button>
          {showHint && (
            <p className="text-xs text-[#AAB4CC] leading-relaxed bg-[#10162B] rounded-xl p-3 border border-white/6">
              {exercise.solutionHint}
            </p>
          )}
        </section>

        {/* Code Editor & Output */}
        <section className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl bg-[#10162B] border border-white/10 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/8 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-mono text-[#AAB4CC]">
                editor.{exercise.language === 'cpp' ? 'cpp' : exercise.language === 'python' ? 'py' : exercise.language === 'html' ? 'html' : 'js'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    setCode(exercise.starterCode);
                    setConsoleOutput([]);
                    setRunError(null);
                  }}
                  className="h-9 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#AAB4CC] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  onClick={handleSaveDraft}
                  className="h-9 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#AAB4CC] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  disabled={running}
                  onClick={handleRun}
                  className="h-9 px-4 rounded-lg bg-[#22D3EE] hover:bg-[#38BDF8] text-[#080B1A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{running ? 'Running...' : exercise.language === 'html' ? 'Run Preview' : isGuided ? 'Check Code' : 'Run Code'}</span>
                </button>
              </div>
            </div>

            <textarea
              aria-label="Code editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-72 sm:h-80 bg-[#080B1A] text-[#F8FAFC] font-mono text-xs sm:text-sm p-4 leading-relaxed focus:outline-none resize-y"
            />
          </div>

          {/* Output / Live Preview */}
          <div className="rounded-2xl bg-[#151C35] border border-white/8 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-white/6 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#AAB4CC]">
                {exercise.language === 'html' ? 'Live Sandbox Preview' : 'Console Output'}
              </span>
              {checkStatus === 'passed' && (
                <span className="text-xs font-semibold text-[#34D399]">All checks passed</span>
              )}
              {checkStatus === 'failed' && (
                <span className="text-xs font-semibold text-[#EC4899]">Needs adjustment</span>
              )}
            </div>

            {exercise.language === 'html' ? (
              <div className="space-y-2 p-3">
                <iframe
                  title="HTML CSS Live Preview"
                  sandbox="allow-scripts"
                  srcDoc={htmlPreview}
                  className="w-full h-64 rounded-xl bg-[#080B1A] border border-white/10"
                />
                {consoleOutput.length > 0 && (
                  <p className="text-xs text-[#AAB4CC] px-1">{consoleOutput.join(' ')}</p>
                )}
              </div>
            ) : (
              <div className="p-4 font-mono text-xs sm:text-sm space-y-1.5 min-h-[104px] bg-[#080B1A]/70">
                {runError && <p className="text-[#EC4899]">Error: {runError}</p>}
                {consoleOutput.length === 0 && !runError ? (
                  <p className="text-[#AAB4CC]">Press Run to see output and check your solution.</p>
                ) : (
                  consoleOutput.map((line, i) => (
                    <pre key={i} className="whitespace-pre-wrap text-[#F8FAFC]">
                      {line}
                    </pre>
                  ))
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
