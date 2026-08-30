import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { GlassButton } from '../components/common/GlassButton';
import { TopHeader } from '../components/common/TopHeader';
import { ProfileHeaderCard } from '../components/profile/ProfileHeaderCard';
import { SettingsRow } from '../components/profile/SettingsRow';
import { SettingsModal } from '../components/profile/SettingsModal';
import { useTheme } from '../context/ThemeContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { changeAppLanguage, supportedLanguages } from '../localization/i18n';
import { PRESET_SWATCH } from '../theme/colors';
import { RootStackParamList, MainTabParamList } from '../navigation/AppNavigator';
import { GlassThemePreset, UserProfile } from '../models/types';
import { computeBestStreak } from '../utils/habitStats';
import { spacing, fontSizes, radii, fontFamily } from '../theme/styles';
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

type SettingsModalKey = 'profile' | 'notifications' | 'privacy' | 'about' | 'logout';

export const ProfileScreen: React.FC = () => {
  const { palette: colors, themePreset, setThemePreset } = useTheme();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<ProfileNavigationProp>();
  const { profile, setProfile, habits, habitLogs } = useLocalStorage();
  const { reduceMotion, setReduceMotion, reduceEffects, setReduceEffects } = useAccessibility();
  const [activeModal, setActiveModal] = useState<SettingsModalKey | null>(null);
  const [galleryStatus, setGalleryStatus] = useState<ImagePicker.PermissionStatus | null>(null);

  useEffect(() => {
    if (activeModal !== 'privacy') return;
    ImagePicker.getMediaLibraryPermissionsAsync()
      .then(({ status }) => setGalleryStatus(status))
      .catch(() => setGalleryStatus(null));
  }, [activeModal]);

  if (!profile) return null;

  const closeModal = () => setActiveModal(null);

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

  const toggleNotifications = async (value: boolean) => {
    if (!value) {
      setProfile((prev) => (prev ? { ...prev, notificationsEnabled: false } : prev));
      return;
    }
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      setProfile((prev) => (prev ? { ...prev, notificationsEnabled: status === 'granted' } : prev));
    } catch {
      setProfile((prev) => (prev ? { ...prev, notificationsEnabled: false } : prev));
    }
  };

  const requestGalleryAccess = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setGalleryStatus(status);
    } catch {
      // No-op: leave the last known status as-is.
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

  const confirmLogout = () => {
    closeModal();
    setProfile(null);
  };

  const completedHabitDays = habitLogs.filter((log) => log.status === 'done').length;
  const level = Math.floor(completedHabitDays / HABITS_PER_LEVEL) + 1;
  const bestStreak = habits.reduce(
    (max, habit) => Math.max(max, computeBestStreak(habitLogs.filter((log) => log.habitId === habit.habitId))),
    0,
  );
  const joinDateLabel = new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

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

        <View style={styles.settingsList}>
          <SettingsRow icon="gear" label={t('profile.settingsProfile')} onPress={() => setActiveModal('profile')} />
          <SettingsRow icon="bell" label={t('profile.settingsNotifications')} onPress={() => setActiveModal('notifications')} />
          <SettingsRow icon="shield" label={t('profile.settingsPrivacy')} onPress={() => setActiveModal('privacy')} />
          <SettingsRow icon="info" label={t('profile.settingsAbout')} onPress={() => setActiveModal('about')} />
        </View>

        <View style={styles.logoutSlot}>
          <SettingsRow icon="door" label={t('profile.settingsLogout')} onPress={() => setActiveModal('logout')} danger />
        </View>
      </ScrollView>

      <SettingsModal visible={activeModal === 'profile'} title={t('profile.settingsProfile')} onClose={closeModal}>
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

        <Text style={[styles.sectionTitle, styles.sectionSpacing, { color: colors.textPrimary }]}>{t('profile.theme')}</Text>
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

        <Text style={[styles.sectionTitle, styles.sectionSpacing, { color: colors.textPrimary }]}>{t('profile.coachTone')}</Text>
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

        <Text style={[styles.sectionTitle, styles.sectionSpacing, { color: colors.textPrimary }]}>{t('profile.accessibility')}</Text>
        <View style={styles.settingRow}>
          <Text style={{ color: colors.textPrimary }}>{t('profile.reduceMotion')}</Text>
          <Switch value={reduceMotion} onValueChange={setReduceMotion} />
        </View>
        <View style={styles.settingRow}>
          <Text style={{ color: colors.textPrimary }}>{t('profile.reduceEffects')}</Text>
          <Switch value={reduceEffects} onValueChange={setReduceEffects} />
        </View>

        <GlassButton
          title={t('profile.viewStats')}
          onPress={() => {
            closeModal();
            navigation.navigate('Stats');
          }}
          style={styles.modalButton}
        />
        {profile.proStatus !== 'pro' && (
          <GlassButton
            title={t('profile.goPro')}
            onPress={() => {
              closeModal();
              navigation.navigate('ProPaywall');
            }}
            primary
            style={styles.modalButton}
          />
        )}
      </SettingsModal>

      <SettingsModal visible={activeModal === 'notifications'} title={t('profile.settingsNotifications')} onClose={closeModal}>
        <View style={styles.settingRow}>
          <Text style={{ color: colors.textPrimary }}>{t('profile.enableNotifications')}</Text>
          <Switch value={profile.notificationsEnabled} onValueChange={toggleNotifications} />
        </View>
      </SettingsModal>

      <SettingsModal visible={activeModal === 'privacy'} title={t('profile.settingsPrivacy')} onClose={closeModal}>
        <View style={styles.settingRow}>
          <Text style={{ color: colors.textPrimary }}>{t('profile.location')}</Text>
          <Switch value={profile.locationEnabled} onValueChange={toggleLocation} />
        </View>

        <View style={[styles.settingRow, styles.sectionSpacing]}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textPrimary }}>{t('profile.galleryAccess')}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: fontSizes.xs, marginTop: 2 }}>
              {galleryStatus === 'granted' ? t('profile.galleryGranted') : t('profile.galleryNotGranted')}
            </Text>
          </View>
          {galleryStatus !== 'granted' && (
            <GlassButton title={t('profile.grantAccess')} onPress={requestGalleryAccess} />
          )}
        </View>
      </SettingsModal>

      <SettingsModal visible={activeModal === 'about'} title={t('profile.settingsAbout')} onClose={closeModal}>
        <Text style={[styles.aboutTitle, { color: colors.textPrimary }]}>PomiPet</Text>
        <Text style={{ color: colors.textSecondary, marginBottom: spacing.sm }}>
          {t('profile.aboutVersion')} {appVersion}
        </Text>
        <Text style={{ color: colors.textPrimary }}>{t('profile.aboutStory')}</Text>
      </SettingsModal>

      <SettingsModal visible={activeModal === 'logout'} title={t('profile.settingsLogout')} onClose={closeModal}>
        <Text style={{ color: colors.textPrimary, marginBottom: spacing.md }}>{t('profile.logoutConfirmMessage')}</Text>
        <View style={styles.logoutButtonRow}>
          <GlassButton title={t('common.cancel')} onPress={closeModal} style={styles.logoutButton} />
          <GlassButton title={t('profile.logoutConfirm')} onPress={confirmLogout} primary style={styles.logoutButton} />
        </View>
      </SettingsModal>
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
  settingsList: {
    paddingHorizontal: spacing.xs,
  },
  logoutSlot: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    fontFamily,
  },
  sectionSpacing: {
    marginTop: spacing.md,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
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
  modalButton: {
    marginTop: spacing.md,
  },
  aboutTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
    marginBottom: spacing.xs,
  },
  logoutButtonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  logoutButton: {
    flex: 1,
  },
});
