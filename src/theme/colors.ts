import { GlassThemePreset } from '../models/types';

export const GlassPalettes: Record<GlassThemePreset, {
  accent: string;
  accentSoft: string;
  backgroundGradient: [string, string];
  glassBorder: string;
  glassBg: string;
  textPrimary: string;
  textSecondary: string;
}> = {
  lavender: {
    accent: '#C7B8EA',
    accentSoft: '#E2D9F3',
    backgroundGradient: ['#F3EFEF', '#EAE3F7'],
    glassBorder: 'rgba(255, 255, 255, 0.45)',
    glassBg: 'rgba(255, 255, 255, 0.35)',
    textPrimary: '#2D2738',
    textSecondary: '#6B637B',
  },
  rose: {
    accent: '#F3B0C3',
    accentSoft: '#FAD2E1',
    backgroundGradient: ['#FFF5F7', '#FCE4EC'],
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassBg: 'rgba(255, 255, 255, 0.38)',
    textPrimary: '#3B232A',
    textSecondary: '#7A525E',
  },
  mint: {
    accent: '#A8E6CF',
    accentSoft: '#DCEDC8',
    backgroundGradient: ['#F4FBF7', '#E0F2F1'],
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassBg: 'rgba(255, 255, 255, 0.38)',
    textPrimary: '#1B382B',
    textSecondary: '#4A705D',
  },
  peach: {
    accent: '#FFD3B6',
    accentSoft: '#FFAAA5',
    backgroundGradient: ['#FFF8F3', '#FFE0B2'],
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassBg: 'rgba(255, 255, 255, 0.38)',
    textPrimary: '#3D2A1D',
    textSecondary: '#7A5B47',
  },
};

// Semantic colors don't vary by preset — every preset uses a light background,
// so one light-mode-tuned set works across all of them.
const SEMANTIC = {
  textInverse: '#FFFFFF',
  success: '#5FC08C',
  warning: '#F5B75C',
  danger: '#F1685E',
  shadow: 'rgba(43, 33, 64, 0.14)',
  tabBarBackground: 'rgba(255, 255, 255, 0.75)',
} as const;

export interface ThemePalette {
  accent: string;
  accentSoft: string;
  backgroundGradient: [string, string];
  glassBorder: string;
  glassBg: string;
  textPrimary: string;
  textSecondary: string;
  textInverse: string;
  success: string;
  warning: string;
  danger: string;
  shadow: string;
  tabBarBackground: string;
}

const presetKeys = Object.keys(GlassPalettes) as GlassThemePreset[];

export const PRESET_PALETTES: Record<GlassThemePreset, ThemePalette> = Object.fromEntries(
  presetKeys.map((preset) => [preset, { ...GlassPalettes[preset], ...SEMANTIC }]),
) as Record<GlassThemePreset, ThemePalette>;

export const PRESET_SWATCH: Record<GlassThemePreset, string> = Object.fromEntries(
  presetKeys.map((preset) => [preset, GlassPalettes[preset].accent]),
) as Record<GlassThemePreset, string>;
