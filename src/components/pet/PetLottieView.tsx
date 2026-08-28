import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import LottieView, { AnimationObject } from 'lottie-react-native';

export type PetAnimState = 'idle' | 'focus' | 'tired' | 'celebrating';

const SOURCES: Record<PetAnimState, AnimationObject> = {
  idle: require('../../../assets/lottie/pet-idle.json'),
  focus: require('../../../assets/lottie/pet-focus.json'),
  tired: require('../../../assets/lottie/pet-tired.json'),
  celebrating: require('../../../assets/lottie/pet-celebrating.json'),
};

const TRANSITION_MS = 220;

interface PetLottieViewProps {
  state: PetAnimState;
  size?: number;
}

export const PetLottieView: React.FC<PetLottieViewProps> = ({ state, size = 200 }) => {
  const [activeState, setActiveState] = useState<PetAnimState>(state);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state === activeState) return;
    Animated.timing(fade, {
      toValue: 0,
      duration: TRANSITION_MS,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setActiveState(state);
      Animated.timing(fade, {
        toValue: 1,
        duration: TRANSITION_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={{ opacity: fade, width: size, height: size }}>
        <LottieView source={SOURCES[activeState]} autoPlay loop style={{ width: size, height: size }} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
