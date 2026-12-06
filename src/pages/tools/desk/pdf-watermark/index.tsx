import { useState } from 'react';
import { Icon } from '@iconify/react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { Field, FileDrop, save, size } from '../ui';
import { safe } from '../pdfdoc';

export default function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null);
  const [word, setWord] = useState('CONFIDENTIAL');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const make = async () => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const pdf = await PDFDocument.load(await file.arrayBuffer());
      const font = await pdf.embedFont(StandardFonts.HelveticaBold);
      const text = safe(word.trim()).slice(0, 40);
      for (const p of pdf.getPages()) {
        const { width, height } = p.getSize();
        // Sized so the word runs corner to corner at 45 degrees, whatever its length.
        const fontSize = Math.min(96, (Math.hypot(width, height) * 0.7) / Math.max(1, font.widthOfTextAtSize(text, 1)));
        const w = font.widthOfTextAtSize(text, fontSize);
        const a = Math.PI / 4;
        p.drawText(text, {
          x: width / 2 - (w / 2) * Math.cos(a) + (fontSize / 3) * Math.sin(a),
          y: height / 2 - (w / 2) * Math.sin(a) - (fontSize / 3) * Math.cos(a),
          size: fontSize,
          font,
          color: rgb(0.45, 0.45, 0.45),
          opacity: 0.22,
          rotate: degrees(45)
        });
      }
      save(new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }), file.name.replace(/\.pdf$/i, '') + '-stamped.pdf');
    } catch {
      setError('This PDF could not be opened. If it has a password, remove the password first.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="desk">
      <FileDrop accept={['application/pdf', '.pdf']} label="Choose a PDF" onFiles={(f) => setFile(f[0])} />
      {file && (
        <div className="desk-out">
          <h2>
            {file.name} · {size(file.size)}
          </h2>
          <div className="desk-form">
            <Field label="Word across each page" wide>
              <input value={word} maxLength={40} onChange={(e) => setWord(e.target.value)} />
            </Field>
          </div>
          <p className="desk-note">The word sits over the page as a light grey stamp. Anyone with PDF software can still remove it, so it warns, it does not lock.</p>
          {error && <p className="desk-error">{error}</p>}
          <div className="desk-actions">
            <button className="press btn btn-ink" disabled={busy || !word.trim()} onClick={make}>
              <Icon icon="tabler:download" width={20} /> {busy ? 'Stamping' : 'Download stamped PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
