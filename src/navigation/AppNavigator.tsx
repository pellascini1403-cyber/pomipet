import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { useLocalStorage } from '../context/LocalStorageContext';
import { CustomTabBar } from './CustomTabBar';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { HabitsScreen } from '../screens/HabitsScreen';
import { ShopScreen } from '../screens/ShopScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProPaywallScreen } from '../screens/ProPaywallScreen';
import { InventoryScreen } from '../screens/InventoryScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
  ProPaywall: undefined;
  Inventory: undefined;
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

const MainTabs: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: t('home.tabLabel') }} />
      <Tab.Screen name="Habits" component={HabitsScreen} options={{ tabBarLabel: t('habits.title') }} />
      <Tab.Screen name="Shop" component={ShopScreen} options={{ tabBarLabel: t('shop.title') }} />
      {/* Not shown as its own pill in CustomTabBar; reached from ProfileScreen. */}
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
            <RootStack.Screen name="Inventory" component={InventoryScreen} options={{ presentation: 'modal' }} />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};
