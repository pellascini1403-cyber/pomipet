import { GlassThemePreset } from '../models/types';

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

export const GlassPalettes: Record<GlassThemePreset, {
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
  // Diagonal gradient for the floating pill nav bar - deeper/more saturated
  // than the airy backgroundGradient so it reads as a distinct floating layer.
  tabBarGradient: [string, string];
}> = {
  lavender: {
    accent: '#C7B8EA',
    accentSoft: '#E2D9F3',
    backgroundGradient: ['#F3EFEF', '#EAE3F7'],
    glassBorder: 'rgba(255, 255, 255, 0.45)',
    glassBg: 'rgba(255, 255, 255, 0.35)',
    textPrimary: '#2D2738',
    textSecondary: '#6B637B',
    ...SEMANTIC,
    tabBarGradient: ['#B9A6E8', '#6C5CE7'],
  },
  rose: {
    accent: '#F3B0C3',
    accentSoft: '#FAD2E1',
    backgroundGradient: ['#FFF5F7', '#FCE4EC'],
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassBg: 'rgba(255, 255, 255, 0.38)',
    textPrimary: '#3B232A',
    textSecondary: '#7A525E',
    ...SEMANTIC,
    tabBarGradient: ['#F0A8C9', '#D6449B'],
  },
  mint: {
    accent: '#A8E6CF',
    accentSoft: '#DCEDC8',
    backgroundGradient: ['#F4FBF7', '#E0F2F1'],
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassBg: 'rgba(255, 255, 255, 0.38)',
    textPrimary: '#1B382B',
    textSecondary: '#4A705D',
    ...SEMANTIC,
    tabBarGradient: ['#8FE3C7', '#2FAE8B'],
  },
  peach: {
    accent: '#FFD3B6',
    accentSoft: '#FFAAA5',
    backgroundGradient: ['#FFF8F3', '#FFE0B2'],
    glassBorder: 'rgba(255, 255, 255, 0.5)',
    glassBg: 'rgba(255, 255, 255, 0.38)',
    textPrimary: '#3D2A1D',
    textSecondary: '#7A5B47',
    ...SEMANTIC,
    tabBarGradient: ['#FFC896', '#F2894E'],
  },
};

export const PRESET_SWATCH: Record<GlassThemePreset, string> = Object.fromEntries(
  (Object.keys(GlassPalettes) as GlassThemePreset[]).map((preset) => [preset, GlassPalettes[preset].accent]),
) as Record<GlassThemePreset, string>;
