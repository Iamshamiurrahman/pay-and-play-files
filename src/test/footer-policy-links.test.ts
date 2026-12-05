import { describe, expect, it } from 'vitest';
import desktopSource from '@/help/design/21-939.json';
import mobileSource from '@/help/design/21-1559.json';
import { footerDestinations, withBusinessFooter } from '@/figma/footer-scene';
import type { DesignScene } from '@/figma/scene-types';

const policyKeys = ['terms', 'refund', 'privacy', 'delivery'] as const;

describe('shared business footer', () => {
  it('shows the requested short address and removes the payment column', () => {
    const scene = withBusinessFooter(desktopSource as DesignScene);

    expect(scene.nodes.some(node => node.text === 'Faridpur, 7830, Bangladesh')).toBe(true);
    expect(scene.nodes.some(node => node.name === 'Payment' || node.text === 'Pay your way')).toBe(false);
  });

  it('uses one set of working policy destinations in the desktop legal row', () => {
    const scene = withBusinessFooter(desktopSource as DesignScene);
    const links = scene.nodes.filter(node => node.name.startsWith('Business footer / ') &&
      policyKeys.some(key => node.name === `Business footer / ${key}`));

    expect(links.map(node => node.name)).toEqual(policyKeys.map(key => `Business footer / ${key}`));
    expect(links.every(node => scene.nodes.some(parent => parent.id === node.parent && parent.name === 'Legal'))).toBe(true);
    expect(footerDestinations.terms).toBe('/terms-of-service');
    expect(footerDestinations.refund).toBe('/refund-policy');
    expect(footerDestinations.privacy).toBe('/privacy-policy');
    expect(footerDestinations.delivery).toBe('/delivery-policy');
    expect(scene.nodes.some(node => node.text?.includes('Privacy policy') && node.text.includes('Terms of service'))).toBe(false);
  });

  it('keeps the same policy destinations available on mobile', () => {
    const scene = withBusinessFooter(mobileSource as DesignScene);
    const links = scene.nodes.filter(node => node.name.startsWith('Business footer / ') &&
      policyKeys.some(key => node.name === `Business footer / ${key}`));

    expect(links.map(node => node.name)).toEqual(policyKeys.map(key => `Business footer / ${key}`));
    expect(scene.nodes.some(node => node.text === 'Privacy  ·  Terms  ·  Refund policy')).toBe(false);
  });

  it('shows the PayStation payment banner in the footer on desktop and mobile', () => {
    for (const source of [desktopSource, mobileSource]) {
      const scene = withBusinessFooter(source as DesignScene);
      expect(scene.nodes.some(node => node.name === 'Business footer / paystation')).toBe(true);
      const caption = scene.nodes.find(node => node.name === 'Business footer / payments-caption');
      const legal = scene.nodes.find(node => node.name === 'Legal' || node.text?.startsWith('©'));
      const y = (n?: { style: { transform?: unknown } }) => parseFloat(String(n?.style.transform).split(',')[5] ?? '');
      expect(caption?.text).toBe('100% secure payments powered by PayStation');
      expect(y(caption)).toBeLessThan(y(legal));
    }
  });
});
