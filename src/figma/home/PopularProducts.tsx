// @ts-nocheck
import type { CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import { products } from '../products';
import { urlParts } from '../Helpers';
import { useStore } from '../store';
import { ProductCard } from './ProductCard';
import { useHeight } from './useHeight';
import { CustomerReviews } from './CustomerReviews';

/** Featured products first, then the rest in catalogue order. */
export function homeProducts() {
  return [...products].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}

export function SectionTitle({ title, subtitle, compact, action }: { title: string; subtitle?: string; compact?: boolean; action?: { label: string; to: string } }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: compact ? 18 : 30 }}>
      <div>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: compact ? 10 : 14, margin: 0, fontSize: compact ? 26 : 42, fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.1 }}>
          <span aria-hidden style={{ width: compact ? 4 : 5, height: compact ? 24 : 36, borderRadius: 4, background: 'var(--brand)' }} />{title}
        </h2>
        {subtitle && <p style={{ margin: compact ? '8px 0 0' : '12px 0 0', color: '#71736a', fontSize: compact ? 14 : 17 }}>{subtitle}</p>}
      </div>
      {action && <Link {...urlParts(action.to)} className="home-link" style={{ fontSize: compact ? 13 : 16 }}>{action.label} <ArrowRight size={compact ? 14 : 17} aria-hidden /></Link>}
    </div>
  );
}

export function PopularProducts({ style, compact, onHeight }: { style: CSSProperties; compact?: boolean; onHeight?: (h: number) => void }) {
  useStore();
  const ref = useHeight<HTMLElement>(onHeight);
  const list = homeProducts().slice(0, compact ? 6 : 10);
  return (
    <section ref={ref} aria-label="Popular products" style={{ ...style, height: 'auto', fontFamily: 'Geist, sans-serif', color: '#242521', padding: compact ? '40px 24px' : '72px 96px', boxSizing: 'border-box' }}>
      <SectionTitle compact={compact} title="Popular products" subtitle={`Showing ${list.length} of ${products.length} products`} action={{ label: compact ? 'View all' : 'View all products', to: '/shop' }} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compact ? 2 : 5}, minmax(0, 1fr))`, gap: compact ? 12 : 20 }}>
        {list.map(p => <ProductCard key={p.id} product={p} compact={compact} />)}
      </div>
      <CustomerReviews compact={compact} />
    </section>
  );
}
