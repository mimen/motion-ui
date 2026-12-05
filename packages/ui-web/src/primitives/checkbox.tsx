import { useState } from 'react';
import { motion } from 'motion/react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import { iconStroke } from '@motion-ui/tokens';
import { cx } from '../cx';
import { springs } from '../springs';

export function Checkbox({
  checked,
  onCheckedChange,
  disabled,
  id,
  'aria-label': ariaLabel,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean | undefined;
  id?: string | undefined;
  'aria-label'?: string;
}) {
  return (
    <CheckboxPrimitive.Root
      id={id}
      checked={checked}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      onCheckedChange={(v) => onCheckedChange(v === true)}
      asChild
    >
      <motion.button
        {...(disabled ? {} : { whileTap: { scale: 0.86 } })}
        transition={springs.snappy}
        className={cx(
          'grid size-[22px] shrink-0 place-items-center rounded-[calc(var(--ui-radius-sm)*0.6)] border-[1.5px] outline-offset-2 transition-colors duration-200 disabled:opacity-50',
          checked ? 'border-ui-accent bg-ui-accent text-ui-accent-ink' : 'border-ui-ink-faint',
        )}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
          <motion.path
            d="M3.5 8.5l3 3 6-7"
            fill="none"
            stroke="currentColor"
            strokeWidth={iconStroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ pathLength: springs.smooth, opacity: { duration: checked ? 0 : 0.12 } }}
          />
        </svg>
      </motion.button>
    </CheckboxPrimitive.Root>
  );
}

const tasks = [
  { id: 'rider', label: 'Hospitality rider signed', detail: 'Crumpet Club · returned Tue' },
  { id: 'lights', label: 'Lighting plot to venue', detail: 'Due Thu for The Observatory' },
  { id: 'guest', label: 'Guest list locked', detail: '48 of 60 comps used' },
] as const;

export function CheckboxDemo() {
  const [done, setDone] = useState<Record<string, boolean>>({ rider: true });

  return (
    <div className="w-full max-w-[320px] divide-y divide-ui-hair rounded-ui-lg bg-ui-surface px-4 py-1 shadow-ui-sm">
      {tasks.map(({ id, label, detail }) => (
        <label key={id} className="flex items-center gap-3 py-3">
          <Checkbox
            checked={!!done[id]}
            onCheckedChange={(v) => setDone((d) => ({ ...d, [id]: v }))}
          />
          <span className="min-w-0 flex-1">
            <span
              className={cx(
                'block text-[15px] font-medium tracking-[-0.01em] transition-colors duration-200',
                done[id] && 'text-ui-ink-soft line-through decoration-ui-ink-faint',
              )}
            >
              {label}
            </span>
            <span className="block truncate text-[13px] text-ui-ink-soft">{detail}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
