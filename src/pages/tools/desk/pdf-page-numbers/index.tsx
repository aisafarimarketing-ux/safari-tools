import { useState } from 'react';
import { Icon } from '@iconify/react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Field, FileDrop, save, size } from '../ui';

export default function PdfPageNumbers() {
  const [file, setFile] = useState<File | null>(null);
  const [where, setWhere] = useState('centre');
  const [style, setStyle] = useState('of');
  const [start, setStart] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const make = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const pdf = await PDFDocument.load(await file.arrayBuffer());
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const pages = pdf.getPages();
      const first = Math.max(0, Math.floor(+start) || 1);
      pages.forEach((p, i) => {
        const n = first + i;
        const last = first + pages.length - 1;
        const label =
          style === 'of'
            ? `${n} / ${last}`
            : style === 'page'
              ? `Page ${n}`
              : `${n}`;
        const w = font.widthOfTextAtSize(label, 10);
        const { width } = p.getSize();
        p.drawText(label, {
          x: where === 'centre' ? (width - w) / 2 : width - w - 36,
          y: 24,
          size: 10,
          font,
          color: rgb(0.2, 0.2, 0.2)
        });
      });
      save(
        new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }),
        file.name.replace(/\.pdf$/i, '') + '-numbered.pdf'
      );
    } catch {
      setError(
        'This PDF could not be opened. If it has a password, remove the password first.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="desk">
      <FileDrop
        accept={['application/pdf', '.pdf']}
        label="Choose a PDF"
        onFiles={(f) => setFile(f[0])}
      />
      {file && (
        <div className="desk-out">
          <h2>
            {file.name} · {size(file.size)}
          </h2>
          <div className="desk-form">
            <Field label="Where">
              <select value={where} onChange={(e) => setWhere(e.target.value)}>
                <option value="centre">Bottom centre</option>
                <option value="right">Bottom right</option>
              </select>
            </Field>
            <Field label="Looks like">
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                <option value="of">1 / 12</option>
                <option value="page">Page 1</option>
                <option value="plain">1</option>
              </select>
            </Field>
            <Field label="First page is number">
              <input
                value={start}
                onChange={(e) => setStart(e.target.value)}
                inputMode="numeric"
              />
            </Field>
          </div>
          {error && <p className="desk-error">{error}</p>}
          <div className="desk-actions">
            <button
              className="press btn btn-ink"
              disabled={busy}
              onClick={make}
            >
              <Icon icon="tabler:download" width={20} />{' '}
              {busy ? 'Numbering' : 'Download numbered PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
