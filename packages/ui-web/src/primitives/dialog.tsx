import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { Send, Ticket, X } from 'lucide-react';
import { toast } from 'sonner';
import { cx } from '../cx';
import { springs } from '../springs';
import {
  button,
  field,
  heading,
  iconButton,
  scrim,
  subtle,
  surface,
  useOpen,
  type OverlayProps,
} from './ui';

// The content sits centred in the viewport, so the trigger's offset from centre is its origin.
const originOf = (el: Element) => {
  const r = el.getBoundingClientRect();
  const dx = r.left + r.width / 2 - window.innerWidth / 2;
  const dy = r.top + r.height / 2 - window.innerHeight / 2;
  return `calc(50% + ${dx}px) calc(50% + ${dy}px)`;
};

export function Dialog({
  trigger,
  title,
  description,
  children,
  open: openProp,
  onOpenChange,
}: OverlayProps) {
  const [open, setOpen] = useOpen(openProp, onOpenChange);
  const [origin, setOrigin] = useState('50% 50%');

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger
        asChild
        onClick={(e: MouseEvent) => setOrigin(originOf(e.currentTarget))}
      >
        {trigger}
      </DialogPrimitive.Trigger>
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
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <DialogPrimitive.Content forceMount asChild>
                <motion.div
                  style={{ transformOrigin: origin }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.4, transition: springs.snappy }}
                  transition={springs.smooth}
                  className={cx(
                    surface,
                    'pointer-events-auto relative w-full max-w-[400px] rounded-ui-lg p-5 outline-none',
                  )}
                >
                  <DialogPrimitive.Title className={cx(heading, 'pr-10')}>
                    {title}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className={cx(subtle, 'mt-1.5')}>
                    {description}
                  </DialogPrimitive.Description>
                  {children}
                  <DialogPrimitive.Close
                    aria-label="Close"
                    className={cx(iconButton, 'absolute top-3 right-3')}
                  >
                    <X />
                  </DialogPrimitive.Close>
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-[300px] flex-col items-center gap-4">
      <div className="flex w-full items-center gap-3 rounded-ui-lg bg-ui-surface p-3 shadow-ui-sm">
        <span className="grid size-10 place-items-center rounded-ui-md bg-ui-accent text-ui-accent-ink">
          <Ticket />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-medium tracking-[-0.01em]">Sunset Social</div>
          <div className="text-[13px] text-ui-ink-soft">GA · Sat, Oct 11 · The Observatory</div>
        </div>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        trigger={<button className={button.primary}>Transfer ticket</button>}
        title="Transfer ticket"
        description="They get a fresh QR code for Sunset Social, and yours stops scanning at the door."
      >
        <form
          className="mt-4 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            toast('Ticket sent', { description: 'Sunset Social · GA' });
          }}
        >
          <input
            type="email"
            required
            aria-label="Their email"
            placeholder="friend@email.com"
            className={field}
          />
          <div className="flex justify-end gap-2">
            <DialogPrimitive.Close className={button.quiet}>Cancel</DialogPrimitive.Close>
            <button type="submit" className={button.primary}>
              <Send />
              Send
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
