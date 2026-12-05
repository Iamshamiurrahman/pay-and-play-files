// @ts-nocheck
// Product page: the description written in admin (Product editor → Full description), shown as is,
// with live stock and how delivery works. Replaces the design's three generic tabs.
import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import type { Product } from './products';

const facts = [
  ['Delivered to My orders', 'After payment is confirmed, the account details appear on your order page.'],
  ['Pay with PayStation', 'bKash, Nagad, Rocket, Upay or card on PayStation’s secure page.'],
  ['Help when you need it', 'Contact us with your order number for activation or replacement help.'],
];

export function StockPill({ product }: { product: Product }) {
  if (product.available == null) return null;
  const n = product.available, on = n > 0;
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 999, fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', background: on ? '#e3ecdf' : '#f3e1da', color: on ? '#2f5b2a' : '#8a2f17' }}>
    <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: on ? '#3d7a35' : '#b3401f' }} />
    {on ? `In stock · ${n} available` : 'Out of stock'}
  </span>;
}

export function ProductDescription({ product, style, compact = false, onHeight }: { product: Product; style: CSSProperties; compact?: boolean; onHeight: (h: number) => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => onHeight(el.offsetHeight)); ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);
  const text = (product.details || '').trim() || product.description;
  return (
    <section ref={ref} aria-labelledby="product-about" data-source-name="Product description"
      style={{ ...style, height: 'auto', overflow: 'visible', boxSizing: 'border-box', padding: compact ? '0' : '56px 96px 64px', fontFamily: 'Geist, sans-serif', color: '#242521' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: compact ? 20 : 28 }}>
        <h2 id="product-about" style={{ margin: 0, fontFamily: '"DM Sans", sans-serif', fontWeight: 500, fontSize: compact ? 28 : 40, lineHeight: 1.15, letterSpacing: compact ? -0.5 : -1 }}>About {product.name}</h2>
        <StockPill product={product} />
      </div>
      <div style={{ display: compact ? 'block' : 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 48, alignItems: 'start' }}>
        <div style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontSize: compact ? 16 : 17, lineHeight: 1.7, color: '#3c3e37', padding: compact ? '20px' : '28px 32px', border: '1px solid #e6e4dc', borderRadius: 16, background: '#fbfaf6' }}>{text}</div>
        <aside style={{ display: 'grid', gap: 16, marginTop: compact ? 20 : 0, padding: compact ? 20 : 28, borderRadius: 16, background: '#f3efe5' }}>
          {facts.map(([title, body]) => <div key={title}>
            <div style={{ fontWeight: 500, fontSize: 15 }}>{title}</div>
            <div style={{ fontSize: 14, lineHeight: 1.5, color: '#71736a', marginTop: 2 }}>{body}</div>
          </div>)}
          <Link to="/contact" style={{ justifySelf: 'start', marginTop: 4, padding: '10px 18px', border: '1px solid #dedfd7', borderRadius: 10, background: '#fff', color: '#242521', textDecoration: 'none', fontSize: 14 }}>Talk to our team</Link>
        </aside>
      </div>
    </section>
  );
}
