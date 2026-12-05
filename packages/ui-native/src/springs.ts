import { ReduceMotion, type WithSpringConfig } from 'react-native-reanimated';
import { springs as table, toPhysics, type SpringName } from '@motion-ui/tokens';

const toConfig = (name: SpringName): WithSpringConfig => ({
  ...toPhysics(table[name]),
  reduceMotion: ReduceMotion.System,
});

/** Reanimated configs for the shared table. Under reduced motion the system setting makes them jump. */
export const springs = {
  snappy: toConfig('snappy'),
  smooth: toConfig('smooth'),
  lazy: toConfig('lazy'),
} satisfies Record<SpringName, WithSpringConfig>;
