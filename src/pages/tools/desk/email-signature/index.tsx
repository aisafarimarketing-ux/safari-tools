import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field } from '../ui';
import { Sig, signatureHtml } from '../people';
import { markToolUsed } from '../../../../lib/safari';
import { throughDoor } from '../../../../lib/folder';

const empty: Sig = { name: '', title: '', company: '', phone: '', whatsapp: '', email: '', website: '', logo: '', colour: '#b53700' };
const KEY = 'desk.signature';

export default function EmailSignature() {
  // Remembered on this device only.
  const [s, setS] = useState<Sig>(() => {
    try {
      return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
      return empty;
    }
  });
  const [copied, setCopied] = useState('');
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(s));
    setCopied('');
  }, [s]);
  const set = (k: keyof Sig) => (e: { target: { value: string } }) => setS({ ...s, [k]: e.target.value });
  const html = useMemo(() => signatureHtml(s), [s]);
  const ready = s.name.trim().length > 0;

  // "Copy signature" puts the designed version on the clipboard, so pasting into Gmail keeps the look.
  const copy = async (rich: boolean) => {
    if (rich && typeof ClipboardItem !== 'undefined')
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([html], { type: 'text/plain' }) })]);
    else await navigator.clipboard.writeText(html);
    setCopied(rich ? 'rich' : 'html');
    markToolUsed();
  };

  return (
    <div className="desk-cols">
      <div className="desk-form">
        <Field label="Your name">
          <input value={s.name} onChange={set('name')} autoComplete="name" />
        </Field>
        <Field label="Job title">
          <input value={s.title} onChange={set('title')} autoComplete="organization-title" />
        </Field>
        <Field label="Company">
          <input value={s.company} onChange={set('company')} autoComplete="organization" />
        </Field>
        <Field label="Your colour">
          <input type="color" value={s.colour} onChange={set('colour')} />
        </Field>
        <Field label="Phone, with country code">
          <input value={s.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
        </Field>
        <Field label="WhatsApp">
          <input value={s.whatsapp} onChange={set('whatsapp')} inputMode="tel" />
        </Field>
        <Field label="Email">
          <input value={s.email} onChange={set('email')} inputMode="email" autoComplete="email" />
        </Field>
        <Field label="Website">
          <input value={s.website} onChange={set('website')} inputMode="url" autoComplete="url" />
        </Field>
        <Field label="Logo: web address of the picture (optional)" wide>
          <input value={s.logo} onChange={set('logo')} inputMode="url" placeholder="https://yoursite.com/logo.png" />
        </Field>
      </div>
      <div className="desk-out">
        <h2>Your signature</h2>
        {ready ? (
          <>
            <iframe className="desk-sig" title="Preview of the signature" sandbox="" srcDoc={`<body style="margin:16px;background:#ffffff">${html}</body>`} />
            <div className="desk-actions">
              <button className="press btn btn-ink" onClick={() => throughDoor(() => void copy(true))}>
                <Icon icon={copied === 'rich' ? 'tabler:check' : 'tabler:copy'} width={20} /> {copied === 'rich' ? 'Copied' : 'Copy signature'}
              </button>
              <button className="tactile desk-mini" onClick={() => throughDoor(() => void copy(false))}>
                {copied === 'html' ? 'Copied' : 'Copy the HTML'}
              </button>
            </div>
            <p className="desk-note">In Gmail: Settings, See all settings, Signature, then paste. In Outlook: Settings, Mail, Compose and reply, then paste.</p>
          </>
        ) : (
          <p className="desk-note">Type your name. The signature appears here.</p>
        )}
      </div>
    </div>
  );
}
