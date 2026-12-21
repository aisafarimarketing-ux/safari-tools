import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { Field, save } from '../ui';
import { whatsappLink } from '../service';
import { markToolUsed } from '../../../../lib/safari';

export default function WhatsappLink() {
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const link = whatsappLink(phone, message);

  useEffect(() => {
    setCopied(false);
    if (!link) return setQr('');
    QRCode.toDataURL(link, { width: 720, margin: 2 }).then(setQr, () =>
      setQr('')
    );
  }, [link]);

  return (
    <div className="desk-cols">
      <div className="desk-form">
        <Field label="Your WhatsApp number, with country code" wide>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            placeholder="+254 712 000 000"
          />
        </Field>
        <Field label="First message the guest sends (optional)" wide>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hello, I would like to ask about a safari."
          />
        </Field>
      </div>
      <div className="desk-out">
        <h2>Your link</h2>
        {link ? (
          <>
            <a
              className="desk-link"
              href={link}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link}
            </a>
            <div className="desk-actions">
              <button
                className="press btn btn-ink"
                onClick={async () => {
                  await navigator.clipboard.writeText(link);
                  setCopied(true);
                  markToolUsed();
                }}
              >
                <Icon
                  icon={copied ? 'tabler:check' : 'tabler:copy'}
                  width={20}
                />{' '}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              {qr && (
                <button
                  className="tactile desk-mini"
                  onClick={async () =>
                    save(await (await fetch(qr)).blob(), 'whatsapp-qr.png')
                  }
                >
                  Download QR
                </button>
              )}
            </div>
            {qr && (
              <img
                className="desk-qr"
                src={qr}
                alt="QR code that opens the WhatsApp chat"
              />
            )}
          </>
        ) : (
          <p className="desk-note">
            Type your number. The link and its QR appear here.
          </p>
        )}
      </div>
    </div>
  );
}
