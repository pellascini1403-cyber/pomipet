import React, { useMemo } from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, UIManager, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily } from '../../theme/styles';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

let gradientIdCounter = 0;

interface AccordionCardProps {
  title: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

// A single Liquid Glass surface that stretches downward to reveal its
// content instead of a fixed header handing off to a separate panel -
// collapsed it's just the compact glass header bar, expanded it grows to
// hold the grid below. Only the header row is pressable, so buttons inside
// the revealed content don't also toggle the accordion.
export const AccordionCard: React.FC<AccordionCardProps> = ({ title, expanded, onToggle, children }) => {
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 55, tint: 'dark' as const };
  const gradientId = useMemo(() => `accordionEdge-${gradientIdCounter++}`, []);

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle();
  };

  return (
    <View style={styles.shadowWrap}>
      <Surface {...surfaceProps} style={[styles.surface, reduceEffects && styles.surfaceFallback]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.25)', 'rgba(168,85,247,0.35)', 'rgba(109,40,217,0.45)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.innerHighlight} pointerEvents="none" />
        <Pressable onPress={handleToggle} style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.chevron}>{expanded ? '⌃' : '⌄'}</Text>
        </Pressable>
        {expanded && <View style={styles.body}>{children}</View>}
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.6} />
              <Stop offset="1" stopColor="#D8B4FE" stopOpacity={0.2} />
            </SvgLinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" rx={24} ry={24} fill="none" stroke={`url(#${gradientId})`} strokeWidth={1.5} />
        </Svg>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: 24,
    shadowColor: '#0F0722',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 14,
  },
  surface: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  surfaceFallback: {
    backgroundColor: 'rgba(109, 40, 217, 0.55)',
  },
  innerHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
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
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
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
