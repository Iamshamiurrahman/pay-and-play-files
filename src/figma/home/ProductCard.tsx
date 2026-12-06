// @ts-nocheck
import { Link } from '@tanstack/react-router';
import { ArrowRight, MessageSquare, PackageX, ShoppingCart, Star, TrendingUp } from 'lucide-react';
import { money, productSlug, type Product } from '../products';
import { discountOf, ProductArt } from '../ProductArtwork';
import { urlParts } from '../Helpers';
import { useStore } from '../store';

export { ProductArt };

export function Badges({ product, compact }: { product: Product; compact?: boolean }) {
  const off = discountOf(product);
  const pad = compact ? '3px 8px' : '5px 11px', size = compact ? 10 : 12, inset = compact ? 8 : 12;
  return (
    <>
      {product.featured && <span style={{ position: 'absolute', top: inset, left: inset, padding: pad, borderRadius: 999, background: '#fff', color: '#242521', fontSize: size, fontWeight: 700, letterSpacing: '.06em', boxShadow: '0 2px 8px rgba(0,0,0,.12)' }}>POPULAR</span>}
      {off > 0 && <span style={{ position: 'absolute', top: inset, right: inset, padding: pad, borderRadius: 999, background: 'var(--brand)', color: '#fff', fontSize: size, fontWeight: 700 }}>-{off}%</span>}
    </>
  );
}

const meta = (compact?: boolean) => ({ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: compact ? 11 : 13, color: '#5d5f57', whiteSpace: 'nowrap' as const });

/** Shown over the image of a product with no stock: dimmed art and a clear label. */
function SoldOut({ compact }: { compact?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(36,37,33,.42)', backdropFilter: 'grayscale(1)', WebkitBackdropFilter: 'grayscale(1)' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: compact ? 5 : 7, padding: compact ? '6px 11px' : '8px 16px', borderRadius: 999, background: '#242521', color: '#fff', fontSize: compact ? 11 : 13, fontWeight: 700, letterSpacing: '.08em', boxShadow: '0 8px 20px rgba(0,0,0,.3)' }}>
        <PackageX size={compact ? 13 : 16} aria-hidden /> OUT OF STOCK
      </span>
    </div>
  );
}

export function ProductCard({ product, compact }: { product: Product; compact?: boolean }) {
  const store = useStore();
  const to = '/product/' + productSlug(product);
  const out = product.available === 0;
  const off = discountOf(product);
  return (
    <article className="home-card" data-out={out || undefined} style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: '1px solid #e7e6df', borderRadius: compact ? 14 : 18, overflow: 'hidden', fontFamily: 'Geist, sans-serif', color: '#242521', minWidth: 0 }}>
      <Link {...urlParts(to)} aria-label={product.name + (out ? ' (out of stock)' : '')} tabIndex={-1} style={{ position: 'relative', display: 'block', aspectRatio: '5 / 4', overflow: 'hidden' }}>
        <div className="home-card-art" style={{ position: 'absolute', inset: 0 }}><ProductArt product={product} logo="38%" /></div>
        {out && <SoldOut compact={compact} />}
        <Badges product={product} compact={compact} />
      </Link>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: compact ? '10px 10px 12px' : '14px 16px 16px' }}>
        <div style={{ color: 'var(--brand)', fontSize: compact ? 9.5 : 11, fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.category}</div>
        <Link {...urlParts(to)} style={{ marginTop: 4, fontSize: compact ? 14 : 17, fontWeight: 600, lineHeight: 1.25, color: '#242521', textDecoration: 'none', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: compact ? 35 : 42 }}>{product.name}</Link>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: compact ? '2px 8px' : '2px 12px', marginTop: compact ? 4 : 6 }}>
          <span style={meta(compact)}><Star size={compact ? 11 : 13} fill={product.rating != null ? '#f0a020' : 'none'} color="#f0a020" aria-hidden /> {product.rating != null ? product.rating.toFixed(1) : 'New'}</span>
          <span style={meta(compact)}><MessageSquare size={compact ? 11 : 13} aria-hidden /> {product.reviews || 0}{compact ? '' : ` review${product.reviews === 1 ? '' : 's'}`}</span>
          {product.sold > 0 && <span style={{ ...meta(compact), color: '#1f6b3b' }}><TrendingUp size={compact ? 11 : 13} aria-hidden /> {product.sold} sold</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: compact ? '0 6px' : '0 8px', marginTop: compact ? 8 : 10, paddingTop: compact ? 8 : 10, borderTop: '1px solid #efeee8' }}>
          <span style={{ fontSize: compact ? 10 : 12, color: '#71736a' }}>From</span>
          <span style={{ fontSize: compact ? 17 : 22, fontWeight: 700, letterSpacing: '-.01em' }}>{money(product.price)}</span>
          {off > 0 && <s style={{ fontSize: compact ? 11 : 13, color: '#8b8d84' }}>{money(product.oldPrice)}</s>}
          {off > 0 && <span style={{ fontSize: compact ? 9.5 : 11, fontWeight: 700, color: '#1f6b3b', background: '#e9f3ec', borderRadius: 999, padding: compact ? '1px 6px' : '2px 8px' }}>Save {off}%</span>}
        </div>
        <div style={{ display: 'flex', gap: compact ? 6 : 8, marginTop: 'auto', paddingTop: compact ? 10 : 12 }}>
          <Link {...urlParts(to)} className="home-card-cta" style={{ flex: 1, height: compact ? 34 : 42, fontSize: compact ? 12.5 : 14.5 }}>{compact ? 'View' : 'View details'} <ArrowRight size={compact ? 13 : 16} aria-hidden /></Link>
          {!out && (
            <button type="button" className="home-card-cart" aria-label={`Add ${product.name} to cart`} title="Add to cart" onClick={() => store.add(product.id)} style={{ width: compact ? 34 : 42, height: compact ? 34 : 42 }}>
              <ShoppingCart size={compact ? 15 : 18} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
