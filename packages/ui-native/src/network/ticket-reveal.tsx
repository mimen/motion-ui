import { useId, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Ticket } from 'lucide-react-native';
import {
  iconStroke,
  memberPayload,
  networkBrand as brand,
  networkDemo,
  networkEventArt,
  tint,
  type ArtPair,
} from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { springs } from '../springs';
import { useTheme } from '../theme';
import { QrCode } from './qr-code';

export type TicketRevealProps = {
  title: string;
  date: string;
  time: string;
  venue: string;
  holder: string;
  payload: string;
  art?: ArtPair | undefined;
};

const QR = 92;

/** A ticket whose stub hides the entry code. Tapping pulls the stub away; tapping again puts it back. */
export function TicketReveal({
  title,
  date,
  time,
  venue,
  holder,
  payload,
  art = networkEventArt.gio,
}: TicketRevealProps) {
  const { color, font, radius } = useTheme();
  const id = `tk${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [open, setOpen] = useState(false);
  const reveal = useSharedValue(0);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    reveal.set(withSpring(next ? 1 : 0, springs.smooth));
    if (next) haptic.commit();
  };

  const stub = useAnimatedStyle(() => ({
    opacity: interpolate(reveal.get(), [0, 0.6, 1], [1, 0.9, 0]),
    transform: [{ translateY: reveal.get() * 140 }, { rotate: `${reveal.get() * -6}deg` }],
  }));
  const code = useAnimatedStyle(() => ({
    opacity: interpolate(reveal.get(), [0, 0.5, 1], [0, 0.4, 1]),
    transform: [{ scale: 0.94 + reveal.get() * 0.06 }],
  }));

  const r = radius.lg;
  return (
    <View
      style={[
        styles.ticket,
        { borderRadius: r, borderColor: color.hair, backgroundColor: color.surface },
      ]}
    >
      <View style={[styles.head, { borderTopLeftRadius: r, borderTopRightRadius: r }]}>
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 1 1" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={art[0]} />
              <Stop offset="1" stopColor={art[1]} />
            </LinearGradient>
          </Defs>
          <Rect width="1" height="1" fill={`url(#${id})`} />
        </Svg>
        <Text numberOfLines={1} style={[styles.title, { fontFamily: font.display.family }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { fontFamily: font.sans.family }]}>
          {date} · {time} · {venue}
        </Text>
      </View>
      <View style={[styles.perf, { borderColor: color.inkFaint }]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={open ? 'Hide ticket code' : 'Reveal ticket code'}
        aria-expanded={open}
        onPress={toggle}
        style={styles.body}
      >
        <Animated.View
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
          style={[styles.codeRow, code]}
        >
          <View style={[styles.qrPanel, { borderColor: color.hair }]}>
            <QrCode payload={payload} size={QR} label={`Entry code for ${holder}`} />
          </View>
          <View style={styles.admit}>
            <Text style={[styles.eyebrow, { color: color.inkSoft, fontFamily: font.sans.family }]}>
              ADMIT ONE
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.holder, { color: color.ink, fontFamily: font.display.family }]}
            >
              {holder}
            </Text>
            <Text style={[styles.hint, { color: color.inkSoft, fontFamily: font.sans.family }]}>
              Show this at the door
            </Text>
          </View>
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.stub,
            { backgroundColor: color.raised, borderColor: color.hair, borderRadius: radius.md },
            stub,
          ]}
        >
          <Ticket size={20} color={color.ink} strokeWidth={iconStroke} />
          <Text style={[styles.stubText, { color: color.ink, fontFamily: font.sans.family }]}>
            Tap to reveal your ticket
          </Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

export function TicketRevealDemo() {
  const { member, events, ticket } = networkDemo;
  const night = events[0];
  return (
    <View style={styles.demo}>
      <TicketReveal
        title={night.title}
        date={night.date}
        time={ticket.time}
        venue={night.venue}
        holder={member.holder}
        payload={memberPayload(member.reference)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  demo: { width: '100%', maxWidth: 300 },
  ticket: { borderWidth: 1, borderCurve: 'continuous', overflow: 'hidden' },
  head: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 14, overflow: 'hidden' },
  title: { color: brand.paper, fontSize: 20, lineHeight: 22, textTransform: 'uppercase' },
  meta: { color: tint(brand.paper, 0.78), fontSize: 11.5, marginTop: 4 },
  perf: { borderTopWidth: 1.5, borderStyle: 'dashed', marginHorizontal: 12 },
  body: { height: QR + 36, padding: 14, justifyContent: 'center', overflow: 'hidden' },
  codeRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  qrPanel: { borderRadius: 10, borderWidth: 1, overflow: 'hidden' },
  admit: { flex: 1, minWidth: 0 },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 1.8 },
  holder: { fontSize: 17, lineHeight: 19, marginTop: 5, textTransform: 'uppercase' },
  hint: { fontSize: 11.5, marginTop: 5 },
  stub: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderWidth: 1,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  stubText: { fontSize: 14, fontWeight: '600' },
});
