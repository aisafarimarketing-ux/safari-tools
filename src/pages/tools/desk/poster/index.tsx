import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import fontList from '../../../../config/googleFonts.json';
import { Field, canvasBlob, loadImage, save } from '../ui';

// A small picture editor: words in any Google Font, photos you drag and resize, one download.
// The canvas IS the picture, so what is on screen is exactly what downloads.
// ponytail: one resize handle (bottom right), no rotation, no undo. Add them if operators ask.
const FONTS = fontList.fonts as [string, string, number][];
const SIZES = [
  { name: 'Instagram post', w: 1080, h: 1350 },
  { name: 'Square', w: 1080, h: 1080 },
  { name: 'Story and WhatsApp status', w: 1080, h: 1920 },
  { name: 'Facebook cover', w: 1640, h: 624 },
  { name: 'LinkedIn banner', w: 1584, h: 396 },
  { name: 'YouTube thumbnail', w: 1280, h: 720 },
  { name: 'A4 poster', w: 1240, h: 1754 }
];
type Text = { id: number; kind: 'text'; text: string; font: string; size: number; colour: string; bold: boolean; align: CanvasTextAlign; x: number; y: number; w: number };
type Pic = { id: number; kind: 'pic'; img: HTMLImageElement; x: number; y: number; w: number; h: number };
type Layer = Text | Pic;
const HANDLE = 44;

// Google serves each family on request. Until one is picked, nothing is fetched from Google.
const asked = new Set<string>();
function loadFont(name: string): Promise<unknown> {
  const ready = () => Promise.all([document.fonts.load(`400 40px "${name}"`), document.fonts.load(`700 40px "${name}"`)]).catch(() => null);
  if (asked.has(name)) return ready();
  asked.add(name);
  const family = encodeURIComponent(name).replace(/%20/g, '+');
  const sheet = (weights: string) =>
    new Promise<boolean>((done) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${family}${weights}&display=swap`;
      link.onload = () => done(true);
      link.onerror = () => done(false);
      document.head.appendChild(link);
    });
  // Ask for regular and bold; a family with one weight only refuses that, so ask again for what it has.
  return sheet(':wght@400;700')
    .then((ok) => ok || sheet(''))
    .then(ready);
}

function lines(ctx: CanvasRenderingContext2D, t: Text) {
  ctx.font = `${t.bold ? 700 : 400} ${t.size}px "${t.font}", sans-serif`;
  const out: string[] = [];
  for (const para of t.text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= t.w || !line) line = next;
      else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}
const box = (ctx: CanvasRenderingContext2D, l: Layer) => (l.kind === 'pic' ? { x: l.x, y: l.y, w: l.w, h: l.h } : { x: l.x, y: l.y, w: l.w, h: Math.max(1, lines(ctx, l).length) * l.size * 1.2 });

function paint(c: HTMLCanvasElement, bg: string, layers: Layer[], selected: number | null) {
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  for (const l of layers) {
    if (l.kind === 'pic') ctx.drawImage(l.img, l.x, l.y, l.w, l.h);
    else {
      const rows = lines(ctx, l);
      ctx.fillStyle = l.colour;
      ctx.textAlign = l.align;
      ctx.textBaseline = 'top';
      const ax = l.align === 'center' ? l.x + l.w / 2 : l.align === 'right' ? l.x + l.w : l.x;
      rows.forEach((row, i) => ctx.fillText(row, ax, l.y + i * l.size * 1.2));
    }
  }
  const sel = layers.find((l) => l.id === selected);
  if (sel) {
    const b = box(ctx, sel);
    ctx.setLineDash([14, 10]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2b2a27';
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#fadd7c';
    ctx.fillRect(b.x + b.w - HANDLE / 2, b.y + b.h - HANDLE / 2, HANDLE, HANDLE);
    ctx.strokeRect(b.x + b.w - HANDLE / 2, b.y + b.h - HANDLE / 2, HANDLE, HANDLE);
  }
}

export default function Poster() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const drag = useRef<{ id: number; mode: 'move' | 'size'; px: number; py: number; start: Layer } | null>(null);
  const [size, setSize] = useState(SIZES[0]);
  const [bg, setBg] = useState('#f8f5ee');
  const [layers, setLayers] = useState<Layer[]>([
    { id: 1, kind: 'text', text: 'Your headline here', font: 'Archivo', size: 120, colour: '#2b2a27', bold: true, align: 'left', x: 80, y: 120, w: 920 }
  ]);
  const [selected, setSelected] = useState<number | null>(1);
  const [query, setQuery] = useState('');
  const [, bump] = useState(0);
  const sel = layers.find((l) => l.id === selected);
  const patch = (id: number, p: Partial<Text> | Partial<Pic>) => setLayers((ls) => ls.map((l) => (l.id === id ? ({ ...l, ...p } as Layer) : l)));

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    c.width = size.w;
    c.height = size.h;
    paint(c, bg, layers, selected);
  });

  const point = (e: React.PointerEvent) => {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const down = (e: React.PointerEvent) => {
    const ctx = canvas.current!.getContext('2d')!;
    const p = point(e);
    const inside = (b: { x: number; y: number; w: number; h: number }, pad = 0) => p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
    if (sel) {
      const b = box(ctx, sel);
      if (inside({ x: b.x + b.w - HANDLE, y: b.y + b.h - HANDLE, w: HANDLE * 2, h: HANDLE * 2 })) {
        drag.current = { id: sel.id, mode: 'size', px: p.x, py: p.y, start: sel };
        canvas.current!.setPointerCapture(e.pointerId);
        return;
      }
    }
    const hit = [...layers].reverse().find((l) => inside(box(ctx, l), 8));
    setSelected(hit ? hit.id : null);
    if (hit) {
      drag.current = { id: hit.id, mode: 'move', px: p.x, py: p.y, start: hit };
      canvas.current!.setPointerCapture(e.pointerId);
    }
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = point(e);
    const dx = p.x - d.px;
    const dy = p.y - d.py;
    if (d.mode === 'move') patch(d.id, { x: d.start.x + dx, y: d.start.y + dy });
    else if (d.start.kind === 'pic') {
      const w = Math.max(60, d.start.w + dx);
      patch(d.id, { w, h: (w * d.start.h) / d.start.w });
    } else {
      // Words grow and shrink with their box.
      const k = Math.max(0.2, (d.start.w + dx) / d.start.w);
      patch(d.id, { w: d.start.w * k, size: Math.max(12, Math.round(d.start.size * k)) });
    }
  };

  const addPics = useCallback(
    async (files: File[]) => {
      for (const f of files.filter((x) => x.type.startsWith('image/'))) {
        const img = await loadImage(f);
        const w = Math.min(size.w * 0.7, img.naturalWidth);
        const id = Date.now() + Math.random();
        setLayers((ls) => [...ls, { id, kind: 'pic', img, x: (size.w - w) / 2, y: size.h * 0.45, w, h: (w * img.naturalHeight) / img.naturalWidth }]);
        setSelected(id);
      }
    },
    [size]
  );
  const addText = () => {
    const id = Date.now();
    setLayers((ls) => [...ls, { id, kind: 'text', text: 'More words', font: sel?.kind === 'text' ? sel.font : 'Archivo', size: 64, colour: '#2b2a27', bold: false, align: 'left', x: 80, y: size.h * 0.6, w: size.w - 160 }]);
    setSelected(id);
  };
  const pickFont = async (name: string) => {
    if (sel?.kind !== 'text') return;
    patch(sel.id, { font: name });
    await loadFont(name);
    bump((n) => n + 1); // paint again now that the letters have arrived
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (q ? FONTS.filter((f) => f[0].toLowerCase().includes(q)) : FONTS).slice(0, 8);
  }, [query]);

  const download = async () => {
    const c = canvas.current!;
    paint(c, bg, layers, null);
    const blob = await canvasBlob(c, 'image/png');
    paint(c, bg, layers, selected);
    save(blob, `${size.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`);
  };

  return (
    <div className="desk-cols poster">
      <div className="desk">
        <div className="desk-form">
          <Field label="Picture size">
            <select value={size.name} onChange={(e) => setSize(SIZES.find((s) => s.name === e.target.value)!)}>
              {SIZES.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.w} × {s.h})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Background">
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
          </Field>
        </div>
        <div className="desk-actions">
          <button className="tactile desk-mini" onClick={addText}>
            <Icon icon="tabler:letter-t" width={18} /> Add words
          </button>
          <button className="tactile desk-mini" onClick={() => picker.current?.click()}>
            <Icon icon="tabler:photo-plus" width={18} /> Add a photo
          </button>
          <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files && addPics(Array.from(e.target.files))} />
          {sel && (
            <>
              <button className="tactile desk-mini" onClick={() => setLayers((ls) => [...ls.filter((l) => l.id !== sel.id), sel])}>
                To the front
              </button>
              <button
                className="tactile desk-mini"
                onClick={() => {
                  setLayers((ls) => ls.filter((l) => l.id !== sel.id));
                  setSelected(null);
                }}
              >
                <Icon icon="tabler:trash" width={18} /> Remove
              </button>
            </>
          )}
        </div>

        {sel?.kind === 'text' && (
          <div className="desk-form">
            <Field label="The words" wide>
              <textarea value={sel.text} onChange={(e) => patch(sel.id, { text: e.target.value })} />
            </Field>
            <Field label={`Font: ${sel.font}. Search ${FONTS.length} Google Fonts`} wide>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a font name, like Playfair" />
            </Field>
            <div className="f-wide poster-fonts" role="group" aria-label="Fonts">
              {matches.map((f) => (
                <button key={f[0]} className={`chip${sel.font === f[0] ? ' on' : ''}`} onClick={() => pickFont(f[0])}>
                  {f[0]}
                </button>
              ))}
              {matches.length === 0 && <span className="desk-note">No font has that name.</span>}
            </div>
            <Field label="Size">
              <input type="number" min={12} max={600} value={sel.size} onChange={(e) => patch(sel.id, { size: Math.max(12, +e.target.value || 12) })} />
            </Field>
            <Field label="Colour">
              <input type="color" value={sel.colour} onChange={(e) => patch(sel.id, { colour: e.target.value })} />
            </Field>
            <div className="f-wide desk-actions">
              <div className="desk-seg" role="group" aria-label="Line up">
                {(['left', 'center', 'right'] as const).map((a) => (
                  <button key={a} aria-pressed={sel.align === a} onClick={() => patch(sel.id, { align: a })}>
                    {a === 'center' ? 'Centre' : a === 'left' ? 'Left' : 'Right'}
                  </button>
                ))}
              </div>
              <label className="desk-check">
                <input type="checkbox" checked={sel.bold} onChange={(e) => patch(sel.id, { bold: e.target.checked })} /> Bold
              </label>
            </div>
          </div>
        )}
        <p className="desk-note">
          Drag anything to move it. Drag the yellow corner to make it bigger or smaller. Photos stay on this device. A font is fetched from Google
          Fonts when you pick it.
        </p>
      </div>

      <div className="desk-out">
        <canvas
          ref={canvas}
          className="poster-stage"
          aria-label="Your picture. Drag items to move them."
          style={{ aspectRatio: `${size.w} / ${size.h}` }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addPics(Array.from(e.dataTransfer.files));
          }}
        />
        <div className="desk-actions">
          <button className="press btn btn-ink" onClick={download}>
            <Icon icon="tabler:download" width={20} /> Download picture
          </button>
        </div>
      </div>
    </div>
  );
}
