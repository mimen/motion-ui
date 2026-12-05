import { createContext, useContext, type ReactNode } from 'react';
import type { Theme } from '@motion-ui/tokens';

const ThemeContext = createContext<Theme | null>(null);

/** The native adapter: components read the Theme object itself, there is no stylesheet layer. */
export function ThemeProvider({ theme, children }: { theme: Theme; children: ReactNode }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme needs a ThemeProvider above it');
  return theme;
}
