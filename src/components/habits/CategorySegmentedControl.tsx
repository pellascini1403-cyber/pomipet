import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontSizes } from '../../theme/styles';

const GLASS_BORDER = 'rgba(255, 255, 255, 0.5)';
const INDICATOR_BG = 'rgba(216, 180, 254, 0.65)';
const INK = '#5C4530';

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
}

interface CategorySegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

// A floating glass segmented control whose active-tab indicator glides
// (spring) between segments, same lit-glass/glow language as the rest of
// the app's chrome, scaled down to a compact pill.
export function CategorySegmentedControl<T extends string>({ options, value, onChange }: CategorySegmentedControlProps<T>) {
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 30, tint: 'light' as const };
  const [rowWidth, setRowWidth] = useState(0);
  const segmentWidth = options.length > 0 ? rowWidth / options.length : 0;
  const activeIndex = Math.max(0, options.findIndex((option) => option.key === value));

  const indicatorX = useSharedValue(0);

  useEffect(() => {
    if (segmentWidth > 0) {
      indicatorX.value = withSpring(activeIndex * segmentWidth, { damping: 16, stiffness: 180 });
    }
  }, [activeIndex, segmentWidth, indicatorX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  return (
    <Surface {...surfaceProps} style={[styles.track, reduceEffects && styles.trackFallback]}>
      <View style={styles.row} onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}>
        {segmentWidth > 0 && (
          <Animated.View style={[styles.indicator, { width: segmentWidth }, indicatorStyle]} pointerEvents="none" />
        )}
        {options.map((option) => (
          <Pressable key={option.key} style={styles.segment} onPress={() => onChange(option.key)}>
            <Text style={[styles.label, value === option.key && styles.labelActive]} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.border} pointerEvents="none" />
    </Surface>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 999,
    overflow: 'hidden',
    padding: 4,
  },
  trackFallback: {
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  row: {
    flexDirection: 'row',
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundColor: INDICATOR_BG,
    shadowColor: '#8F6FD9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 3,
  },
  segment: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: INK,
    opacity: 0.65,
  },
  labelActive: {
    fontWeight: '800',
    opacity: 1,
  },
});
