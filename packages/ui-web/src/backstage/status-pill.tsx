import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check } from 'lucide-react';
import type { Tone } from '@motion-ui/tokens';
import { springs } from '../springs';
import { cx } from '../cx';
import { focusRing, useTone } from './shared';

export type Status = 'done' | 'onTrack' | 'started' | 'atRisk' | 'blocked' | 'notStarted';

const statuses: Record<Status, { label: string; tone: Tone; mark: 'check' | 'dot' | 'ring' }> = {
  done: { label: 'Done', tone: 'ok', mark: 'check' },
  onTrack: { label: 'On track', tone: 'ok', mark: 'dot' },
  started: { label: 'Started', tone: 'info', mark: 'dot' },
  atRisk: { label: 'At risk', tone: 'warn', mark: 'dot' },
  blocked: { label: 'Blocked', tone: 'danger', mark: 'dot' },
  notStarted: { label: 'Not started', tone: 'neutral', mark: 'ring' },
};

const order = Object.keys(statuses) as Status[];

const swap = {
  initial: { opacity: 0, filter: 'blur(3px)', y: 4 },
  animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
  exit: { opacity: 0, filter: 'blur(3px)', y: -4 },
  transition: springs.snappy,
};

/** A status as the redesign's tinted pill. Pass onClick to make it a control. */
export function StatusPill({ status, onClick }: { status: Status; onClick?: () => void }) {
  const { label, tone, mark } = statuses[status];
  const { ink, fill } = useTone(tone);
  const Tag = onClick ? motion.button : motion.span;
  return (
    <Tag
      layout
      {...(onClick ? { type: 'button' as const, onClick, whileTap: { scale: 0.96 } } : {})}
      initial={false}
      animate={{ backgroundColor: fill, color: ink }}
      transition={springs.smooth}
      style={{ borderRadius: 6 }}
      className={cx(
        'inline-flex h-[22px] items-center gap-[5px] overflow-hidden px-[7px] text-[12px] font-medium whitespace-nowrap',
        onClick && focusRing,
      )}
    >
      <span className="relative grid size-[13px] shrink-0 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={mark} {...swap} className="absolute inset-0 grid place-items-center">
            {mark === 'check' ? (
              <Check size={13} />
            ) : (
              <span
                className="size-[7px] rounded-full"
                style={
                  mark === 'dot' ? { background: ink } : { boxShadow: `inset 0 0 0 1.5px ${ink}` }
                }
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={label} layout="position" {...swap}>
          {label}
        </motion.span>
      </AnimatePresence>
    </Tag>
  );
}

const rows = [
  { phase: 'Key art', owner: 'Clover', status: 'done' },
  { phase: 'Announce', owner: 'Pip', status: 'atRisk' },
  { phase: 'Lineup phase 2', owner: 'Clover', status: 'blocked' },
  { phase: 'Creators & UGC', owner: 'Moss', status: 'started' },
  { phase: 'Meta ads', owner: 'Quill', status: 'notStarted' },
] as const satisfies readonly { phase: string; owner: string; status: Status }[];

export function StatusPillDemo() {
  const [picked, setPicked] = useState<Status[]>(rows.map((r) => r.status));
  const advance = (i: number) =>
    setPicked((all) =>
      all.map((s, j) => (j === i ? (order[(order.indexOf(s) + 1) % order.length] ?? s) : s)),
    );
  return (
    <div className="w-full max-w-[340px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface text-[13px]">
      {rows.map((row, i) => (
        <div
          key={row.phase}
          className="flex h-[38px] items-center justify-between gap-3 border-b border-ui-hair px-3 last:border-b-0"
        >
          <span className="min-w-0 truncate font-medium">{row.phase}</span>
          <StatusPill status={picked[i] ?? row.status} onClick={() => advance(i)} />
        </div>
      ))}
    </div>
  );
}
