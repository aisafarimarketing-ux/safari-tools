import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Field } from '../ui';
import { company } from '../../../../lib/company';
import { markToolUsed } from '../../../../lib/safari';
import { MESSAGES, blanks, fill } from './messages';

export default function WhatsappMessages() {
  const [v, setV] = useState<Record<string, string>>({ company: company().name });
  const [open, setOpen] = useState(0);
  const [done, setDone] = useState(-1);
  const [error, setError] = useState('');
  const copy = async (text: string, i: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setError('');
      setDone(i);
      markToolUsed();
    } catch {
      setError('This browser blocked copying. Press and hold the message to copy it.');
    }
  };
  return (
    <>
      <p className="desk-error" role="status">
        {error}
      </p>
      <ul className="wm">
        {MESSAGES.map((m, i) => {
          const text = fill(m.text, v);
          return (
            <li key={m.title}>
              <div>
                <h3>{m.title}</h3>
                <p>{text}</p>
                {open === i && (
                  <div className="desk-form wm-fill">
                    {blanks(m.text).map((b) => (
                      <Field key={b} label={b.charAt(0).toUpperCase() + b.slice(1)}>
                        <input value={v[b] || ''} onChange={(e) => setV({ ...v, [b]: e.target.value })} />
                      </Field>
                    ))}
                  </div>
                )}
              </div>
              <div className="wm-do">
                {open !== i && (
                  <button className="tactile desk-mini" type="button" aria-label={`Fill in: ${m.title}`} onClick={() => setOpen(i)}>
                    Fill in
                  </button>
                )}
                <button className="tactile desk-mini" type="button" aria-label={`Copy: ${m.title}`} onClick={() => copy(text, i)}>
                  <Icon icon={done === i ? 'tabler:check' : 'tabler:copy'} width={18} /> {done === i ? 'Copied' : 'Copy'}
                </button>
                <a className="tactile desk-mini" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" aria-label={`Open in WhatsApp: ${m.title}`} onClick={() => markToolUsed()}>
                  <Icon icon="tabler:brand-whatsapp" width={18} /> Open
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
