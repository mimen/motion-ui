import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Phone, PhoneOff, Timer } from 'lucide-react';
import { springs } from '../springs';
import { cx, cycle } from '../cx';
import { iconStroke } from '@motion-ui/tokens';

function Compact() {
  return (
    <div className="flex h-full items-center justify-between px-3">
      <span className="size-2 rounded-full bg-ui-accent" />
      <span className="size-2.5 rounded-full bg-ui-canvas/10 ui-dark:bg-ui-ink/10" />
    </div>
  );
}

function Call() {
  return (
    <div className="flex h-full items-center gap-3 px-3">
      <div className="grid size-10 shrink-0 place-items-center rounded-full bg-ui-canvas/15 ui-dark:bg-ui-ink/15 text-sm font-medium">
        OS
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-ui-canvas/55 ui-dark:text-ui-ink/55">Incoming call</p>
        <p className="truncate text-sm font-medium">Ollie Sprocket</p>
      </div>
      <span className="grid size-10 place-items-center rounded-full bg-ui-canvas/15 ui-dark:bg-ui-ink/15">
        <PhoneOff />
      </span>
      <span className="grid size-10 place-items-center rounded-full bg-ui-accent text-ui-accent-ink">
        <Phone />
      </span>
    </div>
  );
}

function Countdown() {
  const [left, setLeft] = useState(299);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 299)), 1000);
    return () => clearInterval(id);
  }, []);
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex h-full items-center justify-between px-3">
      <span className="flex items-center gap-2 text-ui-canvas/60 ui-dark:text-ui-ink/60">
        <Timer /> <span className="text-xs">Timer</span>
      </span>
      <span className="flex items-center gap-2">
        <span className="font-ui-mono text-base tabular-nums">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </span>
        <svg viewBox="0 0 24 24" className="size-6 -rotate-90" aria-hidden>
          <circle
            cx={12}
            cy={12}
            r={r}
            fill="none"
            className="stroke-ui-canvas/15 ui-dark:stroke-ui-ink/15"
            strokeWidth={iconStroke}
          />
          <motion.circle
            cx={12}
            cy={12}
            r={r}
            fill="none"
            className="stroke-ui-accent"
            strokeWidth={iconStroke}
            strokeLinecap="round"
            strokeDasharray={c}
            animate={{ strokeDashoffset: c * (1 - left / 299) }}
            transition={springs.smooth}
          />
        </svg>
      </span>
    </div>
  );
}

function Music() {
  return (
    <div className="flex h-full items-center gap-3 px-3">
      <div className="size-10 shrink-0 rounded-ui-sm bg-ui-accent" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Velvet Kazoo</p>
        <p className="truncate text-xs text-ui-canvas/55 ui-dark:text-ui-ink/55">
          The Paper Lanterns
        </p>
      </div>
      <div className="flex h-5 items-end gap-[3px]" aria-hidden>
        {[0.5, 0.9, 0.35, 0.75].map((peak, i) => (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-ui-accent"
            animate={{ height: ['20%', `${peak * 100}%`, '35%', '100%', '20%'] }}
            transition={{ duration: 1.1 + i * 0.17, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
    </div>
  );
}

export type IslandState = { width: number; height: number; radius: number; content: ReactNode };

export function DynamicIsland({
  state,
  states,
  onPress,
  accessibilityLabel,
}: {
  state: string;
  states: Record<string, IslandState>;
  onPress?: (() => void) | undefined;
  accessibilityLabel?: string | undefined;
}) {
  const current = states[state];
  if (!current) return null;
  const { width, height, radius, content } = current;
  const Shell = onPress ? motion.button : motion.div;

  return (
    <Shell
      aria-label={accessibilityLabel}
      onClick={onPress}
      initial={false}
      animate={{ width, height, borderRadius: radius }}
      transition={springs.smooth}
      className="relative max-w-full overflow-hidden bg-ui-ink text-left text-ui-canvas ring-1 ring-ui-hair outline-none ui-dark:bg-ui-canvas ui-dark:text-ui-ink focus-visible:ring-2 focus-visible:ring-ui-accent"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={state}
          initial={{ opacity: 0, filter: 'blur(4px)', scale: 0.96 }}
          animate={{
            opacity: 1,
            filter: 'blur(0px)',
            scale: 1,
            transition: { ...springs.smooth, delay: 0.08 },
          }}
          exit={{
            opacity: 0,
            filter: 'blur(4px)',
            scale: 0.96,
            transition: { type: 'tween', duration: 0.1 },
          }}
          className="absolute inset-0"
          style={{ width }}
        >
          {content}
        </motion.div>
      </AnimatePresence>
    </Shell>
  );
}

const demoStates = {
  compact: { width: 120, height: 34, radius: 17, content: <Compact /> },
  call: { width: 320, height: 64, radius: 32, content: <Call /> },
  timer: { width: 220, height: 44, radius: 22, content: <Countdown /> },
  music: { width: 300, height: 64, radius: 24, content: <Music /> },
} satisfies Record<string, IslandState>;

type DemoKey = keyof typeof demoStates;

const tabs: [{ id: DemoKey; label: string }, ...{ id: DemoKey; label: string }[]] = [
  { id: 'compact', label: 'Idle' },
  { id: 'call', label: 'Call' },
  { id: 'timer', label: 'Timer' },
  { id: 'music', label: 'Music' },
];

export function DynamicIslandDemo() {
  const [index, setIndex] = useState(0);
  const tab = cycle(tabs, index);

  return (
    <div className="flex h-full w-full flex-col items-center justify-between py-8">
      <DynamicIsland
        state={tab.id}
        states={demoStates}
        onPress={() => setIndex((i) => (i + 1) % tabs.length)}
        accessibilityLabel={`Dynamic island, ${tab.label}. Tap for next state`}
      />

      <div
        role="tablist"
        aria-label="Island state"
        className="flex rounded-full border border-ui-hair bg-ui-surface p-1"
      >
        {tabs.map((s, i) => (
          <button
            key={s.id}
            role="tab"
            aria-selected={i === index}
            onClick={() => setIndex(i)}
            className={cx(
              'relative h-10 rounded-full px-3.5 text-sm transition-colors',
              i === index ? 'text-ui-surface' : 'text-ui-ink-soft hover:text-ui-ink',
            )}
          >
            {i === index && (
              <motion.span
                layoutId="island-segment"
                transition={springs.snappy}
                className="absolute inset-0 rounded-full bg-ui-ink"
              />
            )}
            <span className="relative">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
