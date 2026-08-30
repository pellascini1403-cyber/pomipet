import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily, fontSizes, radii, spacing } from '../../theme/styles';

const CARD_RADIUS = 24;
const BANNER_HEIGHT = 92;
const AVATAR_SIZE = 76;
// Same pink -> soft violet blend used for the tab bar's active orb, so the
// banner reads as this app's signature gradient rather than a generic one.
const BANNER_GRADIENT: [string, string] = ['#FBC7DC', '#C9A8F5'];

let gradientIdCounter = 0;

interface StatItem {
  icon: string;
  value: string;
  label: string;
}

interface ProfileHeaderCardProps {
  displayName: string;
  onRename: (name: string) => void;
  avatarUri?: string;
  onPickAvatar: () => void;
  stats: [StatItem, StatItem, StatItem];
  style?: ViewStyle;
}

export const ProfileHeaderCard: React.FC<ProfileHeaderCardProps> = ({
  displayName,
  onRename,
  avatarUri,
  onPickAvatar,
  stats,
  style,
}) => {
  const { palette: colors } = useTheme();
  const { reduceEffects } = useAccessibility();
  const Surface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 55, tint: 'dark' as const };
  const gradientId = useMemo(() => `profileHeaderEdge-${gradientIdCounter++}`, []);

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(displayName);

  const startEdit = () => {
    setDraftName(displayName);
    setEditing(true);
  };

  const commitEdit = () => {
    const trimmed = draftName.trim();
    if (trimmed) onRename(trimmed);
    setEditing(false);
  };

  return (
    <View style={[styles.shadowLayer, style]}>
      <Surface
        {...surfaceProps}
        style={[styles.surface, reduceEffects && styles.surfaceFallback]}
      >
        <LinearGradient
          colors={['rgba(255,255,255,0.25)', 'rgba(168,85,247,0.35)', 'rgba(109,40,217,0.45)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.innerHighlight} pointerEvents="none" />

        <LinearGradient
          colors={BANNER_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        />

        <Pressable onPress={onPickAvatar} style={styles.avatarWrap} accessibilityLabel="Change profile photo">
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.glassBg }]}>
              <Text style={styles.avatarPlaceholderText}>👤</Text>
            </View>
          )}
          <View style={styles.avatarEditBadge}>
            <Text style={styles.avatarEditIcon}>📷</Text>
          </View>
        </Pressable>

        <View style={styles.body}>
          <View style={styles.nameRow}>
            {editing ? (
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                onSubmitEditing={commitEdit}
                onBlur={commitEdit}
                autoFocus
                maxLength={24}
                style={[styles.nameInput, { color: colors.textPrimary, borderBottomColor: colors.textPrimary }]}
              />
            ) : (
              <Text style={[styles.displayName, { color: colors.textPrimary }]} numberOfLines={1}>
                {displayName}
              </Text>
            )}
            <Pressable onPress={editing ? commitEdit : startEdit} hitSlop={10} accessibilityLabel="Edit display name">
              <Text style={styles.editIcon}>{editing ? '✓' : '✏️'}</Text>
            </Pressable>
          </View>

          <View style={styles.statsRow}>
            {stats.map((stat) => (
              <View key={stat.label} style={styles.statColumn}>
                <View style={[styles.statPill, { backgroundColor: colors.glassBg, borderColor: colors.glassBorder }]}>
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <Text style={[styles.statValue, { color: colors.textPrimary }]} numberOfLines={1}>
                    {stat.value}
                  </Text>
                </View>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <SvgLinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.6} />
              <Stop offset="1" stopColor="#D8B4FE" stopOpacity={0.2} />
            </SvgLinearGradient>
          </Defs>
          <Rect x={0} y={0} width="100%" height="100%" rx={CARD_RADIUS} ry={CARD_RADIUS} fill="none" stroke={`url(#${gradientId})`} strokeWidth={1.5} />
        </Svg>
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  shadowLayer: {
    borderRadius: CARD_RADIUS,
    shadowColor: '#0F0722',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 14,
  },
  surface: {
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  surfaceFallback: {
    backgroundColor: 'rgba(109, 40, 217, 0.55)',
  },
  innerHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  banner: {
    height: BANNER_HEIGHT,
  },
  avatarWrap: {
    position: 'absolute',
    left: 20,
    top: BANNER_HEIGHT - AVATAR_SIZE / 2,
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
  },
  avatarImage: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarPlaceholder: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 32,
  },
  avatarEditBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#B98CF0',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEditIcon: {
    fontSize: 12,
  },
  body: {
    paddingTop: AVATAR_SIZE / 2 + spacing.sm,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  displayName: {
    flexShrink: 1,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  nameInput: {
    flexShrink: 1,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    fontFamily,
    borderBottomWidth: 1.5,
    paddingVertical: 0,
    minWidth: 100,
  },
  editIcon: {
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  statIcon: {
    fontSize: fontSizes.sm,
  },
  statValue: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statLabel: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
