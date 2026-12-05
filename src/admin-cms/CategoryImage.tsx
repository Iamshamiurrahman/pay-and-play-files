// @ts-nocheck
// Category editor: the image shown on the home page category tile. Uploaded to the media library,
// then saved on the category (categories.icon).
import { useState, type CSSProperties } from 'react';
import { Button } from './components';
import { useCMS } from './store';

const TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = () => reject(new Error('Could not read the file.'));
  r.readAsDataURL(file);
});

export function CategoryImagePanel({ style }: { style: CSSProperties }) {
  const cms = useCMS();
  const [busy, setBusy] = useState(false);
  const c = (cms.snap.categories || []).find(x => x.id === cms.state.selected.categories);
  const image = c?.icon && /^https:\/\//.test(c.icon) ? c.icon : '';
  const save = (icon: string | null, message: string) =>
    cms.run({ type: 'category.save', id: c.id, name: c.name, slug: c.slug, sort: c.sort ?? 0, icon }, message);

  async function upload(file: File) {
    if (!TYPES.includes(file.type)) { cms.setNotice('Use a PNG, JPG or WebP image.'); return; }
    if (file.size > 4 * 1024 * 1024) { cms.setNotice('Choose an image smaller than 4 MB.'); return; }
    setBusy(true);
    try {
      const res = await cms.run({ type: 'media.upload', name: `category-${c.slug}-${file.name}`, mime: file.type, base64: await toBase64(file) });
      if (res?.url) await save(res.url, 'Category image saved. It shows on the home page.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Category image" style={{ ...style, background: '#fff', border: '1px solid #e5e4dc', borderRadius: 16, padding: 24, boxSizing: 'border-box', fontFamily: 'Geist, sans-serif', color: '#242521', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Category image</h2>
      {!c ? (
        <p style={{ margin: 0, fontSize: 13, color: '#71736a', lineHeight: 1.5 }}>Save the category first, then add its image here.</p>
      ) : (
        <>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 150, height: 150, flex: 'none', borderRadius: 16, overflow: 'hidden', background: '#f3efe5', border: '1px dashed #d6d4ca', display: 'grid', placeItems: 'center' }}>
              {image ? <img src={image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 12, color: '#71736a', textAlign: 'center', padding: 8 }}>No image: an icon is shown</span>}
            </div>
            <p style={{ margin: 0, fontSize: 13, color: '#71736a', lineHeight: 1.5 }}>Square image, <b>800 × 800 px</b>. PNG, JPG or WebP up to 4 MB. Shown on the home page category tile.</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <label className="five-button primary admin" style={{ position: 'relative', cursor: busy || cms.busy ? 'not-allowed' : 'pointer', opacity: busy || cms.busy ? 0.6 : 1 }}>
              {busy ? 'Uploading…' : image ? 'Replace image' : 'Upload image'}
              <input type="file" accept={TYPES.join(',')} disabled={busy || cms.busy} aria-label={`Upload image for ${c.name}`} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'inherit' }} onChange={e => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ''; }} />
            </label>
            {image && <Button density="admin" variant="secondary" disabled={busy || cms.busy} onClick={() => void save(null, 'Category image removed.')}>Remove</Button>}
          </div>
        </>
      )}
    </section>
  );
}
