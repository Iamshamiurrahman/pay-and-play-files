// Brand colour. The store uses one colour, --brand, and every shade (--brand-50 … --brand-800) is mixed
// from it in styles.css. The live colour is saved in admin (Homepage editor → Brand colour, "theme" group of
// the admin UI doc). To try a colour without saving it, open any page with ?brand=1f7a4d (?brand=reset clears it).
export const BRAND_GROUP = 'theme';
export const DEFAULT_BRAND = '#d94b25';
const TEST_KEY = '5xtools-brand-test';
const SITE_KEY = '5xtools-brand';

/** "#abc", "abc", "#aabbcc" or "aabbcc" → "#aabbcc"; anything else → "". */
export function normalizeHex(value?: string | null) {
  const v = String(value ?? '').trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(v)) return '#' + v.split('').map(c => c + c).join('');
  return /^[0-9a-f]{6}$/.test(v) ? '#' + v : '';
}

/** A Facebook page link (https, facebook.com or fb.com), else "". */
export function facebookUrl(value?: string | null) {
  const v = String(value ?? '').trim();
  return /^https:\/\/((www|m|web)\.)?(facebook\.com|fb\.com)\/[^\s"'<>]+$/i.test(v) ? v : '';
}

/**
 * Runs in <head> before the page paints, so a saved or test colour never flashes the default first.
 * Kept as plain ES5 text because it is inlined as a script.
 */
export const BRAND_BOOT_SCRIPT = `(function(){try{var q=new URLSearchParams(location.search).get('brand');var s=localStorage;
if(q==='reset'){s.removeItem('${TEST_KEY}');}else if(q){var v=q.replace(/^#/,'').toLowerCase();if(/^[0-9a-f]{3}$/.test(v))v=v.replace(/(.)/g,'$1$1');if(/^[0-9a-f]{6}$/.test(v))s.setItem('${TEST_KEY}','#'+v);}
var c=s.getItem('${TEST_KEY}')||s.getItem('${SITE_KEY}');if(c)document.documentElement.style.setProperty('--brand',c);}catch(e){}})();`;

/** The colour on screen: a ?brand= test colour wins over the one saved in admin. */
export function applyBrand(saved?: string | null) {
  if (typeof document === 'undefined') return;
  try {
    const site = normalizeHex(saved);
    if (site && site !== DEFAULT_BRAND) localStorage.setItem(SITE_KEY, site);
    else localStorage.removeItem(SITE_KEY);
    const colour = normalizeHex(localStorage.getItem(TEST_KEY)) || site;
    if (colour && colour !== DEFAULT_BRAND) document.documentElement.style.setProperty('--brand', colour);
    else document.documentElement.style.removeProperty('--brand');
  } catch {
    // Storage blocked: the default colour stays.
  }
}

/** True while a ?brand= test colour is active in this browser. */
export function testBrand() {
  try { return normalizeHex(localStorage.getItem(TEST_KEY)); } catch { return ''; }
}
