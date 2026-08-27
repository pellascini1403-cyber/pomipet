export type PetMood = 'happy' | 'content' | 'sad' | 'sleepy' | 'excited';

export type PetStage = 'egg' | 'baby' | 'teen' | 'adult';

export interface PetState {
  name: string;
  species: string;
  stage: PetStage;
  level: number;
  xp: number;
  xpToNextLevel: number;
  happiness: number;
  energy: number;
  hunger: number;
  coins: number;
  equippedItemIds: string[];
  lastInteractionAt: string;
}

export type HabitFrequency = 'daily' | 'weekly' | 'custom';

export interface Habit {
  id: string;
  title: string;
  emoji: string;
  frequency: HabitFrequency;
  targetDaysPerWeek: number;
  reminderTime?: string;
  streak: number;
  bestStreak: number;
  completedDates: string[];
  createdAt: string;
  color: string;
  archived: boolean;
}

export interface FocusSession {
  id: string;
  habitId?: string;
  durationMinutes: number;
  startedAt: string;
  completedAt?: string;
  interrupted: boolean;
}

export interface BrainDumpEntry {
  id: string;
  text: string;
  createdAt: string;
  convertedToHabitId?: string;
  resolved: boolean;
}

export type ShopItemCategory = 'accessory' | 'background' | 'food' | 'toy';

export interface ShopItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: ShopItemCategory;
  owned: boolean;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email?: string;
  isPro: boolean;
  createdAt: string;
  onboardingCompleted: boolean;
  language: string;
}

export interface DailyStats {
  date: string;
  habitsCompleted: number;
  habitsTotal: number;
  focusMinutes: number;
  coinsEarned: number;
}

export interface AICoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AccessibilitySettings {
  fontScale: number;
  reduceMotion: boolean;
  highContrast: boolean;
}
