import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Check, Trash2 } from 'lucide-react-native';
import { iconStroke, springs as springTable, toPhysics } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

type State = 'idle' | 'holding' | 'deleted';

const smooth = toPhysics(springTable.smooth);
const enter = FadeIn.springify().stiffness(smooth.stiffness).damping(smooth.damping);
const exit = FadeOut.springify().stiffness(smooth.stiffness).damping(smooth.damping);
const shift = LinearTransition.springify().stiffness(smooth.stiffness).damping(smooth.damping);

function Label({ ink, text }: { ink: string; text: string }) {
  const { font } = useTheme();
  return (
    <View style={styles.label}>
      <Trash2 size={16} color={ink} strokeWidth={iconStroke} />
      <Text style={[styles.text, { color: ink, fontFamily: font.sans.family }]}>{text}</Text>
    </View>
  );
}

export function HoldToDelete({
  label = 'Hold to delete',
  onConfirm,
  holdMs = 1400,
  undoable = true,
  onUndo,
}: {
  label?: string | undefined;
  onConfirm: () => void;
  holdMs?: number | undefined;
  undoable?: boolean | undefined;
  onUndo?: (() => void) | undefined;
}) {
  const { color, font, radius } = useTheme();
  const [state, setStateValue] = useState<State>('idle');
  // Mirrored in a ref so the gesture callbacks, scheduled from the UI thread, read the latest state.
  const current = useRef<State>('idle');
  const setState = (next: State) => {
    current.current = next;
    setStateValue(next);
  };
  const progress = useSharedValue(0);
  const width = useSharedValue(0);
  // The timer, not the fill animation, gates deletion so reduced motion still requires a full hold.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const confirm = () => {
    haptic.success();
    setState('deleted');
    onConfirm();
  };

  const start = () => {
    if (current.current !== 'idle') return;
    setState('holding');
    const remaining = 1 - progress.get();
    progress.set(withTiming(1, { duration: holdMs * remaining, easing: Easing.linear }));
    timer.current = setTimeout(confirm, holdMs * remaining);
  };

  const release = () => {
    if (current.current !== 'holding') return;
    clearTimeout(timer.current);
    cancelAnimation(progress);
    progress.set(withSpring(0, springs.smooth));
    setState('idle');
  };

  const undo = () => {
    progress.set(0);
    setState('idle');
    onUndo?.();
  };

  const hold = Gesture.LongPress()
    .minDuration(0)
    .maxDistance(10_000)
    .onBegin(() => scheduleOnRN(start))
    .onFinalize(() => scheduleOnRN(release));

  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(state === 'holding' ? 0.97 : 1, springs.smooth) }],
  }));
  // A transform clip: the danger layer slides in while its label slides back, so the label holds still.
  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (progress.get() - 1) * width.get() }],
  }));
  const fillLabelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - progress.get()) * width.get() }],
  }));

  return (
    <Animated.View
      layout={shift}
      style={[
        styles.shell,
        { backgroundColor: color.surface, borderColor: color.hair, borderRadius: radius.md },
        shellStyle,
      ]}
    >
      {state === 'deleted' ? (
        <Animated.View
          key="deleted"
          entering={enter}
          exiting={exit}
          style={[styles.deleted, { paddingRight: undoable ? 4 : 20 }]}
        >
          <Check size={16} color={color.ink} strokeWidth={iconStroke} />
          <Text
            style={[
              styles.text,
              undoable && styles.deletedText,
              { color: color.ink, fontFamily: font.sans.family },
            ]}
          >
            Deleted
          </Text>
          {undoable && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Undo delete"
              onPress={undo}
              hitSlop={4}
              style={[styles.undo, { backgroundColor: color.raised, borderRadius: radius.sm }]}
            >
              <Text style={[styles.text, { color: color.ink, fontFamily: font.sans.family }]}>
                Undo
              </Text>
            </Pressable>
          )}
        </Animated.View>
      ) : (
        <GestureDetector gesture={hold}>
          <Animated.View
            key="button"
            exiting={exit}
            accessible
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityHint="Press and hold to confirm"
            accessibilityActions={[{ name: 'longpress' }]}
            onAccessibilityAction={confirm}
            onLayout={(e) => width.set(e.nativeEvent.layout.width)}
          >
            <Label ink={color.ink} text={label} />
            <Animated.View
              pointerEvents="none"
              style={[styles.fill, { backgroundColor: color.danger }, fillStyle]}
            >
              <Animated.View style={fillLabelStyle}>
                <Label ink={color.canvas} text={label} />
              </Animated.View>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      )}
    </Animated.View>
  );
}

export function HoldToDeleteDemo() {
  return <HoldToDelete onConfirm={() => undefined} />;
}

const styles = StyleSheet.create({
  shell: { borderWidth: 1, overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' },
  label: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  text: { fontSize: 14, fontWeight: '500' },
  fill: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  deleted: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 16,
  },
  deletedText: { marginRight: 8 },
  undo: { height: 36, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
});
