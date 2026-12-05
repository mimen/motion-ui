import { motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { accents, modesOf, presets, type ThemeChoice } from '@motion-ui/tokens';
import { springs } from '@motion-ui/web';

type Props = { choice: ThemeChoice; onChange: (next: ThemeChoice) => void; count: number };

export function Header({ choice, onChange, count }: Props) {
  const modes = modesOf(choice.preset);
  const set = (patch: Partial<ThemeChoice>) => onChange({ ...choice, ...patch });

  return (
    <header className="sticky top-0 z-40 mb-3 bg-ui-canvas/80 backdrop-blur-xl sm:mb-5">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="text-[15px] font-semibold tracking-[-0.02em]">motion-ui</span>
          <span className="font-ui-mono text-xs text-ui-ink-soft">{count} components</span>
          <a
            href="native/"
            className="font-ui-mono text-xs text-ui-ink-soft underline decoration-ui-hair underline-offset-4 hover:text-ui-ink"
          >
            Expo gallery
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            role="radiogroup"
            aria-label="Theme"
            className="flex rounded-ui-pill bg-ui-surface p-1 ring-1 ring-ui-hair"
          >
            {presets.map((p) => {
              const active = choice.preset === p.id;
              return (
                <button
                  key={p.id}
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    const available = modesOf(p.id);
                    set({
                      preset: p.id,
                      mode: available.includes(choice.mode)
                        ? choice.mode
                        : (available[0] ?? 'light'),
                    });
                  }}
                  className={`relative h-8 rounded-ui-pill px-3 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ui-accent ${active ? 'text-ui-surface' : 'text-ui-ink-soft'}`}
                >
                  {active && (
                    <motion.span
                      layoutId="preset-thumb"
                      transition={springs.snappy}
                      className="absolute inset-0 rounded-ui-pill bg-ui-ink"
                    />
                  )}
                  <span className="relative">{p.label}</span>
                </button>
              );
            })}
          </div>
          {choice.preset === 'neutral' && (
            <div
              role="radiogroup"
              aria-label="Accent"
              className="flex items-center rounded-ui-pill bg-ui-surface p-1 ring-1 ring-ui-hair"
            >
              {accents.map((a) => {
                const active = choice.accent === a.id;
                return (
                  <button
                    key={a.id}
                    role="radio"
                    aria-checked={active}
                    aria-label={a.label}
                    onClick={() => set({ accent: a.id })}
                    className="relative grid size-8 place-items-center rounded-ui-pill outline-none focus-visible:ring-2 focus-visible:ring-ui-accent"
                  >
                    {active && (
                      <motion.span
                        layoutId="swatch-ring"
                        transition={springs.snappy}
                        className="absolute inset-0 rounded-ui-pill ring-[1.5px] ring-ui-ink/70"
                      />
                    )}
                    <span
                      className={`size-4 rounded-ui-pill ${a.accent ? '' : 'bg-ui-ink'}`}
                      style={a.accent ? { background: a.accent } : undefined}
                    />
                  </button>
                );
              })}
            </div>
          )}
          {modes.length > 1 && (
            <button
              aria-label={choice.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => set({ mode: choice.mode === 'dark' ? 'light' : 'dark' })}
              className="grid size-10 place-items-center rounded-ui-pill bg-ui-surface ring-1 ring-ui-hair outline-none focus-visible:ring-2 focus-visible:ring-ui-accent"
            >
              <motion.span
                key={choice.mode}
                initial={{ rotate: -60, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={springs.smooth}
              >
                {choice.mode === 'dark' ? <Moon /> : <Sun />}
              </motion.span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
