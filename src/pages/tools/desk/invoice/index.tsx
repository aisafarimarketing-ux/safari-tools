import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { Field, FileDrop, loadImage, num, save } from '../ui';
import { totals } from '../service';
import { MarkPicker, Marked, noMarks } from '../marks';
import { logoData } from '../kit';
import { company, contactLines } from '../../../../lib/company';
import { marks } from '../../../../lib/folder';
import { useIdeas } from '../../../../lib/ideas';
import { Fit, H, W } from '../../../../papers/Paper';
import { DESIGNS, InvoiceDoc, InvoicePaper, KINDS, apply, blankInvoice, designOf, sampleInvoice, toNumber } from '../../../../papers/invoice';

const KEY = 'desk.invoice';
const LIVE = location.hostname === 'safaritechlab.com';
const mine = () => [company().name, ...contactLines(company())].filter(Boolean).join('\n');

export default function Invoice() {
  const [query, setQuery] = useSearchParams();
  // The draft is kept on this device, without the pictures, so a closed tab does not lose the typing.
  const [d, setD] = useState<InvoiceDoc>(() => {
    const base = { ...blankInvoice(), from: mine() };
    let kept = {};
    try {
      kept = JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch {
      /* nothing kept */
    }
    const doc = { ...base, ...kept, logo: company().logo };
    const wanted = DESIGNS.find((x) => x.id === query.get('design'));
    return wanted && wanted.id !== doc.design ? { ...doc, design: wanted.id, accent: wanted.accents[0] } : doc;
  });
  const [marked, setMarked] = useState<Marked>(noMarks);
  const [show, setShow] = useState<'form' | 'paper'>(query.get('design') ? 'paper' : 'form');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const out = useRef<HTMLDivElement>(null);
  const design = designOf(d.design);
  const pro = design.tier === 'pro';
  const t = totals(d.lines, d.tax);
  const { open, mine: voted, vote } = useIdeas();
  const put = (p: Partial<InvoiceDoc>) => setD((o) => ({ ...o, ...p }));
  const type = (k: string, v: string) => setD((o) => apply(o, k, v));

  useEffect(() => {
    try {
      const { logo: _l, photo: _p, qrPng: _q, signature: _s, stamp: _t, ...words } = d;
      localStorage.setItem(KEY, JSON.stringify(words));
    } catch {
      /* private window: the draft lasts as long as the tab */
    }
  }, [d]);
  useEffect(() => {
    let live = true;
    const text = d.qr.trim();
    (text ? QRCode.toDataURL(text, { width: 400, margin: 1 }) : Promise.resolve('')).then((qrPng) => live && put({ qrPng }), () => live && put({ qrPng: '' }));
    return () => {
      live = false;
    };
  }, [d.qr]);
  const paper = useMemo(() => ({ ...d, signature: marked.signature ? marks().signature : '', stamp: marked.stamp ? marks().stamp : '' }), [d, marked]);
  const small = useMemo(() => DESIGNS.map((x) => sampleInvoice(x, '', '')), []);

  const pick = (id: string) => {
    const x = designOf(id);
    put({ design: id, accent: x.accents[0] });
    setQuery({ design: id }, { replace: true });
  };
  const photo = async (f: File) => {
    try {
      const i = await loadImage(f);
      const s = Math.min(1, 2000 / Math.max(i.naturalWidth, i.naturalHeight));
      const c = document.createElement('canvas');
      c.width = i.naturalWidth * s;
      c.height = i.naturalHeight * s;
      c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height);
      put({ photo: c.toDataURL('image/jpeg', 0.88) });
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const download = async () => {
    setError('');
    setBusy(true);
    try {
      const { paperPdf } = await import('../../../../papers/pdf');
      save(await paperPdf(out.current!.querySelector<HTMLElement>('.pp')!, `${d.kind} ${d.number}`.trim()), `${d.kind.toLowerCase().replace(/ /g, '-')}-${d.number || d.date}.pdf`.replace(/[\\/:*?"<>|]/g, '-'));
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
    setBusy(false);
  };

  return (
    <div className="ed" data-show={show}>
      <div className="desk-seg ed-tabs" role="group" aria-label="What do you want to see?">
        <button type="button" aria-pressed={show === 'form'} onClick={() => setShow('form')}>
          Fill in
        </button>
        <button type="button" aria-pressed={show === 'paper'} onClick={() => setShow('paper')}>
          See the paper
        </button>
      </div>

      <div className="ed-side">
        <section>
          <h2>Design</h2>
          <div className="ed-designs">
            {DESIGNS.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={x.id === d.design} aria-label={`${x.name}, ${x.tier === 'pro' ? 'paid' : 'free'}`} title={x.name} onClick={() => pick(x.id)}>
                <Fit onePage>
                  <InvoicePaper d={small[i]} />
                </Fit>
                {x.tier === 'pro' && <span className="tier pro">Paid</span>}
              </button>
            ))}
          </div>
        </section>
        <div className="ed-swatches" role="group" aria-label="Colour">
          {design.accents.map((c, i) => (
            <button key={c} type="button" style={{ background: c }} aria-pressed={d.accent === c} aria-label={`Colour ${i + 1}`} onClick={() => put({ accent: c })} />
          ))}
        </div>
        {design.photo && <FileDrop accept={['image/jpeg', 'image/png', 'image/webp']} label={d.photo ? 'Change the photo' : 'Add your photo'} onFiles={(f) => photo(f[0])} />}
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
          <Field label="From: your company, address, contacts" wide>
            <textarea value={d.from} onChange={(e) => put({ from: e.target.value })} />
          </Field>
          <Field label="To: client name and address" wide>
            <textarea value={d.to} onChange={(e) => put({ to: e.target.value })} />
          </Field>
        </div>
        <section>
          <h2>What is it for?</h2>
          {d.lines.map((l, i) => (
            <div key={i} className="ed-line">
              <input aria-label={`Line ${i + 1} description`} value={l.text} onChange={(e) => type(`line.${i}.text`, e.target.value)} placeholder="6 nights, 2 adults" />
              <input aria-label={`Line ${i + 1} quantity`} value={l.qty || ''} onChange={(e) => type(`line.${i}.qty`, e.target.value)} inputMode="decimal" />
              <input aria-label={`Line ${i + 1} price`} value={l.price || ''} onChange={(e) => type(`line.${i}.price`, e.target.value)} inputMode="decimal" placeholder="Price" />
              <button className="desk-x" type="button" aria-label={`Remove line ${i + 1}`} disabled={d.lines.length === 1} onClick={() => put({ lines: d.lines.filter((_, n) => n !== i) })}>
                <Icon icon="tabler:x" width={20} />
              </button>
            </div>
          ))}
          <button className="tactile desk-mini" type="button" onClick={() => put({ lines: [...d.lines, { text: '', qty: 1, price: 0 }] })}>
            <Icon icon="tabler:plus" width={18} /> Add a line
          </button>
        </section>
        <div className="desk-form">
          <Field label="Currency">
            <select value={d.currency} onChange={(e) => put({ currency: e.target.value })}>
              {['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF', 'ZAR'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Tax %">
            <input value={d.tax || ''} onChange={(e) => put({ tax: toNumber(e.target.value) })} inputMode="decimal" placeholder="0" />
          </Field>
          <Field label="Notes: bank details, terms" wide>
            <textarea value={d.notes} onChange={(e) => put({ notes: e.target.value })} />
          </Field>
        </div>
        {pro && (
          <section>
            <h2>In the paid designs</h2>
            <label className="desk-check">
              <input type="checkbox" checked={d.planOn} onChange={(e) => put({ planOn: e.target.checked })} />
              <span>Show how to pay: deposit, then balance</span>
            </label>
            <div className="desk-form">
              {d.planOn && (
                <>
                  <Field label="Deposit %">
                    <input value={d.deposit || ''} onChange={(e) => put({ deposit: Math.min(100, toNumber(e.target.value)) })} inputMode="decimal" />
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
          </section>
        )}
        <FileDrop accept={['image/png', 'image/jpeg', 'image/webp']} label={d.logo ? 'Change logo' : 'Add your logo'} onFiles={(f) => logoData(f[0]).then((logo) => put({ logo }), (e: Error) => setError(e.message))} />
        <MarkPicker on={marked} setOn={setMarked} />
      </div>

      <div className="ed-paper">
        <div className="ed-bar">
          <p>Click any words on the paper to change them.</p>
          {(!pro || !LIVE) && (
            <button className="press btn btn-yellow" type="button" disabled={t.total <= 0 || busy} onClick={download}>
              <Icon icon="tabler:download" width={20} /> {busy ? 'Making it' : 'Download PDF'}
            </button>
          )}
        </div>
        {error && (
          <p className="desk-error" role="alert">
            {error}
          </p>
        )}
        {pro && (
          <div className="ed-pro">
            <p>
              <b>{design.name} is a paid design, opening soon.</b> Fill it in and see it with your own details today. It adds the payment plan, the QR code, and no Safari Tech Lab line at the foot.
            </p>
            <button className="press btn" type="button" disabled={!open || voted.includes('pro-papers')} onClick={() => vote('pro-papers')}>
              {voted.includes('pro-papers') ? 'Thank you, counted' : 'I would use this'}
            </button>
          </div>
        )}
        <Fit>
          <InvoicePaper d={paper} onChange={type} />
        </Fit>
        <p className="desk-note">
          {num(t.total)} {d.currency}. {t.total <= 0 ? 'Add a price to download it.' : 'What you see is what downloads.'}
        </p>
      </div>

      <div ref={out} className="ed-off" aria-hidden="true" style={{ width: W, minHeight: H }}>
        <InvoicePaper d={paper} />
      </div>
    </div>
  );
}
