import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { company } from '../lib/company';
import { hit, onToolUsed } from '../lib/safari';
import { useIdeas } from '../lib/ideas';
import { Join, answerDoor, countMade, join, joinErrors, joined, madeTimes, retryJoin, useWaiting, usefulAt } from '../lib/folder';

const SITE = 'https://safaritechlab.com';

// Asked once, at the first download of a paper that carries a company's name. It says why, and what we do with it.
export default function Door() {
  const waiting = useWaiting();
  const box = useRef<HTMLDialogElement>(null);
  const [f, setF] = useState<Join>({ company: '', email: '', whatsapp: '', news: false, website: '', startedAt: 0 });
  const [tried, setTried] = useState(false);
  useEffect(() => retryJoin(), []);
  useEffect(() => {
    if (waiting && !box.current?.open) {
      const c = company();
      setTried(false);
      setF({ company: c.name, email: c.email, whatsapp: c.whatsapp || c.phone, news: false, website: '', startedAt: Date.now() });
      box.current?.showModal();
    }
    if (!waiting && box.current?.open) box.current.close();
  }, [waiting]);
  const bad = joinErrors(f);
  const text = (k: 'company' | 'email' | 'whatsapp', label: string, more: Record<string, string>) => (
    <label className="f f-wide">
      <span>{label}</span>
      <input value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={tried && !!bad[k]} aria-describedby={`door-${k}`} {...more} />
      {tried && bad[k] && (
        <span className="door-bad" id={`door-${k}`}>
          {bad[k]}
        </span>
      )}
    </label>
  );
  return (
    <dialog ref={box} className="door" aria-labelledby="door-title" onCancel={() => answerDoor(false)} onClose={() => waiting && answerDoor(false)}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          const first = (['company', 'email', 'whatsapp'] as const).find((k) => bad[k]);
          if (first) return (box.current?.querySelector(`[aria-describedby="door-${first}"]`) as HTMLElement | null)?.focus();
          join(f, location.pathname);
          answerDoor(true);
        }}
      >
        <button type="button" className="door-x" aria-label="Close" onClick={() => answerDoor(false)}>
          <Icon icon="tabler:x" width={22} />
        </button>
        <h2 id="door-title">Ready to download</h2>
        <p>It carries your company’s name, so tell us who you are. We ask once. After that, every tool fills itself in.</p>
        {text('company', 'Company name', { autoComplete: 'organization' })}
        {text('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {text('whatsapp', 'WhatsApp number', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '+255 712 000 111' })}
        <input className="door-pot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
        <label className="desk-check">
          <input type="checkbox" checked={f.news} onChange={(e) => setF({ ...f, news: e.target.checked })} />
          <span>Yes, send me tips and news on WhatsApp or email. I can stop at any time.</span>
        </label>
        <button className="press btn btn-yellow" type="submit">
          <Icon icon="tabler:download" width={20} /> Save and download
        </button>
        <p className="door-why">
          Why we ask: to know which companies use our tools, and to help you if something goes wrong. Your files, logo, signature and stamp stay on this device. We never sell your details. <a href={`${SITE}/privacy`}>Privacy</a>, <a href={`${SITE}/terms`}>Terms</a>.
        </p>
      </form>
    </dialog>
  );
}

// After the work is done: one fitting next step. On the third time, an offer to keep the papers.
export function Done() {
  const { pathname } = useLocation();
  const t = usefulAt(pathname);
  const [on, setOn] = useState(false);
  const { open, mine, vote } = useIdeas();
  useEffect(() => setOn(false), [pathname]);
  useEffect(
    () =>
      onToolUsed(() => {
        countMade(location.pathname);
        setOn(true);
      }),
    []
  );
  if (!on || !t || (!t.offer && !t.keep)) return null;
  const again = !!t.keep && joined() && madeTimes(pathname) >= 3;
  return (
    <section className="done press anim-pop" aria-label="What next">
      <span className="done-tick" aria-hidden="true">
        <Icon icon="tabler:check" width={24} />
      </span>
      <div>
        <h2>Done</h2>
        <p>{again ? `You have made this ${madeTimes(pathname)} times. We could keep them for you: ${t.keep!.charAt(0).toLowerCase()}${t.keep!.slice(1)}.` : t.offer ? t.offer.line : `Soon, if enough people ask: ${t.keep!.charAt(0).toLowerCase()}${t.keep!.slice(1)}.`}</p>
      </div>
      {again || !t.offer ? (
        <button className="press btn" disabled={!open || mine.includes('folder-sync')} onClick={() => vote('folder-sync')}>
          {mine.includes('folder-sync') ? 'Thank you, counted' : 'I would use that'}
        </button>
      ) : (
        <a className="press btn" href={SITE + t.offer.to} onClick={() => hit('offer')}>
          {t.offer.button}
        </a>
      )}
    </section>
  );
}
