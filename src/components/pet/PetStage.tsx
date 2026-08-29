import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';
import { BackgroundScene, SceneId } from './BackgroundScene';
import { PetAnimState } from './PetLottieView';
import { PropPhysicsLayer } from './PropPhysicsLayer';
import { usePet } from '../../context/PetContext';
import { PetState } from '../../models/types';

const TOY_EMOJI: Record<string, string> = {
  duck: '🦆',
  bone: '🦴',
};

const TOY_POSITIONS: ViewStyle[] = [
  { top: 220, left: 20 },
  { top: 225, left: 260 },
  { top: 245, left: 140 },
];

const ToyIcon: React.FC<{ emoji: string; position: ViewStyle }> = ({ emoji, position }) => {
  const { playWithPet } = usePet();
  const rotation = useSharedValue(0);

  const play = () => {
    rotation.value = withSequence(
      withTiming(-15, { duration: 80 }),
      withTiming(15, { duration: 120 }),
      withTiming(-10, { duration: 100 }),
      withTiming(0, { duration: 80 }),
    );
    playWithPet();
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Pressable onPress={play} style={[styles.toy, position]}>
      <Animated.Text style={[styles.toyEmoji, animatedStyle]}>{emoji}</Animated.Text>
    </Pressable>
  );
};

const FoodFloatAnimation: React.FC<{ trigger: number; emoji: string }> = ({ trigger, emoji }) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = 0;
    opacity.value = 1;
    translateY.value = withTiming(-60, { duration: 1400 });
    opacity.value = withTiming(0, { duration: 1400 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[styles.foodEmoji, animatedStyle]}>{emoji}</Animated.Text>
  );
};

interface PetStageProps {
  pet: PetState;
  sceneId?: SceneId;
  animState: PetAnimState;
}

export const PetStage: React.FC<PetStageProps> = ({ pet, sceneId, animState }) => {
  return (
    <View style={styles.stage}>
      <BackgroundScene sceneId={sceneId} species={pet.species} animState={animState} />
      {pet.equippedToys.map((toyId, index) => {
        const emoji = TOY_EMOJI[toyId.replace('toy-', '')] ?? '🧸';
        const position = TOY_POSITIONS[index % TOY_POSITIONS.length];
        return <ToyIcon key={toyId} emoji={emoji} position={position} />;
      })}
      {pet.lastFedAt ? <FoodFloatAnimation trigger={pet.lastFedAt} emoji={pet.lastFoodEmoji ?? '🍽️'} /> : null}
      <PropPhysicsLayer propIds={pet.equippedProps} />
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    position: 'relative',
    alignItems: 'center',
  },
  toy: {
    position: 'absolute',
    zIndex: 5,
  },
  toyEmoji: {
    fontSize: 28,
  },
  foodEmoji: {
    position: 'absolute',
    top: 90,
    alignSelf: 'center',
    fontSize: 32,
  },
});
