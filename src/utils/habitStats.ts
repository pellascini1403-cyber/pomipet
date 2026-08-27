import { HabitLog } from '../models/types';

const DAY_MS = 1000 * 60 * 60 * 24;

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dateKeyDaysAgo(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function toDayNumber(dateKey: string): number {
  return Math.round(new Date(`${dateKey}T00:00:00Z`).getTime() / DAY_MS);
}

function doneDateSet(logs: HabitLog[]): Set<string> {
  return new Set(logs.filter((log) => log.status === 'done').map((log) => log.date));
}

export function isDoneOn(logs: HabitLog[], dateKey: string): boolean {
  return logs.some((log) => log.date === dateKey && log.status === 'done');
}

export function isSkippedOn(logs: HabitLog[], dateKey: string): boolean {
  return logs.some((log) => log.date === dateKey && log.status === 'skipped');
}

/** Consecutive days ending today (or yesterday, if today isn't done yet) with a 'done' log. */
export function computeStreak(logs: HabitLog[]): number {
  const done = doneDateSet(logs);
  if (done.size === 0) return 0;

  let cursor = toDayNumber(todayKey());
  if (!done.has(todayKey())) {
    cursor -= 1;
  }

  let streak = 0;
  while (done.has(dateKeyFromDayNumber(cursor))) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

function dateKeyFromDayNumber(dayNumber: number): string {
  return new Date(dayNumber * DAY_MS).toISOString().slice(0, 10);
}

/** Longest run of consecutive 'done' days across all history. */
export function computeBestStreak(logs: HabitLog[]): number {
  const done = doneDateSet(logs);
  if (done.size === 0) return 0;

  const dayNumbers = Array.from(done, toDayNumber).sort((a, b) => a - b);
  let best = 1;
  let current = 1;
  for (let i = 1; i < dayNumbers.length; i += 1) {
    if (dayNumbers[i] === dayNumbers[i - 1] + 1) {
      current += 1;
      best = Math.max(best, current);
    } else if (dayNumbers[i] !== dayNumbers[i - 1]) {
      current = 1;
    }
  }
  return best;
}

export function countDoneInRange(logs: HabitLog[], startDateKey: string, endDateKey: string): number {
  const start = toDayNumber(startDateKey);
  const end = toDayNumber(endDateKey);
  return logs.filter((log) => {
    if (log.status !== 'done') return false;
    const day = toDayNumber(log.date);
    return day >= start && day <= end;
  }).length;
}
