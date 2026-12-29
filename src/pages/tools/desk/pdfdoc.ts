import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from 'pdf-lib';
import { Style, company, styleOf } from '../../../lib/company';
import { Marked, drawCredit, drawMarks } from './marks';

// A plain A4 sheet for office documents (rooming list, voucher, forms, letterhead). Margins 48pt.
// The look (band colour, paper tint, serif or sans headings) comes from the operator's chosen style.
// The built-in fonts cover Western European letters only; anything else is drawn as "?".
// ponytail: embed a full font (fontkit + a .ttf) when operators need other scripts.
// Curly quotes, long dashes and bullets come with every paste from WhatsApp or Word: draw their plain twins.
const TWINS: Record<string, string> = { '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u2022': '-', '\u2026': '...', '\t': ' ', '\r': '' };
export const safe = (s: string) => s.replace(/[\u2018\u2019\u201c\u201d\u2013\u2014\u2022\u2026\t\r]/g, (c) => TWINS[c]).replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '?');
export const INK = rgb(0.17, 0.165, 0.153);
export const SOFT = rgb(0.39, 0.37, 0.33);
type Opt = { b?: boolean; size?: number; right?: boolean; centre?: boolean; soft?: boolean; accent?: boolean; head?: boolean };
const parts = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
// The style colour mixed into white: 0.06 is a paper tint, 0.16 a panel, 0.4 a hairline.
const mix = (h: string, k: number) => {
  const [r, g, b] = parts(h);
  return rgb(1 - (1 - r) * k, 1 - (1 - g) * k, 1 - (1 - b) * k);
};

export async function sheet(style: Style = styleOf(company().style), tinted = false) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  // Headings: Times for the serif looks, Helvetica for the rest.
  const head = style.serif ? await pdf.embedFont(StandardFonts.TimesRomanBold) : bold;
  const accent = mix(style.accent, 1);
  const dress = (p: PDFPage) => {
    if (tinted) p.drawRectangle({ x: 0, y: 0, width: 595, height: 842, color: mix(style.accent, 0.06) });
    p.drawRectangle({ x: 0, y: 842 - 14, width: 595, height: 14, color: accent });
  };
  let page: PDFPage = pdf.addPage([595, 842]);
  dress(page);
  const pick = (o: Opt): PDFFont => (o.head ? head : o.b ? bold : font);
  const doc = {
    L: 48,
    R: 547,
    y: 786,
    newPage() {
      page = pdf.addPage([595, 842]);
      dress(page);
      doc.y = 786;
    },
    width: (s: string, size = 10.5, o: Opt = {}) => pick(o).widthOfTextAtSize(safe(s), size),
    text(s: string, x: number, y: number, o: Opt = {}) {
      const f = pick(o);
      const size = o.size ?? 10.5;
      const str = safe(s);
      const w = f.widthOfTextAtSize(str, size);
      page.drawText(str, { x: o.right ? x - w : o.centre ? x - w / 2 : x, y, size, font: f, color: o.accent ? accent : o.soft ? SOFT : INK });
    },
    // Break text into lines that fit `width` points. Returns the lines; the caller places them.
    wrap(s: string, width: number, size = 10.5, o: Opt = {}) {
      const f = pick(o);
      const out: string[] = [];
      for (const para of safe(s).split('\n')) {
        let line = '';
        for (const word of para.split(/\s+/).filter(Boolean)) {
          const next = line ? `${line} ${word}` : word;
          if (f.widthOfTextAtSize(next, size) <= width || !line) line = next;
          else {
            out.push(line);
            line = word;
          }
        }
        out.push(line);
      }
      return out;
    },
    rule(y: number, thickness = 0.75) {
      page.drawLine({ start: { x: doc.L, y }, end: { x: doc.R, y }, thickness, color: thickness > 1 ? accent : INK });
    },
    // panel = a tinted block behind a title; field = a white box to write in; check = a small tick box.
    box(x: number, y: number, w: number, h: number, kind: 'panel' | 'field' | 'check') {
      if (kind === 'panel') page.drawRectangle({ x, y, width: w, height: h, color: mix(style.accent, 0.16) });
      else page.drawRectangle({ x, y, width: w, height: h, color: rgb(1, 1, 1), borderColor: mix(style.accent, kind === 'check' ? 0.8 : 0.4), borderWidth: kind === 'check' ? 1 : 0.75 });
    },
    // A logo from a chosen file, or from the saved company profile (a data: URL).
    async logo(file: File | string | null, maxW = 150, maxH = 60) {
      if (!file) return 0;
      try {
        const png = typeof file === 'string' ? file.startsWith('data:image/png') : /png$/i.test(file.type);
        const bytes = typeof file === 'string' ? Uint8Array.from(atob(file.split(',')[1]), (c) => c.charCodeAt(0)) : await file.arrayBuffer();
        const img = png ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        const s = Math.min(maxW / img.width, maxH / img.height);
        page.drawImage(img, { x: doc.L, y: 806 - img.height * s, width: img.width * s, height: img.height * s });
        return img.height * s;
      } catch {
        return 0; // a logo the PDF writer cannot read must not stop the document
      }
    },
    // The saved signature and stamp, standing on the line at `y`.
    marks: (on: Marked, x: number, y: number) => drawMarks(pdf, page, on, x, y),
    async blob() {
      drawCredit(pdf, font);
      return new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' });
    }
  };
  return doc;
}
