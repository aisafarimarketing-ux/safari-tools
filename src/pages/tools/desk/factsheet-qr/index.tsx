import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { company as saved, styleOf } from '../../../../lib/company';
import { Field, canvasBlob, save } from '../ui';
import { drawQrCard } from '../qrcard';

const isLink = (s: string) => /^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(s.trim());
const KINDS = [
  { name: 'Fact sheet', title: 'Our fact sheet', sub: 'Scan to open it on your phone' },
  { name: 'Rates', title: 'Our rates', sub: 'Scan to open the rate sheet' },
  { name: 'Menu', title: 'Today’s menu', sub: 'Scan to read the menu' },
  { name: 'Brochure', title: 'Our brochure', sub: 'Scan to take it with you' }
];

// One code that opens a document the camp already has online: the fact sheet, rates, menu or brochure.
export default function FactsheetQr() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const profile = saved();
  const [url, setUrl] = useState('');
  const [company, setCompany] = useState(profile.name);
  const [title, setTitle] = useState(KINDS[0].title);
  const [sub, setSub] = useState(KINDS[0].sub);
  const [ready, setReady] = useState(false);
  const ok = isLink(url);

  useEffect(() => {
    if (!canvas.current || !ok) return setReady(false);
    let live = true;
    drawQrCard(canvas.current, { title, sub, url: url.trim(), company, style: styleOf(profile.style) }).then(
      () => live && setReady(true),
      () => live && setReady(false)
    );
    return () => {
      live = false;
    };
  }, [url, company, title, sub, ok, profile.style]);

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-actions" role="group" aria-label="What the code opens">
          {KINDS.map((k) => (
            <button
              key={k.name}
              className="tactile desk-mini"
              onClick={() => {
                setTitle(k.title);
                setSub(k.sub);
              }}
            >
              {k.name}
            </button>
          ))}
        </div>
        <div className="desk-form">
          <Field label="Link to the document (your website, Drive or Dropbox)" wide>
            <input value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" placeholder="https://" />
          </Field>
          <Field label="Words on the card">
            <input value={title} maxLength={36} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Line under it">
            <input value={sub} maxLength={44} onChange={(e) => setSub(e.target.value)} />
          </Field>
          <Field label="Camp or company name" wide>
            <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
          </Field>
        </div>
        <p className="desk-note">
          The document must already be online and open for anyone with the link. Update the file behind the link and the same card keeps working.
        </p>
      </div>
      <div className="desk-out">
        <h2>Your card</h2>
        <canvas ref={canvas} aria-label="Preview of the QR card" className="desk-card" style={{ display: ok ? 'block' : 'none' }} />
        {ok ? (
          <div className="desk-actions">
            <button className="press btn btn-ink" disabled={!ready} onClick={async () => save(await canvasBlob(canvas.current!), 'qr-card.png')}>
              <Icon icon="tabler:download" width={20} /> Download card
            </button>
          </div>
        ) : (
          <p className="desk-note">{url.trim() ? 'That is not a full web address. It must start with https://' : 'Paste the link. The card appears here.'}</p>
        )}
      </div>
    </div>
  );
}
