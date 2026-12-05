import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeIn,
  ReduceMotion,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  ZoomIn,
} from 'react-native-reanimated';
import { Check, RotateCcw } from 'lucide-react-native';
import { iconStroke, springs as table, tint, toPhysics } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

type Phase = 'entry' | 'verifying' | 'verified';

const CELL = 44;
const GAP = 6;

const smooth = toPhysics(table.smooth);
const snappy = toPhysics(table.snappy);
const layout = LinearTransition.springify()
  .stiffness(smooth.stiffness)
  .damping(smooth.damping)
  .reduceMotion(ReduceMotion.System);
const chipIn = FadeIn.springify()
  .stiffness(smooth.stiffness)
  .damping(smooth.damping)
  .reduceMotion(ReduceMotion.System);
const cellsOut = FadeOut.springify()
  .stiffness(smooth.stiffness)
  .damping(smooth.damping)
  .reduceMotion(ReduceMotion.System);
const captionIn = FadeIn.springify()
  .stiffness(snappy.stiffness)
  .damping(snappy.damping)
  .reduceMotion(ReduceMotion.System);
const digitIn = ZoomIn.springify()
  .stiffness(snappy.stiffness)
  .damping(snappy.damping)
  .reduceMotion(ReduceMotion.System);

export function OtpInput({
  caption = 'Enter the code we sent you',
  length = 6,
  onComplete,
  error,
}: {
  caption?: string | undefined;
  length?: number | undefined;
  onComplete: (code: string) => void | Promise<void>;
  error?: string | undefined;
}) {
  const { color, font, radius } = useTheme();
  const [code, setCode] = useState('');
  const [phase, setPhase] = useState<Phase>('entry');
  const [focused, setFocused] = useState(false);
  const input = useRef<TextInput>(null);
  const caret = useSharedValue(0);
  const ring = useSharedValue(0);

  const active = Math.min(code.length, length - 1);
  const showCaret = focused && phase === 'entry';

  useEffect(() => {
    caret.set(withSpring(active * (CELL + GAP), springs.snappy));
  }, [active, caret]);
  useEffect(() => {
    ring.set(withSpring(showCaret ? 1 : 0, springs.snappy));
  }, [showCaret, ring]);

  const reset = () => {
    setCode('');
    setPhase('entry');
    requestAnimationFrame(() => input.current?.focus());
  };

  const onChange = (raw: string) => {
    const next = raw.replace(/\D/g, '').slice(0, length);
    setCode(next);
    if (next.length !== length) return;
    setPhase('verifying');
    input.current?.blur();
    Promise.resolve(onComplete(next)).then(() => {
      haptic.success();
      setPhase('verified');
    }, reset);
  };

  const showError = phase === 'entry' && !!error;
  const text =
    phase === 'verifying'
      ? 'Verifying…'
      : phase === 'verified'
        ? "You're all set"
        : showError
          ? error
          : caption;

  const caretStyle = useAnimatedStyle(() => ({
    opacity: ring.get(),
    transform: [{ translateX: caret.get() }],
  }));

  const sans = { fontFamily: font.sans.family };

  return (
    <View style={styles.root}>
      <Animated.Text
        key={showError ? `error:${error}` : phase}
        entering={captionIn}
        accessibilityRole={showError ? 'alert' : undefined}
        style={[styles.caption, sans, { color: showError ? color.danger : color.inkSoft }]}
      >
        {text}
      </Animated.Text>
      {phase === 'verified' ? (
        <Animated.View
          key="done"
          entering={chipIn}
          layout={layout}
          style={[styles.chip, { backgroundColor: color.accent, borderRadius: radius.lg }]}
        >
          <Check size={18} strokeWidth={iconStroke} color={color.accentInk} />
          <Text style={[styles.chipText, sans, { color: color.accentInk }]}>Verified</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset code"
            onPress={reset}
            hitSlop={4}
            style={styles.reset}
          >
            <RotateCcw size={14} strokeWidth={iconStroke} color={tint(color.accentInk, 0.7)} />
          </Pressable>
        </Animated.View>
      ) : (
        <Animated.View
          key="cells"
          exiting={cellsOut}
          layout={layout}
          style={[styles.tray, { backgroundColor: color.surface, borderRadius: radius.lg }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`One-time code, ${code.length} of ${length} digits`}
            onPress={() => input.current?.focus()}
            disabled={phase !== 'entry'}
            style={styles.cells}
          >
            {Array.from({ length }, (_, i) => (
              <View
                key={i}
                style={[styles.cell, { backgroundColor: color.raised, borderRadius: radius.md }]}
              >
                {code[i] !== undefined && (
                  <Digit key={code[i]} value={code[i]} dim={phase === 'verifying'} />
                )}
              </View>
            ))}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.caret,
                { borderColor: color.accent, borderRadius: radius.md },
                caretStyle,
              ]}
            />
          </Pressable>
          <TextInput
            ref={input}
            value={code}
            onChangeText={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            editable={phase === 'entry'}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={length}
            caretHidden
            accessibilityLabel="One-time code"
            style={styles.hidden}
          />
        </Animated.View>
      )}
    </View>
  );
}

function Digit({ value, dim }: { value: string; dim: boolean }) {
  const { color, font } = useTheme();
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.set(withSpring(dim ? 0.45 : 1, springs.snappy));
  }, [dim, opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.Text
      entering={digitIn}
      style={[styles.digit, { color: color.ink, fontFamily: font.mono.family }, style]}
    >
      {value}
    </Animated.Text>
  );
}

export function OtpInputDemo() {
  return (
    <OtpInput
      caption="Enter the code sent to ••• 4821"
      onComplete={() => new Promise((resolve) => setTimeout(resolve, 600))}
    />
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 16 },
  caption: { fontSize: 14 },
  tray: { padding: 6, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' },
  cells: { flexDirection: 'row', gap: GAP },
  cell: { width: CELL, height: 52, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 20, fontVariant: ['tabular-nums'] },
  caret: { position: 'absolute', top: 0, left: 0, width: CELL, height: 52, borderWidth: 1.5 },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  chip: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 16,
    paddingRight: 4,
  },
  chipText: { fontSize: 14, fontWeight: '500' },
  reset: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
