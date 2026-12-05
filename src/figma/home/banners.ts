// Home page banner slots. Images are uploaded in admin → Website → Homepage editor and stored in the
// "home-banners" group of the admin UI document; the storefront falls back to DEFAULT_BANNERS per slot.
export const BANNER_GROUP = 'home-banners';
export const BANNER_SLOTS = [
  { key: 'main', label: 'Main banner (left, large)', size: '1640 × 920 px', ratio: '820 / 460', link: '/shop' },
  { key: 'top', label: 'Right banner, top', size: '808 × 436 px', ratio: '404 / 218', link: '/shop' },
  { key: 'bottom', label: 'Right banner, bottom', size: '808 × 436 px', ratio: '404 / 218', link: '/checkout' },
] as const;
export type BannerKey = (typeof BANNER_SLOTS)[number]['key'];
export type Banner = { image: string; link: string; alt: string };
export type Banners = Partial<Record<BannerKey, Banner>>;

/** Built-in banners (made with ChatGPT, in public/banners). An image uploaded for a slot in admin replaces it. */
export const DEFAULT_BANNERS: Record<BannerKey, Banner> = {
  main: { image: '/banners/main.webp', link: '/shop', alt: 'Premium digital tools, now within reach. Shop now' },
  top: { image: '/banners/top.webp', link: '/shop', alt: 'Popular picks, better prices. Shop deals' },
  bottom: { image: '/banners/bottom.webp', link: '/shop', alt: 'Pay securely, get it fast: bKash, Nagad, Rocket and cards' },
};

const safeImage = (v?: string) => (v && /^https:\/\/[^\s"'<>]+$/i.test(v) ? v : '');
const safeLink = (v?: string) => (v && (/^\/[^\s]*$/.test(v) || /^https:\/\/[^\s"'<>]+$/i.test(v)) ? v : '');

/** Banners with an image, from the stored fields (`main.image`, `main.link`, `main.alt`, ...). */
export function bannersFrom(fields?: Record<string, string> | null): Banners {
  const out: Banners = {};
  for (const slot of BANNER_SLOTS) {
    const image = safeImage(fields?.[`${slot.key}.image`]);
    if (image) out[slot.key] = { image, link: safeLink(fields?.[`${slot.key}.link`]) || slot.link, alt: (fields?.[`${slot.key}.alt`] || '').slice(0, 200) };
  }
  return out;
}
