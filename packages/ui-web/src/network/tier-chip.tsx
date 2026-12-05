import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { networkChrome, networkDemo, tint } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

/** A tier as a quiet chip. When the label changes a single band of light crosses it once. */
export function TierChip({ tier }: { tier: string }) {
  const theme = useTheme();
  const reduced = useReducedMotion() ?? false;
  const sweep = useMotionValue(1);
  const first = useRef(true);
  const left = useTransform(sweep, (s) => `calc(${s * 100}% * 1.4 - 20%)`);
  const opacity = useTransform(sweep, [0, 0.15, 0.8, 1], [0, 1, 1, 0]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    sweep.set(0);
    const run = animate(sweep, 1, springs.lazy);
    return () => run.stop();
  }, [tier, reduced, sweep]);

  return (
    <motion.span
      layout
      transition={springs.lazy}
      className="relative inline-flex min-h-7 items-center overflow-hidden rounded-full border px-3 py-1.5 font-ui-sans text-[11px] leading-[14px] font-semibold text-ui-ink-soft"
      style={{ borderColor: networkChrome(theme).chipEdge }}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -inset-y-3 w-[22px] rotate-[20deg]"
        style={{ left, opacity, backgroundColor: tint(theme.color.ink, 0.1) }}
      />
      <motion.span layout="position" className="relative">
        {tier}
      </motion.span>
    </motion.span>
  );
}

export function TierChipDemo() {
  const theme = useTheme();
  const edge = networkChrome(theme).chipEdge;
  const { tiers } = networkDemo;
  const [i, setI] = useState(0);
  const tier = tiers[i % tiers.length] ?? tiers[0];
  return (
    <div className="flex flex-col items-center gap-[22px]">
      <div className="flex flex-wrap justify-center gap-2">
        <TierChip tier={tier} />
        {['Fri Aug 14', '10 PM'].map((label) => (
          <span
            key={label}
            className="inline-flex min-h-7 items-center rounded-full border px-3 py-1.5 font-ui-sans text-[11px] leading-[14px] font-semibold text-ui-ink-soft"
            style={{ borderColor: edge }}
          >
            {label}
          </span>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setI((n) => n + 1)}
        className="rounded-ui-pill border border-ui-hair bg-ui-surface px-3.5 py-[7px] font-ui-sans text-[13px] active:opacity-60"
      >
        Change tier
      </button>
    </div>
  );
}
