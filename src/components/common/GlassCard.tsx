import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';
import { useLocalStorage } from '../../context/LocalStorageContext';
import { radii, glassShadow } from '../../theme/styles';

interface GlassCardProps extends ViewProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  padded?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 40,
  padded = true,
  ...rest
}) => {
  const { colors, isDark } = useTheme();
  const { profile } = useLocalStorage();
  const effectiveIntensity = profile?.reduceEffects ? Math.min(intensity, 12) : intensity;

  return (
    <View
      style={[
        styles.wrapper,
        { shadowColor: colors.shadow, borderColor: colors.glassBorder },
        style,
      ]}
      {...rest}
    >
      <BlurView
        intensity={effectiveIntensity}
        tint={isDark ? 'dark' : 'light'}
        style={[StyleSheet.absoluteFill, styles.blur]}
      />
      <View style={[styles.overlay, { backgroundColor: colors.glass }, padded && styles.padded]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
    ...glassShadow,
  },
  blur: {
    borderRadius: radii.lg,
  },
  overlay: {
    borderRadius: radii.lg,
  },
  padded: {
    padding: 16,
  },
});
