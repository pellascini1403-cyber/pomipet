import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { fontFamily } from '../../theme/styles';

const BUTTON_HEIGHT = 64;
const LEDGE_HEIGHT = 6;
const PRESS_DURATION = 90;

interface ChunkyButtonProps {
  emoji: string;
  label: string;
  subtitle?: string;
  onPress: () => void;
  fill: string;
  ledge: string;
  outline: string;
  style?: ViewStyle;
  large?: boolean;
  radius?: number;
  height?: number;
}

// A chunky "gumball" button: a colored top face sitting on a darker bottom
// ledge, both pinned to exact pixel heights (not intrinsic content height) so
// the press animation's math is deterministic. Pressing slides the face down
// by exactly LEDGE_HEIGHT, fully covering the ledge for a tactile 3D push
// effect, then springs back on release.
export const ChunkyButton: React.FC<ChunkyButtonProps> = ({
  emoji,
  label,
  subtitle,
  onPress,
  fill,
  ledge,
  outline,
  style,
  large = false,
  radius,
  height = BUTTON_HEIGHT,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;
  const faceHeight = height - LEDGE_HEIGHT;

  const animateTo = (value: number) => {
    Animated.timing(pressAnim, { toValue: value, duration: PRESS_DURATION, useNativeDriver: true }).start();
  };

  const handlePressIn = () => animateTo(1);
  const handlePressOut = () => animateTo(0);
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const translateY = pressAnim.interpolate({ inputRange: [0, 1], outputRange: [0, LEDGE_HEIGHT] });

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.wrap, { height }, large && styles.wrapLarge, style]}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${label}. ${subtitle}` : label}
    >
      <View
        style={[styles.ledge, { top: LEDGE_HEIGHT, height: faceHeight, backgroundColor: ledge, borderColor: outline, borderRadius: radius ?? 20 }]}
      />
      <Animated.View
        style={[
          styles.face,
          { height: faceHeight, backgroundColor: fill, borderColor: outline, borderRadius: radius ?? 20, transform: [{ translateY }] },
        ]}
      >
        <View style={subtitle ? styles.contentRow : undefined}>
          <Text style={[styles.emoji, large && styles.emojiLarge, Boolean(subtitle) && styles.emojiWithSubtitle]}>{emoji}</Text>
          <Text style={[styles.label, large && styles.labelLarge, Boolean(subtitle) && styles.labelWithSubtitle]} numberOfLines={1}>
            {label}
          </Text>
        </View>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  wrapLarge: {
    flex: 1.3,
  },
  ledge: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderWidth: 2.5,
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    gap: 2,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emoji: {
    fontSize: 20,
  },
  emojiLarge: {
    fontSize: 24,
  },
  emojiWithSubtitle: {
    fontSize: 22,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily,
    color: '#3D2F22',
  },
  labelLarge: {
    fontSize: 12,
  },
  labelWithSubtitle: {
    fontSize: 16,
  },
  subtitle: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#6B5A46',
    marginTop: 2,
  },
});
