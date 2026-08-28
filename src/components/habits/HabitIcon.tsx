import React from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import Svg, { Circle, Path, Rect, G, Line } from 'react-native-svg';
import { HabitIconKey } from '../../models/types';
import { useTheme } from '../../context/ThemeContext';

export const HABIT_ICON_KEYS: HabitIconKey[] = ['water', 'reading', 'workout', 'meditation', 'study', 'timer'];

const ICON_BADGE_COLOR: Record<HabitIconKey, string> = {
  water: '#BEE3F8',
  reading: '#E2D9F3',
  workout: '#FFD3B6',
  meditation: '#A8E6CF',
  study: '#FAD2E1',
  timer: '#FFE9A8',
};

const INK = '#2D2738';

const IconGlyph: React.FC<{ iconKey: HabitIconKey; size: number }> = ({ iconKey, size }) => {
  switch (iconKey) {
    case 'water':
      return (
        <Path
          d={`M ${size * 0.5} ${size * 0.15} C ${size * 0.3} ${size * 0.45} ${size * 0.2} ${size * 0.65} ${size * 0.5} ${size * 0.85} C ${size * 0.8} ${size * 0.65} ${size * 0.7} ${size * 0.45} ${size * 0.5} ${size * 0.15} Z`}
          fill="#6CB4EE"
          stroke={INK}
          strokeWidth={2}
        />
      );
    case 'reading':
      return (
        <G>
          <Path
            d={`M ${size * 0.15} ${size * 0.25} Q ${size * 0.5} ${size * 0.15} ${size * 0.5} ${size * 0.3} L ${size * 0.5} ${size * 0.8} Q ${size * 0.5} ${size * 0.65} ${size * 0.15} ${size * 0.75} Z`}
            fill="#B79CFF"
            stroke={INK}
            strokeWidth={1.5}
          />
          <Path
            d={`M ${size * 0.85} ${size * 0.25} Q ${size * 0.5} ${size * 0.15} ${size * 0.5} ${size * 0.3} L ${size * 0.5} ${size * 0.8} Q ${size * 0.5} ${size * 0.65} ${size * 0.85} ${size * 0.75} Z`}
            fill="#C7B8EA"
            stroke={INK}
            strokeWidth={1.5}
          />
        </G>
      );
    case 'workout':
      return (
        <G>
          <Line x1={size * 0.2} y1={size * 0.5} x2={size * 0.8} y2={size * 0.5} stroke="#8C6A4C" strokeWidth={4} />
          <Circle cx={size * 0.2} cy={size * 0.5} r={size * 0.15} fill="#FF9F7A" stroke={INK} strokeWidth={1.5} />
          <Circle cx={size * 0.8} cy={size * 0.5} r={size * 0.15} fill="#FF9F7A" stroke={INK} strokeWidth={1.5} />
        </G>
      );
    case 'meditation':
      return (
        <G>
          <Circle cx={size * 0.5} cy={size * 0.3} r={size * 0.14} fill="#F3B0C3" stroke={INK} strokeWidth={1.5} />
          <Path
            d={`M ${size * 0.25} ${size * 0.75} Q ${size * 0.5} ${size * 0.55} ${size * 0.75} ${size * 0.75} Q ${size * 0.5} ${size * 0.9} ${size * 0.25} ${size * 0.75} Z`}
            fill="#A8E6CF"
            stroke={INK}
            strokeWidth={1.5}
          />
        </G>
      );
    case 'study':
      return (
        <G>
          <Rect x={size * 0.2} y={size * 0.2} width={size * 0.6} height={size * 0.6} rx={4} fill="#FFFFFF" stroke={INK} strokeWidth={1.5} />
          <Line x1={size * 0.3} y1={size * 0.4} x2={size * 0.7} y2={size * 0.4} stroke="#C7B8EA" strokeWidth={2} />
          <Line x1={size * 0.3} y1={size * 0.55} x2={size * 0.7} y2={size * 0.55} stroke="#C7B8EA" strokeWidth={2} />
          <Path
            d={`M ${size * 0.55} ${size * 0.65} L ${size * 0.85} ${size * 0.35} L ${size * 0.9} ${size * 0.4} L ${size * 0.6} ${size * 0.7} Z`}
            fill="#FFD97D"
            stroke={INK}
            strokeWidth={1.2}
          />
        </G>
      );
    case 'timer':
      return (
        <G>
          <Circle cx={size * 0.5} cy={size * 0.5} r={size * 0.35} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
          <Line x1={size * 0.5} y1={size * 0.5} x2={size * 0.5} y2={size * 0.25} stroke={INK} strokeWidth={2} />
          <Line x1={size * 0.5} y1={size * 0.5} x2={size * 0.65} y2={size * 0.55} stroke={INK} strokeWidth={2} />
        </G>
      );
    default:
      return null;
  }
};

interface HabitIconProps {
  iconKey?: HabitIconKey;
  size?: number;
}

export const HabitIcon: React.FC<HabitIconProps> = ({ iconKey, size = 32 }) => {
  const badgeColor = iconKey ? ICON_BADGE_COLOR[iconKey] : '#E8E4EF';
  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2, backgroundColor: badgeColor }]}>
      {iconKey ? (
        <Svg width={size * 0.7} height={size * 0.7} viewBox={`0 0 ${size} ${size}`}>
          <IconGlyph iconKey={iconKey} size={size} />
        </Svg>
      ) : (
        <Text style={{ fontSize: size * 0.5 }}>✨</Text>
      )}
    </View>
  );
};

interface HabitIconPickerProps {
  selected?: HabitIconKey;
  onSelect: (key: HabitIconKey) => void;
}

export const HabitIconPicker: React.FC<HabitIconPickerProps> = ({ selected, onSelect }) => {
  const { palette } = useTheme();

  return (
    <View style={styles.pickerRow}>
      {HABIT_ICON_KEYS.map((key) => (
        <Pressable
          key={key}
          onPress={() => onSelect(key)}
          style={[styles.pickerItem, { borderColor: selected === key ? palette.textPrimary : 'transparent' }]}
        >
          <HabitIcon iconKey={key} size={32} />
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickerItem: {
    padding: 3,
    borderRadius: 20,
    borderWidth: 2,
  },
});
