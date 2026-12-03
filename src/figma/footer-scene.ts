import type { CSSProperties } from 'react';
import type { DesignNode, DesignScene } from './scene-types';
import { BUSINESS, POLICY_LINKS } from '@/components/legal/business';

const cache = new WeakMap<DesignScene, DesignScene>();
export const footerDestinations = {
  about: '/about', terms: '/terms-of-service', refund: '/refund-policy',
  privacy: '/privacy-policy', delivery: '/delivery-policy', phone: `tel:${BUSINESS.phone}`,
} as const;

export function isSceneFooter(node: DesignNode) {
  return node.name === 'Footer / Desktop' || node.name === 'Mobile footer';
}

function move(style: CSSProperties, y: number): CSSProperties {
  const parts = String(style.transform).match(/matrix\(([^)]+)\)/)?.[1]?.split(',').map(Number);
  if (!parts || parts[5] === undefined) return style;
  parts[5] = y;
  return { ...style, transform: `matrix(${parts.join(',')})` };
}

/** Extend the original Figma footer, without changing the rest of the scene. */
export function withBusinessFooter<T extends DesignScene>(source: T): T {
  const existing = cache.get(source);
  if (existing) return existing as T;
  const footer = source.nodes.find(n => n.parent === source.id && isSceneFooter(n));
  if (!footer) return source;
  const mobile = source.width < 600;
  const footerId = footer.id;
  const extra = mobile ? 460 : 190;
  const nodes = source.nodes.map(n => ({ ...n, style: { ...n.style } }));
  const byId = new Map(nodes.map(n => [n.id, n]));
  const children = (id: string) => nodes.filter(n => n.parent === id);
  const root = byId.get(source.id), target = byId.get(footer.id);
  if (!root || !target) return source;
  root.style.height = source.height + extra;
  target.style.height = Number(target.style.height) + extra;
  const direct = children(footer.id);
  const columns = direct.find(n => n.name === 'Footer columns');
  const brand = columns ? children(columns.id).find(n => n.name === 'Brand and purpose') : target;
  const support = columns ? children(columns.id).find(n => n.name === 'Help') : target;
  if (!brand || !support) return source;
  if (columns) columns.style.height = 360;
  if (!mobile) { brand.style.height = 360; support.style.height = 360; }
  const template = source.nodes.find(n => n.type === 'TEXT' && n.text === 'Good tools. More possibilities.');
  const textStyle: CSSProperties = { ...template?.style, position: 'absolute', left: 0, top: 0,
    fontFamily: '"Geist",sans-serif', fontSize: 14, lineHeight: '21px', letterSpacing: 0,
    color: 'var(--footer-muted)', margin: 0, whiteSpace: 'pre-wrap', overflow: 'visible' };
  function add(key: string, text: string, parent: string, x: number, y: number, width: number, height = 21) {
    nodes.push({ id: `${footerId}:business-footer:${key}`, parent, name: `Business footer / ${key}`,
      type: 'TEXT', order: 100 + nodes.length, text,
      style: { ...textStyle, width, height, transform: `matrix(1,0,0,1,${x},${y})` } });
  }
  const x = mobile ? 24 : 0, width = mobile ? 342 : 450, start = mobile ? 205 : 195;
  add('address', `${BUSINESS.address}, ${BUSINESS.postcode}, ${BUSINESS.country}`, brand.id, x, start, width, 42);
  add('phone', `Phone: ${BUSINESS.phone}`, brand.id, x, start + 55, width);
  add('license', `Trade License No: ${BUSINESS.license}`, brand.id, x, start + 88, width);
  const policyKeys = ['terms', 'refund', 'privacy', 'delivery'] as const;
  if (mobile) {
    for (const n of direct) {
      if (n.name === 'Footer links' || n.name === 'Footer quick links') n.style = move(n.style, 335);
      if (n.text?.startsWith('bKash')) n.style = move(n.style, 372);
      if (n.name === 'Divider') n.style = move(n.style, 700);
      if (n.text?.startsWith('©')) n.style = move(n.style, 723);
      if (n.type === 'TEXT' && n.text?.includes('Privacy') && n.text.includes('Terms')) n.text = '';
    }
    add('heading', 'Here to help', support.id, 24, 420, 342);
    add('about', 'About Us', support.id, 24, 460, 342);
    POLICY_LINKS.forEach((link, i) => add(policyKeys[i] ?? 'delivery', link.label, support.id, 24, 498 + i * 38, 342));
  } else {
    add('about', 'About Us', support.id, 0, 185, 220);
    POLICY_LINKS.forEach((link, i) => add(policyKeys[i] ?? 'delivery', link.label, support.id, 0, 222 + i * 37, 220));
    for (const n of direct) {
      if (n.name === 'Divider') n.style = move(n.style, 440);
      if (n.name === 'Legal') n.style = move(n.style, 473);
    }
  }
  const result = { ...source, height: source.height + extra, nodes };
  cache.set(source, result);
  return result as T;
}