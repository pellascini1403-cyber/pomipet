import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { PetStage } from '../components/pet/PetStage';
import { SCENE_IDS, SceneId } from '../components/pet/BackgroundScene';
import { usePetAnimState } from '../hooks/usePetAnimState';
import { FloatingClock } from '../components/pet/FloatingClock';
import { FocusTimerModal } from '../components/focus/FocusTimerModal';
import { AICoachModal } from '../components/modals/AICoachModal';
import { BrainDumpModal } from '../components/modals/BrainDumpModal';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { MainTabParamList } from '../navigation/AppNavigator';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';
import { isDoneOn, todayKey } from '../utils/habitStats';
import { spacing, fontSizes, radii } from '../theme/styles';

const SIMPLIFY_THRESHOLD = 3;

export const HomeScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();
  const { pet, profile, habits, habitLogs, setHabitLogs } = useLocalStorage();
  const { playWithPet, rewardHabitCompletion } = usePet();
  const animState = usePetAnimState(pet);
  const [showFocus, setShowFocus] = useState(false);
  const [showCoach, setShowCoach] = useState(false);
  const [showBrainDump, setShowBrainDump] = useState(false);
  const [oneMinHabitId, setOneMinHabitId] = useState<string | undefined>();

  if (!profile) return null;

  const stateLabel = pet.state === 'awake' ? t('pet.awake') : pet.state === 'asleep' ? t('home.sleeping') : t('pet.missingYou');

  const activeHabits = habits.filter((h) => h.active);
  const doneToday = activeHabits.filter((h) =>
    isDoneOn(
      habitLogs.filter((log) => log.habitId === h.habitId),
      todayKey(),
    ),
  ).length;

  const sceneId = (SCENE_IDS as string[]).includes(pet.equippedBackground)
    ? (pet.equippedBackground as SceneId)
    : undefined;

  const showMissedYouNudge = pet.state === 'missing-you' && activeHabits.length > 0;
  const showSimplifyNudge = !showMissedYouNudge && activeHabits.length > SIMPLIFY_THRESHOLD;

  const startOneMinVersion = () => {
    const target = activeHabits[0];
    if (target) setOneMinHabitId(target.habitId);
  };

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

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader
        title={t('home.greeting', { name: profile.displayName })}
        rightSlot={
          <View style={[styles.coinPill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
            <Text style={{ color: colors.textPrimary }}>🪙 {profile.tokens}</Text>
          </View>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Real-time clock & date */}
        <GlassCard style={styles.clockCard}>
          <Text style={[styles.clockText, { color: colors.textPrimary }]}>
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          <Text style={[styles.dateText, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </Text>
        </GlassCard>

        {showMissedYouNudge && (
          <GlassCard style={styles.nudgeCard}>
            <Text style={[styles.nudgeText, { color: colors.textPrimary }]}>{t('common.missedYou')}</Text>
            <GlassButton title={t('common.oneMinVersion')} onPress={startOneMinVersion} primary style={styles.nudgeButton} />
          </GlassCard>
        )}

        {showSimplifyNudge && (
          <Pressable onPress={() => navigation.navigate('Habits')}>
            <GlassCard style={styles.nudgeCard}>
              <Text style={[styles.nudgeText, { color: colors.textPrimary }]}>{t('common.simplifyTo3')}</Text>
            </GlassCard>
          </Pressable>
        )}

        <View style={styles.petSection}>
          <Pressable onPress={playWithPet}>
            <PetStage pet={pet} sceneId={sceneId} animState={animState} />
          </Pressable>
          <Text style={[styles.petName, { color: colors.textPrimary }]}>{pet.name}</Text>
          <View style={styles.clockOverlay}>
            <FloatingClock label={stateLabel} />
          </View>
        </View>

        {/* Combined energy + today's-progress status card */}
        <GlassCard style={styles.statusCard}>
          <View style={styles.row}>
            <Text style={{ color: colors.textSecondary }}>{t('home.energyLabel')}</Text>
            <Text style={{ color: colors.textPrimary, fontWeight: 'bold' }}>{Math.round(pet.energy)}%</Text>
          </View>
          <View style={[styles.barBg, { backgroundColor: colors.glassBorder }]}>
            <View style={[styles.barFill, { width: `${Math.round(pet.energy)}%`, backgroundColor: colors.accent }]} />
          </View>

          {activeHabits.length > 0 && (
            <Text style={[styles.neutralCounter, { color: colors.textPrimary }]}>
              {t('common.todayHabits', { done: doneToday, total: activeHabits.length })}
            </Text>
          )}
        </GlassCard>

        <GlassButton title={t('common.startNow')} primary onPress={() => setShowFocus(true)} style={styles.startBtn} />

        <View style={styles.actions}>
          <GlassButton
            title={`🤖 ${t('home.askCoach')}`}
            onPress={() => setShowCoach(true)}
            style={styles.actionButton}
          />
          <GlassButton
            title={`🧠 ${t('common.brainDump')}`}
            onPress={() => setShowBrainDump(true)}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>

      <FocusTimerModal visible={showFocus} onClose={() => setShowFocus(false)} />
      <AICoachModal visible={showCoach} onClose={() => setShowCoach(false)} />
      <BrainDumpModal visible={showBrainDump} onClose={() => setShowBrainDump(false)} />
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
  scroll: {
    padding: spacing.md,
    paddingBottom: TAB_BAR_CLEARANCE,
    gap: spacing.md,
  },
  coinPill: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  clockCard: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  clockText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: fontSizes.sm,
  },
  nudgeCard: {
    alignItems: 'center',
  },
  nudgeText: {
    fontSize: fontSizes.sm,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  nudgeButton: {
    width: '100%',
  },
  petSection: {
    alignItems: 'center',
  },
  petName: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  clockOverlay: {
    marginTop: spacing.sm,
  },
  statusCard: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  neutralCounter: {
    fontSize: fontSizes.sm,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  startBtn: {
    width: '100%',
  },
  actions: {
    gap: spacing.sm,
  },
  actionButton: {
    width: '100%',
  },
});
