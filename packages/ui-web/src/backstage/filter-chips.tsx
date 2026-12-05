import { useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ToggleGroup } from 'radix-ui';
import { Check, X } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { Digits, focusRing } from './shared';

export type FilterOption = { readonly id: string; readonly label: string };

export function FilterChips({
  options,
  value,
  onValueChange,
  label,
}: {
  options: readonly FilterOption[];
  value: readonly string[];
  onValueChange: (ids: string[]) => void;
  label: string;
}) {
  const ordered = [
    ...options.filter((o) => value.includes(o.id)),
    ...options.filter((o) => !value.includes(o.id)),
  ];
  return (
    <LayoutGroup id={`filter-${label}`}>
      <ToggleGroup.Root
        type="multiple"
        aria-label={label}
        value={[...value]}
        onValueChange={onValueChange}
        className="flex flex-wrap gap-1.5"
      >
        {ordered.map((o) => {
          const on = value.includes(o.id);
          return (
            <ToggleGroup.Item key={o.id} value={o.id} asChild>
              <motion.button
                layout
                transition={springs.smooth}
                whileTap={{ scale: 0.96 }}
                style={{ borderRadius: 7 }}
                className={cx(
                  'inline-flex h-[26px] items-center gap-1 border px-2 text-[12.5px] font-medium whitespace-nowrap',
                  on
                    ? 'border-transparent bg-ui-accent/12 text-ui-accent'
                    : 'border-ui-hair bg-ui-surface text-ui-ink-soft hover:text-ui-ink',
                  focusRing,
                )}
              >
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 'auto', opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={springs.snappy}
                      className="-ml-0.5 inline-flex overflow-hidden"
                    >
                      <Check size={12} />
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.span layout="position">{o.label}</motion.span>
              </motion.button>
            </ToggleGroup.Item>
          );
        })}
      </ToggleGroup.Root>
    </LayoutGroup>
  );
}

const accounts = [
  { id: 'auf', label: 'AUF' },
  { id: 'fq', label: 'Freakuency' },
  { id: 'us', label: 'Umbrella Sessions' },
  { id: 'rdc', label: 'Rooftop Disco' },
  { id: 'creators', label: 'Creators' },
];

const posts = [
  ['auf', 12],
  ['fq', 18],
  ['us', 9],
  ['rdc', 7],
  ['creators', 14],
] as const;

export function FilterChipsDemo() {
  const [value, setValue] = useState<string[]>(['fq', 'us']);
  const count = posts.reduce(
    (n, [id, c]) => (value.length === 0 || value.includes(id) ? n + c : n),
    0,
  );
  return (
    <div className="flex w-full max-w-[340px] flex-col gap-3">
      <div className="flex h-7 items-center justify-between">
        <span className="text-[12px] text-ui-ink-soft">Account is any of</span>
        <button
          type="button"
          onClick={() => setValue([])}
          disabled={value.length === 0}
          className={cx(
            'inline-flex h-7 items-center gap-1 rounded-ui-md px-2 text-[12.5px] font-medium text-ui-ink-soft hover:text-ui-ink disabled:opacity-0',
            focusRing,
          )}
        >
          <X size={12} />
          Clear
        </button>
      </div>
      <FilterChips label="Account" options={accounts} value={value} onValueChange={setValue} />
      <div className="flex items-center gap-1.5 border-t border-ui-hair pt-3 text-[13px] text-ui-ink-soft">
        <Digits
          text={String(count)}
          className="font-ui-mono text-[15px] font-semibold text-ui-ink"
        />
        posts in view
      </div>
    </div>
  );
}
