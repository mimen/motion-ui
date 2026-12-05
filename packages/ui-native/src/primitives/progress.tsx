import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { tint } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

export function Progress({ value, label }: { value: number; label: string }) {
  const { color, radius } = useTheme();
  const clamped = Math.min(1, Math.max(0, value));
  const fill = useSharedValue(clamped);

  useEffect(() => {
    fill.set(withSpring(clamped, springs.smooth));
  }, [clamped, fill]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { backgroundColor: tint(color.ink, 0.1), borderRadius: radius.pill }]}
    >
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: color.accent, borderRadius: radius.pill },
          fillStyle,
        ]}
      />
    </View>
  );
}

const steps = [0.18, 0.46, 0.73, 1, 0] as const;

export function ProgressDemo() {
  const { color, font, radius } = useTheme();
  const [step, setStep] = useState(0);
  const value = steps[step] ?? 0;
  return (
    <View style={styles.demo}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: color.ink, fontFamily: font.sans.family }]}>
          Uploading set recording
        </Text>
        <Text style={[styles.percent, { color: color.inkSoft, fontFamily: font.mono.family }]}>
          {Math.round(value * 100)}%
        </Text>
      </View>
      <Progress value={value} label="Upload progress" />
      <Pressable
        accessibilityRole="button"
        onPress={() => setStep((s) => (s + 1) % steps.length)}
        style={[styles.button, { borderColor: color.hair, borderRadius: radius.pill }]}
      >
        <Text style={[styles.buttonText, { color: color.ink, fontFamily: font.sans.family }]}>
          {value === 1 ? 'Reset' : 'Step'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', height: 8, overflow: 'hidden' },
  fill: { height: '100%' },
  demo: { width: '100%', maxWidth: 320, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  label: { fontSize: 15, fontWeight: '500' },
  percent: { fontSize: 13, fontVariant: ['tabular-nums'] },
  button: {
    alignSelf: 'center',
    minHeight: 44,
    minWidth: 96,
    marginTop: 8,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  buttonText: { fontSize: 14, fontWeight: '500' },
});
