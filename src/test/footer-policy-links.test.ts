import { describe, expect, it } from 'vitest';
import desktopSource from '@/help/design/21-939.json';
import mobileSource from '@/help/design/21-1559.json';
import { FOOTER_HEIGHT, SITE_FOOTER_NODE, footerDestinations, isSceneFooter, withBusinessFooter } from '@/figma/footer-scene';
import { FOOTER_COLUMNS } from '@/components/legal/SiteFooter';
import { POLICY_LINKS } from '@/components/legal/business';
import { normalizeHex, facebookUrl } from '@/figma/brand';
import { withBrandColour } from '@/figma/header-scene';
import type { DesignScene } from '@/figma/scene-types';

describe('shared business footer', () => {
  it('replaces the design footer content with the shared site footer on desktop and mobile', () => {
    for (const [source, height] of [[desktopSource, FOOTER_HEIGHT.desktop], [mobileSource, FOOTER_HEIGHT.mobile]] as const) {
      const original = source as DesignScene;
      const scene = withBusinessFooter(original);
      const footer = scene.nodes.find(n => n.parent === scene.id && isSceneFooter(n))!;
      const inside = scene.nodes.filter(n => n.parent === footer.id);
      expect(inside.map(n => n.name)).toEqual([SITE_FOOTER_NODE]);
      expect(footer.style.height).toBe(height);
      const before = original.nodes.find(n => n.parent === original.id && isSceneFooter(n))!;
      expect(scene.height - original.height).toBe(height - Number(before.style.height));
      expect(scene.nodes.some(n => n.text === 'Pay your way')).toBe(false);
    }
  });

  it('has four link columns with every policy page', () => {
    expect(FOOTER_COLUMNS.map(c => c.title)).toEqual(['Quick links', 'Categories', 'Customer support', 'Policies']);
    expect(FOOTER_COLUMNS[3]!.links.map(l => l.to)).toEqual(POLICY_LINKS.map(p => p.to));
    expect(footerDestinations.terms).toBe('/terms-of-service');
    expect(footerDestinations.refund).toBe('/refund-policy');
    expect(footerDestinations.privacy).toBe('/privacy-policy');
    expect(footerDestinations.delivery).toBe('/delivery-policy');
  });
});

describe('brand colour', () => {
  it('accepts only hex colours and Facebook https links', () => {
    expect(normalizeHex('1F7A4D')).toBe('#1f7a4d');
    expect(normalizeHex('#abc')).toBe('#aabbcc');
    expect(normalizeHex('red; background:url(x)')).toBe('');
    expect(facebookUrl('https://www.facebook.com/5xtools')).toBe('https://www.facebook.com/5xtools');
    expect(facebookUrl('javascript:alert(1)')).toBe('');
    expect(facebookUrl('https://evil.com/facebook.com')).toBe('');
  });

  it('turns the design orange into the --brand variable', () => {
    const scene = withBrandColour({ id: 'f', width: 10, height: 10, nodes: [
      { id: 'a', parent: 'f', name: 'A', type: 'TEXT', order: 0, style: { color: 'rgba(217,75,37,1)', boxShadow: '0 0 0 3px rgba(217,75,37,0.2)' } },
    ] } as unknown as DesignScene);
    expect(scene.nodes[0]!.style.color).toBe('var(--brand)');
    expect(scene.nodes[0]!.style.boxShadow).toBe('0 0 0 3px color-mix(in srgb,var(--brand) 20%,transparent)');
  });
});
