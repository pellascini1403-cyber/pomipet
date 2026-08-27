import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import './src/localization/i18n';
import { ThemeProvider } from './src/context/ThemeContext';
import { AccessibilityProvider } from './src/context/AccessibilityContext';
import { LocalStorageProvider } from './src/context/LocalStorageContext';
import { PetProvider } from './src/context/PetContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AccessibilityProvider>
          <LocalStorageProvider>
            <PetProvider>
              <StatusBar style="auto" />
              <AppNavigator />
            </PetProvider>
          </LocalStorageProvider>
        </AccessibilityProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
