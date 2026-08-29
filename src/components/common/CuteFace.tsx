import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface CuteFaceProps {
  bandColor: string;
  outline: string;
}

// A small two-eyes-and-a-smile bubble that peeks off the top edge of a
// hand-drawn frame. Positions itself (absolute, centered) so callers just
// drop it as a child of a `position: 'relative'` frame container.
export const CuteFace: React.FC<CuteFaceProps> = ({ bandColor, outline }) => (
  <View style={styles.wrap} pointerEvents="none">
    <View style={[styles.bubble, { backgroundColor: bandColor, borderColor: outline }]}>
      <View style={styles.eyeRow}>
        <View style={[styles.eye, { backgroundColor: outline }]} />
        <View style={[styles.eye, { backgroundColor: outline }]} />
      </View>
      <Svg width={20} height={10} viewBox="0 0 20 10" style={styles.smile}>
        <Path d="M 2 2 Q 10 12 18 2" stroke={outline} strokeWidth={2.5} strokeLinecap="round" fill="none" />
      </Svg>
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: -14,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },
  bubble: {
    width: 40,
    height: 26,
    borderRadius: 14,
    borderWidth: 2.5,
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
  },
  smile: {
    marginTop: -1,
  },
});
