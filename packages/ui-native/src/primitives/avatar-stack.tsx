import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { tint } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

const SIZE = 44;
const OVERLAP = 10;
const SPREAD = 22;
const STAGGER = 35;

function Avatar({
  initials,
  index,
  count,
  open,
  opacity,
}: {
  initials: string;
  index: number;
  count: number;
  open: boolean;
  opacity: number;
}) {
  const { color, font } = useTheme();
  const x = useSharedValue(0);

  useEffect(() => {
    x.set(
      withDelay(
        index * STAGGER,
        withSpring(open ? (index - (count - 1) / 2) * SPREAD : 0, springs.smooth),
      ),
    );
  }, [open, index, count, x]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  return (
    <Animated.View
      style={[
        styles.avatar,
        {
          marginLeft: index === 0 ? 0 : -OVERLAP,
          backgroundColor: color.surface,
          borderColor: color.surface,
        },
        style,
      ]}
    >
      <View style={[styles.face, { backgroundColor: tint(color.accent, opacity) }]}>
        <Text style={[styles.initials, { color: color.ink, fontFamily: font.sans.family }]}>
          {initials}
        </Text>
      </View>
    </Animated.View>
  );
}

export function AvatarStack({
  people,
  extra,
  label,
}: {
  people: readonly string[];
  extra: number;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const initials = people.map((name) =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2),
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${people.join(', ')} and ${extra} more`}
      accessibilityState={{ expanded: open }}
      onPress={() => setOpen((o) => !o)}
      style={styles.stack}
    >
      {initials.map((i, index) => (
        <Avatar
          key={people[index]}
          initials={i}
          index={index}
          count={initials.length + 1}
          open={open}
          opacity={0.14 + 0.06 * index}
        />
      ))}
      <Avatar
        initials={`+${extra}`}
        index={initials.length}
        count={initials.length + 1}
        open={open}
        opacity={0.06}
      />
    </Pressable>
  );
}

export function AvatarStackDemo() {
  const { color, font } = useTheme();
  return (
    <View style={styles.demo}>
      <AvatarStack
        people={['Button Larkspur', 'Sprout Wimbleton', 'Toffee Quibble', 'Nutmeg Puddleby']}
        extra={12}
        label="Going"
      />
      <Text style={[styles.caption, { color: color.inkSoft, fontFamily: font.sans.family }]}>
        16 friends going
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flexDirection: 'row', minHeight: 44 },
  avatar: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 2 },
  face: { flex: 1, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 13, fontWeight: '600' },
  demo: { alignItems: 'center', gap: 14 },
  caption: { fontSize: 13 },
});
