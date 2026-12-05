import { useRef, useState, type ReactNode } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import { AlarmClock, Archive, RotateCcw } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { focusRing, useTone } from './shared';

export type Triage = 'archive' | 'snooze';

const COMMIT = 96;

function RowButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cx(
        'grid size-7 place-items-center rounded-ui-md text-ui-ink-soft hover:bg-ui-raised hover:text-ui-ink',
        focusRing,
      )}
    >
      {children}
    </button>
  );
}

/**
 * An inbox row. Swipe right past the threshold to archive, left to snooze; the visible buttons do
 * the same without a gesture.
 */
export function TriageRow({
  title,
  meta,
  onTriage,
}: {
  title: string;
  meta: string;
  onTriage: (action: Triage) => void;
}) {
  const x = useMotionValue(0);
  const width = useRef(320);
  const archive = useTone('ok');
  const snooze = useTone('warn');
  const background = useTransform(x, (v) => (v >= 0 ? archive.fill : snooze.fill));
  const reveal = useTransform(x, [-COMMIT, -24, 0, 24, COMMIT], [1, 0.4, 0, 0.4, 1]);
  const [armed, setArmed] = useState<Triage | null>(null);

  const fling = (action: Triage) => {
    animate(x, (action === 'archive' ? 1 : -1) * width.current, springs.smooth).then(() =>
      onTriage(action),
    );
  };

  const onDrag = (_: unknown, info: PanInfo) =>
    setArmed(info.offset.x > COMMIT ? 'archive' : info.offset.x < -COMMIT ? 'snooze' : null);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const action =
      info.offset.x > COMMIT || info.velocity.x > 600
        ? 'archive'
        : info.offset.x < -COMMIT || info.velocity.x < -600
          ? 'snooze'
          : null;
    setArmed(null);
    if (action) fling(action);
    else animate(x, 0, springs.smooth);
  };

  return (
    <motion.div
      ref={(el) => {
        if (el) width.current = el.offsetWidth;
      }}
      className="relative overflow-hidden"
      style={{ background }}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 flex items-center justify-between px-4 text-[12.5px] font-medium"
        style={{ opacity: reveal }}
      >
        <motion.span
          className="flex items-center gap-1.5"
          style={{ color: archive.ink }}
          animate={{ scale: armed === 'archive' ? 1.08 : 1 }}
          transition={springs.snappy}
        >
          <Archive size={15} />
          Archive
        </motion.span>
        <motion.span
          className="flex items-center gap-1.5"
          style={{ color: snooze.ink }}
          animate={{ scale: armed === 'snooze' ? 1.08 : 1 }}
          transition={springs.snappy}
        >
          Snooze
          <AlarmClock size={15} />
        </motion.span>
      </motion.div>
      <motion.div
        drag="x"
        dragDirectionLock
        dragMomentum={false}
        dragElastic={0.9}
        dragConstraints={{ left: 0, right: 0 }}
        onDrag={onDrag}
        onDragEnd={onDragEnd}
        style={{ x, touchAction: 'pan-y' }}
        className="relative flex h-[52px] cursor-grab items-center gap-2 border-b border-ui-hair bg-ui-surface pr-2 pl-3 select-none active:cursor-grabbing"
      >
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium">{title}</div>
          <div className="truncate text-[12px] text-ui-ink-soft">{meta}</div>
        </div>
        <RowButton label={`Snooze ${title}`} onClick={() => fling('snooze')}>
          <AlarmClock size={15} />
        </RowButton>
        <RowButton label={`Archive ${title}`} onClick={() => fling('archive')}>
          <Archive size={15} />
        </RowButton>
      </motion.div>
    </motion.div>
  );
}

const seed = [
  { id: 'a', title: 'Porta-potty totals to Pip', meta: 'Draft · iMessage · 3d' },
  { id: 'b', title: 'Return the main-stage sound bid', meta: 'Exec Sync · carried twice' },
  { id: 'c', title: 'Fire marshal walk-through date', meta: 'Exec Sync · no owner' },
  { id: 'd', title: 'Approve 6 marketing payouts', meta: '$1,240 · Pip T.' },
];

export function TriageRowDemo() {
  const [rows, setRows] = useState(seed);
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="w-full max-w-[360px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <div className="flex h-9 items-center justify-between border-b border-ui-hair pr-1.5 pl-3 text-[12px] text-ui-ink-soft">
        <span aria-live="polite">{last ?? 'Swipe a row, or use its buttons'}</span>
        <button
          type="button"
          onClick={() => {
            setRows(seed);
            setLast(null);
          }}
          disabled={rows.length === seed.length}
          className={cx(
            'inline-flex h-7 items-center gap-1 rounded-ui-md px-2 font-medium hover:text-ui-ink disabled:opacity-0',
            focusRing,
          )}
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>
      <div className="-mb-px">
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.div
              key={r.id}
              exit={{ height: 0, opacity: 0 }}
              transition={springs.smooth}
              className="overflow-hidden"
            >
              <TriageRow
                title={r.title}
                meta={r.meta}
                onTriage={(action) => {
                  setRows((all) => all.filter((x) => x.id !== r.id));
                  setLast(`${action === 'archive' ? 'Archived' : 'Snoozed'} · ${r.title}`);
                }}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        {rows.length === 0 && (
          <div className="grid h-[52px] place-items-center text-[13px] text-ui-ink-soft">
            Inbox zero
          </div>
        )}
      </div>
    </div>
  );
}
