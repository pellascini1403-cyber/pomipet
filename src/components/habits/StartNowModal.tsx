import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../common/GlassCard';
import { GlassButton } from '../common/GlassButton';
import { useTheme } from '../../context/ThemeContext';
import { spacing, fontSizes } from '../../theme/styles';
import { Habit } from '../../models/types';

interface StartNowModalProps {
  visible: boolean;
  habit?: Habit;
  onStart: () => void;
  onDismiss: () => void;
}

export const StartNowModal: React.FC<StartNowModalProps> = ({ visible, habit, onStart, onDismiss }) => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <GlassCard style={styles.card}>
          <Text style={styles.emoji}>🎯</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('habits.startNow')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {habit?.smallestNextStep || t('habits.startNowSubtitle')}
          </Text>
          <View style={styles.actions}>
            <GlassButton label={t('common.skip')} variant="ghost" onPress={onDismiss} style={styles.actionButton} />
            <GlassButton label={t('common.startNow')} onPress={onStart} style={styles.actionButton} />
          </View>
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    alignItems: 'center',
  },
  emoji: {
    fontSize: fontSizes.xxl,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: fontSizes.sm,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  actionButton: {
    flex: 1,
  },
});
