import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  BookOpen,
  Code2,
  Flame,
  Gamepad2,
  Home,
  LayoutDashboard,
  LogIn,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useEffect } from 'react';
import { AppView, AuraMode } from '../types/neon';
import { useNeonNest } from '../context/NeonNestContext';
import { APP_ICON_IMAGE } from '../data/guides';
import { GuideAvatar } from './GuideCard';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { CyberAtmosphere } from './CyberAtmosphere';
import { CompanionDock } from './CompanionDock';
import { QuickJumpModal } from './QuickJumpModal';

interface NavItem {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  section?: 'core' | 'bonus';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home, section: 'core' },
  { id: 'missions', label: 'Missions', shortLabel: 'Missions', icon: ShieldCheck, section: 'core' },
  { id: 'arcade', label: 'Cyber Arcade', shortLabel: 'Arcade', icon: Gamepad2, section: 'core' },
  { id: 'story', label: 'Neon Story', shortLabel: 'Story', icon: Sparkles, section: 'core' },
  { id: 'learn', label: 'Learn', shortLabel: 'Learn', icon: BookOpen, section: 'core' },
  { id: 'shop', label: 'Gear Shop', shortLabel: 'Shop', icon: ShoppingBag, section: 'core' },
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Stats', icon: LayoutDashboard, section: 'core' },
  { id: 'leaderboard', label: 'Leaderboard', shortLabel: 'Ranks', icon: Trophy, section: 'core' },
  { id: 'scores', label: 'Test Scores', shortLabel: 'Scores', icon: BarChart3, section: 'core' },
  { id: 'progress', label: 'My Progress', shortLabel: 'Progress', icon: Award, section: 'core' },
  { id: 'challenges', label: 'Quick Drills', shortLabel: 'Drills', icon: Zap, section: 'bonus' },
  { id: 'lab', label: 'Coding Lab', shortLabel: 'Lab', icon: Code2, section: 'bonus' },
  { id: 'battle', label: 'Code Battle', shortLabel: 'Battle', icon: Swords, section: 'bonus' },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', icon: User, section: 'core' },
];

const MOBILE_PRIMARY_TABS: AppView[] = ['home', 'missions', 'arcade', 'story'];

export const AppShell: React.FC<{
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onStartTrack: (subject?: string) => void;
  auraMode: AuraMode;
  onChangeAura: (mode: AuraMode) => void;
  coins?: number;
  agentRankName?: string;
  children: React.ReactNode;
}> = ({
  activeView,
  onNavigate,
  onStartTrack,
  auraMode,
  onChangeAura,
  coins = 20,
  agentRankName = 'Rookie Agent',
  children,
}) => {
  const { firebaseUser, profile, setAuthModalOpen, toasts, dismissToast, pushToast } = useNeonNest();
  const [moreOpen, setMoreOpen] = useState(false);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setJumpOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setJumpOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeView) || NAV_ITEMS[0];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleLogoTap = () => {
    const next = logoTaps + 1;
    setLogoTaps(next);
    if (next === 5) {
      setLogoTaps(0);
      pushToast('Sector 09 Unlocked', 'Vex says: Keep building, keep questioning, stay curious.', 'info');
      onChangeAura(auraMode === 'aura' ? 'subtle' : 'aura');
    } else {
      handleNav('home');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#080B1A] text-[#F8FAFC] relative">
      {/* Live Cyberpunk Rain, Vapor Motes & Subtle Glitch Layer */}
      <CyberAtmosphere auraMode={auraMode} />

      {/* Desktop App Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#10162B]/90 backdrop-blur-xl border-r border-[#8B5CF6]/20 z-30">
        <div className="px-4 h-16 flex items-center justify-between gap-2 border-b border-white/8 shrink-0">
          <button
            onClick={handleLogoTap}
            className="flex items-center gap-2.5 cursor-pointer text-left min-w-0"
          >
            <img
              src={APP_ICON_IMAGE}
              alt="Neon Nest emblem"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-[#22D3EE]/30 shrink-0"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap truncate">
              Neon Nest
            </span>
          </button>
          <button
            onClick={() => setJumpOpen(true)}
            aria-label="Quick jump (Ctrl+K)"
            title="Quick jump (Ctrl+K)"
            className="p-2 rounded-xl text-[#AAB4CC] hover:text-[#22D3EE] hover:bg-white/6 transition-colors cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.filter((i) => i.section !== 'bonus' && i.id !== 'profile').map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#8B5CF6]/22 text-[#F8FAFC] border border-[#22D3EE]/40 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                    : 'text-[#AAB4CC] hover:text-[#F8FAFC] hover:bg-white/6 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active
                      ? 'text-[#22D3EE]'
                      : item.id === 'missions'
                      ? 'text-[#34D399]'
                      : item.id === 'arcade'
                      ? 'text-[#A855F7]'
                      : item.id === 'story'
                      ? 'text-[#EC4899]'
                      : ''
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-white/8 space-y-1">
            <p className="px-3.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#AAB4CC]/70">
              Bonus Coding
            </p>
            {NAV_ITEMS.filter((i) => i.section === 'bonus').map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#8B5CF6]/22 text-[#F8FAFC] border border-[#22D3EE]/40'
                      : 'text-[#AAB4CC]/85 hover:text-[#F8FAFC] hover:bg-white/6 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#22D3EE]' : ''}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            {(() => {
              const profileItem = NAV_ITEMS.find((i) => i.id === 'profile')!;
              const Icon = profileItem.icon;
              const active = activeView === 'profile';
              return (
                <button
                  onClick={() => handleNav('profile')}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#8B5CF6]/22 text-[#F8FAFC] border border-[#22D3EE]/40'
                      : 'text-[#AAB4CC] hover:text-[#F8FAFC] hover:bg-white/6 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#22D3EE]' : ''}`} />
                  <span className="truncate">{profileItem.label}</span>
                </button>
              );
            })()}
          </div>
        </nav>

        <div className="p-4 border-t border-white/8 space-y-3">
          {/* Agent Rank & Coins Quick Line */}
          <button
            onClick={() => handleNav('shop')}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#080B1A] border border-white/8 hover:border-[#22D3EE]/35 transition-colors cursor-pointer text-left"
          >
            <span className="text-[11px] font-semibold text-[#C4B5FD] truncate">{agentRankName}</span>
            <span className="text-[11px] font-bold text-[#FBBF24] tabular-nums shrink-0">{coins} coins</span>
          </button>

          {/* Aura Mode Selector */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold text-[#AAB4CC] px-1">Atmosphere Aura</p>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#080B1A] border border-white/8">
              {(['aura', 'subtle', 'clean'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => onChangeAura(m)}
                  className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize cursor-pointer transition-colors ${
                    auraMode === m
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-[#AAB4CC] hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <PWAInstallButton />
          </div>

          {firebaseUser && profile ? (
            <button
              onClick={() => handleNav('profile')}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#151C35]/95 hover:bg-[#1a2342] border border-white/10 transition-colors text-left cursor-pointer"
            >
              <GuideAvatar guideId={profile.guideCharacter} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                  {profile.displayName}
                </p>
                <p className="text-xs text-[#AAB4CC] tabular-nums flex items-center gap-1.5">
                  <span>Lvl {profile.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{profile.xp} XP</span>
                  <span aria-hidden="true">·</span>
                  <Flame className="w-3 h-3 text-[#EC4899] inline" />
                  <span>{profile.streak}d</span>
                </p>
              </div>
            </button>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-full h-11 rounded-xl bg-[#8B5CF6] hover:bg-[#A855F7] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64 relative z-10">
        {/* Compact Mobile Top App Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-13 pt-safe bg-[#080B1A]/90 backdrop-blur-xl border-b border-[#8B5CF6]/20 px-4 flex items-center justify-between gap-3">
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <img
              src={APP_ICON_IMAGE}
              alt="Neon Nest"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover shrink-0 border border-[#22D3EE]/30"
            />
            <span className="font-display font-bold text-base text-[#F8FAFC] truncate">
              {activeView === 'home' ? 'Neon Nest' : activeNav.label}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            {firebaseUser && profile ? (
              <button
                onClick={() => handleNav('profile')}
                aria-label="Open profile"
                className="w-9 h-9 rounded-xl overflow-hidden border border-white/10 shrink-0 cursor-pointer"
              >
                <GuideAvatar guideId={profile.guideCharacter} size="sm" />
              </button>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="px-3 h-9 rounded-xl bg-[#8B5CF6] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Screen with smooth Framer Motion transition */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Primary mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#10162B]/95 backdrop-blur-xl border-t border-[#8B5CF6]/20 grid grid-cols-5 h-15 pb-safe"
      >
        {MOBILE_PRIMARY_TABS.map((viewId) => {
          const item = NAV_ITEMS.find((n) => n.id === viewId)!;
          const Icon = item.icon;
          const active = activeView === viewId;
          return (
            <button
              key={viewId}
              onClick={() => handleNav(viewId)}
              className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-[#22D3EE]' : 'text-[#AAB4CC]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          onClick={() => setMoreOpen(true)}
          className={`flex flex-col items-center justify-center min-h-[44px] gap-0.5 transition-colors cursor-pointer ${
            !MOBILE_PRIMARY_TABS.includes(activeView) ? 'text-[#22D3EE]' : 'text-[#AAB4CC]'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[11px] font-semibold leading-none">More</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet Drawer */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#151C35] border-t border-[#8B5CF6]/30 px-5 pt-3 pb-8 space-y-5 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-white/20 mx-auto" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold">Neon Nest 2.0 Menu</h2>
              <button
                onClick={() => setMoreOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-xl text-[#AAB4CC] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.filter((i) => !MOBILE_PRIMARY_TABS.includes(i.id)).map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl text-left border min-h-[52px] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#8B5CF6]/20 border-[#22D3EE]/40 text-white'
                        : 'bg-[#10162B] border-white/8 text-[#AAB4CC]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#22D3EE]' : ''}`} />
                    <span className="text-sm font-semibold truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-2 border-t border-white/8">
              <p className="text-xs font-semibold text-[#AAB4CC]">Atmosphere Aura</p>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#080B1A] border border-white/8">
                {(['aura', 'subtle', 'clean'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => onChangeAura(m)}
                    className={`py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      auraMode === m ? 'bg-[#8B5CF6] text-white' : 'text-[#AAB4CC]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed top-16 lg:top-5 right-4 z-50 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-2xl px-4 py-3 border shadow-xl backdrop-blur-md flex items-start justify-between gap-3 ${
              t.tone === 'warning'
                ? 'bg-[#151C35]/95 border-[#EC4899]/45'
                : t.tone === 'info'
                ? 'bg-[#151C35]/95 border-[#22D3EE]/40'
                : 'bg-[#151C35]/95 border-[#34D399]/40'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F8FAFC]">{t.title}</p>
              {t.detail && <p className="text-xs text-[#AAB4CC] mt-0.5">{t.detail}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="text-[#AAB4CC] hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <CompanionDock activeView={activeView} onNavigate={handleNav} />
      <QuickJumpModal
        open={jumpOpen}
        onClose={() => setJumpOpen(false)}
        onNavigate={handleNav}
        onStartTrack={onStartTrack}
        auraMode={auraMode}
        onChangeAura={onChangeAura}
      />
      <OfflineIndicator />
    </div>
  );
};
