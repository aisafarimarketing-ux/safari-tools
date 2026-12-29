import { Change, T } from './Paper';
import { Label, Look, Skin, TODAY, blankLook, inDays, showDate } from './skin';
import { Line, totals } from '../pages/tools/desk/service';

export type InvoiceDoc = Look & {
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
  qrPng: string;
};
export const KINDS = ['Invoice', 'Proforma invoice', 'Quotation', 'Receipt', 'Purchase order', 'Credit note'];
const TO: Record<string, string> = { Receipt: 'Received from', 'Purchase order': 'Supplier', Quotation: 'Prepared for' };
const n2 = (n: number, digits = 2) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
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

export function InvoicePaper({ d, pro, onChange }: { d: InvoiceDoc; pro: boolean; onChange?: Change }) {
  const t = totals(d.lines, d.tax);
  const cur = d.currency;
  const [first, rest] = planOf(t.total, d.deposit);
  const paid = d.kind === 'Receipt';
  const typing = !!onChange;
  const plan = pro && d.planOn && !paid && t.total > 0 && (
    <div className="i-plan" data-keep>
      <Label>How you pay</Label>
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
  return (
    <Skin
      d={d}
      onChange={onChange}
      title={d.kind}
      words={d.kind}
      facts={[
        ['Number', <T k="number" v={d.number} hint="Number" />],
        ['Date', showDate(d.date)],
        [d.kind === 'Quotation' ? 'Valid until' : 'Due', paid ? '' : showDate(d.due)]
      ]}
      from={['From', <T k="from" v={d.from} hint="Your company, address, phone" className="i-lines" />]}
      to={[TO[d.kind] ?? 'Bill to', <T k="to" v={d.to} hint="Client name and address" className="i-lines" />]}
      main={
        <>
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
                    <span>
                      <T k={`line.${i}.text`} v={l.text} hint="What is it for?" className="i-lines" />
                    </span>
                    <span>
                      <T k={`line.${i}.qty`} v={l.qty ? n2(l.qty, Number.isInteger(l.qty) ? 0 : 2) : ''} hint="0" />
                    </span>
                    <span>
                      <T k={`line.${i}.price`} v={l.price ? n2(l.price) : ''} hint="0.00" />
                    </span>
                    <span>{n2(l.qty * l.price)}</span>
                  </div>
                )
            )}
          </div>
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
        </>
      }
      left={
        (typing || d.notes.trim()) && (
          <div data-keep>
            <Label>Notes</Label>
            <T k="notes" v={d.notes} hint="Bank details, terms" className="i-lines" />
          </div>
        )
      }
      right={
        <>
          {plan}
          {pro && d.qrPng && d.design !== 'ticket' && (
            <div className="i-qr" data-keep>
              <img src={d.qrPng} alt="" />
              <span>Scan to pay or reply</span>
            </div>
          )}
        </>
      }
      stub={
        <>
          <Label>{paid ? 'Paid' : 'To pay'}</Label>
          <b>
            {cur} {n2(t.total)}
          </b>
          {d.qrPng && <img src={d.qrPng} alt="" />}
        </>
      }
      thanks={
        <div data-keep>
          <T k="thanks" v={d.thanks} hint="Thank you" className="i-thanks" />
        </div>
      }
    />
  );
}

export const blankInvoice = (): InvoiceDoc => ({
  ...blankLook(), kind: 'Invoice', number: '', date: TODAY(), due: inDays(14), currency: 'USD', from: '', to: '', lines: [{ text: '', qty: 1, price: 0 }], tax: 0, notes: '', thanks: 'Thank you', planOn: true, deposit: 30, balanceDue: '', qr: '', qrPng: ''
});
export const sampleInvoice = (): InvoiceDoc => ({
  ...blankInvoice(), number: '2027-014', to: 'Anna Mueller\nHamburg, Germany', balanceDue: inDays(60),
  lines: [{ text: 'Six nights, full board, two adults', qty: 6, price: 640 }, { text: 'Park fees', qty: 2, price: 420 }, { text: 'Private vehicle and guide', qty: 6, price: 220 }],
  notes: 'Bank transfer to the account on our payment card.\nPlease write the invoice number.'
});
