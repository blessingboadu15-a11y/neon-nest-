import React from 'react';
import { X, ShieldCheck, LogIn } from 'lucide-react';
import { useNeonNest } from '../context/NeonNestContext';
import { APP_ICON_IMAGE } from '../data/guides';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, signInWithGoogle, authError } = useNeonNest();

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={() => setAuthModalOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-[#151C35] border border-white/10 p-6 sm:p-7 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={APP_ICON_IMAGE}
              alt="Neon Nest"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-2xl object-cover border border-white/10"
            />
            <div>
              <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Join Neon Nest</h2>
              <p className="text-xs text-[#AAB4CC]">Sign in or create your learner account</p>
            </div>
          </div>
          <button
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close sign in dialog"
            className="p-2 rounded-xl text-[#AAB4CC] hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#AAB4CC] leading-relaxed">
          Save your lesson progress, XP, streaks, test scores, Coding Lab drafts, and Code Battle results across your devices. Your email stays strictly private.
        </p>

        {authError && (
          <div className="rounded-xl bg-[#EC4899]/12 border border-[#EC4899]/30 p-3 text-xs text-[#F8FAFC]">
            {authError}
          </div>
        )}

        <button
          onClick={signInWithGoogle}
          className="w-full h-12 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Continue with Google</span>
        </button>

        <div className="flex items-start gap-2.5 text-xs text-[#AAB4CC] pt-1">
          <ShieldCheck className="w-4 h-4 text-[#34D399] shrink-0 mt-0.5" />
          <span>
            Secure sign-in powered by Google. Password recovery and two-step verification are managed directly by your Google account — Neon Nest never sees or stores your password.
          </span>
        </div>
      </div>
    </div>
  );
};
