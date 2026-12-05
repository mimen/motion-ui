import { useEffect, useId, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { RotateCcw } from 'lucide-react-native';
import {
  iconStroke,
  networkBrand as brand,
  networkChrome,
  networkDemo,
  networkMedals,
} from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type PodiumRow = { rank: number; name: string; value: string };

/** Rank 3 lands first and the leader last, so the order of arrival is the reveal. */
const STAGGER = 160;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

const shortName = (name: string) => {
  const parts = name.split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]?.charAt(0)}.` : name;
};

/** The network avatar: initials on the danube-to-cardinal disc. The disc is identity art, not chrome. */
function Avatar({ name, size }: { name: string; size: number }) {
  const { font } = useTheme();
  const id = `av${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.6">
            <Stop offset="0" stopColor={brand.danube} />
            <Stop offset="1" stopColor={brand.cardinal} />
          </LinearGradient>
        </Defs>
        <Rect width={size} height={size} rx={size / 2} fill={`url(#${id})`} />
      </Svg>
      <View style={styles.initials}>
        <Text
          style={{
            color: brand.white,
            fontFamily: font.sans.family,
            fontWeight: '700',
            fontSize: size * 0.36,
          }}
        >
          {initials(name)}
        </Text>
      </View>
    </View>
  );
}

function Step({ row, order, run }: { row: PodiumRow; order: number; run: number }) {
  const theme = useTheme();
  const { color, font, radius } = theme;
  const chrome = networkChrome(theme);
  const lead = row.rank === 1;
  const medal = networkMedals[row.rank - 1] ?? color.inkSoft;
  const rise = useSharedValue(0);

  useEffect(() => {
    rise.set(0);
    rise.set(withDelay(order * STAGGER, withSpring(1, springs.smooth)));
  }, [run, order, rise]);

  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, rise.get() * 1.6),
    transform: [{ translateY: (1 - rise.get()) * 48 }],
  }));

  return (
    <Animated.View
      role="listitem"
      accessibilityLabel={`Rank ${row.rank}, ${row.name}, ${row.value}`}
      style={[
        styles.step,
        {
          borderRadius: radius.md + 2,
          paddingVertical: lead ? 20 : 14,
          backgroundColor: lead ? chrome.lead : color.surface,
          borderColor: lead ? chrome.leadEdge : color.hair,
        },
        style,
      ]}
    >
      {chrome.medalAsDisc ? (
        <View style={[styles.disc, { backgroundColor: medal }]}>
          <Text style={[styles.discText, { fontFamily: font.display.family, color: brand.ink }]}>
            {row.rank}
          </Text>
        </View>
      ) : (
        <Text style={[styles.rank, { color: medal, fontFamily: font.display.family }]}>
          {row.rank}
        </Text>
      )}
      <Avatar name={row.name} size={lead ? 48 : 40} />
      <Text
        numberOfLines={1}
        style={[
          styles.name,
          { color: color.ink, fontFamily: font.sans.family, fontSize: lead ? 13 : 12 },
        ]}
      >
        {lead ? row.name : shortName(row.name)}
      </Text>
      <Text
        numberOfLines={1}
        style={[
          styles.value,
          { color: color.ink, fontFamily: font.sans.family, fontSize: lead ? 17 : 15 },
        ]}
      >
        {row.value}
      </Text>
    </Animated.View>
  );
}

/** The top three, leader raised in the middle, rising in reverse rank order whenever `run` changes. */
export function Podium({ rows, run = 0 }: { rows: readonly PodiumRow[]; run?: number }) {
  const [first, second, third] = rows;
  if (!first) return null;
  const ordered = second && third ? [second, first, third] : rows.slice(0, 3);
  return (
    <View role="list" style={styles.podium}>
      {ordered.map((row) => (
        <Step key={row.rank} row={row} order={3 - row.rank} run={run} />
      ))}
    </View>
  );
}

export function PodiumDemo() {
  const { color, font, radius } = useTheme();
  const [run, setRun] = useState(0);
  return (
    <View style={styles.demo}>
      <Podium rows={networkDemo.board} run={run} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Replay"
        onPress={() => setRun((n) => n + 1)}
        style={({ pressed }) => [
          styles.replay,
          { borderColor: color.hair, borderRadius: radius.pill, opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <RotateCcw size={14} color={color.inkSoft} strokeWidth={iconStroke} />
        <Text style={{ color: color.inkSoft, fontFamily: font.sans.family, fontSize: 13 }}>
          Replay
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { width: '100%', maxWidth: 340, gap: 18, alignItems: 'center' },
  podium: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%' },
  step: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    borderCurve: 'continuous',
  },
  rank: { fontSize: 13 },
  disc: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  discText: { fontSize: 11 },
  initials: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '700', marginTop: 2 },
  value: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  replay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
});
