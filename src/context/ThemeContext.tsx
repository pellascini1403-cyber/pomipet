import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { PRESET_PALETTES, ThemePalette } from '../theme/colors';
import { GlassThemePreset } from '../models/types';
import { useLocalStorage } from './LocalStorageContext';

const DEFAULT_PRESET: GlassThemePreset = 'lavender';

interface ThemeContextValue {
  preset: GlassThemePreset;
  isDark: boolean;
  colors: ThemePalette;
  setPreset: (preset: GlassThemePreset) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const { profile, setProfile } = useLocalStorage();

  const preset = profile?.uiTheme ?? DEFAULT_PRESET;
  const isDark = systemScheme === 'dark';
  const colors = PRESET_PALETTES[preset][isDark ? 'dark' : 'light'];

  const setPreset = (next: GlassThemePreset) => {
    setProfile((prev) => (prev ? { ...prev, uiTheme: next } : prev));
  };

  const value = useMemo(() => ({ preset, isDark, colors, setPreset }), [preset, isDark, colors]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
