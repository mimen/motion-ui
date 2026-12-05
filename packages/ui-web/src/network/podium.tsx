import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { networkBrand as brand, networkChrome, networkDemo, networkMedals } from '@motion-ui/tokens';
import { springs } from '../springs';
import { useTheme } from '../theme';

export type PodiumRow = { rank: number; name: string; value: string };

/** Rank 3 lands first and the leader last, so the order of arrival is the reveal. */
const STAGGER = 0.16;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

const shortName = (name: string) => {
  const parts = name.split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]?.charAt(0)}.` : name;
};

/** The network avatar: initials on the danube-to-cardinal disc. The disc is identity art, not chrome. */
function Avatar({ name, size }: { name: string; size: number }) {
  const id = `av${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <span className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg aria-hidden className="absolute inset-0" width={size} height={size}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor={brand.danube} />
            <stop offset="1" stopColor={brand.cardinal} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
      </svg>
      <span
        className="relative font-ui-sans font-bold"
        style={{ color: brand.white, fontSize: size * 0.36 }}
      >
        {initials(name)}
      </span>
    </span>
  );
}

/** The top three, leader raised in the middle, rising in reverse rank order on mount. */
export function Podium({ rows }: { rows: readonly PodiumRow[] }) {
  const theme = useTheme();
  const chrome = networkChrome(theme);
  const [first, second, third] = rows;
  if (!first) return null;
  const ordered = second && third ? [second, first, third] : rows.slice(0, 3);
  return (
    <ol className="flex w-full items-center gap-2">
      {ordered.map((row) => {
        const lead = row.rank === 1;
        const medal = networkMedals[row.rank - 1] ?? theme.color.inkSoft;
        return (
          <motion.li
            key={row.rank}
            aria-label={`Rank ${row.rank}, ${row.name}, ${row.value}`}
            initial={{ opacity: 0, y: 48 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springs.smooth, delay: (3 - row.rank) * STAGGER }}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-[calc(var(--ui-radius-md)+2px)] border px-2 ${lead ? 'py-5' : 'border-ui-hair bg-ui-surface py-3.5'}`}
            {...(lead
              ? { style: { backgroundColor: chrome.lead, borderColor: chrome.leadEdge } }
              : {})}
          >
            {chrome.medalAsDisc ? (
              <span
                className="grid size-5 place-items-center rounded-full font-ui-display text-[11px]"
                style={{ backgroundColor: medal, color: brand.ink }}
              >
                {row.rank}
              </span>
            ) : (
              <span className="font-ui-display text-[13px]" style={{ color: medal }}>
                {row.rank}
              </span>
            )}
            <Avatar name={row.name} size={lead ? 48 : 40} />
            <span
              className={`mt-0.5 max-w-full truncate font-ui-sans font-bold ${lead ? 'text-[13px]' : 'text-xs'}`}
            >
              {lead ? row.name : shortName(row.name)}
            </span>
            <span
              className={`font-ui-sans font-extrabold tabular-nums ${lead ? 'text-[17px]' : 'text-[15px]'}`}
            >
              {row.value}
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}

export function PodiumDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-[18px]">
      <Podium key={run} rows={networkDemo.board} />
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="flex items-center gap-1.5 rounded-ui-pill border border-ui-hair px-3 py-[7px] font-ui-sans text-[13px] text-ui-ink-soft active:opacity-60"
      >
        <RotateCcw size={14} />
        Replay
      </button>
    </div>
  );
}
