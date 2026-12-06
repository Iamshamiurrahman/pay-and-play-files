// @ts-nocheck
// Homepage editor: upload the three home page banners (main + two on the right). Images go to the media
// library through media.upload; the image URL, link and alt text are saved with ui.save in the
// "home-banners" group, which the public catalog reads.
import { useEffect, useState, type CSSProperties } from 'react';
import { Button, Input } from './components';
import { useCMS } from './store';
import { BANNER_GROUP, BANNER_SLOTS } from '@/figma/home/banners';
import { BRAND_GROUP, DEFAULT_BRAND, facebookUrl, normalizeHex } from '@/figma/brand';

const SHADES = [['50', 14, '#fff'], ['100', 26, '#fff'], ['300', 65, '#fff'], ['Main', 100, '#fff'], ['600', 88, '#000'], ['800', 62, '#000']] as const;
const PRESETS = ['#d94b25', '#1f7a4d', '#2563eb', '#7c3aed', '#db2777', '#0f766e', '#ca8a04', '#242521'];

/** Brand colour (every shade follows it) and the Facebook page shown in the footer. Saved in the "theme" group. */
function BrandSettings() {
  const cms = useCMS();
  const saved: Record<string, string> = cms.snap.ui?.fields?.[BRAND_GROUP] || {};
  const [colour, setColour] = useState(normalizeHex(saved.brand) || DEFAULT_BRAND);
  const [facebook, setFacebook] = useState(saved.facebook || '');
  useEffect(() => { const f = cms.snap.ui?.fields?.[BRAND_GROUP] || {}; setColour(normalizeHex(f.brand) || DEFAULT_BRAND); setFacebook(f.facebook || ''); }, [cms.snap.ui]);
  const hex = normalizeHex(colour);
  const dirty = (hex || DEFAULT_BRAND) !== (normalizeHex(saved.brand) || DEFAULT_BRAND) || facebook.trim() !== (saved.facebook || '');
  async function save(brand = hex, message = 'Brand settings saved. The store uses them now.') {
    if (!brand) { cms.setNotice('Enter a colour like #d94b25.'); return; }
    if (facebook.trim() && !facebookUrl(facebook)) { cms.setNotice('Paste the full Facebook page link, like https://facebook.com/5xtools.'); return; }
    await cms.run({ type: 'ui.save', group: BRAND_GROUP, fields: { brand: brand === DEFAULT_BRAND ? '' : brand, facebook: facebook.trim() } }, message);
    // Keep Store settings → Primary colour showing the same colour.
    await cms.run({ type: 'ui.save', group: 'store', fields: { 'Primary colour': brand.toUpperCase() } });
  }
  return (
    <div style={{ border: '1px solid #ecebe4', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <strong style={{ fontSize: 14 }}>Brand colour</strong>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#71736a', lineHeight: 1.5 }}>Pick one main colour; buttons, links, badges and every lighter or darker shade follow it. "Try on store" opens the store in this colour without saving (only in your browser).</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <input type="color" aria-label="Brand colour picker" value={hex || DEFAULT_BRAND} onChange={e => setColour(e.target.value)} style={{ width: 44, height: 36, padding: 0, border: '1px solid #dedfd7', borderRadius: 8, background: '#fff', cursor: 'pointer' }} />
        <div style={{ width: 130 }}><Input density="admin" label="Hex" value={colour} onChange={e => setColour(e.target.value)} /></div>
        <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Quick colours">
          {PRESETS.map(p => <button key={p} type="button" title={p} aria-label={`Use ${p}`} onClick={() => setColour(p)} style={{ width: 22, height: 22, borderRadius: '50%', background: p, border: hex === p ? '2px solid #242521' : '2px solid #fff', boxShadow: '0 0 0 1px #dedfd7', cursor: 'pointer' }} />)}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4 }} aria-label="Shades">
        {SHADES.map(([name, pct, mix]) => (
          <div key={name} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ height: 30, borderRadius: 6, background: `color-mix(in oklab, ${hex || DEFAULT_BRAND} ${pct}%, ${mix})`, border: '1px solid #ecebe4' }} />
            <span style={{ fontSize: 10, color: '#71736a' }}>{name}</span>
          </div>
        ))}
      </div>
      <Input density="admin" label="Facebook page link (footer icon)" placeholder="https://facebook.com/your-page" value={facebook} onChange={e => setFacebook(e.target.value)} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button density="admin" disabled={cms.busy || !dirty || !hex} onClick={() => void save()}>Save brand settings</Button>
        <Button density="admin" variant="secondary" disabled={!hex} onClick={() => window.open(`/?brand=${(hex || DEFAULT_BRAND).slice(1)}`, '_blank', 'noopener')}>Try on store</Button>
        <Button density="admin" variant="secondary" onClick={() => window.open('/?brand=reset', '_blank', 'noopener')}>Stop trying</Button>
        {normalizeHex(saved.brand) && <Button density="admin" variant="secondary" disabled={cms.busy} onClick={() => { setColour(DEFAULT_BRAND); void save(DEFAULT_BRAND, 'Brand colour reset to the original orange.'); }}>Reset to original</Button>}
      </div>
    </div>
  );
}

const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = () => reject(new Error('Could not read the file.'));
  r.readAsDataURL(file);
});
const TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export function HomeBannersEditor({ style }: { style: CSSProperties }) {
  const cms = useCMS();
  const saved: Record<string, string> = cms.snap.ui?.fields?.[BANNER_GROUP] || {};
  const [fields, setFields] = useState<Record<string, string>>(saved);
  const [uploading, setUploading] = useState('');
  useEffect(() => { setFields(cms.snap.ui?.fields?.[BANNER_GROUP] || {}); }, [cms.snap.ui]);
  const set = (key: string, value: string) => setFields(f => ({ ...f, [key]: value }));
  const dirty = JSON.stringify(fields) !== JSON.stringify(saved);

  async function upload(slot: string, file: File) {
    if (!TYPES.includes(file.type)) { cms.setNotice('Use a PNG, JPG, WebP or GIF image.'); return; }
    if (file.size > 4 * 1024 * 1024) { cms.setNotice('Choose an image smaller than 4 MB. WebP or JPG keeps banners small.'); return; }
    setUploading(slot);
    try {
      const res = await cms.run({ type: 'media.upload', name: `banner-${slot}-${file.name}`, mime: file.type, base64: await toBase64(file) });
      if (res?.url) {
        const next = { ...fields, [`${slot}.image`]: res.url };
        setFields(next);
        await cms.run({ type: 'ui.save', group: BANNER_GROUP, fields: next }, 'Banner uploaded and live on the home page.');
      }
    } catch (e) {
      cms.setNotice((e as Error).message);
    } finally {
      setUploading('');
    }
  }
  async function save(next = fields, message = 'Banners saved.') {
    await cms.run({ type: 'ui.save', group: BANNER_GROUP, fields: next }, message);
  }

  return (
    <section aria-label="Home page banners" style={{ ...style,  background: '#fff', border: '1px solid #e5e4dc', borderRadius: 16, padding: 24, boxSizing: 'border-box', fontFamily: 'Geist, sans-serif', color: '#242521', display: 'flex', flexDirection: 'column', gap: 14, overflowY: 'auto' }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Home page banners</h2>
        <p style={{ margin: '6px 0 0', fontSize: 13, color: '#71736a', lineHeight: 1.5 }}>Upload your own designs for the three banners at the top of the home page. Without an image the built-in design is shown. Up to 4 MB; WebP or JPG keeps pages fast.</p>
      </div>
      <BrandSettings />
      {BANNER_SLOTS.map(slot => {
        const image = fields[`${slot.key}.image`] || '';
        return (
          <div key={slot.key} style={{ border: '1px solid #ecebe4', borderRadius: 14, padding: 14, display: 'grid', gridTemplateColumns: '180px 1fr', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ aspectRatio: slot.ratio, borderRadius: 10, overflow: 'hidden', background: '#f3efe5', display: 'grid', placeItems: 'center', border: '1px dashed #d6d4ca' }}>
                {image ? <img src={image} alt={fields[`${slot.key}.alt`] || ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 11, color: '#71736a', textAlign: 'center', padding: 6 }}>Built-in banner</span>}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <label className="five-button primary admin" style={{ position: 'relative', flex: 1, padding: '10px 8px', cursor: cms.busy ? 'not-allowed' : 'pointer', opacity: cms.busy ? 0.6 : 1 }}>
                  {uploading === slot.key ? 'Uploading…' : image ? 'Replace' : 'Upload'}
                  <input type="file" accept={TYPES.join(',')} disabled={cms.busy} aria-label={`Upload ${slot.label}`} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'inherit' }} onChange={e => { const f = e.target.files?.[0]; if (f) void upload(slot.key, f); e.target.value = ''; }} />
                </label>
                {image && <Button density="admin" variant="secondary" disabled={cms.busy} aria-label={`Remove ${slot.label} image`} onClick={() => { const next = { ...fields, [`${slot.key}.image`]: '' }; setFields(next); void save(next, 'Banner removed. The built-in banner is shown.'); }}>Remove</Button>}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                <strong style={{ fontSize: 14 }}>{slot.label}</strong>
                <span style={{ fontSize: 11, color: '#71736a', whiteSpace: 'nowrap' }}>{slot.size}</span>
              </div>
              <Input density="admin" label="Opens when clicked" placeholder={slot.link} value={fields[`${slot.key}.link`] || ''} onChange={e => set(`${slot.key}.link`, e.target.value)} />
              <Input density="admin" label="Image description" placeholder="What the banner says" value={fields[`${slot.key}.alt`] || ''} onChange={e => set(`${slot.key}.alt`, e.target.value)} />
            </div>
          </div>
        );
      })}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Button density="admin" disabled={cms.busy || !dirty} onClick={() => void save()}>Save links and descriptions</Button>
        <Button density="admin" variant="secondary" onClick={() => window.open('/', '_blank', 'noopener')}>View home page</Button>
      </div>
    </section>
  );
}
