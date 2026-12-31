/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppView, AuraMode } from './types/neon';
import { ErrorBoundary } from './components/ErrorBoundary';
import { NeonNestProvider } from './context/NeonNestContext';
import { AppShell } from './components/AppShell';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './views/HomeView';
import { CyberStoryView } from './views/CyberStoryView';
import { DashboardView } from './views/DashboardView';
import { LearnView } from './views/LearnView';
import { CodingLabView } from './views/CodingLabView';
import { ChallengesView } from './views/ChallengesView';
import { CodeBattleView } from './views/CodeBattleView';
import { LeaderboardView } from './views/LeaderboardView';
import { TestScoresView } from './views/TestScoresView';
import { ProgressView } from './views/ProgressView';
import { ProfileView } from './views/ProfileView';

function NeonNestRouter() {
  const [view, setView] = useState<AppView>('home');
  const [learnSubject, setLearnSubject] = useState<string>('all');
  const [auraMode, setAuraMode] = useState<AuraMode>('aura');

  const handleStartTrack = (subject?: string) => {
    setLearnSubject(subject || 'all');
    setView('learn');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <AppShell
      activeView={view}
      onNavigate={setView}
      onStartTrack={handleStartTrack}
      auraMode={auraMode}
      onChangeAura={setAuraMode}
    >
      {view === 'home' && (
        <HomeView auraMode={auraMode} onNavigate={setView} onStartTrack={handleStartTrack} />
      )}
      {view === 'story' && (
        <CyberStoryView
          auraMode={auraMode}
          onChangeAura={setAuraMode}
          onNavigate={setView}
        />
      )}
      {view === 'dashboard' && <DashboardView onNavigate={setView} />}
      {view === 'learn' && (
        <LearnView
          key={learnSubject}
          initialSubject={learnSubject}
          onOpenLab={() => setView('lab')}
        />
      )}
      {view === 'lab' && <CodingLabView />}
      {view === 'challenges' && <ChallengesView />}
      {view === 'battle' && <CodeBattleView />}
      {view === 'leaderboard' && <LeaderboardView onNavigate={setView} />}
      {view === 'scores' && <TestScoresView />}
      {view === 'progress' && <ProgressView />}
      {view === 'profile' && <ProfileView />}
      <AuthModal />
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NeonNestProvider>
        <NeonNestRouter />
      </NeonNestProvider>
    </ErrorBoundary>
  );
}
