import type { CSSProperties } from 'react';
import { PAYSTATION_BANNER, PAYSTATION_BANNER_ALT } from './paystation-banner';

// Logo tiles inside PayStation's official banner (1200×236): two rows of ten, 107×70 each.
const COLS = [26, 141, 256, 371, 485, 600, 715, 830, 944, 1059];
const ROWS = [60, 139];
const TILE_W = 107, TILE_H = 70;

/** A row of small payment-method logos cut from the PayStation banner, centred and wrapping. */
export function PaymentLogoStrip({ style, height, gap = 6 }: { style: CSSProperties; height: number; gap?: number }) {
  const s = height / TILE_H;
  const tiles = ROWS.flatMap(y => COLS.map(x => ({ x, y })));
  return (
    <div role="img" aria-label={PAYSTATION_BANNER_ALT}
      style={{ ...style, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'flex-start', gap }}>
      {tiles.map(t => (
        <span key={`${t.x}-${t.y}`} aria-hidden style={{
          width: Math.round(TILE_W * s), height, flex: 'none', borderRadius: 6,
          backgroundImage: `url(${PAYSTATION_BANNER})`, backgroundRepeat: 'no-repeat',
          backgroundSize: `${1200 * s}px ${236 * s}px`, backgroundPosition: `-${t.x * s}px -${t.y * s}px`,
        }} />
      ))}
    </div>
  );
}
