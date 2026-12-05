import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { networkChrome, networkDemo } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type Rung = { name: string; threshold: string };

const ROW = 40;

/** Rungs top to bottom, highest first. The rail fills from the first rung up to `current`. */
export function LevelLadder({ ladder, current }: { ladder: readonly Rung[]; current: string }) {
  const theme = useTheme();
  const chrome = networkChrome(theme);
  const count = ladder.length;
  const index = Math.max(
    0,
    ladder.findIndex((rung) => rung.name === current),
  );
  const span = (count - 1) * ROW;

  return (
    <div
      role="progressbar"
      aria-label={`Level ${current}, rung ${index + 1} of ${count}`}
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={index + 1}
      className="relative w-full"
      style={{ height: count * ROW }}
    >
      <motion.div
        aria-hidden
        initial={false}
        animate={{ y: (count - 1 - index) * ROW }}
        transition={springs.lazy}
        className="absolute inset-x-0 top-0 rounded-ui-md border"
        style={{ height: ROW, backgroundColor: chrome.hereFill, borderColor: chrome.hereEdge }}
      />
      <div
        aria-hidden
        className="absolute left-[18px] w-0.5 overflow-hidden rounded-full bg-ui-hair"
        style={{ top: ROW / 2, height: span }}
      >
        <motion.div
          initial={false}
          animate={{ y: span - (index / Math.max(1, count - 1)) * span }}
          transition={springs.lazy}
          className="w-0.5"
          style={{ height: span, backgroundColor: chrome.here }}
        />
      </div>
      <ol className="relative">
        {ladder
          .map((rung, i) => ({ rung, i }))
          .reverse()
          .map(({ rung, i }) => {
            const here = i === index;
            const crowned = i === count - 1;
            return (
              <li
                key={rung.name}
                aria-current={here ? 'step' : undefined}
                className="flex items-center gap-3 pr-3.5 pl-3.5"
                style={{ height: ROW }}
              >
                <span className="grid size-2.5 place-items-center rounded-full border-[1.5px] border-ui-ink-faint">
                  <motion.span
                    initial={false}
                    animate={{ opacity: i <= index ? 1 : 0, scale: i <= index ? 1 : 0.4 }}
                    transition={{ ...springs.lazy, delay: i <= index ? 0.08 * i : 0 }}
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: chrome.here }}
                  />
                </span>
                <span
                  className={`min-w-0 flex-1 truncate font-ui-display text-base leading-[18px] uppercase ${i <= index ? 'text-ui-ink' : 'text-ui-ink-soft'}`}
                  style={crowned ? { color: chrome.crown } : undefined}
                >
                  {rung.name}
                </span>
                <span
                  className={`font-ui-sans tabular-nums ${here ? 'text-[10px] font-bold tracking-[0.11em]' : 'text-[11.5px] text-ui-ink-soft'}`}
                  style={here ? { color: chrome.here } : undefined}
                >
                  {here ? 'YOU ARE HERE' : rung.threshold}
                </span>
              </li>
            );
          })}
      </ol>
    </div>
  );
}

export function LevelLadderDemo() {
  const { ladder } = networkDemo;
  const [index, setIndex] = useState(2);
  return (
    <div className="flex w-full max-w-[320px] flex-col items-center gap-3.5">
      <LevelLadder ladder={ladder} current={ladder[index]?.name ?? 'Seed'} />
      <button
        type="button"
        onClick={() => setIndex((i) => (i + 1) % ladder.length)}
        className="flex items-center gap-1.5 rounded-ui-pill border border-ui-hair bg-ui-surface px-3.5 py-[7px] font-ui-sans text-[13px] active:opacity-60"
      >
        <ArrowUp size={14} />
        {index === ladder.length - 1 ? 'Start over' : 'Level up'}
      </button>
    </div>
  );
}
