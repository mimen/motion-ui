import { useState } from 'react';
import { motion } from 'motion/react';
import { Checkbox } from 'radix-ui';
import { Check } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { Digits, focusRing } from './shared';

/** One segment per item; a finished checklist turns the bar green like the Phases table. */
export function ChecklistProgress({
  done,
  total,
  width = 56,
}: {
  done: number;
  total: number;
  width?: number;
}) {
  const complete = done >= total;
  return (
    <span className="inline-flex items-center gap-2">
      <span
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label="Checklist"
        className="flex h-1 gap-[2px]"
        style={{ width }}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className="h-full flex-1 overflow-hidden rounded-full bg-ui-raised">
            <motion.span
              className={cx('block h-full rounded-full', complete ? 'bg-ui-ok' : 'bg-ui-ink')}
              initial={false}
              animate={{ scaleX: i < done ? 1 : 0 }}
              style={{ originX: 0 }}
              transition={{ ...springs.smooth, delay: complete ? i * 0.025 : 0 }}
            />
          </span>
        ))}
      </span>
      <span className="font-ui-mono text-[12px] text-ui-ink-soft">
        <Digits text={String(done)} />
        <span className="text-ui-ink-faint">/{total}</span>
      </span>
    </span>
  );
}

const items = [
  'Tier prices locked',
  'T1 graphic',
  'T2 graphic',
  'Shotgun tiers live',
  'Price-step story',
  'Last-call email',
];

export function ChecklistProgressDemo() {
  const [checked, setChecked] = useState([true, true, false, false, false, false]);
  const done = checked.filter(Boolean).length;
  return (
    <div className="w-full max-w-[320px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <div className="flex h-10 items-center justify-between border-b border-ui-hair px-3">
        <span className="text-[13px] font-semibold">Ticket tiers</span>
        <ChecklistProgress done={done} total={items.length} width={96} />
      </div>
      <ul className="py-1">
        {items.map((item, i) => (
          <li key={item}>
            <label className="flex h-[30px] cursor-pointer items-center gap-2.5 px-3 text-[13px]">
              <Checkbox.Root
                checked={checked[i] ?? false}
                onCheckedChange={(v) =>
                  setChecked((all) => all.map((c, j) => (j === i ? v === true : c)))
                }
                className={cx(
                  'grid size-4 shrink-0 place-items-center rounded-ui-sm border border-ui-ink-faint bg-ui-surface transition-colors data-[state=checked]:border-ui-ink data-[state=checked]:bg-ui-ink',
                  focusRing,
                )}
              >
                <Checkbox.Indicator className="text-ui-surface">
                  <Check size={12} />
                </Checkbox.Indicator>
              </Checkbox.Root>
              <span className={cx(checked[i] && 'text-ui-ink-soft')}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
