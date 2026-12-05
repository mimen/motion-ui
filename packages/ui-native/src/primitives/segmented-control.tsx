import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

type Frame = { x: number; width: number };

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  const { color, radius, font, mode } = useTheme();
  const [frames, setFrames] = useState<Record<string, Frame>>({});
  const x = useSharedValue(0);
  const width = useSharedValue(0);
  const frame = frames[value];

  useEffect(() => {
    if (!frame) return;
    const first = width.get() === 0;
    x.set(first ? frame.x : withSpring(frame.x, springs.snappy));
    width.set(first ? frame.width : withSpring(frame.width, springs.snappy));
  }, [frame, x, width]);

  const thumbStyle = useAnimatedStyle(() => ({
    width: width.get(),
    transform: [{ translateX: x.get() }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={[styles.track, { backgroundColor: color.raised, borderRadius: radius.pill }]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor: mode === 'dark' ? color.hair : color.surface,
            borderRadius: radius.pill,
          },
          thumbStyle,
        ]}
      />
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onLayout={(e) => {
              const { x: fx, width: fw } = e.nativeEvent.layout;
              setFrames((prev) => ({ ...prev, [option]: { x: fx, width: fw } }));
            }}
            onPress={() => {
              if (selected) return;
              haptic.tick();
              onChange(option);
            }}
            style={styles.segment}
          >
            <Text
              style={[
                styles.label,
                { color: selected ? color.ink : color.inkSoft, fontFamily: font.sans.family },
              ]}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const views = ['Tonight', 'This week', 'Later'] as const;
const counts = { Tonight: 3, 'This week': 11, Later: 27 } satisfies Record<
  (typeof views)[number],
  number
>;

export function SegmentedControlDemo() {
  const { color, font } = useTheme();
  const [view, setView] = useState<(typeof views)[number]>('This week');
  return (
    <View style={styles.demo}>
      <SegmentedControl options={views} value={view} onChange={setView} label="Show events" />
      <Text style={[styles.caption, { color: color.inkSoft, fontFamily: font.sans.family }]}>
        {counts[view]} events
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 4 },
  thumb: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  label: { fontSize: 14, fontWeight: '500' },
  demo: { width: '100%', maxWidth: 320, gap: 14 },
  caption: { fontSize: 13, textAlign: 'center' },
});
