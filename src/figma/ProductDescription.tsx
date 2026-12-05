// @ts-nocheck
// Product page tabs: Description (admin's Full description, shown as written), Reviews (buyers only)
// and FAQ (admin FAQs for this product or for all products), with live stock and how delivery works.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { getProductInfo, submitReview } from '@/lib/product-info.functions';
import type { Product } from './products';

type Info = { reviews: { id: string; name: string; rating: number; text: string; createdAt: string }[]; faqs: { question: string; answer: string }[] };
const Stars = ({ n, size = 15 }: { n: number; size?: number }) => <span aria-label={`${n} out of 5`} style={{ color: '#d94b25', fontSize: size, letterSpacing: 1 }}>{'★★★★★'.slice(0, n)}<span style={{ color: '#d8d5cc' }}>{'★★★★★'.slice(n)}</span></span>;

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
  const load = useServerFn(getProductInfo), send = useServerFn(submitReview);
  const [tab, setTab] = useState<'description' | 'reviews' | 'faq'>('description');
  const [info, setInfo] = useState<Info>({ reviews: [], faqs: [] });
  const [open, setOpen] = useState<number | null>(0);
  const [rating, setRating] = useState(5), [review, setReview] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('');
  const refresh = () => load({ data: { slug: product.id, name: product.name } }).then(setInfo).catch(() => {});
  useEffect(() => { setTab('description'); setMsg(''); void refresh(); }, [product.id]);
  const avg = info.reviews.length ? info.reviews.reduce((a, r) => a + r.rating, 0) / info.reviews.length : 0;
  async function post(e) {
    e.preventDefault(); setMsg(''); setBusy(true);
    try { const r = await send({ data: { slug: product.id, rating, text: review } }); setReview(''); setMsg(r.replaced ? 'Your review was updated. Thank you!' : 'Thanks for your review!'); await refresh(); }
    catch (err) { const m = String(err?.message || ''); setMsg(/unauthor|401|jwt|session/i.test(m) ? 'Sign in with the email you ordered with to write a review.' : m || 'Could not post your review. Please try again.'); }
    finally { setBusy(false); }
  }
  const tabs = [['description', 'Description', null], ['reviews', 'Reviews', info.reviews.length], ['faq', 'FAQ', info.faqs.length]] as const;
  const card = { padding: compact ? '20px' : '28px 32px', border: '1px solid #e6e4dc', borderRadius: 16, background: '#fbfaf6' };
  return (
    <section ref={ref} aria-label={`About ${product.name}`} data-source-name="Product description"
      style={{ ...style, height: 'auto', overflow: 'visible', boxSizing: 'border-box', padding: compact ? '0' : '56px 96px 64px', fontFamily: 'Geist, sans-serif', color: '#242521' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: compact ? 20 : 28 }}>
        <div role="tablist" aria-label="Product information" style={{ display: 'inline-flex', gap: 4, padding: 5, borderRadius: 999, background: '#fff', border: '1px solid #e6e4dc', maxWidth: '100%', overflowX: 'auto' }}>
          {tabs.map(([key, label, count]) => { const on = tab === key; return (
            <button key={key} type="button" role="tab" aria-selected={on} onClick={() => setTab(key)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: compact ? '9px 14px' : '10px 22px', border: 0, borderRadius: 999, cursor: 'pointer', font: 'inherit', fontSize: compact ? 14 : 15, fontWeight: 500, whiteSpace: 'nowrap', background: on ? '#242521' : 'transparent', color: on ? '#fff' : '#5d5f57' }}>
              {label}{count !== null && <span style={{ minWidth: 22, padding: '1px 7px', borderRadius: 999, fontSize: 12, background: on ? 'rgba(255,255,255,.18)' : '#f0eee7', color: on ? '#fff' : '#5d5f57' }}>{count}</span>}
            </button>); })}
        </div>
        <StockPill product={product} />
      </div>
      <div style={{ display: compact ? 'block' : 'grid', gridTemplateColumns: 'minmax(0,1fr) 380px', gap: 48, alignItems: 'start' }}>
        <div role="tabpanel">
          {tab === 'description' && <div style={{ ...card, whiteSpace: 'pre-line', overflowWrap: 'anywhere', fontSize: compact ? 16 : 17, lineHeight: 1.7, color: '#3c3e37' }}>{text}</div>}
          {tab === 'reviews' && <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontFamily: '"DM Sans", sans-serif', fontSize: 40, fontWeight: 500, lineHeight: 1 }}>{info.reviews.length ? avg.toFixed(1) : '–'}</div>
              <div><Stars n={Math.round(avg)} size={18} /><div style={{ fontSize: 14, color: '#71736a' }}>{info.reviews.length ? `${info.reviews.length} review${info.reviews.length === 1 ? '' : 's'} from buyers` : 'No reviews yet. Bought this? Be the first.'}</div></div>
            </div>
            {info.reviews.map(r => <article key={r.id} style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><b style={{ fontWeight: 500 }}>{r.name}</b><span style={{ fontSize: 13, color: '#71736a' }}>{new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span></div>
              <Stars n={r.rating} /><p style={{ margin: '8px 0 0', whiteSpace: 'pre-line', overflowWrap: 'anywhere', lineHeight: 1.6, color: '#3c3e37' }}>{r.text}</p>
            </article>)}
            <form onSubmit={post} style={{ ...card, display: 'grid', gap: 12 }}>
              <b style={{ fontWeight: 500 }}>Write a review</b>
              <div role="radiogroup" aria-label="Rating" style={{ display: 'flex', gap: 4 }}>{[1, 2, 3, 4, 5].map(v => <button key={v} type="button" role="radio" aria-checked={rating === v} aria-label={`${v} star${v > 1 ? 's' : ''}`} onClick={() => setRating(v)} style={{ border: 0, background: 'none', cursor: 'pointer', fontSize: 24, padding: 0, color: v <= rating ? '#d94b25' : '#d8d5cc' }}>★</button>)}</div>
              <textarea required minLength={10} maxLength={1000} value={review} onChange={e => setReview(e.target.value)} placeholder="How was the account and the delivery?" rows={3} style={{ font: 'inherit', padding: '10px 12px', borderRadius: 10, border: '1px solid #dedfd7', resize: 'vertical' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button type="submit" disabled={busy} style={{ padding: '10px 18px', border: 0, borderRadius: 10, background: '#d94b25', color: '#fff', font: 'inherit', cursor: 'pointer' }}>{busy ? 'Posting…' : 'Post review'}</button>
                <span role="status" style={{ fontSize: 14, color: '#71736a' }}>{msg || 'Only buyers of this product can post, signed in with the email they ordered with.'}</span>
              </div>
            </form>
          </div>}
          {tab === 'faq' && <div style={{ display: 'grid', gap: 10 }}>
            {info.faqs.length ? info.faqs.map((f, i) => <div key={f.question} style={{ ...card, padding: compact ? '16px 18px' : '18px 24px' }}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 12, border: 0, background: 'none', padding: 0, font: 'inherit', fontSize: 16, fontWeight: 500, textAlign: 'left', cursor: 'pointer', color: '#242521' }}>{f.question}<span aria-hidden>{open === i ? '−' : '+'}</span></button>
              {open === i && <p style={{ margin: '10px 0 0', lineHeight: 1.6, color: '#3c3e37', whiteSpace: 'pre-line' }}>{f.answer}</p>}
            </div>) : <div style={card}>No questions yet. <Link to="/contact" style={{ color: '#d94b25' }}>Ask our team</Link>.</div>}
          </div>}
        </div>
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
