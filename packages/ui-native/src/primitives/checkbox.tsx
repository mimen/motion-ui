import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { iconStroke } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const BOX = 24;
const CHECK = 'M6 12.5l4 4L18 8';
const CHECK_LENGTH = 18;

export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean | undefined;
}) {
  const { color, font } = useTheme();
  const on = useSharedValue(checked ? 1 : 0);
  const pressed = useSharedValue(1);

  useEffect(() => {
    on.set(withSpring(checked ? 1 : 0, springs.smooth));
  }, [checked, on]);

  const boxStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.get() }],
    backgroundColor: interpolateColor(on.get(), [0, 1], ['transparent', color.accent]),
    borderColor: interpolateColor(on.get(), [0, 1], [color.inkFaint, color.accent]),
  }));
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - on.get()),
  }));

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
      disabled={disabled}
      onPressIn={() => pressed.set(withSpring(0.88, springs.snappy))}
      onPressOut={() => pressed.set(withSpring(1, springs.snappy))}
      onPress={() => {
        haptic.tick();
        onChange(!checked);
      }}
      style={[styles.row, disabled && styles.disabled]}
    >
      <Animated.View style={[styles.box, boxStyle]}>
        <Svg width={BOX} height={BOX} viewBox="0 0 24 24">
          <AnimatedPath
            d={CHECK}
            fill="none"
            stroke={color.accentInk}
            strokeWidth={iconStroke * 1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={CHECK_LENGTH}
            animatedProps={checkProps}
          />
        </Svg>
      </Animated.View>
      <Text style={[styles.label, { color: color.ink, fontFamily: font.sans.family }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function CheckboxDemo() {
  const { color, radius } = useTheme();
  const [items, setItems] = useState([
    { label: 'Sound check done', checked: true },
    { label: 'Guest list sent to door', checked: false },
    { label: 'Merch table stocked', checked: false },
  ]);
  return (
    <View style={[styles.card, { backgroundColor: color.surface, borderRadius: radius.lg }]}>
      {items.map((item, i) => (
        <Checkbox
          key={item.label}
          label={item.label}
          checked={item.checked}
          onChange={(checked) =>
            setItems((prev) => prev.map((p, j) => (j === i ? { ...p, checked } : p)))
          }
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  box: {
    width: BOX,
    height: BOX,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: { flex: 1, fontSize: 15 },
  card: { width: '100%', maxWidth: 320, paddingHorizontal: 16, paddingVertical: 6 },
});
