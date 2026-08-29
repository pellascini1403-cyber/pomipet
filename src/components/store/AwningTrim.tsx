import React from 'react';
import { StyleSheet, View } from 'react-native';

const STRIPE_COUNT = 12;
const RED = '#E4695A';
const CREAM = '#FFF7EA';

// A row of alternating scalloped stripes along the very top edge of the
// Store screen, like a shop awning.
export const AwningTrim: React.FC = () => (
  <View style={styles.row}>
    {Array.from({ length: STRIPE_COUNT }).map((_, index) => (
      <View key={index} style={[styles.stripe, { backgroundColor: index % 2 === 0 ? RED : CREAM }]} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    height: 18,
  },
  stripe: {
    flex: 1,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
});
