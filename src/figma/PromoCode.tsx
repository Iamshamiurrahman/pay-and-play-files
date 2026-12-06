// @ts-nocheck
// Coupon entry for the cart's "Promo code" row and the payment dialog. The server checks the code against
// admin → Coupons; the discount shown is the server's, and payment recomputes it again.
import { useState } from 'react';
import { useStore } from './store';
import { money } from './products';

const field = { flex: 1, minWidth: 0, padding: '10px 12px', border: '1px solid #dedfd7', borderRadius: 8, font: 'inherit' } as const;
const apply = { padding: '10px 16px', borderRadius: 8, border: 0, background: '#242521', color: '#fff', cursor: 'pointer', font: 'inherit' } as const;

export function PromoCode({ onApplied, compact }: { onApplied?: () => void; compact?: boolean }) {
  const store = useStore();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (store.coupon) {
    return (
      <div role="status" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 12px', borderRadius: 8, background: '#eef6ef', border: '1px solid #cfe5d3', fontSize: 14 }}>
        <span><b>{store.coupon.code}</b> applied{store.discount ? <> · you save <b>{money(store.discount)}</b></> : ''}</span>
        <button type="button" onClick={store.removeCoupon} style={{ border: 0, background: 'transparent', color: '#b3261e', cursor: 'pointer', font: 'inherit', textDecoration: 'underline' }}>Remove</button>
      </div>
    );
  }
  async function submit(e?) {
    e?.preventDefault?.();
    if (busy) return;
    setBusy(true); setError('');
    const r = await store.applyCoupon(code);
    setBusy(false);
    if (r.ok) { setCode(''); onApplied?.(); } else setError(r.message);
  }
  return (
    <div>
      {!compact && <label htmlFor="promo-code" style={{ display: 'block', fontSize: 14, marginBottom: 6 }}>Coupon code</label>}
      <div style={{ display: 'flex', gap: 8 }}>
        <input id="promo-code" value={code} onChange={e => setCode(e.target.value)} placeholder={compact ? 'Coupon code (optional)' : 'Enter code'} aria-label="Coupon code" autoComplete="off" maxLength={40} style={{ ...field, textTransform: code ? 'uppercase' : 'none' }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); void submit(); } }} />
        <button type="button" onClick={() => void submit()} disabled={busy || !code.trim()} style={{ ...apply, opacity: busy || !code.trim() ? 0.6 : 1 }}>{busy ? 'Checking…' : 'Apply'}</button>
      </div>
      {error && <p role="alert" style={{ color: '#b3261e', fontSize: 14, margin: '8px 0 0' }}>{error}</p>}
    </div>
  );
}
