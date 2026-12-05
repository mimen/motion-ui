import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';
import type { Tone } from '@motion-ui/tokens';
import { springs } from '../springs';
import { cx } from '../cx';
import { focusRing, useTone } from './shared';

export type Phase = { readonly name: string; readonly start: number; readonly end: number };

/** Days are offsets from `origin`, so the axis math stays integer. */
const dayLabel = (origin: Date, day: number) =>
  new Date(origin.getFullYear(), origin.getMonth(), origin.getDate() + day).toLocaleDateString(
    'en-US',
    { month: 'short', day: 'numeric' },
  );

const toneFor = (p: Phase, today: number): Tone =>
  p.end < today ? 'ok' : p.start <= today ? 'info' : 'neutral';

function Bar({ phase, today, span }: { phase: Phase; today: number; span: number }) {
  const { ink, fill } = useTone(toneFor(phase, today));
  const start = (phase.start / span) * 100;
  const end = ((phase.end + 1) / span) * 100;
  // A label wider than its bar spills past it, toward whichever side has room.
  const spillLeft = end > 70;
  return (
    <div className="relative h-[22px]">
      <motion.span
        className="absolute inset-y-0 rounded-[5px]"
        style={{ left: `calc(${start}% + 1px)`, width: `calc(${end - start}% - 2px)` }}
        initial={false}
        animate={{ backgroundColor: fill }}
        transition={springs.smooth}
      />
      <motion.span
        className="absolute inset-y-0 flex items-center px-1.5 text-[11.5px] font-medium whitespace-nowrap"
        style={spillLeft ? { right: `${100 - end}%` } : { left: `${start}%` }}
        initial={false}
        animate={{ color: ink }}
        transition={springs.smooth}
      >
        {phase.name}
      </motion.span>
    </div>
  );
}

/** Phases on a date axis. The today line drags by pointer or touch, steps by arrow key, and snaps to a day. */
export function PhaseTimeline({
  phases,
  origin,
  span,
  today: initialToday,
  showDay,
}: {
  phases: readonly Phase[];
  origin: Date;
  span: number;
  today: number;
  showDay: number;
}) {
  const chartRef = useRef<HTMLDivElement>(null);
  const pos = useMotionValue(initialToday);
  const [today, setToday] = useState(initialToday);
  useMotionValueEvent(pos, 'change', (v) => setToday(Math.round(v)));
  const left = useTransform(pos, (v) => `${((v + 0.5) / span) * 100}%`);

  const clampDay = (d: number) => Math.min(span - 1, Math.max(0, d));
  const track = (e: PointerEvent) => {
    const rect = chartRef.current?.getBoundingClientRect();
    if (!rect) return;
    pos.set(clampDay(((e.clientX - rect.left) / rect.width) * span - 0.5));
  };
  const settle = () => animate(pos, Math.round(pos.get()), springs.snappy);
  const onKeyDown = (e: KeyboardEvent) => {
    const step = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 7,
      PageDown: -7,
    }[e.key];
    const target =
      e.key === 'Home' ? 0 : e.key === 'End' ? span - 1 : step !== undefined ? today + step : null;
    if (target === null) return;
    e.preventDefault();
    animate(pos, clampDay(target), springs.snappy);
  };

  const out = showDay - today;
  const label = `Today · ${dayLabel(origin, today)} · ${out > 0 ? `${out}d out` : out === 0 ? 'show day' : 'after show'}`;
  const ticks = Array.from({ length: Math.ceil(span / 7) }, (_, i) => i * 7);
  const pct = ((today + 0.5) / span) * 100;

  return (
    <div className="w-full select-none">
      <div className="relative h-6">
        <motion.span
          aria-hidden
          className="absolute top-0 inline-flex h-[18px] items-center rounded-[4px] bg-ui-accent px-1.5 font-ui-mono text-[10.5px] font-medium whitespace-nowrap text-ui-accent-ink"
          style={{ left }}
          initial={false}
          animate={{ x: pct < 30 ? '-8%' : pct > 70 ? '-92%' : '-50%' }}
          transition={springs.smooth}
        >
          {label}
        </motion.span>
      </div>
      <div
        ref={chartRef}
        role="slider"
        tabIndex={0}
        aria-label="Today"
        aria-valuemin={0}
        aria-valuemax={span - 1}
        aria-valuenow={today}
        aria-valuetext={label}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          track(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && track(e)}
        onPointerUp={settle}
        onPointerCancel={settle}
        onKeyDown={onKeyDown}
        className={cx(
          'relative cursor-ew-resize touch-none rounded-ui-sm border-y border-ui-hair py-1.5',
          focusRing,
        )}
      >
        {ticks.map((d) => (
          <span
            key={d}
            aria-hidden
            className="absolute top-0 bottom-0 w-px bg-ui-hair"
            style={{ left: `${(d / span) * 100}%` }}
          />
        ))}
        <div className="relative flex flex-col gap-1">
          {phases.map((p) => (
            <Bar key={p.name} phase={p} today={today} span={span} />
          ))}
        </div>
        <motion.span
          aria-hidden
          className="absolute -top-1.5 -bottom-px w-0.5 -translate-x-1/2 bg-ui-accent"
          style={{ left }}
        >
          <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rounded-full border-2 border-ui-accent bg-ui-surface" />
        </motion.span>
      </div>
      <div className="relative mt-1.5 h-4 font-ui-mono text-[10.5px] text-ui-ink-soft">
        {ticks
          .filter((d) => d % 14 === 0)
          .map((d) => (
            <span
              key={d}
              className={cx('absolute whitespace-nowrap', d > 0 && '-translate-x-1/2')}
              style={{ left: `${(d / span) * 100}%` }}
            >
              {dayLabel(origin, d)}
            </span>
          ))}
      </div>
    </div>
  );
}

const promo: readonly Phase[] = [
  { name: 'Kickoff', start: 0, end: 4 },
  { name: 'Key art v1 → v3', start: 4, end: 18 },
  { name: 'Teaser', start: 19, end: 24 },
  { name: 'Announce + lineup 1', start: 25, end: 36 },
  { name: 'Lineup 2', start: 37, end: 46 },
  { name: 'Final push', start: 53, end: 60 },
];

export function PhaseTimelineDemo() {
  return (
    <div className="w-full max-w-[380px] rounded-ui-lg border border-ui-hair bg-ui-surface px-3 pt-2.5 pb-2">
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-[13px] font-semibold">Announce to doors</span>
        <span className="text-[11.5px] text-ui-ink-soft">Drag the line</span>
      </div>
      <PhaseTimeline
        phases={promo}
        origin={new Date(2026, 8, 1)}
        span={61}
        today={23}
        showDay={60}
      />
    </div>
  );
}
