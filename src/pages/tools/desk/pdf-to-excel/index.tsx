import { useState } from 'react';
import { Icon } from '@iconify/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { FileDrop, save } from '../ui';
import { Item, gridFromItems, xlsx } from '../tables';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
const MAX_PAGES = 60;
type Sheet = { name: string; rows: string[][] };

export default function PdfToExcel() {
  const [name, setName] = useState('');
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const read = async (f: File) => {
    setBusy(true);
    setError('');
    setSheets([]);
    setName(f.name.replace(/\.pdf$/i, ''));
    try {
      const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      const out: Sheet[] = [];
      for (let n = 1; n <= Math.min(pdf.numPages, MAX_PAGES); n++) {
        const content = await (await pdf.getPage(n)).getTextContent();
        const items: Item[] = [];
        for (const it of content.items) {
          if (!('str' in it)) continue;
          const t = it.transform as number[];
          items.push({ str: it.str, x: t[4], y: t[5], w: it.width, h: it.height || Math.abs(t[3]) });
        }
        const rows = gridFromItems(items);
        if (rows.length) out.push({ name: `Page ${n}`, rows });
      }
      if (!out.length) setError('This PDF has no text in it: it is a scan or a photo. Run each page through “Image to text” first.');
      setSheets(out);
    } catch {
      setError('This PDF could not be opened. If it has a password, remove the password first.');
    } finally {
      setBusy(false);
    }
  };

  const first = sheets[0];
  const cols = first ? Math.max(...first.rows.map((r) => r.length)) : 0;

  return (
    <div className="desk">
      <FileDrop accept={['application/pdf', '.pdf']} label="Choose a PDF" onFiles={(f) => read(f[0])} />
      {busy && <p className="desk-note">Reading the tables.</p>}
      {error && <p className="desk-error">{error}</p>}
      {first && (
        <div className="desk-out">
          <h2>
            {sheets.length} {sheets.length === 1 ? 'page' : 'pages'} with text, {sheets.reduce((s, x) => s + x.rows.length, 0)} rows
          </h2>
          <p className="desk-note">
            Check every number against the PDF before you use it. Merged headings and tight columns can land in the wrong cell.
          </p>
          <div className="desk-actions">
            <button className="press btn btn-ink" onClick={async () => save(await xlsx(sheets), `${name || 'tables'}.xlsx`)}>
              <Icon icon="tabler:download" width={20} /> Download Excel file
            </button>
          </div>
          <div className="desk-scroll">
            <table className="desk-grid">
              <caption>
                {first.name}, first {Math.min(first.rows.length, 25)} rows
              </caption>
              <tbody>
                {first.rows.slice(0, 25).map((r, i) => (
                  <tr key={i}>
                    {Array.from({ length: cols }, (_, c) => (
                      <td key={c}>{r[c] ?? ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
