import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { spacing, fontSizes, fontFamily } from '../../theme/styles';

interface TopHeaderProps {
  title: string;
  onBack?: () => void;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ title, onBack, leftSlot, rightSlot }) => {
  const { palette: colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.side}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12}>
            <Text style={[styles.back, { color: colors.textPrimary }]}>‹</Text>
          </Pressable>
        ) : (
          leftSlot
        )}
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.side, styles.rightSide]}>{rightSlot}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  side: {
    minWidth: 40,
  },
  rightSide: {
    alignItems: 'flex-end',
  },
  back: {
    fontSize: fontSizes.xxl,
    lineHeight: fontSizes.xxl,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
  },
});
