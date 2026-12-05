/**
 * One table, two adapters. Web hands these to motion as visualDuration and bounce. Native
 * converts them with toPhysics, the same conversion motion does internally, so a preset
 * settles identically on both.
 */
export type Spring = { readonly visualDuration: number; readonly bounce: number };

export const springs = {
  snappy: { visualDuration: 0.22, bounce: 0.1 },
  smooth: { visualDuration: 0.38, bounce: 0.08 },
  lazy: { visualDuration: 0.55, bounce: 0.04 },
} as const satisfies Record<string, Spring>;

export type SpringName = keyof typeof springs;

/** The motion bar: a spring may settle with a tiny overshoot, never a bounce. */
export const maxBounce = 0.15;

export type SpringPhysics = {
  readonly mass: 1;
  readonly stiffness: number;
  readonly damping: number;
};

export function toPhysics({ visualDuration, bounce }: Spring): SpringPhysics {
  const root = (2 * Math.PI) / (visualDuration * 1.2);
  const stiffness = root * root;
  const dampingRatio = Math.min(1, Math.max(0.05, 1 - bounce));
  return { mass: 1, stiffness, damping: 2 * dampingRatio * Math.sqrt(stiffness) };
}
