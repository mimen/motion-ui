import { useId, useRef, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { RotateCw } from 'lucide-react-native';
import {
  iconStroke,
  memberPayload,
  networkBrand as brand,
  networkDemo,
  networkFoils,
  tint,
  type NetworkFoil,
  type NetworkFoilKey,
} from '@motion-ui/tokens';
import { haptic } from '../haptics';
import { useReducedMotion } from '../motion-preference';
import { springs } from '../springs';
import { useTheme } from '../theme';
import { QrCode } from './qr-code';

/** Credit-card proportions and network-app's `tilt` motion row. */
const ASPECT = 1.586;
const PITCH = 14;
const YAW = 16;
const LIFT = 1.03;

export type MembershipCardProps = {
  holder: string;
  level: string;
  /** The member's referral code; null hides the CODE block. */
  code: string | null;
  /** The member reference behind the QR; null shows a placeholder on the back. */
  reference: string | null;
  foil?: NetworkFoilKey | undefined;
  /** Replaces the default plate on the front face. The foil band still sweeps over it. */
  art?: ReactNode | undefined;
};

/** The plate, its two corner blooms, and a foil band that follows the finger. Artwork, so it keeps its brand colours. */
function Plate({
  foil,
  px,
  py,
  engage,
  id,
  art,
}: {
  foil: NetworkFoil;
  px: SharedValue<number>;
  py: SharedValue<number>;
  engage: SharedValue<number>;
  id: string;
  art?: ReactNode | undefined;
}) {
  const reduced = useReducedMotion();
  const band = useAnimatedStyle(() => ({
    opacity: foil.bandOpacity * (0.35 + engage.get() * 0.65),
    transform: reduced
      ? []
      : [{ translateX: `${(px.get() - 0.5) * 45}%` }, { translateY: `${(py.get() - 0.5) * 45}%` }],
  }));
  return (
    <>
      {art ? (
        <View style={StyleSheet.absoluteFill}>{art}</View>
      ) : (
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={`${id}-plate`} x1="15%" y1="0%" x2="85%" y2="100%">
              <Stop offset="0" stopColor={foil.plate[0]} />
              <Stop offset="1" stopColor={foil.plate[1]} />
            </LinearGradient>
            <RadialGradient id={`${id}-top`} cx="82%" cy="-8%" rx="95%" ry="100%">
              <Stop offset="0" stopColor={foil.glowTop} />
              <Stop offset="1" stopColor={foil.glowTop} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id={`${id}-bottom`} cx="-6%" cy="118%" rx="100%" ry="105%">
              <Stop offset="0" stopColor={foil.glowBottom} />
              <Stop offset="1" stopColor={foil.glowBottom} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id}-plate)`} />
          <Rect width="100%" height="100%" fill={`url(#${id}-top)`} />
          <Rect width="100%" height="100%" fill={`url(#${id}-bottom)`} />
        </Svg>
      )}
      <Animated.View pointerEvents="none" style={[styles.band, band]}>
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={`${id}-band`} x1="4.7%" y1="29%" x2="95.3%" y2="71%">
              {foil.band.map((stop) => (
                <Stop
                  key={stop.at}
                  offset={`${50 + stop.at * 46}%`}
                  stopColor={stop.color}
                  stopOpacity={stop.opacity}
                />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id}-band)`} />
        </Svg>
      </Animated.View>
    </>
  );
}

export function MembershipCard({
  holder,
  level,
  code,
  reference,
  foil: foilKey = 'brand',
  art,
}: MembershipCardProps) {
  const { font } = useTheme();
  const reduced = useReducedMotion();
  const foil = networkFoils[foilKey];
  const id = `mc${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [flipped, setFlipped] = useState(false);
  const [width, setWidth] = useState(0);
  // Where the press began, so a press that travelled (a tilt) never also flips the card.
  const pressAt = useRef({ x: 0, y: 0 });

  const size = { w: useSharedValue(1), h: useSharedValue(1) };
  const px = useSharedValue(0.5);
  const py = useSharedValue(0.5);
  const engage = useSharedValue(0);
  const flip = useSharedValue(0);

  const toggle = () => {
    const next = !flipped;
    setFlipped(next);
    flip.set(withSpring(next ? 1 : 0, springs.smooth));
    haptic.commit();
  };
  const press = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
    const moved = Math.hypot(pageX - pressAt.current.x, pageY - pressAt.current.y);
    // A keyboard press carries no position; only a pointer can have travelled.
    if (!(moved > 8)) toggle();
  };

  const tilt = Gesture.Pan()
    .enabled(!reduced)
    .minDistance(3)
    .onStart(() => {
      engage.set(withSpring(1, springs.snappy));
    })
    .onUpdate((e) => {
      px.set(Math.min(1, Math.max(0, e.x / size.w.get())));
      py.set(Math.min(1, Math.max(0, e.y / size.h.get())));
    })
    .onFinalize(() => {
      engage.set(withSpring(0, springs.smooth));
      px.set(withSpring(0.5, springs.smooth));
      py.set(withSpring(0.5, springs.smooth));
    });

  const surface = useAnimatedStyle(() => {
    const f = flip.get();
    const e = engage.get();
    const side = f > 0.5 ? -1 : 1;
    return {
      transform: [
        { perspective: 1100 },
        { rotateX: `${e * (py.get() - 0.5) * -PITCH}deg` },
        { rotateY: `${e * (px.get() - 0.5) * YAW * side + f * 180}deg` },
        { scale: 1 + e * (LIFT - 1) },
      ],
    };
  });
  // Faces swap at the edge-on midpoint: web cannot preserve 3D through RN views, so opacity is the
  // backface mechanism that means the same thing on both platforms.
  const front = useAnimatedStyle(() => ({
    opacity: interpolate(flip.get(), [0.499, 0.5], [1, 0], 'clamp'),
  }));
  const back = useAnimatedStyle(() => ({
    opacity: interpolate(flip.get(), [0.5, 0.501], [0, 1], 'clamp'),
  }));

  const qr = Math.round(Math.min(96, Math.max(64, width * 0.27)));

  return (
    <View style={styles.shell}>
      <GestureDetector gesture={tilt} touchAction="pan-y">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`AUF membership card, ${level} level, ${holder}`}
          accessibilityHint={
            flipped ? 'Turns the card to the front' : 'Turns the card to your member code'
          }
          aria-expanded={flipped}
          onPressIn={({ nativeEvent: { pageX, pageY } }) => {
            pressAt.current = { x: pageX, y: pageY };
          }}
          onPress={press}
          onLayout={(e) => {
            size.w.set(e.nativeEvent.layout.width);
            size.h.set(e.nativeEvent.layout.height);
            setWidth(e.nativeEvent.layout.width);
          }}
          style={styles.press}
        >
          <Animated.View style={[styles.surface, surface]}>
            <Animated.View
              pointerEvents="none"
              aria-hidden={flipped}
              importantForAccessibility={flipped ? 'no-hide-descendants' : 'auto'}
              style={[styles.plate, { borderColor: foil.edge }, front]}
            >
              <Plate foil={foil} px={px} py={py} engage={engage} id={`${id}f`} art={art} />
              <View style={styles.top}>
                <Text style={[styles.wordmark, { fontFamily: font.display.family }]}>
                  AUF<Text style={{ fontFamily: font.sans.family }}>.network</Text>
                </Text>
                <View
                  style={[
                    styles.chip,
                    {
                      borderColor: tint(foil.accent, 0.5),
                      backgroundColor: tint(brand.void, 0.25),
                    },
                  ]}
                >
                  <Text
                    style={[styles.chipText, { color: foil.accent, fontFamily: font.sans.family }]}
                  >
                    {level.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.bottom}>
                <Text numberOfLines={1} style={[styles.name, { fontFamily: font.display.family }]}>
                  {holder}
                </Text>
                {code !== null && (
                  <View style={styles.codeBlock}>
                    <Text style={[styles.codeLabel, { fontFamily: font.sans.family }]}>CODE</Text>
                    <Text style={[styles.code, { fontFamily: font.display.family }]}>{code}</Text>
                  </View>
                )}
              </View>
              <View style={styles.flipGlyph}>
                <RotateCw color={brand.paper} size={13} strokeWidth={iconStroke} />
              </View>
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              aria-hidden={!flipped}
              importantForAccessibility={flipped ? 'auto' : 'no-hide-descendants'}
              style={[styles.plate, styles.reverse, { borderColor: foil.edge }, back]}
            >
              <Plate foil={foil} px={px} py={py} engage={engage} id={`${id}b`} />
              <View style={styles.stripe} />
              {reference === null ? (
                <View style={[styles.backBody, styles.pending]}>
                  <Text
                    numberOfLines={1}
                    style={[styles.backName, { fontFamily: font.display.family }]}
                  >
                    {holder}
                  </Text>
                  <Text style={[styles.pendingText, { fontFamily: font.sans.family }]}>
                    Member reference not issued yet
                  </Text>
                </View>
              ) : (
                <View style={styles.backBody}>
                  <View style={styles.details}>
                    <Text
                      style={[styles.eyebrow, { color: foil.accent, fontFamily: font.sans.family }]}
                    >
                      MEMBER REFERENCE
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.backName, { fontFamily: font.display.family }]}
                    >
                      {holder}
                    </Text>
                    <Text style={[styles.backMeta, { fontFamily: font.mono.family }]}>
                      {reference}
                    </Text>
                  </View>
                  <View style={styles.qrPanel}>
                    <QrCode
                      payload={memberPayload(reference)}
                      size={qr}
                      label={`Member reference QR code for ${holder}`}
                    />
                  </View>
                </View>
              )}
            </Animated.View>
          </Animated.View>
        </Pressable>
      </GestureDetector>
    </View>
  );
}

export function MembershipCardDemo() {
  const { member } = networkDemo;
  return (
    <View style={styles.demo}>
      <MembershipCard {...member} />
    </View>
  );
}

const paper = brand.paper;

const styles = StyleSheet.create({
  demo: { width: '100%', maxWidth: 300 },
  shell: {
    width: '100%',
    borderRadius: 18,
    shadowColor: brand.void,
    shadowOffset: { width: 0, height: 14 },
    shadowRadius: 22,
    shadowOpacity: 0.4,
    elevation: 10,
  },
  press: { width: '100%', aspectRatio: ASPECT },
  surface: { flex: 1 },
  plate: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 18,
    borderCurve: 'continuous',
    borderWidth: 1,
    overflow: 'hidden',
  },
  reverse: { transform: [{ rotateY: '180deg' }] },
  band: {
    position: 'absolute',
    width: '220%',
    height: '220%',
    left: '-60%',
    top: '-60%',
    ...(Platform.OS === 'web' ? null : { mixBlendMode: 'screen' as const }),
  },
  top: {
    position: 'absolute',
    left: '7%',
    right: '7%',
    top: '9%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  wordmark: { color: paper, fontSize: 15, letterSpacing: 0.3 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 },
  chipText: { fontSize: 9, fontWeight: '700', letterSpacing: 2 },
  bottom: {
    position: 'absolute',
    left: '7%',
    right: '7%',
    bottom: '9%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: { flexShrink: 1, color: paper, fontSize: 19, lineHeight: 21, textTransform: 'uppercase' },
  codeBlock: { alignItems: 'flex-end' },
  codeLabel: { color: tint(paper, 0.6), fontSize: 8, fontWeight: '700', letterSpacing: 1.7 },
  code: { color: paper, fontSize: 14, lineHeight: 16, letterSpacing: 1.2, marginTop: 2 },
  flipGlyph: { position: 'absolute', right: '4.5%', top: '50%', marginTop: -6.5, opacity: 0.35 },
  stripe: { height: '13%', marginTop: '8%', backgroundColor: tint(brand.void, 0.55) },
  backBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: '7%',
    paddingBottom: '7%',
  },
  details: { flexShrink: 1 },
  pending: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    gap: 6,
  },
  pendingText: { color: tint(paper, 0.6), fontSize: 11 },
  eyebrow: { fontSize: 8, fontWeight: '700', letterSpacing: 2.2 },
  backName: {
    color: paper,
    fontSize: 15,
    lineHeight: 17,
    marginTop: 6,
    textTransform: 'uppercase',
  },
  backMeta: { color: tint(paper, 0.7), fontSize: 9.5, marginTop: 6 },
  qrPanel: {
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: brand.white,
    padding: 5,
  },
});
