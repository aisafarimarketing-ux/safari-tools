import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import JSZip from 'jszip';
import { Field, FileDrop, canvasBlob, loadImage, save } from '../ui';

// Sizes each network asks for (checked 2026-12). Every size has its own framing: drag the photo, zoom it.
const SIZES = [
  { id: 'instagram-post', name: 'Instagram post', w: 1080, h: 1350 },
  { id: 'instagram-square', name: 'Instagram square', w: 1080, h: 1080 },
  { id: 'story-status', name: 'Story and WhatsApp status', w: 1080, h: 1920 },
  { id: 'facebook-cover', name: 'Facebook cover', w: 1640, h: 624 },
  { id: 'linkedin-banner', name: 'LinkedIn banner', w: 1584, h: 396 },
  { id: 'youtube-thumbnail', name: 'YouTube thumbnail', w: 1280, h: 720 }
];
type Size = (typeof SIZES)[number];
// zoom 1 = the photo just covers the frame. ox, oy = how far the photo is pushed from centre, in output pixels.
type Frame = { zoom: number; ox: number; oy: number };
const CENTRE: Frame = { zoom: 1, ox: 0, oy: 0 };

// Where the photo sits for one size. The push is clamped so the frame never shows an empty edge.
export function place(iw: number, ih: number, s: { w: number; h: number }, f: Frame) {
  const scale = Math.max(s.w / iw, s.h / ih) * f.zoom;
  const w = iw * scale;
  const h = ih * scale;
  const mx = (w - s.w) / 2;
  const my = (h - s.h) / 2;
  const ox = Math.min(mx, Math.max(-mx, f.ox));
  const oy = Math.min(my, Math.max(-my, f.oy));
  return { x: (s.w - w) / 2 + ox, y: (s.h - h) / 2 + oy, w, h, ox, oy };
}

function draw(c: HTMLCanvasElement, img: HTMLImageElement, s: Size, f: Frame) {
  c.width = s.w;
  c.height = s.h;
  const p = place(img.naturalWidth, img.naturalHeight, s, f);
  c.getContext('2d')!.drawImage(img, p.x, p.y, p.w, p.h);
}

function Thumb({ img, s, f, on, pick }: { img: HTMLImageElement; s: Size; f: Frame; on: boolean; pick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) draw(ref.current, img, s, f);
  }, [img, s, f]);
  return (
    <button className={`social-thumb${on ? ' on' : ''}`} aria-pressed={on} onClick={pick}>
      <canvas ref={ref} aria-hidden="true" />
      <b>{s.name}</b>
      <span>
        {s.w} × {s.h}
      </span>
    </button>
  );
}

export default function SocialSizes() {
  const stage = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ px: number; py: number; start: Frame } | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [base, setBase] = useState('photo');
  const [frames, setFrames] = useState<Record<string, Frame>>({});
  const [active, setActive] = useState(SIZES[0]);
  const [error, setError] = useState('');
  const frame = frames[active.id] ?? CENTRE;
  const setFrame = (f: Frame) => setFrames((all) => ({ ...all, [active.id]: f }));

  useEffect(() => {
    if (img && stage.current) draw(stage.current, img, active, frame);
  }, [img, active, frame]);

  const open = async (f: File) => {
    setError('');
    try {
      setImg(await loadImage(f));
      setBase(f.name.replace(/\.[^.]+$/, ''));
      setFrames({});
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const blobFor = async (s: Size) => {
    const c = document.createElement('canvas');
    draw(c, img!, s, frames[s.id] ?? CENTRE);
    return canvasBlob(c, 'image/jpeg', 0.9);
  };
  const all = async () => {
    const zip = new JSZip();
    for (const s of SIZES) zip.file(`${base}-${s.id}.jpg`, await blobFor(s));
    save(await zip.generateAsync({ type: 'blob' }), `${base}-social.zip`);
  };

  // Dragging moves the photo inside the frame. Screen pixels are turned into output pixels.
  const scaleOf = () => active.w / stage.current!.getBoundingClientRect().width;
  const small = img ? img.naturalWidth < 1080 || img.naturalHeight < 1080 : false;

  return (
    <div className="desk">
      <FileDrop accept={['image/*']} label="Choose a photo" onFiles={(f) => open(f[0])} />
      {error && <p className="desk-error">{error}</p>}
      {img && (
        <>
          {small && <p className="desk-note">This photo is under 1080 px on one side, so the larger sizes will look soft. Use the original if you have it.</p>}
          <div className="social-thumbs" role="group" aria-label="Sizes">
            {SIZES.map((s) => (
              <Thumb key={s.id} img={img} s={s} f={frames[s.id] ?? CENTRE} on={s.id === active.id} pick={() => setActive(s)} />
            ))}
          </div>
          <div className="desk-cols">
            <div className="desk-out">
              <h2>{active.name}: drag the photo to frame it</h2>
              <canvas
                ref={stage}
                className="social-stage"
                aria-label={`${active.name} preview. Drag to move the photo.`}
                style={{ aspectRatio: `${active.w} / ${active.h}` }}
                onPointerDown={(e) => {
                  drag.current = { px: e.clientX, py: e.clientY, start: frame };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const d = drag.current;
                  if (!d) return;
                  const k = scaleOf();
                  const p = place(img.naturalWidth, img.naturalHeight, active, { ...d.start, ox: d.start.ox + (e.clientX - d.px) * k, oy: d.start.oy + (e.clientY - d.py) * k });
                  setFrame({ zoom: d.start.zoom, ox: p.ox, oy: p.oy });
                }}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              />
            </div>
            <div className="desk">
              <div className="desk-form">
                <Field label="Zoom in" wide>
                  <input type="range" min={1} max={3} step={0.01} value={frame.zoom} onChange={(e) => setFrame({ ...frame, zoom: +e.target.value })} />
                </Field>
              </div>
              <div className="desk-actions">
                <button className="tactile desk-mini" onClick={() => setFrame(CENTRE)}>
                  Centre it again
                </button>
                <button className="tactile desk-mini" onClick={async () => save(await blobFor(active), `${base}-${active.id}.jpg`)}>
                  <Icon icon="tabler:download" width={18} /> Save this size
                </button>
              </div>
              <p className="desk-note">Pick each size above and frame it. Then download them all in one go.</p>
              <div className="desk-actions">
                <button className="press btn btn-ink" onClick={all}>
                  <Icon icon="tabler:download" width={20} /> Download all six
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
