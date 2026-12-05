// @ts-nocheck
import type { CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { urlParts } from '../Helpers';
import { useStore } from '../store';
import { CategoryTiles } from './CategoryTiles';
import { useHeight } from './useHeight';
import { BANNER_SLOTS, DEFAULT_BANNERS, type Banner } from './banners';

/** A banner image (uploaded in admin, or the built-in default); keeps the slot's shape so the grid stays aligned. */
function ImageBanner({ banner, ratio, compact }: { banner: Banner; ratio: string; compact?: boolean }) {
  const img = <img src={banner.image} alt={banner.alt} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />;
  const shape: CSSProperties = { display: 'block', position: 'relative', overflow: 'hidden', borderRadius: compact ? 20 : 28, aspectRatio: ratio, background: '#1f2420' };
  return banner.link.startsWith('/')
    ? <Link {...urlParts(banner.link)} className="home-banner" style={shape}>{img}</Link>
    : <a href={banner.link} className="home-banner" style={shape} rel="noopener">{img}</a>;
}

/** Home page top: banner grid followed by category tiles. */
export function HomeHero({ style, compact, onHeight }: { style: CSSProperties; compact?: boolean; onHeight?: (h: number) => void }) {
  const { banners } = useStore();
  const slot = (key: string) => {
    const ratio = BANNER_SLOTS.find(s => s.key === key)!.ratio;
    return <ImageBanner banner={banners?.[key] ?? DEFAULT_BANNERS[key]} ratio={ratio} compact={compact} />;
  };
  const ref = useHeight<HTMLElement>(onHeight);
  return (
    <section ref={ref} aria-label="Welcome" style={{ ...style, height: 'auto', fontFamily: 'Geist, sans-serif', padding: compact ? '20px 24px 8px' : '32px 96px 8px', boxSizing: 'border-box' }}>
      {compact ? (
        <div style={{ display: 'grid', gap: 12 }}>{slot('main')}{slot('top')}{slot('bottom')}</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 404px', gap: 24 }}>
          {slot('main')}
          <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 24 }}>{slot('top')}{slot('bottom')}</div>
        </div>
      )}
      <CategoryTiles compact={compact} />
    </section>
  );
}
