import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { GlassCard } from '../common/GlassCard';
import { HabitIcon } from './HabitIcon';
import { useTheme } from '../../context/ThemeContext';
import { Habit, HabitLog } from '../../models/types';
import { computeStreak, isDoneOn, todayKey } from '../../utils/habitStats';
import { spacing, fontSizes, radii, fontFamily } from '../../theme/styles';

interface HabitCardProps {
  habit: Habit;
  logs: HabitLog[];
  onComplete: (habit: Habit) => void;
  onSkip: (habit: Habit) => void;
  onPress?: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, logs, onComplete, onSkip, onPress }) => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const completedToday = isDoneOn(logs, todayKey());
  const streak = computeStreak(logs);
  const swipeableRef = useRef<Swipeable>(null);
  const checkScale = useSharedValue(1);

  useEffect(() => {
    checkScale.value = withSpring(1.2, { damping: 5, stiffness: 220 }, () => {
      checkScale.value = withSpring(1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completedToday]);

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const handleSwipeOpen = (direction: 'left' | 'right') => {
    swipeableRef.current?.close();
    if (direction === 'left' && !completedToday) onComplete(habit);
    if (direction === 'right') onSkip(habit);
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderLeftActions={() => (
        <View style={[styles.swipeAction, { backgroundColor: colors.success }]}>
          <Text style={styles.swipeActionText}>✓</Text>
        </View>
      )}
      renderRightActions={() => (
        <View style={[styles.swipeAction, styles.swipeActionRight, { backgroundColor: colors.danger }]}>
          <Text style={styles.swipeActionText}>✕</Text>
        </View>
      )}
      leftThreshold={64}
      rightThreshold={64}
      overshootLeft={false}
      overshootRight={false}
      onSwipeableOpen={handleSwipeOpen}
    >
      <Pressable onPress={() => onPress?.(habit)}>
        <GlassCard style={styles.card}>
          <View style={styles.content}>
            <View style={styles.iconSlot}>
              <HabitIcon iconKey={habit.icon} size={36} />
            </View>
            <View style={styles.textBlock}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                  {habit.title}
                </Text>
                {habit.survivalModeEnabled && <Text style={styles.survivalBadge}>🛟</Text>}
              </View>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
                {habit.smallestNextStep ? habit.smallestNextStep : t('habits.streak', { count: streak })}
              </Text>
            </View>
            {streak > 0 && (
              <View style={styles.streakPill}>
                <Text style={styles.streakPillText}>🔥{streak}</Text>
              </View>
            )}
            <Pressable onPress={() => onComplete(habit)}>
              <Animated.View
                style={[
                  styles.checkButton,
                  checkAnimatedStyle,
                  {
                    backgroundColor: completedToday ? colors.success : 'transparent',
                    borderColor: completedToday ? colors.success : colors.glassBorder,
                  },
                ]}
              >
                {completedToday ? <Text style={styles.checkMark}>✓</Text> : null}
              </Animated.View>
            </Pressable>
          </View>
        </GlassCard>
      </Pressable>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconSlot: {
    marginRight: spacing.sm,
  },
  textBlock: {
    flex: 1,
    marginRight: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    fontFamily,
  },
  survivalBadge: {
    marginLeft: spacing.xs,
    fontSize: fontSizes.sm,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    marginTop: 2,
  },
  streakPill: {
    marginRight: spacing.sm,
  },
  streakPillText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: radii.round,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  swipeAction: {
    flex: 1,
    marginBottom: spacing.md,
    marginRight: spacing.sm,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  swipeActionRight: {
    marginRight: 0,
    marginLeft: spacing.sm,
  },
  swipeActionText: {
    color: '#FFFFFF',
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
});
