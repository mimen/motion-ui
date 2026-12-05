import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Select as SelectPrimitive } from 'radix-ui';
import { Check, ChevronDown } from 'lucide-react';
import { cx } from '../cx';
import { springs } from '../springs';
import { surface } from './ui';

export type Option = { value: string; label: string; hint?: string; disabled?: boolean };

export function Select({
  value,
  onValueChange,
  options,
  label,
  placeholder = 'Choose…',
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly Option[];
  label: string;
  placeholder?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  // Radix fills Select.Value and the closed trigger's typeahead from content it keeps in a
  // detached fragment while closed, so that stays mounted whenever the animated list is not.
  const [shown, setShown] = useState(false);
  if (open && !shown) setShown(true);
  const checkId = useId();
  const items = options.map((o) => (
    <SelectPrimitive.Item
      key={o.value}
      value={o.value}
      disabled={o.disabled ?? false}
      className="flex h-11 cursor-default items-center gap-2.5 rounded-[calc(var(--ui-radius-md)-4px)] pr-3 pl-2.5 text-[15px] outline-none select-none data-disabled:text-ui-ink-faint data-highlighted:bg-ui-raised"
    >
      <span className="grid size-4 place-items-center">
        {o.value === value && (
          <motion.span layoutId={checkId} transition={springs.smooth}>
            <Check />
          </motion.span>
        )}
      </span>
      <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
      {o.hint && (
        <span className="ml-auto font-ui-mono text-[12px] text-ui-ink-soft">{o.hint}</span>
      )}
    </SelectPrimitive.Item>
  ));

  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      open={open}
      onOpenChange={setOpen}
    >
      <SelectPrimitive.Trigger
        aria-label={label}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-ui-md border border-ui-hair bg-ui-surface px-3.5 text-left text-[15px] text-ui-ink shadow-ui-sm outline-offset-2 data-placeholder:text-ui-ink-soft"
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <motion.span
          className="text-ui-ink-soft"
          animate={{ rotate: open ? 180 : 0 }}
          transition={springs.snappy}
        >
          <ChevronDown />
        </motion.span>
      </SelectPrimitive.Trigger>
      {!shown && <SelectPrimitive.Content>{items}</SelectPrimitive.Content>}
      <AnimatePresence onExitComplete={() => setShown(false)}>
        {open && (
          <SelectPrimitive.Portal forceMount>
            <SelectPrimitive.Content forceMount asChild position="popper" sideOffset={6}>
              <motion.div
                style={{ transformOrigin: 'var(--radix-select-content-transform-origin)' }}
                initial={{ opacity: 0, scaleY: 0.6, scaleX: 0.96 }}
                animate={{ opacity: 1, scaleY: 1, scaleX: 1 }}
                exit={{ opacity: 0, scaleY: 0.8, scaleX: 0.98, transition: springs.snappy }}
                transition={springs.snappy}
                className={cx(
                  surface,
                  'z-50 w-(--radix-select-trigger-width) overflow-hidden rounded-ui-md',
                )}
              >
                <SelectPrimitive.Viewport className="p-1">{items}</SelectPrimitive.Viewport>
              </motion.div>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        )}
      </AnimatePresence>
    </SelectPrimitive.Root>
  );
}

const tiers = [
  { value: 'early', label: 'Early bird', hint: 'sold out', disabled: true },
  { value: 'ga', label: 'General admission', hint: '$38' },
  { value: 'vip', label: 'VIP balcony', hint: '$85' },
  { value: 'table', label: 'Table for 6', hint: '$640' },
] as const satisfies readonly Option[];

export function SelectDemo() {
  const [tier, setTier] = useState<string>('ga');

  return (
    <div className="flex w-full max-w-[280px] flex-col gap-1.5">
      <span className="px-0.5 text-[13px] font-medium text-ui-ink-soft">Ticket tier</span>
      <Select value={tier} onValueChange={setTier} options={tiers} label="Ticket tier" />
      <span className="px-0.5 text-[13px] text-ui-ink-soft">Palm Tree Rave · Fri, Nov 7</span>
    </div>
  );
}
