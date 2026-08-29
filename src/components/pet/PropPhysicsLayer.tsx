import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { PanGestureHandler, PanGestureHandlerGestureEvent, State } from 'react-native-gesture-handler';
import Matter from 'matter-js';
import { SCENE_WIDTH, SCENE_HEIGHT } from './BackgroundScene';

// Decorative, draggable/throwable props - distinct from equippedToys (fixed
// position, tap-to-wiggle). Keep this map in sync with the 'prop' category
// values in defaultShopItems (src/context/LocalStorageContext.tsx).
const PROP_EMOJI: Record<string, string> = {
  ball: '🏐',
  block: '🧱',
  plant: '🪴',
  star: '⭐',
};

const PROP_RADIUS = 18;
const GROUND_Y = 250;
const MAX_VELOCITY_PER_STEP = 22;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

interface PhysicsBody {
  body: Matter.Body;
  pos: Animated.ValueXY;
  angle: Animated.Value;
}

interface PropPhysicsLayerProps {
  propIds: string[];
}

export const PropPhysicsLayer: React.FC<PropPhysicsLayerProps> = ({ propIds }) => {
  const engineRef = useRef<Matter.Engine>();
  const bodiesRef = useRef<Map<string, PhysicsBody>>(new Map());
  const rafRef = useRef<number>();

  // Engine + static ground/walls, created once.
  if (!engineRef.current) {
    engineRef.current = Matter.Engine.create();
    const ground = Matter.Bodies.rectangle(SCENE_WIDTH / 2, GROUND_Y + 15, SCENE_WIDTH, 30, {
      isStatic: true,
      restitution: 0.55,
      friction: 0.8,
    });
    const leftWall = Matter.Bodies.rectangle(-10, SCENE_HEIGHT / 2, 20, SCENE_HEIGHT * 3, { isStatic: true });
    const rightWall = Matter.Bodies.rectangle(SCENE_WIDTH + 10, SCENE_HEIGHT / 2, 20, SCENE_HEIGHT * 3, {
      isStatic: true,
    });
    Matter.Composite.add(engineRef.current.world, [ground, leftWall, rightWall]);
  }

  const getOrCreateBody = (itemId: string): PhysicsBody => {
    let entry = bodiesRef.current.get(itemId);
    if (!entry) {
      const spawnX = PROP_RADIUS + 10 + Math.random() * (SCENE_WIDTH - 2 * (PROP_RADIUS + 10));
      const body = Matter.Bodies.circle(spawnX, -30, PROP_RADIUS, {
        restitution: 0.55,
        friction: 0.6,
        frictionAir: 0.015,
        density: 0.002,
      });
      entry = { body, pos: new Animated.ValueXY({ x: spawnX, y: -30 }), angle: new Animated.Value(0) };
      bodiesRef.current.set(itemId, entry);
    }
    return entry;
  };

  // Keep the physics world's bodies in sync with which props are equipped:
  // add newly-equipped props (they drop in from above under gravity), remove
  // unequipped ones.
  useEffect(() => {
    const engine = engineRef.current!;
    const currentIds = new Set(propIds);

    for (const id of propIds) {
      const entry = getOrCreateBody(id);
      if (!Matter.Composite.get(engine.world, entry.body.id, 'body')) {
        Matter.Composite.add(engine.world, entry.body);
      }
    }

    for (const [id, entry] of bodiesRef.current) {
      if (!currentIds.has(id)) {
        Matter.Composite.remove(engine.world, entry.body);
        bodiesRef.current.delete(id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propIds.join(',')]);

  useEffect(() => {
    const engine = engineRef.current!;
    let lastTime = Date.now();

    const tick = () => {
      const now = Date.now();
      const dt = Math.min(now - lastTime, 50);
      lastTime = now;
      Matter.Engine.update(engine, dt);

      for (const { body, pos, angle } of bodiesRef.current.values()) {
        pos.setValue({ x: body.position.x, y: body.position.y });
        angle.setValue(body.angle);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== undefined) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <View style={styles.layer} pointerEvents="box-none">
      {propIds.map((id) => {
        const entry = getOrCreateBody(id);
        const emoji = PROP_EMOJI[id.replace('prop-', '')] ?? '🎁';
        return <PhysicsPropItem key={id} emoji={emoji} body={entry.body} pos={entry.pos} angle={entry.angle} />;
      })}
    </View>
  );
};

const PhysicsPropItem: React.FC<{ emoji: string; body: Matter.Body; pos: Animated.ValueXY; angle: Animated.Value }> = ({
  emoji,
  body,
  pos,
  angle,
}) => {
  const dragStart = useRef({ x: 0, y: 0 });

  const onGestureEvent = (event: PanGestureHandlerGestureEvent) => {
    const { translationX, translationY } = event.nativeEvent;
    const x = clamp(dragStart.current.x + translationX, PROP_RADIUS, SCENE_WIDTH - PROP_RADIUS);
    const y = clamp(dragStart.current.y + translationY, PROP_RADIUS, SCENE_HEIGHT - PROP_RADIUS);
    Matter.Body.setPosition(body, { x, y });
  };

  const onHandlerStateChange = (event: PanGestureHandlerGestureEvent) => {
    const { state, velocityX, velocityY } = event.nativeEvent;
    if (state === State.BEGAN) {
      dragStart.current = { x: body.position.x, y: body.position.y };
      Matter.Body.setStatic(body, true);
    } else if (state === State.END || state === State.CANCELLED || state === State.FAILED) {
      Matter.Body.setStatic(body, false);
      Matter.Body.setVelocity(body, {
        x: clamp(velocityX / 60, -MAX_VELOCITY_PER_STEP, MAX_VELOCITY_PER_STEP),
        y: clamp(velocityY / 60, -MAX_VELOCITY_PER_STEP, MAX_VELOCITY_PER_STEP),
      });
    }
  };

  return (
    <PanGestureHandler onGestureEvent={onGestureEvent} onHandlerStateChange={onHandlerStateChange}>
      <Animated.View
        style={[
          styles.prop,
          {
            transform: [
              { translateX: Animated.subtract(pos.x, PROP_RADIUS) },
              { translateY: Animated.subtract(pos.y, PROP_RADIUS) },
              // matter-js angle is already in radians; interpolate just tags
              // the unit onto the Animated.Value ('extend' extrapolation
              // keeps the 1:1 scale for any angle, not just [0,1]).
              { rotate: angle.interpolate({ inputRange: [0, 1], outputRange: ['0rad', '1rad'] }) },
            ],
          },
        ]}
      >
        <Text style={styles.propEmoji}>{emoji}</Text>
      </Animated.View>
    </PanGestureHandler>
  );
};

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCENE_WIDTH,
    height: SCENE_HEIGHT,
  },
  prop: {
    position: 'absolute',
    width: PROP_RADIUS * 2,
    height: PROP_RADIUS * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propEmoji: {
    fontSize: 26,
  },
});
