import { useState } from 'react';
import { Icon } from '@iconify/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { Field, FileDrop, loadImage, save, size } from '../ui';
// The book engine is StPageFlip 2.0.7 (MIT, licence beside it), the same one our own flip books use.
import viewer from './assets/viewer.html?raw';
import engine from './assets/page-flip.browser.js.txt?raw';
import fontUrl from './assets/chakra-petch-500-latin.woff2?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
const WIDTH = 1400; // page width in the book, enough for a laptop screen
const MAX_PAGES = 80;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const b64 = (buf: ArrayBuffer) => {
  let s = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

type Page = { url: string; shape: number };

export default function FlipBook() {
  const [pages, setPages] = useState<Page[]>([]);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [made, setMade] = useState('');

  const add = (c: HTMLCanvasElement, out: Page[]) => out.push({ url: c.toDataURL('image/jpeg', 0.82), shape: c.width / c.height });

  const read = async (files: File[]) => {
    setError('');
    setMade('');
    const out: Page[] = [];
    try {
      const pdf = files.find((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
      if (pdf) {
        if (!title) setTitle(pdf.name.replace(/\.pdf$/i, ''));
        const doc = await pdfjsLib.getDocument({ data: await pdf.arrayBuffer() }).promise;
        for (let n = 1; n <= Math.min(doc.numPages, MAX_PAGES); n++) {
          setBusy(`Page ${n} of ${Math.min(doc.numPages, MAX_PAGES)}`);
          const page = await doc.getPage(n);
          const viewport = page.getViewport({ scale: WIDTH / page.getViewport({ scale: 1 }).width });
          const c = document.createElement('canvas');
          c.width = Math.round(viewport.width);
          c.height = Math.round(viewport.height);
          await page.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport }).promise;
          add(c, out);
        }
      } else {
        // Pictures go in name order, so name them 01, 02, 03.
        for (const f of files.slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).slice(0, MAX_PAGES)) {
          setBusy(f.name);
          const img = await loadImage(f);
          const w = Math.min(WIDTH, img.naturalWidth);
          const c = document.createElement('canvas');
          c.width = w;
          c.height = Math.round((w * img.naturalHeight) / img.naturalWidth);
          c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
          add(c, out);
        }
      }
      const odd = out.findIndex((p) => Math.abs(p.shape - out[0].shape) / out[0].shape > 0.01);
      if (out.length < 2) setError('A book needs at least 2 pages.');
      else if (odd > 0) setError(`Page ${odd + 1} is a different shape from page 1. Make every page the same shape first.`);
      else setPages(out);
    } catch {
      setError('That file could not be read. Use a PDF, or JPG and PNG pictures of each page.');
    } finally {
      setBusy('');
    }
  };

  const make = async () => {
    const font = b64(await (await fetch(fontUrl)).arrayBuffer());
    // Function replacers, so a "$" inside the engine or a title is never read as a pattern.
    const fill: Record<string, string> = {
      '{{TITLE}}': esc(title.trim() || 'Brochure'),
      '{{GROUND}}': '#F5F7FA',
      '{{BAR}}': '#0F1720',
      '{{ACCENT}}': '#F2B33D',
      '{{FONT}}': font,
      '{{LIB}}': engine,
      '{{CONFIG}}': JSON.stringify({ src: pages.map((p) => p.url), shape: pages[0].shape, hard: true }).replace(/</g, '\\u003c')
    };
    const html = viewer.replace(/\{\{[A-Z]+\}\}/g, (k) => fill[k] ?? k);
    const blob = new Blob([html], { type: 'text/html' });
    setMade(size(blob.size));
    save(blob, `${(title.trim() || 'brochure').replace(/\s+/g, '-').toLowerCase()}-flip-book.html`);
  };

  return (
    <div className="desk">
      <FileDrop accept={['application/pdf', '.pdf', 'image/jpeg', 'image/png', 'image/webp']} multiple label="Choose a PDF or page pictures" onFiles={read} />
      {busy && <p className="desk-note">Reading: {busy}</p>}
      {error && <p className="desk-error">{error}</p>}
      {pages.length > 0 && (
        <div className="desk-out">
          <h2>{pages.length} pages</h2>
          <div className="desk-form">
            <Field label="Title of the book" wide>
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
          </div>
          <div className="desk-strip">
            {pages.slice(0, 8).map((p, i) => (
              <img key={i} src={p.url} alt={`Page ${i + 1}`} />
            ))}
          </div>
          <div className="desk-actions">
            <button className="press btn btn-ink" onClick={make}>
              <Icon icon="tabler:download" width={20} /> Download flip book
            </button>
          </div>
          <p className="desk-note">
            You get one file. Open it in any browser, send it, or put it on your website. {made && `This one is ${made}.`}
          </p>
        </div>
      )}
    </div>
  );
}
