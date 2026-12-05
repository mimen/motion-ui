import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { RadioGroup as RadioPrimitive } from 'radix-ui';
import { cx } from '../cx';
import { springs } from '../springs';

export type RadioOption = { value: string; label: string; detail?: string };

export function RadioGroup({
  value,
  onValueChange,
  options,
  label,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly RadioOption[];
  label: string;
}) {
  const dotId = useId();

  return (
    <RadioPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      aria-label={label}
      className="flex w-full flex-col gap-1 rounded-ui-lg bg-ui-surface p-1.5 shadow-ui-sm"
    >
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <label
            key={o.value}
            className={cx(
              'flex cursor-pointer items-center gap-3 rounded-ui-md px-2.5 py-2.5 transition-colors duration-200',
              selected && 'bg-ui-raised',
            )}
          >
            <RadioPrimitive.Item
              value={o.value}
              className={cx(
                'relative grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] outline-offset-2 transition-colors duration-200',
                selected ? 'border-ui-accent' : 'border-ui-ink-faint',
              )}
            >
              {selected && (
                // Outside Radix's Indicator so the one dot can travel between items instead of remounting.
                <motion.span
                  layoutId={dotId}
                  transition={springs.smooth}
                  className="size-2.5 rounded-full bg-ui-accent"
                />
              )}
            </RadioPrimitive.Item>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium tracking-[-0.01em]">{o.label}</span>
              {o.detail && (
                <span className="block truncate text-[13px] text-ui-ink-soft">{o.detail}</span>
              )}
            </span>
          </label>
        );
      })}
    </RadioPrimitive.Root>
  );
}

const delivery = [
  { value: 'app', label: 'In the AUF app', detail: 'QR shows up offline too' },
  { value: 'wallet', label: 'Apple or Google Wallet', detail: 'Pass updates if the time moves' },
  { value: 'will-call', label: 'Will call', detail: 'Pick up with ID at the box office' },
] as const satisfies readonly RadioOption[];

export function RadioGroupDemo() {
  const [value, setValue] = useState<string>('app');
  return (
    <div className="w-full max-w-[320px]">
      <RadioGroup
        value={value}
        onValueChange={setValue}
        options={delivery}
        label="Ticket delivery"
      />
    </div>
  );
}
