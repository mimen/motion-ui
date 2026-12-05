import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react';
import type { Theme } from '@motion-ui/tokens';

type Vars = Record<`--ui-${string}`, string>;

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The web adapter: a Theme as the CSS variables theme.css maps into Tailwind. */
export function themeVars({ color, radius, font }: Theme): Vars {
  const vars: Vars = {};
  for (const [key, value] of Object.entries(color)) vars[`--ui-${kebab(key)}`] = value;
  for (const [key, value] of Object.entries(radius)) vars[`--ui-radius-${key}`] = `${value}px`;
  for (const [key, face] of Object.entries(font)) {
    vars[`--ui-font-${key}`] = `'${face.family}', ${face.fallback}`;
  }
  return vars;
}

const ThemeContext = createContext<Theme | null>(null);

/**
 * Writes the theme onto the document, so portalled overlays inherit it, and hands the same
 * object to components that need a number rather than a class (motion's layout radii).
 */
export function ThemeProvider({ theme, children }: { theme: Theme; children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    for (const [name, value] of Object.entries(themeVars(theme)))
      root.style.setProperty(name, value);
    root.dataset.uiTheme = theme.id;
    root.dataset.uiMode = theme.mode;
    root.style.colorScheme = theme.mode;
  }, [theme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme needs a ThemeProvider above it');
  return theme;
}
