import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { useTheme } from '../context/ThemeContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { supportedLanguages } from '../localization/i18n';
import { RootStackParamList } from '../navigation/AppNavigator';
import { ThemeMode } from '../models/types';
import { spacing, fontSizes, radii } from '../theme/styles';

const THEME_MODES: ThemeMode[] = ['light', 'dark', 'system'];

export const ProfileScreen: React.FC = () => {
  const { colors, mode, setMode } = useTheme();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { profile, setProfile } = useLocalStorage();
  const { fontScale, reduceMotion, highContrast, setFontScale, setReduceMotion, setHighContrast } = useAccessibility();

  const themeLabel = (value: ThemeMode) =>
    value === 'light' ? t('profile.themeLight') : value === 'dark' ? t('profile.themeDark') : t('profile.themeSystem');

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setProfile((prev) => ({ ...prev, language: lang }));
  };

  return (
    <LinearGradient colors={colors.background} style={styles.container}>
      <TopHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GlassCard style={styles.card}>
          <TextInput
            style={[styles.nameInput, { color: colors.textPrimary, borderColor: colors.glassBorder }]}
            value={profile.displayName}
            onChangeText={(text) => setProfile((prev) => ({ ...prev, displayName: text }))}
          />
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('profile.language')}</Text>
          <View style={styles.chipRow}>
            {supportedLanguages.map((lang) => (
              <Pressable
                key={lang}
                onPress={() => changeLanguage(lang)}
                style={[
                  styles.chip,
                  {
                    borderColor: colors.glassBorder,
                    backgroundColor: i18n.language === lang ? colors.accent : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: i18n.language === lang ? colors.textInverse : colors.textPrimary }}>
                  {lang.toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('profile.theme')}</Text>
          <View style={styles.chipRow}>
            {THEME_MODES.map((value) => (
              <Pressable
                key={value}
                onPress={() => setMode(value)}
                style={[
                  styles.chip,
                  {
                    borderColor: colors.glassBorder,
                    backgroundColor: mode === value ? colors.accent : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: mode === value ? colors.textInverse : colors.textPrimary }}>
                  {themeLabel(value)}
                </Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('profile.accessibility')}</Text>

          <View style={styles.settingRow}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.fontSize')}</Text>
            <View style={styles.fontStepper}>
              <Pressable onPress={() => setFontScale(Math.max(0.85, fontScale - 0.1))} style={styles.stepperButton}>
                <Text style={{ color: colors.textPrimary }}>−</Text>
              </Pressable>
              <Text style={{ color: colors.textPrimary }}>{Math.round(fontScale * 100)}%</Text>
              <Pressable onPress={() => setFontScale(Math.min(1.4, fontScale + 0.1))} style={styles.stepperButton}>
                <Text style={{ color: colors.textPrimary }}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.settingRow}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.reduceMotion')}</Text>
            <Switch value={reduceMotion} onValueChange={setReduceMotion} />
          </View>

          <View style={styles.settingRow}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.highContrast')}</Text>
            <Switch value={highContrast} onValueChange={setHighContrast} />
          </View>
        </GlassCard>

        {!profile.isPro && (
          <GlassButton label={t('profile.goPro')} onPress={() => navigation.navigate('ProPaywall')} style={styles.proButton} />
        )}
      </ScrollView>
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
  card: {
    marginBottom: spacing.md,
  },
  nameInput: {
    fontSize: fontSizes.md,
    fontWeight: '600',
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  fontStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepperButton: {
    width: 28,
    height: 28,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proButton: {
    marginTop: spacing.sm,
  },
});
