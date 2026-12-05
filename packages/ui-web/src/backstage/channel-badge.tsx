import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Hash } from 'lucide-react';
import { slackMark } from '@motion-ui/tokens';
import { reducedMotion, springs } from '../springs';
import { cx } from '../cx';
import { Digits, focusRing } from './shared';

export function ChannelBadge({
  channel,
  unread,
  href,
  onOpen,
}: {
  channel: string;
  unread: number;
  href?: string;
  onOpen?: () => void;
}) {
  return (
    <motion.a
      layout
      href={href ?? '#'}
      onClick={(e) => {
        if (!onOpen) return;
        e.preventDefault();
        onOpen();
      }}
      aria-label={`#${channel}${unread ? `, ${unread} unread` : ''}`}
      whileTap={{ scale: 0.97 }}
      transition={springs.smooth}
      style={{ borderRadius: 7 }}
      className={cx(
        'inline-flex h-6 items-center gap-1.5 border border-ui-hair bg-ui-surface pr-2 pl-[3px] text-[12.5px] font-medium whitespace-nowrap text-ui-ink shadow-ui-sm',
        focusRing,
      )}
    >
      <motion.span
        layout="position"
        className="grid size-4 shrink-0 place-items-center rounded-[4px]"
        style={{ background: slackMark.fill, color: slackMark.ink }}
      >
        <Hash size={10} />
      </motion.span>
      <motion.span layout="position">#{channel}</motion.span>
      <AnimatePresence initial={false}>
        {unread > 0 && (
          <motion.span
            layout="position"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={springs.snappy}
            className="-mr-1 inline-flex h-4 items-center rounded-ui-pill bg-ui-accent px-1.5 font-ui-mono text-[11px] leading-4 font-semibold text-ui-accent-ink"
          >
            <Digits text={String(unread)} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.a>
  );
}

const channels = [
  { channel: 'freakuency-marketing', unread: 12 },
  { channel: 'freakuency-talent', unread: 7 },
  { channel: 'freakuency-ops', unread: 0 },
];

export function ChannelBadgeDemo() {
  const [unread, setUnread] = useState(channels.map((c) => c.unread));

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(
      () => setUnread((u) => u.map((n, i) => (i === 1 && n < 99 ? n + 1 : n))),
      2400,
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex w-full max-w-[300px] flex-col items-start gap-2.5">
      {channels.map((c, i) => (
        <ChannelBadge
          key={c.channel}
          channel={c.channel}
          unread={unread[i] ?? 0}
          onOpen={() => setUnread((u) => u.map((n, j) => (j === i ? (n ? 0 : 3) : n)))}
        />
      ))}
      <p className="mt-1 text-[12px] text-ui-ink-soft">Tap a channel to read it.</p>
    </div>
  );
}
