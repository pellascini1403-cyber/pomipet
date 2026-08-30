import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
// Importing the specific icon set (rather than the '@expo/vector-icons'
// barrel) keeps Metro from bundling every other icon family's font file.
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';

// Routes that get a floating pill button. Any tab screen not listed here
// (e.g. Stats) stays registered and reachable via navigate(), it's just not
// shown as its own bottom-bar icon - see ProfileScreen's "view stats" link.
const VISIBLE_ROUTES = ['Home', 'Habits', 'Shop', 'Profile'] as const;

// Single lookup from route name to icon glyph. Swap an entry here for a
// custom SVG component later without touching the layout/animation below -
// e.g. change TabIcon to pick between Feather and a local SVG per route.
const TAB_ICONS: Record<(typeof VISIBLE_ROUTES)[number], keyof typeof Feather.glyphMap> = {
  Home: 'home',
  Habits: 'check-square',
  Shop: 'shopping-bag',
  Profile: 'user',
};

const TabIcon: React.FC<{ routeName: string; focused: boolean; color: string }> = ({ routeName, focused, color }) => (
  <Feather name={TAB_ICONS[routeName as (typeof VISIBLE_ROUTES)[number]]} size={22} color={color} />
);

export const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { palette: colors } = useTheme();
  const { t } = useTranslation();

  const routes = state.routes.filter((route) => (VISIBLE_ROUTES as readonly string[]).includes(route.name));

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <LinearGradient
        colors={colors.tabBarGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.bar, { shadowColor: colors.tabBarGradient[1] }]}
      >
        {routes.map((route) => {
          const { options } = descriptors[route.key];
          const routeIndex = state.routes.findIndex((r) => r.key === route.key);
          const focused = state.index === routeIndex;
          const label = (options.tabBarLabel as string) ?? route.name;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={label}
              style={styles.tab}
            >
              <View style={[styles.iconBadge, focused && styles.iconBadgeActive]}>
                <TabIcon routeName={route.name} focused={focused} color="#FFFFFF" />
              </View>
              <Text
                style={[styles.label, { opacity: focused ? 1 : 0.7 }]}
                numberOfLines={1}
              >
                {label}
              </Text>
              <View style={[styles.activeDot, { opacity: focused ? 1 : 0 }]} />
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
};

const BAR_HEIGHT = 66;
const BAR_BOTTOM_OFFSET = 28;

// Screens must pad their scrollable content by at least this much - a custom
// tabBar isn't auto-inset by react-navigation the way the built-in one is.
// Generous on purpose (bar height + its bottom offset + extra breathing room)
// so the last bit of content never feels cramped against the floating pill.
export const TAB_BAR_CLEARANCE = 120;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: BAR_BOTTOM_OFFSET,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    paddingHorizontal: 10,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  activeDot: {
    marginTop: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
});
