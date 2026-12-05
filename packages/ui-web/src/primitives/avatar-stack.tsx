import { useState } from 'react';
import { motion } from 'motion/react';
import { Avatar } from 'radix-ui';
import { avatarFills, avatarInk } from '@motion-ui/tokens';
import { springs } from '../springs';

export type Person = { name: string; src?: string };

const SIZE = 40;
const initials = (name: string) =>
  name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

export function AvatarStack({
  people,
  max = 5,
  label,
}: {
  people: readonly Person[];
  max?: number | undefined;
  label: string;
}) {
  const [spread, setSpread] = useState(false);
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  const step = spread ? SIZE + 6 : SIZE * 0.72;
  const count = shown.length + (extra > 0 ? 1 : 0);

  return (
    <motion.button
      aria-expanded={spread}
      aria-label={`${label}: ${people.map((p) => p.name).join(', ')}`}
      onClick={() => setSpread((s) => !s)}
      className="relative block rounded-ui-pill outline-offset-4"
      style={{ height: SIZE }}
      initial={false}
      animate={{ width: (count - 1) * step + SIZE }}
      transition={springs.smooth}
    >
      {shown.map((p, i) => (
        <motion.span
          key={p.name}
          className="absolute top-0 left-0"
          style={{ zIndex: count - i }}
          initial={false}
          animate={{ x: i * step }}
          transition={{ ...springs.smooth, delay: spread ? i * 0.02 : (count - i) * 0.015 }}
        >
          <Avatar.Root
            className="grid size-10 place-items-center overflow-hidden rounded-full text-[13px] font-semibold ring-2 ring-ui-surface"
            style={{ backgroundColor: avatarFills[i % avatarFills.length], color: avatarInk }}
          >
            {p.src && <Avatar.Image src={p.src} alt="" className="size-full object-cover" />}
            <Avatar.Fallback>{initials(p.name)}</Avatar.Fallback>
          </Avatar.Root>
        </motion.span>
      ))}
      {extra > 0 && (
        <motion.span
          className="absolute top-0 left-0 grid size-10 place-items-center rounded-full bg-ui-raised font-ui-mono text-[12px] text-ui-ink-soft ring-2 ring-ui-surface"
          initial={false}
          animate={{ x: shown.length * step }}
          transition={springs.smooth}
        >
          +{extra}
        </motion.span>
      )}
    </motion.button>
  );
}

const crew = [
  { name: 'Juniper Fizz' },
  { name: 'Biscuit Okonkwo-Lark' },
  { name: 'Tansy Kettle' },
  { name: 'Quill Dapperfield' },
  { name: 'Clementine Bramble' },
  { name: 'Fennel Wobblestone' },
  { name: 'Marmalade Finch' },
  { name: 'Pebble Starling' },
];

export function AvatarStackDemo() {
  return (
    <div className="flex w-full max-w-[320px] flex-col items-center gap-3 rounded-ui-lg bg-ui-surface p-4 shadow-ui-sm">
      <AvatarStack people={crew} max={4} label="Going with you" />
      <div className="text-center">
        <div className="text-[15px] font-medium tracking-[-0.01em]">8 friends are going</div>
        <div className="text-[13px] text-ui-ink-soft">Sunset Social · Tap to see who</div>
      </div>
    </div>
  );
}
