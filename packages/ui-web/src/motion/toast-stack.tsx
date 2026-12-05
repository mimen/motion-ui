import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import { Bell, CreditCard, MessageSquare, Rocket, UserCheck } from 'lucide-react';
import { springs } from '../springs';
import { cx, cycle } from '../cx';

const HEIGHT = 56;
const GAP = 8;
// ponytail: the stage fits three expanded toasts, so older ones drop off rather than scroll.
const MAX = 3;

export type ToastInput = {
  title: string;
  body?: string | undefined;
  icon?: ComponentType<{ size?: number; color?: string; strokeWidth?: number }> | undefined;
};
type Toast = ToastInput & { id: number };

export function createToaster() {
  let toasts: readonly Toast[] = [];
  let nextId = 0;
  const listeners = new Set<() => void>();
  const set = (next: readonly Toast[]) => {
    toasts = next;
    listeners.forEach((l) => l());
  };
  return {
    toast(input: ToastInput): number {
      const id = nextId++;
      set([{ ...input, id }, ...toasts].slice(0, MAX));
      return id;
    },
    dismiss(id: number): void {
      set(toasts.filter((t) => t.id !== id));
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => toasts,
  };
}

export type Toaster = ReturnType<typeof createToaster>;

function pose(index: number, expanded: boolean) {
  return expanded
    ? { y: -index * (HEIGHT + GAP), scale: 1, opacity: 1 }
    : { y: -index * 10, scale: 1 - index * 0.06, opacity: 1 - index * 0.15 };
}

export function ToastStack({ toaster }: { toaster: Toaster }) {
  const toasts = useSyncExternalStore(toaster.subscribe, toaster.getSnapshot);
  const [expanded, setExpanded] = useState(false);
  const stack = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const onDown = (e: PointerEvent) => {
      if (!stack.current?.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [expanded]);

  return (
    <div
      ref={stack}
      className="relative mx-auto w-full max-w-80"
      style={{ height: HEIGHT }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setExpanded(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setExpanded(false)}
    >
      <AnimatePresence initial={false}>
        {toasts.map((t, i) => (
          <ToastCard
            key={t.id}
            toast={t}
            index={i}
            count={toasts.length}
            expanded={expanded}
            onTap={() => setExpanded((x) => !x)}
            onDismiss={() => toaster.dismiss(t.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastCard({
  toast,
  index,
  count,
  expanded,
  onTap,
  onDismiss,
}: {
  toast: Toast;
  index: number;
  count: number;
  expanded: boolean;
  onTap: () => void;
  onDismiss: () => void;
}) {
  const x = useMotionValue(0);
  const fade = useTransform(x, [-160, 0, 160], [0, 1, 0]);
  const { icon: Icon, title, body } = toast;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dir = Math.sign(info.offset.x || info.velocity.x);
    if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) {
      animate(x, dir * 320, springs.smooth);
      onDismiss();
    } else animate(x, 0, springs.snappy);
  };

  return (
    <motion.div
      className="absolute inset-x-0 bottom-0 origin-top"
      style={{ zIndex: count - index }}
      initial={{ y: 40, scale: 0.9, opacity: 0 }}
      animate={pose(index, expanded)}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={springs.smooth}
    >
      <motion.div
        drag="x"
        dragMomentum={false}
        style={{ x, opacity: fade, height: HEIGHT }}
        onDragEnd={onDragEnd}
        onTap={(e) => (e as PointerEvent).pointerType !== 'mouse' && onTap()}
        className={cx(
          'flex cursor-grab items-center gap-3 rounded-ui-lg bg-ui-ink pr-4 text-ui-surface shadow-ui-lg active:cursor-grabbing',
          Icon ? 'pl-2.5' : 'pl-4',
        )}
      >
        <motion.span
          className="flex min-w-0 flex-1 items-center gap-3"
          animate={{ opacity: expanded || index === 0 ? 1 : 0 }}
          transition={springs.smooth}
        >
          {Icon && (
            <span className="grid size-9 shrink-0 place-items-center rounded-ui-sm bg-ui-surface/10">
              <Icon />
            </span>
          )}
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm font-medium">{title}</span>
            {body && <span className="block truncate text-[13px] text-ui-surface/60">{body}</span>}
          </span>
          <span className="text-xs text-ui-surface/45">now</span>
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

const samples: [ToastInput, ...ToastInput[]] = [
  { icon: Rocket, title: 'Deploy finished', body: 'motion-ui is live on Pages' },
  { icon: MessageSquare, title: 'New comment', body: 'Juniper replied to your thread' },
  { icon: CreditCard, title: 'Payment received', body: '$240.00 from Northwind' },
  { icon: UserCheck, title: 'Invite accepted', body: 'Pebble joined the workspace' },
  { icon: Bell, title: 'Reminder', body: 'Design review in 10 minutes' },
];

export function ToastStackDemo() {
  const sent = useRef(3);
  const [toaster] = useState(() => {
    const t = createToaster();
    samples.slice(0, 3).forEach((s) => t.toast(s));
    return t;
  });

  return (
    <>
      <button
        onClick={() => toaster.toast(cycle(samples, sent.current++))}
        className="absolute top-4 flex h-10 items-center gap-2 rounded-full bg-ui-ink px-4 text-sm font-medium text-ui-surface active:scale-[0.97]"
      >
        <Bell />
        Notify
      </button>
      <div className="absolute inset-x-4 bottom-4">
        <ToastStack toaster={toaster} />
      </div>
    </>
  );
}
