import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field } from '../ui';
import { totals } from '../service';
import { Editor, myAddress, useDraft, useQr } from '../../../../papers/Editor';
import { InvoicePaper, KINDS, apply, blankInvoice, sampleInvoice, toNumber } from '../../../../papers/invoice';
import { designOf } from '../../../../papers/skin';

const fresh = () => ({ ...blankInvoice(), from: myAddress() });

export default function Invoice() {
  const { d, setD, put } = useDraft('desk.invoice', fresh);
  useQr(d.qr, (qrPng) => put({ qrPng }));
  const type = (k: string, v: string) => setD((o) => apply(o, k, v));
  const pro = designOf(d.design).tier === 'pro';
  const tabs = [
    {
      name: 'Details',
      icon: 'tabler:users',
      body: (
        <div className="desk-form">
          <Field label="Document">
            <select value={d.kind} onChange={(e) => put({ kind: e.target.value })}>
              {KINDS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Field>
          <Field label="Number">
            <input value={d.number} onChange={(e) => put({ number: e.target.value })} placeholder="2027-014" />
          </Field>
          <Field label="Date">
            <input type="date" value={d.date} onChange={(e) => put({ date: e.target.value })} />
          </Field>
          <Field label={d.kind === 'Quotation' ? 'Valid until' : 'Due'}>
            <input type="date" value={d.due} onChange={(e) => put({ due: e.target.value })} />
          </Field>
          <Field label="To: client name and address" wide>
            <textarea value={d.to} onChange={(e) => put({ to: e.target.value })} />
          </Field>
          <Field label="From: your company" wide>
            <textarea value={d.from} onChange={(e) => put({ from: e.target.value })} />
          </Field>
        </div>
      )
    },
    {
      name: 'Lines',
      icon: 'tabler:list-details',
      body: (
        <>
          <div>
            {d.lines.map((l, i) => (
              <div key={i} className="ed-line">
                <input aria-label={`Line ${i + 1} description`} value={l.text} onChange={(e) => type(`line.${i}.text`, e.target.value)} placeholder="6 nights, 2 adults" />
                <NumberBox label={`Line ${i + 1} quantity`} value={l.qty} onChange={(v) => type(`line.${i}.qty`, v)} />
                <NumberBox label={`Line ${i + 1} price`} value={l.price} onChange={(v) => type(`line.${i}.price`, v)} placeholder="Price" />
                <button className="desk-x" type="button" aria-label={`Remove line ${i + 1}`} disabled={d.lines.length === 1} onClick={() => put({ lines: d.lines.filter((_, n) => n !== i) })}>
                  <Icon icon="tabler:x" width={20} />
                </button>
              </div>
            ))}
          </div>
          <button className="tactile desk-mini" type="button" onClick={() => put({ lines: [...d.lines, { text: '', qty: 1, price: 0 }] })}>
            <Icon icon="tabler:plus" width={18} /> Add a line
          </button>
          <div className="desk-form">
            <Field label="Currency">
              <select value={d.currency} onChange={(e) => put({ currency: e.target.value })}>
                {['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF', 'ZAR'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Tax %">
              <NumberBox value={d.tax} onChange={(v) => put({ tax: toNumber(v) })} placeholder="0" />
            </Field>
          </div>
        </>
      )
    },
    {
      name: 'Paying',
      icon: 'tabler:cash',
      body: (
        <>
          <div className="desk-form">
            <Field label="Notes: bank details, terms" wide>
              <textarea value={d.notes} onChange={(e) => put({ notes: e.target.value })} />
            </Field>
          </div>
          {pro ? (
            <>
              <label className="desk-check">
                <input type="checkbox" checked={d.planOn} onChange={(e) => put({ planOn: e.target.checked })} />
                <span>Show the deposit and the balance</span>
              </label>
              <div className="desk-form">
                {d.planOn && (
                  <>
                    <Field label="Deposit %">
                      <NumberBox value={d.deposit} onChange={(v) => put({ deposit: Math.min(100, toNumber(v)) })} />
                    </Field>
                    <Field label="Balance due">
                      <input type="date" value={d.balanceDue} onChange={(e) => put({ balanceDue: e.target.value })} />
                    </Field>
                  </>
                )}
                <Field label="QR code: payment page or WhatsApp link" wide>
                  <input value={d.qr} onChange={(e) => put({ qr: e.target.value })} placeholder="https://wa.me/255712000111" />
                </Field>
              </div>
            </>
          ) : (
            <p className="desk-note">The paid sets also show a deposit and balance plan, and a QR code to pay.</p>
          )}
        </>
      )
    }
  ];
  return <Editor d={d} put={put} onType={type} render={(p) => <InvoicePaper {...p} />} sample={sampleInvoice} fresh={fresh} name={`${d.kind} ${d.number || d.date}`} who={d.to} ready={totals(d.lines, d.tax).total > 0} missing="Add a line with a price" tabs={tabs} />;
}

// Keeps what the person is typing ("12." or "0.5") while the paper gets the number.
function NumberBox({ value, onChange, label, placeholder }: { value: number; onChange: (v: string) => void; label?: string; placeholder?: string }) {
  const [text, setText] = useState(value ? String(value) : '');
  useEffect(() => setText((t) => (toNumber(t) === value ? t : value ? String(value) : '')), [value]);
  return (
    <input
      aria-label={label}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value);
      }}
      inputMode="decimal"
      placeholder={placeholder}
    />
  );
}
