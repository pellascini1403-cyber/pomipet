import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily, fontSizes, spacing } from '../../theme/styles';

const GLASS_BG = 'rgba(216, 180, 254, 0.45)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.6)';

interface SettingsModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

// The shared "expanding glass" surface every settings row opens into -
// a violet glassmorphism card over a dimmed backdrop, tap-outside to close.
export const SettingsModal: React.FC<SettingsModalProps> = ({ visible, title, onClose, children }) => {
  const { palette: colors } = useTheme();
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 45, tint: 'light' as const };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.cardWrap} onPress={(e) => e.stopPropagation()}>
          <Surface {...surfaceProps} style={[styles.surface, reduceEffects && styles.surfaceFallback]}>
            <View style={styles.tint} pointerEvents="none" />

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

            <View style={styles.border} pointerEvents="none" />
          </Surface>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(30, 20, 45, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  cardWrap: {
    width: '100%',
    maxHeight: '78%',
  },
  surface: {
    borderRadius: 24,
    overflow: 'hidden',
    maxHeight: '100%',
  },
  surfaceFallback: {
    backgroundColor: 'rgba(216, 180, 254, 0.75)',
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: GLASS_BG,
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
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
  },
  close: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
