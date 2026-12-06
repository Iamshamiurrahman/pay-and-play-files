// @ts-nocheck
// Store footer, shared by every Figma scene (footer-scene.ts puts it inside the design's footer frame) and
// the legal pages: logo, about text, WhatsApp, social icons, four link columns, PayStation payments and a
// centred copyright. Business details come from business.ts; WhatsApp and Facebook from admin settings.
import type { CSSProperties, ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { PaymentLogoStrip } from '@/figma/PaymentLogoStrip';
import { whatsappLink } from '@/figma/SupportWidget';
import { useStore } from '@/figma/store';
import { BUSINESS, POLICY_LINKS } from './business';

type FooterLink = { label: string; to: string; search?: Record<string, string> };
const CATEGORIES = ['AI Assistants', 'AI Builders', 'Design & Creative', 'Entertainment', 'Productivity'];
export const FOOTER_COLUMNS: { title: string; links: FooterLink[] }[] = [
  { title: 'Quick links', links: [
    { label: 'Home', to: '/' },
    { label: 'Shop all products', to: '/shop' },
    { label: 'About us', to: '/about' },
    { label: 'Request a product', to: '/request-product' },
    { label: 'My account', to: '/account' },
  ] },
  { title: 'Categories', links: CATEGORIES.map(c => ({ label: c, to: '/shop', search: { category: c } })) },
  { title: 'Customer support', links: [
    { label: 'Help centre & FAQs', to: '/help' },
    { label: 'Contact support', to: '/contact' },
    { label: 'My orders', to: '/account/orders' },
    { label: 'Track an order', to: '/track' },
    { label: 'Activation guide', to: '/activation-guide' },
  ] },
  { title: 'Policies', links: POLICY_LINKS.map(p => ({ label: p.label, to: p.to })) },
];

function FacebookIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63A20.9 20.9 0 0 0 14.25 4.5c-2.25 0-3.79 1.37-3.79 3.89v2.17H7.92v2.94h2.54V21h3.04Z" /></svg>;
}
function WhatsAppIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.86 9.86 0 0 0 12.04 2Zm5.8 14.03c-.24.68-1.42 1.3-1.95 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2.01.89 2.16.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.37-.43.5-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.92-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" /></svg>;
}

function Social({ href, label, bg, children }: { href: string; label: string; bg: string; children: ReactNode }) {
  return <a className="site-footer-social" href={href} target="_blank" rel="noreferrer" aria-label={label} style={{ background: bg }}>{children}</a>;
}

/** Local number as shown in Bangladesh (01XXX XXXXXX). */
const showNumber = (n: string) => {
  const d = String(n).replace(/\D/g, '').replace(/^880/, '0');
  return d.length === 11 ? `${d.slice(0, 5)} ${d.slice(5)}` : n;
};

export function SiteFooter({ style, mobile }: { style?: CSSProperties; mobile?: boolean }) {
  const store = useStore();
  const number = store.settings.whatsapp || BUSINESS.phone;
  const wa = whatsappLink(store.settings.whatsapp);
  const facebook = store.settings.facebook;
  const year = new Date().getFullYear();
  return (
    <div className={`site-footer${mobile ? ' is-mobile' : ''}`} style={style}>
      <div className="site-footer-top">
        <div className="site-footer-brand">
          <Link to="/" className="site-footer-logo" aria-label="5xtools home">5xtools</Link>
          <p>Premium AI, design and entertainment subscriptions for Bangladesh, at fair prices. Pay securely with bKash, Nagad, Rocket or card through PayStation.</p>
          <a className="site-footer-wa" href={wa} target="_blank" rel="noreferrer">
            <span aria-hidden className="site-footer-wa-icon"><WhatsAppIcon size={16} /></span>
            <span><small>WhatsApp support</small>{showNumber(number)}</span>
          </a>
          <div className="site-footer-socials">
            {facebook && <Social href={facebook} label="5xtools on Facebook" bg="#1877f2"><FacebookIcon /></Social>}
            <Social href={wa} label="Chat with 5xtools on WhatsApp" bg="#25d366"><WhatsAppIcon /></Social>
          </div>
        </div>
        {FOOTER_COLUMNS.map(col => (
          <nav key={col.title} className="site-footer-col" aria-label={col.title}>
            <h3>{col.title}</h3>
            <ul>
              {col.links.map(l => <li key={l.label}><Link className="site-footer-link" to={l.to} search={l.search}>{l.label}</Link></li>)}
            </ul>
          </nav>
        ))}
      </div>
      <div className="site-footer-pay">
        <p>100% secure payments powered by PayStation</p>
        <PaymentLogoStrip style={{ position: 'relative' }} height={mobile ? 28 : 32} gap={mobile ? 5 : 6} />
      </div>
      <div className="site-footer-bottom">
        <p>© {year} 5xtools. All rights reserved.</p>
        <small>Trade License No: {BUSINESS.license} · {BUSINESS.postcode} Faridpur, {BUSINESS.country}</small>
      </div>
    </div>
  );
}
