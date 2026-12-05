import { useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { RefreshCw } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { Digits, focusRing, useTone } from './shared';

export type Stat = {
  readonly label: string;
  readonly value: string;
  readonly of?: string | undefined;
  /** Warn is amber, danger red. */
  readonly tone?: 'default' | 'warn' | 'danger' | undefined;
  /** The quiet note after the value, like "pulse 2h ago". */
  readonly hint?: string | undefined;
  /** 0 to 1; draws the thin bar under the value. */
  readonly progress?: number | undefined;
};

const toneClass = { default: undefined, warn: 'text-ui-warn', danger: 'text-ui-danger' };

function Bar({ progress }: { progress: number }) {
  const { ink } = useTone('violet');
  return (
    <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-ui-raised">
      <motion.span
        className="block h-full rounded-full"
        style={{ background: ink }}
        initial={false}
        animate={{ width: `${Math.min(1, progress) * 100}%` }}
        transition={springs.smooth}
      />
    </span>
  );
}

/** Below the sm breakpoint the stats scroll sideways and snap instead of squeezing. */
export function StatStrip({
  stats,
  children,
}: {
  stats: readonly Stat[];
  children?: ReactNode | undefined;
}) {
  return (
    <div className="w-full overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <dl className="flex py-3.5 max-sm:snap-x max-sm:snap-mandatory max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:[scrollbar-width:none]">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col gap-[3px] border-l border-ui-hair px-3.5 first:border-l-0 max-sm:shrink-0 max-sm:snap-start sm:min-w-0 sm:flex-1"
          >
            <dt className="truncate text-[12px] text-ui-ink-soft">{s.label}</dt>
            <dd className="truncate font-ui-mono text-[15px] leading-5 font-semibold tracking-[-0.01em]">
              <Digits text={s.value} className={toneClass[s.tone ?? 'default']} />
              {s.of && <span className="font-medium text-ui-ink-faint">/{s.of}</span>}
              {s.hint && <span className="font-medium text-ui-ink-faint"> · {s.hint}</span>}
              {s.progress !== undefined && <Bar progress={s.progress} />}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </div>
  );
}

const GOAL = 1200;
const fmt = (n: number) => n.toLocaleString('en-US');

export function StatStripDemo() {
  const [pulse, setPulse] = useState({ sold: 612, spend: 180, n: 0 });
  const pace = Math.round((pulse.sold / 665 - 1) * 100);
  const refresh = () =>
    setPulse((p) => ({
      sold: Math.min(GOAL, p.sold + 38 + ((p.n * 29) % 57)),
      spend: p.spend + 45,
      n: p.n + 1,
    }));

  return (
    <div className="w-full max-w-[380px]">
      <StatStrip
        stats={[
          { label: 'Tickets', value: fmt(pulse.sold), of: '1,200', progress: pulse.sold / GOAL },
          {
            label: 'Pace vs 2025',
            value: `${pace > 0 ? '+' : ''}${pace}%`,
            ...(pace < 0 ? { tone: 'danger' as const } : {}),
          },
          { label: 'Ad spend', value: `$${fmt(pulse.spend)}` },
        ]}
      >
        <div className="flex h-10 items-center justify-between border-t border-ui-hair pr-1.5 pl-3.5 text-[12px] text-ui-ink-soft">
          <span>{pulse.n === 0 ? 'Sales pulse 2h ago' : 'Sales pulse just now'}</span>
          <motion.button
            type="button"
            onClick={refresh}
            whileTap={{ scale: 0.96 }}
            transition={springs.snappy}
            className={cx(
              'inline-flex h-7 items-center gap-1.5 rounded-ui-md border border-ui-hair bg-ui-surface px-2.5 text-[13px] font-medium text-ui-ink shadow-ui-sm',
              focusRing,
            )}
          >
            <RefreshCw size={14} className="text-ui-ink-soft" />
            Refresh
          </motion.button>
        </div>
      </StatStrip>
    </div>
  );
}
