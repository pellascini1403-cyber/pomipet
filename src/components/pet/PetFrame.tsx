import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { SCENE_WIDTH, SCENE_HEIGHT } from './BackgroundScene';

// Fixed, deliberately non-theme-colored art: this frame is Pomipet's signature
// stage chrome (mint band + brown hand-drawn outline + cream paper), not a
// surface that should reflow with the user's chosen UI theme preset.
const MINT = '#BFE8C9';
const BROWN = '#5C4530';
const PAPER = '#FFFBF2';
const PAPER_EDGE = '#E4D3B0';
const PIN = '#E08D6D';
const PIN_EDGE = '#B85F45';

const FaceDetail: React.FC = () => (
  <View style={styles.faceWrap}>
    <View style={styles.faceBubble}>
      <View style={styles.eyeRow}>
        <View style={styles.eye} />
        <View style={styles.eye} />
      </View>
      <Svg width={20} height={10} viewBox="0 0 20 10" style={styles.smile}>
        <Path d="M 2 2 Q 10 12 18 2" stroke={BROWN} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  </View>
);

const PinDot: React.FC<{ style: object }> = ({ style }) => (
  <View style={[styles.pinBase, style]}>
    <Svg width={12} height={12} viewBox="0 0 12 12">
      <Circle cx={6} cy={6} r={5} fill={PIN} stroke={PIN_EDGE} strokeWidth={1.5} />
    </Svg>
  </View>
);

interface PetFrameProps {
  children: React.ReactNode;
}

export const PetFrame: React.FC<PetFrameProps> = ({ children }) => {
  return (
    <View style={styles.outer}>
      <FaceDetail />
      <View style={styles.paper}>
        <PinDot style={styles.pinTL} />
        <PinDot style={styles.pinTR} />
        <PinDot style={styles.pinBL} />
        <PinDot style={styles.pinBR} />
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    alignSelf: 'center',
    transform: [{ rotate: '-0.5deg' }],
    backgroundColor: MINT,
    borderWidth: 3,
    borderColor: BROWN,
    borderRadius: 34,
    padding: 9,
  },
  paper: {
    width: SCENE_WIDTH,
    height: SCENE_HEIGHT,
    backgroundColor: PAPER,
    borderWidth: 2,
    borderColor: PAPER_EDGE,
    borderRadius: 24,
    overflow: 'hidden',
  },
  faceWrap: {
    position: 'absolute',
    top: -14,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  faceBubble: {
    width: 40,
    height: 26,
    borderRadius: 14,
    backgroundColor: MINT,
    borderWidth: 2.5,
    borderColor: BROWN,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  eyeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  eye: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: BROWN,
  },
  smile: {
    marginTop: -1,
  },
  pinBase: {
    position: 'absolute',
    zIndex: 3,
  },
  pinTL: { top: 6, left: 6 },
  pinTR: { top: 6, right: 6 },
  pinBL: { bottom: 6, left: 6 },
  pinBR: { bottom: 6, right: 6 },
});
