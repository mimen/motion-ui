import { useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCcw } from 'lucide-react';
import { springs } from '../springs';
import { useTheme } from '../theme';

type Phase = 'entry' | 'verifying' | 'verified';

const blurIn = {
  initial: { opacity: 0, filter: 'blur(4px)' },
  animate: { opacity: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, filter: 'blur(4px)' },
};

export function OtpInput({
  caption,
  length = 6,
  onComplete,
  error,
}: {
  caption?: ReactNode | undefined;
  length?: number | undefined;
  onComplete: (code: string) => void | Promise<void>;
  error?: string | undefined;
}) {
  const [code, setCode] = useState('');
  const [phase, setPhase] = useState<Phase>('entry');
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { radius } = useTheme();

  const reset = () => {
    setCode('');
    setPhase('entry');
    requestAnimationFrame(() => input.current?.focus());
  };

  const onChange = (raw: string) => {
    const next = raw.replace(/\D/g, '').slice(0, length);
    setCode(next);
    if (next.length !== length) return;
    setPhase('verifying');
    Promise.resolve(onComplete(next)).then(() => setPhase('verified'), reset);
  };

  const active = Math.min(code.length, length - 1);
  const showError = phase === 'entry' && !!error;
  const text =
    phase === 'verifying'
      ? 'Verifying…'
      : phase === 'verified'
        ? "You're all set"
        : showError
          ? error
          : (caption ?? 'Enter the code we sent you');

  return (
    <div className="flex flex-col items-center gap-4">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={showError ? `error:${error}` : phase}
          {...blurIn}
          transition={springs.snappy}
          role={showError ? 'alert' : undefined}
          className={showError ? 'text-sm text-ui-danger' : 'text-sm text-ui-ink-soft'}
        >
          {text}
        </motion.p>
      </AnimatePresence>
      <motion.div
        layout
        transition={springs.smooth}
        style={{ borderRadius: radius.lg }}
        className={
          phase === 'verified'
            ? 'flex h-12 items-center gap-2 bg-ui-accent pr-2 pl-4 text-ui-accent-ink'
            : 'relative flex gap-1.5 bg-ui-surface p-1.5 shadow-ui-sm'
        }
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {phase === 'verified' ? (
            <motion.div
              key="done"
              layout="position"
              {...blurIn}
              transition={springs.smooth}
              className="flex items-center gap-2"
            >
              <Check />
              <span className="text-sm font-medium">Verified</span>
              <button
                onClick={reset}
                aria-label="Reset code"
                className="ml-1 grid size-9 place-items-center rounded-full text-ui-accent-ink/70 hover:bg-ui-accent-ink/10 hover:text-ui-accent-ink"
              >
                <RotateCcw size={14} />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="cells"
              layout="position"
              exit={blurIn.exit}
              transition={springs.smooth}
              className="flex gap-1.5"
            >
              {Array.from({ length }, (_, i) => (
                <div
                  key={i}
                  className="relative grid h-13 w-11 place-items-center rounded-ui-md bg-ui-raised font-ui-mono text-xl tabular-nums"
                >
                  {focused && phase === 'entry' && i === active && (
                    <motion.div
                      layoutId="otp-caret"
                      transition={springs.snappy}
                      className="absolute inset-0 rounded-ui-md ring-[1.5px] ring-ui-accent"
                    />
                  )}
                  <AnimatePresence mode="popLayout" initial={false}>
                    {code[i] && (
                      <motion.span
                        key={code[i]}
                        initial={{ opacity: 0, scale: 0.8, filter: 'blur(4px)' }}
                        animate={{
                          opacity: phase === 'verifying' ? 0.45 : 1,
                          scale: 1,
                          filter: 'blur(0px)',
                        }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={springs.snappy}
                      >
                        {code[i]}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              <input
                ref={input}
                value={code}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSelect={(e) => e.currentTarget.setSelectionRange(code.length, code.length)}
                readOnly={phase !== 'entry'}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={length}
                aria-label="One-time code"
                className="absolute inset-0 cursor-text bg-transparent text-transparent caret-transparent opacity-0 outline-none"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export function OtpInputDemo() {
  return (
    <OtpInput
      caption="Enter the code sent to ••• 4821"
      onComplete={() => new Promise((resolve) => setTimeout(resolve, 600))}
    />
  );
}
