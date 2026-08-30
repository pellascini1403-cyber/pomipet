import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { PetLottieView } from '../components/pet/PetLottieView';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { Habit, PetSpecies } from '../models/types';
import { FREE_PET_SPECIES, DEFAULT_PET_SPECIES } from '../constants/pets';
import { DEFAULT_HABIT_TEMPLATES } from '../constants/defaultHabits';
import { spacing, fontSizes, radii, fontFamily } from '../theme/styles';

const SPECIES_OPTIONS = FREE_PET_SPECIES.map((p) => ({ value: p.id, label: `${p.emoji} ${p.name}` }));

function generateUserId(): string {
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const OnboardingScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { setPet, setProfile, setHabits } = useLocalStorage();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState<PetSpecies>(DEFAULT_PET_SPECIES);
  const [locationEnabled, setLocationEnabled] = useState(false);

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationEnabled(status === 'granted');
    } catch {
      setLocationEnabled(false);
    } finally {
      setStep(4);
    }
  };

  const finish = () => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';
    const userId = generateUserId();

    setHabits((prev) => [
      ...prev,
      ...DEFAULT_HABIT_TEMPLATES.map(
        (template, index): Habit => ({
          ...template,
          habitId: `${Date.now()}-${index}`,
          userId,
          createdAt: Date.now(),
        }),
      ),
    ]);

    setProfile({
      userId,
      email: '',
      displayName: displayName.trim() || 'Friend',
      language: i18n.language,
      timezone,
      locationEnabled,
      notificationsEnabled: false,
      createdAt: Date.now(),
      tokens: 20,
      gems: 0,
      proStatus: 'free',
      uiTheme: 'lavender',
      reduceMotion: false,
      reduceEffects: false,
      coachTone: 'gentle',
    });

    setPet((prev) => ({
      ...prev,
      petId: `pet-${Date.now()}`,
      name: petName.trim() || 'Pomi',
      species,
      lastInteractionAt: Date.now(),
    }));
  };

  return (
    <LinearGradient colors={colors.backgroundGradient} style={[styles.container, { paddingTop: insets.top + spacing.xl }]}>
      <GlassCard style={styles.card}>
        <View style={styles.cardInner}>
        {step === 0 && (
          <>
            <PetLottieView species={DEFAULT_PET_SPECIES} state="idle" size={140} />
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.welcomeTitle')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('onboarding.welcomeSubtitle')}
            </Text>
            <GlassButton title={t('common.continue')} onPress={() => setStep(1)} primary style={styles.button} />
          </>
        )}

        {step === 1 && (
          <>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.yourNameTitle')}</Text>
            <TextInput
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
              placeholder={t('onboarding.yourNamePlaceholder') ?? undefined}
              placeholderTextColor={colors.textSecondary}
              value={displayName}
              onChangeText={setDisplayName}
              autoFocus
            />
            <GlassButton title={t('common.continue')} onPress={() => setStep(2)} primary style={styles.button} />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.choosePetTitle')}</Text>
            <PetLottieView species={species} state="idle" size={110} />
            <View style={styles.speciesRow}>
              {SPECIES_OPTIONS.map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => setSpecies(option.value)}
                  style={[
                    styles.speciesChip,
                    {
                      borderColor: colors.glassBorder,
                      backgroundColor: species === option.value ? colors.accent : 'transparent',
                    },
                  ]}
                >
                  <Text style={{ color: species === option.value ? colors.textInverse : colors.textPrimary }}>
                    {option.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              style={[styles.input, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
              placeholder={t('onboarding.namePetPlaceholder') ?? undefined}
              placeholderTextColor={colors.textSecondary}
              value={petName}
              onChangeText={setPetName}
            />
            <GlassButton title={t('common.continue')} onPress={() => setStep(3)} primary style={styles.button} />
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.bigEmoji}>📍</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.locationTitle')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('onboarding.locationSubtitle')}
            </Text>
            <GlassButton title={t('onboarding.allowLocation')} onPress={requestLocation} primary style={styles.button} />
            <GlassButton title={t('common.skip')} onPress={() => setStep(4)} style={styles.button} />
          </>
        )}

        {step === 4 && (
          <>
            <Text style={styles.bigEmoji}>🔔</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>{t('onboarding.notificationsTitle')}</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('onboarding.notificationsSubtitle')}
            </Text>
            <GlassButton title={t('onboarding.getStarted')} onPress={finish} primary style={styles.button} />
          </>
        )}
        </View>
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
  },
  cardInner: {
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
  bigEmoji: {
    fontSize: fontSizes.xxl,
  },
  speciesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
    justifyContent: 'center',
  },
  speciesChip: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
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
    marginBottom: spacing.sm,
  },
});
