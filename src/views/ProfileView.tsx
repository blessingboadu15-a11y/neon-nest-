import React, { useEffect, useState } from 'react';
import { LogIn, LogOut, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { useNeonNest } from '../context/NeonNestContext';
import { GUIDE_CHARACTERS } from '../data/guides';
import { GuideId } from '../types/neon';
import { GuideAvatar } from '../components/GuideCard';
import { PWAInstallButton } from '../components/PWAInstallButton';

export const ProfileView: React.FC = () => {
  const {
    firebaseUser,
    profile,
    setAuthModalOpen,
    updatePreferences,
    signOutUser,
    deleteUserAccountData,
  } = useNeonNest();

  const [displayName, setDisplayName] = useState('');
  const [guide, setGuide] = useState<GuideId>('nova');
  const [focus, setFocus] = useState<'all' | 'coding' | 'cybersecurity' | 'computer-science'>('all');
  const [dailyGoal, setDailyGoal] = useState(20);
  const [publicBoard, setPublicBoard] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setGuide(profile.guideCharacter);
      setFocus(profile.learningFocus);
      setDailyGoal(profile.dailyGoalMinutes);
      setPublicBoard(profile.privacyPublicLeaderboard);
      setNotifications(profile.notificationsEnabled);
    }
  }, [profile]);

  if (!firebaseUser || !profile) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="font-display text-3xl font-bold">Profile &amp; App Settings</h1>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Install Neon Nest on your device or sign in to personalize your profile and privacy settings.
          </p>
        </div>

        <div className="rounded-3xl bg-[#151C35] border border-white/10 p-7 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold">Sign in to your account</h2>
            <p className="text-sm text-[#AAB4CC] leading-relaxed">
              Manage your display name, choose your favorite guide companion, set your daily learning target, and control leaderboard privacy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setAuthModalOpen(true)}
              className="h-11 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Continue with Google</span>
            </button>
            <PWAInstallButton />
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updatePreferences({
      displayName,
      guideCharacter: guide,
      learningFocus: focus,
      dailyGoalMinutes: dailyGoal,
      privacyPublicLeaderboard: publicBoard,
      notificationsEnabled: notifications,
    });
    setSaving(false);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Profile &amp; Settings</h1>
          <p className="text-sm text-[#AAB4CC] mt-1">
            Personalize your Neon Nest experience and control what others see on the leaderboard.
          </p>
        </div>
        <button
          onClick={signOutUser}
          className="h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#F8FAFC] inline-flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* App Install Banner */}
      <div className="rounded-2xl bg-[#10162B] border border-[#22D3EE]/20 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#F8FAFC]">Install Neon Nest App</h2>
          <p className="text-xs text-[#AAB4CC] mt-0.5">
            Add Neon Nest to your home screen for standalone app launch and offline lessons.
          </p>
        </div>
        <PWAInstallButton />
      </div>

      <form onSubmit={handleSave} className="rounded-3xl bg-[#151C35] border border-white/8 p-6 sm:p-7 space-y-6">
        {/* Display Name & Private Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#F8FAFC]">Display Name</span>
            <input
              type="text"
              required
              maxLength={50}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full h-11 rounded-xl bg-[#080B1A] border border-white/10 px-3.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#22D3EE]"
            />
          </label>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#F8FAFC]">Email (Private)</span>
            <div className="h-11 rounded-xl bg-[#080B1A]/60 border border-white/6 px-3.5 flex items-center text-sm text-[#AAB4CC] truncate">
              {profile.email}
            </div>
          </div>
        </div>

        {/* Choose Companion Guide */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold text-[#F8FAFC] block">Guide Companion</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['nova', 'cipher', 'pixel'] as const).map((id) => {
              const g = GUIDE_CHARACTERS[id];
              const selected = guide === id;
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => setGuide(id)}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#8B5CF6]/18 border-[#8B5CF6]/60'
                      : 'bg-[#10162B] border-white/8 hover:border-white/20'
                  }`}
                >
                  <GuideAvatar guideId={id} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F8FAFC]">{g.name}</p>
                    <p className="text-[11px] text-[#AAB4CC] truncate">{g.role}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Learning Preferences */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#F8FAFC]">Primary Focus</span>
            <select
              value={focus}
              onChange={(e) =>
                setFocus(e.target.value as 'all' | 'coding' | 'cybersecurity' | 'computer-science')
              }
              className="w-full h-11 rounded-xl bg-[#080B1A] border border-white/10 px-3.5 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#22D3EE]"
            >
              <option value="all">All Subjects</option>
              <option value="coding">Programming &amp; Coding</option>
              <option value="cybersecurity">Cybersecurity</option>
              <option value="computer-science">Computer Science</option>
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-[#F8FAFC] tabular-nums">
              Daily Goal: {dailyGoal} min
            </span>
            <input
              type="range"
              min={5}
              max={120}
              step={5}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full accent-[#22D3EE] mt-2"
            />
          </label>
        </div>

        {/* Privacy & Notification Toggles */}
        <div className="space-y-3 pt-2 border-t border-white/8">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">Show on Public Leaderboard</p>
              <p className="text-xs text-[#AAB4CC]">
                Only your display name, guide avatar, XP, and level are shown — never your email.
              </p>
            </div>
            <input
              type="checkbox"
              checked={publicBoard}
              onChange={(e) => setPublicBoard(e.target.checked)}
              className="w-5 h-5 accent-[#8B5CF6] rounded cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">In-App Streak Reminders</p>
              <p className="text-xs text-[#AAB4CC]">
                Receive friendly prompts inside Neon Nest to keep your streak going.
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
              className="w-5 h-5 accent-[#22D3EE] rounded cursor-pointer shrink-0"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="h-12 px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
        </button>
      </form>

      {/* Account Security & Data Controls */}
      <section className="rounded-2xl bg-[#151C35] border border-white/8 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold">Password &amp; Account Security</h2>
            <p className="text-xs text-[#AAB4CC] leading-relaxed">
              Your account is protected through Google Sign-In. Manage your password and two-step verification directly inside your Google Account security settings.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-white/6 flex flex-wrap items-center justify-between gap-3">
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="text-xs font-semibold text-[#EC4899] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove my profile from leaderboard &amp; sign out</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="text-[#F8FAFC]">Remove your profile record?</span>
              <button
                onClick={deleteUserAccountData}
                className="px-3 py-1.5 rounded-lg bg-[#EC4899] text-white font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
