import { useState } from 'react';
import { Icon } from '@iconify/react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Field, FileDrop, num, save } from '../ui';
import { Line, totals } from '../service';
import { company, contactLines } from '../../../../lib/company';
import { logoData } from '../kit';
import { safe } from '../pdfdoc';
import { MarkPicker, Marked, drawCredit, drawMarks, noMarks } from '../marks';

const KINDS = [
  'Invoice',
  'Proforma invoice',
  'Quotation',
  'Receipt',
  'Purchase order',
  'Credit note'
];
// Who the second address block is: a receipt names the payer, a purchase order names the supplier.
const TO: Record<string, string> = {
  Receipt: 'RECEIVED FROM',
  'Purchase order': 'SUPPLIER',
  Quotation: 'PREPARED FOR'
};
const today = () => new Date().toISOString().slice(0, 10);

export default function Invoice() {
  const [kind, setKind] = useState(KINDS[0]);
  const [number, setNumber] = useState('');
  const [date, setDate] = useState(today);
  const [currency, setCurrency] = useState('USD');
  const [from, setFrom] = useState(() => [company().name, ...contactLines(company())].filter(Boolean).join('\n'));
  const [to, setTo] = useState('');
  const [lines, setLines] = useState<Line[]>([{ text: '', qty: 1, price: 0 }]);
  const [tax, setTax] = useState('0');
  const [notes, setNotes] = useState('');
  const [logo, setLogo] = useState(() => company().logo);
  const [marked, setMarked] = useState<Marked>(noMarks);
  const [error, setError] = useState('');
  const t = totals(lines, +tax);
  const setLine = (i: number, patch: Partial<Line>) =>
    setLines(lines.map((l, n) => (n === i ? { ...l, ...patch } : l)));

  const make = async () => {
    setError('');
    try {
      const pdf = await PDFDocument.create();
      const page = pdf.addPage([595, 842]); // A4
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const ink = rgb(0.17, 0.165, 0.153);
      const soft = rgb(0.39, 0.37, 0.33);
      const L = 48;
      const R = 547;
      let y = 794;
      const text = (
        s: string,
        x: number,
        yy: number,
        o: {
          b?: boolean;
          size?: number;
          right?: boolean;
          colour?: typeof ink;
        } = {}
      ) => {
        const f = o.b ? bold : font;
        const sz = o.size ?? 10.5;
        const str = safe(s);
        page.drawText(str, {
          x: o.right ? x - f.widthOfTextAtSize(str, sz) : x,
          y: yy,
          size: sz,
          font: f,
          color: o.colour ?? ink
        });
      };
      const block = (s: string, x: number, yy: number) => {
        safe(s)
          .split('\n')
          .slice(0, 7)
          .forEach((row, i) => text(row.slice(0, 60), x, yy - i * 14));
      };

      if (logo) {
        const img = await pdf.embedPng(logo); // logoData always gives a PNG
        const s = Math.min(150 / img.width, 60 / img.height);
        page.drawImage(img, {
          x: L,
          y: y - img.height * s + 14,
          width: img.width * s,
          height: img.height * s
        });
      }
      text(kind.toUpperCase(), R, y, { b: true, size: 20, right: true });
      text(`No. ${number || '-'}`, R, y - 20, { right: true });
      text(date, R, y - 34, { right: true });
      y -= 96;
      text('FROM', L, y, { b: true, size: 9, colour: soft });
      text(TO[kind] ?? 'BILL TO', 310, y, {
        b: true,
        size: 9,
        colour: soft
      });
      block(from, L, y - 16);
      block(to, 310, y - 16);
      y -= 130;

      page.drawLine({
        start: { x: L, y: y + 14 },
        end: { x: R, y: y + 14 },
        thickness: 1.5,
        color: ink
      });
      text('Description', L, y, { b: true });
      text('Qty', 380, y, { b: true, right: true });
      text('Price', 460, y, { b: true, right: true });
      text(`Amount (${currency})`, R, y, { b: true, right: true });
      y -= 8;
      page.drawLine({
        start: { x: L, y },
        end: { x: R, y },
        thickness: 0.75,
        color: ink
      });
      for (const l of lines.filter((x) => x.text.trim() || x.price)) {
        y -= 18;
        if (y < 190)
          throw new Error(
            'Too many lines for one page. Split this into two documents.'
          );
        text(l.text.slice(0, 58), L, y);
        text(num(l.qty, Number.isInteger(l.qty) ? 0 : 2), 380, y, {
          right: true
        });
        text(num(l.price), 460, y, { right: true });
        text(num(l.qty * l.price), R, y, { right: true });
      }
      y -= 12;
      page.drawLine({
        start: { x: L, y },
        end: { x: R, y },
        thickness: 0.75,
        color: ink
      });
      y -= 20;
      text('Subtotal', 460, y, { right: true });
      text(num(t.subtotal), R, y, { right: true });
      if (+tax > 0) {
        y -= 16;
        text(`Tax ${tax}%`, 460, y, { right: true });
        text(num(t.tax), R, y, { right: true });
      }
      y -= 22;
      const sum = `${currency} ${num(t.total)}`;
      text(kind === 'Receipt' ? 'Paid' : 'Total', Math.min(460, R - bold.widthOfTextAtSize(sum, 13) - 14), y, {
        b: true,
        size: 13,
        right: true
      });
      text(sum, R, y, {
        b: true,
        size: 13,
        right: true
      });
      if (notes.trim()) {
        y -= 44;
        text('NOTES', L, y, { b: true, size: 9, colour: soft });
        safe(notes)
          .split('\n')
          .slice(0, 8)
          .forEach((row, i) => text(row.slice(0, 95), L, y - 16 - i * 14));
      }
      if ((marked.signature || marked.stamp) && y - (notes.trim() ? 16 + Math.min(safe(notes).split('\n').length, 8) * 14 : 0) < 142)
        throw new Error('There is no room left for your signature. Use fewer lines or shorter notes.');
      await drawMarks(pdf, page, marked, L, 44);
      drawCredit(pdf, font);
      save(
        new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' }),
        `${kind.toLowerCase().replace(/ /g, '-')}-${number || date}.pdf`
      );
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
  };

  return (
    <div className="desk">
      <div className="desk-form">
        <Field label="Document">
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
        <Field label="Number">
          <input
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="2027-014"
          />
        </Field>
        <Field label="Date">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <Field label="Currency">
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF', 'ZAR'].map(
              (c) => (
                <option key={c}>{c}</option>
              )
            )}
          </select>
        </Field>
        <Field label="From: your company, address, contacts">
          <textarea value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To: client name and address">
          <textarea value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>

      <table className="desk-table">
        <thead>
          <tr>
            <th>Description</th>
            <th className="narrow">Qty</th>
            <th className="narrow">Price</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}>
              <td>
                <input
                  aria-label={`Line ${i + 1} description`}
                  value={l.text}
                  onChange={(e) => setLine(i, { text: e.target.value })}
                  placeholder="6 nights, 2 adults, full board"
                />
              </td>
              <td className="narrow">
                <input
                  aria-label={`Line ${i + 1} quantity`}
                  value={l.qty || ''}
                  onChange={(e) => setLine(i, { qty: +e.target.value || 0 })}
                  inputMode="decimal"
                />
              </td>
              <td className="narrow">
                <input
                  aria-label={`Line ${i + 1} price`}
                  value={l.price || ''}
                  onChange={(e) => setLine(i, { price: +e.target.value || 0 })}
                  inputMode="decimal"
                />
              </td>
              <td>
                {lines.length > 1 && (
                  <button
                    className="desk-x"
                    aria-label={`Remove line ${i + 1}`}
                    onClick={() => setLines(lines.filter((_, n) => n !== i))}
                  >
                    <Icon icon="tabler:x" width={20} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="desk-actions">
        <button
          className="tactile desk-mini"
          onClick={() => setLines([...lines, { text: '', qty: 1, price: 0 }])}
        >
          <Icon icon="tabler:plus" width={18} /> Add a line
        </button>
      </div>

      <div className="desk-cols">
        <div className="desk">
          <div className="desk-form">
            <Field label="Tax %">
              <input
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                inputMode="decimal"
              />
            </Field>
            <Field label="Notes: bank details, terms" wide>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Field>
          </div>
          <FileDrop
            accept={['image/png', 'image/jpeg']}
            label={logo ? 'Change logo' : 'Add your logo'}
            onFiles={(f) => logoData(f[0]).then(setLogo, (e: Error) => setError(e.message))}
          />
          <MarkPicker on={marked} setOn={setMarked} />
        </div>
        <div className="desk-out">
          <h2>{kind === 'Receipt' ? 'Paid' : 'Total'}</h2>
          <div className="desk-big">
            {currency} {num(t.total)}
          </div>
          <dl className="desk-rows">
            <div>
              <dt>Subtotal</dt>
              <dd>{num(t.subtotal)}</dd>
            </div>
            <div>
              <dt>Tax</dt>
              <dd>{num(t.tax)}</dd>
            </div>
          </dl>
          {error && <p className="desk-error">{error}</p>}
          <div className="desk-actions">
            <button
              className="press btn btn-ink"
              disabled={t.total <= 0}
              onClick={make}
            >
              <Icon icon="tabler:download" width={20} /> Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
