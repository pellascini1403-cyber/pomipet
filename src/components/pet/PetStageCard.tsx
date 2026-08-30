import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { PetStage } from './PetStage';
import { SceneId } from './BackgroundScene';
import { PetAnimState } from './PetLottieView';
import { PetState } from '../../models/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily } from '../../theme/styles';

// Fixed, deliberately non-theme-colored ink, matching the rest of the pet
// stage chrome (see HandDrawnFrame/CuteFace/GlowCard).
const INK = '#5C4530';
const BUBBLE_BG = '#FFFFFF';
const BUBBLE_EDGE = 'rgba(92, 69, 48, 0.18)';
// Borderless iOS-glass card: no uniform border, just a bright top/left inner
// highlight fading to a faint right/bottom edge, matching GlowCard's glass
// language.
const GLASS_FALLBACK_BG = 'rgba(255,255,255,0.55)';

interface PetStageCardProps {
  pet: PetState;
  sceneId?: SceneId;
  animState: PetAnimState;
  speechMessage: string;
  onSpeechPress?: () => void;
  onPressStage: () => void;
  onRename: (name: string) => void;
  renameLabel: string;
}

export const PetStageCard: React.FC<PetStageCardProps> = ({
  pet,
  sceneId,
  animState,
  speechMessage,
  onSpeechPress,
  onPressStage,
  onRename,
  renameLabel,
}) => {
  const { reduceEffects } = useAccessibility();
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(pet.name);

  const startEdit = () => {
    setDraftName(pet.name);
    setEditing(true);
  };

  const commitEdit = () => {
    const trimmed = draftName.trim();
    if (trimmed) onRename(trimmed);
    setEditing(false);
  };

  const CardSurface = reduceEffects ? View : BlurView;
  const surfaceProps = reduceEffects ? {} : { intensity: 45, tint: 'light' as const };

  return (
    <CardSurface
      {...surfaceProps}
      style={[styles.card, reduceEffects ? styles.cardFallback : styles.cardGlass]}
    >
      {!reduceEffects && <View style={styles.borderHighlight} pointerEvents="none" />}
      <View style={styles.nameRow}>
        {editing ? (
          <TextInput
            value={draftName}
            onChangeText={setDraftName}
            onSubmitEditing={commitEdit}
            onBlur={commitEdit}
            autoFocus
            style={styles.nameInput}
            maxLength={20}
          />
        ) : (
          <Text style={styles.name} numberOfLines={1}>
            {pet.name}
          </Text>
        )}
        <Pressable onPress={editing ? commitEdit : startEdit} hitSlop={10} accessibilityLabel={renameLabel}>
          <Text style={styles.editIcon}>{editing ? '✓' : '✏️'}</Text>
        </Pressable>
      </View>

      <Pressable onPress={onSpeechPress} disabled={!onSpeechPress} style={styles.speechWrap}>
        <View style={styles.speechBubble}>
          <Text style={styles.speechText} numberOfLines={2}>
            {speechMessage}
          </Text>
        </View>
        <View style={styles.speechTail} />
      </Pressable>

      <Pressable onPress={onPressStage} style={styles.viewport}>
        <PetStage pet={pet} sceneId={sceneId} animState={animState} />
      </Pressable>
    </CardSurface>
  );
};

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    marginHorizontal: 16,
    borderRadius: 32,
    padding: 14,
    overflow: 'hidden',
  },
  cardGlass: {
    backgroundColor: 'transparent',
  },
  cardFallback: {
    backgroundColor: GLASS_FALLBACK_BG,
  },
  borderHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.85)',
    borderLeftColor: 'rgba(255,255,255,0.7)',
    borderRightColor: 'rgba(255,255,255,0.2)',
    borderBottomColor: 'rgba(255,255,255,0.15)',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily,
    color: INK,
  },
  nameInput: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily,
    color: INK,
    borderBottomWidth: 1.5,
    borderBottomColor: INK,
    paddingVertical: 0,
    minWidth: 80,
  },
  editIcon: {
    fontSize: 13,
  },
  speechWrap: {
    alignSelf: 'flex-start',
    marginLeft: 12,
    marginBottom: 2,
    zIndex: 2,
  },
  speechBubble: {
    backgroundColor: BUBBLE_BG,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: BUBBLE_EDGE,
    paddingHorizontal: 12,
    paddingVertical: 8,
    maxWidth: 240,
  },
  speechText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: INK,
  },
  speechTail: {
    width: 12,
    height: 12,
    backgroundColor: BUBBLE_BG,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: BUBBLE_EDGE,
    transform: [{ rotate: '45deg' }],
    marginLeft: 18,
    marginTop: -7,
  },
  viewport: {
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
  },
});
