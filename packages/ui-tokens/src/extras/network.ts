// Tokens only the network track reads. Owned by that track.
// Values come from apps/network-app/src/theme/tokens.ts and membership-card/level-foil.ts.
import { tint, type Theme } from '../theme';

export const networkBrand = {
  void: '#060608',
  ink: '#0e0d12',
  paper: '#f4f2f6',
  white: '#ffffff',
  heather: '#c5c0d0',
  danube: '#2d8bba',
  sky: '#7db4dc',
  eminence: '#703079',
  cardinal: '#b92751',
  orange: '#ff6b35',
  celery: '#9aca92',
  straw: '#dcd427',
  silver: '#cdd5e0',
  bronze: '#d09a66',
  gold: '#ffd7a8',
  indigo: '#2e3175',
  sea: '#568375',
} as const;

const b = networkBrand;

export type ArtPair = readonly [string, string];

/** The per-event brand pairs, plus the palette an event without approved art is drawn in. */
export const networkEventArt = {
  gio: [b.danube, b.indigo],
  roof: [b.eminence, b.indigo],
  anniv: [b.sea, b.danube],
  veil: [b.indigo, b.eminence],
  ember: [b.cardinal, b.eminence],
  tide: [b.indigo, b.danube],
} as const satisfies Record<string, ArtPair>;

/** Identity-circle tints, so a row of five people reads as five people. */
export const networkIdentityTints = [b.eminence, b.danube, b.sea, b.cardinal, b.indigo] as const;

export const networkIdentityTint = (key: string): string => {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) % 0xffffffff;
  return networkIdentityTints[hash % networkIdentityTints.length] ?? b.eminence;
};

/** Gold, silver, bronze for the top three; everyone else is quiet. */
export const networkMedals = [b.straw, b.silver, b.bronze] as const;

export type FoilStop = { readonly at: number; readonly color: string; readonly opacity: number };

/** A membership-card palette: the plate, its corner blooms, the edge, the accent, and the foil band. */
export type NetworkFoil = {
  readonly plate: ArtPair;
  readonly glowTop: string;
  readonly glowBottom: string;
  readonly edge: string;
  readonly accent: string;
  readonly band: readonly FoilStop[];
  readonly bandOpacity: number;
};

export const networkFoils = {
  slate: {
    plate: ['#23212b', b.ink],
    glowTop: tint(b.heather, 0.12),
    glowBottom: tint('#7d788a', 0.1),
    edge: tint(b.white, 0.16),
    accent: b.heather,
    band: [
      { at: -0.3, color: b.paper, opacity: 0 },
      { at: -0.05, color: b.paper, opacity: 0.5 },
      { at: 0.05, color: b.paper, opacity: 0.12 },
      { at: 0.3, color: b.paper, opacity: 0 },
    ],
    bandOpacity: 0.55,
  },
  brand: {
    plate: ['#151226', b.void],
    glowTop: tint(b.danube, 0.5),
    glowBottom: tint(b.eminence, 0.44),
    edge: tint(b.sky, 0.35),
    accent: b.sky,
    band: [
      { at: -0.42, color: b.danube, opacity: 0 },
      { at: -0.18, color: b.danube, opacity: 0.78 },
      { at: 0, color: b.eminence, opacity: 0.72 },
      { at: 0.16, color: b.cardinal, opacity: 0.66 },
      { at: 0.42, color: b.cardinal, opacity: 0 },
    ],
    bandOpacity: 0.6,
  },
  holo: {
    plate: ['#131022', b.void],
    glowTop: tint(b.indigo, 0.75),
    glowBottom: tint(b.eminence, 0.3),
    edge: tint(b.white, 0.28),
    accent: b.straw,
    band: [
      { at: -0.5, color: '#ff3c8c', opacity: 0 },
      { at: -0.34, color: '#ff3c8c', opacity: 0.5 },
      { at: -0.2, color: '#ffd63c', opacity: 0.48 },
      { at: -0.07, color: '#50ffaa', opacity: 0.46 },
      { at: 0.07, color: '#3ca0ff', opacity: 0.5 },
      { at: 0.2, color: '#be50ff', opacity: 0.5 },
      { at: 0.34, color: '#ff3c8c', opacity: 0.46 },
      { at: 0.5, color: '#ff3c8c', opacity: 0 },
    ],
    bandOpacity: 0.5,
  },
  gold: {
    plate: ['#100a16', b.void],
    glowTop: tint(b.eminence, 0.62),
    glowBottom: tint(b.cardinal, 0.45),
    edge: tint(b.gold, 0.45),
    accent: b.gold,
    band: [
      { at: -0.5, color: b.gold, opacity: 0 },
      { at: -0.32, color: b.gold, opacity: 0.62 },
      { at: -0.14, color: '#ff96d6', opacity: 0.55 },
      { at: 0.04, color: '#96ffe0', opacity: 0.48 },
      { at: 0.22, color: '#96b4ff', opacity: 0.52 },
      { at: 0.5, color: b.gold, opacity: 0 },
    ],
    bandOpacity: 0.75,
  },
} as const satisfies Record<string, NetworkFoil>;

export type NetworkFoilKey = keyof typeof networkFoils;

/**
 * The few chrome colours the network components derive from the Theme. On AUF.network they land on
 * the app's own eminence and sky; elsewhere they fall back to the preset's accent, so the same
 * component reads native in every preset.
 */
export function networkChrome({ id, mode, color }: Theme) {
  const brand = id === 'network';
  const dark = mode === 'dark';
  return {
    /** The leader's podium card. */
    lead: brand ? tint(b.eminence, 0.26) : tint(color.accent, dark ? 0.16 : 0.07),
    leadEdge: brand ? tint(b.eminence, 0.9) : tint(color.accent, dark ? 0.6 : 0.45),
    /** The rung the member stands on. */
    hereFill: brand ? tint(b.eminence, 0.14) : tint(color.accent, dark ? 0.12 : 0.05),
    hereEdge: brand ? tint(b.sky, 0.4) : tint(color.accent, dark ? 0.5 : 0.35),
    /** "You are here" and the ladder fill. */
    here: brand ? b.sky : color.accent,
    /** The top rung: the design's warm gold on dark, a readable amber on light. */
    crown: dark ? b.gold : color.warn,
    /** A chip's outline, as network-app draws it: ink at a fifth. */
    chipEdge: tint(color.ink, 0.22),
    /** A medal as text on dark, as a filled disc on light where straw would vanish. */
    medalAsDisc: !dark,
  };
}

/** One believable member, board, ladder, and night, shared by the web and native demos. */
export const networkDemo = {
  member: {
    holder: 'Wren Marigold',
    level: 'Friend',
    code: 'WREN20',
    reference: 'M7Q4-K29X',
  },
  board: [
    { rank: 1, name: 'Pip Tangerine', value: '$2,480' },
    { rank: 2, name: 'Wren Marigold', value: '$1,920' },
    { rank: 3, name: 'Moss Pennywhistle', value: '$1,310' },
  ],
  ladder: [
    { name: 'Seed', threshold: '$0' },
    { name: 'Sprout', threshold: '$250' },
    { name: 'Friend', threshold: '$750' },
    { name: 'Connector', threshold: '$1,500' },
    { name: 'Vibe Curator', threshold: '$3,000' },
  ],
  events: [
    { key: 'gio', title: 'Ziggy Moonpie', date: 'Fri Aug 14', venue: 'The Pearl', status: 'Going' },
    {
      key: 'roof',
      title: 'Rooftop Sessions',
      date: 'Sat Aug 22',
      venue: 'Hotel Z',
      status: 'Open RSVP',
    },
    {
      key: 'anniv',
      title: 'AUF Five Years',
      date: 'Sat Sep 5',
      venue: 'Brick & Mortar',
      status: 'Unlock RSVP',
    },
    {
      key: 'veil',
      title: 'Veil',
      date: 'Fri Sep 18',
      venue: 'Secret location',
      status: 'Coming soon',
    },
  ],
  ticket: { time: '10 PM' },
  tiers: ['Major Event', 'Festival'],
  stats: [
    { label: 'Net earnings', value: 1284, prefix: '$', sub: 'attributed to your code' },
    { label: 'Tickets', value: 42, prefix: '', sub: 'resolved items' },
    { label: 'Link clicks', value: 317, prefix: '', sub: 'last 30 days' },
  ],
} as const;

/** What the member QR carries: a namespaced reference, never a credential. */
export const memberPayload = (reference: string) => `AUF-MEMBER:${reference}`;
