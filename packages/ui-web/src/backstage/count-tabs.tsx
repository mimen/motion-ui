import { useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Tabs } from 'radix-ui';
import { springs } from '../springs';
import { Digits } from './shared';

export type CountTab = { readonly id: string; readonly label: string; readonly count?: number };

export function CountTabs({
  tabs,
  value,
  onValueChange,
  children,
}: {
  tabs: readonly CountTab[];
  value: string;
  onValueChange: (id: string) => void;
  children?: ReactNode;
}) {
  return (
    <Tabs.Root value={value} onValueChange={onValueChange} className="w-full">
      <LayoutGroup id="count-tabs">
        <Tabs.List className="flex gap-3.5 overflow-x-auto overscroll-x-contain border-b border-ui-hair px-3 [scrollbar-width:none]">
          {tabs.map((t) => (
            <Tabs.Trigger
              key={t.id}
              value={t.id}
              className="relative -mb-px inline-flex h-10 shrink-0 items-center gap-1.5 px-0.5 text-[13px] font-medium whitespace-nowrap text-ui-ink-soft transition-colors outline-none hover:text-ui-ink focus-visible:ring-2 focus-visible:ring-ui-accent data-[state=active]:text-ui-ink"
            >
              {t.label}
              {t.count !== undefined && (
                <Digits
                  text={String(t.count)}
                  className="font-ui-mono text-[11px] text-ui-ink-soft"
                />
              )}
              {value === t.id && (
                <motion.span
                  layoutId="count-tabs-underline"
                  transition={springs.smooth}
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-ui-ink"
                />
              )}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </LayoutGroup>
      {children}
    </Tabs.Root>
  );
}

const inbox = {
  updates: {
    label: 'Updates',
    rows: ['Rigging: Blocked → On track', 'Taco Oso power: 1 × 20A'],
  },
  decisions: {
    label: 'Decisions',
    rows: ['Porta-potty totals for Pip', 'Walk-through date: Oct 6 or 8'],
  },
  approvals: {
    label: 'Approvals',
    rows: ['Approve 6 marketing payouts', 'Generator deposit · $850'],
  },
  mentions: { label: 'Mentions', rows: ['@Quill in #freakuency-talent', '@Quill in #marketing'] },
};

type InboxId = keyof typeof inbox;
const ids = Object.keys(inbox) as InboxId[];

export function CountTabsDemo() {
  const [value, setValue] = useState<InboxId>('decisions');
  const [counts, setCounts] = useState<Record<InboxId, number>>({
    updates: 23,
    decisions: 10,
    approvals: 5,
    mentions: 8,
  });
  const clearOne = () => setCounts((c) => ({ ...c, [value]: Math.max(0, c[value] - 1) }));

  return (
    <div className="w-full max-w-[380px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <CountTabs
        tabs={ids.map((id) => ({ id, label: inbox[id].label, count: counts[id] }))}
        value={value}
        onValueChange={(v) => setValue(ids.find((id) => id === v) ?? value)}
      >
        {ids.map((id) => (
          <Tabs.Content key={id} value={id} className="outline-none">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.ul
                key={id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springs.smooth}
                className="p-1.5"
              >
                {inbox[id].rows.map((row) => (
                  <li key={row} className="flex h-8 items-center px-2 text-[13px]">
                    <span className="truncate">{row}</span>
                  </li>
                ))}
              </motion.ul>
            </AnimatePresence>
          </Tabs.Content>
        ))}
      </CountTabs>
      <div className="flex h-10 items-center justify-between border-t border-ui-hair pr-1.5 pl-3.5 text-[12px] text-ui-ink-soft">
        <span className="font-ui-mono tabular-nums">{counts[value]} open</span>
        <button
          type="button"
          onClick={clearOne}
          disabled={counts[value] === 0}
          className="inline-flex h-7 items-center rounded-ui-md border border-ui-hair bg-ui-surface px-2.5 text-[13px] font-medium text-ui-ink shadow-ui-sm outline-none focus-visible:ring-2 focus-visible:ring-ui-accent disabled:opacity-40"
        >
          Clear one
        </button>
      </div>
    </div>
  );
}
