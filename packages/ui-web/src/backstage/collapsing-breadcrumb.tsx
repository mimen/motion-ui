import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DropdownMenu, Slider } from 'radix-ui';
import { Calendar, ChevronRight, Ellipsis } from 'lucide-react';
import { springs } from '../springs';
import { cx } from '../cx';
import { focusRing, plainLink, useWidth, type RenderLink } from './shared';

export type Crumb = {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode | undefined;
  /** Renders the crumb, and its entry in the folded menu, as a link. */
  readonly href?: string | undefined;
};

const SEP = 17;
const ELLIPSIS = 26;

const crumbClass =
  'inline-flex h-6 items-center gap-1.5 rounded-ui-md px-1 text-[13px] font-medium whitespace-nowrap';

/** How many crumbs after the first to fold so the trail fits. The first and last always show. */
export function foldCount(widths: readonly number[], available: number): number {
  const total = (hidden: number) => {
    const shown = widths.filter((_, i) => i === 0 || i > hidden);
    const sum = shown.reduce((a, b) => a + b, 0) + (shown.length - 1) * SEP;
    return hidden ? sum + ELLIPSIS + SEP : sum;
  };
  let hidden = 0;
  while (hidden < widths.length - 2 && total(hidden) > available) hidden++;
  return hidden;
}

function Separator() {
  return <ChevronRight aria-hidden size={13} className="mx-0.5 shrink-0 text-ui-ink-faint" />;
}

/**
 * Middle crumbs fold into an ellipsis menu, root side first, as the trail runs out of room. Crumbs
 * with an href render through renderLink (a plain `<a>` by default; see SidebarTree for a router
 * Link); the rest are buttons that call onNavigate.
 */
export function CollapsingBreadcrumb({
  crumbs,
  onNavigate,
  renderLink = plainLink,
}: {
  crumbs: readonly Crumb[];
  onNavigate?: ((id: string) => void) | undefined;
  renderLink?: RenderLink | undefined;
}) {
  const boxRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const available = useWidth(boxRef);
  const [widths, setWidths] = useState<number[]>([]);

  useLayoutEffect(() => {
    const kids = measureRef.current?.children;
    if (kids) setWidths(Array.from(kids, (el) => (el as HTMLElement).offsetWidth));
  }, [crumbs]);

  const hidden = widths.length ? foldCount(widths, available) : 0;
  const folded = crumbs.slice(1, hidden + 1);
  const last = crumbs.length - 1;

  const link = (c: Crumb, i: number) => {
    const className = cx(
      crumbClass,
      i === last
        ? 'min-w-0 shrink font-semibold text-ui-ink'
        : 'shrink-0 text-ui-ink-soft hover:text-ui-ink',
      focusRing,
    );
    const children = (
      <>
        {c.icon && <span className="grid shrink-0 place-items-center">{c.icon}</span>}
        <span className="truncate">{c.label}</span>
      </>
    );
    const current = i === last ? 'page' : undefined;
    const onClick = () => onNavigate?.(c.id);
    return (
      <motion.span
        key={c.id}
        layout="position"
        initial={{ opacity: 0, filter: 'blur(3px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(3px)' }}
        transition={springs.smooth}
        className={cx('flex', i === last && 'min-w-0')}
      >
        {c.href ? (
          renderLink({ href: c.href, className, 'aria-current': current, onClick, children })
        ) : (
          <button type="button" aria-current={current} onClick={onClick} className={className}>
            {children}
          </button>
        )}
      </motion.span>
    );
  };

  return (
    <nav ref={boxRef} aria-label="Breadcrumb" className="relative w-full min-w-0 overflow-hidden">
      <div ref={measureRef} aria-hidden className="invisible absolute flex">
        {crumbs.map((c, i) => (
          <span key={c.id} className={cx(crumbClass, i === last && 'font-semibold')}>
            {c.icon}
            {c.label}
          </span>
        ))}
      </div>
      <ol className="flex items-center overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {crumbs.map((c, i) => {
            if (i > 0 && i <= hidden) {
              if (i !== 1) return null;
              return (
                <motion.li
                  key="ellipsis"
                  layout="position"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={springs.snappy}
                  className="flex shrink-0 items-center"
                >
                  <Separator />
                  <DropdownMenu.Root>
                    <DropdownMenu.Trigger
                      aria-label={`${folded.length} more`}
                      className={cx(
                        'grid h-6 w-[26px] place-items-center rounded-ui-md text-ui-ink-soft hover:bg-ui-raised data-[state=open]:bg-ui-raised',
                        focusRing,
                      )}
                    >
                      <Ellipsis size={15} />
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                      <DropdownMenu.Content
                        align="start"
                        sideOffset={4}
                        className="z-50 min-w-40 rounded-ui-lg border border-ui-hair bg-ui-surface p-1 font-ui-sans text-ui-ink shadow-ui-lg"
                      >
                        {folded.map((f) => {
                          const className =
                            'flex h-7 cursor-default items-center gap-1.5 rounded-ui-md px-2 text-[13px] outline-none data-[highlighted]:bg-ui-raised';
                          const children = (
                            <>
                              {f.icon}
                              {f.label}
                            </>
                          );
                          return (
                            <DropdownMenu.Item
                              key={f.id}
                              asChild={f.href !== undefined}
                              onSelect={() => onNavigate?.(f.id)}
                              className={className}
                            >
                              {f.href
                                ? renderLink({
                                    href: f.href,
                                    className,
                                    'aria-current': undefined,
                                    onClick: () => undefined,
                                    children,
                                  })
                                : children}
                            </DropdownMenu.Item>
                          );
                        })}
                      </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                  </DropdownMenu.Root>
                </motion.li>
              );
            }
            return (
              <motion.li
                key={c.id}
                layout="position"
                className={cx('flex items-center', i === last ? 'min-w-0' : 'shrink-0')}
              >
                {i > 0 && <Separator />}
                {link(c, i)}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </nav>
  );
}

const trail: readonly Crumb[] = [
  { id: 'events', label: 'Events', icon: <Calendar size={14} /> },
  { id: 'freakuency', label: 'Freakuency' },
  { id: 'promo', label: 'Promo & media' },
  { id: 'tiers', label: 'Ticket tiers' },
];

export function CollapsingBreadcrumbDemo() {
  const [width, setWidth] = useState(100);
  return (
    <div className="flex w-full max-w-[380px] flex-col gap-5">
      <div
        style={{ width: `${width}%` }}
        className="flex h-11 min-w-[150px] items-center rounded-ui-lg border border-ui-hair bg-ui-surface px-2"
      >
        <CollapsingBreadcrumb crumbs={trail} />
      </div>
      <label className="flex items-center gap-3 px-1 text-[12px] text-ui-ink-soft">
        Width
        <Slider.Root
          value={[width]}
          onValueChange={([v]) => v !== undefined && setWidth(v)}
          min={40}
          max={100}
          step={1}
          className="relative flex h-5 flex-1 touch-none items-center select-none"
        >
          <Slider.Track className="relative h-1 flex-1 overflow-hidden rounded-full bg-ui-hair">
            <Slider.Range className="absolute h-full bg-ui-ink" />
          </Slider.Track>
          <Slider.Thumb
            aria-label="Container width"
            className={cx(
              'block size-4 rounded-full border border-ui-hair bg-ui-surface shadow-ui-sm',
              focusRing,
            )}
          />
        </Slider.Root>
        <span className="w-9 text-right font-ui-mono tabular-nums">{width}%</span>
      </label>
    </div>
  );
}
