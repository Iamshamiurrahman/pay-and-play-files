// @ts-nocheck
// Product page buy panel: the admin's description in a short card, live stock, price and actions,
// accepted payment methods and how ordering works. Replaces the design's fixed sample copy.
import { useEffect, useRef, type CSSProperties } from 'react';
import { money, type Product } from './products';
import { useStore } from './store';
import { discountOf } from './ProductArtwork';
import { ClipboardCheck, MessageCircle, PackageCheck } from 'lucide-react';

const methods = [['bKash', '#e2136e'], ['Nagad', '#ec1c24'], ['Rocket', '#8c3494'], ['Upay', '#0b6bb5'], ['Visa', '#1a1f71'], ['Mastercard', '#eb001b']];
const notes = [
  ['Check before you buy', 'Read the description, delivery and refund policy before placing an order.', ClipboardCheck, 'var(--brand)'],
  ['Delivery', 'Once your payment is confirmed, the account details appear in My orders.', PackageCheck, '#2f7a45'],
  ['Support', 'Message us on WhatsApp with your order number if you need help with activation.', MessageCircle, '#4a2f86'],
] as const;

function StockBox({ product }: { product: Product }) {
  if (product.available == null) return null;
  const left = product.available, sold = product.sold ?? 0, total = left + sold, pct = total ? Math.round((sold / total) * 100) : 0;
  const dot = (c: string) => <span aria-hidden style={{ width: 8, height: 8, borderRadius: '50%', background: c, display: 'inline-block' }} />;
  return <div style={{ padding: '16px 20px', border: '1px solid #e6e4dc', borderRadius: 14, background: '#fff' }}>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px', fontSize: 14, fontWeight: 500 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#2f5b2a' }}>{dot('#3d7a35')}Available: {left}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#8a3b1f' }}>{dot('var(--brand)')}Sold: {sold}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#5d5f57' }}>{dot('#a3a59b')}Total: {total}</span>
    </div>
    <div aria-hidden style={{ height: 6, borderRadius: 999, background: '#efede6', margin: '12px 0 8px', overflow: 'hidden' }}><div style={{ width: pct + '%', height: '100%', background: 'var(--brand)' }} /></div>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#71736a' }}><span>{pct}% sold</span><span style={{ color: left ? '#2f5b2a' : 'var(--brand-800)', fontWeight: 500 }}>{left ? 'In stock' : 'Out of stock'}</span></div>
  </div>;
}

export function ProductBuyPanel({ product, style, compact = false, onHeight, onAdd, onBuy }: { product: Product; style: CSSProperties; compact?: boolean; onHeight: (h: number) => void; onAdd: () => void; onBuy: () => void }) {
  const ref = useRef<HTMLDivElement>(null), store = useStore();
  useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => onHeight(el.offsetHeight)); ro.observe(el); return () => ro.disconnect(); }, [onHeight]);
  const text = (product.details || '').trim() || product.description;
  const out = product.available === 0;
  const btn = (primary: boolean) => ({ width: '100%', height: 53, borderRadius: 10, font: 'inherit', fontSize: 16, fontWeight: 500, cursor: 'pointer', border: primary ? 0 : '1px solid #dedfd7', background: primary ? 'var(--brand)' : '#fff', color: primary ? '#fff' : '#242521' });
  return (
    <div ref={ref} data-source-name="Product buy panel" style={{ ...style, height: 'auto', overflow: 'visible', display: 'grid', gap: compact ? 16 : 20, alignContent: 'start', fontFamily: 'Geist, sans-serif', color: '#242521', whiteSpace: 'normal' }}>
      <div>
        <div style={{ fontSize: 12, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--brand)' }}>{product.category}</div>
        <h1 style={{ margin: '10px 0 0', fontFamily: '"DM Sans", sans-serif', fontWeight: 500, fontSize: compact ? 32 : 44, lineHeight: 1.1, letterSpacing: compact ? -0.8 : -1.5 }}>{product.name}</h1>
      </div>
      <div style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontSize: compact ? 15 : 16, lineHeight: 1.65, color: '#3c3e37', padding: compact ? '16px 18px' : '18px 22px', border: '1px solid #e6e4dc', borderRadius: 14, background: '#fbfaf6' }}>{text}</div>
      <StockBox product={product} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontFamily: '"DM Sans", sans-serif', fontSize: compact ? 36 : 44, fontWeight: 500, lineHeight: 1 }}>{money(product.price)}</span>
        {discountOf(product) > 0 && <><s style={{ fontSize: 18, color: '#8b8d84' }}>{money(product.oldPrice)}</s><span style={{ padding: '3px 10px', borderRadius: 999, background: 'var(--brand-50)', color: 'var(--brand-800)', fontSize: 13, fontWeight: 600 }}>Save {discountOf(product)}%</span></>}
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        <button type="button" onClick={onAdd} disabled={out} style={{ ...btn(true), opacity: out ? .5 : 1, cursor: out ? 'not-allowed' : 'pointer' }}>{out ? 'Out of stock' : 'Add to cart'}</button>
        <button type="button" onClick={onBuy} disabled={out} style={{ ...btn(false), opacity: out ? .5 : 1, cursor: out ? 'not-allowed' : 'pointer' }}>Buy now</button>
      </div>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>We accept{store.settings.gateway_enabled ? ' (via PayStation)' : ''}:</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{methods.map(([m, c]) => <span key={m} style={{ padding: '5px 12px', borderRadius: 999, border: `1px solid ${c}33`, background: `${c}0d`, color: c, fontSize: 13, fontWeight: 500 }}>{m}</span>)}</div>
      </div>
      <div style={{ display: 'grid', gap: 14, padding: compact ? 18 : '20px 22px', borderRadius: 14, background: '#f3efe5' }}>
        {notes.map(([t, b, Icon, c]) => <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><span aria-hidden style={{ width: 34, height: 34, borderRadius: 10, background: '#fff', color: c, display: 'grid', placeItems: 'center', flex: 'none', boxShadow: '0 1px 3px rgba(36,37,33,.1)' }}><Icon size={18} /></span><div><div style={{ fontWeight: 500, fontSize: 15 }}>{t}</div><div style={{ fontSize: 14, lineHeight: 1.5, color: '#5d5f57' }}>{b}</div></div></div>)}
      </div>
    </div>
  );
}
