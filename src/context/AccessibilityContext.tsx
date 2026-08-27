import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AccessibilitySettings } from '../models/types';

const STORAGE_KEY = '@pomipet/accessibility';

const defaultSettings: AccessibilitySettings = {
  fontScale: 1,
  reduceMotion: false,
  highContrast: false,
};

interface AccessibilityContextValue extends AccessibilitySettings {
  setFontScale: (scale: number) => void;
  setReduceMotion: (value: boolean) => void;
  setHighContrast: (value: boolean) => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(defaultSettings);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored) {
        try {
          setSettings({ ...defaultSettings, ...JSON.parse(stored) });
        } catch {
          // ignore corrupted storage, fall back to defaults
        }
      }
    });
  }, []);

  const persist = (next: AccessibilitySettings) => {
    setSettings(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      ...settings,
      setFontScale: (fontScale) => persist({ ...settings, fontScale }),
      setReduceMotion: (reduceMotion) => persist({ ...settings, reduceMotion }),
      setHighContrast: (highContrast) => persist({ ...settings, highContrast }),
    }),
    [settings],
  );

  return <AccessibilityContext.Provider value={value}>{children}</AccessibilityContext.Provider>;
};

export const useAccessibility = (): AccessibilityContextValue => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within an AccessibilityProvider');
  return ctx;
};
