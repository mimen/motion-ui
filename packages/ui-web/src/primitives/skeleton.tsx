import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RefreshCw } from 'lucide-react';
import { cx } from '../cx';
import { reducedMotion, springs } from '../springs';
import { button } from './ui';

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      className={cx('block rounded-ui-sm bg-ui-ink/8 ui-dark:bg-ui-ink/10', className)}
      {...(reducedMotion ? {} : { animate: { opacity: [1, 0.5, 1] } })}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
    />
  );
}

/** Shows `placeholder` until `loaded`, then crossfades to `children` in the same box. */
export function Skeleton({
  loaded,
  placeholder,
  children,
}: {
  loaded: boolean;
  placeholder: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid" aria-busy={!loaded}>
      <AnimatePresence initial={false}>
        <motion.div
          key={loaded ? 'content' : 'placeholder'}
          className="col-start-1 row-start-1"
          initial={{ opacity: 0, filter: 'blur(4px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(4px)' }}
          transition={springs.smooth}
        >
          {loaded ? children : placeholder}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const events = [
  { name: 'Sunset Social', meta: 'Sat, Oct 11 · The Observatory', price: '$38' },
  { name: 'Palm Tree Rave', meta: 'Fri, Nov 7 · The Belasco', price: '$45' },
] as const;

const LOAD_MS = 1400;

export function SkeletonDemo() {
  const [loaded, setLoaded] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), LOAD_MS);
    return () => clearTimeout(t);
  }, [round]);

  return (
    <div className="flex w-full max-w-[320px] flex-col items-center gap-3">
      <div className="w-full divide-y divide-ui-hair rounded-ui-lg bg-ui-surface px-3 shadow-ui-sm">
        {events.map((e) => (
          <div key={e.name} className="py-3">
            <Skeleton
              loaded={loaded}
              placeholder={
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="size-11 rounded-ui-md" />
                  <div className="flex flex-1 flex-col gap-2">
                    <SkeletonBlock className="h-3.5 w-3/5" />
                    <SkeletonBlock className="h-3 w-4/5" />
                  </div>
                </div>
              }
            >
              <div className="flex items-center gap-3">
                <span className="size-11 shrink-0 rounded-ui-md bg-[linear-gradient(135deg,var(--ui-accent),var(--ui-ink-soft))]" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-medium tracking-[-0.01em]">
                    {e.name}
                  </div>
                  <div className="truncate text-[13px] text-ui-ink-soft">{e.meta}</div>
                </div>
                <span className="text-[15px] font-medium tabular-nums">{e.price}</span>
              </div>
            </Skeleton>
          </div>
        ))}
      </div>
      <button
        className={button.quiet}
        onClick={() => {
          setLoaded(false);
          setRound((r) => r + 1);
        }}
      >
        <RefreshCw />
        Reload
      </button>
    </div>
  );
}
