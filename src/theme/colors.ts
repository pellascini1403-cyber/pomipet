import { GlassThemePreset } from '../models/types';

// Semantic colors don't vary by preset — every preset now shares the same
// dark "Liquid Glass" atmosphere, so one dark-mode-tuned set works across
// all of them.
const SEMANTIC = {
  textInverse: '#FFFFFF',
  success: '#5FC08C',
  warning: '#F5B75C',
  danger: '#F1685E',
  // Deep, saturated ambient shadow - gives cards real elevation against the
  // dark background instead of the soft pastel shadow a light theme needs.
  shadow: 'rgba(15, 7, 34, 0.4)',
  tabBarBackground: 'rgba(255, 255, 255, 0.75)',
} as const;

// Signature translucent "Liquid Glass" material - a bright white edge
// fading into a saturated violet wash - shared by every preset so the glass
// itself always reads the same regardless of which accent hue is active.
const GLASS_BG = 'rgba(168, 85, 247, 0.35)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.5)';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_SECONDARY = '#E9D5FF';

export const GlassPalettes: Record<GlassThemePreset, {
  accent: string;
  accentSoft: string;
  backgroundGradient: string[];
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
    backgroundGradient: ['#2E1065', '#5B21B6', '#4C1D95'],
    glassBorder: GLASS_BORDER,
    glassBg: GLASS_BG,
    textPrimary: TEXT_PRIMARY,
    textSecondary: TEXT_SECONDARY,
    ...SEMANTIC,
    tabBarGradient: ['#B9A6E8', '#6C5CE7'],
  },
  rose: {
    accent: '#F3B0C3',
    accentSoft: '#FAD2E1',
    backgroundGradient: ['#500724', '#9D174D', '#6B1439'],
    glassBorder: GLASS_BORDER,
    glassBg: GLASS_BG,
    textPrimary: TEXT_PRIMARY,
    textSecondary: TEXT_SECONDARY,
    ...SEMANTIC,
    tabBarGradient: ['#F0A8C9', '#D6449B'],
  },
  mint: {
    accent: '#A8E6CF',
    accentSoft: '#DCEDC8',
    backgroundGradient: ['#022C22', '#0F766E', '#065F46'],
    glassBorder: GLASS_BORDER,
    glassBg: GLASS_BG,
    textPrimary: TEXT_PRIMARY,
    textSecondary: TEXT_SECONDARY,
    ...SEMANTIC,
    tabBarGradient: ['#8FE3C7', '#2FAE8B'],
  },
  peach: {
    accent: '#FFD3B6',
    accentSoft: '#FFAAA5',
    backgroundGradient: ['#431407', '#C2410C', '#7C2D12'],
    glassBorder: GLASS_BORDER,
    glassBg: GLASS_BG,
    textPrimary: TEXT_PRIMARY,
    textSecondary: TEXT_SECONDARY,
    ...SEMANTIC,
    tabBarGradient: ['#FFC896', '#F2894E'],
  },
};

export const PRESET_SWATCH: Record<GlassThemePreset, string> = Object.fromEntries(
  (Object.keys(GlassPalettes) as GlassThemePreset[]).map((preset) => [preset, GlassPalettes[preset].accent]),
) as Record<GlassThemePreset, string>;
