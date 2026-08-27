import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { useAccessibility } from '../../context/AccessibilityContext';

interface Pet2DCanvasProps {
  species: string;
  isSleeping?: boolean;
}

export const Pet2DCanvas: React.FC<Pet2DCanvasProps> = ({ species, isSleeping = false }) => {
  const { reduceMotion } = useAccessibility();
  const breatheAnim = useSharedValue(1);
  const blinkAnim = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion || isSleeping) return;

    // Soft breathing idle loop
    breatheAnim.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    // Blinking loop
    blinkAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 3000 }),
        withTiming(0.1, { duration: 150 }),
        withTiming(1, { duration: 150 })
      ),
      -1,
      false
    );
  }, [reduceMotion, isSleeping]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: breatheAnim.value }, { scaleX: breatheAnim.value * 0.98 }],
  }));

  const blinkStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: blinkAnim.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.petWrapper, animatedStyle]}>
        <Svg height="200" width="200" viewBox="0 0 100 100">
          <G>
            {/* Crayon-style round body */}
            <Circle cx="50" cy="55" r="35" fill="#E8C5E5" stroke="#C7B8EA" strokeWidth="3" />

            {/* Soft Bunny Ears */}
            <Path d="M 35 25 Q 30 5 40 10 Q 45 20 40 30 Z" fill="#FAD2E1" stroke="#C7B8EA" strokeWidth="2" />
            <Path d="M 65 25 Q 70 5 60 10 Q 55 20 60 30 Z" fill="#FAD2E1" stroke="#C7B8EA" strokeWidth="2" />

            {/* Eyes */}
            {!isSleeping ? (
              <>
                <Circle cx="40" cy="50" r="4" fill="#2D2738" />
                <Circle cx="60" cy="50" r="4" fill="#2D2738" />
                <Circle cx="41" cy="49" r="1.5" fill="#FFFFFF" />
                <Circle cx="61" cy="49" r="1.5" fill="#FFFFFF" />
              </>
            ) : (
              <>
                {/* Sleeping eyes */}
                <Path d="M 36 52 Q 40 56 44 52" stroke="#2D2738" strokeWidth="2" fill="none" />
                <Path d="M 56 52 Q 60 56 64 52" stroke="#2D2738" strokeWidth="2" fill="none" />
              </>
            )}

            {/* Rosy Cheeks */}
            <Circle cx="32" cy="56" r="4" fill="#FFB7B2" opacity={0.6} />
            <Circle cx="68" cy="56" r="4" fill="#FFB7B2" opacity={0.6} />

            {/* Cute Mouth */}
            <Path d="M 47 57 Q 50 60 53 57" stroke="#2D2738" strokeWidth="2" fill="none" />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
  },
  petWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
