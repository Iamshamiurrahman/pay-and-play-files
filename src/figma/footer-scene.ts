import type { DesignNode, DesignScene } from './scene-types';
import { BUSINESS } from '@/components/legal/business';

const cache = new WeakMap<DesignScene, DesignScene>();
export const footerDestinations = {
  about: '/about', terms: '/terms-of-service', refund: '/refund-policy',
  privacy: '/privacy-policy', delivery: '/delivery-policy', phone: `tel:${BUSINESS.phone}`,
} as const;

export function isSceneFooter(node: DesignNode) {
  return node.name === 'Footer / Desktop' || node.name === 'Mobile footer';
}

/** Height of the footer content on the 1440 desktop canvas and the 390 mobile canvas. */
export const FOOTER_HEIGHT = { desktop: 568, mobile: 1048 } as const;
export const SITE_FOOTER_NODE = 'Business footer / site';

/**
 * Keep the design's footer frame (its place and background) and fill it with the shared SiteFooter:
 * logo, about text, WhatsApp, social icons, four link columns, PayStation payments and a centred copyright.
 */
export function withBusinessFooter<T extends DesignScene>(source: T): T {
  const existing = cache.get(source);
  if (existing) return existing as T;
  const footer = source.nodes.find(n => n.parent === source.id && isSceneFooter(n));
  if (!footer) return source;
  const mobile = source.width < 600;
  const height = mobile ? FOOTER_HEIGHT.mobile : FOOTER_HEIGHT.desktop;
  const extra = height - Number(footer.style.height);
  const removed = new Set<string>();
  let pending = [footer.id];
  while (pending.length) {
    const parent = pending.pop()!;
    const kids = source.nodes.filter(n => n.parent === parent).map(n => n.id);
    kids.forEach(id => removed.add(id));
    pending = pending.concat(kids);
  }
  const nodes = source.nodes.filter(n => !removed.has(n.id)).map(n => {
    if (n.id === source.id) return { ...n, style: { ...n.style, height: source.height + extra } };
    if (n.id === footer.id) return { ...n, style: { ...n.style, height, overflow: 'hidden' } };
    return n;
  });
  nodes.push({ id: `${footer.id}:business-footer:site`, parent: footer.id, name: SITE_FOOTER_NODE, type: 'FRAME',
    order: 100 + nodes.length,
    style: { position: 'absolute', left: 0, top: 0, width: source.width, height, transform: 'matrix(1,0,0,1,0,0)' } });
  const result = { ...source, height: source.height + extra, nodes };
  cache.set(source, result);
  return result as T;
}
