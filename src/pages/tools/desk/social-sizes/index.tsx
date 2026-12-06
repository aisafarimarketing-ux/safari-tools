import { useState } from 'react';
import { Icon } from '@iconify/react';
import JSZip from 'jszip';
import { FileDrop, canvasBlob, drawFit, loadImage, save } from '../ui';

// Sizes each network asks for (checked 2026-12). The photo is cut from the centre.
const SIZES = [
  { id: 'instagram-post', name: 'Instagram post', w: 1080, h: 1350 },
  { id: 'instagram-square', name: 'Instagram square', w: 1080, h: 1080 },
  { id: 'story-status', name: 'Story and WhatsApp status', w: 1080, h: 1920 },
  { id: 'facebook-cover', name: 'Facebook cover', w: 1640, h: 624 },
  { id: 'linkedin-banner', name: 'LinkedIn banner', w: 1584, h: 396 },
  { id: 'youtube-thumbnail', name: 'YouTube thumbnail', w: 1280, h: 720 }
];
type Cut = {
  id: string;
  name: string;
  w: number;
  h: number;
  blob: Blob;
  url: string;
};

export default function SocialSizes() {
  const [cuts, setCuts] = useState<Cut[]>([]);
  const [base, setBase] = useState('photo');
  const [small, setSmall] = useState(false);
  const [error, setError] = useState('');

  const cut = async (f: File) => {
    setError('');
    try {
      const img = await loadImage(f);
      setBase(f.name.replace(/\.[^.]+$/, ''));
      setSmall(img.naturalWidth < 1080 || img.naturalHeight < 1080);
      const out: Cut[] = [];
      for (const s of SIZES) {
        const c = document.createElement('canvas');
        c.width = s.w;
        c.height = s.h;
        drawFit(c.getContext('2d')!, img, s.w, s.h, 'cover');
        const blob = await canvasBlob(c, 'image/jpeg', 0.9);
        out.push({ ...s, blob, url: URL.createObjectURL(blob) });
      }
      cuts.forEach((c) => URL.revokeObjectURL(c.url));
      setCuts(out);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const all = async () => {
    const zip = new JSZip();
    cuts.forEach((c) => zip.file(`${base}-${c.id}.jpg`, c.blob));
    save(await zip.generateAsync({ type: 'blob' }), `${base}-social.zip`);
  };

  return (
    <div className="desk">
      <FileDrop
        accept={['image/*']}
        label="Choose a photo"
        onFiles={(f) => cut(f[0])}
      />
      {error && <p className="desk-error">{error}</p>}
      {cuts.length > 0 && (
        <>
          {small && (
            <p className="desk-note">
              This photo is under 1080 px on one side, so the larger sizes will
              look soft. Use the original if you have it.
            </p>
          )}
          <div className="desk-actions">
            <button className="press btn btn-ink" onClick={all}>
              <Icon icon="tabler:download" width={20} /> Download all six
            </button>
          </div>
          <div className="desk-thumbs">
            {cuts.map((c) => (
              <div key={c.id} className="desk-thumb">
                <img src={c.url} alt={c.name} />
                <b>{c.name}</b>
                <span>
                  {c.w} × {c.h}
                </span>
                <button
                  className="tactile desk-mini"
                  onClick={() => save(c.blob, `${base}-${c.id}.jpg`)}
                >
                  <Icon icon="tabler:download" width={18} /> Save
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
