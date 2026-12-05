export type Platform = 'web' | 'native';

export const groups = [
  'Motion',
  'Primitives',
  'Backstage · Data',
  'Backstage · Navigation',
  'Backstage · Planning',
  'Backstage · Inbox',
  'AUF.network',
] as const;

export type Group = (typeof groups)[number];

export type CatalogEntry = {
  readonly id: string;
  readonly title: string;
  readonly blurb: string;
  readonly group: Group;
  readonly platforms: readonly Platform[];
};

/** The ids in a union of catalog entries that ship on platform P. */
export type IdsOn<E extends CatalogEntry, P extends Platform> = E extends {
  readonly platforms: readonly (infer Q)[];
}
  ? P extends Q
    ? E['id']
    : never
  : never;
