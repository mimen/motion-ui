import { useEffect, useState, type ComponentType } from 'react';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import { Inbox, MessageCircle, Ticket } from 'lucide-react';
import { cx } from '../cx';
import { springs } from '../springs';

const tones = {
  accent: 'bg-ui-accent text-ui-accent-ink',
  danger: 'bg-ui-danger text-ui-accent-ink',
  quiet: 'bg-ui-raised text-ui-ink-soft',
} as const;

/** A count pill. A new value rolls in from the direction it moved, and the pill pops once. */
export function Badge({
  count,
  max = 99,
  tone = 'accent',
}: {
  count: number;
  max?: number | undefined;
  tone?: keyof typeof tones | undefined;
}) {
  const [last, setLast] = useState(count);
  const [up, setUp] = useState(true);
  if (count !== last) {
    setUp(count > last);
    setLast(count);
  }
  const text = count > max ? `${max}+` : String(count);
  const [scope, animate] = useAnimate<HTMLSpanElement>();

  useEffect(() => {
    if (scope.current) animate(scope.current, { scale: [1.2, 1] }, springs.snappy);
  }, [text, animate, scope]);

  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <motion.span
          ref={scope}
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={springs.snappy}
          className={cx(
            'relative inline-grid h-5 min-w-5 place-items-center overflow-hidden rounded-ui-pill px-1.5 font-ui-mono text-[11px] leading-none font-medium tabular-nums',
            tones[tone],
          )}
        >
          <AnimatePresence initial={false} mode="popLayout" custom={up}>
            <motion.span
              key={text}
              custom={up}
              variants={{
                enter: (goingUp: boolean) => ({ y: goingUp ? 12 : -12, opacity: 0 }),
                exit: (goingUp: boolean) => ({ y: goingUp ? -12 : 12, opacity: 0 }),
              }}
              initial="enter"
              animate={{ y: 0, opacity: 1 }}
              exit="exit"
              transition={springs.snappy}
            >
              {text}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </AnimatePresence>
  );
}

type Row = {
  id: string;
  label: string;
  icon: ComponentType;
  count: number;
  tone: 'accent' | 'danger' | 'quiet';
};

export function BadgeDemo() {
  const [rows, setRows] = useState<Row[]>([
    { id: 'inbox', label: 'Promoter inbox', icon: Inbox, count: 3, tone: 'accent' },
    { id: 'orders', label: 'New orders', icon: Ticket, count: 97, tone: 'quiet' },
    { id: 'flags', label: 'Flagged chats', icon: MessageCircle, count: 1, tone: 'danger' },
  ]);
  const bump = (id: string, by: number) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, count: Math.max(0, r.count + by) } : r)));

  return (
    <div className="w-full max-w-[320px] divide-y divide-ui-hair rounded-ui-lg bg-ui-surface px-2 shadow-ui-sm">
      {rows.map(({ id, label, icon: Icon, count, tone }) => (
        <div key={id} className="flex h-13 items-center gap-3 pl-2">
          <span className="text-ui-ink-soft">
            <Icon />
          </span>
          <span className="flex-1 text-[15px]">{label}</span>
          <Badge count={count} tone={tone} />
          <span className="flex">
            <button
              aria-label={`One fewer ${label.toLowerCase()}`}
              onClick={() => bump(id, -1)}
              className="grid size-9 place-items-center rounded-ui-md font-ui-mono text-[15px] text-ui-ink-soft outline-offset-2 active:scale-[0.94]"
            >
              −
            </button>
            <button
              aria-label={`One more ${label.toLowerCase()}`}
              onClick={() => bump(id, 1)}
              className="grid size-9 place-items-center rounded-ui-md font-ui-mono text-[15px] text-ui-ink-soft outline-offset-2 active:scale-[0.94]"
            >
              +
            </button>
          </span>
        </div>
      ))}
    </div>
  );
}
