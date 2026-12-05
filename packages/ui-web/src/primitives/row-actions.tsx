import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { animate, motion, useMotionValue, type PanInfo } from 'motion/react';
import { Ellipsis, RefreshCw, ScanLine, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { cx } from '../cx';
import { springs } from '../springs';
import { iconButton } from './ui';

export type RowAction = {
  label: string;
  icon: ComponentType;
  tone: 'accent' | 'neutral' | 'danger';
  onAction: () => void;
};

const ACTION_W = 68;

const tones = {
  accent: 'bg-ui-accent text-ui-accent-ink',
  neutral: 'bg-ui-raised text-ui-ink',
  danger: 'bg-ui-danger text-ui-accent-ink',
} satisfies Record<RowAction['tone'], string>;

/** A row whose actions grow in from its trailing edge. Tap the row, swipe it left, or press the menu button. */
export function ActionRow({
  children,
  actions,
  label,
  open,
  onOpenChange,
}: {
  children: ReactNode;
  actions: readonly RowAction[];
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const full = actions.length * ACTION_W;
  const width = useMotionValue(0);
  const panStart = useRef(0);
  const panned = useRef(false);
  const actionsId = useId();

  useEffect(() => {
    const controls = animate(width, open ? full : 0, springs.smooth);
    return () => controls.stop();
  }, [open, full, width]);

  const settle = (_: PointerEvent, { velocity }: PanInfo) => {
    const next = velocity.x < -300 || (velocity.x < 300 && width.get() > full / 2);
    onOpenChange(next);
    // Settle even when the state does not change, since the effect only fires on a change.
    animate(width, next ? full : 0, springs.smooth);
  };

  return (
    <div className="flex items-stretch overflow-hidden">
      <motion.div
        onPointerDown={() => (panned.current = false)}
        onPanStart={() => {
          panned.current = true;
          panStart.current = width.get();
        }}
        onPan={(_, { offset }) =>
          width.set(Math.min(full * 1.08, Math.max(0, panStart.current - offset.x)))
        }
        onPanEnd={settle}
        onClick={() => {
          if (!panned.current) onOpenChange(!open);
        }}
        className="flex min-w-0 flex-1 cursor-pointer touch-pan-y items-center gap-2 py-2.5 pr-1.5 pl-4 select-none"
      >
        <div className="min-w-0 flex-1">{children}</div>
        <button
          aria-label={`Actions for ${label}`}
          aria-expanded={open}
          aria-controls={actionsId}
          onClick={(e) => {
            e.stopPropagation();
            onOpenChange(!open);
          }}
          className={iconButton}
        >
          <Ellipsis />
        </button>
      </motion.div>
      <motion.div style={{ width }} className="flex shrink-0 justify-end overflow-hidden">
        <div id={actionsId} inert={!open} className="flex shrink-0">
          {actions.map(({ label: actionLabel, icon: Icon, tone, onAction }) => (
            <button
              key={actionLabel}
              onClick={() => {
                onAction();
                onOpenChange(false);
              }}
              style={{ width: ACTION_W }}
              className={cx(
                'flex shrink-0 flex-col items-center justify-center gap-1 text-[12px] font-medium outline-offset-[-3px]',
                tones[tone],
              )}
            >
              <Icon />
              {actionLabel}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

type Guest = { id: string; name: string; ticket: string; in: boolean };

const initial: Guest[] = [
  { id: 'juniper', name: 'Juniper Fizz', ticket: 'GA · 2 tickets', in: false },
  { id: 'dre', name: 'Biscuit Okonkwo-Lark', ticket: 'VIP balcony', in: false },
  { id: 'sol', name: 'Tansy Kettle', ticket: 'GA · comp from Crumpet Club', in: true },
];

export function RowActionsDemo() {
  const [guests, setGuests] = useState(initial);
  const [openId, setOpenId] = useState<string | null>('dre');

  const toggleIn = (id: string) =>
    setGuests((gs) => gs.map((g) => (g.id === id ? { ...g, in: !g.in } : g)));

  return (
    <div className="w-full max-w-[340px] divide-y divide-ui-hair overflow-hidden rounded-ui-lg bg-ui-surface shadow-ui-sm">
      {guests.map((g) => (
        <ActionRow
          key={g.id}
          label={g.name}
          open={openId === g.id}
          onOpenChange={(open) => setOpenId(open ? g.id : null)}
          actions={[
            {
              label: g.in ? 'Undo' : 'Check in',
              icon: g.in ? Undo2 : ScanLine,
              tone: 'accent',
              onAction: () => toggleIn(g.id),
            },
            {
              label: 'Transfer',
              icon: RefreshCw,
              tone: 'neutral',
              onAction: () => toast('Transfer link sent', { description: g.name }),
            },
          ]}
        >
          <div className="flex items-center gap-2">
            <span className="truncate text-[15px] font-medium tracking-[-0.01em]">{g.name}</span>
            {g.in && (
              <span className="rounded-ui-pill bg-ui-ok/14 px-1.5 py-px font-ui-mono text-[11px] text-ui-ok">
                in
              </span>
            )}
          </div>
          <div className="truncate text-[13px] text-ui-ink-soft">{g.ticket}</div>
        </ActionRow>
      ))}
    </div>
  );
}
