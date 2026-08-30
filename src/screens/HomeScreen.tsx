import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '../components/common/GlassCard';
import { HabitIcon } from '../components/habits/HabitIcon';
import { PetStageCard } from '../components/pet/PetStageCard';
import { SCENE_IDS, SceneId } from '../components/pet/BackgroundScene';
import { usePetAnimState } from '../hooks/usePetAnimState';
import { FocusTimerModal } from '../components/focus/FocusTimerModal';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';
import { isDoneOn, todayKey, computeStreak } from '../utils/habitStats';
import { spacing, fontSizes, fontFamily, radii } from '../theme/styles';

const SIMPLIFY_THRESHOLD = 3;
const FOCUS_DURATIONS = [15, 25, 45];

// Warm cream/mint/rose cozy palette for this screen's chrome - fixed, not
// theme-preset-driven, matching the rest of the hand-drawn stage art.
const INK = '#5C4530';
const INK_SOFT = '#8A7761';
const MINT_PILL = '#D9F0DE';
const ROSE_PILL = '#FBE1E8';

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

function greetingBucket(hour: number): 'Morning' | 'Afternoon' | 'Evening' {
  if (hour < 12) return 'Morning';
  if (hour < 18) return 'Afternoon';
  return 'Evening';
}

export const HomeScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNavigationProp>();
  const { pet, setPet, profile, habits, habitLogs, setHabitLogs } = useLocalStorage();
  const { playWithPet, rewardHabitCompletion } = usePet();
  const animState = usePetAnimState(pet);
  const [now, setNow] = useState(() => Date.now());
  const [showFocus, setShowFocus] = useState(false);
  const [oneMinHabitId, setOneMinHabitId] = useState<string | undefined>();
  const [focusDuration, setFocusDuration] = useState(25);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  if (!profile) return null;

  const activeHabits = habits.filter((h) => h.active);
  const doneToday = activeHabits.filter((h) =>
    isDoneOn(
      habitLogs.filter((log) => log.habitId === h.habitId),
      todayKey(),
    ),
  ).length;
  const streak = computeStreak(habitLogs);

  const sceneId = (SCENE_IDS as string[]).includes(pet.equippedBackground)
    ? (pet.equippedBackground as SceneId)
    : undefined;

  const showMissedYouNudge = pet.state === 'missing-you' && activeHabits.length > 0;
  const showSimplifyNudge = !showMissedYouNudge && activeHabits.length > SIMPLIFY_THRESHOLD;

  const speechMessage = showMissedYouNudge
    ? t('common.missedYou')
    : showSimplifyNudge
      ? t('common.simplifyTo3')
      : pet.state === 'awake'
        ? t('pet.awake')
        : pet.state === 'asleep'
          ? t('home.sleeping')
          : t('pet.missingYou');

  const startOneMinVersion = () => {
    const target = activeHabits[0];
    if (target) setOneMinHabitId(target.habitId);
  };

  const onSpeechPress = showMissedYouNudge
    ? startOneMinVersion
    : showSimplifyNudge
      ? () => navigation.navigate('Habits')
      : undefined;

  const completeOneMinVersion = (habitId?: string) => {
    if (!habitId) return;
    const today = todayKey();
    setHabitLogs((prev) => {
      const withoutToday = prev.filter((log) => !(log.habitId === habitId && log.date === today));
      return [
        ...withoutToday,
        { logId: `${Date.now()}`, habitId, date: today, status: 'done', completedAt: Date.now(), usedSurvivalMode: true },
      ];
    });
    rewardHabitCompletion();
  };

  const greeting = t(`home.greeting${greetingBucket(new Date(now).getHours())}`, { name: profile.displayName });
  const dateText = new Date(now).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const focusHabit = activeHabits[0];
  const focusProgressPct = activeHabits.length > 0 ? Math.round((doneToday / activeHabits.length) * 100) : 0;

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting} numberOfLines={1}>
            {greeting}
          </Text>
          <Text style={styles.dateText}>{dateText}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.pill, { backgroundColor: MINT_PILL }]}>
            <Text style={styles.pillText}>🔥 {streak}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: ROSE_PILL }]}>
            <Text style={styles.pillText}>🪙 {profile.tokens}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <PetStageCard
          pet={pet}
          sceneId={sceneId}
          animState={animState}
          speechMessage={speechMessage}
          onSpeechPress={onSpeechPress}
          onPressStage={playWithPet}
          onRename={(name) => setPet((prev) => ({ ...prev, name }))}
          renameLabel={t('home.renamePet')}
        />

        <View style={styles.ctaSection}>
          <GlassCard style={styles.focusCard}>
            <Pressable onPress={() => setShowFocus(true)} style={styles.focusCardInner}>
              <View style={styles.focusIconPill}>
                <Text style={styles.focusIconText}>⏱️</Text>
              </View>
              <View style={styles.focusTextBlock}>
                <Text style={styles.focusTitle} numberOfLines={1}>
                  {t('home.startFocusSession')}
                </Text>
                <Text style={styles.focusSubtitle} numberOfLines={1}>
                  {t('home.focusSubtitle', { minutes: focusDuration })}
                </Text>
              </View>
            </Pressable>
          </GlassCard>
          <View style={styles.durationRow}>
            {FOCUS_DURATIONS.map((mins) => (
              <Pressable
                key={mins}
                onPress={() => setFocusDuration(mins)}
                style={[styles.durationChip, focusDuration === mins && styles.durationChipActive]}
              >
                <Text style={styles.durationChipText}>{mins}m</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.focusHeaderRow}>
            <Text style={styles.sectionTitle}>{t('home.todaysFocus')}</Text>
            <Pressable onPress={() => navigation.navigate('Habits')} hitSlop={8}>
              <Text style={styles.viewAllText}>{t('home.viewAll')} →</Text>
            </Pressable>
          </View>

          <GlassCard style={styles.taskCard}>
            <View style={styles.taskCardInner}>
              {!focusHabit ? (
                <Pressable onPress={() => navigation.navigate('Habits')}>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('home.noActiveHabits')}</Text>
                </Pressable>
              ) : (
                <>
                  <View style={styles.taskRow}>
                    <HabitIcon iconKey={focusHabit.icon ?? 'timer'} size={30} />
                    <Text style={[styles.taskTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                      {focusHabit.title}
                    </Text>
                  </View>
                  <View style={[styles.barBg, { backgroundColor: colors.glassBorder }]}>
                    <View style={[styles.barFill, { width: `${focusProgressPct}%`, backgroundColor: colors.accent }]} />
                  </View>
                  <Text style={[styles.taskProgressText, { color: colors.textPrimary }]}>
                    {t('common.todayHabits', { done: doneToday, total: activeHabits.length })}
                  </Text>
                </>
              )}
            </View>
          </GlassCard>
        </View>
      </ScrollView>

      <FocusTimerModal visible={showFocus} durationMinutes={focusDuration} onClose={() => setShowFocus(false)} />
      <FocusTimerModal
        visible={Boolean(oneMinHabitId)}
        durationMinutes={1}
        habitId={oneMinHabitId}
        onClose={() => setOneMinHabitId(undefined)}
        onComplete={completeOneMinVersion}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dateText: {
    fontSize: fontSizes.xs,
    color: '#E9D5FF',
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  pill: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  pillText: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: INK,
  },
  scroll: {
    paddingTop: spacing.xs,
    paddingBottom: TAB_BAR_CLEARANCE,
    gap: spacing.md,
  },
  ctaSection: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  focusCard: {},
  focusCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  focusIconPill: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusIconText: {
    fontSize: 22,
  },
  focusTextBlock: {
    flex: 1,
  },
  focusTitle: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    fontFamily,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  focusSubtitle: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: '#E9D5FF',
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  durationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  durationChip: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    backgroundColor: 'rgba(255,255,255,0.16)',
    shadowColor: '#0F0722',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  durationChipActive: {
    backgroundColor: 'rgba(168,85,247,0.55)',
    borderColor: 'rgba(255,255,255,0.8)',
  },
  durationChipText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: fontSizes.xs,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  section: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  focusHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    fontFamily,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  viewAllText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: '#E9D5FF',
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  taskCard: {},
  taskCardInner: {
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: fontSizes.sm,
    textAlign: 'center',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  taskTitle: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    flex: 1,
  },
  barBg: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
  },
  taskProgressText: {
    fontSize: fontSizes.sm,
    textAlign: 'center',
  },
});
