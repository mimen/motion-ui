import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Path } from 'react-native-svg';
import { RotateCcw, RotateCw } from 'lucide-react-native';
import { iconStroke, tint } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

const DURATION = 204;

type Quad = readonly [number, number][];

// Each glyph is two 4-point shapes so the paths interpolate point for point.
const glyphs: Record<'play' | 'pause', readonly [Quad, Quad]> = {
  pause: [
    [
      [6, 5],
      [10, 5],
      [10, 19],
      [6, 19],
    ],
    [
      [14, 5],
      [18, 5],
      [18, 19],
      [14, 19],
    ],
  ],
  play: [
    [
      [7, 4.5],
      [13, 8.25],
      [13, 15.75],
      [7, 19.5],
    ],
    [
      [13, 8.25],
      [19, 12],
      [19, 12],
      [13, 15.75],
    ],
  ],
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

function GlyphPath({
  index,
  progress,
  fill,
}: {
  index: 0 | 1;
  progress: SharedValue<number>;
  fill: string;
}) {
  const play = glyphs.play[index];
  const pause = glyphs.pause[index];
  const animatedProps = useAnimatedProps(() => {
    const t = progress.get();
    const pts = play.map(([x, y], i) => {
      const [px, py] = pause[i] ?? [x, y];
      return `${x + (px - x) * t} ${y + (py - y) * t}`;
    });
    return { d: `M${pts.join(' L')} Z` };
  });
  return <AnimatedPath fill={fill} animatedProps={animatedProps} />;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function MediaPlayer({
  title = 'Velvet Kazoo',
  artist = 'The Paper Lanterns',
}: {
  title?: string | undefined;
  artist?: string | undefined;
}) {
  const { color, font, radius } = useTheme();
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(71);
  const [scrubbing, setScrubbing] = useState(false);
  const progress = useSharedValue(0);
  const scrub = useSharedValue(-1);
  const barWidth = useSharedValue(0);
  const barHeight = useSharedValue(4);

  useEffect(() => {
    progress.set(withSpring(playing ? 1 : 0, springs.snappy));
  }, [playing, progress]);

  useEffect(() => {
    if (!playing || scrubbing) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => (t + delta) % DURATION);
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, scrubbing]);

  const commit = (fraction: number) => {
    setTime(fraction * DURATION);
    setScrubbing(false);
  };

  const seek = (x: number) => {
    'worklet';
    const w = barWidth.get();
    if (w) scrub.set(Math.min(1, Math.max(0, x / w)));
  };

  const pan = Gesture.Pan()
    .minDistance(0)
    .hitSlop({ vertical: 10 })
    .onBegin((e) => {
      barHeight.set(withSpring(10, springs.snappy));
      seek(e.x);
      scheduleOnRN(setScrubbing, true);
    })
    .onUpdate((e) => seek(e.x))
    .onFinalize(() => {
      barHeight.set(withSpring(4, springs.snappy));
      const fraction = scrub.get();
      scrub.set(-1);
      if (fraction >= 0) scheduleOnRN(commit, fraction);
    });

  const fraction = time / DURATION;
  const barStyle = useAnimatedStyle(() => ({ height: barHeight.get() }));
  const fillStyle = useAnimatedStyle(() => {
    const f = scrub.get() >= 0 ? scrub.get() : fraction;
    return { transform: [{ translateX: (f - 1) * barWidth.get() }] };
  });

  const skip = (delta: number) => setTime((t) => Math.min(DURATION, Math.max(0, t + delta)));
  const soft = { size: 18, color: color.inkSoft, strokeWidth: iconStroke };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: color.surface, borderColor: color.hair, borderRadius: radius.lg },
      ]}
    >
      <View style={styles.meta}>
        <View
          style={[styles.art, { backgroundColor: color.accent, borderRadius: radius.md }]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <View style={[styles.artDisc, { backgroundColor: tint(color.accentInk, 0.9) }]} />
          <View style={[styles.artBar, { backgroundColor: tint(color.accentInk, 0.9) }]} />
        </View>
        <View style={styles.names}>
          <Text
            numberOfLines={1}
            style={[styles.title, { color: color.ink, fontFamily: font.sans.family }]}
          >
            {title}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.artist, { color: color.inkSoft, fontFamily: font.sans.family }]}
          >
            {artist}
          </Text>
        </View>
      </View>

      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Seek"
          aria-valuemin={0}
          aria-valuemax={DURATION}
          aria-valuenow={Math.floor(time)}
          aria-valuetext={fmt(time)}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            if (e.nativeEvent.actionName === 'increment') skip(5);
            if (e.nativeEvent.actionName === 'decrement') skip(-5);
          }}
          style={styles.scrubHit}
        >
          <Animated.View
            onLayout={(e) => barWidth.set(e.nativeEvent.layout.width)}
            style={[styles.bar, { backgroundColor: color.raised }, barStyle]}
          >
            <Animated.View
              style={[StyleSheet.absoluteFill, { backgroundColor: color.accent }, fillStyle]}
            />
          </Animated.View>
        </View>
      </GestureDetector>
      <View style={styles.times}>
        <Text style={[styles.time, { color: color.inkSoft, fontFamily: font.mono.family }]}>
          {fmt(time)}
        </Text>
        <Text style={[styles.time, { color: color.inkSoft, fontFamily: font.mono.family }]}>
          -{fmt(DURATION - time)}
        </Text>
      </View>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back 10 seconds"
          onPress={() => skip(-10)}
          style={styles.skip}
        >
          <RotateCcw {...soft} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? 'Pause' : 'Play'}
          onPress={() => setPlaying((p) => !p)}
          style={({ pressed }) => [
            styles.play,
            { backgroundColor: color.ink, transform: [{ scale: pressed ? 0.95 : 1 }] },
          ]}
        >
          <Svg width={24} height={24} viewBox="0 0 24 24">
            <GlyphPath index={0} progress={progress} fill={color.surface} />
            <GlyphPath index={1} progress={progress} fill={color.surface} />
          </Svg>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Forward 10 seconds"
          onPress={() => skip(10)}
          style={styles.skip}
        >
          <RotateCw {...soft} />
        </Pressable>
      </View>
    </View>
  );
}

export function MediaPlayerDemo() {
  return <MediaPlayer />;
}

const styles = StyleSheet.create({
  card: { width: '100%', maxWidth: 300, borderWidth: 1, padding: 12 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  art: { width: 56, height: 56, overflow: 'hidden' },
  artDisc: {
    position: 'absolute',
    right: -12,
    bottom: -12,
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  artBar: { position: 'absolute', top: 10, left: 10, width: 20, height: 6, borderRadius: 3 },
  names: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, fontWeight: '500', letterSpacing: -0.15 },
  artist: { fontSize: 14 },
  scrubHit: { height: 24, marginTop: 16, justifyContent: 'center' },
  bar: { width: '100%', borderRadius: 5, overflow: 'hidden' },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  time: { fontSize: 12, fontVariant: ['tabular-nums'] },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 4,
  },
  skip: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  play: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
