import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { Ticket } from 'lucide-react';
import {
  memberPayload,
  networkBrand as brand,
  networkDemo,
  networkEventArt,
  tint,
  type ArtPair,
} from '@motion-ui/tokens';
import { springs } from '../springs';
import { QrCode } from './qr-code';

export type TicketRevealProps = {
  title: string;
  date: string;
  time: string;
  venue: string;
  holder: string;
  payload: string;
  art?: ArtPair | undefined;
};

const QR = 92;

/** A ticket whose stub hides the entry code. Tapping pulls the stub away; tapping again puts it back. */
export function TicketReveal({
  title,
  date,
  time,
  venue,
  holder,
  payload,
  art = networkEventArt.gio,
}: TicketRevealProps) {
  const id = `tk${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full max-w-[300px] overflow-hidden rounded-ui-lg border border-ui-hair bg-ui-surface">
      <div className="relative overflow-hidden px-4 pt-4 pb-3.5">
        <svg
          aria-hidden
          className="absolute inset-0 size-full"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={art[0]} />
              <stop offset="1" stopColor={art[1]} />
            </linearGradient>
          </defs>
          <rect width="1" height="1" fill={`url(#${id})`} />
        </svg>
        <h4
          className="relative truncate font-ui-display text-xl leading-[22px] uppercase"
          style={{ color: brand.paper }}
        >
          {title}
        </h4>
        <p
          className="relative mt-1 truncate font-ui-sans text-[11.5px]"
          style={{ color: tint(brand.paper, 0.78) }}
        >
          {date} · {time} · {venue}
        </p>
      </div>
      <div aria-hidden className="mx-3 border-t-[1.5px] border-dashed border-ui-ink-faint" />
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? 'Hide ticket code' : 'Reveal ticket code'}
        onClick={() => setOpen((o) => !o)}
        className="relative flex w-full items-center overflow-hidden p-3.5 text-left outline-offset-[-4px]"
        style={{ height: QR + 36 }}
      >
        <motion.span
          aria-hidden={!open}
          initial={false}
          animate={{ opacity: open ? 1 : 0, scale: open ? 1 : 0.94 }}
          transition={springs.smooth}
          className="flex w-full items-center gap-3.5"
        >
          <span className="overflow-hidden rounded-[10px] border border-ui-hair">
            <QrCode payload={payload} size={QR} label={`Entry code for ${holder}`} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-ui-sans text-[10px] font-bold tracking-[0.18em] text-ui-ink-soft">
              ADMIT ONE
            </span>
            <span className="mt-[5px] truncate font-ui-display text-[17px] leading-[19px] uppercase">
              {holder}
            </span>
            <span className="mt-[5px] font-ui-sans text-[11.5px] text-ui-ink-soft">
              Show this at the door
            </span>
          </span>
        </motion.span>
        <motion.span
          aria-hidden
          initial={false}
          animate={open ? { y: 140, rotate: -6, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
          transition={springs.smooth}
          className="absolute inset-2.5 flex flex-col items-center justify-center gap-2 rounded-ui-md border border-ui-hair bg-ui-raised"
        >
          <Ticket size={20} />
          <span className="font-ui-sans text-sm font-semibold">Tap to reveal your ticket</span>
        </motion.span>
      </button>
    </div>
  );
}

export function TicketRevealDemo() {
  const { member, events, ticket } = networkDemo;
  const night = events[0];
  return (
    <TicketReveal
      title={night.title}
      date={night.date}
      time={ticket.time}
      venue={night.venue}
      holder={member.holder}
      payload={memberPayload(member.reference)}
    />
  );
}
