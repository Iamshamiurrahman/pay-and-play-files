// @ts-nocheck
// Product image uploaded in admin (Product editor → Choose from media), with Popular and discount badges.
// Products without an image keep the design's artwork.
import type { CSSProperties } from 'react';
import type { Product } from './products';

export const discountOf = (p: Product) => (p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0);

export function ProductArtwork({ product, style }: { product: Product; style: CSSProperties }) {
  const off = discountOf(product);
  const badge = { position: 'absolute', top: 16, padding: '6px 14px', borderRadius: 999, fontFamily: 'Geist, sans-serif', fontSize: 13, fontWeight: 600, letterSpacing: '.04em' } as const;
  return (
    <div data-source-name="Product image" style={{ ...style, overflow: 'hidden', borderRadius: 20, background: '#f3efe5', boxShadow: '0 1px 0 #e6e4dc' }}>
      <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
      {product.featured && <span style={{ ...badge, left: 16, background: '#fff', color: '#242521', border: '1px solid #e6e4dc' }}>POPULAR</span>}
      {off > 0 && <span style={{ ...badge, right: 16, background: '#d94b25', color: '#fff' }}>-{off}%</span>}
    </div>
  );
}
