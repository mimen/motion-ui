export type ThemeId = 'neutral' | 'backstage' | 'network';
export type Mode = 'light' | 'dark';

/** A face is named once; web writes `'family', fallback`, native registers the family. */
export type FontFace = { readonly family: string; readonly fallback: string };

export type ThemeColor = {
  readonly canvas: string;
  readonly surface: string;
  readonly raised: string;
  readonly ink: string;
  readonly inkSoft: string;
  readonly inkFaint: string;
  readonly hair: string;
  readonly accent: string;
  readonly accentInk: string;
  readonly ok: string;
  readonly warn: string;
  readonly danger: string;
};

export type Theme = {
  readonly id: ThemeId;
  readonly mode: Mode;
  readonly color: ThemeColor;
  readonly radius: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly pill: number;
  };
  readonly font: {
    readonly sans: FontFace;
    readonly display: FontFace;
    readonly mono: FontFace;
  };
};

export type Preset = {
  readonly id: ThemeId;
  readonly label: string;
  readonly modes: readonly [Theme, ...Theme[]];
};

/** Every icon in both libraries draws at this stroke. */
export const iconStroke = 1.75;

const sansStack = 'ui-sans-serif, system-ui, sans-serif';
const monoStack = 'ui-monospace, Menlo, monospace';
const geist = {
  sans: { family: 'Geist', fallback: sansStack },
  display: { family: 'Geist', fallback: sansStack },
  mono: { family: 'Geist Mono', fallback: monoStack },
} as const;

const neutralLight: Theme = {
  id: 'neutral',
  mode: 'light',
  color: {
    canvas: '#edebe8',
    surface: '#ffffff',
    raised: '#f4f3f1',
    ink: '#0b0b0a',
    inkSoft: '#7a7771',
    inkFaint: '#b3b0aa',
    hair: '#0b0b0a14',
    accent: '#0b0b0a',
    accentInk: '#ffffff',
    ok: '#1f9a52',
    warn: '#b86e0a',
    danger: '#d93b2b',
  },
  radius: { sm: 10, md: 14, lg: 22, pill: 999 },
  font: geist,
};

const neutralDark: Theme = {
  ...neutralLight,
  mode: 'dark',
  color: {
    canvas: '#111110',
    surface: '#1b1b1a',
    raised: '#252523',
    ink: '#f2f1ef',
    inkSoft: '#8f8c86',
    inkFaint: '#5c5a56',
    hair: '#ffffff14',
    accent: '#f2f1ef',
    accentInk: '#0b0b0a',
    ok: '#3fb86f',
    warn: '#e0a030',
    danger: '#f0604f',
  },
};

// apps/backstage/src/styles.css and the redesign canvas.
const backstageLight: Theme = {
  id: 'backstage',
  mode: 'light',
  color: {
    canvas: '#f8f8f9',
    surface: '#ffffff',
    raised: '#f3f3f5',
    ink: '#16171b',
    inkSoft: '#6b6e77',
    inkFaint: '#a2a5ad',
    hair: '#e8e8eb',
    accent: '#2f6feb',
    accentInk: '#ffffff',
    ok: '#16713f',
    warn: '#8a4b08',
    danger: '#a3261b',
  },
  radius: { sm: 4, md: 6, lg: 8, pill: 999 },
  font: geist,
};

// apps/network-app/src/theme/tokens.ts.
const networkDark: Theme = {
  id: 'network',
  mode: 'dark',
  color: {
    canvas: '#060608',
    surface: '#16141b',
    raised: '#242030',
    ink: '#f4f2f6',
    inkSoft: '#a59fb2',
    inkFaint: '#6f6a7c',
    hair: '#ffffff1a',
    accent: '#2d8bba',
    accentInk: '#ffffff',
    ok: '#9aca92',
    warn: '#dcd427',
    danger: '#e0656e',
  },
  radius: { sm: 10, md: 14, lg: 22, pill: 999 },
  font: {
    sans: { family: 'Izoard', fallback: sansStack },
    display: { family: 'Signate', fallback: sansStack },
    mono: { family: 'Menlo', fallback: monoStack },
  },
};

export const presets: readonly Preset[] = [
  { id: 'neutral', label: 'Neutral', modes: [neutralLight, neutralDark] },
  { id: 'backstage', label: 'Backstage', modes: [backstageLight] },
  { id: 'network', label: 'AUF.network', modes: [networkDark] },
];

/** Neutral's swatches. Mono follows the ink of whichever mode is showing. */
export const accents = [
  { id: 'mono', label: 'Mono', accent: null, accentInk: null },
  { id: 'blue', label: 'Blue', accent: '#2f6bf6', accentInk: '#ffffff' },
  { id: 'orange', label: 'Orange', accent: '#f0620f', accentInk: '#ffffff' },
  { id: 'green', label: 'Green', accent: '#1f9a52', accentInk: '#ffffff' },
  { id: 'violet', label: 'Violet', accent: '#7a4df5', accentInk: '#ffffff' },
  { id: 'rose', label: 'Rose', accent: '#e23a5e', accentInk: '#ffffff' },
] as const;

export type AccentId = (typeof accents)[number]['id'];

export type ThemeChoice = {
  readonly preset: ThemeId;
  readonly mode: Mode;
  readonly accent: AccentId;
};

export const modesOf = (id: ThemeId): readonly Mode[] =>
  presetOf(id).modes.map((theme) => theme.mode);

/** The chosen mode when the preset has it, otherwise the one it ships. Accents apply to Neutral only. */
export function resolveTheme(choice: ThemeChoice): Theme {
  const { modes } = presetOf(choice.preset);
  const theme = modes.find((t) => t.mode === choice.mode) ?? modes[0];
  const swatch = accents.find((a) => a.id === choice.accent);
  if (theme.id !== 'neutral' || !swatch?.accent) return theme;
  return {
    ...theme,
    color: { ...theme.color, accent: swatch.accent, accentInk: swatch.accentInk },
  };
}

function presetOf(id: ThemeId): Preset {
  const preset = presets.find((p) => p.id === id);
  if (!preset) throw new Error(`unknown theme preset ${id}`);
  return preset;
}

/** `#rrggbb` at an opacity, as `#rrggbbaa`, so a tint stays traceable to its token on both platforms. */
export function tint(hex: string, opacity: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`tint needs #rrggbb, got ${hex}`);
  const alpha = Math.round(Math.min(1, Math.max(0, opacity)) * 255);
  return `${hex}${alpha.toString(16).padStart(2, '0')}`;
}
