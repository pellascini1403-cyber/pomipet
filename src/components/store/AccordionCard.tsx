import React from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, UIManager, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily } from '../../theme/styles';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// Signature violet/lavender glass wash, matching GlowCard/Home's chrome -
// fixed, not theme-preset-driven.
const LAVENDER_GLASS_BG = 'rgba(199, 184, 234, 0.4)';
const BORDER_HIGHLIGHT = 'rgba(255,255,255,0.6)';

interface AccordionCardProps {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

// A single glass surface that stretches downward to reveal its content
// instead of a fixed header handing off to a separate panel - collapsed it's
// just the compact violet header bar, expanded it grows to hold the grid
// below. Only the header row is pressable, so buttons inside the revealed
// content don't also toggle the accordion.
export const AccordionCard: React.FC<AccordionCardProps> = ({ title, expanded, onToggle, children }) => {
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 40, tint: 'light' as const };

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  return (
    <Surface {...surfaceProps} style={[styles.surface, reduceEffects && styles.surfaceFallback]}>
      <View style={styles.tint} pointerEvents="none" />
      <Pressable onPress={handleToggle} style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.chevron}>{expanded ? '⌃' : '⌄'}</Text>
      </Pressable>
      {expanded && <View style={styles.body}>{children}</View>}
      <View style={styles.border} pointerEvents="none" />
    </Surface>
  );
};

const styles = StyleSheet.create({
  surface: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  surfaceFallback: {
    backgroundColor: 'rgba(199, 184, 234, 0.55)',
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: LAVENDER_GLASS_BG,
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: BORDER_HIGHLIGHT,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily,
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.15)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  chevron: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  body: {
    paddingHorizontal: 14,
    paddingBottom: 16,
  },
});
