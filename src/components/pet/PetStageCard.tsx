import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PetStage } from './PetStage';
import { SceneId } from './BackgroundScene';
import { PetAnimState } from './PetLottieView';
import { PetState } from '../../models/types';
import { glassShadow, fontFamily, radii } from '../../theme/styles';

// Fixed, deliberately non-theme-colored art, matching the rest of the pet
// stage chrome (see HandDrawnFrame/CuteFace): warm cream card, brown ink.
const CARD_BG = '#FBF3E6';
const CARD_BORDER = '#EDD9BE';
const INK = '#5C4530';
const BUBBLE_BG = '#FFFFFF';
const OVERLAY_BG = 'rgba(92, 69, 48, 0.82)';

interface PetStageCardProps {
  pet: PetState;
  sceneId?: SceneId;
  animState: PetAnimState;
  speechMessage: string;
  onSpeechPress?: () => void;
  onPressStage: () => void;
  onRename: (name: string) => void;
  renameLabel: string;
  hunger: number;
  happiness: number;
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
  hunger,
  happiness,
}) => {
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

  return (
    <View style={styles.card}>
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
        <View style={styles.statOverlay}>
          <View style={styles.statPill}>
            <Text style={styles.statEmoji}>🍖</Text>
            <Text style={styles.statText}>{Math.round(hunger)}%</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statEmoji}>😊</Text>
            <Text style={styles.statText}>{Math.round(happiness)}%</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    marginHorizontal: 16,
    backgroundColor: CARD_BG,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    padding: 14,
    ...glassShadow,
    shadowColor: INK,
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
    borderColor: CARD_BORDER,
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
    borderColor: CARD_BORDER,
    transform: [{ rotate: '45deg' }],
    marginLeft: 18,
    marginTop: -7,
  },
  viewport: {
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
  },
  statOverlay: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: OVERLAY_BG,
    borderRadius: radii.round,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statEmoji: {
    fontSize: 13,
  },
  statText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
