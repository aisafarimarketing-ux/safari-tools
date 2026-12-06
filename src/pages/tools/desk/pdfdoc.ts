import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from 'pdf-lib';

// A plain A4 sheet for office documents (rooming list, voucher). Margins 48pt, Helvetica.
// The built-in font covers Western European letters only; anything else is drawn as "?".
// ponytail: embed a full font (fontkit + a .ttf) when operators need other scripts.
export const safe = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '?');
export const INK = rgb(0.17, 0.165, 0.153);
export const SOFT = rgb(0.39, 0.37, 0.33);
type Opt = { b?: boolean; size?: number; right?: boolean; soft?: boolean };

export async function sheet() {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage = pdf.addPage([595, 842]);
  const doc = {
    L: 48,
    R: 547,
    y: 794,
    newPage() {
      page = pdf.addPage([595, 842]);
      doc.y = 794;
    },
    text(s: string, x: number, y: number, o: Opt = {}) {
      const f: PDFFont = o.b ? bold : font;
      const size = o.size ?? 10.5;
      const str = safe(s);
      page.drawText(str, { x: o.right ? x - f.widthOfTextAtSize(str, size) : x, y, size, font: f, color: o.soft ? SOFT : INK });
    },
    // Break text into lines that fit `width` points. Returns the lines; the caller places them.
    wrap(s: string, width: number, size = 10.5, o: Opt = {}) {
      const f = o.b ? bold : font;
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
      page.drawLine({ start: { x: doc.L, y }, end: { x: doc.R, y }, thickness, color: INK });
    },
    async logo(file: File | null) {
      if (!file) return;
      const bytes = await file.arrayBuffer();
      const img = /png$/i.test(file.type) ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
      const s = Math.min(150 / img.width, 60 / img.height);
      page.drawImage(img, { x: doc.L, y: 808 - img.height * s, width: img.width * s, height: img.height * s });
    },
    async blob() {
      return new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' });
    }
  };
  return doc;
}
