import { Habit } from '../models/types';

// The starter habit set seeded for every new profile in OnboardingScreen -
// one example per interactive mechanic (timer, counter, toggle, hold) so a
// new user sees the full Habits screen vocabulary immediately. Titles are
// deliberately plain English literals, not i18n keys - per spec everything
// in this data set is English regardless of the app's selected language.
export const DEFAULT_HABIT_TEMPLATES: Array<
  Pick<
    Habit,
    'title' | 'icon' | 'mechanic' | 'goalMinutes' | 'goalCount' | 'category' | 'type' | 'active' | 'survivalModeEnabled' | 'reminderType'
  >
> = [
  {
    title: 'Reading',
    icon: 'reading',
    mechanic: 'timer',
    goalMinutes: 15,
    category: 'focus',
    type: 'daily',
    active: true,
    survivalModeEnabled: false,
    reminderType: 'time',
  },
  {
    title: 'Hydration',
    icon: 'water',
    mechanic: 'counter',
    goalCount: 4,
    category: 'wellness',
    type: 'daily',
    active: true,
    survivalModeEnabled: false,
    reminderType: 'time',
  },
  {
    title: 'Brain Dump / Plan Day',
    icon: 'study',
    mechanic: 'toggle',
    category: 'routine',
    type: 'daily',
    active: true,
    survivalModeEnabled: false,
    reminderType: 'time',
  },
  {
    title: 'Active Stretch',
    icon: 'meditation',
    mechanic: 'hold',
    category: 'wellness',
    type: 'daily',
    active: true,
    survivalModeEnabled: false,
    reminderType: 'time',
  },
];
