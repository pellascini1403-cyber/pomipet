import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily } from '../../theme/styles';

export type GlowTint = 'pink' | 'lavender';

// Signature pastel pink/lavender pair per tint: [gradient center, gradient
// edge, ambient glow shadow color]. Deliberately fixed art (like the other
// hand-drawn stage chrome), not theme-preset-driven - this is the app's own
// glassmorphism accent language, not a themable surface. Pink is tuned as a
// paler, softer wash (closer to rgba(244,114,182,0.4) blended over a light
// background) than a fully saturated fill, for the Store's daily-reward glass.
const TINTS: Record<GlowTint, { center: string; edge: string; glow: string }> = {
  pink: { center: '#FCD3E7', edge: '#F7A8CE', glow: '#F472B6' },
  lavender: { center: '#E4D8FA', edge: '#C4AEEB', glow: '#8F6FD9' },
};

// One full "heartbeat" cycle, in ms: quick bloom up, easing back to rest,
// then a hold before the next beat.
const PULSE_CYCLE_MS = 5000;

interface GlowCardProps {
  icon: string;
  title: string;
  subtitle?: string;
  tint: GlowTint;
  onPress?: () => void;
  style?: ViewStyle;
  // Single-row layout with a much shorter minHeight, for banners that sit
  // alongside other controls (e.g. Store's daily-reward strip) rather than
  // standing alone as a featured card.
  compact?: boolean;
  // Gentle, low-saturation heartbeat: a soft scale-up + glow bloom every
  // PULSE_CYCLE_MS, easing back to rest. Used to draw a light amount of
  // attention to a still-unclaimed reward without being distracting.
  pulse?: boolean;
}

let gradientIdCounter = 0;

// A glowing iOS-style glassmorphism surface: a radial pink/lavender wash over
// a frosted blur, a bright top/left inner-border highlight, an icon in a
// translucent circular badge top-left, and bold white type bottom-left. Used
// for the app's few genuine standout surfaces (a primary CTA, a featured
// banner) - most buttons and cards keep the plain frosted GlassCard/
// GlassButton look; this is deliberately not a blanket replacement.
export const GlowCard: React.FC<GlowCardProps> = ({ icon, title, subtitle, tint, onPress, style, compact, pulse }) => {
  const { reduceEffects } = useAccessibility();
  const colors = TINTS[tint];
  const gradientId = React.useMemo(() => `glow-gradient-${gradientIdCounter++}`, []);

  const beat = useSharedValue(0);

  useEffect(() => {
    if (!pulse || reduceEffects) {
      beat.value = 0;
      return;
    }
    beat.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 260 }),
        withTiming(0, { duration: 900 }),
        withTiming(0, { duration: Math.max(PULSE_CYCLE_MS - 1160, 0) }),
      ),
      -1,
      false,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pulse, reduceEffects]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(beat.value, [0, 1], [1, 1.03]) }],
    shadowOpacity: interpolate(beat.value, [0, 1], [0.45, 0.85]),
    shadowRadius: interpolate(beat.value, [0, 1], [18, 30]),
  }));

  const content = (
    <Animated.View style={[styles.glowWrap, { shadowColor: colors.glow }, style, pulseStyle]}>
      {reduceEffects ? (
        <View style={[styles.surface, compact ? styles.surfaceCompact : styles.solidFallback, { backgroundColor: colors.edge }]}>
          <CardBody icon={icon} title={title} subtitle={subtitle} compact={compact} />
        </View>
      ) : (
        <BlurView intensity={55} tint="dark" style={[styles.surface, compact && styles.surfaceCompact]}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id={gradientId} cx="28%" cy="22%" r="85%">
                <Stop offset="0" stopColor={colors.center} stopOpacity={0.92} />
                <Stop offset="1" stopColor={colors.edge} stopOpacity={0.85} />
              </RadialGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
          </Svg>
          <View style={styles.borderHighlight} pointerEvents="none" />
          <CardBody icon={icon} title={title} subtitle={subtitle} compact={compact} />
        </BlurView>
      )}
    </Animated.View>
  );

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pressWrap, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
};

const CardBody: React.FC<{ icon: string; title: string; subtitle?: string; compact?: boolean }> = ({
  icon,
  title,
  subtitle,
  compact,
}) => (
  <View style={[styles.content, compact && styles.contentCompact]}>
    <View style={[styles.iconPill, compact && styles.iconPillCompact]}>
      <Text style={styles.iconText}>{icon}</Text>
    </View>
    <View style={[styles.textBlock, compact && styles.textBlockCompact]}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  </View>
);

const styles = StyleSheet.create({
  glowWrap: {
    borderRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.55,
    shadowRadius: 22,
    elevation: 12,
  },
  pressWrap: {
    width: '100%',
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  surface: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    minHeight: 120,
  },
  surfaceCompact: {
    minHeight: 64,
  },
  solidFallback: {
    width: '100%',
    minHeight: 120,
  },
  borderHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.75)',
    borderLeftColor: 'rgba(255,255,255,0.6)',
    borderRightColor: 'rgba(255,255,255,0.15)',
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
  },
  contentCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 12,
    gap: 12,
  },
  iconPill: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  iconPillCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignSelf: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  textBlock: {
    marginTop: 12,
  },
  textBlockCompact: {
    flex: 1,
    marginTop: 0,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
    marginTop: 2,
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
