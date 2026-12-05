import { Fragment, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import {
  BookOpen,
  Inbox,
  LayoutGrid,
  Link2,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  UserPlus,
  type LucideIcon,
} from 'lucide-react-native';
import { iconStroke, tint } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

type Item = { label: string; icon: LucideIcon };

const groups: { heading: string; items: Item[] }[] = [
  {
    heading: 'Navigation',
    items: [
      { label: 'Go to Dashboard', icon: LayoutGrid },
      { label: 'Go to Inbox', icon: Inbox },
      { label: 'Go to Settings', icon: Settings },
      { label: 'Search docs', icon: BookOpen },
    ],
  },
  {
    heading: 'Actions',
    items: [
      { label: 'New issue', icon: Plus },
      { label: 'Invite teammate', icon: UserPlus },
      { label: 'Copy link', icon: Link2 },
      { label: 'Toggle theme', icon: Moon },
      { label: 'Log out', icon: LogOut },
    ],
  },
];

const ROW = 44;

function Sheet({ onRun, onClose }: { onRun: (label: string) => void; onClose: () => void }) {
  const { color, font, radius } = useTheme();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  const shown = useSharedValue(0);
  const glide = useSharedValue(-1);

  const q = query.trim().toLowerCase();
  const visible = groups
    .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) }))
    .filter((g) => g.items.length > 0);
  const flat = visible.flatMap((g) => g.items);
  const current = flat[Math.min(selected, flat.length - 1)];
  const target = current ? offsets[current.label] : undefined;

  useEffect(() => {
    shown.set(withSpring(1, springs.smooth));
  }, [shown]);
  useEffect(() => {
    if (target === undefined) return;
    glide.set(glide.get() < 0 ? target : withSpring(target, springs.snappy));
  }, [target, glide]);

  const close = (label: string | null) => {
    haptic.commit();
    if (label) onRun(label);
    shown.set(
      withSpring(0, springs.smooth, (done) => {
        if (done) scheduleOnRN(onClose);
      }),
    );
  };

  const scrim = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const panel = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * 24 }, { scale: 0.98 + shown.get() * 0.02 }],
  }));
  const highlight = useAnimatedStyle(() => ({
    opacity: glide.get() < 0 ? 0 : 1,
    transform: [{ translateY: glide.get() }],
  }));

  const sans = { fontFamily: font.sans.family };

  return (
    <View style={styles.sheet}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { backgroundColor: tint(color.canvas, 0.6) }, scrim]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close command palette"
          style={styles.fill}
          onPress={() => close(null)}
        />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        style={[
          styles.panel,
          { backgroundColor: color.surface, borderColor: color.hair, borderRadius: radius.lg },
          panel,
        ]}
      >
        <View style={[styles.field, { borderBottomColor: color.hair }]}>
          <Search size={18} strokeWidth={iconStroke} color={color.inkSoft} />
          <TextInput
            autoFocus
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setSelected(0);
            }}
            onKeyPress={({ nativeEvent: { key } }) => {
              if (key === 'ArrowDown') setSelected((s) => Math.min(s + 1, flat.length - 1));
              else if (key === 'ArrowUp') setSelected((s) => Math.max(s - 1, 0));
              else if (key === 'Escape') close(null);
            }}
            onSubmitEditing={() => current && close(current.label)}
            placeholder="Type a command or search…"
            placeholderTextColor={color.inkSoft}
            returnKeyType="go"
            autoCorrect={false}
            accessibilityLabel="Search commands"
            style={[styles.input, sans, { color: color.ink }]}
          />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" style={styles.list}>
          <View style={styles.listInner}>
            <Animated.View
              pointerEvents="none"
              style={[
                styles.highlight,
                { backgroundColor: color.raised, borderRadius: radius.md },
                highlight,
              ]}
            />
            {flat.length === 0 && (
              <Text style={[styles.empty, sans, { color: color.inkSoft }]}>No results.</Text>
            )}
            {visible.map((g) => (
              <Fragment key={g.heading}>
                <Text style={[styles.heading, sans, { color: color.inkSoft }]}>{g.heading}</Text>
                {g.items.map(({ label, icon: Icon }) => {
                  const on = label === current?.label;
                  return (
                    <Pressable
                      key={label}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      onLayout={(e) => {
                        const y = e.nativeEvent.layout.y;
                        setOffsets((o) => (o[label] === y ? o : { ...o, [label]: y }));
                      }}
                      onPressIn={() => setSelected(flat.findIndex((i) => i.label === label))}
                      onPress={() => close(label)}
                      style={styles.row}
                    >
                      <Icon
                        size={18}
                        strokeWidth={iconStroke}
                        color={on ? color.ink : color.inkSoft}
                      />
                      <Text style={[styles.label, sans, { color: color.ink }]}>{label}</Text>
                    </Pressable>
                  );
                })}
              </Fragment>
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export function CommandPalette({ onRun }: { onRun?: (label: string) => void }) {
  const { color, font, radius } = useTheme();
  const [open, setOpen] = useState(false);
  const [ran, setRan] = useState('');
  const note = useSharedValue(0);

  const run = (label: string) => {
    setRan(label);
    onRun?.(label);
    note.set(
      withSequence(withSpring(1, springs.smooth), withDelay(1600, withSpring(0, springs.smooth))),
    );
  };

  const noteStyle = useAnimatedStyle(() => ({
    opacity: note.get(),
    transform: [{ translateY: (1 - note.get()) * -4 }],
  }));

  return (
    <View style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search commands"
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          { backgroundColor: color.surface, borderColor: color.hair, borderRadius: radius.md },
        ]}
      >
        <Search size={18} strokeWidth={iconStroke} color={color.inkSoft} />
        <Text style={[styles.triggerText, { color: color.inkSoft, fontFamily: font.sans.family }]}>
          Search commands…
        </Text>
      </Pressable>
      <Animated.Text
        accessibilityLiveRegion="polite"
        style={[styles.note, { color: color.inkSoft, fontFamily: font.sans.family }, noteStyle]}
      >
        {ran ? `Ran: ${ran}` : ' '}
      </Animated.Text>
      <Modal
        transparent
        visible={open}
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}
      >
        {open && <Sheet onRun={run} onClose={() => setOpen(false)} />}
      </Modal>
    </View>
  );
}

export const CommandPaletteDemo = () => <CommandPalette />;

const styles = StyleSheet.create({
  root: { width: '100%', maxWidth: 288, alignItems: 'stretch', gap: 10 },
  fill: { flex: 1 },
  trigger: {
    height: ROW,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
  },
  triggerText: { fontSize: 14, flex: 1 },
  note: { fontSize: 13, textAlign: 'center' },
  // ponytail: a fixed top inset clears the status bar and island; read safe-area insets if a host app needs exact placement.
  sheet: { flex: 1, alignItems: 'center', paddingTop: 64, paddingHorizontal: 12 },
  panel: {
    width: '100%',
    maxWidth: 560,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
  },
  field: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  input: { flex: 1, height: '100%', fontSize: 15, outlineStyle: 'solid', outlineWidth: 0 },
  list: { maxHeight: 360 },
  listInner: { padding: 8 },
  highlight: { position: 'absolute', top: 0, left: 8, right: 8, height: ROW },
  heading: { fontSize: 12, paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10 },
  label: { fontSize: 14, flex: 1 },
  empty: { fontSize: 14, textAlign: 'center', paddingVertical: 32 },
});
