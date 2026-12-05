export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ');

/** The item at i, wrapping past either end, so a demo can cycle a fixed list without bounds checks. */
export const cycle = <T>(list: readonly [T, ...T[]], i: number): T =>
  list[((i % list.length) + list.length) % list.length] ?? list[0];
