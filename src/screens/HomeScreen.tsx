import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { Pet2DCanvas } from '../components/pet/Pet2DCanvas';
import { FloatingClock } from '../components/pet/FloatingClock';
import { FocusTimerModal } from '../components/focus/FocusTimerModal';
import { AICoachModal } from '../components/modals/AICoachModal';
import { BrainDumpModal } from '../components/modals/BrainDumpModal';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { spacing, fontSizes, radii } from '../theme/styles';

const StatBar: React.FC<{ label: string; value: number; color: string; trackColor: string; textColor: string }> = ({
  label,
  value,
  color,
  trackColor,
  textColor,
}) => (
  <View style={styles.statRow}>
    <Text style={[styles.statLabel, { color: textColor }]}>{label}</Text>
    <View style={[styles.statTrack, { backgroundColor: trackColor }]}>
      <View style={[styles.statFill, { width: `${Math.round(value)}%`, backgroundColor: color }]} />
    </View>
  </View>
);

export const HomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { pet, profile } = useLocalStorage();
  const { mood } = usePet();
  const [showFocus, setShowFocus] = useState(false);
  const [showCoach, setShowCoach] = useState(false);
  const [showBrainDump, setShowBrainDump] = useState(false);

  return (
    <LinearGradient colors={colors.background} style={styles.container}>
      <TopHeader
        title={t('home.greeting', { name: profile.displayName })}
        rightSlot={
          <View style={[styles.coinPill, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
            <Text style={{ color: colors.textPrimary }}>🪙 {pet.coins}</Text>
          </View>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.petSection}>
          <Pet2DCanvas stage={pet.stage} mood={mood} />
          <View style={styles.clockOverlay}>
            <FloatingClock label={t('home.level', { level: pet.level })} />
          </View>
        </View>

        <GlassCard style={styles.statsCard}>
          <StatBar
            label={t('home.hunger')}
            value={pet.hunger}
            color={colors.warning}
            trackColor={colors.glassBorder}
            textColor={colors.textPrimary}
          />
          <StatBar
            label={t('home.energy')}
            value={pet.energy}
            color={colors.accentSecondary}
            trackColor={colors.glassBorder}
            textColor={colors.textPrimary}
          />
          <StatBar
            label={t('home.happiness')}
            value={pet.happiness}
            color={colors.accent}
            trackColor={colors.glassBorder}
            textColor={colors.textPrimary}
          />
        </GlassCard>

        <View style={styles.actions}>
          <GlassButton icon="⏱️" label={t('home.startFocus')} onPress={() => setShowFocus(true)} style={styles.actionButton} />
          <GlassButton
            icon="🤖"
            label={t('home.askCoach')}
            variant="secondary"
            onPress={() => setShowCoach(true)}
            style={styles.actionButton}
          />
          <GlassButton
            icon="🧠"
            label={t('home.brainDump')}
            variant="ghost"
            onPress={() => setShowBrainDump(true)}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>

      <FocusTimerModal visible={showFocus} onClose={() => setShowFocus(false)} />
      <AICoachModal visible={showCoach} onClose={() => setShowCoach(false)} />
      <BrainDumpModal visible={showBrainDump} onClose={() => setShowBrainDump(false)} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  coinPill: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  petSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  clockOverlay: {
    marginTop: spacing.sm,
  },
  statsCard: {
    marginBottom: spacing.lg,
  },
  statRow: {
    marginBottom: spacing.sm,
  },
  statLabel: {
    fontSize: fontSizes.sm,
    marginBottom: 4,
  },
  statTrack: {
    height: 8,
    borderRadius: radii.round,
    overflow: 'hidden',
  },
  statFill: {
    height: '100%',
    borderRadius: radii.round,
  },
  actions: {
    gap: spacing.sm,
  },
  actionButton: {
    width: '100%',
  },
});
