import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import desktop from '@/help/design/21-939.json';
import mobile from '@/help/design/21-1559.json';
import { isSceneFooter, withBusinessFooter } from '@/figma/footer-scene';
import type { DesignNode, DesignScene } from '@/figma/scene-types';
import { FooterSceneText } from './FooterSceneText';

export function BusinessFooter() {
  const [small, setSmall] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const media = window.matchMedia('(max-width:1199px)');
    const update = () => setSmall(media.matches);
    update(); media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const scene = withBusinessFooter((small ? mobile : desktop) as DesignScene);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const update = () => setScale(Math.min(small ? 1.5 : 1, element.clientWidth / scene.width));
    update(); const observer = new ResizeObserver(update); observer.observe(element);
    return () => observer.disconnect();
  }, [small, scene.width]);
  const footer = scene.nodes.find(n => n.parent === scene.id && isSceneFooter(n));
  if (!footer) return null;
  function render(n: DesignNode): ReactNode {
    if (n.name.startsWith('Business footer / ')) return <FooterSceneText key={n.id} node={n} style={n.style}/>;
    const text = n.text ?? '';
    const props = { style: n.style, key: n.id };
    if (text === '5xtools') return <Link {...props} to="/">{text}</Link>;
    if (text === 'My orders') return <Link {...props} to="/account/orders">{text}</Link>;
    if (text === 'Contact support' || text === 'Get help') return <Link {...props} to="/contact">{text}</Link>;
    if (text === 'FAQs') return <Link {...props} to="/help">{text}</Link>;
    if (text === 'Request a product') return <Link {...props} to="/request-product">{text}</Link>;
    if (['All products', 'Shop all', 'AI Assistants', 'Design & Creative', 'Entertainment'].includes(text)) return <Link {...props} to="/shop" search={['All products', 'Shop all'].includes(text) ? {} : { category: text }}>{text}</Link>;
    if (text.includes('Privacy') && text.includes('Terms')) return null;
    return <div {...props}>{n.type === 'TEXT' ? text : scene.nodes.filter(c => c.parent === n.id).map(render)}</div>;
  }
  return <footer className="legal-scene-footer" aria-label="5xtools footer"><div ref={viewport} className="legal-footer-viewport" style={{ maxWidth: small ? 585 : 1440, height: Number(footer.style.height) * scale }}><div className="legal-footer-canvas" style={{ width: scene.width, height: footer.style.height, transform: `scale(${scale})` }}>{scene.nodes.filter(n => n.parent === footer.id).map(render)}</div></div></footer>;
}