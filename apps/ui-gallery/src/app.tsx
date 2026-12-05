import { useEffect, useMemo, useState } from 'react';
import { LucideProvider } from 'lucide-react';
import { groups, iconStroke, resolveTheme } from '@motion-ui/tokens';
import { ThemeProvider, Toaster, webRegistry } from '@motion-ui/web';
import { Header } from './header';
import { loadChoice, saveChoice } from './prefs';

const sections = groups
  .map((group) => ({ group, entries: webRegistry.filter((e) => e.group === group) }))
  .filter((s) => s.entries.length > 0);

export function App() {
  const [choice, setChoice] = useState(loadChoice);
  const theme = useMemo(() => resolveTheme(choice), [choice]);
  useEffect(() => saveChoice(choice), [choice]);

  return (
    <ThemeProvider theme={theme}>
      <LucideProvider size={16} strokeWidth={iconStroke}>
        <Header choice={choice} onChange={setChoice} count={webRegistry.length} />
        <main className="mx-auto max-w-[1320px] px-3 pb-16 sm:px-6">
          {sections.map(({ group, entries }) => (
            <section key={group} aria-labelledby={`group-${group}`} className="mb-8">
              <h2
                id={`group-${group}`}
                className="mb-3 px-1 font-ui-mono text-xs tracking-wide text-ui-ink-soft uppercase"
              >
                {group}
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
                {entries.map(({ id, title, blurb, platforms, Component }) => (
                  <article
                    key={id}
                    id={id}
                    data-card={id}
                    className="flex min-w-0 flex-col rounded-ui-lg border border-ui-hair bg-ui-surface p-1.5 shadow-ui-sm"
                  >
                    <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-ui-md bg-ui-raised/60 px-4">
                      <Component />
                    </div>
                    <div className="flex items-start justify-between gap-3 px-3.5 pt-3 pb-3">
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-medium tracking-[-0.01em]">{title}</h3>
                        <p className="mt-0.5 text-[13px] leading-5 text-ui-ink-soft">{blurb}</p>
                      </div>
                      {platforms.includes('native') && (
                        <span className="mt-0.5 shrink-0 rounded-ui-pill border border-ui-hair px-2 py-0.5 font-ui-mono text-[11px] text-ui-ink-soft">
                          + Expo
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </main>
        <Toaster />
      </LucideProvider>
    </ThemeProvider>
  );
}
