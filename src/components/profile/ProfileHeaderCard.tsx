import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily, fontSizes, radii, spacing } from '../../theme/styles';

const CARD_RADIUS = 24;
const BANNER_HEIGHT = 92;
const AVATAR_SIZE = 76;
// Same pink -> soft violet blend used for the tab bar's active orb, so the
// banner reads as this app's signature gradient rather than a generic one.
const BANNER_GRADIENT: [string, string] = ['#FBC7DC', '#C9A8F5'];
const AMBIENT_GLOW = '#8F6FD9';
const BORDER_HIGHLIGHT = 'rgba(224, 208, 250, 0.65)';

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
  const surfaceProps = reduceEffects ? {} : { intensity: 40, tint: 'light' as const };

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
        style={[
          styles.surface,
          { backgroundColor: reduceEffects ? colors.glassBg : 'transparent' },
        ]}
      >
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

        <View style={styles.borderHighlight} pointerEvents="none" />
      </Surface>
    </View>
  );
};

const styles = StyleSheet.create({
  shadowLayer: {
    borderRadius: CARD_RADIUS,
    shadowColor: AMBIENT_GLOW,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  surface: {
    borderRadius: CARD_RADIUS,
    overflow: 'hidden',
  },
  banner: {
    height: BANNER_HEIGHT,
  },
  borderHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: CARD_RADIUS,
    borderWidth: 1,
    borderColor: BORDER_HIGHLIGHT,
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
  },
  statLabel: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
