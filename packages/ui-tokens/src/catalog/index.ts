import { backstageCatalog } from './backstage';
import { motionCatalog } from './motion';
import { networkCatalog } from './network';
import { primitivesCatalog } from './primitives';
import type { CatalogEntry, IdsOn } from './types';

export { groups, type CatalogEntry, type Group, type IdsOn, type Platform } from './types';
export { backstageCatalog, motionCatalog, networkCatalog, primitivesCatalog };

/** Every component in the library, in gallery order. Each slice belongs to one build track. */
export const catalog = [
  ...motionCatalog,
  ...primitivesCatalog,
  ...backstageCatalog,
  ...networkCatalog,
] as const satisfies readonly CatalogEntry[];

type Entry = (typeof catalog)[number];
export type ComponentId = Entry['id'];
export type WebId = IdsOn<Entry, 'web'>;
export type NativeId = IdsOn<Entry, 'native'>;
