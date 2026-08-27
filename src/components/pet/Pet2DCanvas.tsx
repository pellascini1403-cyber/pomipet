import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { PetPresenceState } from '../../models/types';
import { useLocalStorage } from '../../context/LocalStorageContext';

type EarStyle = 'round' | 'pointy' | 'wings' | 'antenna';

interface SpeciesVisual {
  earStyle: EarStyle;
  hue: number;
}

const KNOWN_SPECIES: Record<string, SpeciesVisual> = {
  sprout: { earStyle: 'antenna', hue: 130 },
  cat: { earStyle: 'pointy', hue: 28 },
  dragon: { earStyle: 'wings', hue: 262 },
};

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function resolveSpeciesVisual(species: string): SpeciesVisual {
  if (KNOWN_SPECIES[species]) return KNOWN_SPECIES[species];
  const hash = hashString(species || 'pomipet');
  const earStyle: EarStyle = (['round', 'pointy', 'antenna'] as const)[hash % 3];
  return { earStyle, hue: hash % 360 };
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const light = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n: number) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (n: number) =>
    Math.round(f(n) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(0)}${toHex(8)}${toHex(4)}`;
}

const INK = '#3A2E4D';

const Face: React.FC<{ state: PetPresenceState; cx: number; cy: number }> = ({ state, cx, cy }) => {
  const eyeDx = 12;
  const eyeY = cy - 3;

  if (state === 'asleep') {
    return (
      <G>
        <Path d={`M ${cx - eyeDx - 5} ${eyeY} q 5 5 10 0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <Path d={`M ${cx + eyeDx - 5} ${eyeY} q 5 5 10 0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <Path d={`M ${cx - 5} ${cy + 12} q 5 4 10 0`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </G>
    );
  }

  const mouthPath =
    state === 'missing-you'
      ? `M ${cx - 8} ${cy + 15} q 8 -6 16 0`
      : `M ${cx - 8} ${cy + 11} q 8 9 16 0`;

  return (
    <G>
      <Circle cx={cx - eyeDx} cy={eyeY} r={3.8} fill={INK} />
      <Circle cx={cx + eyeDx} cy={eyeY} r={3.8} fill={INK} />
      <Circle cx={cx - eyeDx + 1.4} cy={eyeY - 1.4} r={1.2} fill="#FFFFFF" />
      <Circle cx={cx + eyeDx + 1.4} cy={eyeY - 1.4} r={1.2} fill="#FFFFFF" />
      <Path d={mouthPath} stroke={INK} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {state === 'missing-you' && (
        <Ellipse cx={cx + eyeDx + 6} cy={eyeY + 9} rx={2.4} ry={3.6} fill="#8FD3FF" />
      )}
    </G>
  );
};

function renderEars(earStyle: EarStyle, accent: string): React.ReactElement {
  switch (earStyle) {
    case 'pointy':
      return (
        <G>
          <Path d="M 30 30 L 22 12 L 42 24 Z" fill={accent} />
          <Path d="M 70 30 L 78 12 L 58 24 Z" fill={accent} />
        </G>
      );
    case 'wings':
      return (
        <G>
          <Path d="M 20 46 q -12 10 -2 26 q 12 2 14 -16 z" fill={accent} />
          <Path d="M 80 46 q 12 10 2 26 q -12 2 -14 -16 z" fill={accent} />
        </G>
      );
    case 'antenna':
      return (
        <G>
          <Path d="M 44 20 q -4 -10 2 -14" stroke={accent} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Circle cx={46} cy={6} r={3} fill={accent} />
          <Path d="M 56 20 q 4 -10 -2 -14" stroke={accent} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Circle cx={54} cy={6} r={3} fill={accent} />
        </G>
      );
    case 'round':
    default:
      return (
        <G>
          <Circle cx={28} cy={26} r={9} fill={accent} />
          <Circle cx={72} cy={26} r={9} fill={accent} />
        </G>
      );
  }
}

interface Pet2DCanvasProps {
  species: string;
  state: PetPresenceState;
  size?: number;
}

export const Pet2DCanvas: React.FC<Pet2DCanvasProps> = ({ species, state, size = 160 }) => {
  const { profile } = useLocalStorage();
  const reduceMotion = profile?.reduceMotion ?? false;
  const bounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      bounce.setValue(0);
      return;
    }
    const speed = state === 'asleep' ? 1400 : state === 'missing-you' ? 1000 : 850;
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
  }, [bounce, state, reduceMotion]);

  const translateY = bounce.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const { earStyle, hue } = resolveSpeciesVisual(species);
  const body = hslToHex(hue, 55, 78);
  const belly = hslToHex(hue, 60, 90);
  const accent = hslToHex(hue, 55, 62);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={{ transform: [{ translateY }] }}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Ellipse cx={50} cy={90} rx={22} ry={5} fill="rgba(43,33,64,0.12)" />
          {renderEars(earStyle, accent)}
          <Ellipse cx={40} cy={76} rx={7} ry={5} fill={accent} />
          <Ellipse cx={60} cy={76} rx={7} ry={5} fill={accent} />
          <Circle cx={50} cy={54} r={30} fill={body} />
          <Ellipse cx={50} cy={64} rx={15} ry={13} fill={belly} />
          <Face state={state} cx={50} cy={50} />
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
