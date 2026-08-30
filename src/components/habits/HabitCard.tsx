import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Gesture, GestureDetector, Swipeable } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useAccessibility } from '../../context/AccessibilityContext';
import { HabitGlowIcon } from './HabitGlowIcon';
import { ProgressRing } from './ProgressRing';
import { Habit, HabitLog } from '../../models/types';
import { computeStreak, isDoneOn, todayKey } from '../../utils/habitStats';
import { spacing, fontSizes, radii, fontFamily } from '../../theme/styles';

const GLASS_BG = 'rgba(216, 180, 254, 0.35)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.6)';
const TAP_GLOW = '#F0A0C4';

interface HabitCardProps {
  habit: Habit;
  logs: HabitLog[];
  onComplete: (habit: Habit) => void;
  onSkip: (habit: Habit) => void;
  onSetProgress: (habit: Habit, progressValue: number, isDone: boolean) => void;
  onPress?: (habit: Habit) => void;
}

function formatMinSec(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, logs, onComplete, onSkip, onSetProgress, onPress }) => {
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 28, tint: 'light' as const };

  const today = todayKey();
  const todayLog = logs.find((log) => log.date === today);
  const completedToday = isDoneOn(logs, today);
  const streak = computeStreak(logs);
  const mechanic = habit.mechanic ?? 'hold';

  const goalCount = habit.goalCount ?? 4;
  const [currentCount, setCurrentCount] = useState(todayLog?.progressValue ?? (completedToday ? goalCount : 0));

  const goalSeconds = (habit.goalMinutes ?? 15) * 60;
  const [elapsedSeconds, setElapsedSeconds] = useState((todayLog?.progressValue ?? (completedToday ? habit.goalMinutes ?? 15 : 0)) * 60);
  const [isPlaying, setIsPlaying] = useState(false);

  const progress = useSharedValue(0);
  const cardScale = useSharedValue(1);
  const waveOpacity = useSharedValue(0);
  // 1 at rest (opacity 1 - progress = 0, hidden); trigger resets to 0 and
  // animates back up to 1 so the reward pops in, floats, then fades out.
  const particleProgress = useSharedValue(1);
  const badgeGlow = useSharedValue(0);

  const triggerCelebration = () => {
    cardScale.value = withSequence(
      withSpring(0.96, { damping: 8, stiffness: 300 }),
      withSpring(1.04, { damping: 6, stiffness: 260 }),
      withSpring(1, { damping: 10, stiffness: 200 }),
    );
    waveOpacity.value = withSequence(withTiming(0.85, { duration: 150 }), withTiming(0, { duration: 700 }));
    particleProgress.value = 0;
    particleProgress.value = withTiming(1, { duration: 900 });
  };

  const flashBadgeGlow = () => {
    badgeGlow.value = withSequence(withTiming(1, { duration: 120 }), withTiming(0, { duration: 650 }));
  };

  // Keep the ring in sync with whichever mechanic drives this card's
  // progress; the 'hold' gesture below also writes to `progress` directly
  // during the press so the ring fills live over the 1-second hold.
  useEffect(() => {
    let fraction = 0;
    if (mechanic === 'counter') fraction = goalCount > 0 ? Math.min(1, currentCount / goalCount) : 0;
    else if (mechanic === 'timer') fraction = goalSeconds > 0 ? Math.min(1, elapsedSeconds / goalSeconds) : 0;
    else fraction = completedToday ? 1 : 0;
    progress.value = withTiming(fraction, { duration: 350 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mechanic, currentCount, goalCount, elapsedSeconds, goalSeconds, completedToday]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => Math.min(prev + 1, goalSeconds));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, goalSeconds]);

  useEffect(() => {
    if (mechanic !== 'timer' || completedToday) return;
    if (elapsedSeconds >= goalSeconds && goalSeconds > 0) {
      setIsPlaying(false);
      onSetProgress(habit, habit.goalMinutes ?? 15, true);
      triggerCelebration();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSeconds]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: cardScale.value }] }));
  const waveStyle = useAnimatedStyle(() => ({ opacity: waveOpacity.value }));
  const particleStyle = useAnimatedStyle(() => ({
    opacity: 1 - particleProgress.value,
    transform: [{ translateY: -particleProgress.value * 36 }],
  }));
  const badgeGlowStyle = useAnimatedStyle(() => ({ opacity: badgeGlow.value }));

  const togglePlay = () => {
    flashBadgeGlow();
    const next = !isPlaying;
    setIsPlaying(next);
    if (!next) onSetProgress(habit, Math.floor(elapsedSeconds / 60), false);
  };

  const handleTapCounter = () => {
    flashBadgeGlow();
    if (completedToday) {
      setCurrentCount(0);
      onSetProgress(habit, 0, false);
      return;
    }
    const next = currentCount + 1;
    setCurrentCount(Math.min(next, goalCount));
    if (next >= goalCount) {
      onSetProgress(habit, goalCount, true);
      triggerCelebration();
    } else {
      onSetProgress(habit, next, false);
    }
  };

  const handleToggleTap = () => {
    flashBadgeGlow();
    if (!completedToday) triggerCelebration();
    onComplete(habit);
  };

  const handleHoldComplete = () => {
    if (completedToday) return;
    triggerCelebration();
    onComplete(habit);
  };

  const holdGesture = Gesture.LongPress()
    .minDuration(1000)
    .onBegin(() => {
      badgeGlow.value = withTiming(1, { duration: 900 });
      progress.value = withTiming(1, { duration: 1000 });
    })
    .onStart(() => {
      runOnJS(handleHoldComplete)();
    })
    .onFinalize((_event, success) => {
      badgeGlow.value = withTiming(0, { duration: 300 });
      if (!success) {
        progress.value = withTiming(completedToday ? 1 : 0, { duration: 200 });
      }
    });

  const swipeableRef = React.useRef<Swipeable>(null);
  const canSwipeComplete = mechanic === 'toggle' || mechanic === 'hold';

  const handleSwipeOpen = (direction: 'left' | 'right') => {
    swipeableRef.current?.close();
    if (direction === 'left' && canSwipeComplete && !completedToday) {
      triggerCelebration();
      onComplete(habit);
    }
    if (direction === 'right') onSkip(habit);
  };

  const ringCenter = (() => {
    if (mechanic === 'timer') {
      return (
        <Pressable onPress={togglePlay} hitSlop={6}>
          <Text style={styles.ringGlyph}>{isPlaying ? '⏸' : '▶'}</Text>
        </Pressable>
      );
    }
    if (mechanic === 'counter') {
      return (
        <Pressable onPress={handleTapCounter} hitSlop={6}>
          <Text style={styles.ringCount}>
            {currentCount}/{goalCount}
          </Text>
        </Pressable>
      );
    }
    return <Text style={styles.ringGlyph}>{completedToday ? '✓' : ''}</Text>;
  })();

  const statusText = (() => {
    if (mechanic === 'timer') return `${formatMinSec(elapsedSeconds)} / ${formatMinSec(goalSeconds)}`;
    if (mechanic === 'counter') return `${currentCount} of ${goalCount} glasses`;
    if (mechanic === 'toggle') return completedToday ? 'Done today' : 'Tap to complete';
    return completedToday ? 'Done today' : 'Hold 1s to complete';
  })();

  const cardBody = (
    <Animated.View style={cardAnimatedStyle}>
      <Surface {...surfaceProps} style={[styles.surface, reduceEffects && styles.surfaceFallback]}>
        <View style={styles.tint} pointerEvents="none" />
        <Animated.View style={[styles.wave, waveStyle]} pointerEvents="none" />

        <View style={styles.row}>
          <View style={styles.badgeSlot}>
            <Animated.View style={[styles.badgeGlow, badgeGlowStyle]} pointerEvents="none" />
            <View style={styles.badge}>
              <HabitGlowIcon icon={habit.icon ?? 'timer'} />
            </View>
          </View>

          <View style={styles.textBlock}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={1}>
                {habit.title}
              </Text>
              {habit.survivalModeEnabled && <Text style={styles.survivalBadge}>🛟</Text>}
            </View>
            <Text style={styles.status} numberOfLines={1}>
              {statusText}
            </Text>
            {streak > 0 && <Text style={styles.streak}>🔥 {streak} day streak</Text>}
          </View>

          <ProgressRing progress={progress} size={54} strokeWidth={5}>
            {ringCenter}
          </ProgressRing>
        </View>

        <View style={styles.particleWrap} pointerEvents="none">
          <Animated.Text style={[styles.particle, particleStyle]}>+5 Tokens</Animated.Text>
        </View>

        <View style={styles.border} pointerEvents="none" />
      </Surface>
    </Animated.View>
  );

  return (
    <Swipeable
      ref={swipeableRef}
      renderLeftActions={
        canSwipeComplete
          ? () => (
              <View style={[styles.swipeAction, styles.swipeActionLeft]}>
                <Text style={styles.swipeActionText}>✓</Text>
              </View>
            )
          : undefined
      }
      renderRightActions={() => (
        <View style={[styles.swipeAction, styles.swipeActionRight]}>
          <Text style={styles.swipeActionText}>✕</Text>
        </View>
      )}
      leftThreshold={64}
      rightThreshold={64}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableOpen={handleSwipeOpen}
    >
      {mechanic === 'hold' ? (
        <GestureDetector gesture={holdGesture}>{cardBody}</GestureDetector>
      ) : mechanic === 'toggle' ? (
        <Pressable onPress={handleToggleTap}>{cardBody}</Pressable>
      ) : (
        <Pressable onPress={() => onPress?.(habit)}>{cardBody}</Pressable>
      )}
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  surface: {
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  surfaceFallback: {
    backgroundColor: 'rgba(216, 180, 254, 0.55)',
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: GLASS_BG,
  },
  wave: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(240, 160, 196, 0.35)',
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  badgeSlot: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeGlow: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: TAP_GLOW,
    opacity: 0,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    fontFamily,
    color: '#3D2738',
    flexShrink: 1,
  },
  survivalBadge: {
    fontSize: fontSizes.sm,
  },
  status: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: '#5C4A6E',
  },
  streak: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    color: '#8A6D9E',
  },
  ringGlyph: {
    fontSize: fontSizes.md,
    color: '#5C4A6E',
  },
  ringCount: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: '#5C4A6E',
  },
  particleWrap: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.lg,
  },
  particle: {
    fontSize: fontSizes.sm,
    fontWeight: '800',
    color: '#E8749F',
  },
  swipeAction: {
    flex: 1,
    marginBottom: spacing.md,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  swipeActionLeft: {
    backgroundColor: '#8FCB9F',
    marginRight: spacing.sm,
  },
  swipeActionRight: {
    backgroundColor: '#E8749F',
    marginLeft: spacing.sm,
  },
  swipeActionText: {
    color: '#FFFFFF',
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
});
