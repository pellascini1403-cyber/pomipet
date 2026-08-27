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

export const lightPalette: ThemePalette = {
  background: ['#FDEBF3', '#E8F0FE'],
  glass: 'rgba(255, 255, 255, 0.55)',
  glassBorder: 'rgba(255, 255, 255, 0.85)',
  glassHighlight: 'rgba(255, 255, 255, 0.9)',
  textPrimary: '#2B2140',
  textSecondary: '#6B6580',
  textInverse: '#FFFFFF',
  accent: '#FF8FB1',
  accentSecondary: '#8FD3FF',
  success: '#5FC08C',
  warning: '#F5B75C',
  danger: '#F1685E',
  shadow: 'rgba(43, 33, 64, 0.14)',
  tabBarBackground: 'rgba(255, 255, 255, 0.7)',
};

export const darkPalette: ThemePalette = {
  background: ['#1B1730', '#0F1B2E'],
  glass: 'rgba(35, 31, 58, 0.55)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassHighlight: 'rgba(255, 255, 255, 0.22)',
  textPrimary: '#F3F1FA',
  textSecondary: '#B4AFC9',
  textInverse: '#1B1730',
  accent: '#FF8FB1',
  accentSecondary: '#8FD3FF',
  success: '#6FD9A4',
  warning: '#FFD27F',
  danger: '#FF8A8A',
  shadow: 'rgba(0, 0, 0, 0.4)',
  tabBarBackground: 'rgba(20, 17, 36, 0.7)',
};

export const habitColors = [
  '#FF8FB1',
  '#8FD3FF',
  '#FFD27F',
  '#B79CFF',
  '#5FC08C',
  '#FF9F7A',
] as const;
