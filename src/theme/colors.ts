import { GlassThemePreset } from '../models/types';

export interface ThemePalette {
  background: readonly [string, string];
  glass: string;
  glassBorder: string;
  glassHighlight: string;
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  accent: string;
  accentSecondary: string;
  success: string;
  warning: string;
  danger: string;
  shadow: string;
  tabBarBackground: string;
}

interface PresetPair {
  light: ThemePalette;
  dark: ThemePalette;
}

const SEMANTIC_LIGHT = { success: '#5FC08C', warning: '#F5B75C', danger: '#F1685E' } as const;
const SEMANTIC_DARK = { success: '#6FD9A4', warning: '#FFD27F', danger: '#FF8A8A' } as const;

function buildPreset(
  lightBg: readonly [string, string],
  darkBg: readonly [string, string],
  lightAccent: [string, string],
  darkAccent: [string, string],
): PresetPair {
  return {
    light: {
      background: lightBg,
      glass: 'rgba(255, 255, 255, 0.55)',
      glassBorder: 'rgba(255, 255, 255, 0.85)',
      glassHighlight: 'rgba(255, 255, 255, 0.9)',
      textPrimary: '#2B2140',
      textSecondary: '#6B6580',
      textInverse: '#FFFFFF',
      accent: lightAccent[0],
      accentSecondary: lightAccent[1],
      ...SEMANTIC_LIGHT,
      shadow: 'rgba(43, 33, 64, 0.14)',
      tabBarBackground: 'rgba(255, 255, 255, 0.7)',
    },
    dark: {
      background: darkBg,
      glass: 'rgba(35, 31, 58, 0.55)',
      glassBorder: 'rgba(255, 255, 255, 0.14)',
      glassHighlight: 'rgba(255, 255, 255, 0.22)',
      textPrimary: '#F3F1FA',
      textSecondary: '#B4AFC9',
      textInverse: '#1B1730',
      accent: darkAccent[0],
      accentSecondary: darkAccent[1],
      ...SEMANTIC_DARK,
      shadow: 'rgba(0, 0, 0, 0.4)',
      tabBarBackground: 'rgba(20, 17, 36, 0.7)',
    },
  };
}

export const PRESET_PALETTES: Record<GlassThemePreset, PresetPair> = {
  lavender: buildPreset(
    ['#EFEBFD', '#E4F0FE'],
    ['#211D3A', '#151B2E'],
    ['#B79CFF', '#8FD3FF'],
    ['#B79CFF', '#8FD3FF'],
  ),
  rose: buildPreset(
    ['#FDEBF3', '#FFF1E6'],
    ['#301B29', '#241621'],
    ['#FF8FB1', '#FFC98F'],
    ['#FF8FB1', '#FFC98F'],
  ),
  mint: buildPreset(
    ['#E8FBF1', '#E4F6FB'],
    ['#122A24', '#0F2530'],
    ['#6FD9A4', '#7FE3D0'],
    ['#6FD9A4', '#7FE3D0'],
  ),
  peach: buildPreset(
    ['#FFF1E2', '#FDEBF0'],
    ['#301F17', '#2A1720'],
    ['#FFB37B', '#FFD27F'],
    ['#FFB37B', '#FFD27F'],
  ),
};

export const PRESET_SWATCH: Record<GlassThemePreset, string> = {
  lavender: '#B79CFF',
  rose: '#FF8FB1',
  mint: '#6FD9A4',
  peach: '#FFB37B',
};
