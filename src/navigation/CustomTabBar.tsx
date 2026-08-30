import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgLinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';

// Routes that get a floating pill button. Any tab screen not listed here
// (e.g. Stats) stays registered and reachable via navigate(), it's just not
// shown as its own bottom-bar icon - see ProfileScreen's "view stats" link.
const VISIBLE_ROUTES = ['Home', 'Habits', 'Shop', 'Profile'] as const;
type TabRouteName = (typeof VISIBLE_ROUTES)[number];

const BAR_HEIGHT = 66;
const BAR_BOTTOM_OFFSET = 28;
const ORB_SIZE = 48;
const GLOW_SIZE = 74;
const TAB_ICON_SIZE = 22;
const ICON_VIEWBOX = 24;

// Fixed brand chrome for the bar itself - deliberately not theme-preset-
// driven, matching the spec's exact glass sphere / lavender glass language
// regardless of which GlassThemePreset the rest of the app is on.
const LAVENDER_GLASS_BG = 'rgba(233, 213, 255, 0.55)';
const ORB_GRADIENT: [string, string] = ['#FBC7DC', '#C9A8F5'];
// Soft, low-saturation pink ambient light behind the active orb/icon.
const GLOW_TINT = '#F3B6D1';
// Flat, non-lit tint for inactive icons - a muted deep violet, visible
// against the light lavender glass bar.
const INACTIVE_ICON_COLOR = 'rgba(107, 33, 168, 0.5)';

const SPRING_CONFIG = { damping: 16, stiffness: 180 };
const POP_CONFIG = { damping: 6, stiffness: 260 };

let iconGradientIdCounter = 0;

// Solid, filled, soft-rounded glyphs authored as plain SVG shapes (matching
// HabitIcon's hand-drawn-icon convention) rather than a line-icon font, so
// the active state can paint them with a real diagonal gradient fill/stroke.
const TabGlyph: React.FC<{ routeName: string; color: string }> = ({ routeName, color }) => {
  switch (routeName as TabRouteName) {
    case 'Home':
      return (
        <>
          <Path
            d="M12 3.6 C12.35 3.6 12.68 3.74 12.93 3.98 L20.4 11.1 C21.1 11.75 20.63 12.9 19.7 12.9 L4.3 12.9 C3.37 12.9 2.9 11.75 3.6 11.1 L11.07 3.98 C11.32 3.74 11.65 3.6 12 3.6 Z"
            fill={color}
          />
          <Rect x={5.5} y={11.5} width={13} height={9} rx={2.5} fill={color} />
        </>
      );
    case 'Habits':
      return (
        <Path
          d="M5 13 L10 18 L19 6"
          fill="none"
          stroke={color}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'Shop':
      return (
        <>
          <Path
            d="M8.5 9 L8.5 6.5 C8.5 4.6 10 3 12 3 C14 3 15.5 4.6 15.5 6.5 L15.5 9"
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Rect x={4.5} y={8.5} width={15} height={12.5} rx={3} fill={color} />
        </>
      );
    case 'Profile':
      return (
        <>
          <Circle cx={12} cy={8} r={4} fill={color} />
          <Path
            d="M5 20 C5 15.5 8 13 12 13 C16 13 19 15.5 19 20 C19 20.8 18.3 21 17.5 21 L6.5 21 C5.7 21 5 20.8 5 20 Z"
            fill={color}
          />
        </>
      );
    default:
      return null;
  }
};

// Renders each tab as two stacked glyphs: a flat, translucent base (always
// visible) and a bright diagonal-gradient overlay whose opacity is driven by
// how close the orb currently is to this tab. That single derived value is
// what makes taps AND drags cross-fade smoothly - both just move orbX, one
// via a spring, the other via the pan gesture's live position.
const TabIcon: React.FC<{
  routeName: string;
  orbX: SharedValue<number>;
  tabWidth: number;
  index: number;
}> = ({ routeName, orbX, tabWidth, index }) => {
  const gradientId = useMemo(() => `tabIconGradient-${iconGradientIdCounter++}`, []);

  const activeStyle = useAnimatedStyle(() => {
    if (tabWidth <= 0) return { opacity: 0 };
    const tabCenter = index * tabWidth + tabWidth / 2;
    const orbCenter = orbX.value + tabWidth / 2;
    const distance = Math.abs(orbCenter - tabCenter);
    const amount = interpolate(distance, [0, tabWidth * 0.55], [1, 0], Extrapolation.CLAMP);
    return { opacity: amount };
  });

  return (
    <View style={styles.iconStack}>
      <Svg width={TAB_ICON_SIZE} height={TAB_ICON_SIZE} viewBox={`0 0 ${ICON_VIEWBOX} ${ICON_VIEWBOX}`}>
        <TabGlyph routeName={routeName} color={INACTIVE_ICON_COLOR} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, activeStyle]} pointerEvents="none">
        <Svg width={TAB_ICON_SIZE} height={TAB_ICON_SIZE} viewBox={`0 0 ${ICON_VIEWBOX} ${ICON_VIEWBOX}`}>
          <Defs>
            <SvgLinearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0" stopColor="#3B0764" stopOpacity={1} />
              <Stop offset="1" stopColor="#5B21B6" stopOpacity={0.9} />
            </SvgLinearGradient>
          </Defs>
          <TabGlyph routeName={routeName} color={`url(#${gradientId})`} />
        </Svg>
      </Animated.View>
    </View>
  );
};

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
        <BlurView intensity={32} tint="light" style={styles.barBlur}>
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
                          {/* cy biased toward the bottom so the glow reads as
                              rising from underneath the orb, fading upward. */}
                          <RadialGradient id="tabGlow" cx="50%" cy="72%" r="60%">
                            <Stop offset="0" stopColor={GLOW_TINT} stopOpacity={0.65} />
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
                      <TabIcon routeName={route.name} orbX={orbX} tabWidth={tabWidth} index={index} />
                    </View>
                    <Text style={[styles.label, { opacity: focused ? 1 : 0.75 }]} numberOfLines={1}>
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GestureDetector>

          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <SvgLinearGradient id="tabBarEdge" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.75} />
                <Stop offset="1" stopColor="#D8B4FE" stopOpacity={0.25} />
              </SvgLinearGradient>
            </Defs>
            <Rect
              x={0}
              y={0}
              width="100%"
              height="100%"
              rx={BAR_HEIGHT / 2}
              ry={BAR_HEIGHT / 2}
              fill="none"
              stroke="url(#tabBarEdge)"
              strokeWidth={1.5}
            />
          </Svg>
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
  iconStack: {
    width: TAB_ICON_SIZE,
    height: TAB_ICON_SIZE,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#3B0764',
  },
});
