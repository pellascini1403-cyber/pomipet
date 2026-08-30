import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { ChunkyButton } from '../components/common/ChunkyButton';
import { CurrencyRow } from '../components/common/CurrencyRow';
import { HandDrawnFrame } from '../components/common/HandDrawnFrame';
import { GlowCard } from '../components/common/GlowCard';
import { AwningTrim } from '../components/store/AwningTrim';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { RootStackParamList, MainTabParamList } from '../navigation/AppNavigator';
import { GlassThemePreset, PetSpecies, ShopItem } from '../models/types';
import { GEM_BUNDLES, COIN_PACKS, GemBundle, CoinPack } from '../constants/store';
import { spacing, fontSizes, radii, fontFamily } from '../theme/styles';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';
import { todayKey } from '../utils/habitStats';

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

type ShopTab = 'free' | 'props' | 'toys' | 'clothes' | 'pets' | 'backgrounds' | 'themes' | 'food';

const TAB_ITEM_TYPE: Partial<Record<ShopTab, ShopItem['type']>> = {
  props: 'prop',
  toys: 'toy',
  clothes: 'accessory',
  pets: 'pet',
  backgrounds: 'background',
  themes: 'theme',
  food: 'food',
};

type ShopNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Shop'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const GemBundleCard: React.FC<{ bundle: GemBundle; onBuy: () => void }> = ({ bundle, onBuy }) => (
  <Pressable onPress={onBuy} style={styles.currencyCard}>
    <View style={styles.gemPile}>
      <Text style={styles.gemPileEmojiSmall}>💎</Text>
      <Text style={styles.gemPileEmojiBig}>💎</Text>
      <Text style={styles.gemPileEmojiSmall}>💎</Text>
    </View>
    <Text style={styles.currencyAmount}>{bundle.gems}</Text>
    <View style={styles.priceTagGreen}>
      <Text style={styles.priceTagText}>${bundle.usdPrice.toFixed(2)}</Text>
    </View>
  </Pressable>
);

const CoinPackCard: React.FC<{ pack: CoinPack; disabled: boolean; onBuy: () => void }> = ({ pack, disabled, onBuy }) => (
  <Pressable onPress={onBuy} style={[styles.currencyCard, disabled && styles.currencyCardDisabled]}>
    <Text style={styles.coinPileEmoji}>🪙</Text>
    <Text style={styles.currencyAmount}>{pack.coins}</Text>
    <View style={styles.priceTagPurple}>
      <Text style={styles.priceTagText}>💎{pack.gemPrice}</Text>
    </View>
  </Pressable>
);

export const ShopScreen: React.FC = () => {
  const { palette: colors, themePreset, setThemePreset } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<ShopNavigationProp>();
  const { pet, setPet, profile, shopItems, ownedItemIds, setOwnedItemIds } = useLocalStorage();
  const { addTokens, spendTokens, feedPet, addGems, spendGems, claimDailyReward } = usePet();
  const [activeTab, setActiveTab] = useState<ShopTab>('free');

  if (!profile) return null;

  const alreadyClaimedToday = profile.lastDailyClaimDate === todayKey();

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

  const buyGemBundle = (bundle: GemBundle) => {
    // Mocked IAP, same policy as usdPrice shop items: unlock instantly.
    addGems(bundle.gems);
  };

  const buyCoinPack = (pack: CoinPack) => {
    if (spendGems(pack.gemPrice)) {
      addTokens(pack.coins);
    }
  };

  const activeType = TAB_ITEM_TYPE[activeTab];
  const tabItems = activeType ? shopItems.filter((item) => item.type === activeType) : [];

  // The best-value bundle gets a featured glowing banner instead of a plain
  // grid tile; the rest stay in the regular grid.
  const featuredBundle = GEM_BUNDLES[GEM_BUNDLES.length - 1];
  const regularBundles = GEM_BUNDLES.slice(0, -1);

  const TABS: { id: ShopTab; label: string }[] = [
    { id: 'free', label: t('shop.freeRewards') },
    { id: 'props', label: t('shop.props') },
    { id: 'toys', label: t('shop.toys') },
    { id: 'clothes', label: t('shop.clothes') },
    { id: 'pets', label: 'Pets' },
    { id: 'backgrounds', label: 'Backgrounds' },
    { id: 'themes', label: t('profile.theme') },
    { id: 'food', label: t('shop.feed') },
  ];

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <AwningTrim />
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
            <CurrencyRow tokens={profile.tokens} gems={profile.gems} />
          </View>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <HandDrawnFrame bandColor="#BEE3F8" style={styles.frameSpacing}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('shop.premium')}</Text>
          <GlowCard
            icon="💎"
            title={`${featuredBundle.gems} Gems`}
            subtitle={`$${featuredBundle.usdPrice.toFixed(2)} · ${t('shop.bestValue')}`}
            tint="lavender"
            onPress={() => buyGemBundle(featuredBundle)}
            style={styles.featuredBanner}
          />
          <View style={styles.grid}>
            {regularBundles.map((bundle) => (
              <GemBundleCard key={bundle.id} bundle={bundle} onBuy={() => buyGemBundle(bundle)} />
            ))}
          </View>
        </HandDrawnFrame>

        <HandDrawnFrame bandColor="#F0BFAE" style={styles.frameSpacing}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('common.coins')}</Text>
          <View style={styles.grid}>
            {COIN_PACKS.map((pack) => (
              <CoinPackCard
                key={pack.id}
                pack={pack}
                disabled={profile.gems < pack.gemPrice}
                onBuy={() => buyCoinPack(pack)}
              />
            ))}
          </View>
        </HandDrawnFrame>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabRow}>
          {TABS.map((tab) => (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.tabChip,
                {
                  borderColor: colors.glassBorder,
                  backgroundColor: activeTab === tab.id ? colors.accent : 'transparent',
                },
              ]}
            >
              <Text style={{ color: activeTab === tab.id ? colors.textInverse : colors.textPrimary, fontWeight: '600' }}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {activeTab === 'free' ? (
          <GlowCard
            icon="🎁"
            title={t('shop.dailyReward')}
            subtitle={alreadyClaimedToday ? t('shop.claimed') : `${t('shop.claim')} 🪙15`}
            tint="pink"
            onPress={alreadyClaimedToday ? undefined : () => claimDailyReward()}
            style={styles.dailyGlow}
            compact
          />
        ) : (
          <View style={styles.grid}>
            {tabItems.map((item) => {
              const owned = isOwned(item);
              const locked = isLocked(item);
              const equipped = isEquipped(item);
              const priceLabel = item.usdPrice ? `$${item.usdPrice.toFixed(2)}` : `🪙${item.tokenPrice}`;

              return (
                <GlassCard key={item.itemId} style={styles.itemCard}>
                  <Text style={styles.itemEmoji}>{CATEGORY_EMOJI[item.category] ?? ICON_BY_TYPE[item.type]}</Text>
                  <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {item.type === 'food' ? (
                    <GlassButton title={`${t('shop.feed')} ${priceLabel}`} onPress={() => buyItem(item)} primary style={styles.itemButton} />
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
            })}
          </View>
        )}

        <ChunkyButton
          emoji="✕"
          label={t('common.close')}
          onPress={() => navigation.navigate('Home')}
          fill="#F3B0C3"
          ledge="#D98AA3"
          outline="#5C4530"
          radius={32}
          style={styles.closeButton}
        />
      </ScrollView>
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
  scroll: {
    padding: spacing.md,
    paddingBottom: TAB_BAR_CLEARANCE,
    gap: spacing.sm,
  },
  frameSpacing: {
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    fontFamily,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  currencyCard: {
    width: 76,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(92,69,48,0.25)',
    paddingVertical: spacing.sm,
    gap: 4,
  },
  currencyCardDisabled: {
    opacity: 0.45,
  },
  gemPile: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 26,
  },
  gemPileEmojiSmall: {
    fontSize: 14,
  },
  gemPileEmojiBig: {
    fontSize: 20,
    marginHorizontal: -2,
  },
  coinPileEmoji: {
    fontSize: 28,
  },
  currencyAmount: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: '#3D2F22',
  },
  priceTagGreen: {
    backgroundColor: '#8FCB9F',
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  priceTagPurple: {
    backgroundColor: '#C7B8EA',
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  priceTagText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: '#2D2738',
  },
  tabScroll: {
    marginTop: spacing.sm,
  },
  tabRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tabChip: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  dailyGlow: {
    marginTop: spacing.sm,
  },
  featuredBanner: {
    marginBottom: spacing.sm,
  },
  itemCard: {
    width: '47%',
    alignItems: 'center',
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
  closeButton: {
    marginTop: spacing.md,
    alignSelf: 'center',
    width: '70%',
  },
});
