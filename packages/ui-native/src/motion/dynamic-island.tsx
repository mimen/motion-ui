import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Phone, PhoneOff, Timer } from 'lucide-react-native';
import { iconStroke, tint } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { useReducedMotion } from '../motion-preference';
import { springs } from '../springs';
import { useTheme } from '../theme';

/** Ink on the pill: the pill is ink in light mode and canvas in dark, so its content flips too. */
function usePill() {
  const { color, mode } = useTheme();
  const bg = mode === 'dark' ? color.canvas : color.ink;
  const fg = mode === 'dark' ? color.ink : color.canvas;
  // A mono accent is the pill's own color, so accent marks fall back to the pill's ink.
  const clash = color.accent === bg;
  return {
    bg,
    fg,
    soft: tint(fg, 0.55),
    well: tint(fg, 0.15),
    accent: clash ? fg : color.accent,
    accentInk: clash ? bg : color.accentInk,
  };
}

function Compact() {
  const { fg, accent } = usePill();
  return (
    <View style={[styles.content, styles.spread]}>
      <View style={[styles.lens, { width: 8, height: 8, backgroundColor: accent }]} />
      <View style={[styles.lens, { width: 10, height: 10, backgroundColor: tint(fg, 0.1) }]} />
    </View>
  );
}

function Call() {
  const { font } = useTheme();
  const { fg, soft, well, accent, accentInk } = usePill();
  const icon = { size: 18, strokeWidth: iconStroke };
  return (
    <View style={styles.content}>
      <View style={[styles.round, { backgroundColor: well }]}>
        <Text style={[styles.title, { color: fg, fontFamily: font.sans.family }]}>OS</Text>
      </View>
      <View style={styles.grow}>
        <Text style={[styles.small, { color: soft, fontFamily: font.sans.family }]}>
          Incoming call
        </Text>
        <Text numberOfLines={1} style={[styles.title, { color: fg, fontFamily: font.sans.family }]}>
          Ollie Sprocket
        </Text>
      </View>
      <View style={[styles.round, { backgroundColor: well }]}>
        <PhoneOff {...icon} color={fg} />
      </View>
      <View style={[styles.round, { backgroundColor: accent }]}>
        <Phone {...icon} color={accentInk} />
      </View>
    </View>
  );
}

const TOTAL = 299;
const R = 9;
const C = 2 * Math.PI * R;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function Countdown() {
  const { font } = useTheme();
  const { fg, soft, well, accent } = usePill();
  const reduced = useReducedMotion();
  const [left, setLeft] = useState(TOTAL);
  const offset = useSharedValue(0);

  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : TOTAL)), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!reduced) offset.set(withSpring(C * (1 - left / TOTAL), springs.smooth));
  }, [left, reduced, offset]);

  const ring = useAnimatedProps(() => ({ strokeDashoffset: offset.get() }));

  return (
    <View style={[styles.content, styles.spread]}>
      <View style={styles.inline}>
        <Timer size={16} strokeWidth={iconStroke} color={soft} />
        <Text style={[styles.small, { color: soft, fontFamily: font.sans.family }]}>Timer</Text>
      </View>
      <View style={styles.inline}>
        <Text
          style={[
            styles.clock,
            { color: fg, fontFamily: font.mono.family, fontVariant: ['tabular-nums'] },
          ]}
        >
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </Text>
        <Svg width={24} height={24} viewBox="0 0 24 24" style={styles.ring}>
          <Circle cx={12} cy={12} r={R} fill="none" stroke={well} strokeWidth={iconStroke} />
          <AnimatedCircle
            cx={12}
            cy={12}
            r={R}
            fill="none"
            stroke={accent}
            strokeWidth={iconStroke}
            strokeLinecap="round"
            strokeDasharray={C}
            animatedProps={ring}
          />
        </Svg>
      </View>
    </View>
  );
}

const PEAKS = [0.5, 0.9, 0.35, 0.75];

function Bar({ peak, period, reduced }: { peak: number; period: number; reduced: boolean }) {
  const { accent } = usePill();
  const scale = useSharedValue(peak);

  useEffect(() => {
    if (reduced) {
      cancelAnimation(scale);
      scale.set(peak);
      return;
    }
    const step = (to: number) =>
      withTiming(to, { duration: period / 4, easing: Easing.inOut(Easing.ease) });
    scale.set(0.2);
    scale.set(withRepeat(withSequence(step(peak), step(0.35), step(1), step(0.2)), -1));
    return () => cancelAnimation(scale);
  }, [reduced, peak, period, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: scale.get() }] }));
  return <Animated.View style={[styles.bar, { backgroundColor: accent }, style]} />;
}

function Music() {
  const { font, radius } = useTheme();
  const { fg, soft, accent } = usePill();
  const reduced = useReducedMotion();
  return (
    <View style={styles.content}>
      <View style={[styles.art, { backgroundColor: accent, borderRadius: radius.sm }]} />
      <View style={styles.grow}>
        <Text numberOfLines={1} style={[styles.title, { color: fg, fontFamily: font.sans.family }]}>
          Velvet Kazoo
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.small, { color: soft, fontFamily: font.sans.family }]}
        >
          The Paper Lanterns
        </Text>
      </View>
      <View style={styles.bars}>
        {PEAKS.map((peak, i) => (
          <Bar key={i} peak={peak} period={1100 + i * 170} reduced={reduced} />
        ))}
      </View>
    </View>
  );
}

export type IslandState = { width: number; height: number; radius: number; content: ReactNode };

function Layer({ state, active }: { state: IslandState; active: boolean }) {
  const shown = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    // The old content leaves quickly; the new one waits a beat so the two never read as one blur.
    shown.set(
      active ? withDelay(80, withSpring(1, springs.smooth)) : withSpring(0, springs.snappy),
    );
  }, [active, shown]);
  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ scale: 0.96 + shown.get() * 0.04 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
      style={[styles.layer, { width: state.width }, style]}
    >
      {state.content}
    </Animated.View>
  );
}

export function DynamicIsland({
  state,
  states,
  onPress,
  accessibilityLabel,
}: {
  state: string;
  states: Record<string, IslandState>;
  onPress?: (() => void) | undefined;
  accessibilityLabel?: string | undefined;
}) {
  const { hair } = useTheme().color;
  const { bg } = usePill();
  const current = states[state];
  const width = useSharedValue(current?.width ?? 0);
  const height = useSharedValue(current?.height ?? 0);
  const radius = useSharedValue(current?.radius ?? 0);

  useEffect(() => {
    if (!current) return;
    width.set(withSpring(current.width, springs.smooth));
    height.set(withSpring(current.height, springs.smooth));
    radius.set(withSpring(current.radius, springs.smooth));
  }, [current, width, height, radius]);

  const pill = useAnimatedStyle(() => ({
    width: width.get(),
    height: height.get(),
    borderRadius: radius.get(),
  }));

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      disabled={!onPress}
      onPress={onPress}
    >
      <Animated.View style={[styles.pill, { backgroundColor: bg, borderColor: hair }, pill]}>
        {Object.entries(states).map(([key, s]) => (
          <Layer key={key} state={s} active={key === state} />
        ))}
      </Animated.View>
    </Pressable>
  );
}

const demoStates = {
  compact: { width: 120, height: 34, radius: 17, content: <Compact /> },
  call: { width: 320, height: 64, radius: 32, content: <Call /> },
  timer: { width: 220, height: 44, radius: 22, content: <Countdown /> },
  music: { width: 300, height: 64, radius: 24, content: <Music /> },
} satisfies Record<string, IslandState>;

type DemoKey = keyof typeof demoStates;

const tabs: readonly { id: DemoKey; label: string }[] = [
  { id: 'compact', label: 'Idle' },
  { id: 'call', label: 'Call' },
  { id: 'timer', label: 'Timer' },
  { id: 'music', label: 'Music' },
];

function Tabs({ index, onChange }: { index: number; onChange: (i: number) => void }) {
  const { color, font } = useTheme();
  const [frames, setFrames] = useState<Record<number, { x: number; width: number }>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const frame = frames[index];

  useEffect(() => {
    if (!frame) return;
    if (width.get() === 0) {
      x.set(frame.x);
      width.set(frame.width);
    } else {
      x.set(withSpring(frame.x, springs.snappy));
      width.set(withSpring(frame.width, springs.snappy));
    }
  }, [frame, x, width]);

  const thumb = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="Island state"
      style={[styles.tabs, { backgroundColor: color.surface, borderColor: color.hair }]}
    >
      <Animated.View style={[styles.thumb, { backgroundColor: color.ink }, thumb]} />
      {tabs.map((s, i) => (
        <Pressable
          key={s.id}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === index }}
          onLayout={(e) => {
            const { x: fx, width: fw } = e.nativeEvent.layout;
            setFrames((f) => ({ ...f, [i]: { x: fx, width: fw } }));
          }}
          onPress={() => onChange(i)}
          style={styles.tab}
        >
          <Text
            style={[
              styles.tabText,
              { color: i === index ? color.surface : color.inkSoft, fontFamily: font.sans.family },
            ]}
          >
            {s.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function DynamicIslandDemo() {
  const [index, setIndex] = useState(0);
  const tab = tabs[index] ?? { id: 'compact', label: 'Idle' };

  const go = (i: number) => {
    if (i === index) return;
    haptic.tick();
    setIndex(i);
  };

  return (
    <View style={styles.root}>
      <DynamicIsland
        state={tab.id}
        states={demoStates}
        onPress={() => go((index + 1) % tabs.length)}
        accessibilityLabel={`Dynamic island, ${tab.label}. Tap for next state`}
      />
      <Tabs index={index} onChange={go} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 32,
  },
  pill: { maxWidth: '100%', overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth },
  layer: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  spread: { justifyContent: 'space-between' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  grow: { flex: 1, minWidth: 0 },
  lens: { borderRadius: 999 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  art: { width: 40, height: 40 },
  title: { fontSize: 14, fontWeight: '500' },
  small: { fontSize: 12 },
  clock: { fontSize: 16 },
  ring: { transform: [{ rotate: '-90deg' }] },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 20 },
  bar: { width: 3, height: 20, borderRadius: 2, transformOrigin: 'bottom' },
  tabs: {
    flexDirection: 'row',
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 4,
  },
  thumb: { position: 'absolute', top: 4, bottom: 4, left: 0, borderRadius: 999 },
  tab: { height: 40, paddingHorizontal: 14, justifyContent: 'center' },
  tabText: { fontSize: 14 },
});
