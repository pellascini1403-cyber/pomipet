import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BrainDumpEntry,
  DailyStats,
  Habit,
  PetState,
  ShopItem,
  UserProfile,
} from '../models/types';

const KEYS = {
  habits: '@pomipet/habits',
  pet: '@pomipet/pet',
  profile: '@pomipet/profile',
  brainDump: '@pomipet/brain_dump',
  dailyStats: '@pomipet/daily_stats',
  shopItems: '@pomipet/shop_items',
} as const;

export const defaultPet: PetState = {
  name: 'Pomi',
  species: 'sprout',
  stage: 'egg',
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  happiness: 80,
  energy: 100,
  hunger: 70,
  coins: 20,
  equippedItemIds: [],
  lastInteractionAt: new Date().toISOString(),
};

export const defaultProfile: UserProfile = {
  id: 'local-user',
  displayName: 'Friend',
  isPro: false,
  createdAt: new Date().toISOString(),
  onboardingCompleted: false,
  language: 'en',
};

export const defaultShopItems: ShopItem[] = [
  { id: 'hat-party', name: 'Party Hat', emoji: '🎉', price: 30, category: 'accessory', owned: false },
  { id: 'glasses-cool', name: 'Cool Glasses', emoji: '🕶️', price: 40, category: 'accessory', owned: false },
  { id: 'bg-beach', name: 'Beach Background', emoji: '🏖️', price: 60, category: 'background', owned: false },
  { id: 'bg-space', name: 'Space Background', emoji: '🌌', price: 60, category: 'background', owned: false },
  { id: 'food-apple', name: 'Shiny Apple', emoji: '🍎', price: 10, category: 'food', owned: false },
  { id: 'food-cake', name: 'Birthday Cake', emoji: '🎂', price: 25, category: 'food', owned: false },
  { id: 'toy-ball', name: 'Bouncy Ball', emoji: '🎾', price: 15, category: 'toy', owned: false },
  { id: 'toy-kite', name: 'Kite', emoji: '🪁', price: 35, category: 'toy', owned: false },
];

type Updater<T> = T | ((prev: T) => T);

interface LocalStorageContextValue {
  isReady: boolean;
  habits: Habit[];
  setHabits: (updater: Updater<Habit[]>) => void;
  pet: PetState;
  setPet: (updater: Updater<PetState>) => void;
  profile: UserProfile;
  setProfile: (updater: Updater<UserProfile>) => void;
  brainDump: BrainDumpEntry[];
  setBrainDump: (updater: Updater<BrainDumpEntry[]>) => void;
  dailyStats: DailyStats[];
  setDailyStats: (updater: Updater<DailyStats[]>) => void;
  shopItems: ShopItem[];
  setShopItems: (updater: Updater<ShopItem[]>) => void;
}

const LocalStorageContext = createContext<LocalStorageContextValue | undefined>(undefined);

function resolveUpdater<T>(updater: Updater<T>, prev: T): T {
  return typeof updater === 'function' ? (updater as (prev: T) => T)(prev) : updater;
}

export const LocalStorageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [habits, setHabitsState] = useState<Habit[]>([]);
  const [pet, setPetState] = useState<PetState>(defaultPet);
  const [profile, setProfileState] = useState<UserProfile>(defaultProfile);
  const [brainDump, setBrainDumpState] = useState<BrainDumpEntry[]>([]);
  const [dailyStats, setDailyStatsState] = useState<DailyStats[]>([]);
  const [shopItems, setShopItemsState] = useState<ShopItem[]>(defaultShopItems);
  const loadedOnce = useRef(false);

  useEffect(() => {
    if (loadedOnce.current) return;
    loadedOnce.current = true;

    (async () => {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(KEYS));
        const map = Object.fromEntries(entries);

        if (map[KEYS.habits]) setHabitsState(JSON.parse(map[KEYS.habits] as string));
        if (map[KEYS.pet]) setPetState({ ...defaultPet, ...JSON.parse(map[KEYS.pet] as string) });
        if (map[KEYS.profile]) setProfileState({ ...defaultProfile, ...JSON.parse(map[KEYS.profile] as string) });
        if (map[KEYS.brainDump]) setBrainDumpState(JSON.parse(map[KEYS.brainDump] as string));
        if (map[KEYS.dailyStats]) setDailyStatsState(JSON.parse(map[KEYS.dailyStats] as string));
        if (map[KEYS.shopItems]) setShopItemsState(JSON.parse(map[KEYS.shopItems] as string));
      } catch {
        // corrupted or unavailable storage: continue with in-memory defaults
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  const setHabits = (updater: Updater<Habit[]>) => {
    setHabitsState((prev) => {
      const next = resolveUpdater(updater, prev);
      AsyncStorage.setItem(KEYS.habits, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const setPet = (updater: Updater<PetState>) => {
    setPetState((prev) => {
      const next = resolveUpdater(updater, prev);
      AsyncStorage.setItem(KEYS.pet, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const setProfile = (updater: Updater<UserProfile>) => {
    setProfileState((prev) => {
      const next = resolveUpdater(updater, prev);
      AsyncStorage.setItem(KEYS.profile, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const setBrainDump = (updater: Updater<BrainDumpEntry[]>) => {
    setBrainDumpState((prev) => {
      const next = resolveUpdater(updater, prev);
      AsyncStorage.setItem(KEYS.brainDump, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const setDailyStats = (updater: Updater<DailyStats[]>) => {
    setDailyStatsState((prev) => {
      const next = resolveUpdater(updater, prev);
      AsyncStorage.setItem(KEYS.dailyStats, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const setShopItems = (updater: Updater<ShopItem[]>) => {
    setShopItemsState((prev) => {
      const next = resolveUpdater(updater, prev);
      AsyncStorage.setItem(KEYS.shopItems, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const value: LocalStorageContextValue = {
    isReady,
    habits,
    setHabits,
    pet,
    setPet,
    profile,
    setProfile,
    brainDump,
    setBrainDump,
    dailyStats,
    setDailyStats,
    shopItems,
    setShopItems,
  };

  return <LocalStorageContext.Provider value={value}>{children}</LocalStorageContext.Provider>;
};

export const useLocalStorage = (): LocalStorageContextValue => {
  const ctx = useContext(LocalStorageContext);
  if (!ctx) throw new Error('useLocalStorage must be used within a LocalStorageProvider');
  return ctx;
};
