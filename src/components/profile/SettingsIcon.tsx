import React, { useMemo } from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type SettingsIconKey = 'gear' | 'bell' | 'shield' | 'info' | 'door';

const HOLE = 'rgba(0,0,0,0.18)';

let gradientIdCounter = 0;

const GearGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Circle cx={12} cy={12} r={6.5} fill={color} />
    {[0, 60, 120, 180, 240, 300].map((angle) => (
      <Rect key={angle} x={10.5} y={1.6} width={3} height={4.2} rx={1} fill={color} transform={`rotate(${angle} 12 12)`} />
    ))}
    <Circle cx={12} cy={12} r={2.4} fill={HOLE} />
  </>
);

const BellGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Path
      d="M12 3 C9.5 3 7.8 4.9 7.8 7.4 L7.8 11 C7.8 12.6 7.2 14.1 6.2 15.3 L6 15.6 C5.6 16.1 6 16.8 6.6 16.8 L17.4 16.8 C18 16.8 18.4 16.1 18 15.6 L17.8 15.3 C16.8 14.1 16.2 12.6 16.2 11 L16.2 7.4 C16.2 4.9 14.5 3 12 3 Z"
      fill={color}
    />
    <Circle cx={12} cy={19.3} r={1.6} fill={color} />
  </>
);

const ShieldGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Path d="M12 3 L18.5 5.5 L18.5 11 C18.5 15.5 15.7 18.8 12 20.5 C8.3 18.8 5.5 15.5 5.5 11 L5.5 5.5 Z" fill={color} />
    <Circle cx={12} cy={11.3} r={1.7} fill={HOLE} />
    <Rect x={11.2} y={12.3} width={1.6} height={3} rx={0.8} fill={HOLE} />
  </>
);

const InfoGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Circle cx={12} cy={12} r={9} fill={color} />
    <Circle cx={12} cy={8} r={1.4} fill={HOLE} />
    <Rect x={10.8} y={10.5} width={2.4} height={7} rx={1.2} fill={HOLE} />
  </>
);

const DoorGlyph: React.FC<{ color: string }> = ({ color }) => (
  <>
    <Rect x={4} y={3} width={9} height={18} rx={2} fill={color} />
    <Circle cx={10.5} cy={12} r={1} fill={HOLE} />
    <Path d="M13 12 L20 12 M17 8.5 L20.5 12 L17 15.5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </>
);

const GLYPHS: Record<SettingsIconKey, React.FC<{ color: string }>> = {
  gear: GearGlyph,
  bell: BellGlyph,
  shield: ShieldGlyph,
  info: InfoGlyph,
  door: DoorGlyph,
};

interface SettingsIconProps {
  icon: SettingsIconKey;
  size?: number;
}

// A "3D" gradient glyph: solid white fading to a soft translucent gray from
// bottom-left to top-right, the same lit-glass technique used for the tab
// bar's active icon.
export const SettingsIcon: React.FC<SettingsIconProps> = ({ icon, size = 22 }) => {
  const gradientId = useMemo(() => `settingsIconGradient-${gradientIdCounter++}`, []);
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
