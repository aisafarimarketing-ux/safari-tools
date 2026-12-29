import { useState } from 'react';
import { Field } from '../ui';
import { company } from '../../../../lib/company';
import { Editor, myAddress, useDraft, useQr } from '../../../../papers/Editor';
import { BANK, MOBILE, PayPaper, blankPay, samplePay } from '../../../../papers/guest';
import { designOf } from '../../../../papers/skin';

const fresh = () => ({ ...blankPay(), from: myAddress(), holder: company().name });

export default function PayCard() {
  const { d, put } = useDraft('desk.pay', fresh);
  // Ticked for these numbers only: change one digit, on the form or on the paper, and it has to be read again.
  const [read, setRead] = useState('');
  const numbers = [d.holder, d.account, d.swift, d.mobile, d.mobileName].join('|');
  useQr(d.qr, (qrPng) => put({ qrPng }));
  const some = !!(d.account.trim() || d.mobile.trim());
  const text = ([k, label]: (typeof BANK)[number]) => (
    <Field key={k} label={label} wide={k === 'account' || k === 'holder' || k === 'mobile' || k === 'mobileName'}>
      <input value={d[k]} autoComplete="off" maxLength={80} onChange={(e) => put({ [k]: e.target.value })} />
    </Field>
  );
  const check = (
    <label className="desk-check">
      <input type="checkbox" checked={some && read === numbers} disabled={!some} onChange={(e) => setRead(e.target.checked ? numbers : '')} />
      <span>I read the numbers again, digit by digit</span>
    </label>
  );
  const tabs = [
    {
      name: 'Bank',
      icon: 'tabler:building-bank',
      body: (
        <>
          <div className="desk-form">{BANK.map(text)}</div>
          {check}
        </>
      )
    },
    {
      name: 'Mobile',
      icon: 'tabler:device-mobile',
      body: (
        <>
          <div className="desk-form">
            {MOBILE.map(text)}
            {designOf(d.design).tier === 'pro' && (
              <Field label="QR code: payment page or WhatsApp link" wide>
                <input value={d.qr} onChange={(e) => put({ qr: e.target.value })} placeholder="https://wa.me/255712000111" />
              </Field>
            )}
          </div>
          {check}
        </>
      )
    },
    {
      name: 'Words',
      icon: 'tabler:message',
      body: (
        <div className="desk-form">
          <Field label="Reference the payer writes" wide>
            <input value={d.reference} onChange={(e) => put({ reference: e.target.value })} />
          </Field>
          <Field label="Note (optional)" wide>
            <textarea value={d.note} maxLength={400} onChange={(e) => put({ note: e.target.value })} />
          </Field>
          <Field label="Your company and contact" wide>
            <textarea value={d.from} onChange={(e) => put({ from: e.target.value })} />
          </Field>
        </div>
      )
    }
  ];
  return <Editor d={d} put={put} onType={(k, v) => put({ [k]: v })} render={(p) => <PayPaper {...p} />} sample={samplePay} fresh={fresh} name="How to pay us" who={d.bank || d.mobileName} ready={some && read === numbers} missing={some ? 'Read the numbers again and tick the box' : 'Add a bank account or mobile money'} tabs={tabs} />;
}
