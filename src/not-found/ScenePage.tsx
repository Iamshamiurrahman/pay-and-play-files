import { withStoreChrome } from '@/figma/header-scene';
import { FooterSceneText } from '@/components/legal/FooterSceneText';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useStore } from '@/account/store';
import { useStore as useShopStore } from '@/figma/store';
import type { DesignNode, DesignScene } from './scene-types';

const modules = import.meta.glob<DesignScene>('./design/*.json', { eager: true, import: 'default' });
type Destination = '/' | '/shop' | '/sign-in' | '/account' | '/account/orders' | '/cart' | '/search' | '/menu';
type Action = { label: string; to: Destination; category?: string } | { label: string; run: () => void };

function FittedText({ width, text, children }: { width: number; text: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [ratio, setRatio] = useState(1);
  useEffect(() => {
    let live = true;
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (live && ref.current?.scrollWidth) setRatio(Math.max(.8, Math.min(1.2, width / ref.current.scrollWidth)));
    }));
    return () => { live = false; };
  }, [width, text]);
  return <span ref={ref} style={{ position: 'absolute', left: 0, top: 0, width: 'max-content', display: 'block', transformOrigin: 'top left', transform: `scaleX(${ratio})` }}>{children}</span>;
}

export function NotFoundView({ layout }: { layout?: 'desktop' | 'mobile' }) {
  const store = useStore();
  const shop = useShopStore();
  const [mobile, setMobile] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const media = window.matchMedia('(max-width:1199px)');
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const frame = (layout ? layout === 'mobile' : mobile) ? '22:863' : '22:594';
  const rawScene = modules[`./design/${frame.replace(':', '-')}.json`];
  const scene = rawScene ? withStoreChrome(rawScene) : undefined;
  useEffect(() => {
    const el = viewport.current;
    if (!el || !scene) return;
    const update = () => setScale(Math.min(scene.width<600?1.5:1,el.clientWidth/scene.width));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [scene]);
  const graph = useMemo(() => {
    const nodes = scene?.nodes ?? [];
    const map = new Map(nodes.map(n => [n.id, n]));
    const children = new Map<string, DesignNode[]>();
    for (const n of nodes) {
      if (!n.parent) continue;
      const list = children.get(n.parent) ?? [];
      list.push(n);
      children.set(n.parent, list);
    }
    for (const list of children.values()) list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const cache = new Map<string, string>();
    const text = (n: DesignNode): string => {
      const cached = cache.get(n.id);
      if (cached !== undefined) return cached;
      const value = n.text ?? (children.get(n.id) ?? []).map(text).join(' ').replace(/\s+/g, ' ').trim();
      cache.set(n.id, value);
      return value;
    };
    return { map, children, text };
  }, [scene]);
  if (!scene) return null;
  const root = graph.map.get(frame);
  if (!root) return null;

  function inHeader(n: DesignNode) {
    let parent = n.parent ? graph.map.get(n.parent) : undefined;
    while (parent) {
      if (parent.name.startsWith('Navigation /')) return true;
      parent = parent.parent ? graph.map.get(parent.parent) : undefined;
    }
    return false;
  }
  function action(n: DesignNode): Action | null {
    const text = graph.text(n).replace(/\s+/g, ' ').trim();
    if (n.asset && inHeader(n)) {
      if (n.name === 'Icon / shopping-bag') return { label: 'View bag', to: '/cart' };
      if (n.name === 'Icon / search') return { label: 'Search products', to: '/search' };
      if (n.name === 'Icon / menu') return { label: 'Open navigation menu', to: '/menu' };
    }
    if (n.type !== 'TEXT' && !['3:190', '3:192', '3:194'].includes(n.component ?? '')) return null;
    if (['Back to home', '5xtools'].includes(text)) return { label: text, to: '/' };
    if (['Shop all', 'All products', 'Explore the store'].includes(text)) return { label: text, to: '/shop' };
    if (['AI Assistants', 'Design & Creative', 'Entertainment'].includes(text)) return { label: text, to: '/shop', category: text };
    if (text === 'Sign in') return { label: text, to: store.signedIn ? '/account' : '/sign-in' };
    if (text === 'My orders') return { label: text, to: '/account/orders' };
    if (['Contact support', 'Get help'].includes(text)) return { label: text, run: () => shop.setSupportOpen(true) };
    if (text === 'Request a product') return { label: text, run: () => store.setDialog({ kind: 'support', title: text }) };
    if (text === 'FAQs') return { label: text, run: () => store.setDialog({ kind: 'faq', title: 'A little clarity' }) };
    if (text.includes('Refund policy') && (text.includes('Privacy') || text.includes('Terms'))) return { label: 'Store policies', run: () => store.setDialog({ kind: 'policy', title: 'Store policies' }) };
    return null;
  }
  function render(n: DesignNode, insideAction = false): ReactNode {
    const style: CSSProperties = { ...n.style };
    if (n.id === frame) Object.assign(style, { position: 'relative', transform: 'none', margin: 0 });
    if (n.name.startsWith('Business footer / ') || n.name.startsWith('Store header / ')) return <FooterSceneText key={n.id} node={n} style={style}/>;
    const act = insideAction ? null : action(n);
    let content: ReactNode = n.asset
      ? <img src={`${scene?.assetRoot ?? '/figma/'}${n.asset}`} alt="" aria-hidden="true" draggable={false} className="nf-image" />
      : n.type === 'TEXT' ? n.text : (graph.children.get(n.id) ?? []).map(c => render(c, insideAction || !!act));
    if (n.type === 'TEXT' && n.style.whiteSpace === 'pre') content = <FittedText width={Number(n.style.width)} text={n.text ?? ''}>{content}</FittedText>;
    const props = { 'data-node-id': n.id, style, className: n.type === 'TEXT' ? 'nf-text' : 'nf-box' };
    if (act && 'to' in act) return <Link key={n.id} {...props} to={act.to} search={act.category ? () => ({ category: act.category }) : {}} className="nf-action" aria-label={act.label}>{content}</Link>;
    if (act && 'run' in act) return <Button key={n.id} {...props} variant="ghost" type="button" className="nf-action" aria-label={act.label} onClick={act.run}>{content}</Button>;
    if (n.text === 'A small detour.') return <h1 key={n.id} {...props}>{content}</h1>;
    if (n.type === 'TEXT') return <span key={n.id} {...props}>{content}</span>;
    return <div key={n.id} {...props}>{content}</div>;
  }
  return <main className="nf-viewport" data-screen={frame} ref={viewport} style={{ maxWidth:scene.width<600?scene.width*1.5:scene.width, height: scene.height * scale }}><div className="nf-canvas" style={{ width: scene.width, height: scene.height, transform: `scale(${scale})` }}>{render(root)}</div></main>;
}