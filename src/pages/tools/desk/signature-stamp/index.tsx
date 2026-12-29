import { PointerEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { Field, FileDrop, save } from '../ui';
import { company } from '../../../../lib/company';
import { saveMark, throughDoor } from '../../../../lib/folder';
import { markToolUsed } from '../../../../lib/safari';
import { INKS, StampText, drawStamp, fromPhoto, png, trim } from './draw';

function Keep({ kind, make, ready }: { kind: 'signature' | 'stamp'; make: () => string; ready: boolean }) {
  const [mine, setMine] = useState(false);
  const [note, setNote] = useState('');
  const keep = () =>
    throughDoor(() => {
      setNote(saveMark(kind, make()) ? 'Saved on this device. Your invoices, vouchers and contracts can use it now.' : 'This browser would not keep it. Download it instead.');
      markToolUsed();
    });
  return (
    <>
      <label className="desk-check">
        <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />
        <span>{kind === 'signature' ? 'This is my own signature' : 'This is my own company’s stamp'}</span>
      </label>
      <div className="desk-actions">
        <button className="press btn btn-yellow" type="button" disabled={!ready || !mine} onClick={keep}>
          <Icon icon="tabler:folder-heart" width={20} /> Save to My company
        </button>
        <button className="tactile desk-mini" type="button" disabled={!ready || !mine} onClick={async () => save(await png(make()), `my-${kind}.png`)}>
          <Icon icon="tabler:download" width={18} /> Download PNG
        </button>
      </div>
      <p className="desk-note" role="status">
        {note || 'It stays on this device. We never receive it.'} {note && <Link to="/my-company">See My company</Link>}
      </p>
    </>
  );
}

function Signature() {
  const pad = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const [photo, setPhoto] = useState('');
  const [ink, setInk] = useState(INKS[0].hex);
  const [drawn, setDrawn] = useState(false);
  const [error, setError] = useState('');
  const at = (e: PointerEvent): [number, number] => {
    const b = pad.current!.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * pad.current!.width, ((e.clientY - b.top) / b.height) * pad.current!.height];
  };
  const line = (e: PointerEvent) => {
    if (!last.current) return;
    const ctx = pad.current!.getContext('2d')!;
    const p = at(e);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(...last.current);
    ctx.lineTo(...p);
    ctx.stroke();
    last.current = p;
    setDrawn(true);
  };
  // The pad has the shape it has on this screen, so a signature drawn on a phone is not stretched.
  useEffect(() => {
    const c = pad.current;
    if (!c) return;
    c.width = c.clientWidth * 2;
    c.height = c.clientHeight * 2;
  }, [photo]);
  const clear = () => {
    pad.current?.getContext('2d')!.clearRect(0, 0, pad.current.width, pad.current.height);
    setDrawn(false);
    setPhoto('');
  };
  return (
    <div className="desk">
      {photo ? (
        <div className="mc-box">
          <img src={photo} alt="Your signature" />
        </div>
      ) : (
        <canvas
          ref={pad}
          className="sg-pad"
          role="img"
          aria-label="Sign here with a finger, pen or mouse"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            last.current = at(e);
            line(e);
          }}
          onPointerMove={line}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
        />
      )}
      <div className="desk-actions">
        {!photo && (
          <div className="desk-seg" role="group" aria-label="Ink">
            {INKS.slice(0, 2).map((i) => (
              <button key={i.hex} type="button" aria-pressed={ink === i.hex} onClick={() => setInk(i.hex)}>
                {i.name}
              </button>
            ))}
          </div>
        )}
        <button className="tactile desk-mini" type="button" onClick={clear}>
          Start again
        </button>
      </div>
      <FileDrop
        accept={['image/png', 'image/jpeg', 'image/webp']}
        label="Use a photo of it"
        onFiles={(f) => {
          setError('');
          fromPhoto(f[0]).then(setPhoto, (e: Error) => setError(e.message));
        }}
      />
      {error && <p className="desk-error">{error}</p>}
      <Keep kind="signature" ready={drawn || !!photo} make={() => photo || trim(pad.current!)!.toDataURL('image/png')} />
    </div>
  );
}

function Stamp() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [t, setT] = useState<StampText>({ name: company().name, line: '', middle: '', shape: 'round', ink: INKS[0].hex });
  useEffect(() => void drawStamp(canvas.current!, t), [t]);
  const set = (k: 'name' | 'line' | 'middle') => (e: { target: { value: string } }) => setT({ ...t, [k]: e.target.value });
  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Company name" wide>
            <input value={t.name} onChange={set('name')} maxLength={44} />
          </Field>
          <Field label="Town or P.O. Box">
            <input value={t.line} onChange={set('line')} maxLength={34} placeholder="P.O. Box 000 Arusha" />
          </Field>
          <Field label="In the middle">
            <input value={t.middle} onChange={set('middle')} maxLength={18} placeholder="RECEIVED" />
          </Field>
        </div>
        <div className="desk-actions">
          <div className="desk-seg" role="group" aria-label="Shape">
            {(['round', 'box'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={t.shape === s} onClick={() => setT({ ...t, shape: s })}>
                {s === 'round' ? 'Round' : 'Box'}
              </button>
            ))}
          </div>
          <div className="desk-seg" role="group" aria-label="Ink">
            {INKS.map((i) => (
              <button key={i.hex} type="button" aria-pressed={t.ink === i.hex} onClick={() => setT({ ...t, ink: i.hex })}>
                {i.name}
              </button>
            ))}
          </div>
        </div>
        <p className="desk-note">Make only your own company’s stamp. Government, bank and other official stamps are not allowed.</p>
      </div>
      <div className="desk">
        <canvas ref={canvas} className="sg-stamp" role="img" aria-label="Your stamp" />
        <Keep kind="stamp" ready={t.name.trim().length > 1} make={() => canvas.current!.toDataURL('image/png')} />
      </div>
    </div>
  );
}

export default function SignatureStamp() {
  const [query, setQuery] = useSearchParams();
  const stamp = query.get('make') === 'stamp';
  return (
    <div className="desk">
      <div className="desk-seg" role="group" aria-label="What do you want to make?">
        <button type="button" aria-pressed={!stamp} onClick={() => setQuery({}, { replace: true })}>
          Signature
        </button>
        <button type="button" aria-pressed={stamp} onClick={() => setQuery({ make: 'stamp' }, { replace: true })}>
          Stamp
        </button>
      </div>
      {stamp ? <Stamp /> : <Signature />}
    </div>
  );
}
