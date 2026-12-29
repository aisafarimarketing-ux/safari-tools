import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, FileDrop, save } from '../ui';
import { nights } from '../service';
import { sheet } from '../pdfdoc';
import { MarkPicker, Marked, noMarks } from '../marks';
import { company, contactLines } from '../../../../lib/company';

const today = () => new Date().toISOString().slice(0, 10);

export default function GuestVoucher() {
  const [v, setV] = useState({ number: '', date: today(), to: '', guests: '', pax: '', arrive: '', depart: '', services: '', ref: '', from: [company().name, ...contactLines(company())].filter(Boolean).join('\n'), notes: '' });
  const [logo, setLogo] = useState<File | null>(null);
  const [marked, setMarked] = useState<Marked>(noMarks);
  const [error, setError] = useState('');
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const stay = v.arrive && v.depart ? nights(v.arrive, v.depart) : null;
  const ready = v.to.trim() && v.guests.trim() && v.services.trim();

  const make = async () => {
    setError('');
    try {
      const d = await sheet();
      await d.logo(logo ?? (company().logo || null));
      d.text('SERVICE VOUCHER', d.R, d.y, { head: true, accent: true, size: 20, right: true });
      d.text(`No. ${v.number || '-'}`, d.R, d.y - 20, { right: true });
      d.text(v.date, d.R, d.y - 34, { right: true });
      d.y -= 96;
      const block = (label: string, value: string, x: number, width: number) => {
        if (!label) return 0;
        d.text(label.toUpperCase(), x, d.y, { b: true, size: 9, soft: true });
        const lines = d.wrap(value || '-', width);
        lines.slice(0, 8).forEach((s, i) => d.text(s, x, d.y - 16 - i * 14));
        return 16 + Math.min(lines.length, 8) * 14;
      };
      const pair = (a: [string, string], b: [string, string]) => {
        const h = Math.max(block(a[0], a[1], d.L, 230), block(b[0], b[1], 310, 230));
        d.y -= h + 14;
      };
      pair(['To', v.to], ['Issued by', v.from]);
      pair(['Guests', v.guests], ['Number of guests', v.pax]);
      pair(['Arrival', v.arrive], ['Departure', v.depart + (stay ? `  (${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'})` : '')]);
      pair(['Booking reference', v.ref], ['', '']);
      d.rule(d.y + 6, 1.5);
      d.y -= 16;
      d.text('PLEASE PROVIDE', d.L, d.y, { b: true, size: 9, soft: true });
      d.y -= 18;
      for (const line of d.wrap(v.services, d.R - d.L).slice(0, 22)) {
        d.text(line, d.L, d.y);
        d.y -= 15;
      }
      if (v.notes.trim()) {
        d.y -= 14;
        d.text('NOTES', d.L, d.y, { b: true, size: 9, soft: true });
        d.y -= 18;
        for (const line of d.wrap(v.notes, d.R - d.L).slice(0, 8)) {
          d.text(line, d.L, d.y);
          d.y -= 15;
        }
      }
      await d.marks(marked, d.L, 100);
      d.rule(96);
      d.text('Signed for the issuer', d.L, 80, { size: 9, soft: true });
      d.text('Received by the supplier', 310, 80, { size: 9, soft: true });
      save(await d.blob(), `voucher-${v.number || v.date}.pdf`);
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
  };

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Voucher number">
            <input value={v.number} onChange={set('number')} placeholder="V-2027-031" />
          </Field>
          <Field label="Date">
            <input type="date" value={v.date} onChange={set('date')} />
          </Field>
          <Field label="To: camp, lodge or supplier" wide>
            <input value={v.to} onChange={set('to')} />
          </Field>
          <Field label="Guest names" wide>
            <input value={v.guests} onChange={set('guests')} placeholder="Anna Mueller, Jonas Mueller" />
          </Field>
          <Field label="Number of guests">
            <input value={v.pax} onChange={set('pax')} placeholder="2 adults, 1 child (8)" />
          </Field>
          <Field label="Booking reference">
            <input value={v.ref} onChange={set('ref')} />
          </Field>
          <Field label="Arrival">
            <input type="date" value={v.arrive} onChange={set('arrive')} />
          </Field>
          <Field label="Departure">
            <input type="date" value={v.depart} onChange={set('depart')} />
          </Field>
          <Field label="Please provide: one service per line" wide>
            <textarea value={v.services} onChange={set('services')} placeholder={'1 double tent, full board\nTwo game drives a day\nAirstrip transfers'} />
          </Field>
          <Field label="Issued by: your company and contact" wide>
            <textarea value={v.from} onChange={set('from')} />
          </Field>
          <Field label="Notes" wide>
            <textarea value={v.notes} onChange={set('notes')} />
          </Field>
        </div>
        <FileDrop accept={['image/png', 'image/jpeg']} label={logo ? 'Change logo' : 'Add your logo'} onFiles={(f) => setLogo(f[0])} />
        <MarkPicker on={marked} setOn={setMarked} />
      </div>
      <div className="desk-out">
        <h2>Voucher</h2>
        <dl className="desk-rows">
          <div>
            <dt>To</dt>
            <dd>{v.to || '-'}</dd>
          </div>
          <div>
            <dt>Guests</dt>
            <dd>{v.guests || '-'}</dd>
          </div>
          <div>
            <dt>Stay</dt>
            <dd>{stay ? `${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'}` : '-'}</dd>
          </div>
        </dl>
        {!ready && <p className="desk-note">Add who it is for, the guests and what to provide.</p>}
        {error && <p className="desk-error">{error}</p>}
        <div className="desk-actions">
          <button className="press btn btn-ink" disabled={!ready} onClick={make}>
            <Icon icon="tabler:download" width={20} /> Download voucher
          </button>
        </div>
      </div>
    </div>
  );
}
