import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { FileDrop, save } from '../ui';
import { marks } from '../../../../lib/folder';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

// x, y and w are shares of the page (0 to 1), measured from the top left, so they hold at any screen size.
type Item = { id: number; page: number; kind: 'signature' | 'stamp' | 'date'; x: number; y: number; w: number; tall: number };
const SIZE = { signature: 0.26, stamp: 0.17, date: 0.15 };
const day = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const clamp = (v: number, max: number) => Math.max(0, Math.min(max, v));
const STEPS: Record<string, [number, number]> = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] };

export default function SignPdf() {
  const [saved] = useState(marks);
  const [file, setFile] = useState<{ name: string; bytes: ArrayBuffer; pages: number } | null>(null);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Item[]>([]);
  const [on, setOn] = useState(0);
  const [error, setError] = useState('');
  const view = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const doc = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const next = useRef(1);

  const open = async (f: File) => {
    setError('');
    try {
      const bytes = await f.arrayBuffer();
      await PDFDocument.load(bytes.slice(0)); // say now, not at the end, when a file is locked
      doc.current = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
      setItems([]);
      setPage(1);
      setFile({ name: f.name, bytes, pages: doc.current.numPages });
    } catch {
      setError('That PDF could not be opened. If it has a password, save a copy without one first.');
    }
  };

  useEffect(() => {
    let task: pdfjsLib.RenderTask | null = null;
    let live = true;
    if (file && doc.current)
      doc.current.getPage(page).then((p) => {
        if (!live || !view.current) return;
        const v = p.getViewport({ scale: 1400 / p.getViewport({ scale: 1 }).width });
        view.current.width = v.width;
        view.current.height = v.height;
        task = p.render({ canvas: view.current, canvasContext: view.current.getContext('2d')!, viewport: v });
        task.promise.catch(() => {});
      });
    return () => {
      live = false;
      task?.cancel();
    };
  }, [file, page]);

  const shape = () => (view.current ? view.current.height / view.current.width : 1.414);
  const add = async (kind: Item['kind']) => {
    let tall = 0.2;
    if (kind !== 'date') {
      const i = new Image();
      i.src = saved[kind];
      await i.decode();
      tall = i.naturalHeight / i.naturalWidth;
    }
    const id = next.current++;
    const x = { signature: 0.1, stamp: 0.42, date: 0.66 }[kind];
    setItems((l) => [...l, { id, page, kind, w: SIZE[kind], tall, x, y: 0.78 }]);
    setOn(id);
  };
  const change = (id: number, f: (i: Item) => Partial<Item>) =>
    setItems((l) =>
      l.map((i) => {
        if (i.id !== id) return i;
        const n = { ...i, ...f(i) };
        n.w = Math.max(0.06, Math.min(0.8, n.w));
        return { ...n, x: clamp(n.x, 1 - n.w), y: clamp(n.y, 1 - (n.w * n.tall) / shape()) };
      })
    );
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const b = sheet.current!.getBoundingClientRect();
    change(d.id, () => ({ x: (e.clientX - b.left) / b.width - d.dx, y: (e.clientY - b.top) / b.height - d.dy }));
  };

  const finish = async () => {
    setError('');
    try {
      const pdf = await PDFDocument.load(file!.bytes.slice(0));
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      for (const i of items) {
        // The viewer's own maths turns "where it is on the screen" into the PDF's points, turned pages included.
        const v = (await doc.current!.getPage(i.page)).getViewport({ scale: 1 });
        const w = i.w * v.width;
        const h = w * i.tall;
        const [x, y] = v.convertToPdfPoint(i.x * v.width, i.y * v.height + h);
        const p = pdf.getPage(i.page - 1);
        const rotate = degrees(v.rotation);
        if (i.kind === 'date') p.drawText(day(), { x, y, size: h * 0.86, font, color: rgb(0.1, 0.1, 0.1), rotate });
        else p.drawImage(await pdf.embedPng(saved[i.kind]), { x, y, width: w, height: h, rotate });
      }
      save(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), file!.name.replace(/\.pdf$/i, '') + '-signed.pdf');
    } catch {
      setError('The signed copy could not be made. Your original file is unchanged.');
    }
  };

  const chosen = items.find((i) => i.id === on && i.page === page);
  return (
    <div className="desk">
      <FileDrop accept={['application/pdf']} label={file ? 'Open another PDF' : 'Open the PDF'} onFiles={(f) => open(f[0])} />
      {!saved.signature && (
        <p className="desk-note">
          You have no saved signature yet. <Link to="/desk/signature-stamp">Make it first</Link>, it takes a minute.
        </p>
      )}
      {error && <p className="desk-error">{error}</p>}
      {file && (
        <>
          <div className="desk-actions">
            {(['signature', 'stamp', 'date'] as const).map((k) =>
              k === 'date' || saved[k] ? (
                <button key={k} className="tactile desk-mini" type="button" onClick={() => add(k)}>
                  <Icon icon="tabler:plus" width={18} /> {k === 'date' ? 'Today’s date' : `My ${k}`}
                </button>
              ) : null
            )}
            {file.pages > 1 && (
              <>
                <button className="tactile desk-mini" type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
                  Back
                </button>
                <span>
                  Page {page} of {file.pages}
                </span>
                <button className="tactile desk-mini" type="button" disabled={page === file.pages} onClick={() => setPage(page + 1)}>
                  Next
                </button>
              </>
            )}
          </div>
          {chosen && (
            <div className="desk-actions" role="group" aria-label={`Change the ${chosen.kind}`}>
              <button className="tactile desk-mini" type="button" onClick={() => change(on, (i) => ({ w: i.w * 0.87 }))}>
                Smaller
              </button>
              <button className="tactile desk-mini" type="button" onClick={() => change(on, (i) => ({ w: i.w * 1.15 }))}>
                Bigger
              </button>
              <button className="tactile desk-mini" type="button" onClick={() => setItems(items.filter((i) => i.id !== on))}>
                Take it off
              </button>
              <span className="desk-note">Drag it to its place.</span>
            </div>
          )}
          <div ref={sheet} className="sp-page">
            <canvas ref={view} role="img" aria-label={`Page ${page} of ${file.name}`} />
            {items
              .filter((i) => i.page === page)
              .map((i) => (
                <button
                  key={i.id}
                  type="button"
                  className={`sp-item${i.id === on ? ' on' : ''}`}
                  aria-label={`${i.kind}, use the arrow keys to move it`}
                  style={{ left: `${i.x * 100}%`, top: `${i.y * 100}%`, width: `${i.w * 100}%` }}
                  onPointerDown={(e) => {
                    const b = sheet.current!.getBoundingClientRect();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setOn(i.id);
                    drag.current = { id: i.id, dx: (e.clientX - b.left) / b.width - i.x, dy: (e.clientY - b.top) / b.height - i.y };
                  }}
                  onPointerMove={move}
                  onPointerUp={() => (drag.current = null)}
                  onPointerCancel={() => (drag.current = null)}
                  onFocus={() => setOn(i.id)}
                  onKeyDown={(e) => {
                    const step = STEPS[e.key];
                    if (!step) return;
                    e.preventDefault();
                    change(i.id, (c) => ({ x: c.x + step[0], y: c.y + step[1] }));
                  }}
                >
                  {i.kind === 'date' ? (
                    <svg viewBox="0 0 100 20" aria-hidden="true">
                      <text x="0" y="19" fontSize="17.2" fontFamily="Helvetica, Arial">
                        {day()}
                      </text>
                    </svg>
                  ) : (
                    <img src={saved[i.kind]} alt="" />
                  )}
                </button>
              ))}
          </div>
          <div className="desk-actions">
            <button className="press btn btn-yellow" type="button" disabled={!items.length} onClick={finish}>
              <Icon icon="tabler:download" width={20} /> Download the signed copy
            </button>
          </div>
          <p className="desk-note">This puts a picture of your signature on the page. It is not a certified digital signature, which some banks and offices ask for.</p>
        </>
      )}
    </div>
  );
}
