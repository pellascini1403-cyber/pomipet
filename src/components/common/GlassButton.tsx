import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily } from '../../theme/styles';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  primary?: boolean;
}

let gradientIdCounter = 0;

// Standalone Liquid Glass button (doesn't delegate to GlassCard - a button's
// text needs to be centered by a FIXED internal layout regardless of what
// sizing style a caller passes, whereas GlassCard's contract hands `style`
// to the outer wrapper for arbitrary grid/row layouts). `style` here only
// ever carries sizing (flex/width/margin) across this app's call sites.
export const GlassButton: React.FC<GlassButtonProps> = ({ title, onPress, style, textStyle, primary = false }) => {
  const { palette } = useTheme();
  const { reduceEffects } = useAccessibility();
  const gradientId = useMemo(() => `glassButtonEdge-${gradientIdCounter++}`, []);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    onPress();
  };

  const textColor = primary ? '#FFFFFF' : palette.textPrimary;

  return (
    <Pressable onPress={handlePress} style={[styles.shadowWrap, style]}>
      {reduceEffects ? (
        <View style={[styles.surface, { backgroundColor: primary ? palette.accent : 'rgba(109, 40, 217, 0.55)' }]}>
          <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
        </View>
      ) : (
        <BlurView intensity={50} tint="dark" style={styles.surface}>
          <LinearGradient
            colors={
              primary
                ? [palette.accent, palette.accent]
                : ['rgba(255,255,255,0.25)', 'rgba(168,85,247,0.35)', 'rgba(109,40,217,0.45)']
            }
            locations={primary ? undefined : [0, 0.5, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.6} />
                <Stop offset="1" stopColor="#D8B4FE" stopOpacity={0.2} />
              </SvgLinearGradient>
            </Defs>
            <Rect x={0} y={0} width="100%" height="100%" rx={30} ry={30} fill="none" stroke={`url(#${gradientId})`} strokeWidth={1.5} />
          </Svg>
        </BlurView>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: 30,
    shadowColor: '#0F0722',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  surface: {
    borderRadius: 30,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    minHeight: 48, // Accessibility target
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
    fontFamily,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
