import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type TextStyle } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Minus, Plus } from 'lucide-react-native';
import { iconStroke, springs as springTable, toPhysics } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

const PRICE = 249;
const MIN = 1;
const MAX = 40;
const H = 56;
const SIZE = 52;
const DIGIT = 32;

const smooth = toPhysics(springTable.smooth);
const enter = FadeIn.springify().stiffness(smooth.stiffness).damping(smooth.damping);
const exit = FadeOut.springify().stiffness(smooth.stiffness).damping(smooth.damping);
const shift = LinearTransition.springify().stiffness(smooth.stiffness).damping(smooth.damping);

// Keyed by place value from the right, so the ones wheel stays the ones wheel when a digit is added.
function glyphs(n: number) {
  const s = n.toLocaleString('en-US');
  let place = 0;
  return [...s]
    .reverse()
    .map((char) => (/\d/.test(char) ? { key: `d${place++}`, char } : { key: `s${place}`, char }))
    .reverse();
}

function Wheel({ digit, style }: { digit: number; style: TextStyle }) {
  const y = useSharedValue(-digit * H);
  useEffect(() => {
    y.set(withSpring(-digit * H, springs.smooth));
  }, [digit, y]);
  const wheelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return (
    <View style={styles.wheel}>
      <Animated.View style={wheelStyle}>
        {Array.from({ length: 10 }, (_, i) => (
          <Text key={i} style={[styles.digit, style]}>
            {i}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

function StepButton({
  label,
  onStep,
  disabled,
  children,
}: {
  label: string;
  onStep: () => void;
  disabled: boolean;
  children: ReactNode;
}) {
  const { color } = useTheme();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stepped = useRef(false);
  const pressed = useSharedValue(0);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  useEffect(() => {
    if (disabled) stop();
  }, [disabled]);

  const repeat = (delay: number) => {
    timer.current = setTimeout(() => {
      onStep();
      repeat(80);
    }, delay);
  };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(pressed.get() ? 0.92 : 1, springs.snappy) }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPressIn={() => {
        pressed.set(1);
        stepped.current = true;
        onStep();
        repeat(420);
      }}
      onPressOut={() => {
        pressed.set(0);
        stop();
      }}
      // A quick tap on web and a screen-reader activate skip press-in and arrive here alone.
      onPress={() => {
        if (!stepped.current) onStep();
        stepped.current = false;
      }}
    >
      <Animated.View
        style={[
          styles.step,
          { backgroundColor: color.surface, opacity: disabled ? 0.4 : 1 },
          style,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function RollingNumber() {
  const { color, font } = useTheme();
  const [seats, setSeats] = useState(4);
  const step = (d: number) => setSeats((s) => Math.min(MAX, Math.max(MIN, s + d)));
  const total = seats * PRICE;
  const number = { color: color.ink, fontFamily: font.sans.family };
  const icon = { size: 18, color: color.ink, strokeWidth: iconStroke };

  return (
    <View style={styles.root}>
      <View style={styles.center}>
        <Text style={[styles.caption, { color: color.inkSoft, fontFamily: font.sans.family }]}>
          Total per month
        </Text>
        <View
          accessible
          accessibilityRole="text"
          accessibilityLabel={`$${total.toLocaleString('en-US')}`}
          accessibilityLiveRegion="polite"
          style={styles.number}
        >
          <Text style={[styles.digit, styles.dollar, number, { color: color.inkSoft }]}>$</Text>
          {glyphs(total).map(({ key, char }) => (
            <Animated.View key={key} entering={enter} exiting={exit} layout={shift}>
              {/\d/.test(char) ? (
                <Wheel digit={Number(char)} style={number} />
              ) : (
                <Text style={[styles.digit, number]}>{char}</Text>
              )}
            </Animated.View>
          ))}
        </View>
      </View>
      <View style={styles.controls}>
        <StepButton label="Remove seat" onStep={() => step(-1)} disabled={seats <= MIN}>
          <Minus {...icon} />
        </StepButton>
        <View style={styles.seats}>
          <Text style={[styles.seatCount, { color: color.ink, fontFamily: font.sans.family }]}>
            {seats} {seats === 1 ? 'seat' : 'seats'}
          </Text>
          <Text style={[styles.caption, { color: color.inkSoft, fontFamily: font.sans.family }]}>
            ${PRICE} each
          </Text>
        </View>
        <StepButton label="Add seat" onStep={() => step(1)} disabled={seats >= MAX}>
          <Plus {...icon} />
        </StepButton>
      </View>
    </View>
  );
}

export function RollingNumberDemo() {
  return <RollingNumber />;
}

const styles = StyleSheet.create({
  root: { width: '100%', maxWidth: 340, alignItems: 'center', gap: 20 },
  center: { alignItems: 'center' },
  caption: { fontSize: 13, fontVariant: ['tabular-nums'] },
  number: { height: H, flexDirection: 'row', overflow: 'hidden' },
  wheel: { width: DIGIT, height: H, overflow: 'hidden' },
  digit: {
    height: H,
    lineHeight: H,
    fontSize: SIZE,
    fontWeight: '600',
    letterSpacing: -2.6,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  dollar: { paddingRight: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  seats: { width: 104, alignItems: 'center' },
  seatCount: {
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: -0.15,
    fontVariant: ['tabular-nums'],
  },
  step: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
  },
});
