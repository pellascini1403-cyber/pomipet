import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Path, Circle, Ellipse, G } from 'react-native-svg';
import { Pet2DCanvas } from './Pet2DCanvas';

export type SceneId = 'cozyBedroom' | 'backyardGarden' | 'sunnyPark';

export const SCENE_IDS: SceneId[] = ['cozyBedroom', 'backyardGarden', 'sunnyPark'];

interface BackgroundSceneProps {
  sceneId?: SceneId;
  species: string;
  isSleeping?: boolean;
}

const SCENE_WIDTH = 320;
const SCENE_HEIGHT = 280;

// Where the pet sits within each scene, and how much to shrink it to match
// the scale of the surrounding furniture (Pet2DCanvas itself renders larger).
const PET_SPOT: Record<SceneId, { top: number; left: number; scale: number }> = {
  cozyBedroom: { top: 20, left: 100, scale: 0.6 },
  backyardGarden: { top: 40, left: 100, scale: 0.6 },
  sunnyPark: { top: 10, left: 100, scale: 0.6 },
};

const CozyBedroomScene: React.FC = () => (
  <Svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox="0 0 320 280">
    <Rect x={0} y={0} width={320} height={190} fill="#F3E4D0" />
    <Rect x={0} y={190} width={320} height={90} fill="#D9B48C" />
    <Rect x={28} y={30} width={64} height={74} rx={6} fill="#BEE3F8" stroke="#8FBFE0" strokeWidth={4} />
    <Path d="M 60 30 L 60 104 M 28 67 L 92 67" stroke="#8FBFE0" strokeWidth={3} />
    <G>
      <Rect x={90} y={160} width={180} height={60} rx={18} fill="#E8A0BE" stroke="#C7789E" strokeWidth={4} />
      <Rect x={90} y={128} width={40} height={52} rx={14} fill="#E8A0BE" stroke="#C7789E" strokeWidth={4} />
      <Rect x={230} y={128} width={40} height={52} rx={14} fill="#E8A0BE" stroke="#C7789E" strokeWidth={4} />
      <Ellipse cx={140} cy={160} rx={22} ry={14} fill="#F3B8D0" />
      <Ellipse cx={210} cy={160} rx={22} ry={14} fill="#F3B8D0" />
    </G>
    <Ellipse cx={160} cy={250} rx={110} ry={20} fill="#F5D0A9" opacity={0.6} />
  </Svg>
);

const BackyardGardenScene: React.FC = () => (
  <Svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox="0 0 320 280">
    <Rect x={0} y={0} width={320} height={170} fill="#CDEFFB" />
    <Circle cx={270} cy={45} r={22} fill="#FFD97D" stroke="#F5B75C" strokeWidth={3} />
    <Rect x={0} y={170} width={320} height={110} fill="#A8E6CF" />
    <Path d="M 0 175 Q 40 160 80 175 T 160 175 T 240 175 T 320 175" fill="none" stroke="#7FCB9F" strokeWidth={4} />
    <Circle cx={40} cy={205} r={24} fill="#8FCB9F" stroke="#6FAE82" strokeWidth={3} />
    <Circle cx={280} cy={210} r={20} fill="#8FCB9F" stroke="#6FAE82" strokeWidth={3} />
    <Circle cx={250} cy={250} r={5} fill="#F3B0C3" />
    <Circle cx={265} cy={245} r={5} fill="#FFD3B6" />
    <Circle cx={60} cy={255} r={5} fill="#C7B8EA" />
  </Svg>
);

const SunnyParkScene: React.FC = () => (
  <Svg width={SCENE_WIDTH} height={SCENE_HEIGHT} viewBox="0 0 320 280">
    <Rect x={0} y={0} width={320} height={160} fill="#BEE3F8" />
    <Circle cx={50} cy={45} r={20} fill="#FFE9A8" stroke="#F5B75C" strokeWidth={3} />
    <Rect x={250} y={80} width={10} height={50} fill="#B08968" />
    <Circle cx={255} cy={70} r={28} fill="#8FCB9F" stroke="#6FAE82" strokeWidth={3} />
    <Rect x={20} y={100} width={8} height={40} fill="#B08968" />
    <Circle cx={24} cy={90} r={22} fill="#8FCB9F" stroke="#6FAE82" strokeWidth={3} />
    <Rect x={0} y={160} width={320} height={120} fill="#C9EBB0" />
    <Path d="M 0 250 Q 160 210 320 250 L 320 280 L 0 280 Z" fill="#E8D3AE" />
    <G>
      <Rect x={120} y={195} width={90} height={10} fill="#B08968" />
      <Rect x={120} y={212} width={90} height={8} fill="#8C6A4C" />
      <Rect x={125} y={205} width={6} height={25} fill="#8C6A4C" />
      <Rect x={200} y={205} width={6} height={25} fill="#8C6A4C" />
    </G>
  </Svg>
);

export const BackgroundScene: React.FC<BackgroundSceneProps> = ({ sceneId, species, isSleeping }) => {
  if (!sceneId) {
    return (
      <View style={styles.plain}>
        <Pet2DCanvas species={species} isSleeping={isSleeping} />
      </View>
    );
  }

  const spot = PET_SPOT[sceneId];

  return (
    <View style={[styles.container, { width: SCENE_WIDTH, height: SCENE_HEIGHT }]}>
      {sceneId === 'cozyBedroom' && <CozyBedroomScene />}
      {sceneId === 'backyardGarden' && <BackyardGardenScene />}
      {sceneId === 'sunnyPark' && <SunnyParkScene />}
      <View
        style={[
          styles.petSpot,
          { top: spot.top, left: spot.left, transform: [{ scale: spot.scale }] },
        ]}
        pointerEvents="box-none"
      >
        <Pet2DCanvas species={species} isSleeping={isSleeping} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: 24,
    overflow: 'hidden',
  },
  plain: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  petSpot: {
    position: 'absolute',
  },
});
