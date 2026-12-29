import { ReactNode } from 'react';
import { Change, Paper, T } from './Paper';
import { Line, totals } from '../pages/tools/desk/service';

export type InvoiceDoc = {
  design: string;
  accent: string;
  kind: string;
  number: string;
  date: string;
  due: string;
  currency: string;
  from: string;
  to: string;
  lines: Line[];
  tax: number;
  notes: string;
  thanks: string;
  planOn: boolean;
  deposit: number;
  balanceDue: string;
  qr: string;
  // Pictures are worked out or picked on this device and never leave it.
  logo: string;
  photo: string;
  qrPng: string;
  signature: string;
  stamp: string;
};
export const KINDS = ['Invoice', 'Proforma invoice', 'Quotation', 'Receipt', 'Purchase order', 'Credit note'];
const TO: Record<string, string> = { Receipt: 'Received from', 'Purchase order': 'Supplier', Quotation: 'Prepared for' };
export type Design = { id: string; name: string; line: string; tier: 'free' | 'pro'; accents: string[]; photo?: boolean };
// Colours: white on every accent and every accent on its paper is 4.5:1 or more (papers.test.ts). No green, by brand rule.
export const DESIGNS: Design[] = [
  { id: 'plain', name: 'Plain spoken', line: 'One big word and a clear table.', tier: 'free', accents: ['#191919', '#a8431f', '#1f4e79', '#6b3a5b'] },
  { id: 'ledger', name: 'Ledger', line: 'Boxes and rules, easy to check.', tier: 'free', accents: ['#1f4e79', '#191919', '#8a4a12', '#8c2f39'] },
  { id: 'note', name: 'Field note', line: 'Soft paper, serif, a handwritten thank you.', tier: 'free', accents: ['#7a4a1c', '#8c2f39', '#2a2622', '#3d4a78'] },
  { id: 'horizon', name: 'Horizon', line: 'Your own photo across the top.', tier: 'pro', accents: ['#a8431f', '#191919', '#1f4e79', '#7a4a1c'], photo: true },
  { id: 'spine', name: 'Spine', line: 'A colour spine with the word standing up.', tier: 'pro', accents: ['#8a4a12', '#1f4e79', '#8c2f39', '#191919'] },
  { id: 'ticket', name: 'Boarding pass', line: 'A ticket with a tear-off stub.', tier: 'pro', accents: ['#1f4e79', '#a8431f', '#191919', '#6b3a5b'] },
  { id: 'headline', name: 'Headline', line: 'Loud serif, dark blocks, one arrow.', tier: 'pro', accents: ['#191919', '#8c2f39', '#1f4e79', '#8a4a12'] },
  { id: 'lodge', name: 'Lodge', line: 'Quiet, centred, framed like a menu.', tier: 'pro', accents: ['#6d4c23', '#8c2f39', '#2a2622', '#3d4a78'] }
];
export const designOf = (id: string) => DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];

const n2 = (n: number, digits = 2) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const showDate = (s: string) => (/^\d{4}-\d\d-\d\d$/.test(s) ? new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
export const planOf = (total: number, deposit: number) => {
  const first = Math.round(total * deposit) / 100;
  return [first, Math.round((total - first) * 100) / 100];
};

// Numbers typed on the paper: "1,250.50" and "1250.5" are the same; anything else counts as zero.
export const toNumber = (s: string) => Number(s.replace(/[^\d.]/g, '')) || 0;
export function apply(d: InvoiceDoc, key: string, value: string): InvoiceDoc {
  const m = /^line\.(\d+)\.(text|qty|price)$/.exec(key);
  if (!m) return { ...d, [key]: value };
  return { ...d, lines: d.lines.map((l, i) => (i === +m[1] ? { ...l, [m[2]]: m[2] === 'text' ? value : toNumber(value) } : l)) };
}

export function InvoicePaper({ d, onChange }: { d: InvoiceDoc; onChange?: Change }) {
  const design = designOf(d.design);
  const t = totals(d.lines, d.tax);
  const cur = d.currency;
  const [first, rest] = planOf(t.total, d.deposit);
  const paid = d.kind === 'Receipt';
  const typing = !!onChange;

  const logo = d.logo ? <img className="i-logo" src={d.logo} alt="" /> : null;
  const from = <T k="from" v={d.from} hint="Your company, address, phone" className="i-lines" />;
  const to = <T k="to" v={d.to} hint="Client name and address" className="i-lines" />;
  const number = <T k="number" v={d.number} hint="Number" />;
  const label = (s: ReactNode) => <span className="i-label">{s}</span>;
  const facts = (
    <dl className="i-facts">
      <div>
        <dt>Number</dt>
        <dd>{number}</dd>
      </div>
      <div>
        <dt>Date</dt>
        <dd>{showDate(d.date)}</dd>
      </div>
      {d.due && !paid && (
        <div>
          <dt>{d.kind === 'Quotation' ? 'Valid until' : 'Due'}</dt>
          <dd>{showDate(d.due)}</dd>
        </div>
      )}
    </dl>
  );
  const parties = (
    <div className="i-two">
      <div>
        {label('From')}
        {from}
      </div>
      <div>
        {label(TO[d.kind] ?? 'Bill to')}
        {to}
      </div>
    </div>
  );
  const table = (
    <div className="i-table">
      <div className="i-row i-head">
        <span>Description</span>
        <span>Qty</span>
        <span>Price</span>
        <span>Amount</span>
      </div>
      {d.lines.map(
        (l, i) =>
          (typing || l.text.trim() || l.price > 0) && (
            <div key={i} className="i-row" data-keep>
              <T k={`line.${i}.text`} v={l.text} hint="What is it for?" className="i-lines" />
              <T k={`line.${i}.qty`} v={l.qty ? n2(l.qty, Number.isInteger(l.qty) ? 0 : 2) : ''} hint="0" />
              <T k={`line.${i}.price`} v={l.price ? n2(l.price) : ''} hint="0.00" />
              <span>{n2(l.qty * l.price)}</span>
            </div>
          )
      )}
    </div>
  );
  const sums = (
    <div className="i-sums" data-keep>
      {d.tax > 0 && (
        <>
          <div>
            <span>Subtotal</span>
            <span>{n2(t.subtotal)}</span>
          </div>
          <div>
            <span>Tax {n2(d.tax, Number.isInteger(d.tax) ? 0 : 2)}%</span>
            <span>{n2(t.tax)}</span>
          </div>
        </>
      )}
      <div className="i-total">
        <span>{paid ? 'Paid' : 'Total'}</span>
        <span>
          {cur} {n2(t.total)}
        </span>
      </div>
    </div>
  );
  const plan = d.planOn && !paid && design.tier === 'pro' && t.total > 0 && (
    <div className="i-plan" data-keep>
      {label('How you pay')}
      <div>
        <span>Deposit, {d.deposit}%, to confirm</span>
        <span>{d.due ? showDate(d.due) : 'Now'}</span>
        <b>
          {cur} {n2(first)}
        </b>
      </div>
      <div>
        <span>Balance</span>
        <span>{d.balanceDue ? showDate(d.balanceDue) : 'Before you travel'}</span>
        <b>
          {cur} {n2(rest)}
        </b>
      </div>
    </div>
  );
  const notes = (typing || d.notes.trim()) && (
    <div className="i-notes" data-keep>
      {label('Notes')}
      <T k="notes" v={d.notes} hint="Bank details, terms" className="i-lines" />
    </div>
  );
  const qr = design.tier === 'pro' && d.qrPng && (
    <div className="i-qr" data-keep>
      <img src={d.qrPng} alt="" />
      <span>Scan to pay or reply</span>
    </div>
  );
  const marks = (d.signature || d.stamp) && (
    <div className="i-marks" data-keep>
      {d.signature && <img src={d.signature} alt="" />}
      {d.stamp && <img src={d.stamp} alt="" />}
    </div>
  );
  const thanks = (
    <div data-keep>
      <T k="thanks" v={d.thanks} hint="Thank you" className="i-thanks" />
    </div>
  );
  const foot = (
    <div className="i-foot">
      <div>
        {notes}
        {marks}
      </div>
      <div>
        {plan}
        {qr}
      </div>
    </div>
  );
  const paper = (body: ReactNode, every?: ReactNode, room?: number) => (
    <Paper design={design.id} accent={d.accent} every={every} onChange={onChange} foot={room} credit={design.tier === 'free'}>
      {body}
    </Paper>
  );

  switch (design.id) {
    case 'ledger':
      return paper(
        <>
          <header className="i-top">
            <div>{logo ?? <h1>{d.kind}</h1>}</div>
            <div>
              {logo && <h1>{d.kind}</h1>}
              {facts}
            </div>
          </header>
          {parties}
          {table}
          {sums}
          {foot}
          {thanks}
        </>
      );
    case 'note':
      return paper(
        <>
          <header className="i-top">
            <h1>{d.kind}</h1>
            {logo}
          </header>
          {facts}
          {parties}
          {table}
          {sums}
          {thanks}
          {foot}
        </>
      );
    case 'horizon':
      return paper(
        <>
          {d.photo ? <img className="i-photo" src={d.photo} alt="" /> : <div className="i-photo i-nophoto">{typing ? 'Add your photo on the left' : ''}</div>}
          <div className="i-pad">
            <header className="i-top">
              <h1>{d.kind}</h1>
              {logo}
            </header>
            {facts}
            {parties}
            {table}
            {sums}
            <div className="i-foot">
              <div>
                {notes}
                {marks}
                {thanks}
              </div>
              <div>
                {plan}
                {qr}
              </div>
            </div>
          </div>
        </>
      );
    case 'spine':
      return paper(
        <>
          <header className="i-top">
            {logo ?? <span />}
            {facts}
          </header>
          {parties}
          {table}
          {sums}
          {foot}
          {thanks}
        </>,
        <div className="i-spine">
          <span data-side>{d.kind}</span>
        </div>
      );
    case 'ticket':
      return paper(
        <>
          <section className="i-ticket">
            <div className="i-tmain">
              <header className="i-top">
                <h1>{d.kind}</h1>
                {logo}
              </header>
              {parties}
            </div>
            <div className="i-stub">
              {facts}
              <span className="i-label">{paid ? 'Paid' : 'To pay'}</span>
              <b>
                {cur} {n2(t.total)}
              </b>
              {d.qrPng && <img src={d.qrPng} alt="" />}
            </div>
          </section>
          {table}
          {sums}
          <div className="i-foot">
            <div>
              {notes}
              {marks}
            </div>
            <div>{plan}</div>
          </div>
          {thanks}
        </>
      );
    case 'headline':
      return paper(
        <>
          <header className="i-top">
            <h1>{d.kind}</h1>
            <span className="i-arrow" aria-hidden="true">
              &rarr;
            </span>
          </header>
          <div className="i-pills">
            <div className="i-pill">
              {label(TO[d.kind] ?? 'Bill to')}
              {to}
            </div>
            <div className="i-pill dark">{facts}</div>
          </div>
          {table}
          {sums}
          {foot}
          <div className="i-pill dark i-from">
            {logo && <span className="i-chip">{logo}</span>}
            {from}
            {thanks}
          </div>
        </>
      );
    case 'lodge':
      return paper(
        <>
          <header className="i-top">
            {logo}
            <h1>{d.kind}</h1>
          </header>
          {facts}
          {parties}
          {table}
          {sums}
          {foot}
          {thanks}
        </>,
        <div className="i-frame">
          <div />
        </div>,
        92
      );
    default:
      return paper(
        <>
          <header className="i-top">
            <h1>{d.kind}</h1>
            {facts}
          </header>
          {logo}
          {parties}
          {table}
          {sums}
          {foot}
          {thanks}
        </>
      );
  }
}

export const TODAY = () => new Date().toISOString().slice(0, 10);
export const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
export const blankInvoice = (): InvoiceDoc => ({
  design: 'plain', accent: DESIGNS[0].accents[0], kind: 'Invoice', number: '', date: TODAY(), due: inDays(14), currency: 'USD', from: '', to: '', lines: [{ text: '', qty: 1, price: 0 }], tax: 0, notes: '', thanks: 'Thank you', planOn: true, deposit: 30, balanceDue: '', qr: '', logo: '', photo: '', qrPng: '', signature: '', stamp: ''
});
// What the wall shows before a company has typed anything. Plainly a sample.
export const sampleInvoice = (design: Design, from: string, logo: string): InvoiceDoc => ({
  ...blankInvoice(), design: design.id, accent: design.accents[0], number: '2027-014', from: from || 'Sample Safaris\nArusha, Tanzania\nhello@example.com', logo, to: 'Anna Mueller\nHamburg, Germany', tax: 0,
  lines: [{ text: 'Six nights, full board, two adults', qty: 6, price: 640 }, { text: 'Park fees', qty: 2, price: 420 }, { text: 'Private vehicle and guide', qty: 6, price: 220 }],
  notes: 'Bank transfer to the account on our payment card.\nPlease write the invoice number.', balanceDue: inDays(60), photo: design.photo ? '/papers/plain.jpg' : ''
});
