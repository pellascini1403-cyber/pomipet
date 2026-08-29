import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { ChunkyButton } from '../components/common/ChunkyButton';
import { PetFrame } from '../components/pet/PetFrame';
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
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';
import { isDoneOn, todayKey } from '../utils/habitStats';
import { spacing, fontSizes, radii } from '../theme/styles';

const SIMPLIFY_THRESHOLD = 3;

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const TimeBadge: React.FC = () => {
  const { palette: colors } = useTheme();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={[styles.timeBadge, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
      <Text style={[styles.timeText, { color: colors.textPrimary }]}>
        {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
};

const CurrencyRow: React.FC<{ tokens: number; gems: number }> = ({ tokens, gems }) => {
  const { palette: colors } = useTheme();
  const pillStyle = [styles.coinPill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }];
  return (
    <View style={styles.currencyRow}>
      <View style={pillStyle}>
        <Text style={{ color: colors.textPrimary }}>🪙 {tokens}</Text>
      </View>
      <View style={pillStyle}>
        <Text style={{ color: colors.textPrimary }}>💎 {gems}</Text>
      </View>
    </View>
  );
};

export const HomeScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<HomeNavigationProp>();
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
        leftSlot={<TimeBadge />}
        rightSlot={<CurrencyRow tokens={profile.tokens} gems={profile.gems} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable onPress={playWithPet}>
          <PetFrame>
            <PetStage pet={pet} sceneId={sceneId} animState={animState} />
          </PetFrame>
        </Pressable>
        <Text style={[styles.petName, { color: colors.textPrimary }]}>{pet.name}</Text>
        <View style={styles.clockOverlay}>
          <FloatingClock label={stateLabel} />
        </View>

        <View style={styles.buttonRow}>
          <ChunkyButton
            emoji="🎒"
            label={t('inventory.title')}
            onPress={() => navigation.navigate('Inventory')}
            fill="#BEE3F8"
            ledge="#8FBFE0"
            outline="#5C4530"
          />
          <ChunkyButton
            emoji="⏱️"
            label={t('common.startNow')}
            onPress={() => setShowFocus(true)}
            fill="#FFD97D"
            ledge="#F0B94D"
            outline="#5C4530"
            large
          />
          <ChunkyButton
            emoji="⚙️"
            label={t('profile.title')}
            onPress={() => navigation.navigate('Profile')}
            fill="#E2D9F3"
            ledge="#C7B8EA"
            outline="#5C4530"
          />
        </View>

        <View style={styles.section}>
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
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: TAB_BAR_CLEARANCE,
    gap: spacing.sm,
  },
  timeBadge: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  timeText: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
  },
  currencyRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  coinPill: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  petName: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  clockOverlay: {
    marginTop: spacing.xs,
  },
  buttonRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  section: {
    alignSelf: 'stretch',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    marginTop: spacing.sm,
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
  actions: {
    gap: spacing.sm,
  },
  actionButton: {
    width: '100%',
  },
});
