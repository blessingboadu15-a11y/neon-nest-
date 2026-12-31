import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, RefreshCw, Sparkles, X } from 'lucide-react';
import { AppView } from '../types/neon';
import { CONTEXT_COMPANION_TIPS, GUIDE_CHARACTERS, VEX_IMAGE } from '../data/guides';
import { useNeonNest } from '../context/NeonNestContext';

export const CompanionDock: React.FC<{
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}> = ({ activeView, onNavigate }) => {
  const { profile } = useNeonNest();
  const [open, setOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [mood, setMood] = useState<'tip' | 'cheer' | 'focus'>('tip');

  const contextTip = CONTEXT_COMPANION_TIPS[activeView] || CONTEXT_COMPANION_TIPS.home;
  const preferredId = profile?.guideCharacter;
  const activeSpeaker =
    contextTip.speaker === 'vex'
      ? 'vex'
      : preferredId || contextTip.speaker;

  useEffect(() => {
    setTipIndex(0);
    setMood('tip');
  }, [activeView]);

  const speakerName = activeSpeaker === 'vex' ? 'Vex' : GUIDE_CHARACTERS[activeSpeaker].name;
  const speakerRole =
    activeSpeaker === 'vex' ? 'Signal Courier' : GUIDE_CHARACTERS[activeSpeaker].role;
  const speakerAccent =
    activeSpeaker === 'vex' ? '#EC4899' : GUIDE_CHARACTERS[activeSpeaker].accent;
  const speakerImg =
    activeSpeaker === 'vex' ? VEX_IMAGE : GUIDE_CHARACTERS[activeSpeaker].image;

  const currentMessage =
    mood === 'cheer'
      ? `You are doing awesome! Keep pushing forward — every bug solved makes you sharper.`
      : mood === 'focus'
      ? `Deep focus mode: pause, read the prompt twice, and test one small idea at a time.`
      : contextTip.lines[tipIndex % contextTip.lines.length];

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="w-72 sm:w-80 rounded-2xl bg-[#10162B]/96 backdrop-blur-xl border border-[#8B5CF6]/35 shadow-2xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={speakerImg}
                  alt={speakerName}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-xl object-cover object-top border border-white/15 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#F8FAFC] truncate">
                    {speakerName}
                  </p>
                  <p className="text-[11px] font-semibold truncate" style={{ color: speakerAccent }}>
                    {speakerRole}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close companion guide"
                className="p-1.5 rounded-lg text-[#AAB4CC] hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#F8FAFC]/90 leading-relaxed min-h-[3.2rem]">
              {currentMessage}
            </p>

            {/* Interactive Companion Mood & Hint Actions */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/8">
              <div className="flex items-center gap-1">
                {(['tip', 'focus', 'cheer'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setMood(m);
                      if (m === 'tip') {
                        setTipIndex((i) => (i + 1) % contextTip.lines.length);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                      mood === m
                        ? 'bg-[#8B5CF6]/30 text-[#F8FAFC] border border-[#8B5CF6]/50'
                        : 'text-[#AAB4CC] hover:text-white'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  setMood('tip');
                  setTipIndex((i) => (i + 1) % contextTip.lines.length);
                }}
                aria-label="Next companion tip"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#22D3EE] hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Next</span>
              </button>
            </div>

            {activeView !== 'story' && (
              <button
                onClick={() => {
                  setOpen(false);
                  onNavigate('story');
                }}
                className="w-full h-8 rounded-xl bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-[#C4B5FD] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-[#EC4899]" />
                <span>Jump to Signal Zero Story</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Hide companion guide' : `Ask ${speakerName} for guidance`}
        className="group h-12 px-3 rounded-full bg-[#151C35]/95 hover:bg-[#1e274b] border border-[#22D3EE]/35 shadow-xl backdrop-blur-md flex items-center gap-2.5 cursor-pointer transition-transform active:scale-95"
      >
        <img
          src={speakerImg}
          alt={speakerName}
          referrerPolicy="no-referrer"
          className="w-8 h-8 rounded-full object-cover object-top border border-white/15"
        />
        <span className="hidden sm:inline text-xs font-semibold text-[#F8FAFC] pr-1">
          {open ? 'Hide' : `${speakerName}`}
        </span>
        {!open && <MessageSquare className="w-3.5 h-3.5 text-[#22D3EE] sm:hidden mr-1" />}
      </button>
    </div>
  );
};
