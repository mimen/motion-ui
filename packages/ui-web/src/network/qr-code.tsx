import { useMemo } from 'react';
import qrcode from 'qrcode-generator';
import { networkBrand } from '@motion-ui/tokens';

/** Four light modules of quiet zone, which the QR specification requires to be scannable. */
const quietZone = 4;

function qrPath(payload: string): { d: string; extent: number } | null {
  try {
    const code = qrcode(0, 'M');
    code.addData(payload);
    code.make();
    const count = code.getModuleCount();
    let d = '';
    for (let row = 0; row < count; row += 1) {
      let runStart: number | null = null;
      for (let column = 0; column <= count; column += 1) {
        const dark = column < count && code.isDark(row, column);
        if (dark && runStart === null) runStart = column;
        if (!dark && runStart !== null) {
          const width = column - runStart;
          d += `M${runStart + quietZone} ${row + quietZone}h${width}v1h-${width}z`;
          runStart = null;
        }
      }
    }
    return { d, extent: count + quietZone * 2 };
  } catch {
    return null;
  }
}

/** A QR drawn as vectors, always dark on white whatever the theme, so every phone can read it. */
export function QrCode({ payload, size, label }: { payload: string; size: number; label: string }) {
  const symbol = useMemo(() => qrPath(payload), [payload]);
  if (!symbol) return null;
  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`0 0 ${symbol.extent} ${symbol.extent}`}
      shapeRendering="crispEdges"
      className="block"
    >
      <rect width={symbol.extent} height={symbol.extent} fill={networkBrand.white} />
      <path d={symbol.d} fill={networkBrand.ink} />
    </svg>
  );
}
