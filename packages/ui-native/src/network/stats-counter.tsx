import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  useAnimatedReaction,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { RotateCcw } from 'lucide-react-native';
import { iconStroke, networkDemo } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type Stat = { label: string; value: number; prefix: string; sub: string };

const format = (n: number, prefix: string) => {
  const whole = Math.round(n);
  let s = String(Math.abs(whole));
  for (let i = s.length - 3; i > 0; i -= 3) s = `${s.slice(0, i)},${s.slice(i)}`;
  return `${prefix}${s}`;
};

/** A number that springs up to its value. The spring runs on the UI thread; React hears only whole steps. */
function Count({ stat, run, delay }: { stat: Stat; run: number; delay: number }) {
  const { color, font } = useTheme();
  const value = useSharedValue(0);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    value.set(0);
    value.set(
      withDelay(delay, withSpring(stat.value, { ...springs.lazy, overshootClamping: true })),
    );
  }, [run, delay, stat.value, value]);
  useAnimatedReaction(
    () => Math.round(value.get()),
    (next, prev) => {
      if (next !== prev) scheduleOnRN(setShown, next);
    },
  );
  return (
    <Text
      accessibilityLabel={`${stat.label}, ${format(stat.value, stat.prefix)}`}
      style={[styles.value, { color: color.ink, fontFamily: font.display.family }]}
    >
      {format(shown, stat.prefix)}
    </Text>
  );
}

export function StatsCounter({ stats, run = 0 }: { stats: readonly Stat[]; run?: number }) {
  const { color, font, radius } = useTheme();
  return (
    <View style={styles.grid}>
      {stats.map((stat, i) => (
        <View
          key={stat.label}
          style={[
            styles.card,
            i === 0 && styles.wide,
            {
              borderRadius: radius.md + 2,
              borderColor: color.hair,
              backgroundColor: color.surface,
            },
          ]}
        >
          <Text style={[styles.label, { color: color.inkSoft, fontFamily: font.sans.family }]}>
            {stat.label.toUpperCase()}
          </Text>
          <Count stat={stat} run={run} delay={i * 90} />
          <Text style={[styles.sub, { color: color.inkSoft, fontFamily: font.sans.family }]}>
            {stat.sub}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function StatsCounterDemo() {
  const { color, font, radius } = useTheme();
  const [run, setRun] = useState(0);
  return (
    <View style={styles.demo}>
      <StatsCounter stats={networkDemo.stats} run={run} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Replay"
        onPress={() => setRun((n) => n + 1)}
        style={({ pressed }) => [
          styles.replay,
          { borderColor: color.hair, borderRadius: radius.pill, opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <RotateCcw size={14} color={color.inkSoft} strokeWidth={iconStroke} />
        <Text style={{ color: color.inkSoft, fontFamily: font.sans.family, fontSize: 13 }}>
          Replay
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { width: '100%', maxWidth: 340, gap: 14, alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, width: '100%' },
  card: {
    flexGrow: 1,
    flexBasis: '40%',
    borderWidth: 1,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  wide: { flexBasis: '100%' },
  label: { fontSize: 10, fontWeight: '600', letterSpacing: 1.6 },
  value: { fontSize: 24, lineHeight: 28, marginTop: 5, fontVariant: ['tabular-nums'] },
  sub: { fontSize: 11.5, marginTop: 2 },
  replay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});
