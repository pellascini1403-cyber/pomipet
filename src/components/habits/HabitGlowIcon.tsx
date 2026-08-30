import React, { useMemo } from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { HabitIconKey } from '../../models/types';

const HOLE = 'rgba(0,0,0,0.18)';

const WaterGlyph: React.FC<{ color: string }> = ({ color }) => (
  <Path d="M12 3 C9 7 6.5 10.3 6.5 13.8 C6.5 17.8 9 20.5 12 20.5 C15 20.5 17.5 17.8 17.5 13.8 C17.5 10.3 15 7 12 3 Z" fill={color} />
);

const ReadingGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Path d="M4 5.5 Q11.3 3 11.3 6.2 L11.3 19 Q11.3 15.5 4 17.8 Z" fill={color} />
    <Path d="M20 5.5 Q12.7 3 12.7 6.2 L12.7 19 Q12.7 15.5 20 17.8 Z" fill={color} />
  </>
);

const WorkoutGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Rect x={9} y={11} width={6} height={2.2} rx={1.1} fill={color} />
    <Circle cx={5.5} cy={12} r={3} fill={color} />
    <Circle cx={18.5} cy={12} r={3} fill={color} />
  </>
);

const MeditationGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Circle cx={12} cy={6.2} r={2.4} fill={color} />
    <Path
      d="M4 19 C4 14.5 7.5 11.5 12 11.5 C16.5 11.5 20 14.5 20 19 C20 19.8 19.3 20.3 18.4 20.3 L5.6 20.3 C4.7 20.3 4 19.8 4 19 Z"
      fill={color}
    />
  </>
);

const StudyGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Rect x={4.5} y={3.5} width={13} height={17} rx={2} fill={color} />
    <Rect x={7} y={7.5} width={8} height={1.6} rx={0.8} fill={HOLE} />
    <Rect x={7} y={11} width={8} height={1.6} rx={0.8} fill={HOLE} />
    <Path d="M14 17.5 L19.5 12 L21 13.5 L15.5 19 Z" fill={color} />
  </>
);

const TimerGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Circle cx={12} cy={13} r={8} fill={color} />
    <Rect x={9.5} y={1.5} width={5} height={2} rx={1} fill={color} />
    <Rect x={11.2} y={7.5} width={1.6} height={6} rx={0.8} fill={HOLE} />
    <Rect x={12} y={12.2} width={5} height={1.6} rx={0.8} fill={HOLE} transform="rotate(35 12 13)" />
  </>
);

const GLYPHS: Record<HabitIconKey, React.FC<{ color: string }>> = {
  water: WaterGlyph,
  reading: ReadingGlyph,
  workout: WorkoutGlyph,
  meditation: MeditationGlyph,
  study: StudyGlyph,
  timer: TimerGlyph,
};

let gradientIdCounter = 0;

interface HabitGlowIconProps {
  icon: HabitIconKey;
  size?: number;
}

// The same "3D" diagonal white -> translucent-gray gradient glyph used for
// the tab bar's active icon and the Profile settings rows, applied to habit
// icons so the whole app shares one lit-glass icon language.
export const HabitGlowIcon: React.FC<HabitGlowIconProps> = ({ icon, size = 24 }) => {
  const gradientId = useMemo(() => `habitIconGradient-${gradientIdCounter++}`, []);
  const Glyph = GLYPHS[icon];

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="1" stopColor="#E9E4F2" stopOpacity={0.55} />
        </LinearGradient>
      </Defs>
      <Glyph color={`url(#${gradientId})`} />
    </Svg>
  );
};
