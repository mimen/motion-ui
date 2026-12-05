import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { Activity, LayoutGrid, Settings2 } from 'lucide-react-native';
import { iconStroke, springs as springTable, toPhysics } from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';

const tabs = [
  {
    id: 'overview',
    label: 'Overview',
    icon: LayoutGrid,
    stat: '12',
    unit: 'projects',
    note: '3 deployed today',
  },
  {
    id: 'activity',
    label: 'Activity',
    icon: Activity,
    stat: '248',
    unit: 'events',
    note: 'Last one 4 min ago',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings2,
    stat: '5',
    unit: 'members',
    note: '2 pending invites',
  },
] as const;

type TabId = (typeof tabs)[number]['id'];

const PAD = 4;
const smooth = toPhysics(springTable.smooth);
const enter = FadeInDown.withInitialValues({ opacity: 0, transform: [{ translateY: 6 }] })
  .springify()
  .stiffness(smooth.stiffness)
  .damping(smooth.damping);
const exit = FadeOutUp.springify().stiffness(smooth.stiffness).damping(smooth.damping);

export function LiquidTabs() {
  const { color, font, radius } = useTheme();
  const [value, setValue] = useState<TabId>('overview');
  const [layouts, setLayouts] = useState<Partial<Record<TabId, LayoutRectangle>>>({});
  const [listWidth, setListWidth] = useState(0);
  const previous = useRef(0);
  const left = useSharedValue(-1);
  const right = useSharedValue(-1);

  const active = layouts[value];
  useEffect(() => {
    if (!active || !listWidth) return;
    const l = active.x;
    const r = listWidth - active.x - active.width;
    const index = tabs.findIndex((t) => t.id === value);
    const goingRight = index > previous.current;
    previous.current = index;
    if (left.get() < 0) {
      left.set(l);
      right.set(r);
      return;
    }
    // The edge facing the direction of travel leads on the stiffer spring.
    left.set(withSpring(l, goingRight ? springs.lazy : springs.snappy));
    right.set(withSpring(r, goingRight ? springs.snappy : springs.lazy));
  }, [active, listWidth, value, left, right]);

  const indicatorStyle = useAnimatedStyle(() => ({
    left: left.get(),
    right: right.get(),
    opacity: left.get() < 0 ? 0 : 1,
  }));

  const tab = tabs.find((t) => t.id === value) ?? tabs[0];

  return (
    <View style={styles.root}>
      <View
        accessibilityRole="tablist"
        onLayout={(e) => setListWidth(e.nativeEvent.layout.width)}
        style={[styles.list, { backgroundColor: color.surface, borderRadius: radius.pill }]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            { backgroundColor: color.ink, borderRadius: radius.pill },
            indicatorStyle,
          ]}
        />
        {tabs.map(({ id, label, icon: Icon }) => {
          const selected = id === value;
          const ink = selected ? color.surface : color.inkSoft;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onLayout={(e) => {
                const layout = e.nativeEvent.layout;
                setLayouts((prev) => ({ ...prev, [id]: layout }));
              }}
              onPress={() => {
                if (selected) return;
                haptic.tick();
                setValue(id);
              }}
              style={styles.tab}
            >
              <Icon size={16} color={ink} strokeWidth={iconStroke} />
              <Text style={[styles.tabLabel, { color: ink, fontFamily: font.sans.family }]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.panel, { backgroundColor: color.surface, borderRadius: radius.lg }]}>
        <Animated.View key={tab.id} entering={enter} exiting={exit} style={styles.content}>
          <Text style={[styles.caption, { color: color.inkSoft, fontFamily: font.sans.family }]}>
            {tab.label}
          </Text>
          <View style={styles.statRow}>
            <Text style={[styles.stat, { color: color.ink, fontFamily: font.sans.family }]}>
              {tab.stat}
            </Text>
            <Text style={[styles.unit, { color: color.inkSoft, fontFamily: font.sans.family }]}>
              {tab.unit}
            </Text>
          </View>
          <View style={styles.noteRow}>
            <View style={[styles.dot, { backgroundColor: color.accent }]} />
            <Text style={[styles.note, { color: color.ink, fontFamily: font.sans.family }]}>
              {tab.note}
            </Text>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

export function LiquidTabsDemo() {
  return <LiquidTabs />;
}

const styles = StyleSheet.create({
  root: { width: '100%', maxWidth: 340, gap: 8 },
  list: { flexDirection: 'row', padding: PAD, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' },
  indicator: { position: 'absolute', top: PAD, bottom: PAD },
  tab: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabLabel: { fontSize: 14, fontWeight: '500', letterSpacing: -0.14 },
  panel: { height: 108, overflow: 'hidden', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' },
  content: { ...StyleSheet.absoluteFill, padding: 16 },
  caption: { fontSize: 13 },
  statRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 },
  stat: { fontSize: 34, lineHeight: 38, fontWeight: '600', letterSpacing: -1.36 },
  unit: { fontSize: 14 },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  note: { fontSize: 13 },
});
