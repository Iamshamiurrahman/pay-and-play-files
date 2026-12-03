import { Link } from '@tanstack/react-router';
import type { CSSProperties } from 'react';
import type { DesignNode } from '@/figma/scene-types';
import { footerDestinations } from '@/figma/footer-scene';

export function FooterSceneText({ node, style }: { node: DesignNode; style: CSSProperties }) {
  const key = node.name.replace('Business footer / ', '');
  if (key === 'phone') return <a className="business-footer-link" style={style} href={footerDestinations.phone}>{node.text}</a>;
  if (key === 'about' || key === 'terms' || key === 'refund' || key === 'privacy' || key === 'delivery') {
    return <Link className="business-footer-link" style={style} to={footerDestinations[key]}>{node.text}</Link>;
  }
  return <span style={style}>{node.text}</span>;
}