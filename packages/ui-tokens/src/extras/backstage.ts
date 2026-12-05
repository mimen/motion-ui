// Tokens only the backstage track reads. Owned by that track.
import { tint, type Theme } from '../theme';

/** The redesign's status hues. All but violet derive from the theme, so they follow presets. */
export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'violet' | 'neutral';

// The one hue the Theme lacks: the redesign's plum for scheduled posts and some initials.
const violet = { light: '#6a2a74', dark: '#c99bd4' } as const;

/** Slack's mark: a white hash on aubergine. Brand colors, so they hold in every preset. */
export const slackMark = { fill: '#4a154b', ink: '#ffffff' } as const;

export function toneColors(theme: Theme, tone: Tone): { ink: string; fill: string } {
  const { color, mode } = theme;
  const ink = {
    ok: color.ok,
    warn: color.warn,
    danger: color.danger,
    info: color.accent,
    violet: violet[mode],
    neutral: color.inkSoft,
  }[tone];
  return { ink, fill: tint(ink, mode === 'dark' ? 0.18 : 0.1) };
}
