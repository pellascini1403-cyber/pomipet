import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { radii, spacing, fontSizes } from '../../theme/styles';

interface FloatingClockProps {
  label?: string;
}

export const FloatingClock: React.FC<FloatingClockProps> = ({ label }) => {
  const { palette: colors } = useTheme();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.pill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
      <Text style={[styles.time, { color: colors.textPrimary }]}>{time}</Text>
      {label ? <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.round,
    borderWidth: 1,
    alignItems: 'center',
  },
  time: {
    fontSize: fontSizes.md,
    fontWeight: '700',
  },
  label: {
    fontSize: fontSizes.xs,
  },
});
