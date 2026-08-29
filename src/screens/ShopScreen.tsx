import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { GlassThemePreset, PetSpecies, ShopItem } from '../models/types';
import { spacing, fontSizes, radii } from '../theme/styles';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';

const ICON_BY_TYPE: Record<ShopItem['type'], string> = {
  pet: '🐾',
  background: '🖼️',
  accessory: '✨',
  theme: '🎨',
  toy: '🧸',
  food: '🍽️',
  prop: '🎁',
};

// Per-category emoji overrides, for a bit more flavor than the generic type icon.
const CATEGORY_EMOJI: Record<string, string> = {
  duck: '🦆',
  bone: '🦴',
  apple: '🍎',
  cake: '🎂',
  crown: '👑',
  hat: '🎉',
  glasses: '🕶️',
  cozyBedroom: '🛋️',
  backyardGarden: '🌷',
  sunnyPark: '🌳',
  dog: '🐶',
  cat: '🐱',
  babySheep: '🐑',
  pandaBear: '🐼',
  capybara: '🦫',
  rabbit: '🐰',
  ball: '🏐',
  block: '🧱',
  plant: '🪴',
  star: '⭐',
};

export const ShopScreen: React.FC = () => {
  const { palette: colors, themePreset, setThemePreset } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { pet, setPet, profile, shopItems, ownedItemIds, setOwnedItemIds } = useLocalStorage();
  const { spendTokens, feedPet } = usePet();

  if (!profile) return null;

  const isOwned = (item: ShopItem) => ownedItemIds.includes(item.itemId);
  // usdPrice items are a separate, real-money track and are never gated by the
  // Pro subscription - only token-priced items can be locked behind it.
  const isLocked = (item: ShopItem) => item.tier === 'pro' && !item.usdPrice && profile.proStatus !== 'pro';

  const isEquipped = (item: ShopItem): boolean => {
    switch (item.type) {
      case 'background':
        return pet.equippedBackground === item.category;
      case 'accessory':
        return pet.equippedAccessories.includes(item.itemId);
      case 'toy':
        return pet.equippedToys.includes(item.itemId);
      case 'prop':
        return pet.equippedProps.includes(item.itemId);
      case 'pet':
        return pet.species === item.category;
      case 'theme':
        return themePreset === item.category;
      default:
        return false;
    }
  };

  const buyItem = (item: ShopItem) => {
    if (item.type === 'food') {
      const emoji = CATEGORY_EMOJI[item.category] ?? ICON_BY_TYPE.food;
      if (item.usdPrice) {
        feedPet(emoji);
      } else if (spendTokens(item.tokenPrice)) {
        feedPet(emoji);
      }
      return;
    }
    if (item.usdPrice) {
      // Mocked IAP: unlock instantly, no real payment SDK wired up yet.
      setOwnedItemIds((prev) => [...prev, item.itemId]);
      return;
    }
    if (isLocked(item)) {
      navigation.navigate('ProPaywall');
      return;
    }
    if (!spendTokens(item.tokenPrice)) return;
    setOwnedItemIds((prev) => [...prev, item.itemId]);
  };

  const equipItem = (item: ShopItem) => {
    if (item.type === 'background') {
      setPet((prev) => ({ ...prev, equippedBackground: item.category }));
    } else if (item.type === 'accessory') {
      setPet((prev) => ({
        ...prev,
        equippedAccessories: prev.equippedAccessories.includes(item.itemId)
          ? prev.equippedAccessories.filter((id) => id !== item.itemId)
          : [...prev.equippedAccessories, item.itemId],
      }));
    } else if (item.type === 'toy') {
      setPet((prev) => ({
        ...prev,
        equippedToys: prev.equippedToys.includes(item.itemId)
          ? prev.equippedToys.filter((id) => id !== item.itemId)
          : [...prev.equippedToys, item.itemId],
      }));
    } else if (item.type === 'prop') {
      setPet((prev) => ({
        ...prev,
        equippedProps: prev.equippedProps.includes(item.itemId)
          ? prev.equippedProps.filter((id) => id !== item.itemId)
          : [...prev.equippedProps, item.itemId],
      }));
    } else if (item.type === 'pet') {
      setPet((prev) => ({ ...prev, species: item.category as PetSpecies, tier: item.tier }));
    } else if (item.type === 'theme') {
      setThemePreset(item.category as GlassThemePreset);
    }
  };

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader
        title={t('shop.title')}
        rightSlot={
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => navigation.navigate('Inventory')}
              accessibilityLabel={t('inventory.title')}
              style={[styles.inventoryButton, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}
            >
              <Text style={styles.inventoryEmoji}>🎒</Text>
            </Pressable>
            <View style={[styles.coinPill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
              <Text style={{ color: colors.textPrimary }}>🪙 {profile.tokens}</Text>
            </View>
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
          const priceLabel = item.usdPrice ? `$${item.usdPrice.toFixed(2)}` : `🪙${item.tokenPrice}`;

          return (
            <GlassCard style={styles.itemCard}>
              <Text style={styles.itemEmoji}>{CATEGORY_EMOJI[item.category] ?? ICON_BY_TYPE[item.type]}</Text>
              <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              {item.type === 'food' ? (
                <GlassButton
                  title={`${t('shop.feed')} ${priceLabel}`}
                  onPress={() => buyItem(item)}
                  primary
                  style={styles.itemButton}
                />
              ) : owned ? (
                <GlassButton
                  title={equipped ? t('common.done') : t('shop.equip')}
                  onPress={() => equipItem(item)}
                  style={styles.itemButton}
                />
              ) : (
                <GlassButton
                  title={locked ? `🔒 ${t('profile.goPro')}` : `${t('shop.buy')} ${priceLabel}`}
                  onPress={() => buyItem(item)}
                  primary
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  inventoryButton: {
    borderWidth: 1,
    borderRadius: radii.round,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inventoryEmoji: {
    fontSize: fontSizes.md,
  },
  coinPill: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  list: {
    padding: spacing.md,
    paddingBottom: TAB_BAR_CLEARANCE,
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
