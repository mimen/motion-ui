import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Progress as ProgressPrimitive } from 'radix-ui';
import { Upload } from 'lucide-react';
import { cx } from '../cx';
import { springs } from '../springs';
import { button } from './ui';

const fills = { accent: 'bg-ui-accent', ok: 'bg-ui-ok', warn: 'bg-ui-warn' };

export function Progress({
  value,
  max = 100,
  label,
  tone = 'accent',
}: {
  value: number;
  max?: number | undefined;
  label: string;
  tone?: 'accent' | 'ok' | 'warn' | undefined;
}) {
  const fraction = Math.min(1, Math.max(0, value / max));
  return (
    <ProgressPrimitive.Root
      value={value}
      max={max}
      aria-label={label}
      className="relative h-2 w-full overflow-hidden rounded-full bg-ui-ink/8 ui-dark:bg-ui-ink/12"
    >
      <ProgressPrimitive.Indicator asChild>
        <motion.div
          className={cx('h-full w-full origin-left rounded-full', fills[tone])}
          initial={false}
          animate={{ scaleX: fraction }}
          transition={springs.smooth}
        />
      </ProgressPrimitive.Indicator>
    </ProgressPrimitive.Root>
  );
}

const steps = [0, 18, 41, 57, 76, 92, 100];

export function ProgressDemo() {
  const [step, setStep] = useState(2);
  const [running, setRunning] = useState(false);
  const value = steps[step] ?? 100;
  const done = value >= 100;

  useEffect(() => {
    if (!running) return;
    if (done) {
      setRunning(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => s + 1), 520);
    return () => clearTimeout(t);
  }, [running, step, done]);

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-4 rounded-ui-lg bg-ui-surface p-4 shadow-ui-sm">
      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] font-medium tracking-[-0.01em]">Uploading flyer</span>
          <span className="font-ui-mono text-[13px] text-ui-ink-soft tabular-nums">{value}%</span>
        </div>
        <div className="mt-0.5 mb-2.5 truncate text-[13px] text-ui-ink-soft">
          palm-tree-rave-story.mp4 · 24 MB
        </div>
        <Progress value={value} label="Flyer upload" tone={done ? 'ok' : 'accent'} />
      </div>
      <div>
        <div className="flex items-baseline justify-between text-[13px]">
          <span className="text-ui-ink-soft">GA sold</span>
          <span className="font-ui-mono text-ui-ink-soft tabular-nums">318 / 400</span>
        </div>
        <div className="mt-2">
          <Progress value={318} max={400} label="GA tickets sold" />
        </div>
      </div>
      <button
        className={cx(button.quiet, 'self-start')}
        disabled={running}
        onClick={() => {
          setStep(done ? 0 : step);
          setRunning(true);
        }}
      >
        <Upload />
        {done ? 'Upload again' : running ? 'Uploading…' : 'Resume upload'}
      </button>
    </div>
  );
}
