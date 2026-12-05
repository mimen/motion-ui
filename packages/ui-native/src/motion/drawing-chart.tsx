import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { iconStroke, tint } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

const W = 320;
const H = 132;
const PAD = 8;

const data: [number, ...number[]] = [
  18.2, 19.1, 18.6, 20.4, 21.9, 21.2, 23.5, 22.8, 24.9, 26.3, 25.1, 27.4, 29.8, 28.6, 30.2, 32.9,
  31.5, 33.8, 36.1, 34.7, 37.9, 39.2, 38.4, 41.6,
];
const LAST = data.length - 1;
const max = 44;
const xAt = (i: number) => (i / LAST) * W;
const yAt = (v: number) => PAD + (1 - v / max) * (H - PAD * 2);
const points = data.map((v, i) => [xAt(i), yAt(v)] as const);
const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
const area = `${line} L${W} ${H} L0 ${H} Z`;
const length = points
  .slice(1)
  .reduce((acc, [x, y]) => ({ sum: acc.sum + Math.hypot(x - acc.x, y - acc.y), x, y }), {
    sum: 0,
    x: 0,
    y: points[0]?.[1] ?? 0,
  }).sum;
const ys = points.map(([, y]) => y / H);
const total = data.reduce((a, b) => a + b, 0);
const last = data[LAST] ?? 0;
const prev = data[LAST - 1] ?? last;
const delta = ((last - prev) / prev) * 100;

const money = (k: number) => `$${k.toFixed(1)}k`;

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function DrawingChart() {
  const { color, font, radius } = useTheme();
  const [index, setIndex] = useState(LAST);

  const drawn = useSharedValue(0);
  const areaIn = useSharedValue(0);
  const width = useSharedValue(0);
  const tipWidth = useSharedValue(0);
  const at = useSharedValue(LAST);
  const x = useSharedValue(1);
  const y = useSharedValue(ys[LAST] ?? 0);
  const shown = useSharedValue(0);

  useEffect(() => {
    // A draw-on encodes time, so it keeps the web's tween curve rather than a spring.
    drawn.set(
      withTiming(1, {
        duration: 1100,
        easing: Easing.bezier(0.65, 0, 0.35, 1),
        reduceMotion: ReduceMotion.System,
      }),
    );
    areaIn.set(withDelay(350, withSpring(1, springs.lazy)));
  }, [drawn, areaIn]);

  const scrub = (px: number) => {
    'worklet';
    const w = width.get();
    if (!w) return;
    const i = Math.min(LAST, Math.max(0, Math.round((px / w) * LAST)));
    const tx = i / LAST;
    const ty = ys[i] ?? 0;
    if (shown.get() < 0.01) {
      x.set(tx);
      y.set(ty);
    } else {
      x.set(withSpring(tx, springs.snappy));
      y.set(withSpring(ty, springs.snappy));
    }
    shown.set(withSpring(1, springs.snappy));
    if (at.get() !== i) {
      at.set(i);
      scheduleOnRN(setIndex, i);
    }
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-8, 8])
    .onBegin((e) => scrub(e.x))
    .onUpdate((e) => scrub(e.x))
    .onFinalize(() => shown.set(withSpring(0, springs.snappy)));

  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - drawn.get()) }));
  const areaStyle = useAnimatedStyle(() => ({
    opacity: areaIn.get() * 0.1,
    transform: [{ translateY: (1 - areaIn.get()) * 12 }],
  }));
  const guideStyle = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateX: x.get() * width.get() }],
  }));
  const dotStyle = useAnimatedStyle(() => {
    const h = (width.get() * H) / W;
    return {
      opacity: shown.get(),
      transform: [{ translateX: x.get() * width.get() - 5.5 }, { translateY: y.get() * h - 5.5 }],
    };
  });
  // Sits right of the guide at the start and slides to its left by the end, so it never covers the dot at the edges.
  const tipStyle = useAnimatedStyle(() => {
    const p = x.get();
    return {
      opacity: shown.get(),
      transform: [
        { translateX: p * width.get() - p * tipWidth.get() + 12 - 24 * p },
        { scale: 0.96 + shown.get() * 0.04 },
      ],
    };
  });

  const sans = { fontFamily: font.sans.family };
  const mono = { fontFamily: font.mono.family, fontVariant: ['tabular-nums' as const] };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, sans, { color: color.inkSoft }]}>Revenue, 24 weeks</Text>
          <Text style={[styles.total, mono, { color: color.ink }]}>{money(total)}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: tint(color.accent, 0.12) }]}>
          <Text style={[styles.badgeText, mono, { color: color.accent }]}>
            +{delta.toFixed(1)}% wk
          </Text>
        </View>
      </View>
      <GestureDetector gesture={pan}>
        <View
          style={styles.plot}
          accessibilityRole="image"
          accessibilityLabel={`Weekly revenue chart, ${money(total)} over 24 weeks`}
          onLayout={(e) => width.set(e.nativeEvent.layout.width)}
        >
          <Animated.View style={[StyleSheet.absoluteFill, areaStyle]}>
            <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
              <Path d={area} fill={color.accent} />
            </Svg>
          </Animated.View>
          <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
            {[0.25, 0.5, 0.75].map((f) => (
              <Line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke={color.hair} />
            ))}
            <AnimatedPath
              d={line}
              fill="none"
              stroke={color.accent}
              strokeWidth={iconStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={length}
              animatedProps={lineProps}
            />
          </Svg>
          <Animated.View
            pointerEvents="none"
            style={[styles.guide, { borderColor: tint(color.ink, 0.25) }, guideStyle]}
          />
          <Animated.View
            pointerEvents="none"
            style={[
              styles.dot,
              { backgroundColor: color.surface, borderColor: color.accent },
              dotStyle,
            ]}
          />
          <Animated.View
            pointerEvents="none"
            onLayout={(e) => tipWidth.set(e.nativeEvent.layout.width)}
            style={[
              styles.tip,
              { backgroundColor: color.surface, borderColor: color.hair, borderRadius: radius.sm },
              tipStyle,
            ]}
          >
            <Text style={[styles.tipWeek, sans, { color: color.inkSoft }]}>Week {index + 1}</Text>
            <Text style={[styles.tipValue, mono, { color: color.ink }]}>
              {money(data[index] ?? 0)}
            </Text>
          </Animated.View>
        </View>
      </GestureDetector>
    </View>
  );
}

export const DrawingChartDemo = DrawingChart;

const styles = StyleSheet.create({
  root: { width: '100%', maxWidth: 340 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  kicker: { fontSize: 12 },
  total: { fontSize: 20, fontWeight: '500', letterSpacing: -0.4 },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { fontSize: 12 },
  plot: { width: '100%', aspectRatio: W / H },
  guide: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 0,
    borderLeftWidth: 1,
    borderStyle: 'dashed',
  },
  dot: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: iconStroke,
  },
  tip: {
    position: 'absolute',
    top: -8,
    left: 0,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 4,
    boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
  },
  tipWeek: { fontSize: 11 },
  tipValue: { fontSize: 14, fontWeight: '500' },
});
