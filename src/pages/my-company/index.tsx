import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { Company, STYLES, company, saveCompany } from '../../lib/company';
import { joined, leave, marks, pass, saveMark } from '../../lib/folder';
import { Field, FileDrop } from '../tools/desk/ui';
import { logoData } from '../tools/desk/kit';

// The company folder: what every paper fills itself with. It lives in this browser and can be emptied with one button.
export default function MyCompany() {
  const [c, setC] = useState<Company>(company);
  const [m, setM] = useState(marks);
  const [note, setNote] = useState('');
  const [sure, setSure] = useState(false);
  const put = (patch: Partial<Company>) => {
    const next = { ...c, ...patch };
    setC(next);
    saveCompany(next);
    setNote('Saved on this device');
  };
  const text = (k: keyof Company, label: string, more: Record<string, string> = {}) => (
    <Field label={label}>
      <input value={c[k]} onChange={(e) => put({ [k]: e.target.value })} {...more} />
    </Field>
  );
  const drop = (k: 'signature' | 'stamp') => {
    saveMark(k, '');
    setM({ ...m, [k]: '' });
  };
  return (
    <div className="mc">
      <Helmet>
        <title>My company | Safari Tech Lab free tools</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <header className="ft-head">
        <h1>
          My <mark>company</mark>
        </h1>
        <p>Fill this in once. Invoices, vouchers, forms and cards use it. Everything on this page stays on this device.</p>
      </header>
      <div className="desk">
        <div className="desk-form">
          {text('name', 'Company name', { autoComplete: 'organization' })}
          {text('person', 'Your name', { autoComplete: 'name' })}
          {text('title', 'Your job')}
          {text('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
          {text('whatsapp', 'WhatsApp', { type: 'tel' })}
          {text('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {text('website', 'Website')}
          {text('address', 'Address')}
        </div>
        <section className="mc-marks" aria-label="Logo, signature and stamp">
          <div>
            <h2>Logo</h2>
            <div className="mc-box">{c.logo ? <img src={c.logo} alt="Your logo" /> : <span>None yet</span>}</div>
            <FileDrop accept={['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']} label={c.logo ? 'Change' : 'Add your logo'} onFiles={(f) => logoData(f[0]).then((logo) => put({ logo }), (e: Error) => setNote(e.message))} />
          </div>
          {(['signature', 'stamp'] as const).map((k) => (
            <div key={k}>
              <h2>{k === 'signature' ? 'Signature' : 'Stamp'}</h2>
              <div className="mc-box">{m[k] ? <img src={m[k]} alt={`Your ${k}`} /> : <span>None yet</span>}</div>
              <div className="desk-actions">
                <Link className="press btn btn-yellow" to={`/desk/signature-stamp${k === 'stamp' ? '?make=stamp' : ''}`}>
                  {m[k] ? 'Change' : `Make your ${k}`}
                </Link>
                {m[k] && (
                  <button className="tactile desk-mini" type="button" onClick={() => drop(k)}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
        <fieldset className="mc-look">
          <legend>The look of your papers</legend>
          <div className="kit-styles">
            {STYLES.map((s) => (
              <button key={s.id} type="button" className={`kit-style${c.style === s.id ? ' on' : ''}`} aria-pressed={c.style === s.id} onClick={() => put({ style: s.id })}>
                <span style={{ background: s.accent }} /> {s.name}
              </button>
            ))}
          </div>
        </fieldset>
        <p role="status" className="desk-note">
          {note}
        </p>
        <section className="mc-leave">
          <h2>Delete my details</h2>
          <p>
            This empties this page{joined() && pass().email ? `, and deletes the company name, email and WhatsApp number you gave us (${pass().email})` : ''}. It cannot be undone.
          </p>
          {sure ? (
            <div className="desk-actions">
              <button
                className="press btn btn-ink"
                type="button"
                onClick={async () => {
                  const ok = await leave();
                  setSure(false);
                  if (!ok) return setNote('We could not reach our server, so nothing was deleted. Please try again.');
                  setC(company());
                  setM(marks());
                  setNote('Deleted.');
                }}
              >
                Yes, delete everything
              </button>
              <button className="tactile desk-mini" type="button" onClick={() => setSure(false)}>
                Keep it
              </button>
            </div>
          ) : (
            <button className="press btn" type="button" onClick={() => setSure(true)}>
              <Icon icon="tabler:trash" width={20} /> Delete my details
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
