// @ts-nocheck
// Store header pieces placed into every design by header-scene.ts: a scrolling announcement bar and a links row.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Bot, BriefcaseBusiness, ChevronDown, Clapperboard, Clock, Headphones, LayoutGrid, MessageCircle, Palette, Search, ShieldCheck, Truck, Wand2 } from 'lucide-react';
import { urlParts } from './Helpers';
import { useStore } from './store';
import { products } from './products';

export const CATEGORY_NAMES = ['AI Assistants', 'AI Builders', 'Design & Creative', 'Entertainment', 'Productivity'] as const;
export const CATEGORY_ICONS: Record<string, typeof Bot> = {
  'AI Assistants': Bot, 'AI Builders': Wand2, 'Design & Creative': Palette, Entertainment: Clapperboard, Productivity: BriefcaseBusiness,
};
const DEFAULT_MESSAGES = [
  'Delivery time varies by product. Check each product page.',
  'Pay securely online with PayStation: bKash, Nagad, Rocket and cards.',
  'Your account details appear in My orders right after payment.',
  'Need help? Message us on WhatsApp.',
];
const ICONS = [Clock, ShieldCheck, Truck, MessageCircle];

/** Announcement text from admin (Settings → General → Announcement bar); separate messages with “|”. */
function messages(text?: string) {
  const list = (text || '').split(/\s*[|\n]\s*/).map(s => s.trim()).filter(Boolean);
  return list.length ? list : DEFAULT_MESSAGES;
}

export function TopBar({ style, mobile: compact }: { style: CSSProperties; mobile?: boolean }) {
  const store = useStore();
  const mobile = compact ?? Number(style.width) < 600;
  const list = messages(store.settings.announcement);
  const items = [...list, ...list];
  return (
    <div role="region" aria-label="Store announcements" className="store-topbar" style={{ ...style, background: '#1f2420', color: '#f6f5f1', overflow: 'hidden', display: 'flex', alignItems: 'center', fontFamily: 'Geist, sans-serif', fontSize: mobile ? 12 : 13.5 }}>
      <div className="store-topbar-track" style={{ animationDuration: `${list.length * (mobile ? 7 : 9)}s` }}>
        {items.map((m, i) => {
          const Icon = ICONS[i % list.length % ICONS.length];
          return (
            <span key={i} aria-hidden={i >= list.length} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: mobile ? '0 18px' : '0 28px', whiteSpace: 'nowrap' }}>
              <Icon size={mobile ? 13 : 15} color="var(--brand-300)" aria-hidden />
              {m}
              <span aria-hidden style={{ marginLeft: mobile ? 18 : 28, opacity: 0.35 }}>•</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

const LINKS = [
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/#categories' },
  { label: 'How to order', to: '/#how-it-works' },
  { label: 'FAQ', to: '/help' },
];

function CategoriesMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type="button" className="store-pill" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(o => !o)}>
        <LayoutGrid size={16} aria-hidden /> All categories <ChevronDown size={15} aria-hidden style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .15s' }} />
      </button>
      {open && (
        <div role="menu" className="store-menu">
          {CATEGORY_NAMES.map(c => { const Icon = CATEGORY_ICONS[c]; return (
            <Link key={c} role="menuitem" {...urlParts('/shop?category=' + encodeURIComponent(c))} onClick={() => setOpen(false)}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Icon size={17} color="var(--brand)" aria-hidden />{c}</span>
              <span style={{ color: '#71736a', fontSize: 12 }}>{products.filter(p => p.category === c).length}</span>
            </Link>
          ); })}
          <Link role="menuitem" {...urlParts('/shop')} onClick={() => setOpen(false)} style={{ fontWeight: 600, color: 'var(--brand)' }}>All products</Link>
        </div>
      )}
    </div>
  );
}

export function NavRow({ style, mobile: compact }: { style: CSSProperties; mobile?: boolean }) {
  const store = useStore();
  const mobile = compact ?? Number(style.width) < 600;
  if (mobile) {
    return (
      <nav aria-label="Store" className="store-navrow store-navrow-mobile" style={{ ...style }}>
        {/* The pills scroll inside; the row itself stays unclipped so its background can run full width. */}
        <div className="store-navrow-scroll">
          {[{ label: 'All products', to: '/shop' }, ...LINKS.filter(l => l.label !== 'Shop')].map(l => (
            <Link key={l.label} className="store-pill" {...urlParts(l.to)}>{l.label}</Link>
          ))}
          <button type="button" className="store-pill" onClick={() => store.setSupportOpen(true)}>Get help</button>
        </div>
      </nav>
    );
  }
  return (
    <nav aria-label="Store" className="store-navrow" style={{ ...style }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 1248, maxWidth: 'calc(100% - 48px)', margin: '0 auto', height: '100%' }}>
        <CategoriesMenu />
        <div style={{ display: 'flex', gap: 10 }}>
          {LINKS.map(l => <Link key={l.label} className="store-pill" {...urlParts(l.to)}>{l.label}</Link>)}
        </div>
        <button type="button" className="store-pill" onClick={() => store.setSupportOpen(true)}><Headphones size={16} aria-hidden /> Get help</button>
      </div>
    </nav>
  );
}

export function HeaderSearch({ style }: { style: CSSProperties }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  function submit(e) {
    e.preventDefault();
    const term = q.trim();
    if (!term) { void navigate(urlParts('/shop')); return; }
    const found = products.some(p => (p.name + ' ' + p.category + ' ' + p.description).toLowerCase().includes(term.toLowerCase()));
    void navigate(urlParts((found ? '/search' : '/search/empty') + '?q=' + encodeURIComponent(term)));
  }
  return (
    <div role="search" style={{ ...style }}>
      <div className="store-search">
        <Search size={18} color="#71736a" aria-hidden />
        <input type="search" aria-label="Search products" placeholder="Search products, tools, subscriptions…" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submit(e); }} />
        <button type="button" aria-label="Search" onClick={submit}><Search size={18} aria-hidden /></button>
      </div>
    </div>
  );
}

export function StoreHeaderNode({ name, style }: { name: string; style: CSSProperties }) {
  if (name === 'Store header / topbar') return <TopBar style={style} />;
  if (name === 'Store header / navrow') return <NavRow style={style} />;
  if (name === 'Store header / search') return <HeaderSearch style={style} />;
  return null;
}
