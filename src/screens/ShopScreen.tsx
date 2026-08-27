import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { GlassThemePreset, ShopItem } from '../models/types';
import { spacing, fontSizes, radii } from '../theme/styles';

const ICON_BY_TYPE: Record<ShopItem['type'], string> = {
  pet: '🐾',
  background: '🖼️',
  accessory: '✨',
  theme: '🎨',
};

export const ShopScreen: React.FC = () => {
  const { palette: colors, themePreset, setThemePreset } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { pet, setPet, profile, shopItems, ownedItemIds, setOwnedItemIds } = useLocalStorage();
  const { spendTokens } = usePet();

  if (!profile) return null;

  const isOwned = (item: ShopItem) => ownedItemIds.includes(item.itemId);
  const isLocked = (item: ShopItem) => item.tier === 'pro' && profile.proStatus !== 'pro';

  const isEquipped = (item: ShopItem): boolean => {
    switch (item.type) {
      case 'background':
        return pet.equippedBackground === item.itemId;
      case 'accessory':
        return pet.equippedAccessories.includes(item.itemId);
      case 'pet':
        return pet.species === item.category;
      case 'theme':
        return themePreset === item.category;
      default:
        return false;
    }
  };

  const buyItem = (item: ShopItem) => {
    if (isLocked(item)) {
      navigation.navigate('ProPaywall');
      return;
    }
    if (!spendTokens(item.tokenPrice)) return;
    setOwnedItemIds((prev) => [...prev, item.itemId]);
  };

  const equipItem = (item: ShopItem) => {
    if (item.type === 'background') {
      setPet((prev) => ({ ...prev, equippedBackground: item.itemId }));
    } else if (item.type === 'accessory') {
      setPet((prev) => ({
        ...prev,
        equippedAccessories: prev.equippedAccessories.includes(item.itemId)
          ? prev.equippedAccessories.filter((id) => id !== item.itemId)
          : [...prev.equippedAccessories, item.itemId],
      }));
    } else if (item.type === 'pet') {
      setPet((prev) => ({ ...prev, species: item.category, tier: item.tier }));
    } else if (item.type === 'theme') {
      setThemePreset(item.category as GlassThemePreset);
    }
  };

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader
        title={t('shop.title')}
        rightSlot={
          <View style={[styles.coinPill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
            <Text style={{ color: colors.textPrimary }}>🪙 {profile.tokens}</Text>
          </View>
        }
      />
      <FlatList
        data={shopItems}
        keyExtractor={(item) => item.itemId}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const owned = isOwned(item);
          const locked = isLocked(item);
          const equipped = isEquipped(item);
          return (
            <GlassCard style={styles.itemCard}>
              <Text style={styles.itemEmoji}>{ICON_BY_TYPE[item.type]}</Text>
              <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              {owned ? (
                <GlassButton
                  label={equipped ? t('common.done') : t('shop.equip')}
                  variant={equipped ? 'secondary' : 'ghost'}
                  onPress={() => equipItem(item)}
                  style={styles.itemButton}
                />
              ) : (
                <GlassButton
                  label={locked ? `🔒 ${t('profile.goPro')}` : `${t('shop.buy')} 🪙${item.tokenPrice}`}
                  onPress={() => buyItem(item)}
                  disabled={!locked && profile.tokens < item.tokenPrice}
                  style={styles.itemButton}
                />
              )}
            </GlassCard>
          );
        }}
      />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  coinPill: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  row: {
    gap: spacing.md,
  },
  itemCard: {
    flex: 1,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  itemEmoji: {
    fontSize: fontSizes.xxl,
    marginBottom: spacing.xs,
  },
  itemName: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  itemButton: {
    width: '100%',
  },
});
