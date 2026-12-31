import { useCallback, useEffect, useState } from 'react';
import { AGENT_SHOP_ITEMS } from '../data/missionsData';

const STORAGE_KEY = 'neon-nest-cyber-missions-v1';

export interface CyberGameState {
  coins: number;
  localXp: number;
  completedMissions: number[];
  unlockedMission: number;
  completedArcade: string[];
  ownedGear: string[];
  equippedGear: string;
}

const DEFAULT_STATE: CyberGameState = {
  coins: 20,
  localXp: 0,
  completedMissions: [],
  unlockedMission: 1,
  completedArcade: [],
  ownedGear: ['cadet-badge'],
  equippedGear: 'cadet-badge',
};

function loadState(): CyberGameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;
    return {
      coins: Number.isFinite(parsed.coins) ? Math.max(0, parsed.coins) : 20,
      localXp: Number.isFinite(parsed.localXp) ? Math.max(0, parsed.localXp) : 0,
      completedMissions: Array.isArray(parsed.completedMissions)
        ? parsed.completedMissions.filter((n: unknown) => typeof n === 'number')
        : [],
      unlockedMission: Number.isInteger(parsed.unlockedMission)
        ? Math.min(10, Math.max(1, parsed.unlockedMission))
        : 1,
      completedArcade: Array.isArray(parsed.completedArcade)
        ? parsed.completedArcade.filter((s: unknown) => typeof s === 'string')
        : [],
      ownedGear: Array.isArray(parsed.ownedGear)
        ? Array.from(new Set(['cadet-badge', ...parsed.ownedGear.filter((id: string) => AGENT_SHOP_ITEMS.some((i) => i.id === id))]))
        : ['cadet-badge'],
      equippedGear:
        AGENT_SHOP_ITEMS.some((i) => i.id === parsed.equippedGear)
          ? parsed.equippedGear
          : 'cadet-badge',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useCyberGameState() {
  const [state, setState] = useState<CyberGameState>(() => loadState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const recordMissionComplete = useCallback((missionId: number, xp: number, coins: number) => {
    setState((prev) => {
      const firstTime = !prev.completedMissions.includes(missionId);
      const nextCompleted = firstTime
        ? [...prev.completedMissions, missionId].sort((a, b) => a - b)
        : prev.completedMissions;
      const nextUnlocked = Math.min(10, Math.max(prev.unlockedMission, missionId + 1));
      return {
        ...prev,
        coins: prev.coins + (firstTime ? coins : Math.round(coins * 0.25)),
        localXp: prev.localXp + (firstTime ? xp : Math.round(xp * 0.25)),
        completedMissions: nextCompleted,
        unlockedMission: nextUnlocked,
      };
    });
  }, []);

  const recordArcadeComplete = useCallback((modeId: string, xp: number, coins: number) => {
    setState((prev) => {
      const firstTime = !prev.completedArcade.includes(modeId);
      return {
        ...prev,
        coins: prev.coins + (firstTime ? coins : Math.round(coins * 0.3)),
        localXp: prev.localXp + (firstTime ? xp : Math.round(xp * 0.3)),
        completedArcade: firstTime ? [...prev.completedArcade, modeId] : prev.completedArcade,
      };
    });
  }, []);

  const buyOrEquipGear = useCallback((itemId: string): 'bought' | 'equipped' | 'insufficient' => {
    const item = AGENT_SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return 'insufficient';
    let result: 'bought' | 'equipped' | 'insufficient' = 'equipped';
    setState((prev) => {
      if (prev.ownedGear.includes(itemId)) {
        result = 'equipped';
        return { ...prev, equippedGear: itemId };
      }
      if (prev.coins < item.price) {
        result = 'insufficient';
        return prev;
      }
      result = 'bought';
      return {
        ...prev,
        coins: prev.coins - item.price,
        ownedGear: [...prev.ownedGear, itemId],
        equippedGear: itemId,
      };
    });
    return result;
  }, []);

  return {
    state,
    recordMissionComplete,
    recordArcadeComplete,
    buyOrEquipGear,
  };
}
