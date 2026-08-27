import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTranslation } from 'react-i18next';
import { useLocalStorage } from '../context/LocalStorageContext';
import { useTheme } from '../context/ThemeContext';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { HabitsScreen } from '../screens/HabitsScreen';
import { ShopScreen } from '../screens/ShopScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProPaywallScreen } from '../screens/ProPaywallScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  ProPaywall: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Habits: undefined;
  Shop: undefined;
  Stats: undefined;
  Profile: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, string> = {
  Home: '🏠',
  Habits: '✅',
  Shop: '🛍️',
  Stats: '📊',
  Profile: '👤',
};

const MainTabs: React.FC = () => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />,
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: () => <Text style={{ fontSize: 20 }}>{TAB_ICONS[route.name]}</Text>,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Pet' }} />
      <Tab.Screen name="Habits" component={HabitsScreen} options={{ tabBarLabel: t('habits.title') }} />
      <Tab.Screen name="Shop" component={ShopScreen} options={{ tabBarLabel: t('shop.title') }} />
      <Tab.Screen name="Stats" component={StatsScreen} options={{ tabBarLabel: t('stats.title') }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: t('profile.title') }} />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { profile, isReady } = useLocalStorage();

  if (!isReady) return null;

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!profile ? (
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <>
            <RootStack.Screen name="Main" component={MainTabs} />
            <RootStack.Screen name="ProPaywall" component={ProPaywallScreen} options={{ presentation: 'modal' }} />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    borderTopWidth: 0,
    elevation: 0,
    height: 70,
    paddingBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});
