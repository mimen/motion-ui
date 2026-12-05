import { useId, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import {
  networkBrand as brand,
  networkDemo,
  networkEventArt,
  tint,
  type ArtPair,
} from '@motion-ui/tokens';
import { useReducedMotion } from '../motion-preference';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type EventCardData = {
  key: string;
  title: string;
  date: string;
  venue: string;
  status: string;
};

const TILE_W = 156;
const GAP = 12;
/** How far the art lags the tile, as a fraction of scroll travel. */
const DEPTH = 0.35;
/** The art overhangs each side by this much so the drift never shows an edge. */
const OVERHANG = TILE_W * DEPTH;

const artFor = (key: string): ArtPair =>
  key in networkEventArt
    ? networkEventArt[key as keyof typeof networkEventArt]
    : networkEventArt.veil;

/** The brand pair as a poster: a diagonal wash with contour rings, so the drift has something to show. */
function Art({ pair }: { pair: ArtPair }) {
  const id = `ev${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={pair[0]} />
          <Stop offset="1" stopColor={pair[1]} />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill={`url(#${id})`} />
      {Array.from({ length: 12 }, (_, i) => (i + 1) * 6).map((r) => (
        <Circle
          key={r}
          cx={72}
          cy={26}
          r={r}
          stroke={tint(brand.paper, 0.14)}
          strokeWidth={0.5}
          fill="none"
        />
      ))}
      <Circle cx={72} cy={26} r={9} fill={tint(brand.paper, 0.85)} />
    </Svg>
  );
}

/** A mouse click focuses a web element too; only keyboard focus should draw the ring. */
const keyboardFocus = (target: unknown) =>
  Platform.OS !== 'web' || (target instanceof Element && target.matches(':focus-visible'));

/**
 * One poster tile. `scroll` and `index` place it on the rail; without them the art sits still.
 * With `onPress` the tile is a button; without it, a plain labelled view.
 */
export function EventCard({
  event,
  scroll,
  index = 0,
  onPress,
}: {
  event: EventCardData;
  scroll?: SharedValue<number> | undefined;
  index?: number | undefined;
  onPress?: ((event: EventCardData) => void) | undefined;
}) {
  const { color, font, radius } = useTheme();
  const [focused, setFocused] = useState(false);
  const pressed = useSharedValue(0);
  const lift = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(pressed.get() ? 0.97 : 1, springs.snappy) }],
  }));
  const reduced = useReducedMotion();
  const scrimId = `sc${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const drift = useAnimatedStyle(() => {
    if (!scroll || reduced) return { transform: [{ translateX: 0 }] };
    const offset = scroll.get() - index * (TILE_W + GAP);
    return { transform: [{ translateX: Math.max(-OVERHANG, Math.min(OVERHANG, offset * DEPTH)) }] };
  });
  const tile = (
    <Animated.View
      accessible={!onPress}
      accessibilityLabel={
        onPress ? undefined : `${event.title}, ${event.date}, ${event.venue}, ${event.status}`
      }
      style={[
        styles.tile,
        { borderRadius: radius.md + 2, borderColor: color.hair },
        focused && {
          outlineColor: color.accent,
          outlineStyle: 'solid',
          outlineWidth: 2,
          outlineOffset: 2,
        },
        lift,
      ]}
    >
      <Animated.View style={[styles.art, drift]}>
        <Art pair={artFor(event.key)} />
      </Animated.View>
      <View style={[styles.chip, { backgroundColor: tint(brand.ink, 0.72) }]}>
        <Text style={[styles.chipText, { fontFamily: font.sans.family }]}>{event.status}</Text>
      </View>
      <Svg style={styles.scrim} viewBox="0 0 1 1" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={scrimId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={brand.ink} stopOpacity={0} />
            <Stop offset="1" stopColor={brand.ink} stopOpacity={0.92} />
          </LinearGradient>
        </Defs>
        <Rect width="1" height="1" fill={`url(#${scrimId})`} />
      </Svg>
      <View style={styles.foot}>
        <Text numberOfLines={2} style={[styles.title, { fontFamily: font.display.family }]}>
          {event.title}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { fontFamily: font.sans.family }]}>
          {event.date} · {event.venue}
        </Text>
      </View>
    </Animated.View>
  );
  if (!onPress) return tile;
  // Inside a ScrollView the scroll takes the responder once it moves, which cancels the press.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${event.date}`}
      onPress={() => onPress(event)}
      onPressIn={() => pressed.set(1)}
      onPressOut={() => pressed.set(0)}
      onFocus={(e) => setFocused(keyboardFocus(e.target))}
      onBlur={() => setFocused(false)}
      style={styles.press}
    >
      {tile}
    </Pressable>
  );
}

/** A rail of tiles whose artwork drifts against the scroll. */
export function EventRail({
  events,
  onPressEvent,
}: {
  events: readonly EventCardData[];
  onPressEvent?: ((event: EventCardData) => void) | undefined;
}) {
  const scroll = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scroll.set(e.contentOffset.x);
  });
  return (
    <Animated.ScrollView
      horizontal
      onScroll={onScroll}
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      snapToInterval={TILE_W + GAP}
      decelerationRate="fast"
      contentContainerStyle={styles.rail}
      style={styles.scroller}
    >
      {events.map((event, i) => (
        <EventCard key={event.key} event={event} scroll={scroll} index={i} onPress={onPressEvent} />
      ))}
    </Animated.ScrollView>
  );
}

export function EventCardDemo() {
  const { color, font } = useTheme();
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <View style={styles.demo}>
      <EventRail events={networkDemo.events} onPressEvent={(event) => setOpened(event.title)} />
      <Text
        accessibilityLiveRegion="polite"
        numberOfLines={1}
        style={[styles.note, { color: color.inkSoft, fontFamily: font.sans.family }]}
      >
        {opened ? `Opened ${opened}` : 'Tap a poster to open it'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { alignSelf: 'stretch', gap: 12 },
  note: { fontSize: 12 },
  scroller: { alignSelf: 'stretch', flexGrow: 0, marginHorizontal: -16, marginVertical: -4 },
  rail: { gap: GAP, paddingHorizontal: 16, paddingVertical: 4 },
  press: { outlineWidth: 0 },
  tile: {
    width: TILE_W,
    aspectRatio: 0.8,
    borderWidth: 1,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  art: { position: 'absolute', top: 0, bottom: 0, left: -OVERHANG, right: -OVERHANG },
  chip: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: { color: brand.paper, fontWeight: '600', fontSize: 11 },
  scrim: { position: 'absolute', left: 0, bottom: 0, width: '100%', height: '62%' },
  foot: { padding: 12, gap: 3 },
  title: { color: brand.paper, fontSize: 16, lineHeight: 18, textTransform: 'uppercase' },
  meta: { color: tint(brand.paper, 0.72), fontSize: 11.5, lineHeight: 15 },
});
