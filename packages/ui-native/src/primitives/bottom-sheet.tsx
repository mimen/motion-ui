import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Clock, DoorOpen, Ticket } from 'lucide-react-native';
import { iconStroke } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

const DISMISS_AT = 0.35;
const FLING = 800;
const STRETCH = 40;

export function BottomSheet({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string | undefined;
}) {
  const { color, radius, font } = useTheme();
  const window = useWindowDimensions();
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  const y = useSharedValue(window.height);
  const height = useSharedValue(0);
  const start = useSharedValue(0);

  useEffect(() => {
    if (open) {
      if (height.get() > 0) y.set(withSpring(0, springs.smooth));
      return;
    }
    const unmount = () => {
      height.set(0);
      setMounted(false);
    };
    if (height.get() === 0) return unmount();
    y.set(
      withSpring(height.get(), springs.smooth, (finished) => {
        if (finished) scheduleOnRN(unmount);
      }),
    );
  }, [open, height, y]);

  const runOff = (velocity = 0) => {
    'worklet';
    y.set(
      withSpring(height.get(), { ...springs.smooth, velocity }, (finished) => {
        if (finished) scheduleOnRN(onClose);
      }),
    );
  };
  const close = () => {
    haptic.commit();
    runOff();
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      cancelAnimation(y);
      start.set(y.get());
    })
    .onUpdate((e) => {
      const next = start.get() + e.translationY;
      y.set(next < 0 ? next / (1 - next / STRETCH) : next);
    })
    .onEnd((e) => {
      if (y.get() > height.get() * DISMISS_AT || e.velocityY > FLING) {
        scheduleOnRN(haptic.commit);
        runOff(e.velocityY);
      } else {
        y.set(withSpring(0, springs.snappy));
      }
    });

  const scrimStyle = useAnimatedStyle(() => ({
    opacity:
      height.get() > 0 ? interpolate(y.get(), [0, height.get()], [1, 0], Extrapolation.CLAMP) : 0,
  }));
  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      statusBarTranslucent
      onRequestClose={close}
    >
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[styles.scrim, scrimStyle]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={close}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Animated.View
          role="dialog"
          aria-modal
          accessibilityViewIsModal
          accessibilityLabel={title}
          onLayout={(e) => {
            const measured = e.nativeEvent.layout.height;
            const first = height.get() === 0;
            height.set(measured);
            if (first && open) {
              y.set(measured);
              y.set(withSpring(0, springs.smooth));
            }
          }}
          style={[
            styles.panel,
            {
              maxHeight: window.height * 0.72,
              backgroundColor: color.surface,
              borderTopLeftRadius: radius.lg,
              borderTopRightRadius: radius.lg,
              borderTopColor: color.hair,
            },
            panelStyle,
          ]}
        >
          <GestureDetector gesture={pan}>
            <View style={styles.header}>
              <View style={[styles.grabber, { backgroundColor: color.inkFaint }]} />
              {title ? (
                <Text
                  accessibilityRole="header"
                  style={[styles.title, { color: color.ink, fontFamily: font.display.family }]}
                >
                  {title}
                </Text>
              ) : null}
            </View>
          </GestureDetector>
          <View style={styles.body}>{children}</View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const details = [
  { icon: DoorOpen, label: 'Doors', value: '9:00 PM' },
  { icon: Clock, label: 'Set times', value: 'Posted at 6 PM' },
  { icon: Ticket, label: 'Guest list', value: '2 spots left' },
] as const;

export function DrawerDemo() {
  const { color, font, radius } = useTheme();
  const [open, setOpen] = useState(false);
  const text = { color: color.ink, fontFamily: font.sans.family };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={[styles.button, { backgroundColor: color.accent, borderRadius: radius.pill }]}
      >
        <Text
          style={[styles.buttonLabel, { color: color.accentInk, fontFamily: font.sans.family }]}
        >
          Open drawer
        </Text>
      </Pressable>
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Sunday Service">
        <Text style={[styles.lede, { color: color.inkSoft, fontFamily: font.sans.family }]}>
          Warehouse 9, Barrio Logan. Bring ID, the door is 21+.
        </Text>
        {details.map(({ icon: Icon, label, value }) => (
          <View key={label} style={[styles.detail, { borderBottomColor: color.hair }]}>
            <Icon size={18} color={color.inkSoft} strokeWidth={iconStroke} />
            <Text style={[styles.detailLabel, text]}>{label}</Text>
            <Text
              style={[styles.detailValue, { color: color.inkSoft, fontFamily: font.sans.family }]}
            >
              {value}
            </Text>
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          onPress={() => setOpen(false)}
          style={[
            styles.button,
            styles.done,
            { backgroundColor: color.accent, borderRadius: radius.pill },
          ]}
        >
          <Text
            style={[styles.buttonLabel, { color: color.accentInk, fontFamily: font.sans.family }]}
          >
            Done
          </Text>
        </Pressable>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.45)' },
  panel: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  header: { minHeight: 44, alignItems: 'center', paddingTop: 10, paddingBottom: 8, gap: 12 },
  grabber: { width: 40, height: 4, borderRadius: 2 },
  title: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  body: { flexShrink: 1, paddingHorizontal: 20, paddingBottom: 34 },
  lede: { fontSize: 14, lineHeight: 20, marginBottom: 8, textAlign: 'center' },
  detail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  detailLabel: { flex: 1, fontSize: 15 },
  detailValue: { fontSize: 15 },
  button: { minHeight: 44, paddingHorizontal: 22, alignItems: 'center', justifyContent: 'center' },
  buttonLabel: { fontSize: 15, fontWeight: '600' },
  done: { marginTop: 20 },
});
