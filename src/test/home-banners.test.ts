import { describe, expect, it } from 'vitest';
import { bannersFrom } from '@/figma/home/banners';

describe('home banners', () => {
  it('keeps only uploaded https images and safe links, with each slot’s default link', () => {
    const b = bannersFrom({
      'main.image': 'https://x.supabase.co/storage/v1/object/public/cms-media/main.webp',
      'main.link': '/product/canva-pro',
      'main.alt': 'Premium digital tools',
      'top.image': 'javascript:alert(1)',
      'bottom.image': 'https://x.supabase.co/b.jpg',
      'bottom.link': 'javascript:alert(1)',
    });
    expect(b.main).toEqual({ image: 'https://x.supabase.co/storage/v1/object/public/cms-media/main.webp', link: '/product/canva-pro', alt: 'Premium digital tools' });
    expect(b.top).toBeUndefined();
    expect(b.bottom?.link).toBe('/checkout');
    expect(bannersFrom(undefined)).toEqual({});
  });
});
