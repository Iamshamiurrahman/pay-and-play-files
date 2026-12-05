// @ts-nocheck
import type { CSSProperties, ReactNode } from 'react';
import type { Product } from '../products';
import { useStore } from '../store';
import { ProductCard } from './ProductCard';
import { useHeight } from './useHeight';

/** The store's product cards in a grid, placed where a design shows its own cards. */
export function ProductGrid({ style, list, columns, compact, gap, header, empty, onHeight }: {
  style: CSSProperties; list: Product[]; columns: number; compact?: boolean; gap?: number;
  header?: ReactNode; empty?: ReactNode; onHeight?: (h: number) => void;
}) {
  useStore();
  const ref = useHeight<HTMLDivElement>(onHeight);
  return (
    <div ref={ref} style={{ ...style, height: 'auto', fontFamily: 'Geist, sans-serif', color: '#242521' }}>
      {header}
      {list.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: gap ?? (compact ? 12 : 24) }}>
          {list.map(p => <ProductCard key={p.id} product={p} compact={compact} />)}
        </div>
      ) : empty}
    </div>
  );
}

/** Products related to one product: same category first, then the rest. */
export function relatedTo(product: Product | undefined, all: Product[], count: number) {
  const others = all.filter(p => p.id !== product?.id);
  return [...others.filter(p => p.category === product?.category), ...others.filter(p => p.category !== product?.category)].slice(0, count);
}
