import React, { createContext, useContext } from 'react';
import { useLocalStorage } from './LocalStorageContext';

interface AccessibilityContextType {
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
  reduceEffects: boolean;
  setReduceEffects: (v: boolean) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, setProfile } = useLocalStorage();

  const setReduceMotion = (v: boolean) => {
    setProfile((prev) => (prev ? { ...prev, reduceMotion: v } : prev));
  };

  const setReduceEffects = (v: boolean) => {
    setProfile((prev) => (prev ? { ...prev, reduceEffects: v } : prev));
  };

  return (
    <AccessibilityContext.Provider
      value={{
        reduceMotion: profile?.reduceMotion ?? false,
        setReduceMotion,
        reduceEffects: profile?.reduceEffects ?? false,
        setReduceEffects,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
};
