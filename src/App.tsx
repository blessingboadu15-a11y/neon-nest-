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
import { MissionsView } from './views/MissionsView';
import { CyberArcadeView } from './views/CyberArcadeView';
import { ShopView } from './views/ShopView';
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
import { useCyberGameState } from './hooks/useCyberArcadeState';
import { useNeonNest } from './context/NeonNestContext';
import { getAgentRank } from './data/missionsData';

function NeonNestRouter() {
  const { profile } = useNeonNest();
  const cyberGame = useCyberGameState();
  const [view, setView] = useState<AppView>('home');
  const [learnSubject, setLearnSubject] = useState<string>('cybersecurity');
  const [auraMode, setAuraMode] = useState<AuraMode>('aura');

  const totalXp = (profile?.xp ?? 0) + cyberGame.state.localXp;
  const agentRank = getAgentRank(totalXp);

  const handleStartTrack = (subject?: string) => {
    setLearnSubject(subject || 'cybersecurity');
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
      coins={cyberGame.state.coins}
      agentRankName={agentRank.current.name}
    >
      {view === 'home' && (
        <HomeView
          auraMode={auraMode}
          gameState={cyberGame.state}
          onNavigate={setView}
          onStartTrack={handleStartTrack}
        />
      )}
      {view === 'missions' && (
        <MissionsView
          gameState={cyberGame.state}
          onCompleteMission={cyberGame.recordMissionComplete}
        />
      )}
      {view === 'arcade' && (
        <CyberArcadeView
          gameState={cyberGame.state}
          onCompleteArcade={cyberGame.recordArcadeComplete}
        />
      )}
      {view === 'shop' && (
        <ShopView
          gameState={cyberGame.state}
          onBuyOrEquip={cyberGame.buyOrEquipGear}
        />
      )}
      {view === 'story' && (
        <CyberStoryView
          auraMode={auraMode}
          onChangeAura={setAuraMode}
          onNavigate={setView}
        />
      )}
      {view === 'dashboard' && (
        <DashboardView gameState={cyberGame.state} onNavigate={setView} />
      )}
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
