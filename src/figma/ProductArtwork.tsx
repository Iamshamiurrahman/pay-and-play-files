// @ts-nocheck
// Product image uploaded in admin (Product editor → Choose from media), with Popular and discount badges.
// Products without an image show the brand logo on the product's colour (the same art as the product cards).
import type { CSSProperties } from 'react';
import type { Product } from './products';

export const discountOf = (p: Product) => (p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0);

/** Product art: the admin-uploaded image, or the brand logo on the product's colour. */
export function ProductArt({ product, logo = '42%', fit = 'cover' }: { product: Product; logo?: string; fit?: 'cover' | 'contain' }) {
  if (product.image) return <img src={product.image} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit }} />;
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 30% 20%, #ffffffaa, transparent 60%), ${product.background}`, display: 'grid', placeItems: 'center' }}>
      <img src={`/brands/${product.id}.svg`} alt="" style={{ width: logo, height: logo, objectFit: 'contain', filter: 'drop-shadow(0 12px 22px rgba(36,37,33,.18))' }} />
    </div>
  );
}

export function ProductArtwork({ product, style }: { product: Product; style: CSSProperties }) {
  const off = discountOf(product);
  const badge = { position: 'absolute', top: 16, padding: '6px 14px', borderRadius: 999, fontFamily: 'Geist, sans-serif', fontSize: 13, fontWeight: 600, letterSpacing: '.04em' } as const;
  return (
    <div data-source-name="Product image" style={{ ...style, position: 'absolute', overflow: 'hidden', borderRadius: 20, background: '#f3efe5', boxShadow: '0 1px 0 #e6e4dc' }}>
      <div role="img" aria-label={product.name} style={{ position: 'absolute', inset: 0 }}><ProductArt product={product} logo="36%" fit="contain" /></div>
      {product.featured && <span style={{ ...badge, left: 16, background: '#fff', color: '#242521', border: '1px solid #e6e4dc' }}>POPULAR</span>}
      {off > 0 && <span style={{ ...badge, right: 16, background: 'var(--brand)', color: '#fff' }}>-{off}%</span>}
    </div>
  );
}
