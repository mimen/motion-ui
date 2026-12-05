import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { ArrowUpRight } from 'lucide-react-native';
import { iconStroke } from '@motion-ui/tokens';
import { useReducedMotion } from '../motion-preference';
import { springs } from '../springs';
import { useTheme } from '../theme';

type Status = 'idle' | 'pending' | 'done';

const COLLAPSED = 52;
const INSET = 40;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const CHECK_LENGTH = 15;

function Layer({ shown, children }: { shown: boolean; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({
    opacity: withSpring(shown ? 1 : 0, springs.snappy),
    transform: [{ scale: withSpring(shown ? 1 : 0.8, springs.snappy) }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.layer, style]}>
      {children}
    </Animated.View>
  );
}

function Spinner({ spinning, color }: { spinning: boolean; color: string }) {
  const reduced = useReducedMotion();
  const rotation = useSharedValue(0);
  useEffect(() => {
    if (!spinning || reduced) return;
    rotation.set(withRepeat(withTiming(360, { duration: 800, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(rotation);
      rotation.set(0);
    };
  }, [spinning, reduced, rotation]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));

  return (
    <Animated.View style={style}>
      <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
        <Circle
          cx={11}
          cy={11}
          r={8.5}
          stroke={color}
          strokeOpacity={0.25}
          strokeWidth={iconStroke}
        />
        <Path
          d="M11 2.5a8.5 8.5 0 0 1 8.5 8.5"
          stroke={color}
          strokeWidth={iconStroke}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}

function Check({ drawn, color }: { drawn: boolean; color: string }) {
  const offset = useSharedValue(CHECK_LENGTH);
  useEffect(() => {
    offset.set(drawn ? withSpring(0, springs.smooth) : CHECK_LENGTH);
  }, [drawn, offset]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: offset.get() }));

  return (
    <Svg width={22} height={22} viewBox="0 0 22 22" fill="none">
      <AnimatedPath
        d="M6 11.5l3.5 3.5L16 8"
        stroke={color}
        strokeWidth={iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={CHECK_LENGTH}
        animatedProps={animatedProps}
      />
    </Svg>
  );
}

export function MorphButton({
  labels,
  status,
  onPress,
  doneMs = 900,
}: {
  labels: Record<Status, string>;
  status?: Status | undefined;
  onPress?: (() => Promise<unknown>) | undefined;
  doneMs?: number | undefined;
}) {
  const { color, font } = useTheme();
  const [own, setOwn] = useState<Status>('idle');
  const phase = status ?? own;
  const [labelWidth, setLabelWidth] = useState(0);
  const width = useSharedValue(0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    if (status || own !== 'done') return;
    const id = setTimeout(() => setOwn('idle'), doneMs);
    return () => clearTimeout(id);
  }, [status, own, doneMs]);

  useEffect(() => {
    if (!labelWidth) return;
    const target = phase === 'idle' ? labelWidth + INSET * 2 : COLLAPSED;
    width.set(width.get() === 0 ? target : withSpring(target, springs.smooth));
  }, [phase, labelWidth, width]);

  const press = () => {
    const pending = onPress?.();
    if (status || !pending) return;
    setOwn('pending');
    pending.then(
      () => setOwn('done'),
      () => setOwn('idle'),
    );
  };

  const shellStyle = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ scale: withSpring(pressed.get() ? 0.97 : 1, springs.snappy) }],
  }));
  const accentStyle = useAnimatedStyle(() => ({
    opacity: withSpring(phase === 'idle' ? 0 : 1, springs.smooth),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={labels[phase]}
      accessibilityLiveRegion="polite"
      accessibilityState={{ disabled: phase !== 'idle', busy: phase === 'pending' }}
      disabled={phase !== 'idle'}
      onPressIn={() => pressed.set(1)}
      onPressOut={() => pressed.set(0)}
      onPress={press}
    >
      <Animated.View style={[styles.shell, { backgroundColor: color.ink }, shellStyle]}>
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: color.accent }, accentStyle]}
        />
        <Layer shown={phase === 'idle'}>
          <View style={styles.idle} onLayout={(e) => setLabelWidth(e.nativeEvent.layout.width)}>
            <Text style={[styles.label, { color: color.surface, fontFamily: font.sans.family }]}>
              {labels.idle}
            </Text>
            <View style={styles.arrow}>
              <ArrowUpRight size={16} color={color.surface} strokeWidth={iconStroke} />
            </View>
          </View>
        </Layer>
        <Layer shown={phase === 'pending'}>
          <Spinner spinning={phase === 'pending'} color={color.accentInk} />
        </Layer>
        <Layer shown={phase === 'done'}>
          <Check drawn={phase === 'done'} color={color.accentInk} />
        </Layer>
      </Animated.View>
    </Pressable>
  );
}

export function MorphButtonDemo() {
  return (
    <MorphButton
      labels={{ idle: 'Deploy', pending: 'Deploying', done: 'Deployed' }}
      onPress={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    />
  );
}

const styles = StyleSheet.create({
  shell: { height: COLLAPSED, borderRadius: COLLAPSED / 2, overflow: 'hidden' },
  // A row, so the idle label keeps its natural width while the shell is still collapsed.
  layer: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  idle: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
  label: { fontSize: 15, fontWeight: '500', letterSpacing: -0.15, flexShrink: 0 },
  arrow: { opacity: 0.6 },
});
