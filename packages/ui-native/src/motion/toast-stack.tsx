import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  FadeOut,
  ReduceMotion,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Bell, CreditCard, MessageSquare, Rocket, UserCheck } from 'lucide-react-native';
import { iconStroke, springs as table, tint, toPhysics } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

const HEIGHT = 56;
const GAP = 8;
// ponytail: the stage fits three expanded toasts, so older ones drop off rather than scroll.
const MAX = 3;
const THROW = 90;
const FLING = 500;

const smooth = toPhysics(table.smooth);
const dropOff = FadeOut.springify()
  .stiffness(smooth.stiffness)
  .damping(smooth.damping)
  .reduceMotion(ReduceMotion.System);

export type ToastInput = {
  title: string;
  body?: string | undefined;
  icon?: ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | undefined;
};
type Toast = ToastInput & { id: number };

export function createToaster() {
  let toasts: readonly Toast[] = [];
  let nextId = 0;
  const listeners = new Set<() => void>();
  const set = (next: readonly Toast[]) => {
    toasts = next;
    listeners.forEach((l) => l());
  };
  return {
    toast(input: ToastInput): number {
      const id = nextId++;
      set([{ ...input, id }, ...toasts].slice(0, MAX));
      return id;
    },
    dismiss(id: number): void {
      set(toasts.filter((t) => t.id !== id));
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => toasts,
  };
}

export type Toaster = ReturnType<typeof createToaster>;

function pose(index: number, expanded: boolean) {
  return expanded
    ? { y: -index * (HEIGHT + GAP), scale: 1, opacity: 1 }
    : { y: -index * 10, scale: 1 - index * 0.06, opacity: 1 - index * 0.15 };
}

export function ToastStack({ toaster }: { toaster: Toaster }) {
  const toasts = useSyncExternalStore(toaster.subscribe, toaster.getSnapshot);
  // Toasts already queued on mount are just there; only later ones rise in.
  const [mounted] = useState(() => new Set(toasts.map((t) => t.id)));
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.stack}>
      {toasts.map((t, i) => (
        <ToastCard
          key={t.id}
          toast={t}
          index={i}
          count={toasts.length}
          expanded={expanded}
          enter={!mounted.has(t.id)}
          onTap={() => setExpanded((x) => !x)}
          onDismiss={() => toaster.dismiss(t.id)}
        />
      ))}
    </View>
  );
}

function ToastCard({
  toast,
  index,
  count,
  expanded,
  enter,
  onTap,
  onDismiss,
}: {
  toast: Toast;
  index: number;
  count: number;
  expanded: boolean;
  enter: boolean;
  onTap: () => void;
  onDismiss: () => void;
}) {
  const { color, font, radius } = useTheme();
  const start = enter ? { y: 40, scale: 0.9, opacity: 0 } : pose(index, expanded);
  const y = useSharedValue(start.y);
  const scale = useSharedValue(start.scale);
  const opacity = useSharedValue(start.opacity);
  const content = useSharedValue(expanded || index === 0 ? 1 : 0);
  const x = useSharedValue(0);

  useEffect(() => {
    const target = pose(index, expanded);
    y.set(withSpring(target.y, springs.smooth));
    scale.set(withSpring(target.scale, springs.smooth));
    opacity.set(withSpring(target.opacity, springs.smooth));
    content.set(withSpring(expanded || index === 0 ? 1 : 0, springs.smooth));
  }, [index, expanded, y, scale, opacity, content]);

  const pan = Gesture.Pan()
    .activeOffsetX([-8, 8])
    .failOffsetY([-10, 10])
    .onUpdate((e) => x.set(e.translationX))
    .onEnd((e) => {
      if (Math.abs(e.translationX) > THROW || Math.abs(e.velocityX) > FLING) {
        const dir = Math.sign(e.translationX || e.velocityX);
        scheduleOnRN(haptic.commit);
        x.set(
          withSpring(dir * 360, springs.smooth, (done) => {
            if (done) scheduleOnRN(onDismiss);
          }),
        );
      } else x.set(withSpring(0, springs.snappy));
    });
  const tap = Gesture.Tap().onEnd(() => scheduleOnRN(onTap));

  const poseStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: y.get() }, { scale: scale.get() }],
  }));
  const swipeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(x.get()), [0, 160], [1, 0], 'clamp'),
    transform: [{ translateX: x.get() }],
  }));
  const contentStyle = useAnimatedStyle(() => ({ opacity: content.get() }));

  const { icon: Icon, title, body } = toast;
  const ink = color.surface;

  return (
    <Animated.View exiting={dropOff} style={[styles.slot, { zIndex: count - index }]}>
      <Animated.View style={[styles.origin, poseStyle]}>
        <GestureDetector gesture={Gesture.Race(pan, tap)}>
          <Animated.View
            accessible
            accessibilityRole="button"
            accessibilityLabel={body ? `${title}. ${body}` : title}
            accessibilityHint={expanded ? 'Collapses the stack' : 'Expands the stack'}
            accessibilityActions={[{ name: 'activate' }, { name: 'dismiss', label: 'Dismiss' }]}
            onAccessibilityAction={(e) =>
              e.nativeEvent.actionName === 'dismiss' ? onDismiss() : onTap()
            }
            style={[
              styles.toast,
              { backgroundColor: color.ink, borderRadius: radius.lg, paddingLeft: Icon ? 10 : 16 },
              swipeStyle,
            ]}
          >
            <Animated.View style={[styles.row, contentStyle]}>
              {Icon && (
                <View
                  style={[
                    styles.well,
                    { backgroundColor: tint(ink, 0.1), borderRadius: radius.sm },
                  ]}
                >
                  <Icon size={18} strokeWidth={iconStroke} color={ink} />
                </View>
              )}
              <View style={styles.text}>
                <Text
                  numberOfLines={1}
                  style={[styles.title, { color: ink, fontFamily: font.sans.family }]}
                >
                  {title}
                </Text>
                {body && (
                  <Text
                    numberOfLines={1}
                    style={[styles.body, { color: tint(ink, 0.6), fontFamily: font.sans.family }]}
                  >
                    {body}
                  </Text>
                )}
              </View>
              <Text style={[styles.time, { color: tint(ink, 0.45), fontFamily: font.sans.family }]}>
                now
              </Text>
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </Animated.View>
  );
}

const samples: readonly [ToastInput, ...ToastInput[]] = [
  { icon: Rocket, title: 'Deploy finished', body: 'motion-ui is live on Pages' },
  { icon: MessageSquare, title: 'New comment', body: 'Juniper replied to your thread' },
  { icon: CreditCard, title: 'Payment received', body: '$240.00 from Northwind' },
  { icon: UserCheck, title: 'Invite accepted', body: 'Pebble joined the workspace' },
  { icon: Bell, title: 'Reminder', body: 'Design review in 10 minutes' },
];

export function ToastStackDemo() {
  const { color, font } = useTheme();
  const sent = useRef(3);
  const [toaster] = useState(() => {
    const t = createToaster();
    samples.slice(0, 3).forEach((s) => t.toast(s));
    return t;
  });

  return (
    <View style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send a notification"
        onPress={() => toaster.toast(samples[sent.current++ % samples.length] ?? samples[0])}
        hitSlop={4}
        style={({ pressed }) => [
          styles.notify,
          { backgroundColor: color.ink },
          pressed && styles.pressed,
        ]}
      >
        <Bell size={16} strokeWidth={iconStroke} color={color.surface} />
        <Text style={[styles.notifyText, { color: color.surface, fontFamily: font.sans.family }]}>
          Notify
        </Text>
      </Pressable>
      <View style={styles.dock}>
        <ToastStack toaster={toaster} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', height: '100%', alignItems: 'center' },
  notify: {
    position: 'absolute',
    top: 16,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  pressed: { transform: [{ scale: 0.97 }] },
  notifyText: { fontSize: 14, fontWeight: '500' },
  dock: { position: 'absolute', bottom: 16, left: 0, right: 0, alignItems: 'center' },
  stack: { width: '100%', maxWidth: 320, height: HEIGHT },
  slot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  origin: { transformOrigin: 'top' },
  toast: {
    height: HEIGHT,
    justifyContent: 'center',
    paddingRight: 16,
    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  well: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, fontWeight: '500' },
  body: { fontSize: 13 },
  time: { fontSize: 12 },
});
