import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { ArrowUp } from 'lucide-react-native';
import { iconStroke, networkChrome, networkDemo } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type Rung = { name: string; threshold: string };

const ROW = 40;
const RAIL_X = 14;

function Dot({
  at,
  fill,
  color,
  idle,
}: {
  at: number;
  fill: SharedValue<number>;
  color: string;
  idle: string;
}) {
  const lit = useAnimatedStyle(() => ({
    opacity: interpolate(fill.get(), [at - 0.15, at], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(fill.get(), [at - 0.15, at], [0.4, 1], 'clamp') }],
  }));
  return (
    <View style={[styles.dot, { borderColor: idle }]}>
      <Animated.View style={[styles.dotFill, { backgroundColor: color }, lit]} />
    </View>
  );
}

/** Rungs top to bottom, highest first. The rail fills from the first rung up to `current`. */
export function LevelLadder({ ladder, current }: { ladder: readonly Rung[]; current: string }) {
  const theme = useTheme();
  const { color, font, radius } = theme;
  const chrome = networkChrome(theme);
  const count = ladder.length;
  const index = Math.max(
    0,
    ladder.findIndex((rung) => rung.name === current),
  );
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.set(withSpring(index, springs.lazy));
  }, [index, fill]);

  const span = (count - 1) * ROW;
  const rail = useAnimatedStyle(() => ({
    transform: [{ translateY: span - (fill.get() / Math.max(1, count - 1)) * span }],
  }));
  const here = useAnimatedStyle(() => ({
    transform: [{ translateY: (count - 1 - fill.get()) * ROW }],
  }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Level ${current}, rung ${index + 1} of ${count}`}
      accessibilityValue={{ min: 1, max: count, now: index + 1 }}
      style={{ height: count * ROW, width: '100%' }}
    >
      <Animated.View
        style={[
          styles.here,
          {
            height: ROW,
            borderRadius: radius.md,
            backgroundColor: chrome.hereFill,
            borderColor: chrome.hereEdge,
          },
          here,
        ]}
      />
      <View style={[styles.track, { top: ROW / 2, height: span, backgroundColor: color.hair }]}>
        <Animated.View
          style={[styles.fill, { height: span, backgroundColor: chrome.here }, rail]}
        />
      </View>
      {ladder
        .map((rung, i) => ({ rung, i }))
        .reverse()
        .map(({ rung, i }) => {
          const isHere = i === index;
          const crowned = i === count - 1;
          return (
            <View key={rung.name} style={[styles.row, { height: ROW }]}>
              <Dot at={i} fill={fill} color={chrome.here} idle={color.inkFaint} />
              <Text
                numberOfLines={1}
                style={[
                  styles.name,
                  {
                    fontFamily: font.display.family,
                    color: crowned ? chrome.crown : i <= index ? color.ink : color.inkSoft,
                  },
                ]}
              >
                {rung.name}
              </Text>
              <Text
                style={[
                  styles.meta,
                  { fontFamily: font.sans.family, color: isHere ? chrome.here : color.inkSoft },
                  isHere && styles.hereLabel,
                ]}
              >
                {isHere ? 'YOU ARE HERE' : rung.threshold}
              </Text>
            </View>
          );
        })}
    </View>
  );
}

export function LevelLadderDemo() {
  const { color, font, radius } = useTheme();
  const { ladder } = networkDemo;
  const [index, setIndex] = useState(2);
  return (
    <View style={styles.demo}>
      <LevelLadder ladder={ladder} current={ladder[index]?.name ?? 'Seed'} />
      <Pressable
        accessibilityRole="button"
        onPress={() => setIndex((i) => (i + 1) % ladder.length)}
        style={({ pressed }) => [
          styles.button,
          {
            borderColor: color.hair,
            borderRadius: radius.pill,
            backgroundColor: color.surface,
            opacity: pressed ? 0.6 : 1,
          },
        ]}
      >
        <ArrowUp size={14} color={color.ink} strokeWidth={iconStroke} />
        <Text style={{ color: color.ink, fontFamily: font.sans.family, fontSize: 13 }}>
          {index === ladder.length - 1 ? 'Start over' : 'Level up'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { width: '100%', maxWidth: 320, gap: 14, alignItems: 'center' },
  here: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    borderWidth: 1,
    borderCurve: 'continuous',
  },
  track: { position: 'absolute', left: RAIL_X + 4, width: 2, overflow: 'hidden', borderRadius: 1 },
  fill: { width: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: RAIL_X,
    paddingRight: 14,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotFill: { width: 10, height: 10, borderRadius: 5 },
  name: { flex: 1, fontSize: 16, lineHeight: 18, textTransform: 'uppercase' },
  meta: { fontSize: 11.5, fontVariant: ['tabular-nums'] },
  hereLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.1 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
});
