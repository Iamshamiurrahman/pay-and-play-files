// @ts-nocheck
// Replaces the design's bKash / Nagad / Cards rows on the checkout payment step: every method is paid on
// PayStation's own page, so the store shows one PayStation choice (with PayStation's official payment banner)
// in the same space.
import type { CSSProperties } from 'react';
import { useStore } from './store';
import { PAYSTATION_BANNER, PAYSTATION_BANNER_ALT } from './paystation-banner';

export function PayStationChoice({ style }: { style: CSSProperties }) {
  const s = useStore().settings;
  const on = s.gateway_enabled;
  const compact = Number(style?.width) < 400;
  const subtitle = !on
    ? 'Online payment is not available right now.'
    : s.gateway_test
      ? 'Test mode: payments are simulated and orders are not delivered.'
      : 'Choose your method on PayStation’s secure page.';
  return (
    <div
      data-source-name="PayStation choice"
      role="radiogroup"
      aria-label="Payment method"
      style={{ ...style, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: compact ? 10 : 12, boxSizing: 'border-box', padding: compact ? '14px 16px' : '16px 22px', borderRadius: 12, border: `1.5px solid ${on ? 'var(--brand)' : '#dedfd7'}`, background: on ? '#f3eee6' : '#fbfaf6', fontFamily: 'Geist, sans-serif', color: '#242521', overflow: 'hidden' }}
    >
      <div role="radio" aria-checked={on} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontSize: compact ? 17 : 21, fontWeight: 500, lineHeight: 1.25 }}>Pay online with PayStation</div>
          <div style={{ fontSize: compact ? 13 : 14, color: s.gateway_test && on ? '#8a5a00' : '#71736a', marginTop: 3, lineHeight: 1.35 }}>{subtitle}</div>
        </div>
        <span aria-hidden style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${on ? 'var(--brand)' : '#c9cabf'}`, display: 'grid', placeItems: 'center', flex: 'none' }}>
          {on && <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--brand)' }} />}
        </span>
      </div>
      <img src={PAYSTATION_BANNER} alt={PAYSTATION_BANNER_ALT} loading="lazy" style={{ display: 'block', width: '100%', maxHeight: compact ? 70 : 112, objectFit: 'contain', objectPosition: 'left center', background: '#fff', borderRadius: 8, opacity: on ? 1 : 0.6 }} />
    </div>
  );
}
