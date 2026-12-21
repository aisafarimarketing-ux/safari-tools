import JSZip from 'jszip';

// Text pieces as a PDF page stores them: where each piece starts (x, y from the bottom), how wide and how tall.
export type Item = { str: string; x: number; y: number; w: number; h: number };

// Rebuild a table from loose text pieces: lines by height on the page, cells by gaps, columns by overlap.
// ponytail: geometry only. Merged header cells, rotated text and tables without clear gaps come out wrong;
// a camera scan has no text at all. The upgrade path is ruling-line detection, or SafariRate's reader.
export function gridFromItems(items: Item[]): string[][] {
  const its = items.filter((i) => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  if (!its.length) return [];

  const lines: Item[][] = [];
  for (const it of its) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last[0].y - it.y) <= Math.max(2, Math.min(last[0].h, it.h) * 0.5)) last.push(it);
    else lines.push([it]);
  }

  type Cell = { x: number; end: number; str: string };
  const rows: Cell[][] = lines.map((line) => {
    const out: Cell[] = [];
    for (const it of line.sort((a, b) => a.x - b.x)) {
      const c = out[out.length - 1];
      const gap = c ? it.x - c.end : Infinity;
      if (c && gap < Math.max(4, it.h * 0.6)) {
        c.str += (gap > it.h * 0.15 ? ' ' : '') + it.str;
        c.end = it.x + it.w;
      } else out.push({ x: it.x, end: it.x + it.w, str: it.str });
    }
    return out;
  });

  // Column bands: cells that overlap sideways share a column. Page-wide lines (titles) are left out of the
  // measuring so one heading does not glue every column together.
  const all = rows.flat();
  const width = Math.max(...all.map((c) => c.end)) - Math.min(...all.map((c) => c.x));
  const narrow = all.filter((c) => c.end - c.x < width * 0.4);
  const bands: { x: number; end: number }[] = [];
  for (const c of (narrow.length ? narrow : all).slice().sort((a, b) => a.x - b.x)) {
    const last = bands[bands.length - 1];
    if (last && c.x < last.end - 1) last.end = Math.max(last.end, c.end);
    else bands.push({ x: c.x, end: c.end });
  }

  return rows.map((row) => {
    const out = Array<string>(bands.length).fill('');
    for (const c of row) {
      let best = 0;
      let score = -Infinity;
      // A page-wide line (a title) belongs where it starts, not in whichever column it covers most.
      const wide = c.end - c.x >= width * 0.4;
      bands.forEach((b, i) => {
        if (wide) {
          if (score === -Infinity && b.end > c.x) {
            score = 0;
            best = i;
          }
          return;
        }
        const overlap = Math.min(b.end, c.end) - Math.max(b.x, c.x);
        const s = overlap > 0 ? overlap : -Math.abs(b.x - c.x);
        if (s > score) {
          score = s;
          best = i;
        }
      });
      out[best] = out[best] ? `${out[best]} ${c.str.trim()}` : c.str.trim();
    }
    return out;
  });
}

// "1,250.00" and "$980" are numbers in Excel; "01/06" and "2 - 11 yrs" stay as text.
export function asNumber(s: string): number | null {
  const t = s.trim();
  if (!/^-?[$€£]?\s?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/.test(t)) return null;
  return Number(t.replace(/[$€£,\s]/g, ''));
}

const xml = (s: string) =>
  // eslint-disable-next-line no-control-regex
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const colName = (n: number): string => (n < 26 ? '' : colName(Math.floor(n / 26) - 1)) + String.fromCharCode(65 + (n % 26));

// A small real .xlsx (one sheet per table), written by hand so no spreadsheet library is needed.
export async function xlsx(sheets: { name: string; rows: string[][] }[]): Promise<Blob> {
  const zip = new JSZip();
  const names = sheets.map((s, i) => xml(s.name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31) || `Sheet ${i + 1}`));
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets
      .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
      .join('')}</Types>`
  );
  zip.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
  );
  zip.file(
    'xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names
      .map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
      .join('')}</sheets></workbook>`
  );
  zip.file(
    'xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets
      .map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`)
      .join('')}</Relationships>`
  );
  sheets.forEach((s, i) => {
    const body = s.rows
      .map(
        (row, r) =>
          `<row r="${r + 1}">${row
            .map((cell, c) => {
              if (!cell) return '';
              const n = asNumber(cell);
              const ref = `${colName(c)}${r + 1}`;
              return n === null ? `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(cell)}</t></is></c>` : `<c r="${ref}"><v>${n}</v></c>`;
            })
            .join('')}</row>`
      )
      .join('');
    zip.file(`xl/worksheets/sheet${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`);
  });
  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
