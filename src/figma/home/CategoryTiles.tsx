// @ts-nocheck
import { Link } from '@tanstack/react-router';
import { products } from '../products';
import { urlParts } from '../Helpers';
import { CATEGORY_ICONS, CATEGORY_NAMES } from '../StoreHeader';
import { SectionTitle } from './PopularProducts';
import { useStore } from '../store';

const TONES: Record<string, string> = {
  'AI Assistants': 'linear-gradient(150deg,#2f4a3a,#1f2420)',
  'AI Builders': 'linear-gradient(150deg,var(--brand),#7a2410)',
  'Design & Creative': 'linear-gradient(150deg,#6b4fc4,#2b2350)',
  Entertainment: 'linear-gradient(150deg,#b3261e,#3a0d0a)',
  Productivity: 'linear-gradient(150deg,#3d5a80,#1b2a3d)',
};

/** Default tile art (generated with ChatGPT). An image uploaded in Admin → Categories replaces it. */
const DEFAULT_IMAGES: Record<string, string> = {
  'AI Assistants': '/categories/ai-assistants.webp',
  'AI Builders': '/categories/ai-builders.webp',
  'Design & Creative': '/categories/design-creative.webp',
  Entertainment: '/categories/entertainment.webp',
  Productivity: '/categories/productivity.webp',
};

export function CategoryTiles({ compact }: { compact?: boolean }) {
  const { categoryImages } = useStore();
  return (
    <div id="categories" style={{ paddingTop: compact ? 36 : 64, scrollMarginTop: 120, color: '#242521' }}>
      <SectionTitle compact={compact} title="Our categories" subtitle="Browse subscriptions and digital tools by category." action={{ label: compact ? 'Shop all' : 'View all in shop', to: '/shop' }} />
      <div className={compact ? 'home-cat-scroll' : undefined} style={compact ? { display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -24px', padding: '0 24px 6px' } : { display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 18 }}>
        {CATEGORY_NAMES.map(c => {
          const list = products.filter(p => p.category === c);
          const Icon = CATEGORY_ICONS[c];
          const image = categoryImages?.[c] || DEFAULT_IMAGES[c];
          return (
            <Link key={c} {...urlParts('/shop?category=' + encodeURIComponent(c))} className="home-cat" style={{ flex: compact ? '0 0 128px' : undefined, padding: compact ? 8 : 12 }}>
              {image ? (
                <div style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: compact ? 12 : 16, overflow: 'hidden', background: '#1f2420' }}>
                  <img src={image} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
              ) : (
              <div style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: compact ? 12 : 16, background: TONES[c], overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                <span aria-hidden style={{ position: 'absolute', width: '70%', height: '70%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,.22), transparent 70%)' }} />
                <Icon size={compact ? 42 : 68} color="#fff" strokeWidth={1.6} aria-hidden style={{ position: 'relative', filter: 'drop-shadow(0 10px 18px rgba(0,0,0,.35))' }} />
                <span aria-hidden style={{ position: 'absolute', top: compact ? 6 : 10, right: compact ? 6 : 10, display: 'flex' }}>
                  {list.slice(0, 3).map((p, i) => (
                    <span key={p.id} style={{ width: compact ? 18 : 26, height: compact ? 18 : 26, marginLeft: i ? -6 : 0, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 2px 6px rgba(0,0,0,.25)' }}>
                      <img src={`/brands/${p.id}.svg`} alt="" style={{ width: '62%', height: '62%' }} />
                    </span>
                  ))}
                </span>
                <span style={{ position: 'absolute', left: 0, right: 0, bottom: compact ? 8 : 12, textAlign: 'center', color: '#fff', fontSize: compact ? 10 : 12, fontWeight: 600, letterSpacing: '.04em', opacity: 0.9 }}>{c}</span>
              </div>
              )}
              <div style={{ textAlign: 'center', marginTop: compact ? 8 : 12, fontWeight: 600, fontSize: compact ? 13 : 17 }}>{c}</div>
              <div style={{ textAlign: 'center', marginTop: 2, color: '#71736a', fontSize: compact ? 11 : 13 }}>{list.length} item{list.length === 1 ? '' : 's'}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
