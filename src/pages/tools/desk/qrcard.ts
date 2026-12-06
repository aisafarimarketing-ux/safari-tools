import QRCode from 'qrcode';
import { Style } from '../../../lib/company';

const hexMix = (h: string, k: number) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const m = (v: number) => Math.round(255 - (255 - v) * k);
  return `rgb(${m(r)}, ${m(g)}, ${m(b)})`;
};
const fonts = (style: Style) => ({ head: style.serif ? 'Georgia, "Times New Roman", serif' : 'Archivo, Arial, sans-serif', body: '"Albert Sans", Arial, sans-serif' });
const ready = () => Promise.all([document.fonts.load('800 60px Archivo'), document.fonts.load('500 40px "Albert Sans"')]).catch(() => null);

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= width || !line) line = next;
      else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}

// A printable card with one QR code: a headline, a line under it, the code, the company. 1000 x 1400.
export async function drawQrCard(canvas: HTMLCanvasElement, o: { title: string; sub: string; url: string; company: string; style: Style }) {
  await ready();
  const f = fonts(o.style);
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, o.url, { width: 720, margin: 1, errorCorrectionLevel: 'M' });
  canvas.width = 1000;
  canvas.height = 1400;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1000, 1400);
  ctx.fillStyle = o.style.accent;
  ctx.fillRect(0, 0, 1000, 30);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#111111';
  let size = 84;
  do ctx.font = `800 ${size}px ${f.head}`;
  while (ctx.measureText(o.title).width > 880 && (size -= 4) > 36);
  ctx.fillText(o.title, 500, 190);
  ctx.fillStyle = '#4a463f';
  ctx.font = `500 42px ${f.body}`;
  ctx.fillText(o.sub.slice(0, 44), 500, 268);
  ctx.drawImage(qr, 140, 350, 720, 720);
  if (o.company.trim()) {
    ctx.fillStyle = o.style.accent;
    ctx.font = `700 50px ${f.body}`;
    ctx.fillText(o.company.trim().slice(0, 34), 500, 1220);
  }
}

// A small card for a room or tent (A6 at 300 dpi): a heading, a short rule, a few centred lines, the camp's name.
export async function drawRoomCard(canvas: HTMLCanvasElement, o: { title: string; text: string; company: string; style: Style }) {
  await ready();
  const f = fonts(o.style);
  const W = 1240;
  const H = 1748;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = hexMix(o.style.accent, 0.07);
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = hexMix(o.style.accent, 0.55);
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  ctx.textAlign = 'center';
  ctx.fillStyle = o.style.accent;
  let size = 96;
  do ctx.font = `${o.style.serif ? 700 : 800} ${size}px ${f.head}`;
  while (ctx.measureText(o.title).width > W - 300 && (size -= 4) > 44);
  const headFont = ctx.font;
  ctx.font = `500 46px ${f.body}`;
  const rows = wrap(ctx, o.text, W - 340).slice(0, 14);
  // Heading, rule and words sit together in the middle of the card, a little above centre.
  const top = Math.max(300, (H - (200 + rows.length * 70)) / 2 - 40);
  ctx.font = headFont;
  ctx.fillText(o.title, W / 2, top);
  ctx.fillRect(W / 2 - 70, top + 60, 140, 4);
  ctx.fillStyle = '#33312d';
  ctx.font = `500 46px ${f.body}`;
  rows.forEach((r, i) => ctx.fillText(r, W / 2, top + 200 + i * 70));
  if (o.company.trim()) {
    ctx.fillStyle = o.style.accent;
    ctx.font = `700 40px ${f.body}`;
    ctx.fillText(o.company.trim().slice(0, 38), W / 2, H - 170);
  }
}
