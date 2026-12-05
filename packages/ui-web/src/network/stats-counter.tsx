import { useEffect, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { networkDemo } from '@motion-ui/tokens';
import { springs } from '../springs';

export type Stat = { label: string; value: number; prefix: string; sub: string };

const format = (n: number, prefix: string) => `${prefix}${Math.round(n).toLocaleString('en-US')}`;

/** A number that springs up to its value. React hears only whole steps. */
function Count({ stat, delay }: { stat: Stat; delay: number }) {
  const value = useMotionValue(0);
  const [shown, setShown] = useState(0);
  useMotionValueEvent(value, 'change', (v) => setShown(Math.round(v)));
  useEffect(() => {
    const run = animate(value, stat.value, { ...springs.lazy, delay });
    return () => run.stop();
  }, [delay, stat.value, value]);
  return (
    <>
      <span className="sr-only">{format(stat.value, stat.prefix)}</span>
      <span
        aria-hidden
        className="mt-[5px] block font-ui-display text-2xl leading-7 text-ui-ink tabular-nums"
      >
        {format(Math.min(shown, stat.value), stat.prefix)}
      </span>
    </>
  );
}

export function StatsCounter({ stats }: { stats: readonly Stat[] }) {
  return (
    <dl className="grid w-full grid-cols-2 gap-2">
      {stats.map((stat, i) => (
        <div
          key={stat.label}
          className={`rounded-[calc(var(--ui-radius-md)+2px)] border border-ui-hair bg-ui-surface px-3.5 py-[11px] ${i === 0 ? 'col-span-2' : ''}`}
        >
          <dt className="font-ui-sans text-[10px] font-semibold tracking-[0.16em] text-ui-ink-soft uppercase">
            {stat.label}
          </dt>
          <dd>
            <Count stat={stat} delay={i * 0.09} />
            <span className="mt-0.5 block font-ui-sans text-[11.5px] text-ui-ink-soft">
              {stat.sub}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StatsCounterDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-3.5">
      <StatsCounter key={run} stats={networkDemo.stats} />
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="flex items-center gap-1.5 rounded-ui-pill border border-ui-hair px-3 py-[7px] font-ui-sans text-[13px] text-ui-ink-soft active:opacity-60"
      >
        <RotateCcw size={14} />
        Replay
      </button>
    </div>
  );
}
