import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { CuteFace } from './CuteFace';

const DEFAULT_OUTLINE = '#5C4530';
const DEFAULT_PAPER = '#FFFBF2';
const DEFAULT_PAPER_EDGE = '#E4D3B0';

interface HandDrawnFrameProps {
  bandColor: string;
  outline?: string;
  paperColor?: string;
  paperEdge?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

// A general-purpose version of the hand-drawn stage chrome (see PetFrame):
// a colored band with a brown outline and a cute face peeking off the top
// edge, wrapping a cream "paper" content area. Used for the Store's Premium
// and Coins sections, sized to its content rather than PetFrame's fixed
// stage dimensions.
export const HandDrawnFrame: React.FC<HandDrawnFrameProps> = ({
  bandColor,
  outline = DEFAULT_OUTLINE,
  paperColor = DEFAULT_PAPER,
  paperEdge = DEFAULT_PAPER_EDGE,
  children,
  style,
}) => (
  <View style={[styles.outer, { backgroundColor: bandColor, borderColor: outline }, style]}>
    <CuteFace bandColor={bandColor} outline={outline} />
    <View style={[styles.paper, { backgroundColor: paperColor, borderColor: paperEdge }]}>{children}</View>
  </View>
);

const styles = StyleSheet.create({
  outer: {
    marginTop: 14,
    borderWidth: 3,
    borderRadius: 28,
    padding: 9,
  },
  paper: {
    borderWidth: 2,
    borderRadius: 20,
    padding: 12,
  },
});
