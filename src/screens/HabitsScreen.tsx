import React, { useState } from 'react';
import { FlatList, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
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
import { Habit, HabitLog } from '../models/types';
import { isDoneOn, todayKey } from '../utils/habitStats';
import { spacing, fontSizes, radii } from '../theme/styles';

export const HabitsScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const { habits, setHabits, habitLogs, setHabitLogs, profile } = useLocalStorage();
  const { rewardHabitCompletion } = usePet();
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newSmallestStep, setNewSmallestStep] = useState('');
  const [survivalModeEnabled, setSurvivalModeEnabled] = useState(false);
  const [pendingStartHabit, setPendingStartHabit] = useState<Habit | undefined>();
  const [focusHabitId, setFocusHabitId] = useState<string | undefined>();

  const visibleHabits = habits.filter((habit) => habit.active);
  const logsFor = (habitId: string) => habitLogs.filter((log) => log.habitId === habitId);

  const addHabit = () => {
    const trimmed = newHabitTitle.trim();
    if (!trimmed) return;
    const habit: Habit = {
      habitId: `${Date.now()}`,
      userId: profile?.userId ?? 'local-user',
      title: trimmed,
      smallestNextStep: newSmallestStep.trim() || undefined,
      type: 'daily',
      active: true,
      createdAt: Date.now(),
      survivalModeEnabled,
      reminderType: 'time',
    };
    setHabits((prev) => [...prev, habit]);
    setNewHabitTitle('');
    setNewSmallestStep('');
    setSurvivalModeEnabled(false);
    setPendingStartHabit(habit);
  };

  const replaceTodayLog = (habitId: string, entry: Omit<HabitLog, 'logId'> | null) => {
    const today = todayKey();
    setHabitLogs((prev) => {
      const withoutToday = prev.filter((log) => !(log.habitId === habitId && log.date === today));
      return entry ? [...withoutToday, { ...entry, logId: `${Date.now()}` }] : withoutToday;
    });
  };

  const completeHabit = (habit: Habit) => {
    const already = isDoneOn(logsFor(habit.habitId), todayKey());
    replaceTodayLog(
      habit.habitId,
      already ? null : { habitId: habit.habitId, date: todayKey(), status: 'done', completedAt: Date.now(), usedSurvivalMode: false },
    );
    if (!already) rewardHabitCompletion();
  };

  const skipHabit = (habit: Habit) => {
    replaceTodayLog(habit.habitId, {
      habitId: habit.habitId,
      date: todayKey(),
      status: 'skipped',
      usedSurvivalMode: false,
    });
  };

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader title={t('habits.title')} />

      <View style={styles.addForm}>
        <View style={styles.addRow}>
          <TextInput
            style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
            placeholder={t('habits.newHabitPlaceholder') ?? undefined}
            placeholderTextColor={colors.textSecondary}
            value={newHabitTitle}
            onChangeText={setNewHabitTitle}
            onSubmitEditing={addHabit}
          />
          <GlassButton title={t('habits.addHabit')} onPress={addHabit} primary />
        </View>
        <TextInput
          style={[styles.input, styles.secondaryInput, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
          placeholder={t('habits.smallestNextStepPlaceholder') ?? undefined}
          placeholderTextColor={colors.textSecondary}
          value={newSmallestStep}
          onChangeText={setNewSmallestStep}
          onSubmitEditing={addHabit}
        />
        <View style={styles.survivalRow}>
          <Text style={{ color: colors.textPrimary }}>{t('habits.survivalMode')}</Text>
          <Switch value={survivalModeEnabled} onValueChange={setSurvivalModeEnabled} />
        </View>
      </View>

      <FlatList
        data={visibleHabits}
        keyExtractor={(item) => item.habitId}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>{t('habits.empty')}</Text>}
        renderItem={({ item }) => (
          <HabitCard habit={item} logs={logsFor(item.habitId)} onComplete={completeHabit} onSkip={skipHabit} />
        )}
      />

      <StartNowModal
        visible={Boolean(pendingStartHabit)}
        habit={pendingStartHabit}
        onDismiss={() => setPendingStartHabit(undefined)}
        onStart={() => {
          if (pendingStartHabit) {
            replaceTodayLog(pendingStartHabit.habitId, {
              habitId: pendingStartHabit.habitId,
              date: todayKey(),
              status: 'started',
              usedSurvivalMode: false,
            });
            setFocusHabitId(pendingStartHabit.habitId);
          }
          setPendingStartHabit(undefined);
        }}
      />

      <FocusTimerModal
        visible={Boolean(focusHabitId)}
        habitId={focusHabitId}
        onClose={() => setFocusHabitId(undefined)}
        onComplete={(habitId) => {
          const habit = habits.find((item) => item.habitId === habitId);
          if (habit) completeHabit(habit);
        }}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  addForm: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  addRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  secondaryInput: {
    marginBottom: spacing.sm,
  },
  survivalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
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
