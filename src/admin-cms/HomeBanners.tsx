// @ts-nocheck
// Homepage editor: upload the three home page banners (main + two on the right). Images go to the media
// library through media.upload; the image URL, link and alt text are saved with ui.save in the
// "home-banners" group, which the public catalog reads.
import { useEffect, useState, type CSSProperties } from 'react';
import { Button, Input } from './components';
import { useCMS } from './store';
import { BANNER_GROUP, BANNER_SLOTS } from '@/figma/home/banners';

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
