import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BrainDumpEntry,
  DailyStats,
  Habit,
  HabitLog,
  MemoryAlbumItem,
  PetState,
  ShopItem,
  UserProfile,
} from '../models/types';
import { DEFAULT_PET_SPECIES } from '../constants/pets';

const KEYS = {
  habits: '@pomipet/habits',
  habitLogs: '@pomipet/habit_logs',
  pet: '@pomipet/pet',
  profile: '@pomipet/profile',
  brainDump: '@pomipet/brain_dump',
  dailyStats: '@pomipet/daily_stats',
  shopItems: '@pomipet/shop_items',
  ownedItemIds: '@pomipet/owned_item_ids',
  memoryAlbum: '@pomipet/memory_album',
} as const;

export const defaultPet: PetState = {
  petId: 'local-pet',
  name: 'Pomi',
  species: DEFAULT_PET_SPECIES,
  tier: 'free',
  energy: 100,
  lastInteractionAt: Date.now(),
  state: 'awake',
  equippedBackground: '',
  equippedAccessories: [],
  equippedToys: [],
  equippedProps: [],
};

// tier: 'pro' gates an item behind the Pro subscription (paid with tokens once
// unlocked). usdPrice marks a one-time real-money purchase instead, available
// to free and Pro users alike - the two monetization tracks are independent.
export const defaultShopItems: ShopItem[] = [
  { itemId: 'pet-cat', name: 'Cat', type: 'pet', tokenPrice: 80, tier: 'free', category: 'cat' },
  { itemId: 'pet-baby-sheep', name: 'Baby Sheep', type: 'pet', tokenPrice: 80, tier: 'free', category: 'babySheep' },
  { itemId: 'pet-panda-bear', name: 'Panda Bear', type: 'pet', tokenPrice: 0, usdPrice: 3.99, tier: 'free', category: 'pandaBear' },
  { itemId: 'pet-capybara', name: 'Capybara', type: 'pet', tokenPrice: 0, usdPrice: 3.99, tier: 'free', category: 'capybara' },
  { itemId: 'pet-rabbit', name: 'Rabbit', type: 'pet', tokenPrice: 0, usdPrice: 2.99, tier: 'free', category: 'rabbit' },
  { itemId: 'bg-cozy-bedroom', name: 'Cozy Bedroom', type: 'background', tokenPrice: 60, tier: 'free', category: 'cozyBedroom' },
  { itemId: 'bg-backyard-garden', name: 'Backyard Garden', type: 'background', tokenPrice: 90, tier: 'pro', category: 'backyardGarden' },
  { itemId: 'bg-sunny-park', name: 'Sunny Park', type: 'background', tokenPrice: 0, usdPrice: 1.99, tier: 'free', category: 'sunnyPark' },
  { itemId: 'acc-hat', name: 'Party Hat', type: 'accessory', tokenPrice: 30, tier: 'free', category: 'hat' },
  { itemId: 'acc-glasses', name: 'Cool Glasses', type: 'accessory', tokenPrice: 40, tier: 'free', category: 'glasses' },
  { itemId: 'acc-crown', name: 'Golden Crown', type: 'accessory', tokenPrice: 0, usdPrice: 1.99, tier: 'free', category: 'crown' },
  { itemId: 'toy-duck', name: 'Rubber Duck', type: 'toy', tokenPrice: 25, tier: 'free', category: 'duck' },
  { itemId: 'toy-bone', name: 'Squeaky Bone', type: 'toy', tokenPrice: 0, usdPrice: 0.99, tier: 'free', category: 'bone' },
  { itemId: 'food-apple', name: 'Shiny Apple', type: 'food', tokenPrice: 10, tier: 'free', category: 'apple' },
  { itemId: 'food-cake', name: 'Birthday Cake', type: 'food', tokenPrice: 0, usdPrice: 0.99, tier: 'free', category: 'cake' },
  { itemId: 'prop-ball', name: 'Beach Ball', type: 'prop', tokenPrice: 20, tier: 'free', category: 'ball' },
  { itemId: 'prop-block', name: 'Wooden Block', type: 'prop', tokenPrice: 20, tier: 'free', category: 'block' },
  { itemId: 'prop-plant', name: 'Plant Pot', type: 'prop', tokenPrice: 35, tier: 'free', category: 'plant' },
  { itemId: 'prop-star', name: 'Bouncy Star', type: 'prop', tokenPrice: 0, usdPrice: 0.99, tier: 'free', category: 'star' },
  { itemId: 'theme-rose', name: 'Rose Theme', type: 'theme', tokenPrice: 50, tier: 'free', category: 'rose' },
  { itemId: 'theme-mint', name: 'Mint Theme', type: 'theme', tokenPrice: 50, tier: 'free', category: 'mint' },
  { itemId: 'theme-peach-bundle', name: 'Peach Bundle', type: 'theme', tokenPrice: 0, usdPrice: 2.99, tier: 'free', category: 'peach' },
];

type Updater<T> = T | ((prev: T) => T);

interface LocalStorageContextValue {
  isReady: boolean;
  profile: UserProfile | null;
  setProfile: (updater: Updater<UserProfile | null>) => void;
  habits: Habit[];
  setHabits: (updater: Updater<Habit[]>) => void;
  habitLogs: HabitLog[];
  setHabitLogs: (updater: Updater<HabitLog[]>) => void;
  pet: PetState;
  setPet: (updater: Updater<PetState>) => void;
  brainDump: BrainDumpEntry[];
  setBrainDump: (updater: Updater<BrainDumpEntry[]>) => void;
  dailyStats: DailyStats[];
  setDailyStats: (updater: Updater<DailyStats[]>) => void;
  shopItems: ShopItem[];
  setShopItems: (updater: Updater<ShopItem[]>) => void;
  ownedItemIds: string[];
  setOwnedItemIds: (updater: Updater<string[]>) => void;
  memoryAlbum: MemoryAlbumItem[];
  setMemoryAlbum: (updater: Updater<MemoryAlbumItem[]>) => void;
}

const LocalStorageContext = createContext<LocalStorageContextValue | undefined>(undefined);

function resolveUpdater<T>(updater: Updater<T>, prev: T): T {
  return typeof updater === 'function' ? (updater as (prev: T) => T)(prev) : updater;
}

export const LocalStorageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [habits, setHabitsState] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogsState] = useState<HabitLog[]>([]);
  const [pet, setPetState] = useState<PetState>(defaultPet);
  const [brainDump, setBrainDumpState] = useState<BrainDumpEntry[]>([]);
  const [dailyStats, setDailyStatsState] = useState<DailyStats[]>([]);
  const [shopItems, setShopItemsState] = useState<ShopItem[]>(defaultShopItems);
  const [ownedItemIds, setOwnedItemIdsState] = useState<string[]>([]);
  const [memoryAlbum, setMemoryAlbumState] = useState<MemoryAlbumItem[]>([]);
  const loadedOnce = useRef(false);

  useEffect(() => {
    if (loadedOnce.current) return;
    loadedOnce.current = true;

    (async () => {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(KEYS));
        const map = Object.fromEntries(entries);

        if (map[KEYS.profile]) setProfileState(JSON.parse(map[KEYS.profile] as string));
        if (map[KEYS.habits]) setHabitsState(JSON.parse(map[KEYS.habits] as string));
        if (map[KEYS.habitLogs]) setHabitLogsState(JSON.parse(map[KEYS.habitLogs] as string));
        if (map[KEYS.pet]) setPetState({ ...defaultPet, ...JSON.parse(map[KEYS.pet] as string) });
        if (map[KEYS.brainDump]) setBrainDumpState(JSON.parse(map[KEYS.brainDump] as string));
        if (map[KEYS.dailyStats]) setDailyStatsState(JSON.parse(map[KEYS.dailyStats] as string));
        if (map[KEYS.shopItems]) setShopItemsState(JSON.parse(map[KEYS.shopItems] as string));
        if (map[KEYS.ownedItemIds]) setOwnedItemIdsState(JSON.parse(map[KEYS.ownedItemIds] as string));
        if (map[KEYS.memoryAlbum]) setMemoryAlbumState(JSON.parse(map[KEYS.memoryAlbum] as string));
      } catch {
        // corrupted or unavailable storage: continue with in-memory defaults
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  function bind<T>(key: string, setState: React.Dispatch<React.SetStateAction<T>>) {
    return (updater: Updater<T>) => {
      setState((prev) => {
        const next = resolveUpdater(updater, prev);
        AsyncStorage.setItem(key, JSON.stringify(next)).catch(() => undefined);
        return next;
      });
    };
  }

  const value: LocalStorageContextValue = {
    isReady,
    profile,
    setProfile: bind(KEYS.profile, setProfileState),
    habits,
    setHabits: bind(KEYS.habits, setHabitsState),
    habitLogs,
    setHabitLogs: bind(KEYS.habitLogs, setHabitLogsState),
    pet,
    setPet: bind(KEYS.pet, setPetState),
    brainDump,
    setBrainDump: bind(KEYS.brainDump, setBrainDumpState),
    dailyStats,
    setDailyStats: bind(KEYS.dailyStats, setDailyStatsState),
    shopItems,
    setShopItems: bind(KEYS.shopItems, setShopItemsState),
    ownedItemIds,
    setOwnedItemIds: bind(KEYS.ownedItemIds, setOwnedItemIdsState),
    memoryAlbum,
    setMemoryAlbum: bind(KEYS.memoryAlbum, setMemoryAlbumState),
  };

  return <LocalStorageContext.Provider value={value}>{children}</LocalStorageContext.Provider>;
};

export const useLocalStorage = (): LocalStorageContextValue => {
  const ctx = useContext(LocalStorageContext);
  if (!ctx) throw new Error('useLocalStorage must be used within a LocalStorageProvider');
  return ctx;
};
