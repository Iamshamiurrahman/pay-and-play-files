// Store header for the plain (non-design) pages such as the policies: the same announcement bar, logo,
// search, bag and links row as the designed storefront pages.
import { useEffect, useState } from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import { Menu } from 'lucide-react';
import { HeaderSearch, NavRow, TopBar } from '@/figma/StoreHeader';
import { useStore as useAccountStore } from '@/account/store';

/** Below this width the header uses the phone layout (logo, bag and menu; scrolling link pills). */
const COMPACT = 900;

export function LegalHeader() {
  const account = useAccountStore();
  const location = useLocation();
  const [width, setWidth] = useState(1440);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const mobile = width < COMPACT;
  const icon = { display: 'grid', placeItems: 'center', width: 40, height: 40, color: '#242521' } as const;
  return (
    <header style={{ background: '#f6f5f1' }}>
      <TopBar mobile={mobile} style={{ position: 'relative', width: '100%', height: mobile ? 36 : 40 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: mobile ? 8 : 24, maxWidth: 1248, margin: '0 auto', padding: mobile ? '0 16px 0 20px' : '0 24px', height: mobile ? 64 : 98, boxSizing: 'border-box' }}>
        <Link to="/" aria-label="5xtools home" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: mobile ? 26 : 29, fontWeight: 700, letterSpacing: '-1.16px', color: '#242521', textDecoration: 'none', marginRight: 'auto' }}>5xtools</Link>
        {!mobile && <HeaderSearch style={{ flex: '0 1 692px', height: 50 }} />}
        <div style={{ display: 'flex', alignItems: 'center', gap: mobile ? 4 : 16, marginLeft: 'auto' }}>
          <Link to="/cart" aria-label="View shopping bag" style={icon}>
            <img src="/figma/help_3_82_20_20.svg" alt="" aria-hidden width={20} height={20} />
          </Link>
          {mobile ? (
            <Link to="/menu" search={{ from: location.pathname }} aria-label="Open navigation menu" style={icon}><Menu size={22} aria-hidden /></Link>
          ) : (
            <Link to={account.signedIn ? '/account' : '/sign-in'} className="store-pill" style={{ height: 52, borderRadius: 8, padding: '0 25px', fontSize: 14 }}>{account.signedIn ? 'My account' : 'Sign in'}</Link>
          )}
        </div>
      </div>
      <NavRow mobile={mobile} style={{ position: 'relative', width: '100%', height: mobile ? 48 : 56 }} />
    </header>
  );
}
