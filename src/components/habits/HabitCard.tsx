import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../common/GlassCard';
import { useTheme } from '../../context/ThemeContext';
import { Habit } from '../../models/types';
import { spacing, fontSizes, radii } from '../../theme/styles';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

interface HabitCardProps {
  habit: Habit;
  onToggleComplete: (habit: Habit) => void;
  onPress?: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggleComplete, onPress }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const completedToday = habit.completedDates.includes(todayKey());

  return (
    <Pressable onPress={() => onPress?.(habit)}>
      <GlassCard style={styles.card}>
        <View style={[styles.colorDot, { backgroundColor: habit.color }]} />
        <View style={styles.content}>
          <Text style={styles.emoji}>{habit.emoji}</Text>
          <View style={styles.textBlock}>
            <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
              {habit.title}
            </Text>
            <Text style={[styles.streak, { color: colors.textSecondary }]}>
              {t('habits.streak', { count: habit.streak })}
            </Text>
          </View>
          <Pressable
            onPress={() => onToggleComplete(habit)}
            style={[
              styles.checkButton,
              {
                backgroundColor: completedToday ? colors.success : 'transparent',
                borderColor: completedToday ? colors.success : colors.glassBorder,
              },
            ]}
          >
            {completedToday ? <Text style={styles.checkMark}>✓</Text> : null}
          </Pressable>
        </View>
      </GlassCard>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  colorDot: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 4,
    borderTopLeftRadius: radii.lg,
    borderBottomLeftRadius: radii.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: fontSizes.xl,
    marginRight: spacing.md,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: fontSizes.md,
    fontWeight: '600',
  },
  streak: {
    fontSize: fontSizes.sm,
    marginTop: 2,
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
});
