import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { sheet } from '../pdfdoc';
import { MarkPicker, Marked, noMarks } from '../marks';
import { company, contactLines } from '../../../../lib/company';

const EMPTY = { holder: '', bank: '', account: '', swift: '', branch: '', currency: '', mobile: '', mobileName: '', reference: 'Your invoice number', note: '' };
type Pay = typeof EMPTY;
type Row = [keyof Pay, string];
const KEY = 'desk.pay';
const BANK: Row[] = [['holder', 'Account name'], ['bank', 'Bank'], ['branch', 'Branch'], ['account', 'Account number or IBAN'], ['swift', 'SWIFT code'], ['currency', 'Currency']];
const MOBILE: Row[] = [['mobile', 'Mobile money number, till or pay bill'], ['mobileName', 'Name that shows']];

export default function PayCard() {
  const [p, setP] = useState<Pay>(() => {
    try {
      return { ...EMPTY, holder: company().name, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
      return EMPTY;
    }
  });
  const [marked, setMarked] = useState<Marked>(noMarks);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* private window: not remembered */
    }
  }, [p]);
  const text = ([k, label]: Row) => (
    <Field key={k} label={label}>
      <input
        value={p[k]}
        autoComplete="off"
        maxLength={k === 'note' ? 400 : 80}
        onChange={(e) => {
          setP({ ...p, [k]: e.target.value });
          setChecked(false);
        }}
      />
    </Field>
  );
  const ready = !!(p.account.trim() || p.mobile.trim());

  const make = async () => {
    setError('');
    try {
      const c = company();
      const d = await sheet();
      const h = await d.logo(c.logo || null, 170, 64);
      if (!h && c.name) d.text(c.name, d.L, 780, { head: true, size: 18, accent: true });
      contactLines(c).forEach((line, i) => d.text(line, d.R, 790 - i * 13, { size: 9, right: true, soft: true }));
      d.y = 690;
      d.text('How to pay us', d.L, d.y, { head: true, size: 30, accent: true });
      d.y -= 50;
      const parts: [string, Row[]][] = [['Bank transfer', p.account.trim() ? BANK : []], ['Mobile money', p.mobile.trim() ? MOBILE : []]];
      for (const [head, rows] of parts) {
        if (!rows.length) continue;
        d.text(head, d.L, d.y, { head: true, size: 16 });
        d.y -= 14;
        for (const [k, label] of rows) {
          if (!p[k].trim()) continue;
          d.rule(d.y);
          d.text(k === 'mobile' ? 'Number, till or pay bill' : label, d.L, d.y - 20, { soft: true });
          for (const line of d.wrap(p[k].trim(), 300, 14, { b: true })) {
            d.text(line, 240, d.y - 20, { b: true, size: 14 });
            d.y -= 18;
          }
          d.y -= 14;
        }
        d.y -= 26;
      }
      for (const [head, body] of [['Write this as the reference', p.reference], ['Please note', p.note]]) {
        if (!body.trim()) continue;
        d.text(head, d.L, d.y, { head: true, size: 13 });
        d.y -= 18;
        for (const line of d.wrap(body.trim(), d.R - d.L)) {
          d.text(line, d.L, d.y);
          d.y -= 15;
        }
        d.y -= 14;
      }
      for (const line of d.wrap('If a message ever gives you different bank details, call us on a number you already have before you pay.', d.R - d.L, 10.5, { b: true })) {
        d.text(line, d.L, d.y, { b: true });
        d.y -= 15;
      }
      await d.marks(marked, d.L, 62);
      save(await d.blob(), 'how-to-pay-us.pdf');
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
  };

  return (
    <div className="desk">
      <div className="desk-form">
        {BANK.map(text)}
        {MOBILE.map(text)}
        {text(['reference', 'Reference the payer writes'])}
        {text(['note', 'Note (optional)'])}
      </div>
      <MarkPicker on={marked} setOn={setMarked} />
      <label className="desk-check">
        <input type="checkbox" checked={checked} disabled={!ready} onChange={(e) => setChecked(e.target.checked)} />
        <span>I read the numbers again, digit by digit, and they are right</span>
      </label>
      {error && <p className="desk-error">{error}</p>}
      <div className="desk-actions">
        <button className="press btn btn-yellow" type="button" disabled={!ready || !checked} onClick={make}>
          <Icon icon="tabler:download" width={20} /> Download the card
        </button>
      </div>
      <p className="desk-note">Your bank details stay on this device. The card also warns your client about messages with changed bank details, a common fraud.</p>
    </div>
  );
}
