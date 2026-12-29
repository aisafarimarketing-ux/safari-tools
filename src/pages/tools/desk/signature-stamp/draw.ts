import { canvasBlob } from '../ui';

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('This file is not a picture the browser can open.'));
    i.src = src;
  });

// Cut a drawing down to its ink, so a signature sits on the line and not in a big empty box.
export function trim(c: HTMLCanvasElement): HTMLCanvasElement | null {
  const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
  let [l, t, r, b] = [c.width, c.height, -1, -1];
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (data[(y * c.width + x) * 4 + 3] > 20) {
        l = Math.min(l, x);
        r = Math.max(r, x);
        t = Math.min(t, y);
        b = Math.max(b, y);
      }
  if (r < l) return null;
  const out = document.createElement('canvas');
  out.width = r - l + 9;
  out.height = b - t + 9;
  out.getContext('2d')!.drawImage(c, 4 - l, 4 - t);
  return out;
}

// How solid a pixel of a photographed signature stays: paper goes, ink stays, the edge fades between.
export const inkAlpha = (light: number, paper: number) => Math.max(0, Math.min(255, Math.round(((paper * 0.86 - light) / (paper * 0.34)) * 255)));

// A photo of a signature on white paper: the paper becomes see-through, the ink stays.
export async function fromPhoto(file: File): Promise<string> {
  const i = await load(URL.createObjectURL(file));
  const s = Math.min(1, 900 / Math.max(i.naturalWidth, i.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(i.naturalWidth * s);
  c.height = Math.round(i.naturalHeight * s);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(i, 0, 0, c.width, c.height);
  const px = ctx.getImageData(0, 0, c.width, c.height);
  const light = (n: number) => 0.3 * px.data[n] + 0.59 * px.data[n + 1] + 0.11 * px.data[n + 2];
  const all: number[] = [];
  for (let n = 0; n < px.data.length; n += 4 * 37) if (px.data[n + 3] > 200) all.push(light(n));
  const paper = all.sort((a, b) => a - b)[Math.floor(all.length * 0.7)] ?? 255;
  for (let n = 0; n < px.data.length; n += 4) px.data[n + 3] = Math.min(px.data[n + 3], inkAlpha(light(n), paper));
  ctx.putImageData(px, 0, 0);
  const out = trim(c);
  if (!out) throw new Error('We found no ink in that photo. Sign on white paper with a dark pen and try again.');
  return out.toDataURL('image/png');
}

export type StampText = { name: string; line: string; middle: string; shape: 'round' | 'box'; ink: string };
export const INKS = [
  { name: 'Blue', hex: '#23409a' },
  { name: 'Black', hex: '#1d1d1d' },
  { name: 'Red', hex: '#a3212b' }
];

const fitFont = (ctx: CanvasRenderingContext2D, s: string, max: number, size: number) => {
  do ctx.font = `800 ${size}px Archivo, Arial, sans-serif`;
  while (ctx.measureText(s).width > max && --size > 14);
};

// Words around the ring: `top` reads clockwise over the top, otherwise along the bottom.
function arc(ctx: CanvasRenderingContext2D, s: string, r: number, top: boolean, size: number) {
  const chars = [...s];
  const gap = 5;
  const dir = top ? 1 : -1;
  let total: number;
  do {
    ctx.font = `800 ${size}px Archivo, Arial, sans-serif`;
    total = chars.reduce((a, c) => a + ctx.measureText(c).width + gap, -gap);
  } while (total > r * Math.PI * (top ? 1.1 : 0.7) && --size > 14);
  let a = -dir * (Math.PI / 2 + total / 2 / r);
  for (const ch of chars) {
    const w = ctx.measureText(ch).width;
    const mid = a + (dir * w) / 2 / r;
    ctx.save();
    ctx.translate(300 + r * Math.cos(mid), 300 + r * Math.sin(mid));
    ctx.rotate(mid + (dir * Math.PI) / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a += (dir * (w + gap)) / r;
  }
}

export async function drawStamp(c: HTMLCanvasElement, t: StampText) {
  await document.fonts.load('800 40px Archivo').catch(() => null);
  c.width = 600;
  c.height = t.shape === 'round' ? 600 : 320;
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = ctx.fillStyle = t.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const name = (t.name || 'Your company').toUpperCase();
  if (t.shape === 'round') {
    for (const [r, w] of [[288, 12], [180, 5]]) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(300, 300, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    arc(ctx, name, 232, true, 58);
    if (t.line) arc(ctx, t.line.toUpperCase(), 232, false, 42);
    if (t.middle) {
      fitFont(ctx, t.middle, 300, 60);
      ctx.fillText(t.middle, 300, 302);
    }
    return;
  }
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 584, 304);
  const rows = [[name, 64], [t.line, 38], [t.middle, 48]].filter(([s]) => s) as [string, number][];
  rows.forEach(([s, size], i) => {
    fitFont(ctx, s, 530, size);
    ctx.fillText(s, 300, 160 + (i - (rows.length - 1) / 2) * 78);
  });
}

export const png = async (data: string) => {
  const i = await load(data);
  const c = document.createElement('canvas');
  c.width = i.naturalWidth;
  c.height = i.naturalHeight;
  c.getContext('2d')!.drawImage(i, 0, 0);
  return canvasBlob(c);
};
