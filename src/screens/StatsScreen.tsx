import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { computeBestStreak, countDoneInRange, dateKeyDaysAgo, todayKey } from '../utils/habitStats';
import { spacing, fontSizes, radii, fontFamily } from '../theme/styles';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function lastSevenDays(): string[] {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date.toISOString().slice(0, 10);
  });
}

export const StatsScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const { habits, habitLogs, dailyStats } = useLocalStorage();

  const week = useMemo(() => lastSevenDays(), []);

  const focusByDay = week.map((date) => dailyStats.find((entry) => entry.date === date)?.focusMinutes ?? 0);
  const maxFocus = Math.max(1, ...focusByDay);

  const activeHabits = habits.filter((habit) => habit.active);
  const totalFocusMinutes = dailyStats.reduce((sum, entry) => sum + entry.focusMinutes, 0);

  const logsByHabit = (habitId: string) => habitLogs.filter((log) => log.habitId === habitId);
  const bestStreak = activeHabits.reduce((max, habit) => Math.max(max, computeBestStreak(logsByHabit(habit.habitId))), 0);

  const today = todayKey();
  const totalCompletions = activeHabits.reduce(
    (sum, habit) => sum + countDoneInRange(logsByHabit(habit.habitId), dateKeyDaysAgo(3650), today),
    0,
  );
  const totalPossible = activeHabits.reduce((sum, habit) => {
    const daysSinceCreated = Math.max(1, Math.ceil((Date.now() - habit.createdAt) / (1000 * 60 * 60 * 24)));
    return sum + daysSinceCreated;
  }, 0);
  const completionRate = totalPossible > 0 ? Math.round((totalCompletions / totalPossible) * 100) : 0;

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader title={t('stats.title')} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GlassCard style={styles.card}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{t('stats.weeklyOverview')}</Text>
          <View style={styles.chart}>
            {focusByDay.map((minutes, index) => (
              <View key={week[index]} style={styles.barColumn}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: 12 + (minutes / maxFocus) * 80,
                      backgroundColor: colors.accentSoft,
                    },
                  ]}
                />
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{DAY_LABELS[new Date(week[index]).getDay()]}</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        <View style={styles.statGrid}>
          <GlassCard style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>{totalFocusMinutes}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.totalFocusMinutes')}</Text>
            </View>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>{bestStreak}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.bestStreak')}</Text>
            </View>
          </GlassCard>
          <GlassCard style={styles.statCard}>
            <View style={styles.statCardInner}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>{completionRate}%</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.completionRate')}</Text>
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: TAB_BAR_CLEARANCE,
    gap: spacing.md,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
  },
  barColumn: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 14,
    borderRadius: radii.sm,
  },
  barLabel: {
    fontSize: fontSizes.xs,
    marginTop: spacing.xs,
  },
  statGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
  },
  statCardInner: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
  },
  statLabel: {
    fontSize: fontSizes.xs,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
