// @ts-nocheck
// Replaces the design's bKash / Nagad / Cards rows on the checkout payment step: every method is paid on
// PayStation's own page, so the store shows one PayStation choice in the same space.
import type { CSSProperties } from 'react';
import { useStore } from './store';

const methods = ['bKash', 'Nagad', 'Rocket', 'Upay', 'Visa', 'Mastercard'];

export function PayStationChoice({ style }: { style: CSSProperties }) {
  const s = useStore().settings;
  const on = s.gateway_enabled;
  return (
    <div
      data-source-name="PayStation choice"
      role="radiogroup"
      aria-label="Payment method"
      style={{ ...style, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, boxSizing: 'border-box', padding: '20px 24px', borderRadius: 12, border: `1.5px solid ${on ? '#d94b25' : '#dedfd7'}`, background: on ? '#f3eee6' : '#fbfaf6', fontFamily: 'Geist, sans-serif', color: '#242521' }}
    >
      <div role="radio" aria-checked={on} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 500 }}>Pay online with PayStation</div>
          <div style={{ fontSize: 15, color: '#71736a', marginTop: 4 }}>
            {on ? 'Choose your method on PayStation’s secure page.' : 'Online payment is not available right now.'}
          </div>
        </div>
        <span aria-hidden style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${on ? '#d94b25' : '#c9cabf'}`, display: 'grid', placeItems: 'center', flex: 'none' }}>
          {on && <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#d94b25' }} />}
        </span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {methods.map((m) => (
          <span key={m} style={{ padding: '6px 12px', borderRadius: 999, background: '#fff', border: '1px solid #dedfd7', fontSize: 14 }}>{m}</span>
        ))}
      </div>
      {s.gateway_test && <div style={{ fontSize: 13, color: '#8a5a00' }}>Test mode: payments are simulated and orders are not delivered.</div>}
    </div>
  );
}
