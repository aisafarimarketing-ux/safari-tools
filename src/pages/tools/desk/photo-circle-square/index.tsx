import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, FileDrop, canvasBlob, drawFit, loadImage, save } from '../ui';

type Shape = 'circle' | 'square';

export default function PhotoCircleSquare() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [name, setName] = useState('photo');
  const [shape, setShape] = useState<Shape>('circle');
  const [px, setPx] = useState(1080);
  const [bg, setBg] = useState('#ffffff');
  const [error, setError] = useState('');

  useEffect(() => {
    const c = canvas.current;
    if (!c || !img) return;
    c.width = c.height = px;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, px, px);
    if (shape === 'circle') {
      // Round cut-out with clear corners: the photo fills the circle.
      ctx.save();
      ctx.beginPath();
      ctx.arc(px / 2, px / 2, px / 2, 0, Math.PI * 2);
      ctx.clip();
      drawFit(ctx, img, px, px, 'cover');
      ctx.restore();
    } else {
      // Square cover: the whole picture (a round logo, say) sits on a plain square.
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, px, px);
      drawFit(ctx, img, px, px, 'contain');
    }
  }, [img, shape, px, bg]);

  return (
    <div className="desk">
      <FileDrop
        accept={['image/*']}
        label="Choose a photo"
        onFiles={async (f) => {
          setError('');
          try {
            setImg(await loadImage(f[0]));
            setName(f[0].name.replace(/\.[^.]+$/, ''));
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      />
      {error && <p className="desk-error">{error}</p>}
      {img && (
        <div className="desk-cols">
          <div className="desk">
            <div className="desk-seg" role="group" aria-label="Shape">
              <button
                aria-pressed={shape === 'circle'}
                onClick={() => setShape('circle')}
              >
                Circle
              </button>
              <button
                aria-pressed={shape === 'square'}
                onClick={() => setShape('square')}
              >
                Square
              </button>
            </div>
            <div className="desk-form">
              <Field label="Size">
                <select value={px} onChange={(e) => setPx(+e.target.value)}>
                  <option value={512}>512 px (profile)</option>
                  <option value={1080}>1080 px (social)</option>
                  <option value={2048}>2048 px (print)</option>
                </select>
              </Field>
              {shape === 'square' && (
                <Field label="Background">
                  <input
                    type="color"
                    value={bg}
                    onChange={(e) => setBg(e.target.value)}
                  />
                </Field>
              )}
            </div>
            <p className="desk-note">
              {shape === 'circle'
                ? 'The photo fills a circle. The corners are clear, so it sits on any background.'
                : 'The whole picture sits on a square. Good for a round logo that needs a square cover.'}
            </p>
            <div className="desk-actions">
              <button
                className="press btn btn-ink"
                onClick={async () =>
                  save(
                    await canvasBlob(canvas.current!),
                    `${name}-${shape}.png`
                  )
                }
              >
                <Icon icon="tabler:download" width={20} /> Download PNG
              </button>
            </div>
          </div>
          <canvas
            ref={canvas}
            aria-label="Preview of the finished picture"
            className="desk-preview"
            style={{ width: 'min(100%, 420px)' }}
          />
        </div>
      )}
    </div>
  );
}
