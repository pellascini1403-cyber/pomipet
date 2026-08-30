import React, { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../common/GlassCard';
import { GlassButton } from '../common/GlassButton';
import { Habit } from '../../models/types';
import { useTheme } from '../../context/ThemeContext';

interface StartNowModalProps {
  visible: boolean;
  habit: Habit | null;
  onClose: () => void;
  onComplete: () => void;
}

export const StartNowModal: React.FC<StartNowModalProps> = ({
  visible,
  habit,
  onClose,
  onComplete,
}) => {
  const { t } = useTranslation();
  const { palette } = useTheme();
  const [countdown, setCountdown] = useState<number | null>(3);
  const [stepActive, setStepActive] = useState(false);

  useEffect(() => {
    if (!visible) {
      setCountdown(3);
      setStepActive(false);
      return;
    }

    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setStepActive(true);
      setCountdown(null);
    }
  }, [visible, countdown]);

  if (!habit) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <GlassCard style={styles.card}>
          {countdown !== null ? (
            <View style={styles.center}>
              <Text style={[styles.sub, { color: palette.textSecondary }]}>{t('habits.getReady')}</Text>
              <Text style={[styles.count, { color: palette.textPrimary }]}>{countdown}</Text>
            </View>
          ) : (
            <View style={styles.content}>
              <Text style={[styles.title, { color: palette.textPrimary }]}>{habit.title}</Text>
              <Text style={[styles.stepLabel, { color: palette.textSecondary }]}>
                {t('habits.firstStepOnly')}
              </Text>
              <View style={styles.stepBox}>
                <Text style={[styles.stepText, { color: palette.textPrimary }]}>
                  {habit.smallestNextStep || t('habits.defaultFirstStep')}
                </Text>
              </View>

              <GlassButton
                title={t('habits.didFirstStep')}
                primary
                onPress={() => {
                  onComplete();
                  onClose();
                }}
                style={styles.btn}
              />
              <GlassButton title={t('common.close')} onPress={onClose} style={styles.btn} />
            </View>
          )}
        </GlassCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {},
  center: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  count: {
    fontSize: 72,
    fontWeight: 'bold',
    marginVertical: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  sub: {
    fontSize: 18,
  },
  stepLabel: {
    fontSize: 15,
    marginBottom: 8,
  },
  stepBox: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    padding: 16,
    marginVertical: 12,
  },
  stepText: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    gap: 8,
  },
  btn: {
    marginTop: 8,
  },
});
