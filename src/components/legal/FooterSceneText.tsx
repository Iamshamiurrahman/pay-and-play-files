import { Link } from '@tanstack/react-router';
import type { CSSProperties } from 'react';
import type { DesignNode } from '@/figma/scene-types';
import { footerDestinations } from '@/figma/footer-scene';
import { PaymentLogoStrip } from '@/figma/PaymentLogoStrip';
import { StoreHeaderNode } from '@/figma/StoreHeader';
import { SiteFooter } from './SiteFooter';

export function FooterSceneText({ node, style }: { node: DesignNode; style: CSSProperties }) {
  if (node.name.startsWith('Store header / ')) return <StoreHeaderNode name={node.name} style={style} />;
  const key = node.name.replace('Business footer / ', '');
  if (key === 'site') return <SiteFooter style={style} mobile={Number(style.width) < 600} />;
  if (key === 'paystation') {
    const mobile = Number(style.width) < 600;
    return <PaymentLogoStrip style={style} height={mobile ? 28 : 34} gap={mobile ? 5 : 6} />;
  }
  if (key === 'payments-caption') {
    return <span style={{ ...style, textAlign: 'center', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500 }}>{node.text}</span>;
  }
  if (key === 'phone') return <a className="business-footer-link" style={style} href={footerDestinations.phone}>{node.text}</a>;
  if (key === 'about' || key === 'terms' || key === 'refund' || key === 'privacy' || key === 'delivery') {
    return <Link className="business-footer-link" style={style} to={footerDestinations[key]}>{node.text}</Link>;
  }
  return <span style={style}>{node.text}</span>;
}