import { GlassThemePreset } from '../models/types';

// Semantic colors don't vary by preset — every preset now shares the same
// light pastel "Liquid Glass" atmosphere (see MeshBackground), so one
// light-mode-tuned set works across all of them.
const SEMANTIC = {
  // Named "inverse" from its role (text on a filled accent pill/button
  // rather than the plain glass surface), but since every accent color is
  // itself a light pastel, "inverse" here still means dark plum, not white.
  textInverse: '#2E1065',
  success: '#3D8F65',
  warning: '#C97F1B',
  danger: '#D8453C',
  // Soft violet-tinted ambient shadow — gives cards elevation without the
  // muddy look a near-black shadow gets over a light pastel background.
  shadow: 'rgba(76, 29, 149, 0.18)',
  tabBarBackground: 'rgba(255, 255, 255, 0.75)',
} as const;

// Signature translucent "Liquid Glass" material — a bright white edge
// fading into a soft lilac wash — shared by every preset so the glass
// itself always reads the same regardless of which accent hue is active.
// Tuned for the light pastel mesh background: pale lilac fill, a visible
// (rather than white-on-white) violet border rim.
const GLASS_BG = 'rgba(233, 213, 255, 0.45)';
const GLASS_BORDER = 'rgba(196, 165, 255, 0.6)';
const TEXT_PRIMARY = '#2E1065';
const TEXT_SECONDARY = '#6B21A8';

export const GlassPalettes: Record<GlassThemePreset, {
  accent: string;
  accentSoft: string;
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
  // Diagonal gradient for the floating pill nav bar — deeper/more saturated
  // than the airy mesh background so it reads as a distinct floating layer.
  tabBarGradient: [string, string];
}> = {
  lavender: {
    accent: '#C7B8EA',
    accentSoft: '#E2D9F3',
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
