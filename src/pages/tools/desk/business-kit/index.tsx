import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { Company, STYLES, company, saveCompany } from '../../../../lib/company';
import { Field, FileDrop, save } from '../ui';
import { KIT, buildKit, drawCard, logoData } from '../kit';

// Type the company's details once. They are remembered on this device, fill the other desk tools,
// and make a folder of ready assets in one download.
export default function BusinessKit() {
  const card = useRef<HTMLCanvasElement>(null);
  const [c, setC] = useState<Company>(company);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof Company) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });
  const ready = c.name.trim().length > 1 && (c.phone.trim() || c.email.trim());

  useEffect(() => {
    saveCompany(c);
    setDone(false);
    if (card.current && ready) drawCard(card.current, c).catch(() => null);
  }, [c, ready]);

  const make = async () => {
    setBusy(true);
    setError('');
    try {
      save(await buildKit(c), `${c.name.trim().replace(/\s+/g, '-').toLowerCase()}-business-kit.zip`);
      setDone(true);
    } catch (e) {
      setError((e as Error).message || 'The kit could not be made. Try again without the logo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Company name" wide>
            <input value={c.name} onChange={set('name')} autoComplete="organization" />
          </Field>
          <Field label="Your name">
            <input value={c.person} onChange={set('person')} autoComplete="name" />
          </Field>
          <Field label="Job title">
            <input value={c.title} onChange={set('title')} autoComplete="organization-title" />
          </Field>
          <Field label="Phone, with country code">
            <input value={c.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
          </Field>
          <Field label="WhatsApp, if different">
            <input value={c.whatsapp} onChange={set('whatsapp')} inputMode="tel" />
          </Field>
          <Field label="Email">
            <input value={c.email} onChange={set('email')} inputMode="email" autoComplete="email" />
          </Field>
          <Field label="Website">
            <input value={c.website} onChange={set('website')} inputMode="url" autoComplete="url" />
          </Field>
          <Field label="Address: town and country" wide>
            <input value={c.address} onChange={set('address')} autoComplete="street-address" />
          </Field>
        </div>
        <div className="kit-styles" role="group" aria-label="Look">
          {STYLES.map((s) => (
            <button key={s.id} className={`kit-style${c.style === s.id ? ' on' : ''}`} aria-pressed={c.style === s.id} onClick={() => setC({ ...c, style: s.id })}>
              <span style={{ background: s.accent }} />
              {s.name}
            </button>
          ))}
        </div>
        <FileDrop
          accept={['image/png', 'image/jpeg', 'image/webp']}
          label={c.logo ? 'Change logo' : 'Add your logo'}
          onFiles={async (f) => {
            try {
              setC({ ...c, logo: await logoData(f[0]) });
            } catch (e) {
              setError((e as Error).message);
            }
          }}
        />
        <p className="desk-note">Your details stay in this browser. They also fill in the card, signature, voucher, rooming list and form tools.</p>
      </div>
      <div className="desk-out">
        <h2>Your kit: {KIT.length} ready pieces</h2>
        {ready ? <canvas ref={card} className="kit-card" aria-label="Preview of your business card" /> : <p className="desk-note">Add the company name and a phone or email. Your card appears here.</p>}
        <ul className="kit-list">
          {KIT.map((k) => (
            <li key={k}>
              <Icon icon="tabler:check" width={18} /> {k}
            </li>
          ))}
        </ul>
        {error && <p className="desk-error">{error}</p>}
        <div className="desk-actions">
          <button className="press btn btn-ink" disabled={!ready || busy} onClick={make}>
            <Icon icon="tabler:download" width={20} /> {busy ? 'Making your kit' : 'Download my kit'}
          </button>
        </div>
        {done && <p className="desk-note">Your kit is in your downloads. Well done: your company now looks the same on every document.</p>}
      </div>
    </div>
  );
}
