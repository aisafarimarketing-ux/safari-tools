import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import QRCode from 'qrcode';
import { Field, save } from '../ui';
import { wifiCode } from '../extras';

export default function WifiQr() {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState('');
  const code = wifiCode(name, password, open);

  useEffect(() => {
    if (!code) return setQr('');
    QRCode.toDataURL(code, { width: 900, margin: 2, errorCorrectionLevel: 'M' }).then(setQr, () => setQr(''));
  }, [code]);

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Wi-Fi name, exactly as it shows on a phone" wide>
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </Field>
          {!open && (
            <Field label="Wi-Fi password" wide>
              <input value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" />
            </Field>
          )}
        </div>
        <label className="desk-check">
          <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} /> This Wi-Fi has no password
        </label>
        <p className="desk-note">The name and password stay on this device. They are only written into the picture.</p>
      </div>
      <div className="desk-out">
        <h2>Scan to join</h2>
        {qr ? (
          <>
            <img className="desk-qr" src={qr} alt={`QR code that joins the Wi-Fi ${name}`} />
            <p className="desk-note">Print it for the rooms, the bar or the dining tent. Test it with your own phone first.</p>
            <div className="desk-actions">
              <button className="press btn btn-ink" onClick={async () => save(await (await fetch(qr)).blob(), 'wifi-qr.png')}>
                <Icon icon="tabler:download" width={20} /> Download QR
              </button>
            </div>
          </>
        ) : (
          <p className="desk-note">{name.trim() ? 'Add the password, or tick the box if there is none.' : 'Type the Wi-Fi name. The code appears here.'}</p>
        )}
      </div>
    </div>
  );
}
