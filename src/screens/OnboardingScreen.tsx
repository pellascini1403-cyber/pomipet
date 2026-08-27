import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { Pet2DCanvas } from '../components/pet/Pet2DCanvas';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { spacing, fontSizes, radii, fontFamily } from '../theme/styles';

export const OnboardingScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setPet, setProfile } = useLocalStorage();
  const [step, setStep] = useState(0);
  const [petName, setPetName] = useState('');

  const finish = () => {
    if (petName.trim()) {
      setPet((prev) => ({ ...prev, name: petName.trim() }));
    }
    setProfile((prev) => ({ ...prev, onboardingCompleted: true }));
  };

  return (
    <LinearGradient colors={colors.background} style={[styles.container, { paddingTop: insets.top + spacing.xl }]}>
      <GlassCard style={styles.card}>
        {step === 0 && (
          <>
            <Pet2DCanvas stage="egg" mood="happy" size={140} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.welcomeTitle')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('onboarding.welcomeSubtitle')}
            </Text>
            <GlassButton label={t('common.continue')} onPress={() => setStep(1)} style={styles.button} />
          </>
        )}

        {step === 1 && (
          <>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.namePetTitle')}</Text>
            <TextInput
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
              placeholder={t('onboarding.namePetPlaceholder') ?? undefined}
              placeholderTextColor={colors.textSecondary}
              value={petName}
              onChangeText={setPetName}
              autoFocus
            />
            <GlassButton label={t('common.continue')} onPress={() => setStep(2)} style={styles.button} />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.bellEmoji}>🔔</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.notificationsTitle')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('onboarding.notificationsSubtitle')}
            </Text>
            <GlassButton label={t('onboarding.getStarted')} onPress={finish} style={styles.button} />
          </>
        )}
      </GlassCard>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  card: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  bellEmoji: {
    fontSize: fontSizes.xxl,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
    textAlign: 'center',
    fontSize: fontSizes.md,
  },
  button: {
    width: '100%',
  },
});
