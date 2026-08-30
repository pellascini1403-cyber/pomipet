import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
// Importing the specific icon set (rather than the '@expo/vector-icons'
// barrel) keeps Metro from bundling every other icon family's font file.
import Feather from '@expo/vector-icons/Feather';
import { useTranslation } from 'react-i18next';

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

const TabIcon: React.FC<{ routeName: string; color: string }> = ({ routeName, color }) => (
  <Feather name={TAB_ICONS[routeName as (typeof VISIBLE_ROUTES)[number]]} size={22} color={color} />
);

const BAR_HEIGHT = 66;
const BAR_BOTTOM_OFFSET = 28;
const ORB_SIZE = 48;
const GLOW_SIZE = 74;

// Fixed brand chrome for the bar itself - deliberately not theme-preset-
// driven, matching the spec's exact glass sphere / lavender glass language
// regardless of which GlassThemePreset the rest of the app is on.
const LAVENDER_GLASS_BG = 'rgba(216, 180, 254, 0.45)';
const GLASS_BORDER = 'rgba(255, 255, 255, 0.55)';
const ORB_GRADIENT: [string, string] = ['#FBC7DC', '#C9A8F5'];
const GLOW_TINT = '#B69CEF';

const SPRING_CONFIG = { damping: 16, stiffness: 180 };
const POP_CONFIG = { damping: 6, stiffness: 260 };

// Screens must pad their scrollable content by at least this much - a custom
// tabBar isn't auto-inset by react-navigation the way the built-in one is.
// Generous on purpose (bar height + its bottom offset + extra breathing room)
// so the last bit of content never feels cramped against the floating pill.
export const TAB_BAR_CLEARANCE = 120;

export const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { t } = useTranslation();
  const [barWidth, setBarWidth] = useState(0);

  const routes = state.routes.filter((route) => (VISIBLE_ROUTES as readonly string[]).includes(route.name));
  const tabWidth = routes.length > 0 ? barWidth / routes.length : 0;
  const activeIndex = routes.findIndex((route) => route.key === state.routes[state.index]?.key);

  const orbX = useSharedValue(0);
  const orbScale = useSharedValue(1);
  const glowPulse = useSharedValue(0.5);

  useEffect(() => {
    glowPulse.value = withRepeat(withTiming(0.9, { duration: 1400 }), -1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activeIndex < 0 || tabWidth <= 0) return;
    orbX.value = withSpring(activeIndex * tabWidth, SPRING_CONFIG);
    orbScale.value = withSequence(withSpring(1.18, POP_CONFIG), withSpring(1, SPRING_CONFIG));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, tabWidth]);

  const navigateToIndex = (index: number) => {
    const route = routes[index];
    if (!route) return;
    const routeIndex = state.routes.findIndex((r) => r.key === route.key);
    const focused = state.index === routeIndex;
    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
  };

  const routeCount = routes.length;

  // A tap is just a pan that never moves - minDistance(10) keeps ordinary
  // taps from being swallowed by the gesture, letting each Pressable handle
  // them, while a real drag continuously slides the orb underneath the
  // finger and snaps + navigates to the nearest tab on release.
  const panGesture = Gesture.Pan()
    .minDistance(10)
    .onUpdate((event) => {
      if (tabWidth <= 0) return;
      const raw = event.x - tabWidth / 2;
      orbX.value = Math.min(Math.max(raw, 0), Math.max(barWidth - tabWidth, 0));
    })
    .onEnd((event) => {
      if (tabWidth <= 0 || routeCount === 0) return;
      const rawIndex = Math.round(event.x / tabWidth);
      const clampedIndex = Math.min(Math.max(rawIndex, 0), routeCount - 1);
      orbX.value = withSpring(clampedIndex * tabWidth, SPRING_CONFIG);
      orbScale.value = withSequence(withSpring(1.18, POP_CONFIG), withSpring(1, SPRING_CONFIG));
      runOnJS(navigateToIndex)(clampedIndex);
    });

  const orbContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: orbX.value }, { scale: orbScale.value }],
  }));
  const glowAnimatedStyle = useAnimatedStyle(() => ({ opacity: glowPulse.value }));

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.shadowLayer}>
        <BlurView intensity={26} tint="light" style={styles.barBlur}>
          <View style={styles.barTint} pointerEvents="none" />

          <GestureDetector gesture={panGesture}>
            <View style={styles.row} onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}>
              {tabWidth > 0 && (
                <Animated.View
                  pointerEvents="none"
                  style={[styles.orbSlot, { width: tabWidth }, orbContainerStyle]}
                >
                  <View style={styles.orbInner}>
                    <Animated.View style={[styles.glow, glowAnimatedStyle]}>
                      <Svg width={GLOW_SIZE} height={GLOW_SIZE}>
                        <Defs>
                          <RadialGradient id="tabGlow" cx="50%" cy="50%" r="50%">
                            <Stop offset="0" stopColor={GLOW_TINT} stopOpacity={0.6} />
                            <Stop offset="1" stopColor={GLOW_TINT} stopOpacity={0} />
                          </RadialGradient>
                        </Defs>
                        <Circle cx={GLOW_SIZE / 2} cy={GLOW_SIZE / 2} r={GLOW_SIZE / 2} fill="url(#tabGlow)" />
                      </Svg>
                    </Animated.View>

                    <LinearGradient
                      colors={ORB_GRADIENT}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.orb}
                    >
                      <Svg width={ORB_SIZE} height={ORB_SIZE} style={StyleSheet.absoluteFill}>
                        <Defs>
                          <RadialGradient id="tabOrbRim" cx="32%" cy="26%" r="70%">
                            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.8} />
                            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
                          </RadialGradient>
                        </Defs>
                        <Circle cx={ORB_SIZE / 2} cy={ORB_SIZE / 2} r={ORB_SIZE / 2} fill="url(#tabOrbRim)" />
                      </Svg>
                      <View style={styles.orbBorder} />
                    </LinearGradient>
                  </View>
                </Animated.View>
              )}

              {routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const focused = index === activeIndex;
                const label = (options.tabBarLabel as string) ?? route.name;

                return (
                  <Pressable
                    key={route.key}
                    onPress={() => navigateToIndex(index)}
                    accessibilityRole="button"
                    accessibilityState={focused ? { selected: true } : {}}
                    accessibilityLabel={label}
                    style={styles.tab}
                  >
                    <View style={styles.iconBadge}>
                      <TabIcon routeName={route.name} color={focused ? '#FFFFFF' : 'rgba(255,255,255,0.75)'} />
                    </View>
                    <Text style={[styles.label, { opacity: focused ? 1 : 0.75 }]} numberOfLines={1}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GestureDetector>

          <View style={styles.barBorder} pointerEvents="none" />
        </BlurView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: BAR_BOTTOM_OFFSET,
  },
  shadowLayer: {
    borderRadius: BAR_HEIGHT / 2,
    shadowColor: GLOW_TINT,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
  barBlur: {
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
  barTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: LAVENDER_GLASS_BG,
  },
  barBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: BAR_HEIGHT / 2,
    borderWidth: 1,
    borderColor: GLASS_BORDER,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  orbSlot: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  orbInner: {
    width: ORB_SIZE,
    height: ORB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: GLOW_SIZE,
    height: GLOW_SIZE,
    top: -(GLOW_SIZE - ORB_SIZE) / 2,
    left: -(GLOW_SIZE - ORB_SIZE) / 2,
  },
  orb: {
    width: ORB_SIZE,
    height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    overflow: 'hidden',
  },
  orbBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: ORB_SIZE / 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
