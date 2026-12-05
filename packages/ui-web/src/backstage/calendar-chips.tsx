import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { Film, Image, Mail, Megaphone } from 'lucide-react';
import type { Tone } from '@motion-ui/tokens';
import { springs } from '../springs';
import { cx } from '../cx';
import { focusRing, useTone, useWidth } from './shared';

export type Post = {
  readonly id: string;
  readonly title: string;
  readonly kind: 'image' | 'video' | 'email' | 'ad';
  readonly tone: Tone;
  readonly day: number;
};

export type CalendarDay = { readonly label: string; readonly highlight?: boolean };

const kinds = { image: Image, video: Film, email: Mail, ad: Megaphone };

const COLS = 3;
const HEADER = 24;
const CHIP = 22;
const GAP = 3;
const PAD = 4;
const PER_DAY = 3;

type Geometry = { cw: number; ch: number };

const slotOf = ({ cw, ch }: Geometry, day: number, slot: number) => ({
  left: (day % COLS) * cw + PAD,
  top: Math.floor(day / COLS) * ch + HEADER + slot * (CHIP + GAP),
});

function Chip({
  post,
  slot,
  geo,
  dayCount,
  onDrop,
  onHover,
  onMove,
}: {
  post: Post;
  slot: number;
  geo: Geometry;
  dayCount: number;
  onDrop: (id: string, day: number) => void;
  onHover: (day: number | null) => void;
  onMove: (id: string, delta: number) => void;
}) {
  const { ink, fill } = useTone(post.tone);
  const home = slotOf(geo, post.day, slot);
  const x = useMotionValue(home.left);
  const y = useMotionValue(home.top);
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(
    null,
  );
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (drag.current?.moved) return;
    animate(x, home.left, springs.smooth);
    animate(y, home.top, springs.smooth);
  }, [home.left, home.top, x, y]);

  const dayUnder = () => {
    const col = Math.floor((x.get() + (geo.cw - PAD * 2) / 2) / geo.cw);
    const row = Math.floor((y.get() + CHIP / 2) / geo.ch);
    const day = row * COLS + Math.min(COLS - 1, Math.max(0, col));
    return day >= 0 && day < dayCount ? day : null;
  };

  const onPointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: x.get(), y: y.get(), moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) setDragging(true);
    d.moved = true;
    x.set(d.x + dx);
    y.set(d.y + dy);
    onHover(dayUnder());
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    const target = d.moved ? dayUnder() : null;
    drag.current = null;
    setDragging(false);
    onHover(null);
    animate(x, home.left, springs.smooth);
    animate(y, home.top, springs.smooth);
    if (target !== null && target !== post.day) onDrop(post.id, target);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    onMove(post.id, delta);
  };

  const Icon = kinds[post.kind];
  return (
    <motion.button
      type="button"
      data-chip={post.id}
      aria-roledescription="draggable post"
      aria-describedby="calendar-chips-hint"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      animate={{
        scale: dragging ? 1.04 : 1,
        boxShadow: dragging ? '0 8px 20px -6px rgb(0 0 0 / 0.25)' : '0 0 0 0 rgb(0 0 0 / 0)',
      }}
      transition={springs.snappy}
      style={{
        x,
        y,
        width: geo.cw - PAD * 2,
        height: CHIP,
        background: fill,
        borderLeftColor: ink,
        zIndex: dragging ? 10 : 1,
      }}
      className={cx(
        'absolute top-0 left-0 flex cursor-grab touch-none items-center gap-1 overflow-hidden rounded-[5px] border-l-[3px] pr-1 pl-[3px] text-left text-[11.5px] font-medium whitespace-nowrap text-ui-ink select-none active:cursor-grabbing',
        focusRing,
      )}
    >
      <Icon size={12} className="shrink-0" style={{ color: ink }} />
      <span className="min-w-0 truncate">{post.title}</span>
    </motion.button>
  );
}

/** Content chips on day cells. Drag a chip to another day (or move it with the arrow keys) and it springs into its slot. */
export function CalendarChips({
  days,
  posts,
  onChange,
  height = 232,
}: {
  days: readonly CalendarDay[];
  posts: readonly Post[];
  onChange: (posts: Post[]) => void;
  height?: number;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const width = useWidth(gridRef);
  const rows = Math.ceil(days.length / COLS);
  const geo = { cw: width / COLS, ch: height / rows };
  const [hover, setHover] = useState<number | null>(null);
  const [announce, setAnnounce] = useState('');

  const countOn = (day: number, except: string) =>
    posts.filter((p) => p.day === day && p.id !== except).length;

  const moveTo = (id: string, day: number) => {
    const post = posts.find((p) => p.id === id);
    if (!post || day < 0 || day >= days.length || countOn(day, id) >= PER_DAY) return;
    onChange([...posts.filter((p) => p.id !== id), { ...post, day }]);
    setAnnounce(`${post.title} moved to ${days[day]?.label}`);
  };

  return (
    <div
      ref={gridRef}
      className="relative w-full overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface"
      style={{ height }}
    >
      {days.map((d, i) => (
        <div
          key={d.label}
          className={cx(
            'absolute border-ui-hair px-1.5 pt-1 font-ui-mono text-[11px] font-medium transition-colors',
            i % COLS !== 0 && 'border-l',
            i >= COLS && 'border-t',
            hover === i && 'bg-ui-accent/10',
            hover !== i && d.highlight && 'bg-ui-accent/8',
          )}
          style={{
            left: (i % COLS) * geo.cw,
            top: Math.floor(i / COLS) * geo.ch,
            width: geo.cw,
            height: geo.ch,
          }}
        >
          {d.label}
        </div>
      ))}
      {width > 0 &&
        posts.map((p) => (
          <Chip
            key={p.id}
            post={p}
            slot={posts.filter((q) => q.day === p.day).indexOf(p)}
            geo={geo}
            dayCount={days.length}
            onDrop={moveTo}
            onHover={setHover}
            onMove={(id, delta) => moveTo(id, p.day + delta)}
          />
        ))}
      <p id="calendar-chips-hint" className="sr-only">
        Drag to another day, or use the arrow keys.
      </p>
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </div>
  );
}

const week: readonly CalendarDay[] = [
  { label: 'Wed 23' },
  { label: 'Thu 24', highlight: true },
  { label: 'Fri 25' },
  { label: 'Sat 26' },
  { label: 'Sun 27' },
  { label: 'Mon 28' },
];

const initial: readonly Post[] = [
  { id: 'teaser', title: 'Teaser cut 2', kind: 'video', tone: 'ok', day: 0 },
  { id: 'repost', title: 'Teaser repost', kind: 'image', tone: 'violet', day: 1 },
  { id: 'costume', title: 'Costume teaser', kind: 'video', tone: 'warn', day: 1 },
  { id: 'pixel', title: 'Pixel Wren spotlight', kind: 'image', tone: 'ok', day: 2 },
  { id: 'email', title: 'Announce email', kind: 'email', tone: 'ok', day: 3 },
  { id: 'ads', title: 'Meta ads start', kind: 'ad', tone: 'info', day: 5 },
];

export function CalendarChipsDemo() {
  const [posts, setPosts] = useState<Post[]>([...initial]);
  return (
    <div className="w-full max-w-[380px]">
      <CalendarChips days={week} posts={posts} onChange={setPosts} />
    </div>
  );
}
