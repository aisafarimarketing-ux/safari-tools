import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { FileDrop, canvasBlob, loadImage, save } from '../ui';

export default function CutOut() {
  const [out, setOut] = useState<{ url: string; blob: Blob; name: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => void (out && URL.revokeObjectURL(out.url)), [out]);
  const run = async (f: File) => {
    setError('');
    setOut(null);
    setBusy(true);
    try {
      const img = await loadImage(f);
      const { cutOut } = await import('./model');
      const blob = await canvasBlob(await cutOut(img));
      setOut({ blob, url: URL.createObjectURL(blob), name: f.name.replace(/\.[^.]+$/, '') + '-cut-out.png' });
    } catch (e) {
      setError(/not a picture/.test((e as Error).message) ? (e as Error).message : 'That did not work. Check your connection and try again. The first photo needs a one-time download of about 16 MB.');
    }
    setBusy(false);
  };
  return (
    <div className="desk">
      <FileDrop accept={['image/jpeg', 'image/png', 'image/webp']} label={out ? 'Another photo' : 'Choose a photo'} onFiles={(f) => run(f[0])} />
      <p className="desk-note" role="status">
        {busy ? 'Cutting it out. The first photo takes longer.' : 'Works best with one clear subject. If it cuts the wrong thing, crop the photo closer and try again.'}
      </p>
      {error && <p className="desk-error">{error}</p>}
      {out && (
        <>
          <img className="desk-preview" src={out.url} alt="Your photo without its background" style={{ maxHeight: 520, justifySelf: 'start' }} />
          <div className="desk-actions">
            <button className="press btn btn-yellow" type="button" onClick={() => save(out.blob, out.name)}>
              <Icon icon="tabler:download" width={20} /> Download PNG
            </button>
          </div>
        </>
      )}
    </div>
  );
}
