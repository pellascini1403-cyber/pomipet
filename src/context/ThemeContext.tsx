import React, { createContext, useContext, useMemo } from 'react';
import { PRESET_PALETTES, ThemePalette } from '../theme/colors';
import { GlassThemePreset } from '../models/types';
import { useLocalStorage } from './LocalStorageContext';

const DEFAULT_PRESET: GlassThemePreset = 'lavender';

interface ThemeContextValue {
  preset: GlassThemePreset;
  colors: ThemePalette;
  setPreset: (preset: GlassThemePreset) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, setProfile } = useLocalStorage();

  const preset = profile?.uiTheme ?? DEFAULT_PRESET;
  const colors = PRESET_PALETTES[preset];

  const setPreset = (next: GlassThemePreset) => {
    setProfile((prev) => (prev ? { ...prev, uiTheme: next } : prev));
  };

  const value = useMemo(() => ({ preset, colors, setPreset }), [preset, colors]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
};
