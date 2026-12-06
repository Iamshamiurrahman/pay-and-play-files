// @ts-nocheck
// Real orders for the signed-in customer, drawn inside the Figma account layout (Overview and My orders),
// in place of the design's sample order rows. Reports its height so the page below it moves down.
import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ArrowRight, Check, ChevronDown, ChevronUp, Copy, Download, Package } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getMyOrders } from '@/lib/my-orders.functions';
import { orderReference, orderStatus, type OrderView } from '@/figma/order-display';
import { products, money } from './products';
import { useHeight } from '@/figma/home/useHeight';

type Data = Awaited<ReturnType<typeof getMyOrders>>;
const ink = '#242521', muted = '#71736a', line = '#DEDFD7', accent = 'var(--brand)';
const card: CSSProperties = { background: '#fff', border: `1px solid ${line}`, borderRadius: 24, boxSizing: 'border-box' };

/** Orders load once per page; Overview and My orders share the same request shape. */
function useOrders() {
  const fetchOrders = useServerFn(getMyOrders);
  const [state, setState] = useState<'loading' | 'out' | 'in' | 'error'>('loading');
  const [data, setData] = useState<Data | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    supabase.auth.getUser().then(async ({ data: u }) => {
      if (!alive) return;
      if (!u.user) return setState('out');
      try { const d = await fetchOrders(); if (alive) { setData(d); setState('in'); } } catch { if (alive) setState('error'); }
    });
    return () => { alive = false; };
  }, [fetchOrders, attempt]);
  return { state, data, retry: () => { setState('loading'); setAttempt(a => a + 1); } };
}

const ready = (o: OrderView) => o.status === 'paid' && !!(o.accountDetails || o.downloadUrl);
const pending = (o: OrderView) => o.status !== 'cancelled' && o.status !== 'test_paid' && !ready(o);

function statusTone(o: OrderView) {
  if (ready(o)) return { bg: '#e9f3ec', fg: '#1f6b3b' };
  if (o.status === 'cancelled') return { bg: '#f6e3dd', fg: '#a33a1c' };
  return { bg: '#f3efe5', fg: '#5d5f57' };
}

function Logo({ name, size }: { name: string; size: number }) {
  const p = products.find(x => x.name === name) || products.find(x => name.toLowerCase().includes(x.name.toLowerCase().split(' ')[0]));
  return (
    <span aria-hidden style={{ width: size, height: size, flex: 'none', borderRadius: 12, background: p?.background || '#f3efe5', display: 'grid', placeItems: 'center' }}>
      {p ? <img src={`/brands/${p.id}.svg`} alt="" style={{ width: '62%', height: '62%', objectFit: 'contain' }} /> : <Package size={size * 0.5} color={muted} />}
    </span>
  );
}

function OrderRow({ order, compact }: { order: OrderView; compact: boolean }) {
  const [open, setOpen] = useState(false), [copied, setCopied] = useState(false);
  const tone = statusTone(order);
  const date = new Date(order.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <li style={{ ...card, padding: compact ? 18 : 25, listStyle: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: compact ? 15 : 16, fontWeight: 600 }}>#{orderReference(order.id)}</span>
        <span style={{ color: muted, fontSize: 14 }}>{date}</span>
        <span style={{ padding: '7px 14px', borderRadius: 999, background: tone.bg, color: tone.fg, fontSize: 13, fontWeight: 600 }}>{orderStatus(order)}</span>
      </div>
      <Link to="/orders/$id" params={{ id: order.id }} style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 20, color: ink, textDecoration: 'none' }}>
        <Logo name={order.product_name} size={compact ? 40 : 44} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: compact ? 16 : 18, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.product_name}</span>
          <span style={{ display: 'block', color: muted, fontSize: 14, marginTop: 2 }}>View order details</span>
        </span>
        <span style={{ fontSize: compact ? 17 : 19, fontWeight: 600 }}>{money(order.amount)}</span>
        <ArrowRight size={18} color={muted} />
      </Link>
      {order.downloadUrl && (
        <a href={order.downloadUrl} target="_blank" rel="noreferrer" className="acct-btn acct-btn-primary" style={{ marginTop: 18 }}><Download size={17} /> Download</a>
      )}
      {order.accountDetails && (
        <>
          <button type="button" className="acct-btn" aria-expanded={open} onClick={() => setOpen(v => !v)} style={{ marginTop: 18 }}>
            {open ? 'Hide account details' : 'View account details'} {open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>
          {open && (
            <div style={{ marginTop: 12, borderRadius: 16, background: '#F6F3EA', padding: 16 }}>
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontFamily: 'inherit', fontSize: 15, lineHeight: 1.6 }}>{order.accountDetails}</pre>
              <button type="button" className="acct-link" onClick={() => { void navigator.clipboard?.writeText(order.accountDetails ?? ''); setCopied(true); setTimeout(() => setCopied(false), 1800); }} style={{ marginTop: 10 }}>
                {copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy details</>}
              </button>
            </div>
          )}
        </>
      )}
    </li>
  );
}

function Message({ title, text, action, compact }: { title: string; text?: string; action?: { label: string; to?: string; run?: () => void }; compact: boolean }) {
  return (
    <div style={{ ...card, padding: compact ? 24 : 40, textAlign: 'center' }}>
      <p style={{ margin: 0, fontSize: compact ? 20 : 24, fontWeight: 600 }}>{title}</p>
      {text && <p style={{ margin: '10px auto 0', maxWidth: 460, color: muted, fontSize: 16, lineHeight: 1.5 }}>{text}</p>}
      {action && (action.to
        ? <Link to={action.to} className="acct-btn acct-btn-primary" style={{ marginTop: 22, width: 'auto', padding: '0 26px' }}>{action.label}</Link>
        : <button type="button" className="acct-btn acct-btn-primary" onClick={action.run} style={{ marginTop: 22, width: 'auto', padding: '0 26px' }}>{action.label}</button>)}
    </div>
  );
}

export function OrdersPanel({ view, style, compact, onHeight }: { view: 'overview' | 'orders'; style: CSSProperties; compact: boolean; onHeight: (h: number) => void }) {
  const { state, data, retry } = useOrders();
  const [filter, setFilter] = useState<'All orders' | 'Ready'>('All orders');
  const ref = useHeight<HTMLDivElement>(onHeight);
  const orders = data?.orders ?? [];
  let body;
  if (state === 'loading') body = <p style={{ margin: 0, color: muted, fontSize: 16 }}>Loading your orders…</p>;
  else if (state === 'out') body = <Message compact={compact} title="Sign in to see your orders" text="Use the email you gave at checkout. We’ll email you a sign-in link." action={{ label: 'Sign in', to: '/sign-in' }} />;
  else if (state === 'error') body = <Message compact={compact} title="Could not load your orders" text="Please try again in a moment." action={{ label: 'Try again', run: retry }} />;
  else if (view === 'overview') {
    const stats = [['TOTAL ORDERS', orders.length], ['READY TO USE', orders.filter(ready).length], ['IN PROGRESS', orders.filter(pending).length]];
    body = (
      <>
        <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr 1fr 1fr' : 'repeat(3, minmax(0,1fr))', gap: compact ? 10 : 24 }}>
          {stats.map(([label, value]) => (
            <div key={label} style={{ ...card, padding: compact ? '16px 14px' : 25 }}>
              <div style={{ fontSize: compact ? 10.5 : 13, letterSpacing: '.08em', color: muted, fontWeight: 600 }}>{label}</div>
              <div style={{ marginTop: compact ? 8 : 14, fontSize: compact ? 30 : 44, fontWeight: 500, lineHeight: 1 }}>{value}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: compact ? '28px 0 14px' : '36px 0 20px' }}>
          <h2 style={{ margin: 0, fontSize: compact ? 22 : 26, fontWeight: 500 }}>Your latest orders</h2>
          {orders.length > 2 && <Link to="/account/orders" className="acct-link">View all orders <ArrowRight size={16} /></Link>}
        </div>
        {orders.length === 0
          ? <Message compact={compact} title="No orders yet" text={`Orders placed with ${data?.email} will show here.`} action={{ label: 'Explore the store', to: '/shop' }} />
          : <ul style={{ display: 'grid', gap: 16, margin: 0, padding: 0 }}>{orders.slice(0, 2).map(o => <OrderRow key={o.id} order={o} compact={compact} />)}</ul>}
        <div style={{ ...card, marginTop: 24, padding: compact ? 22 : 33, background: '#F6F3EA', border: 'none' }}>
          <p style={{ margin: 0, fontSize: compact ? 20 : 24, fontWeight: 600 }}>Need help with an order?</p>
          <p style={{ margin: '10px 0 0', color: muted, fontSize: 16, lineHeight: 1.5 }}>Account details appear on each order once it is delivered. Message us on WhatsApp with your order number if something is not right.</p>
        </div>
      </>
    );
  } else {
    const list = filter === 'Ready' ? orders.filter(ready) : orders;
    body = (
      <>
        <div role="group" aria-label="Filter orders" style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
          {(['All orders', 'Ready'] as const).map(f => (
            <button key={f} type="button" aria-pressed={filter === f} className={'acct-chip' + (filter === f ? ' on' : '')} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        {orders.length === 0
          ? <Message compact={compact} title="No orders yet" text={`Orders placed with ${data?.email} will show here.`} action={{ label: 'Explore the store', to: '/shop' }} />
          : list.length === 0
            ? <Message compact={compact} title="Nothing ready yet" text="Orders show here once their account details or download are delivered." />
            : <ul style={{ display: 'grid', gap: 16, margin: 0, padding: 0 }}>{list.map(o => <OrderRow key={o.id} order={o} compact={compact} />)}</ul>}
        {list.length > 0 && <p style={{ margin: '20px 0 0', color: muted, fontSize: 15 }}>Showing {list.length} {filter === 'Ready' ? 'ready ' : ''}order{list.length === 1 ? '' : 's'} · signed in as {data?.email}</p>}
      </>
    );
  }
  return (
    <div ref={ref} data-account-panel={view} style={{ ...style, height: 'auto', fontFamily: 'Geist, sans-serif', color: ink }}>
      {body}
    </div>
  );
}
