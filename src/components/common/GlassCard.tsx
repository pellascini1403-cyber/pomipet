import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';
import { useAccessibility } from '../../context/AccessibilityContext';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle | (ViewStyle | false | undefined)[];
  intensity?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, style, intensity = 40 }) => {
  const { palette } = useTheme();
  const { reduceEffects } = useAccessibility();

  if (reduceEffects) {
    return (
      <View
        style={[
          styles.solidFallback,
          { backgroundColor: palette.glassBg, borderColor: palette.glassBorder },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <BlurView
      intensity={intensity}
      tint="light"
      style={[
        styles.glass,
        {
          borderColor: palette.glassBorder,
          backgroundColor: palette.glassBg,
        },
        style,
      ]}
    >
      {children}
    </BlurView>
  );
};

const styles = StyleSheet.create({
  glass: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 16,
    overflow: 'hidden',
  },
  solidFallback: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 16,
  },
});
