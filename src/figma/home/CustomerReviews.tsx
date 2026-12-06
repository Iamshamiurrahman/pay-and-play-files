// @ts-nocheck
// Home page "What our customers say": the newest 4★–5★ reviews that verified buyers left on product pages
// (only buyers with a paid order can post one). Nothing here is written by hand; with no reviews yet the
// section explains where reviews come from instead.
import { useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { BadgeCheck, ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { products } from '../products';
import { useStore } from '../store';
import { SectionTitle } from './PopularProducts';

const when = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

function Stars({ n, size }: { n: number; size: number }) {
  return (
    <span role="img" aria-label={`${n} out of 5 stars`} style={{ display: 'inline-flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => <Star key={i} size={size} aria-hidden fill={i <= n ? 'var(--brand)' : 'none'} color={i <= n ? 'var(--brand)' : '#c9cabf'} />)}
    </span>
  );
}

export function CustomerReviews({ compact }: { compact?: boolean }) {
  const store = useStore();
  const track = useRef<HTMLDivElement>(null);
  const reviews = store.reviews || [];
  const scroll = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' });
  };
  const arrow = { width: 40, height: 40, borderRadius: '50%', border: '1px solid #dedfd7', background: '#fff', color: '#242521', display: 'grid', placeItems: 'center', cursor: 'pointer' } as const;
  return (
    <div aria-label="What our customers say" role="region" style={{ marginTop: compact ? 44 : 80 }}>
      <SectionTitle compact={compact} title="What our customers say" subtitle="Real reviews from verified buyers." />
      {reviews.length === 0 ? (
        <div style={{ border: '1px dashed #d6d4ca', borderRadius: 18, padding: compact ? 20 : 28, display: 'flex', alignItems: 'center', gap: 16, background: '#fbfaf6' }}>
          <span aria-hidden style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--brand-50)', color: 'var(--brand)', display: 'grid', placeItems: 'center', flex: 'none' }}><Quote size={20} /></span>
          <p style={{ margin: 0, color: '#5d5f57', fontSize: compact ? 13 : 15, lineHeight: 1.5 }}>
            Reviews from verified buyers show here. Bought something from us? Open the product page and rate it.{' '}
            <Link to="/account/orders" style={{ color: 'var(--brand)', fontWeight: 500 }}>My orders</Link>
          </p>
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          <div ref={track} className="home-reviews-track" style={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: compact ? '86%' : 'calc((100% - 40px) / 3)', gap: compact ? 12 : 20, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 4 }}>
            {reviews.map((r, i) => {
              const product = products.find(p => p.id === r.slug);
              return (
                <figure key={`${r.slug}-${r.createdAt}-${i}`} style={{ margin: 0, scrollSnapAlign: 'start', background: '#fff', border: '1px solid #e7e6df', borderRadius: 18, padding: compact ? 18 : 24, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Stars n={r.rating} size={compact ? 15 : 17} />
                    <Quote size={compact ? 22 : 26} aria-hidden color="var(--brand-100)" fill="var(--brand-100)" />
                  </div>
                  <blockquote style={{ margin: 0, flex: 1, fontSize: compact ? 14 : 15, lineHeight: 1.6, color: '#3c3e37', display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>“{r.text}”</blockquote>
                  <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 14, borderTop: '1px solid #ecebe4' }}>
                    <span aria-hidden style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--brand-50)', color: 'var(--brand-800)', display: 'grid', placeItems: 'center', fontWeight: 600, flex: 'none' }}>{r.name.charAt(0).toUpperCase()}</span>
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <b style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, fontWeight: 600 }}>{r.name}<BadgeCheck size={15} color="#1f6b3b" aria-label="Verified buyer" /></b>
                      <span style={{ display: 'block', fontSize: 12, color: '#71736a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {product ? <Link to="/product/$slug" params={{ slug: product.id }} style={{ color: 'inherit' }}>{r.product || product.name}</Link> : r.product}{when(r.createdAt) ? ` · ${when(r.createdAt)}` : ''}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          {!compact && reviews.length > 3 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button type="button" aria-label="Previous reviews" style={arrow} onClick={() => scroll(-1)}><ChevronLeft size={18} aria-hidden /></button>
              <button type="button" aria-label="Next reviews" style={arrow} onClick={() => scroll(1)}><ChevronRight size={18} aria-hidden /></button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
