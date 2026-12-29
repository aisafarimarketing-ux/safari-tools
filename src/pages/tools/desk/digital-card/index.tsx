import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { Field, FileDrop, loadImage, save } from '../ui';
import { company } from '../../../../lib/company';
import { getKept, keep } from '../../../../lib/kept';
import { useIdeas } from '../../../../lib/ideas';
import { hit } from '../../../../lib/safari';
import '../../../../papers/papers.css';
import { CardDoc, SAMPLE_PHOTO, THEMES, blankCard, cardHtml, cardZip, links, themeOf, vcf } from '../../../../cards/card';

const LIVE = location.hostname === 'safaritechlab.com';
const KEY = 'desk.digital-card';
const mine = (): CardDoc => {
  const c = company();
  return { ...blankCard(), name: c.person, role: c.title, company: c.name, phone: c.phone, whatsapp: c.whatsapp, email: c.email, website: c.website, address: c.address };
};

// The card on a phone, exactly as it will open. It runs walled off from this page.
export function CardFrame({ d, still }: { d: CardDoc; still?: boolean }) {
  const [page, setPage] = useState('');
  useEffect(() => {
    let live = true;
    const t = setTimeout(
      () =>
        void cardHtml(d, { photo: d.photo.startsWith('data:') ? d.photo : location.origin + (d.photo || SAMPLE_PHOTO), share: 'share.jpg', vcf: 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcf(d)) }).then((h) => live && setPage(h)),
      150
    );
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [d]);
  return <iframe title="Your card on a phone" srcDoc={page} sandbox="allow-scripts allow-popups" tabIndex={still ? -1 : 0} />;
}

export default function DigitalCard() {
  const [query, setQuery] = useSearchParams();
  const [d, setD] = useState<CardDoc>(() => {
    try {
      return { ...mine(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
      return mine();
    }
  });
  const [tab, setTab] = useState('Look');
  const [sheet, setSheet] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDialogElement>(null);
  const { open, mine: voted, vote } = useIdeas();
  const openId = query.get('open');
  useEffect(() => {
    if (openId) getKept(openId).then((k) => k && setD({ ...blankCard(), ...(k.doc as CardDoc) }), () => {});
  }, [openId]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...d, photo: '', logo: '' }));
    } catch {
      /* private window: the draft lasts as long as the tab */
    }
  }, [d]);
  const put = (p: Partial<CardDoc>) => {
    setD((o) => ({ ...o, ...p }));
    setNote('');
  };
  const theme = themeOf(d.theme);
  const locked = theme.tier === 'pro' && LIVE;
  const ways = links(d).length;
  const ready = !!(d.name.trim() || d.company.trim()) && ways > 0 && !!d.photo;
  const missing = !(d.name.trim() || d.company.trim()) ? 'Add your name' : !d.photo ? 'Add your photo' : 'Add a phone number or an email';
  const text = (k: keyof CardDoc, label: string, more: { wide?: boolean; hint?: string; type?: string } = {}) => (
    <Field label={label} wide={more.wide}>
      <input value={d[k]} type={more.type} placeholder={more.hint} onChange={(e) => put({ [k]: e.target.value })} />
    </Field>
  );
  const photo = async (f: File) => {
    try {
      const i = await loadImage(f);
      const s = Math.min(1, 1500 / Math.max(i.naturalWidth, i.naturalHeight));
      const c = document.createElement('canvas');
      c.width = i.naturalWidth * s;
      c.height = i.naturalHeight * s;
      c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height);
      put({ photo: c.toDataURL('image/jpeg', 0.86) });
    } catch (e) {
      setNote((e as Error).message);
    }
  };
  const download = async () => {
    setBusy(true);
    try {
      save(await cardZip(d), `${(d.name || d.company).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}-digital-card.zip`);
      end.current?.showModal();
    } catch {
      setNote('The card could not be made. Try another photo.');
    }
    setBusy(false);
  };
  const store = async () => {
    const id = openId ?? crypto.randomUUID();
    try {
      await keep({ id, tool: 'digital-card', name: `Card: ${d.name || d.company}`, who: d.company, at: new Date().toISOString(), doc: d });
      setQuery({ open: id }, { replace: true });
      setNote('Kept on this device');
    } catch {
      setNote('This browser would not keep it. Keep the file you downloaded.');
    }
    end.current?.close();
  };
  const host = (
    <button className="press btn" type="button" disabled={!open || voted.includes('hosted-card')} onClick={() => vote('hosted-card')}>
      {voted.includes('hosted-card') ? 'Thank you, counted' : 'Host mine when it opens'}
    </button>
  );
  const tabs: { name: string; icon: string; body: ReactNode }[] = [
    {
      name: 'Look',
      icon: 'tabler:palette',
      body: (
        <>
          <div className="dc-themes">
            {THEMES.map((t) => (
              <button key={t.id} type="button" aria-pressed={t.id === d.theme} onClick={() => put({ theme: t.id })}>
                <span style={{ background: t.c[0], borderColor: t.c[3] }}>
                  <i style={{ background: t.c[1] }} />
                  <i style={{ background: t.c[3] }} />
                </span>
                {t.name}
                <em className={`tier ${t.tier}`}>{t.tier === 'pro' ? 'Paid' : 'Free'}</em>
              </button>
            ))}
          </div>
          <FileDrop accept={['image/jpeg', 'image/png', 'image/webp']} label={d.photo ? 'Change your photo' : 'Add your photo'} onFiles={(f) => photo(f[0])} />
          <p className="desk-note">A photo of you at work is best: outdoors, face in the upper half.</p>
        </>
      )
    },
    {
      name: 'You',
      icon: 'tabler:user',
      body: (
        <div className="desk-form">
          {text('name', 'Your name', { wide: true })}
          {text('role', 'Your job')}
          {text('company', 'Company')}
          {text('phone', 'Phone', { type: 'tel', hint: '+255 712 000 111' })}
          {text('whatsapp', 'WhatsApp', { type: 'tel', hint: '+255 712 000 111' })}
          {text('email', 'Email', { wide: true, type: 'email' })}
          {text('hello', 'First words of a WhatsApp chat', { wide: true, hint: 'Hello, I found your card' })}
        </div>
      )
    },
    {
      name: 'Links',
      icon: 'tabler:link',
      body: (
        <div className="desk-form">
          {text('website', 'Website', { wide: true, hint: 'yoursafaris.com' })}
          {text('address', 'Address, for directions', { wide: true })}
          {text('instagram', 'Instagram', { hint: 'your name there' })}
          {text('facebook', 'Facebook', { hint: 'your page name' })}
          {text('linkedin', 'LinkedIn', { wide: true, hint: 'the link to your profile' })}
        </div>
      )
    },
    {
      name: 'Online',
      icon: 'tabler:world-upload',
      body: (
        <>
          <div className="dc-way">
            <h3>Host it yourself</h3>
            <p>Download the card and put it on your own website. It is yours, with nothing more to pay.</p>
            {text('address2', 'The address it will have', { hint: 'yoursafaris.com/card/' })}
          </div>
          <div className="dc-way">
            <h3>We host it</h3>
            <p>One link that never changes. Edit it yourself from your phone. Paid by the year, opening soon.</p>
            {host}
          </div>
        </>
      )
    }
  ];
  const shown = tabs.find((t) => t.name === tab)!;
  return (
    <div className="ws" data-sheet={sheet || undefined}>
      <header className="ws-top">
        <Link to="/tools?show=cards" className="ws-back" aria-label="All tools">
          <Icon icon="tabler:arrow-left" width={24} />
        </Link>
        <h1>Digital card</h1>
        <p className="ws-state" role="status">
          {note || (ready ? '' : missing)}
        </p>
        <button className="ws-act ws-wide" type="button" onClick={store} disabled={!ready}>
          <Icon icon="tabler:folder-heart" width={21} /> Keep a copy
        </button>
        {!locked && (
          <button className="ws-act ws-main" type="button" aria-label="Download" disabled={!ready || busy} onClick={download}>
            <Icon icon="tabler:download" width={21} /> <span>{busy ? 'Making it' : 'Download'}</span>
          </button>
        )}
      </header>
      <nav className="ws-rail" aria-label="What to change">
        {tabs.map((t) => (
          <button
            key={t.name}
            type="button"
            aria-pressed={t.name === tab}
            onClick={() => {
              setSheet(!(sheet && t.name === tab));
              setTab(t.name);
            }}
          >
            <Icon icon={t.icon} width={24} aria-hidden="true" />
            {t.name}
          </button>
        ))}
      </nav>
      <section className="ws-panel ed-side" aria-label={shown.name}>
        <div className="ws-panel-top">
          <h2>{shown.name}</h2>
          <button className="ws-shut" type="button" aria-label="Close this panel" onClick={() => setSheet(false)}>
            <Icon icon="tabler:chevron-down" width={24} />
          </button>
        </div>
        {shown.body}
      </section>
      <section className="ws-paper" aria-label="Your card">
        {theme.tier === 'pro' && (
          <p className="ws-say">
            <span>
              <b>{theme.name}</b> is a paid look. Pay once, and the card is yours.
            </span>
            <button type="button" disabled={!open || voted.includes('pro-papers')} onClick={() => vote('pro-papers')}>
              {voted.includes('pro-papers') ? 'Thank you' : 'I would buy it'}
            </button>
          </p>
        )}
        <div className="dc-stage">
          <div className="dc-phone">
            <CardFrame d={d} />
          </div>
        </div>
      </section>
      <dialog ref={end} className="door" aria-labelledby="card-done">
        <form method="dialog">
          <h2 id="card-done">Your card is downloaded</h2>
          <p>Send the folder to whoever looks after your website. The file READ-ME-FIRST says what to do.</p>
          <div className="desk-actions">
            <button className="press btn btn-yellow" type="button" onClick={store}>
              Keep a copy here
            </button>
            <button className="press btn" type="submit">
              Done
            </button>
          </div>
          <p className="door-why">
            No website, or no time?{' '}
            <a href="https://safaritechlab.com/enquiry" onClick={() => hit('offer')}>
              Ask us to host it
            </a>
            .
          </p>
        </form>
      </dialog>
    </div>
  );
}
