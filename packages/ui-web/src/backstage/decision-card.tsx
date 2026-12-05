import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ToggleGroup } from 'radix-ui';
import { ArrowRight, Check, CornerUpLeft } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { focusRing, useTone } from './shared';

export type Outcome = {
  readonly id: string;
  readonly label: string;
  readonly receipt: string;
  /** Tints the receipt's badge. Neutral when omitted. */
  readonly tone?: 'ok' | 'warn' | 'danger' | undefined;
};

export type Change = { readonly field: string; readonly from: string; readonly to: string };

function Receipt({
  receipt,
  tone,
  by,
  onUndo,
}: {
  receipt: string;
  tone: Outcome['tone'];
  by: string;
  onUndo: (() => void) | undefined;
}) {
  const { ink, fill } = useTone(tone ?? 'neutral');
  return (
    <motion.div
      key="receipt"
      initial={{ opacity: 0, filter: 'blur(4px)', y: 6 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      exit={{ opacity: 0, filter: 'blur(4px)', y: -6 }}
      transition={springs.smooth}
      className="flex items-center gap-2.5"
    >
      <motion.span
        className="grid size-6 shrink-0 place-items-center rounded-full"
        style={{ backgroundColor: fill, color: ink }}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={springs.snappy}
      >
        <Check size={14} />
      </motion.span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-semibold">{receipt}</div>
        <div className="font-ui-mono text-[11.5px] text-ui-ink-soft">{by}</div>
      </div>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className={cx(
            'inline-flex h-7 items-center gap-1 rounded-ui-md px-2 text-[12.5px] font-medium text-ui-ink-soft hover:bg-ui-raised hover:text-ui-ink',
            focusRing,
          )}
        >
          <CornerUpLeft size={13} />
          Undo
        </button>
      )}
    </motion.div>
  );
}

/**
 * A proposed change and the outcomes it can get. decided is the chosen outcome's id, owned by the
 * caller; once set, the card shows that outcome's receipt verbatim. Undo shows only when
 * undoable is true and onUndo is given.
 */
export function DecisionCard({
  source,
  title,
  changes,
  confidence,
  outcomes,
  decided,
  by,
  onDecide,
  undoable = true,
  onUndo,
}: {
  source: string;
  title: string;
  changes: readonly Change[];
  confidence: string;
  outcomes: readonly Outcome[];
  decided: string | null;
  by: string;
  onDecide: (id: string) => void;
  undoable?: boolean | undefined;
  onUndo?: (() => void) | undefined;
}) {
  const outcome = outcomes.find((o) => o.id === decided);
  return (
    <article className="w-full overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <header className="px-3.5 pt-3">
        <div className="text-[11.5px] text-ui-ink-soft">{source}</div>
        <h3 className="mt-0.5 text-[14px] leading-5 font-semibold tracking-[-0.01em]">{title}</h3>
      </header>
      <AnimatePresence initial={false}>
        {outcome === undefined ? (
          <motion.div
            key="ask"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={springs.smooth}
            className="overflow-hidden"
          >
            <dl className="mt-2 px-3.5 text-[12.5px]">
              {changes.map((c) => (
                <div
                  key={c.field}
                  className="flex h-[30px] items-center gap-2 border-b border-ui-hair last:border-b-0"
                >
                  <dt className="w-[76px] shrink-0 text-ui-ink-soft">{c.field}</dt>
                  <dd className="flex min-w-0 items-center gap-1.5">
                    <s className="text-ui-ink-faint">{c.from}</s>
                    <ArrowRight size={12} className="shrink-0 text-ui-ink-faint" />
                    <span className="truncate font-semibold">{c.to}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="px-3.5 pt-1.5 text-[12px] text-ui-warn">{confidence}</p>
            <div className="p-3.5 pt-2.5">
              <ToggleGroup.Root
                type="single"
                aria-label="Disposition"
                onValueChange={(v) => v && onDecide(v)}
                className="inline-flex gap-px rounded-ui-md bg-ui-raised p-0.5"
              >
                {outcomes.map((o) => (
                  <ToggleGroup.Item
                    key={o.id}
                    value={o.id}
                    className={cx(
                      'h-7 rounded-[5px] px-2.5 text-[12.5px] font-medium text-ui-ink-soft hover:bg-ui-surface hover:text-ui-ink hover:shadow-[0_0_0_1px_var(--ui-hair)]',
                      focusRing,
                    )}
                  >
                    {o.label}
                  </ToggleGroup.Item>
                ))}
              </ToggleGroup.Root>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={springs.smooth}
            className="overflow-hidden"
          >
            <div className="mx-3.5 mt-2.5 mb-3.5 rounded-ui-md border border-dashed border-ui-hair p-2.5">
              <Receipt
                receipt={outcome.receipt}
                tone={outcome.tone}
                by={by}
                onUndo={undoable ? onUndo : undefined}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

const demoOutcomes: readonly Outcome[] = [
  { id: 'approve', label: 'Approve', receipt: 'Approved', tone: 'ok' },
  { id: 'hold', label: 'Hold', receipt: 'On hold', tone: 'warn' },
  { id: 'defer', label: 'Defer', receipt: 'Deferred to Oct 1' },
  { id: 'clear', label: 'Clear', receipt: 'Cleared' },
];

export function DecisionCardDemo() {
  const [decided, setDecided] = useState<string | null>(null);
  return (
    <div className="w-full max-w-[360px]">
      <DecisionCard
        source="Scout · Freakuency 2026 · 40m ago"
        title="Pocket Comet Agency countered: Ziggy Moonpie at $2,000 all-in"
        changes={[
          { field: 'Fee', from: '$1,800', to: '$2,000' },
          { field: 'Deal type', from: 'Guarantee', to: 'All-in' },
          { field: 'Hotel', from: 'None', to: 'Included' },
        ]}
        confidence="71% confidence. A counter, not a confirmation."
        outcomes={demoOutcomes}
        decided={decided}
        by="Quill · Sep 24, 2:41 PM"
        onDecide={setDecided}
        onUndo={() => setDecided(null)}
      />
    </div>
  );
}
