import { accents, modesOf, presets, type ThemeChoice } from '@motion-ui/tokens';

const KEY = 'motion-ui:theme';

/** Parses a saved choice, falling back field by field so an old or hand-edited value still loads. */
export function loadChoice(): ThemeChoice {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const fallback: ThemeChoice = {
    preset: 'neutral',
    mode: prefersDark ? 'dark' : 'light',
    accent: 'mono',
  };
  let saved: Partial<Record<keyof ThemeChoice, unknown>> = {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (parsed && typeof parsed === 'object') saved = parsed;
  } catch {
    return fallback;
  }
  const preset = presets.find((p) => p.id === saved.preset)?.id ?? fallback.preset;
  const mode = modesOf(preset).find((m) => m === saved.mode) ?? fallback.mode;
  const accent = accents.find((a) => a.id === saved.accent)?.id ?? fallback.accent;
  return { preset, mode, accent };
}

export const saveChoice = (choice: ThemeChoice) =>
  localStorage.setItem(KEY, JSON.stringify(choice));
