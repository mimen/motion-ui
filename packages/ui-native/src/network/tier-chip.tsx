import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { networkChrome, networkDemo, springs as table, tint, toPhysics } from '@motion-ui/tokens';
import { useReducedMotion } from '../motion-preference';
import { springs } from '../springs';
import { useTheme } from '../theme';

const lazy = toPhysics(table.lazy);
const swap = LinearTransition.springify().stiffness(lazy.stiffness).damping(lazy.damping);

/** A tier as a quiet chip. When the label changes a single band of light crosses it once. */
export function TierChip({ tier }: { tier: string }) {
  const theme = useTheme();
  const { color, font } = theme;
  const reduced = useReducedMotion();
  const sweep = useSharedValue(1);
  const [width, setWidth] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    sweep.set(0);
    sweep.set(withSpring(1, springs.lazy));
  }, [tier, reduced, sweep]);

  const band = useAnimatedStyle(() => ({
    opacity: interpolate(sweep.get(), [0, 0.15, 0.8, 1], [0, 1, 1, 0], 'clamp'),
    transform: [{ translateX: -24 + sweep.get() * (width + 48) }, { rotate: '20deg' }],
  }));

  return (
    <Animated.View
      layout={swap}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.chip, { borderColor: networkChrome(theme).chipEdge }]}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.band, { backgroundColor: tint(color.ink, 0.1) }, band]}
      />
      <Text style={[styles.label, { color: color.inkSoft, fontFamily: font.sans.family }]}>
        {tier}
      </Text>
    </Animated.View>
  );
}

export function TierChipDemo() {
  const theme = useTheme();
  const { color, font, radius } = theme;
  const edge = networkChrome(theme).chipEdge;
  const { tiers } = networkDemo;
  const [i, setI] = useState(0);
  const tier = tiers[i % tiers.length] ?? tiers[0];
  return (
    <View style={styles.demo}>
      <View style={styles.row}>
        <TierChip tier={tier} />
        {['Fri Aug 14', '10 PM'].map((label) => (
          <View key={label} style={[styles.chip, { borderColor: edge }]}>
            <Text style={[styles.label, { color: color.inkSoft, fontFamily: font.sans.family }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => setI((n) => n + 1)}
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
        <Text style={{ color: color.ink, fontFamily: font.sans.family, fontSize: 13 }}>
          Change tier
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { gap: 22, alignItems: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    minHeight: 28,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
  band: { position: 'absolute', top: -12, bottom: -12, left: 0, width: 22 },
  button: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 7 },
});
