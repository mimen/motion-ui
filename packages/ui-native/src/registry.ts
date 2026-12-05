import type { ComponentType } from 'react';
import { catalog, type CatalogEntry, type ComponentId } from '@motion-ui/tokens';
import { motionDemos } from './motion';
import { networkDemos } from './network';
import { primitiveDemos } from './primitives';

export type NativeEntry = CatalogEntry & { readonly Component: ComponentType | null };

const demos: Partial<Record<ComponentId, ComponentType>> = {
  ...motionDemos,
  ...primitiveDemos,
  ...networkDemos,
};

/** The whole catalog. Component is null where nothing ships natively, so the gallery can say so. */
export const nativeRegistry: readonly NativeEntry[] = catalog.map((entry) => ({
  ...entry,
  Component: demos[entry.id] ?? null,
}));
