import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ToggleGroup } from 'radix-ui';
import { cx } from '../cx';
import { springs } from '../springs';

export type Segment<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  segments,
  label,
}: {
  value: T;
  onValueChange: (value: T) => void;
  segments: readonly Segment<T>[];
  label: string;
}) {
  const thumbId = useId();

  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      // A segmented control always has a selection, so a tap on the current one is ignored.
      onValueChange={(next) => {
        const hit = segments.find((s) => s.value === next);
        if (hit) onValueChange(hit.value);
      }}
      aria-label={label}
      className="flex w-full rounded-ui-md bg-ui-ink/6 p-[3px] ui-dark:bg-ui-ink/10"
    >
      {segments.map((s) => (
        <ToggleGroup.Item
          key={s.value}
          value={s.value}
          className={cx(
            'relative h-9 flex-1 rounded-[calc(var(--ui-radius-md)-3px)] px-2 text-[14px] font-medium tracking-[-0.01em] outline-offset-2 transition-colors duration-200',
            s.value === value ? 'text-ui-ink' : 'text-ui-ink-soft',
          )}
        >
          {s.value === value && (
            <motion.span
              layoutId={thumbId}
              transition={springs.smooth}
              className="absolute inset-0 rounded-[inherit] bg-ui-surface shadow-ui-sm ui-dark:bg-ui-raised"
            />
          )}
          <span className="relative">{s.label}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

type Range = 'week' | 'month' | 'year';

const ranges = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
] as const satisfies readonly Segment<Range>[];

const stats: Record<Range, { sold: string; note: string }> = {
  week: { sold: '612', note: '3 shows · Sunset Social leads' },
  month: { sold: '2,480', note: '11 shows · 94% sell-through' },
  year: { sold: '31,905', note: '128 shows across 4 cities' },
};

export function SegmentedControlDemo() {
  const [range, setRange] = useState<Range>('month');
  const stat = stats[range];

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <SegmentedControl value={range} onValueChange={setRange} segments={ranges} label="Range" />
      <div className="relative h-[96px] overflow-hidden rounded-ui-lg bg-ui-surface p-4 shadow-ui-sm">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={range}
            initial={{ opacity: 0, filter: 'blur(4px)', y: 8 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={{ opacity: 0, filter: 'blur(4px)', y: -8 }}
            transition={springs.smooth}
          >
            <div className="text-[13px] text-ui-ink-soft">Tickets sold</div>
            <div className="mt-0.5 text-[30px] leading-tight font-semibold tracking-[-0.04em] tabular-nums">
              {stat.sold}
            </div>
            <div className="text-[13px] text-ui-ink-soft">{stat.note}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
