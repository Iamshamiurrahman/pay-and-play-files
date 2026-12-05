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

function moveTo(style: CSSProperties, x: number, y: number): CSSProperties {
  const parts = String(style.transform).match(/matrix\(([^)]+)\)/)?.[1]?.split(',').map(Number);
  if (!parts || parts[4] === undefined || parts[5] === undefined) return style;
  parts[4] = x;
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
  const extra = mobile ? 362 : 340;
  let nodes = source.nodes.map(n => ({ ...n, style: { ...n.style } }));
  const sourceChildren = (id: string) => nodes.filter(n => n.parent === id);
  const sourceColumns = sourceChildren(footerId).find(n => n.name === 'Footer columns');
  const payment = sourceColumns ? sourceChildren(sourceColumns.id).find(n => n.name === 'Payment') : undefined;
  if (payment) {
    const removed = new Set([payment.id]);
    let pending = [payment.id];
    while (pending.length) {
      const parent = pending.pop();
      if (!parent) continue;
      const childIds = sourceChildren(parent).map(n => n.id);
      childIds.forEach(id => removed.add(id));
      pending = pending.concat(childIds);
    }
    nodes = nodes.filter(n => !removed.has(n.id));
  }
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
  if (columns && !mobile) {
    const explore = children(columns.id).find(n => n.name === 'Explore');
    if (explore) explore.style = moveTo(explore.style, 520, 0);
    if (support) support.style = moveTo(support.style, 780, 0);
  }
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
  add('address', 'Faridpur, 7830, Bangladesh', brand.id, x, start, width);
  add('phone', `Phone: ${BUSINESS.phone}`, brand.id, x, start + 33, width);
  add('license', `Trade License No: ${BUSINESS.license}`, brand.id, x, start + 66, width);
  const policyKeys = ['terms', 'refund', 'privacy', 'delivery'] as const;
  const policyLinks = POLICY_LINKS.map((link, index) => ({ ...link, key: policyKeys[index] ?? 'delivery' }));
  if (mobile) {
    for (const n of direct) {
      if (n.name === 'Footer links' || n.name === 'Footer quick links') n.style = move(n.style, 315);
      if (n.name === 'Divider') n.style = move(n.style, 470);
      if (n.text?.startsWith('©')) n.style = move(n.style, 647);
      if (n.type === 'TEXT' && n.text?.includes('Privacy') && n.text.includes('Terms')) n.text = '';
    }
    add('paystation', '', footerId, 24, 562, 342, 68);
    add('heading', 'Here to help', support.id, 24, 385, 342);
    add('about', 'About Us', support.id, 24, 425, 342);
    policyLinks.forEach((link, i) => {
      const nodeX = i % 2 === 0 ? 24 : 200;
      const nodeY = 490 + Math.floor(i / 2) * 24;
      add(link.key, link.label, footerId, nodeX, nodeY, i % 2 === 0 ? 160 : 166, 18);
      const node = nodes.at(-1);
      if (node) Object.assign(node.style, { fontSize: 12, lineHeight: '18px' });
    });
  } else {
    add('about', 'About Us', support.id, 0, 185, 220);
    add('paystation', '', footerId, 96, 440, 620, 122);
    for (const n of direct) {
      if (n.name === 'Divider') n.style = move(n.style, 590);
      if (n.name === 'Legal') n.style = move(n.style, 623);
    }
    const legal = direct.find(n => n.name === 'Legal');
    if (legal) {
      for (const n of children(legal.id)) {
        if (n.text?.includes('Privacy') && n.text.includes('Terms')) n.text = '';
      }
      const positions = [690, 825, 990, 1100];
      policyLinks.forEach((link, index) => {
        add(link.key, link.label, legal.id, positions[index] ?? 690, 0, [125, 155, 105, 110][index] ?? 110, 18);
        const node = nodes.at(-1);
        if (node) Object.assign(node.style, { fontSize: 12, lineHeight: '18px' });
      });
    }
  }
  const result = { ...source, height: source.height + extra, nodes };
  cache.set(source, result);
  return result as T;
}