import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { spacing, radii } from '../../theme/styles';

interface CurrencyRowProps {
  tokens: number;
  gems: number;
}

export const CurrencyRow: React.FC<CurrencyRowProps> = ({ tokens, gems }) => {
  const { palette: colors } = useTheme();
  const pillStyle = [styles.pill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }];
  return (
    <View style={styles.row}>
      <View style={pillStyle}>
        <Text style={{ color: colors.textPrimary }}>🪙 {tokens}</Text>
      </View>
      <View style={pillStyle}>
        <Text style={{ color: colors.textPrimary }}>💎 {gems}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  pill: {
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
});
