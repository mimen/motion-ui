import { useId, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  networkBrand as brand,
  networkDemo,
  networkEventArt,
  tint,
  type ArtPair,
} from '@motion-ui/tokens';
import { cx } from '../cx';
import { springs } from '../springs';

export type EventCardData = {
  key: string;
  title: string;
  date: string;
  venue: string;
  status: string;
};

const TILE_W = 156;
const GAP = 12;
/** How far the art lags the tile, as a fraction of scroll travel. */
const DEPTH = 0.35;
/** The art overhangs each side by this much so the drift never shows an edge. */
const OVERHANG = TILE_W * DEPTH;

const artFor = (key: string): ArtPair =>
  key in networkEventArt
    ? networkEventArt[key as keyof typeof networkEventArt]
    : networkEventArt.veil;

/** The brand pair as a poster: a diagonal wash with contour rings, so the drift has something to show. */
function Art({ pair }: { pair: ArtPair }) {
  const id = `ev${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      aria-hidden
      className="absolute inset-0 size-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={pair[0]} />
          <stop offset="1" stopColor={pair[1]} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${id})`} />
      {Array.from({ length: 12 }, (_, i) => (i + 1) * 6).map((r) => (
        <circle
          key={r}
          cx={72}
          cy={26}
          r={r}
          stroke={tint(brand.paper, 0.14)}
          strokeWidth={0.5}
          fill="none"
        />
      ))}
      <circle cx={72} cy={26} r={9} fill={tint(brand.paper, 0.85)} />
    </svg>
  );
}

/**
 * One poster tile. `scroll` and `index` place it on the rail; without them the art sits still.
 * With `onPress` the tile is a button; without it, a plain article.
 */
export function EventCard({
  event,
  scroll,
  index = 0,
  onPress,
}: {
  event: EventCardData;
  scroll?: MotionValue<number> | undefined;
  index?: number | undefined;
  onPress?: ((event: EventCardData) => void) | undefined;
}) {
  const reduced = useReducedMotion() ?? false;
  const still = useMotionValue(0);
  const x = useTransform(scroll ?? still, (s) =>
    reduced ? 0 : Math.max(-OVERHANG, Math.min(OVERHANG, (s - index * (TILE_W + GAP)) * DEPTH)),
  );
  const Tile = onPress ? motion.button : motion.article;
  return (
    <Tile
      {...(onPress ? { type: 'button' as const, whileTap: { scale: 0.97 } } : {})}
      aria-label={
        onPress
          ? `${event.title}, ${event.date}`
          : `${event.title}, ${event.date}, ${event.venue}, ${event.status}`
      }
      onClick={onPress && (() => onPress(event))}
      transition={springs.snappy}
      className={cx(
        'relative flex aspect-[0.8] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[calc(var(--ui-radius-md)+2px)] border border-ui-hair text-left',
        onPress && 'outline-none focus-visible:ring-2 focus-visible:ring-ui-accent',
      )}
      style={{ width: TILE_W }}
    >
      <motion.span className="absolute inset-y-0" style={{ x, left: -OVERHANG, right: -OVERHANG }}>
        <Art pair={artFor(event.key)} />
      </motion.span>
      <span
        className="absolute top-2.5 left-2.5 rounded-full px-[9px] py-1 font-ui-sans text-[11px] font-semibold"
        style={{ color: brand.paper, backgroundColor: tint(brand.ink, 0.72) }}
      >
        {event.status}
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[62%]"
        style={{
          backgroundImage: `linear-gradient(${tint(brand.ink, 0)}, ${tint(brand.ink, 0.92)})`,
        }}
      />
      <span className="relative flex flex-col gap-[3px] p-3">
        <span
          className="line-clamp-2 font-ui-display text-base leading-[18px] uppercase"
          style={{ color: brand.paper }}
        >
          {event.title}
        </span>
        <span
          className="truncate font-ui-sans text-[11.5px] leading-[15px]"
          style={{ color: tint(brand.paper, 0.72) }}
        >
          {event.date} · {event.venue}
        </span>
      </span>
    </Tile>
  );
}

/** A rail of tiles whose artwork drifts against the scroll. Drag, swipe, or scroll it. */
export function EventRail({
  events,
  onPressEvent,
}: {
  events: readonly EventCardData[];
  onPressEvent?: ((event: EventCardData) => void) | undefined;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const { scrollX } = useScroll({ container: rail });
  return (
    <div
      ref={rail}
      tabIndex={0}
      aria-label="Upcoming events"
      className="-mx-4 -my-1 flex w-[calc(100%+2rem)] max-w-none min-w-0 snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none]"
    >
      {events.map((event, i) => (
        <EventCard
          key={event.key}
          event={event}
          scroll={scrollX}
          index={i}
          onPress={onPressEvent}
        />
      ))}
    </div>
  );
}

export function EventCardDemo() {
  const [opened, setOpened] = useState<string | null>(null);
  // The stage is a flex row; a zero basis stops the rail's full width from sizing the gallery column.
  return (
    <div className="flex w-0 flex-1 flex-col gap-3">
      <EventRail events={networkDemo.events} onPressEvent={(event) => setOpened(event.title)} />
      <p aria-live="polite" className="truncate font-ui-sans text-[12px] text-ui-ink-soft">
        {opened ? `Opened ${opened}` : 'Tap a poster to open it'}
      </p>
    </div>
  );
}
