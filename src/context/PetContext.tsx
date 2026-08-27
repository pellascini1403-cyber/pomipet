import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
import { useLocalStorage } from './LocalStorageContext';
import { PetMood, PetStage } from '../models/types';

const STAGE_LEVELS: { stage: PetStage; minLevel: number }[] = [
  { stage: 'egg', minLevel: 1 },
  { stage: 'baby', minLevel: 3 },
  { stage: 'teen', minLevel: 7 },
  { stage: 'adult', minLevel: 15 },
];

function stageForLevel(level: number): PetStage {
  return STAGE_LEVELS.reduce<PetStage>((current, entry) => (level >= entry.minLevel ? entry.stage : current), 'egg');
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

const PASSIVE_DECAY_PER_HOUR = { hunger: 4, energy: 3, happiness: 2 };

interface PetContextValue {
  mood: PetMood;
  addXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  feedPet: (hungerAmount?: number) => void;
  playWithPet: () => void;
  rewardHabitCompletion: () => void;
  rewardFocusSession: (minutes: number) => void;
}

const PetContext = createContext<PetContextValue | undefined>(undefined);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pet, setPet } = useLocalStorage();
  const appliedDecayOnMount = useRef(false);

  const applyPassiveDecay = () => {
    setPet((prev) => {
      const hoursElapsed = (Date.now() - new Date(prev.lastInteractionAt).getTime()) / (1000 * 60 * 60);
      if (hoursElapsed < 0.25) return prev;
      const cappedHours = Math.min(hoursElapsed, 24);
      return {
        ...prev,
        hunger: clamp(prev.hunger - PASSIVE_DECAY_PER_HOUR.hunger * cappedHours),
        energy: clamp(prev.energy - PASSIVE_DECAY_PER_HOUR.energy * cappedHours),
        happiness: clamp(prev.happiness - PASSIVE_DECAY_PER_HOUR.happiness * cappedHours),
        lastInteractionAt: new Date().toISOString(),
      };
    });
  };

  useEffect(() => {
    if (!appliedDecayOnMount.current) {
      appliedDecayOnMount.current = true;
      applyPassiveDecay();
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') applyPassiveDecay();
    });
    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addXP = (amount: number) => {
    setPet((prev) => {
      let xp = prev.xp + amount;
      let level = prev.level;
      let xpToNextLevel = prev.xpToNextLevel;
      while (xp >= xpToNextLevel) {
        xp -= xpToNextLevel;
        level += 1;
        xpToNextLevel = Math.round(xpToNextLevel * 1.25);
      }
      return {
        ...prev,
        xp,
        level,
        xpToNextLevel,
        stage: stageForLevel(level),
        lastInteractionAt: new Date().toISOString(),
      };
    });
  };

  const addCoins = (amount: number) => {
    setPet((prev) => ({ ...prev, coins: prev.coins + amount }));
  };

  const spendCoins = (amount: number): boolean => {
    let success = false;
    setPet((prev) => {
      if (prev.coins < amount) return prev;
      success = true;
      return { ...prev, coins: prev.coins - amount };
    });
    return success;
  };

  const feedPet = (hungerAmount = 25) => {
    setPet((prev) => ({
      ...prev,
      hunger: clamp(prev.hunger + hungerAmount),
      happiness: clamp(prev.happiness + 5),
      lastInteractionAt: new Date().toISOString(),
    }));
  };

  const playWithPet = () => {
    setPet((prev) => ({
      ...prev,
      happiness: clamp(prev.happiness + 15),
      energy: clamp(prev.energy - 10),
      lastInteractionAt: new Date().toISOString(),
    }));
  };

  const rewardHabitCompletion = () => {
    addXP(15);
    addCoins(5);
    setPet((prev) => ({ ...prev, happiness: clamp(prev.happiness + 8) }));
  };

  const rewardFocusSession = (minutes: number) => {
    addXP(minutes);
    addCoins(Math.max(1, Math.floor(minutes / 5)));
    setPet((prev) => ({
      ...prev,
      happiness: clamp(prev.happiness + 6),
      energy: clamp(prev.energy - Math.min(20, minutes / 2)),
    }));
  };

  const mood: PetMood = useMemo(() => {
    if (pet.energy < 20) return 'sleepy';
    if (pet.happiness >= 80) return 'excited';
    if (pet.happiness >= 50) return 'happy';
    if (pet.happiness >= 25) return 'content';
    return 'sad';
  }, [pet.energy, pet.happiness]);

  const value: PetContextValue = {
    mood,
    addXP,
    addCoins,
    spendCoins,
    feedPet,
    playWithPet,
    rewardHabitCompletion,
    rewardFocusSession,
  };

  return <PetContext.Provider value={value}>{children}</PetContext.Provider>;
};

export const usePet = (): PetContextValue => {
  const ctx = useContext(PetContext);
  if (!ctx) throw new Error('usePet must be used within a PetProvider');
  return ctx;
};
