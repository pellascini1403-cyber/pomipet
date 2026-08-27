import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { TopHeader } from '../components/common/TopHeader';
import { GlassCard } from '../components/common/GlassCard';
import { GlassButton } from '../components/common/GlassButton';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../context/LocalStorageContext';
import { usePet } from '../context/PetContext';
import { ShopItem } from '../models/types';
import { spacing, fontSizes, radii } from '../theme/styles';

export const ShopScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { pet, setPet, shopItems, setShopItems } = useLocalStorage();
  const { spendCoins } = usePet();

  const buyItem = (item: ShopItem) => {
    if (item.owned) return;
    const success = spendCoins(item.price);
    if (!success) return;
    setShopItems((prev) => prev.map((entry) => (entry.id === item.id ? { ...entry, owned: true } : entry)));
  };

  const equipItem = (item: ShopItem) => {
    setPet((prev) => ({
      ...prev,
      equippedItemIds: prev.equippedItemIds.includes(item.id)
        ? prev.equippedItemIds.filter((id) => id !== item.id)
        : [...prev.equippedItemIds, item.id],
    }));
  };

  return (
    <LinearGradient colors={colors.background} style={styles.container}>
      <TopHeader
        title={t('shop.title')}
        rightSlot={
          <View style={[styles.coinPill, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
            <Text style={{ color: colors.textPrimary }}>🪙 {pet.coins}</Text>
          </View>
        }
      />
      <FlatList
        data={shopItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => {
          const equipped = pet.equippedItemIds.includes(item.id);
          return (
            <GlassCard style={styles.itemCard}>
              <Text style={styles.itemEmoji}>{item.emoji}</Text>
              <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              {item.owned ? (
                <GlassButton
                  label={equipped ? t('common.done') : t('shop.equip')}
                  variant={equipped ? 'secondary' : 'ghost'}
                  onPress={() => equipItem(item)}
                  style={styles.itemButton}
                />
              ) : (
                <GlassButton
                  label={`${t('shop.buy')} 🪙${item.price}`}
                  onPress={() => buyItem(item)}
                  disabled={pet.coins < item.price}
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
