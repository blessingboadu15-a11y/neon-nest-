import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AppView, AuraMode } from '../types/neon';
import { BATTLE_ARENAS, CHALLENGES, LEARNING_PATHS } from '../data/curriculum';

interface QuickJumpItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  action: () => void;
}

export const QuickJumpModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onStartTrack: (subject?: string) => void;
  auraMode: AuraMode;
  onChangeAura: (mode: AuraMode) => void;
}> = ({ open, onClose, onNavigate, onStartTrack, auraMode, onChangeAura }) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const items = useMemo<QuickJumpItem[]>(() => {
    const go = (v: AppView) => () => {
      onNavigate(v);
      onClose();
    };
    const core: QuickJumpItem[] = [
      { id: 'v-home', title: 'Home', subtitle: 'Neon Nest cybersecurity hub & hero', category: 'App', action: go('home') },
      { id: 'v-missions', title: 'Cybersecurity Missions', subtitle: '10 interactive SHS safety missions (CyberQuest)', category: 'Cyber', action: go('missions') },
      { id: 'v-arcade', title: 'Cyber Arcade', subtitle: 'Spot the Threat, Escape, Riddles & Quiz Arena', category: 'Cyber', action: go('arcade') },
      { id: 'v-shop', title: 'Agent Gear Shop', subtitle: 'Spend Coins on agent gear & outfits', category: 'Rewards', action: go('shop') },
      { id: 'v-story', title: 'Neon Story: Signal Zero', subtitle: 'Branching cyberpunk story with Vex', category: 'Story', action: go('story') },
      { id: 'v-learn', title: 'Learning Centre', subtitle: 'Cybersecurity first, plus CS, Python & Web', category: 'Learn', action: go('learn') },
      { id: 'v-dash', title: 'Dashboard', subtitle: 'Personal XP, Agent Rank, streaks & activity', category: 'App', action: go('dashboard') },
      { id: 'v-chal', title: 'Quick Drills', subtitle: 'Daily & weekly sprints with combos', category: 'Practice', action: go('challenges') },
      { id: 'v-lab', title: 'Coding Lab (Bonus)', subtitle: 'Sandboxed JS runner & HTML live preview', category: 'Bonus', action: go('lab') },
      { id: 'v-battle', title: 'Code Battle (Bonus)', subtitle: 'Standard, Speed Blitz & Hardcore modes', category: 'Bonus', action: go('battle') },
      { id: 'v-rank', title: 'Leaderboard', subtitle: 'Live real-player rankings', category: 'Compete', action: go('leaderboard') },
      { id: 'v-scores', title: 'Test Scores', subtitle: 'Charts & full answer reviews', category: 'Progress', action: go('scores') },
      { id: 'v-prog', title: 'My Progress & Badges', subtitle: 'Shareable achievements & mastery', category: 'Progress', action: go('progress') },
      { id: 'v-prof', title: 'Profile & Privacy Settings', subtitle: 'Display name, guide & leaderboard opt-in', category: 'Settings', action: go('profile') },
      {
        id: 'aura-cycle',
        title: `Switch Atmosphere Aura (now: ${auraMode})`,
        subtitle: 'Toggle High Aura, Subtle, or Clean mode',
        category: 'Theme',
        action: () => {
          const next: AuraMode = auraMode === 'aura' ? 'subtle' : auraMode === 'subtle' ? 'clean' : 'aura';
          onChangeAura(next);
          onClose();
        },
      },
    ];

    const pathItems: QuickJumpItem[] = LEARNING_PATHS.map((p) => ({
      id: `p-${p.id}`,
      title: p.title,
      subtitle: `${p.difficulty} · ${p.lessons.length} lessons`,
      category: 'Learning Path',
      action: () => {
        onStartTrack(p.subject);
        onClose();
      },
    }));

    const challengeItems: QuickJumpItem[] = CHALLENGES.map((c) => ({
      id: `c-${c.id}`,
      title: c.title,
      subtitle: `${c.cadence} · +${c.xp} XP`,
      category: 'Challenge',
      action: go('challenges'),
    }));

    const battleItems: QuickJumpItem[] = BATTLE_ARENAS.map((b) => ({
      id: `b-${b.id}`,
      title: b.title,
      subtitle: `${b.difficulty} · +${b.points} pts`,
      category: 'Code Battle',
      action: go('battle'),
    }));

    return [...core, ...pathItems, ...challengeItems, ...battleItems];
  }, [auraMode, onChangeAura, onClose, onNavigate, onStartTrack]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 10);
    return items
      .filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.subtitle.toLowerCase().includes(q) ||
          it.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [items, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-[#10162B] border border-[#8B5CF6]/40 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center gap-3">
          <Search className="w-4 h-4 text-[#22D3EE] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a lesson, battle, story, or setting..."
            className="flex-1 bg-transparent text-sm text-[#F8FAFC] placeholder:text-[#AAB4CC] focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close quick jump"
            className="p-1 rounded-lg text-[#AAB4CC] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto divide-y divide-white/6">
          {filtered.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#AAB4CC]">No matching destinations found.</p>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                onClick={item.action}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">{item.title}</p>
                  <p className="text-xs text-[#AAB4CC] truncate">
                    {item.category} · {item.subtitle}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#C4B5FD] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
