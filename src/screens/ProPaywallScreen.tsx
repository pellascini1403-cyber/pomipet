import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { spacing, fontSizes } from '../theme/styles';

const FEATURE_KEYS = ['paywall.featureCoach', 'paywall.featureThemes', 'paywall.featureStats'] as const;

export const ProPaywallScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { setProfile } = useLocalStorage();

  const subscribe = () => {
    setProfile((prev) => (prev ? { ...prev, proStatus: 'pro' } : prev));
    navigation.goBack();
  };

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader title={t('paywall.title')} onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.emoji}>🌟</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('paywall.subtitle')}</Text>

        <GlassCard style={styles.featureCard}>
          {FEATURE_KEYS.map((key) => (
            <View key={key} style={styles.featureRow}>
              <Text style={styles.featureBullet}>✓</Text>
              <Text style={[styles.featureText, { color: colors.textPrimary }]}>{t(key)}</Text>
            </View>
          ))}
        </GlassCard>

        <GlassButton label={t('paywall.subscribe')} onPress={subscribe} style={styles.button} />
        <GlassButton
          label={t('paywall.restore')}
          variant="ghost"
          onPress={() => navigation.goBack()}
          style={styles.button}
        />
        <GlassButton
          label={t('paywall.maybeLater')}
          variant="ghost"
          onPress={() => navigation.goBack()}
          style={styles.button}
        />
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
    alignItems: 'center',
  },
  emoji: {
    fontSize: fontSizes.xxl,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSizes.md,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  featureCard: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  featureBullet: {
    marginRight: spacing.sm,
    fontSize: fontSizes.md,
  },
  featureText: {
    fontSize: fontSizes.sm,
    flex: 1,
  },
  button: {
    width: '100%',
    marginBottom: spacing.sm,
  },
});
