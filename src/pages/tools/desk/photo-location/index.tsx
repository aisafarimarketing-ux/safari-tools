import { useState } from 'react';
import { Icon } from '@iconify/react';
import JSZip from 'jszip';
import { FileDrop, canvasBlob, loadImage, save, size } from '../ui';

type Clean = { name: string; blob: Blob };

// The photo is redrawn and saved as a new file. A redrawn picture carries no camera data at all:
// no GPS position, no date, no phone model.
export default function PhotoLocation() {
  const [out, setOut] = useState<Clean[]>([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const clean = async (files: File[]) => {
    setError('');
    const done: Clean[] = [];
    try {
      for (const f of files.slice(0, 60)) {
        setBusy(f.name);
        const img = await loadImage(f);
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        c.getContext('2d')!.drawImage(img, 0, 0);
        const png = f.type === 'image/png';
        done.push({ name: f.name.replace(/\.[^.]+$/, '') + (png ? '-clean.png' : '-clean.jpg'), blob: await canvasBlob(c, png ? 'image/png' : 'image/jpeg', 0.92) });
      }
      setOut(done);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  };

  const all = async () => {
    if (out.length === 1) return save(out[0].blob, out[0].name);
    const zip = new JSZip();
    out.forEach((o) => zip.file(o.name, o.blob));
    save(await zip.generateAsync({ type: 'blob' }), 'photos-no-location.zip');
  };

  return (
    <div className="desk">
      <FileDrop accept={['image/jpeg', 'image/png', 'image/webp']} multiple label="Choose photos" onFiles={clean} />
      {busy && <p className="desk-note">Cleaning: {busy}</p>}
      {error && <p className="desk-error">{error}</p>}
      {out.length > 0 && (
        <div className="desk-out">
          <h2>
            {out.length} {out.length === 1 ? 'photo' : 'photos'} with no location inside
          </h2>
          <ul className="desk-list">
            {out.slice(0, 12).map((o) => (
              <li key={o.name}>
                <span className="grow">{o.name}</span>
                <span className="meta">{size(o.blob.size)}</span>
              </li>
            ))}
          </ul>
          <p className="desk-note">
            The place, date and phone model are gone from these copies. Your original files are not changed. Remember that a caption or a landmark can
            still give a place away.
          </p>
          <div className="desk-actions">
            <button className="press btn btn-ink" onClick={all}>
              <Icon icon="tabler:download" width={20} /> {out.length === 1 ? 'Download photo' : 'Download all'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
