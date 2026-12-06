import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { company, styleOf } from '../../../../lib/company';
import { Field, canvasBlob, save } from '../ui';

// The sign a driver holds at arrivals: the guest's name as big as the page allows, the company under it.
// A4 at 200 dpi. Print it, or show it full screen on a tablet.
export default function PickupSign() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const saved = company();
  const [guest, setGuest] = useState('');
  const [welcome, setWelcome] = useState('Welcome');
  const [name, setName] = useState(saved.name);
  const [tall, setTall] = useState(false);
  const style = styleOf(saved.style);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let live = true;
    (async () => {
      await Promise.all([document.fonts.load('900 100px Archivo'), document.fonts.load('600 60px "Albert Sans"')]).catch(() => null);
      if (!live) return;
      const W = tall ? 1654 : 2339;
      const H = tall ? 2339 : 1654;
      c.width = W;
      c.height = H;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = style.accent;
      ctx.fillRect(0, 0, W, 90);
      ctx.fillRect(0, H - 90, W, 90);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#4a463f';
      ctx.font = '600 110px "Albert Sans", Arial, sans-serif';
      ctx.fillText(welcome.slice(0, 30), W / 2, H * 0.24);
      // The name fills the width: on two lines if it is long, each as large as fits.
      const words = (guest.trim() || 'Guest name').split(/\s+/);
      const rows = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')];
      ctx.fillStyle = '#111111';
      let size = rows.length > 1 ? 330 : 420;
      const fits = () => rows.every((r) => ctx.measureText(r).width <= W - 240);
      do ctx.font = `900 ${size}px Archivo, Arial, sans-serif`;
      while (!fits() && (size -= 10) > 80);
      rows.forEach((r, i) => ctx.fillText(r, W / 2, H * 0.52 + (i - (rows.length - 1) / 2) * size * 1.1));
      ctx.fillStyle = style.accent;
      ctx.font = '700 90px "Albert Sans", Arial, sans-serif';
      ctx.fillText(name.slice(0, 40), W / 2, H * 0.82);
    })();
    return () => {
      live = false;
    };
  }, [guest, welcome, name, tall, style.accent]);

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Guest name on the sign" wide>
            <input value={guest} onChange={(e) => setGuest(e.target.value)} placeholder="Mueller Family" />
          </Field>
          <Field label="Line above the name">
            <input value={welcome} maxLength={30} onChange={(e) => setWelcome(e.target.value)} />
          </Field>
          <Field label="Your company">
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="organization" />
          </Field>
        </div>
        <div className="desk-seg" role="group" aria-label="Paper direction">
          <button aria-pressed={!tall} onClick={() => setTall(false)}>
            Wide
          </button>
          <button aria-pressed={tall} onClick={() => setTall(true)}>
            Tall
          </button>
        </div>
        <p className="desk-note">The colour comes from the look you chose in the Business Kit.</p>
      </div>
      <div className="desk-out">
        <h2>The sign</h2>
        <canvas ref={canvas} className="sign-stage" aria-label="Preview of the pickup sign" />
        <div className="desk-actions">
          <button className="press btn btn-ink" disabled={!guest.trim()} onClick={async () => save(await canvasBlob(canvas.current!), `pickup-sign-${guest.trim().replace(/\s+/g, '-').toLowerCase()}.png`)}>
            <Icon icon="tabler:download" width={20} /> Download to print
          </button>
          <button className="tactile desk-mini" onClick={() => canvas.current?.requestFullscreen?.()}>
            <Icon icon="tabler:maximize" width={18} /> Show full screen
          </button>
        </div>
      </div>
    </div>
  );
}
