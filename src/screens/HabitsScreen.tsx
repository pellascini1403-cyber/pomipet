import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { TopHeader } from '../components/common/TopHeader';
import { GlassButton } from '../components/common/GlassButton';
import { HabitCard } from '../components/habits/HabitCard';
import { StartNowModal } from '../components/habits/StartNowModal';
import { FocusTimerModal } from '../components/focus/FocusTimerModal';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { Habit } from '../models/types';
import { habitColors } from '../theme/colors';
import { spacing, fontSizes, radii } from '../theme/styles';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function isYesterday(dateKey: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateKey === yesterday.toISOString().slice(0, 10);
}

export const HabitsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { habits, setHabits } = useLocalStorage();
  const { rewardHabitCompletion } = usePet();
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [pendingStartHabit, setPendingStartHabit] = useState<Habit | undefined>();
  const [focusHabitId, setFocusHabitId] = useState<string | undefined>();

  const visibleHabits = habits.filter((habit) => !habit.archived);

  const addHabit = () => {
    const trimmed = newHabitTitle.trim();
    if (!trimmed) return;
    const habit: Habit = {
      id: `${Date.now()}`,
      title: trimmed,
      emoji: '🌱',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      streak: 0,
      bestStreak: 0,
      completedDates: [],
      createdAt: new Date().toISOString(),
      color: habitColors[Math.floor(Math.random() * habitColors.length)],
      archived: false,
    };
    setHabits((prev) => [...prev, habit]);
    setNewHabitTitle('');
    setPendingStartHabit(habit);
  };

  const toggleComplete = (habit: Habit) => {
    const today = todayKey();
    const alreadyDone = habit.completedDates.includes(today);

    setHabits((prev) =>
      prev.map((item) => {
        if (item.id !== habit.id) return item;
        if (alreadyDone) {
          return {
            ...item,
            completedDates: item.completedDates.filter((date) => date !== today),
            streak: Math.max(0, item.streak - 1),
          };
        }
        const wasStreakActive = item.completedDates.some((date) => isYesterday(date));
        const nextStreak = wasStreakActive || item.streak === 0 ? item.streak + 1 : 1;
        return {
          ...item,
          completedDates: [...item.completedDates, today],
          streak: nextStreak,
          bestStreak: Math.max(item.bestStreak, nextStreak),
        };
      }),
    );

    if (!alreadyDone) {
      rewardHabitCompletion();
    }
  };

  return (
    <LinearGradient colors={colors.background} style={styles.container}>
      <TopHeader title={t('habits.title')} />

      <View style={styles.addRow}>
        <TextInput
          style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
          placeholder={t('habits.newHabitPlaceholder') ?? undefined}
          placeholderTextColor={colors.textSecondary}
          value={newHabitTitle}
          onChangeText={setNewHabitTitle}
          onSubmitEditing={addHabit}
        />
        <GlassButton label={t('habits.addHabit')} onPress={addHabit} />
      </View>

      <FlatList
        data={visibleHabits}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>{t('habits.empty')}</Text>}
        renderItem={({ item }) => <HabitCard habit={item} onToggleComplete={toggleComplete} />}
      />

      <StartNowModal
        visible={Boolean(pendingStartHabit)}
        habit={pendingStartHabit}
        onDismiss={() => setPendingStartHabit(undefined)}
        onStart={() => {
          setFocusHabitId(pendingStartHabit?.id);
          setPendingStartHabit(undefined);
        }}
      />

      <FocusTimerModal
        visible={Boolean(focusHabitId)}
        habitId={focusHabitId}
        onClose={() => setFocusHabitId(undefined)}
        onComplete={(habitId) => {
          const habit = habits.find((item) => item.id === habitId);
          if (habit) toggleComplete(habit);
        }}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  addRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: fontSizes.sm,
  },
});
