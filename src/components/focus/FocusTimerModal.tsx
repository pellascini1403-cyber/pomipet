import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GlassCard } from '../common/GlassCard';
import { GlassButton } from '../common/GlassButton';
import { PetLottieView } from '../pet/PetLottieView';
import { useTheme } from '../../context/ThemeContext';
import { usePet } from '../../context/PetContext';
import { useLocalStorage } from '../../context/LocalStorageContext';
import { FocusSession } from '../../models/types';
import { spacing, fontSizes, radii, fontFamily } from '../../theme/styles';

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${seconds}`;
}

interface FocusTimerModalProps {
  visible: boolean;
  durationMinutes?: number;
  habitId?: string;
  onClose: () => void;
  onComplete?: (habitId?: string) => void;
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  visible,
  durationMinutes = 25,
  habitId,
  onClose,
  onComplete,
}) => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const { rewardFocusSession } = usePet();
  const { pet, setDailyStats } = useLocalStorage();
  const totalSeconds = durationMinutes * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(true);
  const [isComplete, setIsComplete] = useState(false);
  const startedAtRef = useRef(new Date().toISOString());

  useEffect(() => {
    if (visible) {
      setRemainingSeconds(totalSeconds);
      setIsRunning(true);
      setIsComplete(false);
      startedAtRef.current = new Date().toISOString();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, durationMinutes]);

  useEffect(() => {
    if (!visible || !isRunning || isComplete) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [visible, isRunning, isComplete]);

  useEffect(() => {
    if (remainingSeconds === 0 && !isComplete && visible) {
      setIsComplete(true);
      setIsRunning(false);
      rewardFocusSession(durationMinutes);

      const session: FocusSession = {
        id: `${Date.now()}`,
        habitId,
        durationMinutes,
        startedAt: startedAtRef.current,
        completedAt: new Date().toISOString(),
        interrupted: false,
      };
      void session;

      setDailyStats((prev) => {
        const today = todayKey();
        const existing = prev.find((entry) => entry.date === today);
        if (existing) {
          return prev.map((entry) =>
            entry.date === today ? { ...entry, focusMinutes: entry.focusMinutes + durationMinutes } : entry,
          );
        }
        return [...prev, { date: today, habitsCompleted: 0, habitsTotal: 0, focusMinutes: durationMinutes, tokensEarned: 0 }];
      });

      onComplete?.(habitId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds]);

  const reset = () => {
    setRemainingSeconds(totalSeconds);
    setIsRunning(true);
    setIsComplete(false);
    startedAtRef.current = new Date().toISOString();
  };

  const progress = 1 - remainingSeconds / totalSeconds;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <GlassCard style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('focusTimer.title')}</Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <Text style={[styles.close, { color: colors.textPrimary }]}>✕</Text>
            </Pressable>
          </View>

          <PetLottieView species={pet.species} state={isComplete ? 'celebrating' : 'focus'} size={120} />

          <View style={[styles.ring, { borderColor: colors.glassBorder }]}>
            <View
              style={[
                StyleSheet.absoluteFill,
                styles.ringFill,
                { borderColor: colors.accent, opacity: 0.35 + progress * 0.65 },
              ]}
            />
            <Text style={[styles.timeText, { color: colors.textPrimary }]}>{formatTime(remainingSeconds)}</Text>
          </View>

          {isComplete ? (
            <Text style={[styles.complete, { color: colors.success }]}>{t('focusTimer.sessionComplete')}</Text>
          ) : (
            <View style={styles.actions}>
              <GlassButton title={t('focusTimer.reset')} onPress={reset} style={styles.actionButton} />
              <GlassButton
                title={isRunning ? t('focusTimer.pause') : t('focusTimer.resume')}
                onPress={() => setIsRunning((prev) => !prev)}
                primary
                style={styles.actionButton}
              />
            </View>
          )}

          {isComplete && <GlassButton title={t('common.done')} onPress={onClose} primary style={styles.doneButton} />}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
  },
  close: {
    fontSize: fontSizes.lg,
  },
  ring: {
    width: 180,
    height: 180,
    borderRadius: radii.round,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  ringFill: {
    borderRadius: radii.round,
    borderWidth: 6,
  },
  timeText: {
    fontSize: fontSizes.xxl,
    fontWeight: '700',
    fontFamily,
  },
  complete: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  actionButton: {
    flex: 1,
  },
  doneButton: {
    width: '100%',
    marginTop: spacing.sm,
  },
});
