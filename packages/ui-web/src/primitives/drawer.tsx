import { useState } from 'react';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { Clock, MapPin, Music2, Users } from 'lucide-react';
import { springs as table, toPhysics } from '@motion-ui/tokens';
import { cx } from '../cx';
import { springs } from '../springs';
import { button, heading, scrim, subtle, surface, useOpen, type OverlayProps } from './ui';

const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 500;
// The snap back after a short drag rides the smooth preset, like every other move.
const { stiffness, damping } = toPhysics(table.smooth);

export function Drawer({
  trigger,
  title,
  description,
  children,
  open: openProp,
  onOpenChange,
}: OverlayProps) {
  const [open, setOpen] = useOpen(openProp, onOpenChange);
  const drag = useDragControls();

  const release = (_: PointerEvent, { offset, velocity }: PanInfo) => {
    if (offset.y > CLOSE_DISTANCE || velocity.y > CLOSE_VELOCITY) setOpen(false);
  };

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
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={springs.smooth}
                drag="y"
                dragListener={false}
                dragControls={drag}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.04, bottom: 1 }}
                dragTransition={{ bounceStiffness: stiffness, bounceDamping: damping }}
                onDragEnd={release}
                className={cx(
                  surface,
                  'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85vh] w-full max-w-[520px] flex-col rounded-t-ui-lg border-b-0 px-5 pb-[max(20px,env(safe-area-inset-bottom))] outline-none',
                )}
              >
                <div
                  onPointerDown={(e) => drag.start(e)}
                  className="-mx-5 flex h-7 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
                >
                  <span aria-hidden className="h-1.5 w-10 rounded-full bg-ui-ink-faint/60" />
                </div>
                <DialogPrimitive.Title className={heading}>{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description className={cx(subtle, 'mt-1')}>
                  {description}
                </DialogPrimitive.Description>
                {children}
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

const details = [
  { icon: Clock, label: 'Doors 9 PM · Last entry 1 AM' },
  { icon: MapPin, label: 'The Belasco, Los Angeles' },
  { icon: Music2, label: 'Crumpet Club, Glimmer Vale, Fizzwig' },
  { icon: Users, label: '21+ · 412 going' },
] as const;

export function DrawerDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex w-full max-w-[300px] flex-col items-center gap-3">
      <Drawer
        open={open}
        onOpenChange={setOpen}
        trigger={<button className={button.primary}>Event details</button>}
        title="Palm Tree Rave"
        description="Fri, Nov 7. Drag the handle down or tap outside to close."
      >
        <ul className="mt-4 flex flex-col divide-y divide-ui-hair">
          {details.map(({ icon: Icon, label }) => (
            <li key={label} className="flex h-11 items-center gap-3 text-[15px]">
              <span className="text-ui-ink-soft">
                <Icon />
              </span>
              {label}
            </li>
          ))}
        </ul>
        <button onClick={() => setOpen(false)} className={cx(button.primary, 'mt-4 w-full')}>
          Get tickets · $38
        </button>
      </Drawer>
      <p className="text-[13px] text-ui-ink-soft">Palm Tree Rave · Fri, Nov 7</p>
    </div>
  );
}
