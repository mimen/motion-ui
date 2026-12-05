import { MotionGlobalConfig, type Transition } from 'motion/react';
import { springs as table, type SpringName } from '@motion-ui/tokens';

export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// useSpring and useFollowValue ignore instantAnimations, so the presets carry the instant case too.
MotionGlobalConfig.instantAnimations = reducedMotion;

const toTransition = (name: SpringName): Transition =>
  reducedMotion ? { type: 'tween', duration: 0 } : { type: 'spring', ...table[name] };

export const springs = {
  snappy: toTransition('snappy'),
  smooth: toTransition('smooth'),
  lazy: toTransition('lazy'),
} satisfies Record<SpringName, Transition>;

/** A short ease-out fade, for content swapping in place. */
export const fade: Transition = reducedMotion
  ? { duration: 0 }
  : { duration: 0.12, ease: 'easeOut' };
