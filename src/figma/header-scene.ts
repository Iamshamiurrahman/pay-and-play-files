import type { DesignNode, DesignScene } from './scene-types';
import { withBusinessFooter } from './footer-scene';

/** Heights of the store header pieces added above every storefront, help and account design. */
export const HEADER = {
  desktop: { topbar: 40, navrow: 56 },
  mobile: { topbar: 36, navrow: 48 },
} as const;

const cache = new WeakMap<DesignScene, DesignScene>();
const offsets = new WeakMap<DesignScene, number>();

function y(node: DesignNode) {
  return Number(String(node.style.transform).match(/matrix\(([^)]+)\)/)?.[1]?.split(',')[5] ?? 0);
}
function at(style: DesignNode['style'], top: number) {
  const parts = String(style.transform).match(/matrix\(([^)]+)\)/)?.[1]?.split(',').map(Number) ?? [1, 0, 0, 1, 0, 0];
  parts[5] = top;
  return { ...style, transform: `matrix(${parts.join(',')})` };
}

/**
 * Adds the store header to a design: a scrolling announcement bar on top (replacing the design's own
 * announcement where there is one) and a links row under the navigation. Everything below moves down.
 */
export function withStoreHeader<T extends DesignScene>(source: T): T {
  const existing = cache.get(source);
  if (existing) return existing as T;
  const top = source.nodes.filter(n => n.parent === source.id);
  const nav = top.find(n => n.name === 'Navigation / Desktop' || n.name === 'Navigation / Mobile');
  if (!nav) return source;
  const mobile = nav.name === 'Navigation / Mobile';
  const size = mobile ? HEADER.mobile : HEADER.desktop;
  const announce = top.find(n => n.name === 'Announcement' || n.name === 'Mobile announcement');
  const removed = new Set<string>();
  // Desktop: the store links move to the links row, so the navigation gets a search bar in their place.
  const navKids = source.nodes.filter(n => n.parent === nav.id);
  const primary = mobile ? undefined : navKids.find(n => n.name === 'Primary links');
  const accountLinks = navKids.find(n => n.name === 'Account links');
  const searchIcon = mobile ? undefined : source.nodes.find(n => n.parent === accountLinks?.id && n.name === 'Icon / search');
  const roots = [announce?.id, primary?.id, searchIcon?.id].filter(Boolean) as string[];
  if (roots.length) {
    const queue = [...roots];
    while (queue.length) {
      const id = queue.pop()!;
      removed.add(id);
      for (const n of source.nodes) if (n.parent === id) queue.push(n.id);
    }
  }
  const topbarAdded = announce ? Math.max(0, size.topbar - Number(announce.style.height)) : size.topbar;
  const topbarHeight = announce ? Math.max(size.topbar, Number(announce.style.height)) : size.topbar;
  const navBottom = y(nav) + Number(nav.style.height);
  const added = topbarAdded + size.navrow;
  const block = (name: string, top: number, height: number, order: number): DesignNode => ({
    id: `${source.id}:store-header:${name}`, parent: source.id, name: `Store header / ${name}`, type: 'FRAME', order,
    style: { position: 'absolute', left: 0, top: 0, width: source.width, height, transform: `matrix(1,0,0,1,0,${top})`, transformOrigin: '0 0' },
  });
  const nodes: DesignNode[] = [];
  for (const n of source.nodes) {
    if (removed.has(n.id)) continue;
    if (n.id === source.id) { nodes.push({ ...n, style: { ...n.style, height: Number(n.style.height) + added } }); continue; }
    if (n.parent !== source.id || n.name.startsWith('Store header / ')) { nodes.push(n); continue; }
    const ny = y(n);
    const move = (announce && ny < y(announce) + 1 ? 0 : topbarAdded) + (ny >= navBottom - 0.5 ? size.navrow : 0);
    nodes.push(move ? { ...n, style: at(n.style, ny + move) } : n);
  }
  nodes.push(block('topbar', announce ? y(announce) : 0, topbarHeight, (announce?.order ?? nav.order ?? 0) - 0.5));
  nodes.push(block('navrow', navBottom + topbarAdded, size.navrow, (nav.order ?? 0) + 0.5));
  if (primary) {
    nodes.push({ id: `${source.id}:store-header:search`, parent: nav.id, name: 'Store header / search', type: 'FRAME', order: primary.order ?? 0,
      style: { position: 'absolute', left: 0, top: 0, width: 700, height: 50, transform: 'matrix(1,0,0,1,370,25)', transformOrigin: '0 0' } });
  }
  const result = { ...source, height: source.height + added, nodes };
  cache.set(source, result);
  offsets.set(result, added);
  return result as T;
}

/** How far the header pushed the design's content down (0 for designs without the store navigation). */
export function headerOffset(scene: DesignScene) {
  return offsets.get(scene) ?? 0;
}

/** Store header and business footer, for every customer-facing design. */
const chrome = new WeakMap<DesignScene, DesignScene>();
const BRAND_RGBA = /rgba\(217,\s*75,\s*37,\s*([\d.]+)\)/g;

/** The design's orange (#D94B25) follows the --brand colour, so the whole store can be re-themed from one value. */
export function withBrandColour<T extends DesignScene>(source: T): T {
  let changed = false;
  const nodes = source.nodes.map(n => {
    const raw = JSON.stringify(n);
    if (!raw.includes('217,75,37') && !raw.includes('217, 75, 37')) return n;
    changed = true;
    return JSON.parse(raw.replace(BRAND_RGBA, (_, a: string) =>
      Number(a) >= 1 ? 'var(--brand)' : `color-mix(in srgb,var(--brand) ${Math.round(Number(a) * 100)}%,transparent)`));
  });
  return changed ? { ...source, nodes } : source;
}

export function withStoreChrome<T extends DesignScene>(source: T): T {
  const cached = chrome.get(source);
  if (cached) return cached as T;
  const headed = withStoreHeader(source);
  const result = withBrandColour(withBusinessFooter(headed));
  offsets.set(result, headerOffset(headed));
  chrome.set(source, result);
  return result;
}
