import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { BellOff, Plane } from 'lucide-react-native';
import { iconStroke, tint } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

const TRACK = 64;
const HEIGHT = 38;
const KNOB = 30;
const PAD = 4;
const ON = TRACK - PAD - KNOB;

export function Switch({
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
  const { color, mode } = useTheme();
  const left = useSharedValue(checked ? ON : PAD);
  const right = useSharedValue(checked ? PAD : ON);
  const on = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    // The edge facing the direction of travel leads on the stiffer spring; the other trails.
    left.set(withSpring(checked ? ON : PAD, checked ? springs.lazy : springs.snappy));
    right.set(withSpring(checked ? PAD : ON, checked ? springs.snappy : springs.lazy));
    on.set(withSpring(checked ? 1 : 0, springs.smooth));
  }, [checked, left, right, on]);

  const offTrack = tint(color.ink, 0.12);
  const offKnob = mode === 'dark' ? color.ink : color.surface;
  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(on.get(), [0, 1], [offTrack, color.accent]),
  }));
  const knobStyle = useAnimatedStyle(() => ({
    left: left.get(),
    right: right.get(),
    backgroundColor: interpolateColor(on.get(), [0, 1], [offKnob, color.accentInk]),
  }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={6}
      style={disabled && styles.disabled}
      onPress={() => {
        haptic.commit();
        onChange(!checked);
      }}
    >
      <Animated.View style={[styles.track, trackStyle]}>
        <Animated.View style={[styles.knob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
}

function Row({
  icon,
  title,
  detail,
  children,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  children: ReactNode;
}) {
  const { color, font } = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: color.raised }]}>{icon}</View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: color.ink, fontFamily: font.sans.family }]}>
          {title}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.detail, { color: color.inkSoft, fontFamily: font.sans.family }]}
        >
          {detail}
        </Text>
      </View>
      {children}
    </View>
  );
}

export function StretchySwitchDemo() {
  const { color, radius } = useTheme();
  const [airplane, setAirplane] = useState(true);
  const [quiet, setQuiet] = useState(false);
  const iconProps = { size: 18, color: color.ink, strokeWidth: iconStroke };

  return (
    <View style={[styles.card, { backgroundColor: color.surface, borderRadius: radius.lg }]}>
      <Row
        icon={<Plane {...iconProps} />}
        title="Airplane mode"
        detail={airplane ? 'Radios off' : 'Connected'}
      >
        <Switch checked={airplane} onChange={setAirplane} label="Airplane mode" />
      </Row>
      <View style={[styles.divider, { backgroundColor: color.hair }]} />
      <Row
        icon={<BellOff {...iconProps} />}
        title="Do not disturb"
        detail={quiet ? 'Until 8:00 AM' : 'Off'}
      >
        <Switch checked={quiet} onChange={setQuiet} label="Do not disturb" />
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  disabled: { opacity: 0.5 },
  track: { width: TRACK, height: HEIGHT, borderRadius: HEIGHT / 2 },
  knob: {
    position: 'absolute',
    top: PAD,
    height: KNOB,
    borderRadius: KNOB / 2,
    boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
  },
  card: { width: '100%', maxWidth: 320, paddingHorizontal: 16, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, fontWeight: '500', letterSpacing: -0.15 },
  detail: { fontSize: 13 },
  divider: { height: StyleSheet.hairlineWidth },
});
