import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { Field, canvasBlob, save } from '../ui';
import { company as saved } from '../../../../lib/company';

const isLink = (s: string) => /^https?:\/\/[^\s"'<>]+\.[^\s"'<>]+$/i.test(s.trim());

// A printable card: a line asking for the review, the QR, the company name. Drawn on a canvas so it downloads as one picture.
export default function ReviewQr() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState('');
  const [company, setCompany] = useState(() => saved().name);
  const [ask, setAsk] = useState('Enjoyed your safari?');
  const [ready, setReady] = useState(false);
  const ok = isLink(url);

  useEffect(() => {
    const c = canvas.current;
    if (!c || !ok) return setReady(false);
    let live = true;
    const qr = document.createElement('canvas');
    QRCode.toCanvas(qr, url.trim(), { width: 760, margin: 1, errorCorrectionLevel: 'M' }).then(() => {
      if (!live) return;
      c.width = 1000;
      c.height = 1400;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#111111';
      ctx.textAlign = 'center';
      // Shrink the headline until it fits the card.
      let size = 84;
      do ctx.font = `800 ${size}px Archivo, Arial, sans-serif`;
      while (ctx.measureText(ask).width > 880 && (size -= 4) > 36);
      ctx.fillText(ask, 500, 170);
      ctx.font = '500 44px "Albert Sans", Arial, sans-serif';
      ctx.fillText('Scan to leave us a review', 500, 250);
      ctx.drawImage(qr, 120, 330, 760, 760);
      if (company.trim()) {
        ctx.font = '700 48px "Albert Sans", Arial, sans-serif';
        ctx.fillText(company.trim().slice(0, 34), 500, 1220);
      }
      ctx.font = '500 36px "Albert Sans", Arial, sans-serif';
      ctx.fillStyle = '#4a463f';
      ctx.fillText('Thank you', 500, company.trim() ? 1300 : 1230);
      setReady(true);
    });
    return () => {
      live = false;
    };
  }, [url, company, ask, ok]);

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Your review link (Google, TripAdvisor, SafariBookings)" wide>
            <input value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" placeholder="https://" />
          </Field>
          <Field label="Company name">
            <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
          </Field>
          <Field label="The question on the card">
            <input value={ask} maxLength={40} onChange={(e) => setAsk(e.target.value)} />
          </Field>
        </div>
        <p className="desk-note">
          Open your own page on the review site, press “write a review”, and copy the address from the top of the browser. That is your link.
        </p>
      </div>
      <div className="desk-out">
        <h2>Your card</h2>
        <canvas ref={canvas} aria-label="Preview of the review card" className="desk-card" style={{ display: ok ? 'block' : 'none' }} />
        {ok ? (
          <div className="desk-actions">
            <button className="press btn btn-ink" disabled={!ready} onClick={async () => save(await canvasBlob(canvas.current!), 'review-card.png')}>
              <Icon icon="tabler:download" width={20} /> Download card
            </button>
          </div>
        ) : (
          <p className="desk-note">{url.trim() ? 'That is not a full web address. It must start with https://' : 'Paste your review link. The card appears here.'}</p>
        )}
      </div>
    </div>
  );
}
