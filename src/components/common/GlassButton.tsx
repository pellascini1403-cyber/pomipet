import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';
import { fontFamily } from '../../theme/styles';
import { GlassCard } from './GlassCard';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  primary?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  primary = false,
}) => {
  const { palette } = useTheme();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8} style={style}>
      <GlassCard
        style={[
          styles.btn,
          primary && { backgroundColor: palette.accent, borderColor: 'rgba(255,255,255,0.7)' },
        ]}
      >
        <Text
          style={[
            styles.text,
            { color: primary ? '#FFFFFF' : palette.textPrimary },
            textStyle,
          ]}
        >
          {title}
        </Text>
      </GlassCard>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    minHeight: 48, // Accessibility target
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
    fontFamily,
  },
});
