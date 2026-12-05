// @ts-nocheck
import { Link } from '@tanstack/react-router';
import { products } from '../products';
import { urlParts } from '../Helpers';
import { CATEGORY_NAMES } from '../StoreHeader';
import { SectionTitle } from './PopularProducts';

const TONES: Record<string, string> = {
  'AI Assistants': 'linear-gradient(150deg,#2f4a3a,#1f2420)',
  'AI Builders': 'linear-gradient(150deg,#d94b25,#7a2410)',
  'Design & Creative': 'linear-gradient(150deg,#6b4fc4,#2b2350)',
  Entertainment: 'linear-gradient(150deg,#b3261e,#3a0d0a)',
  Productivity: 'linear-gradient(150deg,#3d5a80,#1b2a3d)',
};

export function CategoryTiles({ compact }: { compact?: boolean }) {
  return (
    <div id="categories" style={{ paddingTop: compact ? 36 : 64, scrollMarginTop: 120, color: '#242521' }}>
      <SectionTitle compact={compact} title="Our categories" subtitle="Browse subscriptions and digital tools by category." action={{ label: compact ? 'Shop all' : 'View all in shop', to: '/shop' }} />
      <div className={compact ? 'home-cat-scroll' : undefined} style={compact ? { display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -24px', padding: '0 24px 6px' } : { display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 18 }}>
        {CATEGORY_NAMES.map(c => {
          const list = products.filter(p => p.category === c);
          return (
            <Link key={c} {...urlParts('/shop?category=' + encodeURIComponent(c))} className="home-cat" style={{ flex: compact ? '0 0 128px' : undefined, padding: compact ? 8 : 12 }}>
              <div style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: compact ? 12 : 16, background: TONES[c], overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                <div style={{ display: 'flex' }}>
                  {list.slice(0, 3).map((p, i) => (
                    <span key={p.id} style={{ width: compact ? 40 : 64, height: compact ? 40 : 64, marginLeft: i ? (compact ? -10 : -16) : 0, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 8px 18px rgba(0,0,0,.3)' }}>
                      <img src={`/brands/${p.id}.svg`} alt="" style={{ width: '58%', height: '58%' }} />
                    </span>
                  ))}
                </div>
                <span style={{ position: 'absolute', left: 0, right: 0, bottom: compact ? 8 : 12, textAlign: 'center', color: '#fff', fontSize: compact ? 10 : 12, fontWeight: 600, letterSpacing: '.04em', opacity: 0.9 }}>{c}</span>
              </div>
              <div style={{ textAlign: 'center', marginTop: compact ? 8 : 12, fontWeight: 600, fontSize: compact ? 13 : 17 }}>{c}</div>
              <div style={{ textAlign: 'center', marginTop: 2, color: '#71736a', fontSize: compact ? 11 : 13 }}>{list.length} item{list.length === 1 ? '' : 's'}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
