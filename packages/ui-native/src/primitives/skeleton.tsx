import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { RotateCw } from 'lucide-react-native';
import { iconStroke, tint } from '@motion-ui/tokens';
import { useReducedMotion } from '../motion-preference';
import { springs } from '../springs';
import { useTheme } from '../theme';

export function Skeleton({
  width,
  height,
  radius = 6,
}: {
  width: DimensionValue;
  height: number;
  radius?: number | undefined;
}) {
  const { color } = useTheme();
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);

  useEffect(() => {
    if (reduced) {
      cancelAnimation(pulse);
      pulse.set(1);
      return;
    }
    pulse.set(withRepeat(withTiming(0.5, { duration: 850 }), -1, true));
    return () => cancelAnimation(pulse);
  }, [reduced, pulse]);

  const style = useAnimatedStyle(() => ({ opacity: pulse.get() }));
  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: tint(color.ink, 0.08) },
        style,
      ]}
    />
  );
}

const LOAD_MS = 1400;

export function SkeletonDemo() {
  const { color, font, radius } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.set(withSpring(loaded ? 1 : 0, springs.smooth));
    if (loaded) return;
    const timer = setTimeout(() => setLoaded(true), LOAD_MS);
    return () => clearTimeout(timer);
  }, [loaded, shown]);

  const skeletonStyle = useAnimatedStyle(() => ({ opacity: 1 - shown.get() }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * 6 }],
  }));

  return (
    <View style={styles.demo}>
      <View
        accessibilityRole={loaded ? undefined : 'progressbar'}
        accessibilityLabel={loaded ? undefined : 'Loading event'}
        style={[styles.card, { backgroundColor: color.surface, borderRadius: radius.md }]}
      >
        <Animated.View style={[styles.row, skeletonStyle]} pointerEvents="none">
          <Skeleton width={56} height={56} radius={radius.sm} />
          <View style={styles.lines}>
            <Skeleton width="78%" height={15} />
            <Skeleton width="52%" height={11} />
            <Skeleton width={72} height={20} radius={radius.pill} />
          </View>
        </Animated.View>
        <Animated.View style={[styles.row, styles.overlay, contentStyle]}>
          <View style={[styles.art, { backgroundColor: color.accent, borderRadius: radius.sm }]}>
            <Text style={[styles.date, { color: color.accentInk, fontFamily: font.mono.family }]}>
              OCT{'\n'}12
            </Text>
          </View>
          <View style={styles.lines}>
            <Text
              numberOfLines={1}
              style={[styles.title, { color: color.ink, fontFamily: font.sans.family }]}
            >
              Sunday Service
            </Text>
            <Text style={[styles.meta, { color: color.inkSoft, fontFamily: font.sans.family }]}>
              Warehouse 9 · 9 PM
            </Text>
            <View
              style={[
                styles.chip,
                { backgroundColor: tint(color.ok, 0.14), borderRadius: radius.pill },
              ]}
            >
              <Text style={[styles.chipText, { color: color.ok, fontFamily: font.sans.family }]}>
                On sale
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Reload"
        disabled={!loaded}
        onPress={() => setLoaded(false)}
        style={[styles.reload, { borderColor: color.hair, borderRadius: radius.pill }]}
      >
        <RotateCw size={16} color={color.inkSoft} strokeWidth={iconStroke} />
        <Text style={[styles.reloadText, { color: color.inkSoft, fontFamily: font.sans.family }]}>
          Reload
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { width: '100%', maxWidth: 320, alignItems: 'center', gap: 16 },
  card: { width: '100%', padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  overlay: { position: 'absolute', top: 14, left: 14, right: 14, bottom: 14 },
  lines: { flex: 1, minWidth: 0, gap: 8 },
  art: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  date: { fontSize: 12, lineHeight: 15, textAlign: 'center', fontWeight: '600' },
  title: { fontSize: 16, fontWeight: '600', letterSpacing: -0.2 },
  meta: { fontSize: 13 },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 9, height: 20, justifyContent: 'center' },
  chipText: { fontSize: 11, fontWeight: '600' },
  reload: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  reloadText: { fontSize: 14, fontWeight: '500' },
});
