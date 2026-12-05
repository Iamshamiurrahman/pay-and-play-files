import { describe, expect, it } from 'vitest';
import home from '@/figma/design/3-318.json';
import shop from '@/figma/design/5-440.json';
import mobileHome from '@/figma/mobile/design/3-666.json';
import { HEADER, headerOffset, withStoreChrome, withStoreHeader } from '@/figma/header-scene';
import type { DesignScene } from '@/figma/scene-types';

const y = (s: { transform?: unknown }) => parseFloat(String(s.transform).split(',')[5] ?? '');
const top = (scene: DesignScene, name: string) => scene.nodes.find(n => n.parent === scene.id && n.name === name)!;

describe('store header', () => {
  it('adds the announcement bar and links row and moves the page content down', () => {
    const source = shop as DesignScene;
    const scene = withStoreHeader(source);
    const added = HEADER.desktop.topbar + HEADER.desktop.navrow;
    expect(scene.height).toBe(source.height + added);
    expect(y(top(scene, 'Store header / topbar').style)).toBe(0);
    expect(y(top(scene, 'Navigation / Desktop').style)).toBe(HEADER.desktop.topbar);
    expect(y(top(scene, 'Store header / navrow').style)).toBe(HEADER.desktop.topbar + 100);
    expect(y(top(scene, 'Shop introduction').style)).toBe(100 + added);
    expect(headerOffset(withStoreChrome(source))).toBe(added);
  });

  it('replaces the home page announcement instead of adding a second bar', () => {
    const scene = withStoreHeader(home as DesignScene);
    expect(scene.nodes.some(n => n.name === 'Announcement')).toBe(false);
    expect(scene.nodes.filter(n => n.name === 'Store header / topbar')).toHaveLength(1);
    expect(y(top(scene, 'Hero').style)).toBe(142 + HEADER.desktop.navrow);
    const mobile = withStoreHeader(mobileHome as DesignScene);
    expect(y(top(mobile, 'Mobile hero').style)).toBe(126 + HEADER.mobile.navrow);
  });
});
