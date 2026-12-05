import { useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { Checkbox } from 'radix-ui';
import { iconStroke } from '@motion-ui/tokens';
import { springs } from '../springs';
import { cx } from '../cx';
import { Digits, focusRing } from './shared';

export type Task = { readonly id: string; readonly title: string; readonly note: string };

export function TaskCheck({
  task,
  done,
  onDoneChange,
}: {
  task: Task;
  done: boolean;
  onDoneChange: (done: boolean) => void;
}) {
  return (
    <label className="flex min-h-[46px] cursor-pointer items-center gap-3 px-3 py-1.5">
      <Checkbox.Root
        checked={done}
        onCheckedChange={(v) => onDoneChange(v === true)}
        aria-label={task.title}
        className={cx(
          'relative grid size-4 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_var(--ui-ink-faint)]',
          focusRing,
        )}
      >
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full bg-ui-ok"
          initial={false}
          animate={{ scale: done ? 1 : 0 }}
          transition={springs.snappy}
        />
        <Checkbox.Indicator forceMount className="relative text-ui-accent-ink">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
            <motion.path
              d="M20 6 9 17l-5-5"
              stroke="currentColor"
              strokeWidth={iconStroke}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: done ? 1 : 0 }}
              transition={springs.smooth}
            />
          </svg>
        </Checkbox.Indicator>
      </Checkbox.Root>
      <motion.span
        className="flex min-w-0 flex-col"
        initial={false}
        animate={{ opacity: done ? 0.55 : 1 }}
        transition={springs.smooth}
      >
        <span className="relative self-start truncate text-[13px] font-semibold">
          {task.title}
          <motion.span
            aria-hidden
            className="absolute inset-x-0 top-1/2 h-px bg-ui-ink"
            style={{ originX: 0 }}
            initial={false}
            animate={{ scaleX: done ? 1 : 0 }}
            transition={springs.smooth}
          />
        </span>
        <span className="truncate text-[12px] text-ui-ink-soft">{task.note}</span>
      </motion.span>
    </label>
  );
}

const tasks: readonly Task[] = [
  {
    id: 'porta',
    title: 'Send Pip the porta-potty totals',
    note: 'The needs count, not the quote',
  },
  { id: 'payouts', title: 'Approve 6 marketing payouts', note: "September, Pip's request" },
  { id: 'lua', title: 'Counter Ziggy Moonpie at $2k all-in', note: 'Scout · from email, 71%' },
  { id: 'moonbeam', title: 'Lock Moonbeam Mill 2027 venue', note: "Gumdrop's Warehouse again?" },
];

function Section({ title, count }: { title: string; count: number }) {
  return (
    <motion.div
      layout="position"
      transition={springs.smooth}
      className="relative z-[2] flex h-8 items-center gap-2 border-b border-ui-hair bg-ui-surface px-3"
    >
      <span className="text-[12.5px] font-semibold">{title}</span>
      <Digits text={String(count)} className="font-ui-mono text-[11px] text-ui-ink-soft" />
    </motion.div>
  );
}

export function TaskCheckDemo() {
  const [done, setDone] = useState<string[]>(['moonbeam']);
  const open = tasks.filter((t) => !done.includes(t.id));
  const closed = done.flatMap((id) => tasks.find((t) => t.id === id) ?? []);

  const row = (t: Task) => (
    <motion.li
      key={t.id}
      layout="position"
      transition={springs.lazy}
      className="relative z-[1] border-b border-ui-hair bg-ui-surface last:border-b-0"
    >
      <TaskCheck
        task={t}
        done={done.includes(t.id)}
        onDoneChange={(v) => setDone((d) => (v ? [t.id, ...d] : d.filter((id) => id !== t.id)))}
      />
    </motion.li>
  );

  return (
    <div className="h-[268px] w-full max-w-[340px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <LayoutGroup id="task-check">
        <Section title="Today" count={open.length} />
        <ul>{open.map(row)}</ul>
        <Section title="Done" count={closed.length} />
        <ul>{closed.map(row)}</ul>
      </LayoutGroup>
    </div>
  );
}
