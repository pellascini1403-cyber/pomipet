import React, { createContext, useContext } from 'react';
import { GlassThemePreset } from '../models/types';
import { GlassPalettes } from '../theme/colors';
import { useLocalStorage } from './LocalStorageContext';

const DEFAULT_PRESET: GlassThemePreset = 'lavender';

interface ThemeContextType {
  themePreset: GlassThemePreset;
  setThemePreset: (preset: GlassThemePreset) => void;
  palette: (typeof GlassPalettes)['lavender'];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, setProfile } = useLocalStorage();
  const themePreset = profile?.uiTheme ?? DEFAULT_PRESET;

  const setThemePreset = (preset: GlassThemePreset) => {
    setProfile((prev) => (prev ? { ...prev, uiTheme: preset } : prev));
  };

  return (
    <ThemeContext.Provider
      value={{
        themePreset,
        setThemePreset,
        palette: GlassPalettes[themePreset],
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
