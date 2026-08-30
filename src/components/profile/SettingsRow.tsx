import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { SettingsIcon, SettingsIconKey } from './SettingsIcon';
import { fontSizes, spacing } from '../../theme/styles';

const BADGE_SIZE = 44;
const GLOW_SIZE = 72;
const VIOLET_BADGE_BG = 'rgba(199, 184, 234, 0.4)';
const ROSE_BADGE_BG = 'rgba(243, 176, 195, 0.45)';
const BADGE_BORDER = 'rgba(255, 255, 255, 0.6)';
const TAP_GLOW = '#F0A0C4';

let glowGradientIdCounter = 0;

interface SettingsRowProps {
  icon: SettingsIconKey;
  label: string;
  onPress: () => void;
  danger?: boolean;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({ icon, label, onPress, danger }) => {
  const { palette: colors } = useTheme();
  const glow = useSharedValue(0);
  const gradientId = useMemo(() => `settingsRowGlow-${glowGradientIdCounter++}`, []);

  const handlePressIn = () => {
    glow.value = withSequence(withTiming(1, { duration: 120 }), withTiming(0, { duration: 650 }));
  };

  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} style={styles.row}>
      <View style={styles.badgeSlot}>
        <Animated.View style={[styles.glow, glowStyle]} pointerEvents="none">
          <Svg width={GLOW_SIZE} height={GLOW_SIZE}>
            <Defs>
              <RadialGradient id={gradientId} cx="50%" cy="72%" r="60%">
                <Stop offset="0" stopColor={TAP_GLOW} stopOpacity={0.65} />
                <Stop offset="1" stopColor={TAP_GLOW} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={GLOW_SIZE / 2} cy={GLOW_SIZE / 2} r={GLOW_SIZE / 2} fill={`url(#${gradientId})`} />
          </Svg>
        </Animated.View>
        <View style={[styles.badge, { backgroundColor: danger ? ROSE_BADGE_BG : VIOLET_BADGE_BG }]}>
          <SettingsIcon icon={icon} />
        </View>
      </View>

      <Text style={[styles.label, { color: colors.textPrimary }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[styles.chevron, { color: colors.textSecondary }]}>›</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  badgeSlot: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: GLOW_SIZE,
    height: GLOW_SIZE,
    top: -(GLOW_SIZE - BADGE_SIZE) / 2,
    left: -(GLOW_SIZE - BADGE_SIZE) / 2,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BADGE_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    fontSize: fontSizes.md,
    fontWeight: '600',
  },
  chevron: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
  },
});
