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
import { RootStackParamList } from '../navigation/AppNavigator';
import { ShopItem } from '../models/types';
import { spacing, fontSizes } from '../theme/styles';
import { TAB_BAR_CLEARANCE } from '../navigation/CustomTabBar';

// Kept in sync with PropPhysicsLayer's PROP_EMOJI and ShopScreen's
// CATEGORY_EMOJI, which use the same 'prop' category values.
const PROP_EMOJI: Record<string, string> = {
  ball: '🏐',
  block: '🧱',
  plant: '🪴',
  star: '⭐',
};

export const InventoryScreen: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { pet, setPet, shopItems, ownedItemIds } = useLocalStorage();

  const ownedProps = shopItems.filter((item) => item.type === 'prop' && ownedItemIds.includes(item.itemId));

  const toggleEquip = (item: ShopItem) => {
    setPet((prev) => ({
      ...prev,
      equippedProps: prev.equippedProps.includes(item.itemId)
        ? prev.equippedProps.filter((id) => id !== item.itemId)
        : [...prev.equippedProps, item.itemId],
    }));
  };

  return (
    <LinearGradient colors={colors.backgroundGradient} style={styles.container}>
      <TopHeader title={t('inventory.title')} onBack={() => navigation.goBack()} />
      {ownedProps.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyEmoji}>🎒</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('inventory.empty')}</Text>
        </View>
      ) : (
        <FlatList
          data={ownedProps}
          keyExtractor={(item) => item.itemId}
          numColumns={2}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => {
            const equipped = pet.equippedProps.includes(item.itemId);
            return (
              <GlassCard style={styles.itemCard}>
                <View style={styles.itemCardInner}>
                  <Text style={styles.itemEmoji}>{PROP_EMOJI[item.category] ?? '🎁'}</Text>
                  <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <GlassButton
                    title={equipped ? t('inventory.unequip') : t('inventory.equip')}
                    onPress={() => toggleEquip(item)}
                    primary={!equipped}
                    style={styles.itemButton}
                  />
                </View>
              </GlassCard>
            );
          }}
        />
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: spacing.md,
  },
  itemCardInner: {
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
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  emptyEmoji: {
    fontSize: fontSizes.xxl * 1.5,
  },
  emptyText: {
    fontSize: fontSizes.md,
    textAlign: 'center',
  },
});
