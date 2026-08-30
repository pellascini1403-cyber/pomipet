import React, { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { PetStage } from './PetStage';
import { SceneId, SCENE_HEIGHT, SCENE_WIDTH } from './BackgroundScene';
import { PetAnimState } from './PetLottieView';
import { PetState } from '../../models/types';
import { useAccessibility } from '../../context/AccessibilityContext';
import { fontFamily } from '../../theme/styles';

// Fixed, deliberately non-theme-colored ink, matching the rest of the pet
// stage chrome (see CuteFace/GlowCard).
const INK = '#5C4530';
const BUBBLE_BG = '#FFFFFF';
const BUBBLE_EDGE = 'rgba(92, 69, 48, 0.18)';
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
  const [viewportSize, setViewportSize] = useState({ width: SCENE_WIDTH, height: SCENE_HEIGHT });

  const handleViewportLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setViewportSize({ width, height });
  };

  // The scene/toy/physics composition is authored at a fixed SCENE_WIDTH x
  // SCENE_HEIGHT canvas; rather than rebuild that as a percentage-based
  // layout (which would need every toy position and the physics world
  // bounds to change), scale the whole canvas uniformly to cover the
  // viewport - like CSS `background-size: cover` - so it fills the card
  // edge-to-edge with no gaps while every internal position stays correct
  // relative to everything else.
  const scale = Math.max(viewportSize.width / SCENE_WIDTH, viewportSize.height / SCENE_HEIGHT);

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
      {!reduceEffects && (
        <LinearGradient
          colors={['rgba(255,255,255,0.25)', 'rgba(168,85,247,0.35)', 'rgba(109,40,217,0.45)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}
      {!reduceEffects && <View style={styles.borderHighlight} pointerEvents="none" />}
      <View style={styles.headerArea}>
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
      </View>

      <Pressable onPress={onPressStage} onLayout={handleViewportLayout} style={styles.viewport}>
        <View
          style={{
            width: SCENE_WIDTH,
            height: SCENE_HEIGHT,
            transform: [{ scale }],
          }}
        >
          <PetStage pet={pet} sceneId={sceneId} animState={animState} />
        </View>
      </Pressable>
    </CardSurface>
  );
};

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    marginHorizontal: 16,
    borderRadius: 32,
    overflow: 'hidden',
  },
  headerArea: {
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  cardGlass: {
    backgroundColor: 'transparent',
  },
  cardFallback: {
    backgroundColor: 'rgba(109, 40, 217, 0.55)',
  },
  borderHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.55)',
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
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  nameInput: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily,
    color: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: '#FFFFFF',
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
    width: '100%',
    aspectRatio: SCENE_WIDTH / SCENE_HEIGHT,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
