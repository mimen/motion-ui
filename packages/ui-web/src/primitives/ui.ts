import { useState, type ReactElement, type ReactNode } from 'react';

const control =
  'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-ui-md px-4 text-sm font-medium whitespace-nowrap outline-offset-2 active:scale-[0.97] disabled:opacity-50';

export const button = {
  primary: `${control} bg-ui-accent text-ui-accent-ink`,
  quiet: `${control} border border-ui-hair bg-ui-surface text-ui-ink shadow-ui-sm`,
};

export const iconButton =
  'grid size-9 shrink-0 place-items-center rounded-ui-md text-ui-ink-soft outline-offset-2 active:scale-[0.94]';

export const field =
  'h-10 w-full rounded-ui-md border border-ui-hair bg-ui-raised px-3 text-sm text-ui-ink outline-offset-2 placeholder:text-ui-ink-faint';

export const surface = 'border border-ui-hair bg-ui-surface text-ui-ink shadow-ui-lg';

export const scrim = 'fixed inset-0 z-50 bg-ui-canvas/70 backdrop-blur-[2px]';

export const heading = 'text-[17px] font-semibold tracking-[-0.02em] text-ui-ink';

export const subtle = 'text-sm leading-5 text-ui-ink-soft';

export type OverlayProps = {
  /** One focusable element; Radix merges its open handler and aria onto it. */
  trigger: ReactElement;
  title: string;
  description: string;
  children: ReactNode;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
};

/** Open state a parent may control. The component always knows it, because AnimatePresence needs it. */
export function useOpen(open?: boolean, onOpenChange?: (open: boolean) => void) {
  const [inner, setInner] = useState(false);
  const set = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };
  return [open ?? inner, set] as const;
}
