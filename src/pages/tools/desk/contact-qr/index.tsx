import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { Field, save } from '../ui';
import { vcard } from '../service';

const empty = {
  first: '',
  last: '',
  title: '',
  company: '',
  phone: '',
  whatsapp: '',
  email: '',
  website: ''
};
const KEY = 'desk.contact';

export default function ContactQr() {
  // Remembered on this device only, so the card is ready next time.
  const [c, setC] = useState<typeof empty>(() => {
    try {
      return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
      return empty;
    }
  });
  const [qr, setQr] = useState('');
  const ready =
    (c.first.trim() || c.last.trim()) && (c.phone.trim() || c.email.trim());
  const card = vcard(c);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(c));
    if (!ready) return setQr('');
    QRCode.toDataURL(card, {
      width: 720,
      margin: 2,
      errorCorrectionLevel: 'M'
    }).then(setQr, () => setQr(''));
  }, [card, ready, c]);

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) =>
    setC({ ...c, [k]: e.target.value });
  const file =
    `${c.first} ${c.last}`.trim().replace(/\s+/g, '-').toLowerCase() ||
    'contact';

  return (
    <div className="desk-cols">
      <div className="desk-form">
        <Field label="First name">
          <input
            value={c.first}
            onChange={set('first')}
            autoComplete="given-name"
          />
        </Field>
        <Field label="Last name">
          <input
            value={c.last}
            onChange={set('last')}
            autoComplete="family-name"
          />
        </Field>
        <Field label="Job title">
          <input
            value={c.title}
            onChange={set('title')}
            autoComplete="organization-title"
          />
        </Field>
        <Field label="Company">
          <input
            value={c.company}
            onChange={set('company')}
            autoComplete="organization"
          />
        </Field>
        <Field label="Phone, with country code">
          <input
            value={c.phone}
            onChange={set('phone')}
            inputMode="tel"
            placeholder="+255 712 000 000"
            autoComplete="tel"
          />
        </Field>
        <Field label="WhatsApp, if different">
          <input
            value={c.whatsapp}
            onChange={set('whatsapp')}
            inputMode="tel"
          />
        </Field>
        <Field label="Email">
          <input
            value={c.email}
            onChange={set('email')}
            inputMode="email"
            autoComplete="email"
          />
        </Field>
        <Field label="Website">
          <input
            value={c.website}
            onChange={set('website')}
            inputMode="url"
            autoComplete="url"
          />
        </Field>
      </div>
      <div className="desk-out">
        <h2>Your card</h2>
        {qr ? (
          <>
            <img className="desk-qr" src={qr} alt="QR code of your contact" />
            <p className="desk-note">
              Point a phone camera at it. The phone offers to save you as a
              contact.
            </p>
            <div className="desk-actions">
              <button
                className="press btn btn-ink"
                onClick={async () =>
                  save(await (await fetch(qr)).blob(), `${file}-qr.png`)
                }
              >
                <Icon icon="tabler:download" width={20} /> Download QR
              </button>
              <button
                className="tactile desk-mini"
                onClick={() =>
                  save(new Blob([card], { type: 'text/vcard' }), `${file}.vcf`)
                }
              >
                Contact file (.vcf)
              </button>
            </div>
          </>
        ) : (
          <p className="desk-note">
            Add a name and a phone or email. The QR appears here.
          </p>
        )}
      </div>
    </div>
  );
}
