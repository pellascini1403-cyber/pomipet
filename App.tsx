import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import './src/localization/i18n';
import { ThemeProvider } from './src/context/ThemeContext';
import { AccessibilityProvider } from './src/context/AccessibilityContext';
import { LocalStorageProvider } from './src/context/LocalStorageContext';
import { PetProvider } from './src/context/PetContext';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  const [fontsLoaded] = useFonts({
    'VarelaRound-Regular': require('./assets/fonts/VarelaRound-Regular.ttf'),
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: '#1B1730' }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
    </GestureHandlerRootView>
  );
}
