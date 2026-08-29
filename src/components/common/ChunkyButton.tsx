import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { fontFamily } from '../../theme/styles';

const BUTTON_HEIGHT = 64;
const LEDGE_HEIGHT = 6;
const FACE_HEIGHT = BUTTON_HEIGHT - LEDGE_HEIGHT;
const PRESS_DURATION = 90;

interface ChunkyButtonProps {
  emoji: string;
  label: string;
  onPress: () => void;
  fill: string;
  ledge: string;
  outline: string;
  style?: ViewStyle;
  large?: boolean;
  radius?: number;
}

// A chunky "gumball" button: a colored top face sitting on a darker bottom
// ledge, both pinned to exact pixel heights (not intrinsic content height) so
// the press animation's math is deterministic. Pressing slides the face down
// by exactly LEDGE_HEIGHT, fully covering the ledge for a tactile 3D push
// effect, then springs back on release.
export const ChunkyButton: React.FC<ChunkyButtonProps> = ({
  emoji,
  label,
  onPress,
  fill,
  ledge,
  outline,
  style,
  large = false,
  radius,
}) => {
  const pressAnim = useRef(new Animated.Value(0)).current;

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
      style={[styles.wrap, large && styles.wrapLarge, style]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={[styles.ledge, { backgroundColor: ledge, borderColor: outline, borderRadius: radius ?? 20 }]} />
      <Animated.View
        style={[styles.face, { backgroundColor: fill, borderColor: outline, borderRadius: radius ?? 20, transform: [{ translateY }] }]}
      >
        <Text style={[styles.emoji, large && styles.emojiLarge]}>{emoji}</Text>
        <Text style={[styles.label, large && styles.labelLarge]} numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    height: BUTTON_HEIGHT,
  },
  wrapLarge: {
    flex: 1.3,
  },
  ledge: {
    position: 'absolute',
    top: LEDGE_HEIGHT,
    left: 0,
    right: 0,
    height: FACE_HEIGHT,
    borderRadius: 20,
    borderWidth: 2.5,
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: FACE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 2.5,
    gap: 2,
  },
  emoji: {
    fontSize: 20,
  },
  emojiLarge: {
    fontSize: 24,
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
});
