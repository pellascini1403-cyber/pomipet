import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { radii, spacing, fontSizes, fontFamily } from '../../theme/styles';

type Variant = 'primary' | 'secondary' | 'ghost';

interface GlassButtonProps {
  label: string;
  onPress: () => void;
  icon?: string;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  label,
  onPress,
  icon,
  variant = 'primary',
  disabled,
  loading,
  style,
}) => {
  const { palette: colors } = useTheme();

  const backgroundColor =
    variant === 'primary' ? colors.accent : variant === 'secondary' ? colors.accentSoft : 'transparent';
  const textColor = variant === 'ghost' ? colors.textPrimary : colors.textInverse;

  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor, borderColor: colors.glassBorder, opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
        variant === 'ghost' && styles.ghostBorder,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.label, { color: textColor }]}>
          {icon ? `${icon} ` : ''}
          {label}
        </Text>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.round,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  ghostBorder: {
    borderWidth: 1,
  },
  label: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    fontFamily,
  },
});
