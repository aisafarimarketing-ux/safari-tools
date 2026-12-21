import { useState } from 'react';
import { Icon } from '@iconify/react';
import { createWorker } from 'tesseract.js';
import { Field, FileDrop, save } from '../ui';
import { vcard } from '../service';
import { Card, parseCard } from '../people';

const empty: Card = { first: '', last: '', title: '', company: '', phone: '', whatsapp: '', email: '', website: '' };

// The photo is read on this device (Tesseract). Only the reading engine and its English word list are fetched.
export default function CardScanner() {
  const [c, setC] = useState<Card | null>(null);
  const [raw, setRaw] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof Card) => (e: { target: { value: string } }) => c && setC({ ...c, [k]: e.target.value });

  const read = async (f: File) => {
    setBusy(true);
    setError('');
    setC(null);
    const url = URL.createObjectURL(f);
    try {
      const worker = await createWorker('eng');
      const { data } = await worker.recognize(url);
      await worker.terminate();
      setRaw(data.text);
      setC({ ...empty, ...parseCard(data.text) });
      if (!data.text.trim()) setError('No text was found. Take the photo closer, flat and in good light.');
    } catch {
      setError('The card could not be read. Check your connection and try again with a clearer photo.');
    } finally {
      URL.revokeObjectURL(url);
      setBusy(false);
    }
  };

  const file = c ? `${c.first} ${c.last}`.trim().replace(/\s+/g, '-').toLowerCase() || 'contact' : 'contact';

  return (
    <div className="desk">
      <FileDrop accept={['image/*']} label="Choose a photo of the card" onFiles={(f) => read(f[0])} />
      {busy && <p className="desk-note">Reading the card. The first time takes longer.</p>}
      {error && <p className="desk-error">{error}</p>}
      {c && (
        <div className="desk-cols">
          <div className="desk">
            <div className="desk-form">
              <Field label="First name">
                <input value={c.first} onChange={set('first')} />
              </Field>
              <Field label="Last name">
                <input value={c.last} onChange={set('last')} />
              </Field>
              <Field label="Job title">
                <input value={c.title} onChange={set('title')} />
              </Field>
              <Field label="Company">
                <input value={c.company} onChange={set('company')} />
              </Field>
              <Field label="Phone">
                <input value={c.phone} onChange={set('phone')} inputMode="tel" />
              </Field>
              <Field label="Email">
                <input value={c.email} onChange={set('email')} inputMode="email" />
              </Field>
              <Field label="Website" wide>
                <input value={c.website} onChange={set('website')} inputMode="url" />
              </Field>
            </div>
            <p className="desk-note">The reader makes mistakes. Check each field against the card before you save.</p>
            <div className="desk-actions">
              <button className="press btn btn-ink" disabled={!(c.first || c.last || c.company)} onClick={() => save(new Blob([vcard(c)], { type: 'text/vcard' }), `${file}.vcf`)}>
                <Icon icon="tabler:download" width={20} /> Save as contact
              </button>
            </div>
          </div>
          <div className="desk-out">
            <h2>What was read</h2>
            <pre className="desk-raw">{raw.trim() || '-'}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
