import { Link } from 'react-router-dom';
import { PDFDocument, PDFFont, PDFPage, rgb } from 'pdf-lib';
import { marks } from '../../../lib/folder';

// The saved signature and stamp on a paper. Never put on by themselves: the person ticks them each time.
export type Marked = { signature: boolean; stamp: boolean };
export const noMarks: Marked = { signature: false, stamp: false };

export function MarkPicker({ on, setOn }: { on: Marked; setOn: (m: Marked) => void }) {
  const saved = marks();
  return (
    <div>
      {(['signature', 'stamp'] as const).map((k) =>
        saved[k] ? (
          <label key={k} className="desk-check">
            <input type="checkbox" checked={on[k]} onChange={(e) => setOn({ ...on, [k]: e.target.checked })} />
            <span>Put my {k} on it</span>
          </label>
        ) : null
      )}
      {(!saved.signature || !saved.stamp) && (
        <Link className="mark-link" to={`/desk/signature-stamp${saved.signature ? '?make=stamp' : ''}`}>
          Make your {[!saved.signature && 'signature', !saved.stamp && 'stamp'].filter(Boolean).join(' and ')}
        </Link>
      )}
    </div>
  );
}

export async function drawMarks(pdf: PDFDocument, page: PDFPage, on: Marked, x: number, y: number) {
  const saved = marks();
  for (const [k, w, h, dx] of [['signature', 130, 46, 0], ['stamp', 92, 92, 140]] as const) {
    if (!on[k] || !saved[k]) continue;
    const img = await pdf.embedPng(saved[k]);
    const s = Math.min(w / img.width, h / img.height);
    page.drawImage(img, { x: x + dx, y, width: img.width * s, height: img.height * s });
  }
}

export function drawCredit(pdf: PDFDocument, font: PDFFont) {
  for (const p of pdf.getPages()) p.drawText('Made free at safaritechlab.com/tools', { x: 48, y: 22, size: 7.5, font, color: rgb(0.39, 0.37, 0.33) });
}
