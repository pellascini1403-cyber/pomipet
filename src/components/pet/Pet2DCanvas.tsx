import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { PetMood, PetStage } from '../../models/types';
import { useAccessibility } from '../../context/AccessibilityContext';

interface StagePalette {
  body: string;
  belly: string;
  accent: string;
}

const STAGE_PALETTE: Record<PetStage, StagePalette> = {
  egg: { body: '#FDF3E7', belly: '#FBE8D3', accent: '#F3C88F' },
  baby: { body: '#FFD9A0', belly: '#FFF1DC', accent: '#FFB86B' },
  teen: { body: '#B8E3C4', belly: '#E4F7EA', accent: '#7ED9A8' },
  adult: { body: '#AFD9FF', belly: '#E3F2FF', accent: '#7BC1FF' },
};

const INK = '#3A2E4D';

const Face: React.FC<{ mood: PetMood; cx: number; cy: number }> = ({ mood, cx, cy }) => {
  const eyeDx = 12;
  const eyeY = cy - 3;

  if (mood === 'sleepy') {
    return (
      <G>
        <Path d={`M ${cx - eyeDx - 5} ${eyeY} q 5 5 10 0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <Path d={`M ${cx + eyeDx - 5} ${eyeY} q 5 5 10 0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <Path d={`M ${cx - 5} ${cy + 12} q 5 4 10 0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </G>
    );
  }

  const mouthPath =
    mood === 'sad'
      ? `M ${cx - 8} ${cy + 15} q 8 -6 16 0`
      : mood === 'content'
      ? `M ${cx - 7} ${cy + 13} q 7 2 14 0`
      : `M ${cx - 8} ${cy + 11} q 8 9 16 0`;

  return (
    <G>
      <Circle cx={cx - eyeDx} cy={eyeY} r={mood === 'excited' ? 4.6 : 3.8} fill={INK} />
      <Circle cx={cx + eyeDx} cy={eyeY} r={mood === 'excited' ? 4.6 : 3.8} fill={INK} />
      <Circle cx={cx - eyeDx + 1.4} cy={eyeY - 1.4} r={1.2} fill="#FFFFFF" />
      <Circle cx={cx + eyeDx + 1.4} cy={eyeY - 1.4} r={1.2} fill="#FFFFFF" />
      <Path d={mouthPath} stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {mood === 'sad' && <Ellipse cx={cx + eyeDx + 6} cy={eyeY + 9} rx={2.4} ry={3.6} fill="#8FD3FF" />}
    </G>
  );
};

const Sparkle: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <Path
    d={`M ${cx} ${cy - 4} l 1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 z`}
    fill="#FFD27F"
  />
);

function renderBody(stage: PetStage, mood: PetMood): React.ReactElement {
  const palette = STAGE_PALETTE[stage];

  if (stage === 'egg') {
    return (
      <G>
        <Ellipse cx={50} cy={92} rx={24} ry={5} fill="rgba(43,33,64,0.12)" />
        <Ellipse cx={50} cy={58} rx={28} ry={34} fill={palette.body} />
        <Ellipse cx={46} cy={44} rx={12} ry={9} fill={palette.belly} />
        <Circle cx={38} cy={62} r={3} fill={palette.accent} />
        <Circle cx={58} cy={72} r={2.4} fill={palette.accent} />
        <Circle cx={62} cy={50} r={2} fill={palette.accent} />
      </G>
    );
  }

  if (stage === 'baby') {
    return (
      <G>
        <Ellipse cx={50} cy={90} rx={22} ry={5} fill="rgba(43,33,64,0.12)" />
        <Ellipse cx={40} cy={76} rx={7} ry={5} fill={palette.accent} />
        <Ellipse cx={60} cy={76} rx={7} ry={5} fill={palette.accent} />
        <Circle cx={50} cy={54} r={30} fill={palette.body} />
        <Ellipse cx={50} cy={64} rx={15} ry={13} fill={palette.belly} />
        <Path d="M 50 22 q -4 -8 2 -12 q 6 4 2 12 z" fill={palette.accent} />
        <Face mood={mood} cx={50} cy={50} />
        {mood === 'excited' && <Sparkle cx={78} cy={26} />}
      </G>
    );
  }

  if (stage === 'teen') {
    return (
      <G>
        <Ellipse cx={50} cy={90} rx={24} ry={5} fill="rgba(43,33,64,0.12)" />
        <Path d="M 20 46 q -10 8 -2 22 q 10 2 12 -14 z" fill={palette.accent} />
        <Path d="M 80 46 q 10 8 2 22 q -10 2 -12 -14 z" fill={palette.accent} />
        <Ellipse cx={38} cy={78} rx={7} ry={5} fill={palette.accent} />
        <Ellipse cx={62} cy={78} rx={7} ry={5} fill={palette.accent} />
        <Ellipse cx={50} cy={52} rx={32} ry={30} fill={palette.body} />
        <Ellipse cx={50} cy={62} rx={17} ry={15} fill={palette.belly} />
        <Path d="M 46 18 q -3 -9 3 -12 q 5 5 1 12 z" fill={palette.accent} />
        <Path d="M 54 18 q 3 -9 -3 -12 q -5 5 -1 12 z" fill={palette.accent} />
        <Face mood={mood} cx={50} cy={48} />
        {mood === 'excited' && <Sparkle cx={80} cy={22} />}
      </G>
    );
  }

  return (
    <G>
      <Ellipse cx={50} cy={92} rx={26} ry={5} fill="rgba(43,33,64,0.12)" />
      <Path d="M 16 44 q -12 10 -2 26 q 12 2 14 -16 z" fill={palette.accent} />
      <Path d="M 84 44 q 12 10 2 26 q -12 2 -14 -16 z" fill={palette.accent} />
      <Path d="M 46 82 q 4 10 -6 14 q -2 -10 6 -14 z" fill={palette.accent} />
      <Ellipse cx={36} cy={80} rx={7} ry={5} fill={palette.accent} />
      <Ellipse cx={64} cy={80} rx={7} ry={5} fill={palette.accent} />
      <Ellipse cx={50} cy={50} rx={34} ry={32} fill={palette.body} />
      <Ellipse cx={50} cy={60} rx={18} ry={16} fill={palette.belly} />
      <Path d="M 44 14 q -3 -10 2 -13 q 5 5 1 13 z" fill={palette.accent} />
      <Path d="M 50 12 q 0 -10 0 -13 q 4 6 0 13 z" fill={palette.accent} />
      <Path d="M 56 14 q 3 -10 -2 -13 q -5 5 -1 13 z" fill={palette.accent} />
      <Face mood={mood} cx={50} cy={46} />
      {mood === 'excited' && <Sparkle cx={82} cy={18} />}
    </G>
  );
}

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

  const translateY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={{ transform: [{ translateY }] }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          {renderBody(stage, mood)}
        </Svg>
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
