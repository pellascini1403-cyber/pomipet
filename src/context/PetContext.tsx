import React, { createContext, useContext, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useLocalStorage } from './LocalStorageContext';
import { PetPresenceState } from '../models/types';
import { todayKey } from '../utils/habitStats';
import { DAILY_CLAIM_REWARD_TOKENS } from '../constants/store';

const ENERGY_DECAY_PER_HOUR = 100 / 48; // fully drains over 48h of no interaction
const MISSING_YOU_HOURS = 48;
const ASLEEP_ENERGY_THRESHOLD = 30;

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

function hoursSince(timestamp: number): number {
  return (Date.now() - timestamp) / (1000 * 60 * 60);
}

function computeEnergy(lastInteractionAt: number): number {
  return clamp(100 - ENERGY_DECAY_PER_HOUR * hoursSince(lastInteractionAt));
}

function computeState(energy: number, lastInteractionAt: number): PetPresenceState {
  if (hoursSince(lastInteractionAt) >= MISSING_YOU_HOURS) return 'missing-you';
  if (energy < ASLEEP_ENERGY_THRESHOLD) return 'asleep';
  return 'awake';
}

const FOOD_ENERGY_BOOST = 30;

interface PetContextValue {
  addTokens: (amount: number) => void;
  spendTokens: (amount: number) => boolean;
  addGems: (amount: number) => void;
  spendGems: (amount: number) => boolean;
  claimDailyReward: () => boolean;
  playWithPet: () => void;
  feedPet: (emoji: string) => void;
  rewardHabitCompletion: () => void;
  rewardFocusSession: (minutes: number) => void;
}

const PetContext = createContext<PetContextValue | undefined>(undefined);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pet, setPet, profile, setProfile } = useLocalStorage();
  const refreshedOnMount = useRef(false);

  const refreshPresence = () => {
    setPet((prev) => {
      const energy = computeEnergy(prev.lastInteractionAt);
      return { ...prev, energy, state: computeState(energy, prev.lastInteractionAt) };
    });
  };

  useEffect(() => {
    if (!refreshedOnMount.current) {
      refreshedOnMount.current = true;
      refreshPresence();
    }
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') refreshPresence();
    });
    return () => subscription.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const interact = () => {
    setPet((prev) => ({ ...prev, energy: 100, lastInteractionAt: Date.now(), state: 'awake' }));
  };

  const addTokens = (amount: number) => {
    setProfile((prev) => (prev ? { ...prev, tokens: prev.tokens + amount } : prev));
  };

  const spendTokens = (amount: number): boolean => {
    if (!profile || profile.tokens < amount) return false;
    setProfile((prev) => (prev ? { ...prev, tokens: prev.tokens - amount } : prev));
    return true;
  };

  const addGems = (amount: number) => {
    setProfile((prev) => (prev ? { ...prev, gems: prev.gems + amount } : prev));
  };

  const spendGems = (amount: number): boolean => {
    if (!profile || profile.gems < amount) return false;
    setProfile((prev) => (prev ? { ...prev, gems: prev.gems - amount } : prev));
    return true;
  };

  const claimDailyReward = (): boolean => {
    if (!profile || profile.lastDailyClaimDate === todayKey()) return false;
    setProfile((prev) =>
      prev ? { ...prev, tokens: prev.tokens + DAILY_CLAIM_REWARD_TOKENS, lastDailyClaimDate: todayKey() } : prev,
    );
    return true;
  };

  const playWithPet = () => {
    interact();
  };

  const feedPet = (emoji: string) => {
    setPet((prev) => ({
      ...prev,
      energy: clamp(prev.energy + FOOD_ENERGY_BOOST),
      lastInteractionAt: Date.now(),
      state: 'awake',
      lastFoodEmoji: emoji,
      lastFedAt: Date.now(),
    }));
  };

  const rewardHabitCompletion = () => {
    interact();
    addTokens(5);
  };

  const rewardFocusSession = (minutes: number) => {
    interact();
    addTokens(Math.max(1, Math.floor(minutes / 5)));
  };

  const value: PetContextValue = {
    addTokens,
    spendTokens,
    addGems,
    spendGems,
    claimDailyReward,
    playWithPet,
    feedPet,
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
