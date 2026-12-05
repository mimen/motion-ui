import { useLayoutEffect, useState, type CSSProperties, type JSX, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { toneColors, type Tone } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';
import { cx } from '../cx';

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-ui-accent';

/** What a link-rendering prop receives. Spread it onto an anchor, or map href to your router. */
export type LinkProps = {
  href: string;
  className: string;
  style?: CSSProperties | undefined;
  children: JSX.Element;
  onClick: () => void;
  'aria-current': 'page' | undefined;
};

/**
 * Renders the links. Defaults to a plain `<a>`; with TanStack Router pass
 * `({ href, ...props }) => <Link to={href} {...props} />`.
 */
export type RenderLink = (props: LinkProps) => JSX.Element;

export const plainLink: RenderLink = (props) => <a {...props} />;

export const useTone = (tone: Tone) => toneColors(useTheme(), tone);

export type Person = { readonly name: string; readonly tone: Tone };

export const people = [
  { name: 'Pip', tone: 'violet' },
  { name: 'Clover', tone: 'warn' },
  { name: 'Nutmeg', tone: 'ok' },
  { name: 'Moss', tone: 'danger' },
  { name: 'Wren M.', tone: 'info' },
  { name: 'Quill', tone: 'neutral' },
] as const satisfies readonly Person[];

const initialsOf = (name: string) => {
  const [first = '', second = ''] = name.replace(/\./g, '').split(' ');
  return (second ? first.slice(0, 1) + second.slice(0, 1) : first.slice(0, 2)).toUpperCase();
};

export function Initials({ person, size = 16 }: { person: Person; size?: number }) {
  const { ink, fill } = useTone(person.tone);
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full text-[9px] font-semibold"
      style={{ width: size, height: size, background: fill, color: ink }}
    >
      {initialsOf(person.name)}
    </span>
  );
}

/**
 * Digits are keyed by place value from the right, so the ones wheel stays the ones wheel when a
 * digit is added. Each run of other characters is keyed by the digits to its right, except a
 * leading run ("-$"), which keeps one key while the number grows.
 */
export function glyphs(text: string) {
  let place = text.replace(/\D/g, '').length;
  return (text.match(/\d|\D+/g) ?? []).map((run, i) =>
    /\d/.test(run) ? { key: `d${--place}`, run } : { key: i === 0 ? 'lead' : `s${place}`, run },
  );
}

function Wheel({ digit }: { digit: number }) {
  return (
    <span className="relative inline-block h-[1lh] w-[1ch] overflow-hidden">
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={springs.smooth}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[1lh] text-center">
            {i}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/** Text whose digits roll to their new value. Screen readers get the plain text. */
export function Digits({ text, className }: { text: string; className?: string | undefined }) {
  return (
    <span className={cx('relative inline-flex h-[1lh] align-top tabular-nums', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        <AnimatePresence initial={false}>
          {glyphs(text).map(({ key, run }) => (
            <motion.span
              key={key}
              className="inline-flex justify-end overflow-hidden whitespace-pre"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={springs.smooth}
            >
              {/\d/.test(run) ? <Wheel digit={Number(run)} /> : run}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

export function useWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}
