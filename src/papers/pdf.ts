import { PDFDocument, PDFFont, PDFPage, degrees, popGraphicsState, pushGraphicsState, rgb, setCharacterSpacing } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { H, W } from './Paper';

// Turns a paper that is on the page into a PDF by reading where the browser put every word, line, colour and picture.
// Real letters in real fonts: sharp at any size, and the text can be searched and copied.
const K = 595.28 / W; // browser pixels to PDF points
const FONTS: Record<string, [number, string][]> = {
  'P Archivo': [[500, 'archivo-500'], [800, 'archivo-800']],
  'P Albert': [[400, 'albert-400'], [700, 'albert-700']],
  'P Cormorant': [[500, 'cormorant-500'], [700, 'cormorant-700']],
  'P DM Serif': [[400, 'dmserif-400']],
  'P Mono': [[400, 'plexmono-400'], [600, 'plexmono-600']],
  'P Caveat': [[600, 'caveat-600']]
};
const fileOf = (s: CSSStyleDeclaration) => {
  const set = FONTS[s.fontFamily.split(',')[0].replace(/["']/g, '').trim()] ?? FONTS['P Albert'];
  const w = Number(s.fontWeight) || 400;
  return set.reduce((a, b) => (Math.abs(b[0] - w) < Math.abs(a[0] - w) ? b : a))[1];
};
const paint = (c: string) => {
  const n = (c.match(/[\d.]+/g) ?? []).map(Number);
  if (c.startsWith('color(srgb')) return { color: rgb(n[0], n[1], n[2]), a: n[3] ?? 1 };
  return { color: rgb((n[0] ?? 0) / 255, (n[1] ?? 0) / 255, (n[2] ?? 0) / 255), a: n[3] ?? 1 };
};
const round = (w: number, h: number, r: number) => `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 0,${h - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`;

// A picture cropped to the box it is shown in, the way object-fit does it on screen.
function crop(img: HTMLImageElement, w: number, h: number, fit: string) {
  const c = document.createElement('canvas');
  const k = Math.min(3, Math.max(img.naturalWidth / w, img.naturalHeight / h, 1));
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const s = (fit === 'cover' ? Math.max : Math.min)(c.width / img.naturalWidth, c.height / img.naturalHeight);
  const [dw, dh] = [img.naturalWidth * s, img.naturalHeight * s];
  c.getContext('2d')!.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
  return fit === 'cover' ? c.toDataURL('image/jpeg', 0.9) : c.toDataURL('image/png');
}

export class Unprintable extends Error {
  constructor(public letters: string) {
    super(`These letters cannot be printed in this design yet: ${letters}. Change them and try again.`);
  }
}

export async function paperPdf(root: HTMLElement, title: string): Promise<Blob> {
  await document.fonts.ready;
  await Promise.all([...root.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  pdf.setTitle(title);
  pdf.setProducer('Safari Tech Lab');
  const pages: PDFPage[] = Array.from({ length: Number(root.dataset.pages) || 1 }, () => pdf.addPage([595.28, 841.89]));
  const at = root.getBoundingClientRect();
  const scale = at.width / W;
  const PH = pages[0].getHeight();
  // Any screen rectangle, as "which page" and PDF points on it.
  const place = (r: DOMRect) => {
    const [x, y, w, h] = [(r.left - at.left) / scale, (r.top - at.top) / scale, r.width / scale, r.height / scale];
    const n = Math.max(0, Math.min(pages.length - 1, Math.floor((y + Math.min(h, H) / 2) / H)));
    return { page: pages[n], x: x * K, top: PH - (y - n * H) * K, w: w * K, h: h * K };
  };
  const cache = new Map<string, { font: PDFFont; has: Set<number> }>();
  const fontFor = async (s: CSSStyleDeclaration) => {
    const f = fileOf(s);
    if (!cache.has(f)) {
      const r = await fetch(`/paper-kit/fonts/${f}.ttf`);
      if (!r.ok) throw new Error('A font did not load. Check your connection and try again.');
      // Whole fonts, already trimmed to Latin letters (public/paper-kit/fonts): the PDF library's own trimming loses letters.
      const font = await pdf.embedFont(await r.arrayBuffer(), { subset: false });
      cache.set(f, { font, has: new Set(font.getCharacterSet()) });
    }
    return cache.get(f)!;
  };
  const measure = document.createElement('canvas').getContext('2d')!;
  const missing = new Set<string>();

  const box = async (el: HTMLElement, s: CSSStyleDeclaration) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const p = place(r);
    const bg = paint(s.backgroundColor);
    const radius = Math.min((parseFloat(s.borderTopLeftRadius) || 0) * K, p.w / 2, p.h / 2);
    if (s.backgroundColor !== 'transparent' && bg.a > 0) {
      // The ground of the whole paper covers every page.
      if (el === root) pages.forEach((g) => g.drawRectangle({ x: 0, y: 0, width: g.getWidth(), height: PH, color: bg.color }));
      else if (radius > 0.5) p.page.drawSvgPath(round(p.w, p.h, radius), { x: p.x, y: p.top, color: bg.color, opacity: bg.a });
      else p.page.drawRectangle({ x: p.x, y: p.top - p.h, width: p.w, height: p.h, color: bg.color, opacity: bg.a });
    }
    const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).map((n) => ({ w: (s[`border${n}Style`] === 'none' ? 0 : parseFloat(s[`border${n}Width`]) || 0) * K, c: s[`border${n}Color`], dash: /dash|dot/.test(s[`border${n}Style`]) }));
    if (radius > 0.5 && sides.every((x) => x.w)) {
      const { color, a } = paint(sides[0].c);
      p.page.drawSvgPath(round(p.w - sides[0].w, p.h - sides[0].w, radius), { x: p.x + sides[0].w / 2, y: p.top - sides[0].w / 2, borderColor: color, borderWidth: sides[0].w, borderOpacity: a });
    } else
      sides.forEach((b, i) => {
        if (!b.w) return;
        const { color, a } = paint(b.c);
        const m = b.w / 2;
        const [x1, y1, x2, y2] = [[p.x, p.top - m, p.x + p.w, p.top - m], [p.x + p.w - m, p.top, p.x + p.w - m, p.top - p.h], [p.x, p.top - p.h + m, p.x + p.w, p.top - p.h + m], [p.x + m, p.top, p.x + m, p.top - p.h]][i];
        p.page.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: b.w, color, opacity: a, dashArray: b.dash ? [4, 3] : undefined });
      });
    if (el instanceof HTMLImageElement && el.naturalWidth) {
      const data = crop(el, r.width / scale, r.height / scale, s.objectFit);
      const img = data.startsWith('data:image/jpeg') ? await pdf.embedJpg(data) : await pdf.embedPng(data);
      p.page.drawImage(img, { x: p.x, y: p.top - p.h, width: p.w, height: p.h });
    }
  };

  const words = async (node: Text, el: HTMLElement, s: CSSStyleDeclaration) => {
    const raw = node.data;
    const { font, has } = await fontFor(s);
    const up = s.textTransform === 'uppercase';
    const px = parseFloat(s.fontSize);
    const spacing = (parseFloat(s.letterSpacing) || 0) * K;
    const { color, a } = paint(s.color);
    measure.font = `${s.fontWeight} 100px ${s.fontFamily}`;
    const m = measure.measureText('x');
    const asc = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
    const side = el.closest('[data-side]');
    const range = document.createRange();
    for (const w of side ? [{ 0: raw, index: 0 }] : raw.matchAll(/\S+/g)) {
      // A word too long for its line is broken by the browser: draw each piece where it landed.
      const pieces: [number, number][] = [];
      let start = w.index;
      let last = -1;
      for (let i = w.index; i < w.index + w[0].length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const t = range.getBoundingClientRect().top;
        if (!side && last >= 0 && Math.abs(t - last) > (px * scale) / 2) {
          pieces.push([start, i]);
          start = i;
        }
        last = t;
      }
      pieces.push([start, w.index + w[0].length]);
      for (const [i, j] of pieces) {
        const text = up ? raw.slice(i, j).toUpperCase() : raw.slice(i, j);
        for (const c of text) if (!has.has(c.codePointAt(0)!) && c.trim()) missing.add(c);
        if (missing.size) continue;
        range.setStart(node, i);
        range.setEnd(node, j);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        const p = place(r);
        p.page.pushOperators(pushGraphicsState(), setCharacterSpacing(spacing));
        if (side) p.page.drawText(text, { x: p.x + p.w * asc, y: p.top - p.h, size: px * K, font, color, opacity: a, rotate: degrees(90) });
        else p.page.drawText(text, { x: p.x, y: p.top - p.h * asc, size: px * K, font, color, opacity: a });
        p.page.pushOperators(popGraphicsState());
      }
    }
  };

  const walk = async (el: HTMLElement) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') return;
    await box(el, s);
    for (const n of el.childNodes) {
      if (n instanceof HTMLElement) await walk(n);
      else if (n instanceof Text && n.data.trim()) await words(n, el, s);
    }
  };
  await walk(root);
  if (missing.size) throw new Unprintable([...missing].join(' '));
  return new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' });
}
