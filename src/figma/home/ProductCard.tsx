// @ts-nocheck
import { Link } from '@tanstack/react-router';
import { ArrowRight, MessageSquare, ShoppingCart, Star, TrendingUp } from 'lucide-react';
import { money, productSlug, type Product } from '../products';
import { discountOf } from '../ProductArtwork';
import { urlParts } from '../Helpers';
import { useStore } from '../store';

/** Product art: the admin-uploaded image, or the brand logo on the product's colour. */
export function ProductArt({ product, logo = '42%' }: { product: Product; logo?: string }) {
  if (product.image) return <img src={product.image} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />;
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 30% 20%, #ffffffaa, transparent 60%), ${product.background}`, display: 'grid', placeItems: 'center' }}>
      <img src={`/brands/${product.id}.svg`} alt="" style={{ width: logo, height: logo, objectFit: 'contain', filter: 'drop-shadow(0 12px 22px rgba(36,37,33,.18))' }} />
    </div>
  );
}

export function Badges({ product, compact }: { product: Product; compact?: boolean }) {
  const off = discountOf(product);
  const pad = compact ? '3px 8px' : '5px 11px', size = compact ? 10 : 12, inset = compact ? 8 : 12;
  return (
    <>
      {product.featured && <span style={{ position: 'absolute', top: inset, left: inset, padding: pad, borderRadius: 999, background: '#fff', color: '#242521', fontSize: size, fontWeight: 700, letterSpacing: '.06em', boxShadow: '0 2px 8px rgba(0,0,0,.12)' }}>POPULAR</span>}
      {off > 0 && <span style={{ position: 'absolute', top: inset, right: inset, padding: pad, borderRadius: 999, background: '#d94b25', color: '#fff', fontSize: size, fontWeight: 700 }}>-{off}%</span>}
    </>
  );
}

const chip = (compact?: boolean) => ({ display: 'inline-flex', alignItems: 'center', gap: 5, padding: compact ? '3px 7px' : '4px 10px', borderRadius: 999, border: '1px solid #e7e6df', fontSize: compact ? 11 : 13, color: '#4b4d46', whiteSpace: 'nowrap' as const });

export function ProductCard({ product, compact }: { product: Product; compact?: boolean }) {
  const store = useStore();
  const to = '/product/' + productSlug(product);
  const out = product.available === 0;
  const off = discountOf(product);
  return (
    <article className="home-card" style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: '1px solid #e7e6df', borderRadius: compact ? 16 : 22, overflow: 'hidden', fontFamily: 'Geist, sans-serif', color: '#242521', minWidth: 0 }}>
      <Link {...urlParts(to)} aria-label={product.name} tabIndex={-1} style={{ position: 'relative', display: 'block', aspectRatio: '1 / 1', overflow: 'hidden' }}>
        <div className="home-card-art" style={{ position: 'absolute', inset: 0 }}><ProductArt product={product} /></div>
        <Badges product={product} compact={compact} />
      </Link>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: compact ? '12px 12px 14px' : '18px 20px 20px' }}>
        <div style={{ color: '#d94b25', fontSize: compact ? 10 : 12, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase' }}>{product.category}</div>
        <Link {...urlParts(to)} style={{ marginTop: 6, fontSize: compact ? 15 : 20, fontWeight: 600, lineHeight: 1.25, color: '#242521', textDecoration: 'none', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: compact ? 38 : 50 }}>{product.name}</Link>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: compact ? 4 : 6, marginTop: compact ? 8 : 12 }}>
          {product.rating != null && <span style={chip(compact)}><Star size={compact ? 11 : 14} fill="#f0a020" color="#f0a020" aria-hidden /> {product.rating.toFixed(1)}</span>}
          {!compact && product.reviews > 0 && <span style={{ ...chip(compact), border: 'none', padding: '4px 2px' }}><MessageSquare size={14} aria-hidden /> {product.reviews} review{product.reviews === 1 ? '' : 's'}</span>}
          {product.sold > 0 && <span style={{ ...chip(compact), background: '#e9f3ec', borderColor: '#e9f3ec', color: '#1f6b3b' }}><TrendingUp size={compact ? 11 : 14} aria-hidden /> {product.sold} sold</span>}
          {product.available != null && <span style={{ ...chip(compact), color: out ? '#a33a1c' : '#1f6b3b' }}>{out ? 'Out of stock' : 'In stock'}</span>}
        </div>
        <div style={{ borderTop: '1px solid #efeee8', marginTop: compact ? 10 : 16, paddingTop: compact ? 8 : 14 }}>
          <div style={{ fontSize: compact ? 10 : 12, letterSpacing: '.14em', color: '#71736a', fontWeight: 500 }}>STARTING FROM</div>
          <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: compact ? 6 : 10, marginTop: 4 }}>
            <span style={{ fontSize: compact ? 19 : 28, fontWeight: 700, letterSpacing: '-.01em' }}>{money(product.price)}</span>
            {off > 0 && <s style={{ fontSize: compact ? 12 : 15, color: '#8b8d84' }}>{money(product.oldPrice)}</s>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: compact ? 6 : 10, marginTop: 'auto', paddingTop: compact ? 10 : 16 }}>
          <Link {...urlParts(to)} className="home-card-cta" style={{ flex: 1, height: compact ? 38 : 50, fontSize: compact ? 13 : 16 }}>{compact ? 'View' : 'View details'} <ArrowRight size={compact ? 14 : 18} aria-hidden /></Link>
          <button type="button" className="home-card-cart" disabled={out} aria-label={out ? `${product.name} is out of stock` : `Add ${product.name} to cart`} onClick={() => store.add(product.id)} style={{ width: compact ? 38 : 50, height: compact ? 38 : 50 }}>
            <ShoppingCart size={compact ? 16 : 20} aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}
