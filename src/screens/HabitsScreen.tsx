import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { TopHeader } from '../components/common/TopHeader';
import { MeshBackground } from '../components/common/MeshBackground';
import { GlassButton } from '../components/common/GlassButton';
import { HabitCard } from '../components/habits/HabitCard';
import { StartNowModal } from '../components/habits/StartNowModal';
import { HabitIconPicker } from '../components/habits/HabitIcon';
import { CategorySegmentedControl, SegmentOption } from '../components/habits/CategorySegmentedControl';
import { AICoachModal } from '../components/modals/AICoachModal';
import { BrainDumpModal } from '../components/modals/BrainDumpModal';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { Habit, HabitCategory, HabitIconKey, HabitLog } from '../models/types';
import { computeStreak, isDoneOn, todayKey } from '../utils/habitStats';
import { spacing, fontSizes, radii } from '../theme/styles';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';

// Category labels are plain English literals, not i18n keys - this filter
// and the default habit set behind it are English-only by spec.
const CATEGORY_OPTIONS: SegmentOption<HabitCategory>[] = [
  { key: 'focus', label: 'Focus' },
  { key: 'wellness', label: 'Wellness' },
  { key: 'routine', label: 'Routine' },
];

export const HabitsScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const { habits, setHabits, habitLogs, setHabitLogs, profile } = useLocalStorage();
  const { rewardHabitCompletion } = usePet();
  const [activeCategory, setActiveCategory] = useState<HabitCategory>('focus');
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newSmallestStep, setNewSmallestStep] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState<HabitCategory>('routine');
  const [survivalModeEnabled, setSurvivalModeEnabled] = useState(false);
  const [newHabitIcon, setNewHabitIcon] = useState<HabitIconKey | undefined>();
  const [pendingStartHabit, setPendingStartHabit] = useState<Habit | null>(null);
  const [showCoach, setShowCoach] = useState(false);
  const [showBrainDump, setShowBrainDump] = useState(false);

  const visibleHabits = habits.filter((habit) => habit.active);
  const categoryHabits = visibleHabits.filter((habit) => (habit.category ?? 'routine') === activeCategory);
  const logsFor = (habitId: string) => habitLogs.filter((log) => log.habitId === habitId);
  const streak = computeStreak(habitLogs);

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
      icon: newHabitIcon,
      category: newHabitCategory,
    };
    setHabits((prev) => [...prev, habit]);
    setNewHabitTitle('');
    setNewSmallestStep('');
    setSurvivalModeEnabled(false);
    setNewHabitIcon(undefined);
    setNewHabitCategory('routine');
    setPendingStartHabit(habit);
  };

  const replaceTodayLog = (habitId: string, entry: Omit<HabitLog, 'logId'> | null) => {
    const today = todayKey();
    setHabitLogs((prev) => {
      const withoutToday = prev.filter((log) => !(log.habitId === habitId && log.date === today));
      return entry ? [...withoutToday, { ...entry, logId: `${Date.now()}` }] : withoutToday;
    });
  };

  const completeHabit = (habit: Habit, usedSurvivalMode = false) => {
    const already = isDoneOn(logsFor(habit.habitId), todayKey());
    replaceTodayLog(
      habit.habitId,
      already ? null : { habitId: habit.habitId, date: todayKey(), status: 'done', completedAt: Date.now(), usedSurvivalMode },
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

  // Drives the 'counter' (glasses) and 'timer' (minutes) mechanics: logs
  // running progress toward today's goal, only rewarding tokens the moment
  // the goal is actually reached.
  const setHabitProgress = (habit: Habit, progressValue: number, isDone: boolean) => {
    const today = todayKey();
    const already = isDoneOn(logsFor(habit.habitId), today);
    replaceTodayLog(habit.habitId, {
      habitId: habit.habitId,
      date: today,
      status: isDone ? 'done' : 'started',
      completedAt: isDone ? Date.now() : undefined,
      usedSurvivalMode: false,
      progressValue,
    });
    if (isDone && !already) rewardHabitCompletion();
  };

  return (
    <MeshBackground style={styles.container}>
      <TopHeader
        title={t('habits.title')}
        rightSlot={
          <View style={styles.streakPill}>
            <Text style={styles.streakPillText}>🔥 {streak}</Text>
          </View>
        }
      />

      <View style={styles.segmentWrap}>
        <CategorySegmentedControl options={CATEGORY_OPTIONS} value={activeCategory} onChange={setActiveCategory} />
      </View>

      <View style={styles.toolsRow}>
        <GlassButton style={styles.toolButton} title={`🤖 ${t('home.askCoach')}`} onPress={() => setShowCoach(true)} />
        <GlassButton style={styles.toolButton} title={`🧠 ${t('common.brainDump')}`} onPress={() => setShowBrainDump(true)} />
      </View>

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
        <View style={styles.iconPickerBlock}>
          <Text style={[styles.iconPickerLabel, { color: colors.textSecondary }]}>{t('habits.chooseIcon')}</Text>
          <HabitIconPicker selected={newHabitIcon} onSelect={setNewHabitIcon} />
        </View>

        <View style={styles.categoryPickerBlock}>
          <Text style={[styles.iconPickerLabel, { color: colors.textSecondary }]}>Category</Text>
          <View style={styles.categoryChipRow}>
            {CATEGORY_OPTIONS.map((option) => (
              <Pressable
                key={option.key}
                onPress={() => setNewHabitCategory(option.key)}
                style={[
                  styles.categoryChip,
                  {
                    borderColor: colors.glassBorder,
                    backgroundColor: newHabitCategory === option.key ? colors.accent : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: newHabitCategory === option.key ? colors.textInverse : colors.textPrimary }}>
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.survivalRow}>
          <Text style={{ color: colors.textPrimary }}>{t('habits.survivalMode')}</Text>
          <Switch value={survivalModeEnabled} onValueChange={setSurvivalModeEnabled} />
        </View>
      </View>

      <FlatList
        data={categoryHabits}
        keyExtractor={(item) => item.habitId}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={[styles.empty, { color: colors.textSecondary }]}>{t('habits.empty')}</Text>}
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            logs={logsFor(item.habitId)}
            onComplete={completeHabit}
            onSkip={skipHabit}
            onSetProgress={setHabitProgress}
          />
        )}
      />

      <StartNowModal
        visible={Boolean(pendingStartHabit)}
        habit={pendingStartHabit}
        onClose={() => setPendingStartHabit(null)}
        onComplete={() => {
          if (pendingStartHabit) completeHabit(pendingStartHabit, true);
        }}
      />

      <AICoachModal visible={showCoach} onClose={() => setShowCoach(false)} />
      <BrainDumpModal visible={showBrainDump} onClose={() => setShowBrainDump(false)} />
    </MeshBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  streakPill: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    backgroundColor: '#D9F0DE',
  },
  streakPillText: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: '#5C4530',
  },
  segmentWrap: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  addForm: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  addRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  secondaryInput: {
    marginBottom: spacing.sm,
  },
  iconPickerBlock: {
    marginBottom: spacing.sm,
  },
  iconPickerLabel: {
    fontSize: fontSizes.sm,
    marginBottom: spacing.xs,
  },
  categoryPickerBlock: {
    marginBottom: spacing.sm,
  },
  categoryChipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryChip: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  survivalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  toolsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  toolButton: {
    flex: 1,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: TAB_BAR_CLEARANCE,
    flexGrow: 1,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: fontSizes.sm,
  },
});
