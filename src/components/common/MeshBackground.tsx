import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, Rect, RadialGradient, Stop } from 'react-native-svg';

interface MeshBackgroundProps {
  children?: React.ReactNode;
  style?: ViewStyle | (ViewStyle | false | undefined)[];
}

// Off-white/milky-lavender base every screen sits on.
const BASE_COLOR = '#FAF7FD';

let blobIdCounter = 0;

// One soft aura "blob": a Rect filled with a radial gradient that fades to
// fully transparent at its own edge, positioned as a percentage-sized,
// absolutely-positioned box. Because SVG radial gradients default to
// objectBoundingBox units, the circular gradient definition automatically
// stretches to match whatever aspect ratio the box has - no per-device
// measurement needed for it to read as a soft elliptical wash.
const Blob: React.FC<{ colors: [string, string]; box: ViewStyle }> = ({ colors, box }) => {
  const id = React.useMemo(() => `mesh-blob-${blobIdCounter++}`, []);
  return (
    <View style={[styles.blobBox, box]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor={colors[0]} stopOpacity={0.55} />
            <Stop offset="55%" stopColor={colors[1]} stopOpacity={0.32} />
            <Stop offset="100%" stopColor={colors[1]} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
};

// The app's shared background: a soft, warm pastel "mesh gradient" - an
// off-white base with three large, highly-feathered color auras (pink,
// violet, periwinkle) blending seamlessly into it. Used in place of a flat
// LinearGradient behind every screen and full-screen modal.
export const MeshBackground: React.FC<MeshBackgroundProps> = ({ children, style }) => {
  return (
    <View style={[styles.root, style]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Blob colors={['#F472B6', '#FBCFE8']} box={styles.blobPink} />
        <Blob colors={['#C084FC', '#DDD6FE']} box={styles.blobViolet} />
        <Blob colors={['#A5B4FC', '#C7D2FE']} box={styles.blobPeriwinkle} />
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BASE_COLOR,
  },
  blobBox: {
    position: 'absolute',
  },
  blobPink: {
    top: '-10%',
    left: '-25%',
    width: '95%',
    height: '38%',
  },
  blobViolet: {
    top: '20%',
    left: '-15%',
    width: '125%',
    height: '55%',
  },
  blobPeriwinkle: {
    top: '55%',
    left: '30%',
    width: '95%',
    height: '48%',
  },
});
