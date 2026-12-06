import JSZip from 'jszip';

// A small real Word file from plain text, written by hand so no document library is needed.
// First line = the title. A line in CAPITALS = a heading. A line starting "[ ]" = a tick box. The rest = paragraphs.
// ponytail: no tables, pictures or page numbers. Word adds those once the operator opens the file.
const esc = (s: string) =>
  // eslint-disable-next-line no-control-regex
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export const isHeading = (line: string) => line.length > 2 && line.length < 70 && /[A-Z]/.test(line) && line === line.toUpperCase() && !/^\[/.test(line);

function para(text: string, o: { size?: number; bold?: boolean; before?: number; after?: number } = {}) {
  const rpr = `<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>${o.bold ? '<w:b/>' : ''}<w:sz w:val="${(o.size ?? 11) * 2}"/></w:rPr>`;
  return `<w:p><w:pPr><w:spacing w:before="${o.before ?? 0}" w:after="${o.after ?? 120}"/></w:pPr><w:r>${rpr}<w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
}

export function docxBody(text: string) {
  const lines = text.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim());
  return lines
    .map((raw, i) => {
      const line = raw.trim();
      if (!line) return '';
      if (i === first) return para(line, { size: 20, bold: true, after: 200 });
      if (isHeading(line)) return para(line.charAt(0) + line.slice(1).toLowerCase(), { size: 14, bold: true, before: 280 });
      return para(line.replace(/^\[ \]\s*/, '☐ '));
    })
    .join('');
}

export async function docx(text: string): Promise<Blob> {
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
  );
  zip.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
  );
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${docxBody(text)}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`
  );
  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
