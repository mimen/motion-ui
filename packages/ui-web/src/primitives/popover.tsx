import { useState, type ReactElement, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { Info, X } from 'lucide-react';
import { cx } from '../cx';
import { springs } from '../springs';
import { iconButton, surface } from './ui';

type Side = 'top' | 'right' | 'bottom' | 'left';

const offsets: Record<Side, { x: number; y: number }> = {
  top: { x: 0, y: 6 },
  bottom: { x: 0, y: -6 },
  left: { x: 6, y: 0 },
  right: { x: -6, y: 0 },
};

export function Popover({
  trigger,
  children,
  side = 'bottom',
  label,
}: {
  /** One focusable element; Radix merges its open handler and aria onto it. */
  trigger: ReactElement;
  children: ReactNode;
  side?: Side | undefined;
  label: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <AnimatePresence>
        {open && (
          <PopoverPrimitive.Portal forceMount>
            <PopoverPrimitive.Content
              forceMount
              asChild
              side={side}
              sideOffset={8}
              collisionPadding={12}
              aria-label={label}
            >
              <motion.div
                style={{ transformOrigin: 'var(--radix-popover-content-transform-origin)' }}
                initial={{ opacity: 0, scale: 0.9, ...offsets[side] }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, transition: springs.snappy }}
                transition={springs.snappy}
                className={cx(
                  surface,
                  'relative z-50 w-[min(280px,calc(100vw-24px))] rounded-ui-md p-4 pr-10 outline-none',
                )}
              >
                {children}
                <PopoverPrimitive.Close
                  aria-label="Close"
                  className={cx(iconButton, 'absolute top-2 right-2 size-8')}
                >
                  <X />
                </PopoverPrimitive.Close>
              </motion.div>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        )}
      </AnimatePresence>
    </PopoverPrimitive.Root>
  );
}

export function PopoverDemo() {
  return (
    <div className="flex w-full max-w-[300px] items-center justify-between gap-3 rounded-ui-lg bg-ui-surface p-4 shadow-ui-sm">
      <div>
        <div className="text-[13px] text-ui-ink-soft">Your payout</div>
        <div className="text-[28px] leading-tight font-semibold tracking-[-0.03em] tabular-nums">
          $4,812
        </div>
      </div>
      <Popover
        label="How payouts work"
        side="top"
        trigger={
          <button className="flex h-9 items-center gap-1.5 rounded-ui-pill bg-ui-raised px-3 text-[13px] font-medium text-ui-ink outline-offset-2 active:scale-[0.97]">
            <Info />
            How it's split
          </button>
        }
      >
        <div className="text-[15px] font-medium">Sunset Social settlement</div>
        <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 text-[13px]">
          <dt className="text-ui-ink-soft">Gross, 318 tickets</dt>
          <dd className="text-right tabular-nums">$12,084</dd>
          <dt className="text-ui-ink-soft">Venue and talent</dt>
          <dd className="text-right tabular-nums">−$5,210</dd>
          <dt className="text-ui-ink-soft">Promoter share, 70%</dt>
          <dd className="text-right font-medium tabular-nums">$4,812</dd>
        </dl>
      </Popover>
    </div>
  );
}
