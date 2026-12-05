import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { CalendarDays, MapPin, SlidersHorizontal, X } from 'lucide-react';
import { cx } from '../cx';
import { springs } from '../springs';
import { Checkbox } from './checkbox';
import {
  button,
  heading,
  iconButton,
  scrim,
  subtle,
  surface,
  useOpen,
  type OverlayProps,
} from './ui';

export function Sheet({
  trigger,
  title,
  description,
  children,
  open: openProp,
  onOpenChange,
  side = 'right',
}: OverlayProps & { side?: 'left' | 'right' }) {
  const [open, setOpen] = useOpen(openProp, onOpenChange);
  const away = side === 'right' ? '100%' : '-100%';

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay forceMount asChild>
              <motion.div
                className={scrim}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={springs.smooth}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content forceMount asChild>
              <motion.div
                initial={{ x: away }}
                animate={{ x: 0 }}
                exit={{ x: away }}
                transition={springs.smooth}
                className={cx(
                  surface,
                  'fixed inset-y-0 z-50 flex w-[min(360px,86vw)] flex-col p-5 outline-none',
                  side === 'right'
                    ? 'right-0 border-y-0 border-r-0'
                    : 'left-0 border-y-0 border-l-0',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <DialogPrimitive.Title className={heading}>{title}</DialogPrimitive.Title>
                    <DialogPrimitive.Description className={cx(subtle, 'mt-1')}>
                      {description}
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close
                    aria-label="Close"
                    className={cx(iconButton, '-mt-1 -mr-2')}
                  >
                    <X />
                  </DialogPrimitive.Close>
                </div>
                {children}
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

const filters = [
  { id: 'tonight', label: 'Tonight', icon: CalendarDays },
  { id: 'weekend', label: 'This weekend', icon: CalendarDays },
  { id: 'dtla', label: 'Downtown LA', icon: MapPin },
  { id: 'sd', label: 'San Diego', icon: MapPin },
] as const;

export function SheetDemo() {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set(['weekend', 'dtla']));
  const toggle = (id: string, on: boolean) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="flex flex-col items-center gap-3">
      <Sheet
        trigger={
          <button className={button.quiet}>
            <SlidersHorizontal />
            Filter events
            <span className="grid h-5 min-w-5 place-items-center rounded-ui-pill bg-ui-accent px-1.5 font-ui-mono text-[11px] text-ui-accent-ink">
              {picked.size}
            </span>
          </button>
        }
        title="Filter events"
        description="Only shows that match every filter stay on the list."
      >
        <div className="mt-5 flex flex-col divide-y divide-ui-hair">
          {filters.map(({ id, label, icon: Icon }) => (
            <label key={id} className="flex h-12 items-center gap-3 text-[15px]">
              <Icon />
              <span className="flex-1">{label}</span>
              <Checkbox checked={picked.has(id)} onCheckedChange={(on) => toggle(id, on)} />
            </label>
          ))}
        </div>
        <DialogPrimitive.Close className={cx(button.primary, 'mt-auto w-full')}>
          Show {picked.size ? 24 - picked.size * 5 : 31} events
        </DialogPrimitive.Close>
      </Sheet>
      <p className="text-[13px] text-ui-ink-soft">31 shows this month</p>
    </div>
  );
}
