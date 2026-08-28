import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import LottieView, { AnimationObject } from 'lottie-react-native';
import { PetSpecies } from '../../models/types';

export type PetAnimState = 'idle' | 'focus' | 'tired' | 'celebrating';

// Metro resolves require() paths statically, so every species/state
// combination needs its own literal call - this cannot be built dynamically.
const SOURCES: Record<PetSpecies, Record<PetAnimState, AnimationObject>> = {
  dog: {
    idle: require('../../../assets/lottie/dog/idle.json'),
    focus: require('../../../assets/lottie/dog/focus.json'),
    tired: require('../../../assets/lottie/dog/tired.json'),
    celebrating: require('../../../assets/lottie/dog/celebrating.json'),
  },
  cat: {
    idle: require('../../../assets/lottie/cat/idle.json'),
    focus: require('../../../assets/lottie/cat/focus.json'),
    tired: require('../../../assets/lottie/cat/tired.json'),
    celebrating: require('../../../assets/lottie/cat/celebrating.json'),
  },
  babySheep: {
    idle: require('../../../assets/lottie/babySheep/idle.json'),
    focus: require('../../../assets/lottie/babySheep/focus.json'),
    tired: require('../../../assets/lottie/babySheep/tired.json'),
    celebrating: require('../../../assets/lottie/babySheep/celebrating.json'),
  },
  pandaBear: {
    idle: require('../../../assets/lottie/pandaBear/idle.json'),
    focus: require('../../../assets/lottie/pandaBear/focus.json'),
    tired: require('../../../assets/lottie/pandaBear/tired.json'),
    celebrating: require('../../../assets/lottie/pandaBear/celebrating.json'),
  },
  capybara: {
    idle: require('../../../assets/lottie/capybara/idle.json'),
    focus: require('../../../assets/lottie/capybara/focus.json'),
    tired: require('../../../assets/lottie/capybara/tired.json'),
    celebrating: require('../../../assets/lottie/capybara/celebrating.json'),
  },
  rabbit: {
    idle: require('../../../assets/lottie/rabbit/idle.json'),
    focus: require('../../../assets/lottie/rabbit/focus.json'),
    tired: require('../../../assets/lottie/rabbit/tired.json'),
    celebrating: require('../../../assets/lottie/rabbit/celebrating.json'),
  },
};

const TRANSITION_MS = 220;

interface PetLottieViewProps {
  species: PetSpecies;
  state: PetAnimState;
  size?: number;
}

export const PetLottieView: React.FC<PetLottieViewProps> = ({ species, state, size = 200 }) => {
  const [activeState, setActiveState] = useState<PetAnimState>(state);
  const [activeSpecies, setActiveSpecies] = useState<PetSpecies>(species);
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (state === activeState && species === activeSpecies) return;
    Animated.timing(fade, {
      toValue: 0,
      duration: TRANSITION_MS,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setActiveState(state);
      setActiveSpecies(species);
      Animated.timing(fade, {
        toValue: 1,
        duration: TRANSITION_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, species]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={{ opacity: fade, width: size, height: size }}>
        <LottieView
          source={SOURCES[activeSpecies][activeState]}
          autoPlay
          loop
          style={{ width: size, height: size }}
        />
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
