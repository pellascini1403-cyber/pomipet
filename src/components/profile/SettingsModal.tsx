import React, { useMemo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily, fontSizes, spacing } from '../../theme/styles';

let gradientIdCounter = 0;

interface SettingsModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

// The shared "expanding glass" surface every settings row opens into -
// a Liquid Glass card over a dimmed backdrop, tap-outside to close.
export const SettingsModal: React.FC<SettingsModalProps> = ({ visible, title, onClose, children }) => {
  const { palette: colors } = useTheme();
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 55, tint: 'dark' as const };
  const gradientId = useMemo(() => `settingsModalEdge-${gradientIdCounter++}`, []);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.cardWrap} onPress={(e) => e.stopPropagation()}>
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

            <View style={styles.header}>
              <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
                {title}
              </Text>
              <Pressable onPress={onClose} hitSlop={10}>
                <Text style={[styles.close, { color: colors.textPrimary }]}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
              {children}
            </ScrollView>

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
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 7, 34, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  cardWrap: {
    width: '100%',
    maxHeight: '78%',
    borderRadius: 24,
    shadowColor: '#0F0722',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.45,
    shadowRadius: 40,
    elevation: 14,
  },
  surface: {
    borderRadius: 24,
    overflow: 'hidden',
    maxHeight: '100%',
  },
  surfaceFallback: {
    backgroundColor: 'rgba(109, 40, 217, 0.6)',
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: {
    flex: 1,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  close: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
