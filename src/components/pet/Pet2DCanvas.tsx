import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { PetMood, PetStage } from '../../models/types';
import { useAccessibility } from '../../context/AccessibilityContext';

const STAGE_EMOJI: Record<PetStage, string> = {
  egg: '🥚',
  baby: '🐣',
  teen: '🐥',
  adult: '🦜',
};

const MOOD_ACCESSORY: Record<PetMood, string> = {
  happy: '✨',
  content: '',
  sad: '💧',
  sleepy: '💤',
  excited: '🎉',
};

interface Pet2DCanvasProps {
  stage: PetStage;
  mood: PetMood;
  size?: number;
}

export const Pet2DCanvas: React.FC<Pet2DCanvasProps> = ({ stage, mood, size = 160 }) => {
  const { reduceMotion } = useAccessibility();
  const bounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      bounce.setValue(0);
      return;
    }
    const speed = mood === 'sleepy' ? 1400 : mood === 'excited' ? 450 : 850;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounce, {
          toValue: 1,
          duration: speed,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bounce, {
          toValue: 0,
          duration: speed,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bounce, mood, reduceMotion]);

  const translateY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -12] });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.Text style={[styles.emoji, { fontSize: size * 0.6, transform: [{ translateY }] }]}>
        {STAGE_EMOJI[stage]}
      </Animated.Text>
      {MOOD_ACCESSORY[mood] ? (
        <Text style={[styles.accessory, { fontSize: size * 0.22 }]}>{MOOD_ACCESSORY[mood]}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    textAlign: 'center',
  },
  accessory: {
    position: 'absolute',
    top: 0,
    right: 8,
  },
});
