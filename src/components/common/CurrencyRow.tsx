import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useAccessibility } from '../../context/AccessibilityContext';
import { spacing, fontSizes, fontFamily } from '../../theme/styles';

interface CurrencyRowProps {
  tokens: number;
  gems: number;
}

// Signature translucent violet glass, matching the app's other glass chrome
// (tab bar, accordions) - fixed, not theme-preset-driven.
const GLASS_BG = 'rgba(216, 180, 254, 0.35)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.55)';

let iconGradientIdCounter = 0;

const SilverCoinIcon: React.FC<{ size: number }> = ({ size }) => {
  const gradientId = useMemo(() => `currencyCoinGradient-${iconGradientIdCounter++}`, []);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id={gradientId} x1="15%" y1="10%" x2="85%" y2="90%">
          <Stop offset="0" stopColor="#F6F7FB" />
          <Stop offset="1" stopColor="#ADB1C4" />
        </LinearGradient>
      </Defs>
      <Circle cx={12} cy={12} r={10} fill={`url(#${gradientId})`} stroke="#8B8FA3" strokeWidth={1} />
      <Circle cx={12} cy={12} r={6.5} fill="none" stroke="#8B8FA3" strokeWidth={1} opacity={0.55} />
    </Svg>
  );
};

const DiamondIcon: React.FC<{ size: number }> = ({ size }) => {
  const gradientId = useMemo(() => `currencyGemGradient-${iconGradientIdCounter++}`, []);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0" stopColor="#EAD9FF" />
          <Stop offset="1" stopColor="#B98CF0" />
        </LinearGradient>
      </Defs>
      <Path d="M6 8 L18 8 L21 11 L12 21 L3 11 Z" fill={`url(#${gradientId})`} stroke="#8F6FD9" strokeWidth={1} strokeLinejoin="round" />
      <Path d="M6 8 L9 11 L15 11 L18 8" fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={0.8} />
      <Path d="M9 11 L12 21 M15 11 L12 21" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={0.6} />
    </Svg>
  );
};

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 22, tint: 'light' as const };

  return (
    <Surface {...surfaceProps} style={[styles.pill, reduceEffects && styles.pillFallback]}>
      <View style={styles.pillTint} pointerEvents="none" />
      <View style={styles.pillContent}>{children}</View>
      <View style={styles.pillBorder} pointerEvents="none" />
    </Surface>
  );
};

export const CurrencyRow: React.FC<CurrencyRowProps> = ({ tokens, gems }) => (
  <View style={styles.row}>
    <Pill>
      <SilverCoinIcon size={16} />
      <Text style={styles.value}>{tokens}</Text>
    </Pill>
    <Pill>
      <DiamondIcon size={16} />
      <Text style={styles.value}>{gems}</Text>
    </Pill>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginRight: spacing.md,
  },
  pill: {
    borderRadius: 999,
    overflow: 'hidden',
  },
  pillFallback: {
    backgroundColor: 'rgba(216, 180, 254, 0.55)',
  },
  pillTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: GLASS_BG,
  },
  pillBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  pillContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  value: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    fontFamily,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
