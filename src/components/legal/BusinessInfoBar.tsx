import { Link, useRouterState } from '@tanstack/react-router';
import { BUSINESS, POLICY_LINKS } from './business';

export function BusinessInfoBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path.startsWith('/pv-panel-bc4b658d')) return null;
  return (
    <footer style={{ background: '#242521', color: '#e9e8e1', fontFamily: 'Geist, sans-serif', fontSize: 13, lineHeight: 1.6, padding: '20px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '8px 24px', justifyContent: 'space-between' }}>
        <div>
          <strong>{BUSINESS.name}</strong> · {BUSINESS.address}, Postal code {BUSINESS.postcode}, {BUSINESS.country}<br />
          Phone: <a href={`tel:${BUSINESS.phone}`} style={{ color: 'inherit' }}>{BUSINESS.phone}</a> · Trade License No: {BUSINESS.license} · All prices in BDT (৳)
        </div>
        <nav aria-label="Policies" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
          <Link to="/about" style={{ color: 'inherit' }}>About Us</Link>
          {POLICY_LINKS.map((l) => <Link key={l.to} to={l.to} style={{ color: 'inherit' }}>{l.label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
