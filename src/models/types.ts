export type GlassThemePreset = 'lavender' | 'rose' | 'mint' | 'peach';

export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  // Local file URI of a gallery photo picked in ProfileScreen, if any.
  avatarUri?: string;
  language: string;
  timezone: string;
  locationEnabled: boolean;
  notificationsEnabled: boolean;
  createdAt: number;
  tokens: number;
  // Premium currency: earned via mocked gem-bundle IAP in the Store, spent
  // there on coin packs (gems -> tokens exchange).
  gems: number;
  // YYYY-MM-DD of the last Store "free daily reward" claim, or undefined if
  // never claimed.
  lastDailyClaimDate?: string;
  proStatus: 'free' | 'pro';
  uiTheme: GlassThemePreset;
  reduceMotion: boolean;
  reduceEffects: boolean;
  coachTone: 'gentle' | 'direct' | 'playful';
}

export type PetPresenceState = 'awake' | 'asleep' | 'missing-you';

// The exclusive 6-pet roster: free (default, token-unlockable) and premium
// (real-money IAP only). See src/constants/pets.ts for display metadata.
export type PetSpecies = 'dog' | 'cat' | 'babySheep' | 'pandaBear' | 'capybara' | 'rabbit';

export interface PetState {
  petId: string;
  name: string;
  species: PetSpecies;
  tier: 'free' | 'pro';
  energy: number; // 0-100, drains ONLY by time
  lastInteractionAt: number;
  state: PetPresenceState;
  equippedBackground: string;
  equippedAccessories: string[];
  equippedToys: string[];
  // Decorative non-food props placed as physics objects in the scene -
  // itemIds from the shop catalog, distinct from equippedToys (which are
  // tap-to-play and fixed in place, not draggable/throwable).
  equippedProps: string[];
  lastFoodEmoji?: string;
  lastFedAt?: number;
}

export type HabitIconKey = 'water' | 'reading' | 'workout' | 'meditation' | 'study' | 'timer';

// Which interactive control the habit's progress ring renders:
// - 'timer': inline play/pause countdown toward goalMinutes.
// - 'counter': tap-to-increment badge toward goalCount.
// - 'toggle': single tap marks it done (undoable with a second tap).
// - 'hold': 1-second press-and-hold gesture marks it done.
// Absent means 'hold' - the original tap/swipe-to-complete habits created
// before this field existed keep working unchanged.
export type HabitMechanic = 'timer' | 'counter' | 'toggle' | 'hold';
export type HabitCategory = 'focus' | 'wellness' | 'routine';

export interface Habit {
  habitId: string;
  userId: string;
  title: string;
  description?: string;
  smallestNextStep?: string;
  durationEstimateMinutes?: number;
  type: 'daily' | 'weekly' | 'custom';
  active: boolean;
  createdAt: number;
  survivalModeEnabled: boolean;
  reminderType: 'time' | 'context';
  reminderValue?: string;
  icon?: HabitIconKey;
  mechanic?: HabitMechanic;
  goalMinutes?: number;
  goalCount?: number;
  // Drives the Habits screen's Focus/Wellness/Routine filter; absent means
  // 'routine', matching habits created before this field existed.
  category?: HabitCategory;
}

export interface HabitLog {
  logId: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  status: 'done' | 'skipped' | 'started';
  completedAt?: number;
  usedSurvivalMode: boolean;
  // Running progress toward today's goal for 'counter' (glasses) and
  // 'timer' (minutes elapsed) mechanics.
  progressValue?: number;
}

export interface ShopItem {
  itemId: string;
  name: string;
  type: 'pet' | 'background' | 'accessory' | 'theme' | 'toy' | 'food' | 'prop';
  tokenPrice: number;
  usdPrice?: number;
  tier: 'free' | 'pro';
  category: string;
  previewUrl?: string;
}

export interface MemoryAlbumItem {
  albumId: string;
  caption: string;
  imageUrl: string;
  createdAt: number;
  type: 'milestone' | 'background' | 'pet';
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

export interface DailyStats {
  date: string;
  habitsCompleted: number;
  habitsTotal: number;
  focusMinutes: number;
  tokensEarned: number;
}

export interface AICoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}
