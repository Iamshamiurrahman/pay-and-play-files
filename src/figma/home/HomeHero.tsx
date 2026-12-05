// @ts-nocheck
import type { CSSProperties } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, BadgeCheck, Headphones, ShieldCheck, Zap } from 'lucide-react';
import { BUSINESS } from '@/components/legal/business';
import { money, products, productSlug } from '../products';
import { discountOf } from '../ProductArtwork';
import { PaymentLogoStrip } from '../PaymentLogoStrip';
import { urlParts } from '../Helpers';
import { useStore } from '../store';
import { ProductArt } from './ProductCard';
import { homeProducts } from './PopularProducts';
import { CategoryTiles } from './CategoryTiles';
import { useHeight } from './useHeight';
import { BANNER_SLOTS, type Banner } from './banners';

/** A banner designed and uploaded in admin; keeps the slot's shape so the grid stays aligned. */
function ImageBanner({ banner, ratio, compact }: { banner: Banner; ratio: string; compact?: boolean }) {
  const img = <img src={banner.image} alt={banner.alt} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />;
  const shape: CSSProperties = { display: 'block', position: 'relative', overflow: 'hidden', borderRadius: compact ? 20 : 28, aspectRatio: ratio, background: '#1f2420' };
  return banner.link.startsWith('/')
    ? <Link {...urlParts(banner.link)} className="home-banner" style={shape}>{img}</Link>
    : <a href={banner.link} className="home-banner" style={shape} rel="noopener">{img}</a>;
}

const FLOATING = ['canva', 'chatgpt', 'netflix', 'spotify'] as const;
const POINTS = [
  { icon: BadgeCheck, text: 'Genuine accounts and subscriptions' },
  { icon: Zap, text: 'Simple, fast delivery to My orders' },
  { icon: ShieldCheck, text: 'Secure checkout with PayStation' },
  { icon: Headphones, text: 'Real people on WhatsApp' },
];

function MainBanner({ compact }: { compact?: boolean }) {
  return (
    <div className="home-banner" style={{ position: 'relative', overflow: 'hidden', borderRadius: compact ? 20 : 28, color: '#f6f5f1', background: 'radial-gradient(circle at 78% 30%, rgba(217,75,37,.55), transparent 42%), radial-gradient(circle at 10% 110%, rgba(240,138,100,.25), transparent 45%), #1f2420', padding: compact ? '26px 22px 22px' : '52px 52px 44px', minHeight: compact ? 0 : 460, boxSizing: 'border-box' }}>
      <div style={{ position: 'relative', zIndex: 1, maxWidth: compact ? '100%' : 400 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 11px', borderRadius: 999, background: 'rgba(255,255,255,.1)', fontSize: compact ? 11 : 13, letterSpacing: '.1em', fontWeight: 600 }}>
          <BadgeCheck size={compact ? 13 : 15} color="#f08a64" aria-hidden /> TRADE LICENCE {BUSINESS.license}
        </div>
        <h1 style={{ margin: compact ? '14px 0 0' : '22px 0 0', fontSize: compact ? 32 : 54, lineHeight: 1.04, fontWeight: 500, letterSpacing: '-.03em' }}>
          Premium digital tools, <span style={{ color: '#f08a64' }}>now within reach.</span>
        </h1>
        <p style={{ margin: compact ? '12px 0 0' : '18px 0 0', fontSize: compact ? 14 : 17, lineHeight: 1.55, color: 'rgba(246,245,241,.78)' }}>
          Original subscriptions and software for work, study and fun. Pay with bKash, Nagad or card and get your account in My orders.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: compact ? 18 : 26, flexWrap: 'wrap' }}>
          <Link {...urlParts('/shop')} className="home-cta">Shop now <ArrowRight size={18} aria-hidden /></Link>
          <Link {...urlParts('/#how-it-works')} className="home-cta home-cta-ghost">How to order</Link>
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: compact ? '20px 0 0' : '30px 0 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: compact ? '8px 12px' : '10px 18px', fontSize: compact ? 12 : 14 }}>
          {POINTS.map(({ icon: Icon, text }) => <li key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(246,245,241,.88)' }}><Icon size={compact ? 14 : 17} color="#f08a64" aria-hidden style={{ flex: 'none' }} />{text}</li>)}
        </ul>
      </div>
      {!compact && (
        <div aria-hidden style={{ position: 'absolute', right: 28, top: 50, width: 340, height: 380 }}>
          {FLOATING.map((id, i) => {
            const p = products.find(x => x.id === id);
            if (!p) return null;
            const pos = [{ l: 40, t: 0, r: -8 }, { l: 130, t: 92, r: 7 }, { l: 10, t: 184, r: 5 }, { l: 120, t: 276, r: -6 }][i];
            return (
              <div key={id} className="home-float" style={{ position: 'absolute', left: pos.l, top: pos.t, rotate: `${pos.r}deg`, animationDelay: `${i * 0.7}s`, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 16, background: 'rgba(255,255,255,.96)', color: '#242521', boxShadow: '0 20px 40px rgba(0,0,0,.35)', fontWeight: 600, fontSize: 15, whiteSpace: 'nowrap' }}>
                <img src={`/brands/${id}.svg`} alt="" style={{ width: 28, height: 28 }} />{p.name}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function OfferBanner({ compact }: { compact?: boolean }) {
  const pick = [...homeProducts()].sort((a, b) => discountOf(b) - discountOf(a))[0];
  if (!pick) return null;
  const off = discountOf(pick);
  return (
    <Link {...urlParts('/product/' + productSlug(pick))} className="home-banner" style={{ position: 'relative', display: 'flex', overflow: 'hidden', borderRadius: compact ? 20 : 28, background: pick.background, color: '#242521', textDecoration: 'none', minHeight: compact ? 150 : 218, boxSizing: 'border-box' }}>
      <div style={{ position: 'relative', zIndex: 1, padding: compact ? '18px 18px' : '28px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: '58%' }}>
        <span style={{ fontSize: compact ? 10 : 12, letterSpacing: '.14em', fontWeight: 700, color: '#d94b25' }}>{off > 0 ? `SAVE ${off}% TODAY` : 'POPULAR PICK'}</span>
        <span style={{ marginTop: 6, fontSize: compact ? 20 : 28, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-.02em' }}>{pick.name}</span>
        <span style={{ marginTop: 8, fontSize: compact ? 13 : 15 }}>From <b style={{ fontSize: compact ? 16 : 20 }}>{money(pick.price)}</b>{off > 0 && <s style={{ marginLeft: 6, color: '#71736a' }}>{money(pick.oldPrice)}</s>}</span>
        <span className="home-link" style={{ marginTop: compact ? 10 : 16, fontSize: compact ? 13 : 15 }}>Order now <ArrowRight size={15} aria-hidden /></span>
      </div>
      <div aria-hidden style={{ position: 'absolute', right: compact ? -10 : -6, top: '50%', translate: '0 -50%', width: compact ? 150 : 200, height: compact ? 150 : 200, borderRadius: 24, overflow: 'hidden', rotate: '6deg', boxShadow: '0 18px 36px rgba(36,37,33,.2)' }}>
        <ProductArt product={pick} logo="54%" />
      </div>
    </Link>
  );
}

function PayBanner({ compact }: { compact?: boolean }) {
  return (
    <div className="home-banner" style={{ position: 'relative', overflow: 'hidden', borderRadius: compact ? 20 : 28, background: 'linear-gradient(135deg,#2b2350,#4a2f86)', color: '#fff', padding: compact ? '18px 18px' : '26px 28px', minHeight: compact ? 0 : 218, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}>
      <div>
        <div style={{ fontSize: compact ? 22 : 30, fontWeight: 600, letterSpacing: '-.02em', lineHeight: 1.1 }}>Pay securely with PayStation</div>
        <div style={{ marginTop: 6, fontSize: compact ? 13 : 15, color: 'rgba(255,255,255,.8)' }}>bKash, Nagad, Rocket, Upay, Visa, Mastercard and more.</div>
      </div>
      <div style={{ background: '#fff', borderRadius: 14, padding: compact ? '8px 6px' : '10px 8px' }}>
        <PaymentLogoStrip style={{ position: 'relative' }} height={compact ? 20 : 24} gap={4} />
      </div>
    </div>
  );
}

/** Home page top: banner grid followed by category tiles. */
export function HomeHero({ style, compact, onHeight }: { style: CSSProperties; compact?: boolean; onHeight?: (h: number) => void }) {
  const { banners } = useStore();
  const slot = (key: string, fallback: JSX.Element) => {
    const b = banners?.[key];
    const ratio = BANNER_SLOTS.find(s => s.key === key)!.ratio;
    return b ? <ImageBanner banner={b} ratio={ratio} compact={compact} /> : fallback;
  };
  const ref = useHeight<HTMLElement>(onHeight);
  return (
    <section ref={ref} aria-label="Welcome" style={{ ...style, height: 'auto', fontFamily: 'Geist, sans-serif', padding: compact ? '20px 24px 8px' : '32px 96px 8px', boxSizing: 'border-box' }}>
      {compact ? (
        <div style={{ display: 'grid', gap: 12 }}>{slot('main', <MainBanner compact />)}{slot('top', <OfferBanner compact />)}{slot('bottom', <PayBanner compact />)}</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 404px', gap: 24 }}>
          {slot('main', <MainBanner />)}
          <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 24 }}>{slot('top', <OfferBanner />)}{slot('bottom', <PayBanner />)}</div>
        </div>
      )}
      <CategoryTiles compact={compact} />
    </section>
  );
}
