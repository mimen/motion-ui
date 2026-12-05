import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Volume, Volume1, Volume2, VolumeX } from 'lucide-react-native';
import { iconStroke } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

const MAX_STRETCH = 28;
const STEP = 0.05;

// iOS-style: resistance grows with distance and the result never passes `limit`.
function rubberBand(overshoot: number, limit: number, c = 0.55) {
  'worklet';
  const x = Math.abs(overshoot);
  return Math.sign(overshoot) * limit * (1 - 1 / ((x * c) / limit + 1));
}

const clamp = (v: number) => {
  'worklet';
  return Math.min(1, Math.max(0, v));
};

const icons = [
  { key: 'x', Icon: VolumeX },
  { key: '0', Icon: Volume },
  { key: '1', Icon: Volume1 },
  { key: '2', Icon: Volume2 },
] as const;

const iconKey = (percent: number) =>
  percent === 0 ? 'x' : percent < 34 ? '0' : percent < 67 ? '1' : '2';

function VolumeIcon({ percent, color }: { percent: number; color: string }) {
  const active = iconKey(percent);
  return (
    <View style={styles.icon}>
      {icons.map(({ key, Icon }) => (
        <IconLayer key={key} shown={key === active}>
          <Icon size={16} color={color} strokeWidth={iconStroke} />
        </IconLayer>
      ))}
    </View>
  );
}

function IconLayer({ shown, children }: { shown: boolean; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({
    opacity: withSpring(shown ? 1 : 0, springs.snappy),
    transform: [{ scale: withSpring(shown ? 1 : 0.8, springs.snappy) }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.center, style]}>
      {children}
    </Animated.View>
  );
}

export function RubberSlider({
  initial = 0.62,
  label = 'Volume',
  onChange,
}: {
  initial?: number | undefined;
  label?: string | undefined;
  onChange?: ((value: number) => void) | undefined;
}) {
  const { color, font, radius } = useTheme();
  const value = useSharedValue(initial);
  const stretch = useSharedValue(0);
  const width = useSharedValue(0);
  const [percent, setPercent] = useState(Math.round(initial * 100));

  useAnimatedReaction(
    () => Math.round(value.get() * 100),
    (now, before) => {
      if (now !== before) scheduleOnRN(setPercent, now);
    },
  );

  const commit = () => onChange?.(value.get());

  const track = (x: number) => {
    'worklet';
    const w = width.get();
    if (!w) return;
    value.set(clamp(x / w));
    stretch.set(rubberBand(x > w ? x - w : x < 0 ? x : 0, MAX_STRETCH));
  };

  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => track(e.x))
    .onUpdate((e) => track(e.x))
    .onFinalize(() => {
      stretch.set(withSpring(0, springs.smooth));
      if (onChange) scheduleOnRN(commit);
    });

  const trackStyle = useAnimatedStyle(() => {
    const s = stretch.get();
    const w = width.get() || 280;
    return {
      // Grow away from the anchored edge: scaling about the centre plus a half-stretch shift.
      transform: [
        { translateX: s / 2 },
        { scaleX: 1 + Math.abs(s) / w },
        { scaleY: 1 - (Math.abs(s) / MAX_STRETCH) * 0.14 },
      ],
    };
  });
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (value.get() - 1) * width.get() }],
  }));

  const stepBy = (delta: number) => {
    const target = Math.round(clamp(value.get() + delta) * 100) / 100;
    value.set(withSpring(target, springs.snappy));
    onChange?.(target);
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.name}>
          <VolumeIcon percent={percent} color={color.ink} />
          <Text style={[styles.text, { color: color.inkSoft, fontFamily: font.sans.family }]}>
            {label}
          </Text>
        </View>
        <Text style={[styles.text, { color: color.ink, fontFamily: font.mono.family }]}>
          {percent}%
        </Text>
      </View>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${percent}%`}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment') stepBy(STEP);
            if (e.nativeEvent.actionName === 'decrement') stepBy(-STEP);
          }}
          onLayout={(e) => width.set(e.nativeEvent.layout.width)}
          style={styles.hit}
        >
          <Animated.View
            style={[
              styles.track,
              {
                backgroundColor: color.surface,
                borderColor: color.hair,
                borderRadius: radius.pill,
              },
              trackStyle,
            ]}
          >
            <Animated.View
              style={[StyleSheet.absoluteFill, { backgroundColor: color.accent }, fillStyle]}
            />
          </Animated.View>
        </View>
      </GestureDetector>
    </View>
  );
}

export function RubberSliderDemo() {
  return <RubberSlider />;
}

const styles = StyleSheet.create({
  root: { width: '100%', maxWidth: 280, gap: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  name: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { width: 16, height: 16 },
  center: { alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 14 },
  hit: { height: 44 },
  track: { height: 44, borderWidth: 1, overflow: 'hidden' },
});
