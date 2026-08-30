import React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { ProfileHeaderCard } from '../components/profile/ProfileHeaderCard';
import { useTheme } from '../context/ThemeContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { changeAppLanguage, supportedLanguages } from '../localization/i18n';
import { PRESET_SWATCH } from '../theme/colors';
import { RootStackParamList, MainTabParamList } from '../navigation/AppNavigator';
import { GlassThemePreset, UserProfile } from '../models/types';
import { computeBestStreak } from '../utils/habitStats';
import { spacing, fontSizes, radii } from '../theme/styles';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';

// Lightweight derived "level": the app has no persisted XP system, so this
// is just a friendly proxy for overall usage - one level per 5 completed
// habit-days, starting at 1.
const HABITS_PER_LEVEL = 5;

const PRESETS: GlassThemePreset[] = ['lavender', 'rose', 'mint', 'peach'];
const COACH_TONES: UserProfile['coachTone'][] = ['gentle', 'direct', 'playful'];

type ProfileNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const ProfileScreen: React.FC = () => {
  const { palette: colors, themePreset, setThemePreset } = useTheme();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<ProfileNavigationProp>();
  const { profile, setProfile, habits, habitLogs } = useLocalStorage();
  const { reduceMotion, setReduceMotion, reduceEffects, setReduceEffects } = useAccessibility();

  if (!profile) return null;

  const presetLabel = (value: GlassThemePreset) => t(`profile.preset${value.charAt(0).toUpperCase()}${value.slice(1)}`);
  const coachToneLabel = (value: UserProfile['coachTone']) =>
    t(`profile.coachTone${value.charAt(0).toUpperCase()}${value.slice(1)}`);

  const changeLanguage = (lang: string) => {
    changeAppLanguage(lang);
    setProfile((prev) => (prev ? { ...prev, language: lang } : prev));
  };

  const toggleLocation = async (value: boolean) => {
    if (!value) {
      setProfile((prev) => (prev ? { ...prev, locationEnabled: false } : prev));
      return;
    }
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setProfile((prev) => (prev ? { ...prev, locationEnabled: status === 'granted' } : prev));
    } catch {
      setProfile((prev) => (prev ? { ...prev, locationEnabled: false } : prev));
    }
  };

  const pickAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
      if (!result.canceled && result.assets[0]) {
        const uri = result.assets[0].uri;
        setProfile((prev) => (prev ? { ...prev, avatarUri: uri } : prev));
      }
    } catch {
      // No-op: picker/permission failures just leave the current avatar as-is.
    }
  };

  const completedHabitDays = habitLogs.filter((log) => log.status === 'done').length;
  const level = Math.floor(completedHabitDays / HABITS_PER_LEVEL) + 1;
  const bestStreak = habits.reduce(
    (max, habit) => Math.max(max, computeBestStreak(habitLogs.filter((log) => log.habitId === habit.habitId))),
    0,
  );
  const joinDateLabel = new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader title={t('profile.title')} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <ProfileHeaderCard
          displayName={profile.displayName}
          onRename={(name) => setProfile((prev) => (prev ? { ...prev, displayName: name } : prev))}
          avatarUri={profile.avatarUri}
          onPickAvatar={pickAvatar}
          stats={[
            { icon: '⭐', value: `${level}`, label: t('profile.level') },
            { icon: '🔥', value: `${bestStreak}`, label: t('profile.streak') },
            { icon: '📅', value: joinDateLabel, label: t('profile.joinDate') },
          ]}
          style={styles.card}
        />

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
            {PRESETS.map((value) => (
              <Pressable
                key={value}
                onPress={() => setThemePreset(value)}
                style={[
                  styles.presetChip,
                  {
                    borderColor: themePreset === value ? colors.textPrimary : colors.glassBorder,
                  },
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: PRESET_SWATCH[value] }]} />
                <Text style={{ color: colors.textPrimary }}>{presetLabel(value)}</Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('profile.coachTone')}</Text>
          <View style={styles.chipRow}>
            {COACH_TONES.map((value) => (
              <Pressable
                key={value}
                onPress={() => setProfile((prev) => (prev ? { ...prev, coachTone: value } : prev))}
                style={[
                  styles.chip,
                  {
                    borderColor: colors.glassBorder,
                    backgroundColor: profile.coachTone === value ? colors.accent : 'transparent',
                  },
                ]}
              >
                <Text style={{ color: profile.coachTone === value ? colors.textInverse : colors.textPrimary }}>
                  {coachToneLabel(value)}
                </Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard style={styles.card}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('profile.accessibility')}</Text>

          <View style={styles.settingRow}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.reduceMotion')}</Text>
            <Switch value={reduceMotion} onValueChange={setReduceMotion} />
          </View>

          <View style={styles.settingRow}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.reduceEffects')}</Text>
            <Switch value={reduceEffects} onValueChange={setReduceEffects} />
          </View>

          <View style={styles.settingRow}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.location')}</Text>
            <Switch value={profile.locationEnabled} onValueChange={toggleLocation} />
          </View>
        </GlassCard>

        <GlassButton title={t('profile.viewStats')} onPress={() => navigation.navigate('Stats')} style={styles.proButton} />

        {profile.proStatus !== 'pro' && (
          <GlassButton title={t('profile.goPro')} onPress={() => navigation.navigate('ProPaywall')} primary style={styles.proButton} />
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
    paddingBottom: TAB_BAR_CLEARANCE,
  },
  card: {
    marginBottom: spacing.md,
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
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: radii.round,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  proButton: {
    marginTop: spacing.sm,
  },
});
