import type { ComponentType } from 'react';
import { catalog, type CatalogEntry, type ComponentId } from '@motion-ui/tokens';
import { backstageDemos } from './backstage';
import { motionDemos } from './motion';
import { networkDemos } from './network';
import { primitiveDemos } from './primitives';

export type WebEntry = CatalogEntry & { readonly Component: ComponentType };

const demos: Partial<Record<ComponentId, ComponentType>> = {
  ...motionDemos,
  ...primitiveDemos,
  ...backstageDemos,
  ...networkDemos,
};

/** The catalog joined to what ships on web. Entries whose track has not landed yet are skipped. */
export const webRegistry: readonly WebEntry[] = catalog.flatMap((entry) => {
  const Component = demos[entry.id];
  return Component ? [{ ...entry, Component }] : [];
});
