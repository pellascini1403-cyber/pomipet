import React, { useMemo } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { useAccessibility } from '../../context/AccessibilityContext';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle | (ViewStyle | false | undefined)[];
  intensity?: number;
}

let gradientIdCounter = 0;

// The app's shared "Liquid Glass" material: a translucent white -> violet
// diagonal gradient over a frosted blur, a glossy bright-top-left ->
// faint-bottom-right edge, a thin inner top highlight (faking the inset
// highlight a plain RN shadow can't do), and a deep ambient shadow.
//
// `style` (sizing: width/flex/margin/alignSelf) lands on the OUTER wrapper
// so grid/row layouts keep working; the inner surface always stretches to
// fill it and is where `children` actually render, so a caller wanting to
// center its own content should wrap its children in its own
// `<View style={{ alignItems: 'center' }}>` rather than passing alignItems
// here - see ShopScreen/InventoryScreen/StatsScreen/OnboardingScreen.
export const GlassCard: React.FC<GlassCardProps> = ({ children, style, intensity = 55 }) => {
  const { reduceEffects } = useAccessibility();
  const gradientId = useMemo(() => `glassCardEdge-${gradientIdCounter++}`, []);

  if (reduceEffects) {
    return (
      <View style={[styles.shadowWrap, style]}>
        <View style={styles.solidFallback}>{children}</View>
      </View>
    );
  }

  return (
    <View style={[styles.shadowWrap, style]}>
      <BlurView intensity={intensity} tint="dark" style={styles.surface}>
        <LinearGradient
          colors={['rgba(255,255,255,0.25)', 'rgba(168,85,247,0.35)', 'rgba(109,40,217,0.45)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.innerHighlight} pointerEvents="none" />
        <View style={styles.content}>{children}</View>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.6} />
              <Stop offset="1" stopColor="#D8B4FE" stopOpacity={0.2} />
            </SvgLinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" rx={24} ry={24} fill="none" stroke={`url(#${gradientId})`} strokeWidth={1.5} />
        </Svg>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: 24,
    shadowColor: '#0F0722',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 14,
  },
  surface: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  solidFallback: {
    borderRadius: 24,
    padding: 16,
    backgroundColor: 'rgba(109, 40, 217, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  innerHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  content: {
    padding: 16,
  },
});
