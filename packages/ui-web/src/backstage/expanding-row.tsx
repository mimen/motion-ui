import { useId, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, TriangleAlert } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { ChecklistProgress } from './checklist-progress';
import { StatusPill, type Status } from './status-pill';
import { Initials, people } from './shared';

type Size = 'sm' | 'md';

/** sm is the redesign's dense 28px row; md is the roomier 34px card row. */
const rowSize: Record<Size, string> = { sm: 'h-7 text-[12.5px]', md: 'h-[34px] text-[13px]' };

type Shared = {
  open: boolean;
  onToggle: () => void;
  detail: ReactNode;
  size?: Size | undefined;
};

export type ExpandingRowProps =
  | (Shared & { variant?: 'card' | undefined; cells: ReactNode })
  | (Shared & {
      /** Renders two `<tr>`s for a caller's `<tbody>`; each cell becomes a `<td>` after the chevron's. */
      variant: 'table';
      cells: readonly ReactNode[];
    });

function Chevron({ open }: { open: boolean }) {
  return (
    <motion.span
      animate={{ rotate: open ? 90 : 0 }}
      transition={springs.snappy}
      className="grid shrink-0 place-items-center text-ui-ink-faint"
    >
      <ChevronRight size={14} />
    </motion.span>
  );
}

const reveal = {
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: springs.smooth,
};

export function ExpandingRow(props: ExpandingRowProps) {
  const { open, onToggle, detail, size = 'md' } = props;
  const id = useId();

  if (props.variant === 'table') {
    return (
      <>
        <tr
          // The whole row is the pointer target; controls inside cells keep their own clicks.
          onClick={(e) => {
            if (!(e.target instanceof Element && e.target.closest('a, button, input, label')))
              onToggle();
          }}
          className={cx(
            'cursor-pointer border-b border-ui-hair hover:bg-ui-raised/60',
            rowSize[size],
            open && 'bg-ui-raised/50',
          )}
        >
          <td className="w-7 pl-1.5">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              aria-label="Details"
              onClick={onToggle}
              className="grid size-5 place-items-center rounded-ui-sm outline-none focus-visible:ring-2 focus-visible:ring-ui-accent"
            >
              <Chevron open={open} />
            </button>
          </td>
          {props.cells.map((cell, i) => (
            <td key={i} className="pr-3">
              {cell}
            </td>
          ))}
        </tr>
        <AnimatePresence initial={false}>
          {open && (
            <tr key="detail" className="border-b border-ui-hair bg-ui-raised/50">
              <td colSpan={props.cells.length + 1} className="p-0">
                <motion.div id={id} role="region" {...reveal} className="overflow-hidden">
                  {detail}
                </motion.div>
              </td>
            </tr>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <div className={cx('border-b border-ui-hair last:border-b-0', open && 'bg-ui-raised/50')}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={cx(
          'flex w-full items-center gap-2 pr-3 pl-2 text-left outline-none hover:bg-ui-raised/60 focus-visible:bg-ui-raised',
          rowSize[size],
        )}
      >
        <Chevron open={open} />
        {props.cells}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} role="region" {...reveal} className="overflow-hidden">
            {detail}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const phases = [
  {
    name: 'Announce',
    when: 'Sep 26',
    status: 'atRisk',
    owner: 0,
    done: 7,
    total: 9,
    blocker: 'Subsessions collab not accepted',
  },
  {
    name: 'Ticket tiers',
    when: 'Sep 30',
    status: 'atRisk',
    owner: 1,
    done: 2,
    total: 10,
    blocker: 'T1 low graphic not started, due Sep 27',
  },
  {
    name: 'Lineup phase 2',
    when: 'Oct 8',
    status: 'blocked',
    owner: 1,
    done: 1,
    total: 6,
    blocker: 'Doodlebug billing open in Talent',
  },
  {
    name: 'Email & SMS',
    when: 'Mondays',
    status: 'onTrack',
    owner: 3,
    done: 3,
    total: 8,
    blocker: null,
  },
] as const satisfies readonly {
  name: string;
  when: string;
  status: Status;
  owner: number;
  done: number;
  total: number;
  blocker: string | null;
}[];

export function ExpandingRowDemo() {
  const [open, setOpen] = useState<string | null>('Ticket tiers');
  return (
    <div className="w-full max-w-[380px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <div className="flex h-8 items-center gap-2 border-b border-ui-hair bg-ui-raised/40 pr-3 pl-[30px] text-[12px] text-ui-ink-soft">
        <span className="flex-1">Phase</span>
        <span className="w-[60px]">When</span>
        <span className="w-[78px]">Status</span>
      </div>
      {phases.map((p) => {
        const owner = people[p.owner] ?? people[0];
        return (
          <ExpandingRow
            key={p.name}
            open={open === p.name}
            onToggle={() => setOpen((o) => (o === p.name ? null : p.name))}
            cells={
              <>
                <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                <span className="w-[60px] font-ui-mono text-[12px] text-ui-ink-soft">{p.when}</span>
                <span className="w-[78px]">
                  <StatusPill status={p.status} />
                </span>
              </>
            }
            detail={
              <dl className="grid grid-cols-[64px_1fr] gap-x-3 gap-y-2 pt-1 pr-3 pb-3 pl-[30px] text-[12.5px]">
                <dt className="text-ui-ink-soft">Checklist</dt>
                <dd>
                  <ChecklistProgress done={p.done} total={p.total} width={72} />
                </dd>
                <dt className="text-ui-ink-soft">Owner</dt>
                <dd className="flex items-center gap-1.5 font-medium">
                  <Initials person={owner} />
                  {owner.name}
                </dd>
                <dt className="text-ui-ink-soft">Blocker</dt>
                <dd
                  className={cx(
                    'flex min-w-0 items-center gap-1.5',
                    p.blocker ? 'font-medium text-ui-warn' : 'text-ui-ink-faint',
                  )}
                >
                  {p.blocker && <TriangleAlert size={13} className="shrink-0" />}
                  <span className="truncate">{p.blocker ?? 'None'}</span>
                </dd>
              </dl>
            }
          />
        );
      })}
    </div>
  );
}
