import { useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { RotateCw } from 'lucide-react';
import {
  memberPayload,
  networkBrand as brand,
  networkDemo,
  networkFoils,
  tint,
  type NetworkFoil,
  type NetworkFoilKey,
} from '@motion-ui/tokens';
import { springs } from '../springs';
import { QrCode } from './qr-code';

/** network-app's `tilt` motion row. */
const PITCH = 14;
const YAW = 16;
const LIFT = 1.03;

export type MembershipCardProps = {
  holder: string;
  level: string;
  /** The member's referral code; null hides the CODE block. */
  code: string | null;
  /** The member reference behind the QR; null shows a placeholder on the back. */
  reference: string | null;
  foil?: NetworkFoilKey | undefined;
  /** Replaces the default plate on the front face. The foil band still sweeps over it. */
  art?: ReactNode | undefined;
};

/** The plate, its two corner blooms, and a foil band that follows the pointer. Artwork, so it keeps its brand colours. */
function Plate({
  foil,
  x,
  y,
  opacity,
  id,
  art,
}: {
  foil: NetworkFoil;
  x: MotionValue<string>;
  y: MotionValue<string>;
  opacity: MotionValue<number>;
  id: string;
  art?: ReactNode | undefined;
}) {
  return (
    <>
      {art ? (
        <span className="absolute inset-0">{art}</span>
      ) : (
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`${id}-plate`} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0" stopColor={foil.plate[0]} />
              <stop offset="1" stopColor={foil.plate[1]} />
            </linearGradient>
            <radialGradient id={`${id}-top`} cx="82%" cy="-8%" r="100%">
              <stop offset="0" stopColor={foil.glowTop} />
              <stop offset="1" stopColor={foil.glowTop} stopOpacity={0} />
            </radialGradient>
            <radialGradient id={`${id}-bottom`} cx="-6%" cy="118%" r="105%">
              <stop offset="0" stopColor={foil.glowBottom} />
              <stop offset="1" stopColor={foil.glowBottom} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width="100" height="100" fill={`url(#${id}-plate)`} />
          <rect width="100" height="100" fill={`url(#${id}-top)`} />
          <rect width="100" height="100" fill={`url(#${id}-bottom)`} />
        </svg>
      )}
      <motion.svg
        aria-hidden
        style={{ x, y, opacity }}
        className="pointer-events-none absolute -top-[60%] -left-[60%] h-[220%] w-[220%] mix-blend-screen"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={`${id}-band`} x1="4.7%" y1="29%" x2="95.3%" y2="71%">
            {foil.band.map((stop) => (
              <stop
                key={stop.at}
                offset={`${50 + stop.at * 46}%`}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </linearGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}-band)`} />
      </motion.svg>
    </>
  );
}

export function MembershipCard({
  holder,
  level,
  code,
  reference,
  foil: foilKey = 'brand',
  art,
}: MembershipCardProps) {
  const reduced = useReducedMotion() ?? false;
  const foil = networkFoils[foilKey];
  const id = `mc${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [flipped, setFlipped] = useState(false);
  const press = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const engage = useMotionValue(0);
  const flip = useMotionValue(0);

  const rotateX = useTransform(() => engage.get() * (py.get() - 0.5) * -PITCH);
  const rotateY = useTransform(() => {
    const side = flip.get() > 0.5 ? -1 : 1;
    return engage.get() * (px.get() - 0.5) * YAW * side + flip.get() * 180;
  });
  const scale = useTransform(engage, [0, 1], [1, LIFT]);
  const bandX = useTransform(px, (v) => `${(v - 0.5) * 45}%`);
  const bandY = useTransform(py, (v) => `${(v - 0.5) * 45}%`);
  const bandOpacity = useTransform(engage, (e) => foil.bandOpacity * (0.35 + e * 0.65));
  const transform = useMotionTemplate`perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;

  const toggle = () => {
    const next = !flipped;
    setFlipped(next);
    animate(flip, next ? 1 : 0, springs.smooth);
  };

  const track = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };
  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    press.current = { x: e.clientX, y: e.clientY, moved: false };
    if (reduced) return;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const start = press.current;
    if (!start || reduced) return;
    if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
      start.moved = true;
      animate(engage, 1, springs.snappy);
    }
    if (start.moved) track(e);
  };
  const release = () => {
    animate(engage, 0, springs.smooth);
    animate(px, 0.5, springs.smooth);
    animate(py, 0.5, springs.smooth);
  };

  const qr = 86;
  const face =
    'absolute inset-0 overflow-hidden rounded-[18px] border [backface-visibility:hidden]';

  return (
    <div className="w-full max-w-[300px] rounded-[18px] shadow-ui-lg">
      <motion.button
        type="button"
        aria-label={`AUF membership card, ${level} level, ${holder}`}
        aria-pressed={flipped}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        onClick={() => {
          if (!press.current?.moved) toggle();
          press.current = null;
        }}
        style={{ transform, transformStyle: 'preserve-3d' }}
        className="relative block aspect-[1.586] w-full touch-pan-y rounded-[18px] outline-offset-4 select-none"
      >
        <span className={face} style={{ borderColor: foil.edge }}>
          <Plate foil={foil} x={bandX} y={bandY} opacity={bandOpacity} id={`${id}f`} art={art} />
          <span className="absolute inset-x-[7%] top-[9%] flex items-center justify-between">
            <span
              className="font-ui-display text-[15px] tracking-[0.02em]"
              style={{ color: brand.paper }}
            >
              AUF<span className="font-ui-sans">.network</span>
            </span>
            <span
              className="rounded-full border px-[9px] py-1 font-ui-sans text-[9px] font-bold tracking-[0.22em]"
              style={{
                color: foil.accent,
                borderColor: tint(foil.accent, 0.5),
                backgroundColor: tint(brand.void, 0.25),
              }}
            >
              {level.toUpperCase()}
            </span>
          </span>
          <span className="absolute inset-x-[7%] bottom-[9%] flex items-end justify-between gap-3 text-left">
            <span
              className="min-w-0 truncate font-ui-display text-[19px] leading-[21px] uppercase"
              style={{ color: brand.paper }}
            >
              {holder}
            </span>
            {code !== null && (
              <span className="flex flex-col items-end">
                <span
                  className="font-ui-sans text-[8px] font-bold tracking-[0.2em]"
                  style={{ color: tint(brand.paper, 0.6) }}
                >
                  CODE
                </span>
                <span
                  className="mt-0.5 font-ui-display text-[14px] leading-4 tracking-[0.08em]"
                  style={{ color: brand.paper }}
                >
                  {code}
                </span>
              </span>
            )}
          </span>
          <RotateCw
            aria-hidden
            size={13}
            className="absolute top-1/2 right-[4.5%] -mt-[6.5px] opacity-35"
            style={{ color: brand.paper }}
          />
        </span>
        <span
          aria-hidden={!flipped}
          className={`${face} flex flex-col [transform:rotateY(180deg)]`}
          style={{ borderColor: foil.edge }}
        >
          <Plate foil={foil} x={bandX} y={bandY} opacity={bandOpacity} id={`${id}b`} />
          <span
            className="relative mt-[8%] h-[13%] shrink-0"
            style={{ backgroundColor: tint(brand.void, 0.55) }}
          />
          {reference === null ? (
            <span className="relative flex flex-1 flex-col justify-end px-[7%] pb-[7%] text-left">
              <span
                className="truncate font-ui-display text-[15px] leading-[17px] uppercase"
                style={{ color: brand.paper }}
              >
                {holder}
              </span>
              <span
                className="mt-1.5 font-ui-sans text-[11px]"
                style={{ color: tint(brand.paper, 0.6) }}
              >
                Member reference not issued yet
              </span>
            </span>
          ) : (
            <span className="relative flex flex-1 items-end justify-between gap-3 px-[7%] pb-[7%] text-left">
              <span className="flex min-w-0 flex-col">
                <span
                  className="font-ui-sans text-[8px] font-bold tracking-[0.27em]"
                  style={{ color: foil.accent }}
                >
                  MEMBER REFERENCE
                </span>
                <span
                  className="mt-1.5 truncate font-ui-display text-[15px] leading-[17px] uppercase"
                  style={{ color: brand.paper }}
                >
                  {holder}
                </span>
                <span
                  className="mt-1.5 font-ui-mono text-[9.5px]"
                  style={{ color: tint(brand.paper, 0.7) }}
                >
                  {reference}
                </span>
              </span>
              <span
                className="shrink-0 rounded-[10px] p-[5px]"
                style={{ backgroundColor: brand.white }}
              >
                <QrCode
                  payload={memberPayload(reference)}
                  size={qr}
                  label={`Member reference QR code for ${holder}`}
                />
              </span>
            </span>
          )}
        </span>
      </motion.button>
    </div>
  );
}

export function MembershipCardDemo() {
  return <MembershipCard {...networkDemo.member} />;
}
