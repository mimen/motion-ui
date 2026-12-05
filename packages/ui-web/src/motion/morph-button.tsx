import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { springs } from '../springs';
import { iconStroke } from '@motion-ui/tokens';

type Status = 'idle' | 'pending' | 'done';

const swap = {
  initial: { opacity: 0, filter: 'blur(4px)', scale: 0.8 },
  animate: { opacity: 1, filter: 'blur(0px)', scale: 1 },
  exit: { opacity: 0, filter: 'blur(4px)', scale: 0.8 },
  transition: springs.snappy,
};

export function MorphButton({
  labels,
  status,
  onPress,
  doneMs = 900,
}: {
  labels: Record<Status, string>;
  status?: Status | undefined;
  onPress?: (() => Promise<unknown>) | undefined;
  doneMs?: number | undefined;
}) {
  const [own, setOwn] = useState<Status>('idle');
  const phase = status ?? own;

  useEffect(() => {
    if (status || own !== 'done') return;
    const id = setTimeout(() => setOwn('idle'), doneMs);
    return () => clearTimeout(id);
  }, [status, own, doneMs]);

  const press = () => {
    const pending = onPress?.();
    if (status || !pending) return;
    setOwn('pending');
    pending.then(
      () => setOwn('done'),
      () => setOwn('idle'),
    );
  };

  return (
    <motion.button
      type="button"
      aria-label={labels[phase]}
      aria-live="polite"
      aria-busy={phase === 'pending'}
      disabled={phase !== 'idle'}
      onClick={press}
      initial={false}
      animate={{ width: phase === 'idle' ? 'auto' : 52 }}
      transition={springs.smooth}
      {...(phase === 'idle' ? { whileTap: { scale: 0.97 } } : {})}
      className="relative flex h-[52px] items-center justify-center overflow-hidden rounded-full bg-ui-ink text-[15px] font-medium tracking-[-0.01em] text-ui-surface outline-offset-4 disabled:cursor-default"
    >
      <motion.span
        aria-hidden
        className="absolute inset-0 bg-ui-accent"
        initial={false}
        animate={{ opacity: phase === 'idle' ? 0 : 1 }}
        transition={springs.smooth}
      />
      <AnimatePresence mode="popLayout" initial={false}>
        {phase === 'idle' && (
          <motion.span
            key="idle"
            {...swap}
            className="relative flex items-center gap-1.5 px-10 whitespace-nowrap"
          >
            {labels.idle}
            <ArrowUpRight className="opacity-60" />
          </motion.span>
        )}
        {phase === 'pending' && (
          <motion.span key="pending" {...swap} className="relative text-ui-accent-ink">
            <motion.svg
              width="22"
              height="22"
              viewBox="0 0 22 22"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
            >
              <circle
                cx="11"
                cy="11"
                r="8.5"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth={iconStroke}
              />
              <path
                d="M11 2.5a8.5 8.5 0 0 1 8.5 8.5"
                stroke="currentColor"
                strokeWidth={iconStroke}
                strokeLinecap="round"
              />
            </motion.svg>
          </motion.span>
        )}
        {phase === 'done' && (
          <motion.span key="done" {...swap} className="relative text-ui-accent-ink">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <motion.path
                d="M6 11.5l3.5 3.5L16 8"
                stroke="currentColor"
                strokeWidth={iconStroke}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={springs.smooth}
              />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function MorphButtonDemo() {
  return (
    <MorphButton
      labels={{ idle: 'Deploy', pending: 'Deploying', done: 'Deployed' }}
      onPress={() => new Promise((resolve) => setTimeout(resolve, 1200))}
    />
  );
}
