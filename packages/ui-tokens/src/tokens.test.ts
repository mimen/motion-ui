import { describe, expect, test } from 'bun:test';
import { catalog, maxBounce, presets, resolveTheme, springs, tint, toPhysics } from './index';

describe('springs', () => {
  test('every preset stays inside the motion bar', () => {
    for (const spring of Object.values(springs))
      expect(spring.bounce).toBeLessThanOrEqual(maxBounce);
  });

  test('toPhysics matches motion for smooth', () => {
    const { stiffness, damping } = toPhysics(springs.smooth);
    expect(stiffness).toBeCloseTo(189.9, 1);
    expect(damping).toBeCloseTo(25.35, 2);
  });
});

describe('themes', () => {
  test('a neutral accent overrides only accent and accentInk', () => {
    const theme = resolveTheme({ preset: 'neutral', mode: 'dark', accent: 'blue' });
    expect(theme.color.accent).toBe('#2f6bf6');
    expect(theme.color.canvas).toBe('#111110');
  });

  test('accents never reach the brand presets', () => {
    expect(resolveTheme({ preset: 'network', mode: 'dark', accent: 'rose' }).color.accent).toBe(
      '#2d8bba',
    );
  });

  test('a mode the preset lacks falls back to the one it ships', () => {
    expect(resolveTheme({ preset: 'network', mode: 'light', accent: 'mono' }).mode).toBe('dark');
    expect(resolveTheme({ preset: 'backstage', mode: 'dark', accent: 'mono' }).mode).toBe('light');
  });

  test('every preset fills every color token with a hex value', () => {
    for (const preset of presets)
      for (const theme of preset.modes)
        for (const value of Object.values(theme.color))
          expect(value).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
  });

  test('tint appends an alpha byte', () => {
    expect(tint('#2d8bba', 0.5)).toBe('#2d8bba80');
  });
});

test('catalog ids are unique', () => {
  const ids = catalog.map((e) => e.id);
  expect(new Set(ids).size).toBe(ids.length);
});
