import { FormEvent, ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { USEFUL } from '../../lib/folder';
import { company } from '../../lib/company';
import { IDEAS, useIdeas } from '../../lib/ideas';
import { fill } from '../../lib/fill';
import grounds from '../../config/tiles.json';
import { myAddress } from '../../papers/Editor';
import { Fit } from '../../papers/Paper';
import { DESIGNS, Design } from '../../papers/skin';
import { InvoicePaper, sampleInvoice } from '../../papers/invoice';
import { PayPaper, TripPaper, VoucherPaper, samplePay, sampleTrip, sampleVoucher } from '../../papers/guest';
import { FORMS, FormPaper, RoomingPaper, sampleForm, sampleRooming } from '../../papers/office';
import progress from '../../config/progress.json';

const LIVE = location.hostname === 'safaritechlab.com';
type Mine = { design: string; accent: string; logo: string; from: string };
type Item = { id: string; tab: string; name: string; what: string; to: string; tier?: 'free' | 'pro'; words: string; picture: ReactNode };

// Everything we make, one tile each: every paper in every look, every form, and every other tool.
const PAPERS: { tab: string; name: string; what: string; show: (m: Mine, pro: boolean) => ReactNode }[] = [
  { tab: 'invoice', name: 'Invoices', what: 'Invoice', show: (m, pro) => <InvoicePaper d={{ ...sampleInvoice(), ...m }} pro={pro} /> },
  { tab: 'guest-voucher', name: 'Vouchers', what: 'Voucher', show: (m) => <VoucherPaper d={{ ...sampleVoucher(), ...m }} /> },
  { tab: 'itinerary', name: 'Itineraries', what: 'Itinerary', show: (m) => <TripPaper d={{ ...sampleTrip(), ...m }} /> },
  { tab: 'rooming-list', name: 'Rooming lists', what: 'Rooming list', show: (m) => <RoomingPaper d={{ ...sampleRooming(), ...m }} /> },
  { tab: 'pay-card', name: 'Pay cards', what: 'How to pay us', show: (m, pro) => <PayPaper d={{ ...samplePay(), ...m }} pro={pro} /> }
];
const PLACES: Record<string, string[]> = {
  cards: ['desk/digital-card', 'desk/business-kit', 'desk/room-card', 'desk/pickup-sign', 'desk/wifi-qr', 'desk/review-qr', 'desk/contact-qr', 'desk/factsheet-qr', 'desk/signature-stamp'],
  marketing: ['desk/poster', 'desk/email-designer', 'desk/flip-book', 'desk/social-sizes', 'desk/whatsapp-messages', 'desk/email-signature', 'desk/whatsapp-link', 'desk/card-scanner'],
  sums: ['desk/quote-margin', 'desk/currency', 'desk/nights-and-ages', 'desk/deposit-balance', 'desk/rates-change', 'desk/guest-units', 'desk/world-clock', 'desk/pdf-to-excel']
};
const placeOf = (path: string, group: string) => Object.keys(PLACES).find((k) => PLACES[k].includes(path)) ?? (group === 'fix-photo' ? 'photos' : 'files');
const slug = (p: string) => (p === 'image-generic/editor' ? 'image-editor' : p === 'video/compress' ? 'video-compress' : p.split('/')[1]);
const TABS: [string, string][] = [['invoice', 'Invoices'], ['guest-voucher', 'Vouchers'], ['itinerary', 'Itineraries'], ['rooming-list', 'Rooming lists'], ['templates', 'Forms'], ['pay-card', 'Pay cards'], ['cards', 'Cards and signs'], ['marketing', 'Marketing'], ['files', 'PDFs and files'], ['photos', 'Photos'], ['sums', 'Sums']];
// Old links from our other pages still land in the right place.
const OLD: Record<string, string> = { 'get-paid': 'invoice', guest: 'guest-voucher', 'be-found': 'marketing', 'fix-file': 'files', 'fix-photo': 'photos', vote: 'ask', ask: 'ask' };

function everything(): Item[] {
  const c = company();
  const from = myAddress() || 'Sample Safaris\nArusha, Tanzania\nhello@example.com';
  const wear = (d: Design): Mine => ({ design: d.id, accent: d.accents[0], logo: c.logo, from });
  const turn = <T,>(l: T[], n: number) => [...l.slice(n % l.length), ...l.slice(0, n % l.length)]; // so the first page shows different looks
  const papers = PAPERS.flatMap((p, k) =>
    turn(DESIGNS, k * 3).map((d) => ({ id: `${p.tab}-${d.id}`, tab: p.tab, name: d.name, what: p.what, to: `/desk/${p.tab}?design=${d.id}`, tier: d.tier, words: `${d.name} ${p.what} ${p.name} ${d.line}`, picture: <Fit onePage>{p.show(wear(d), d.tier === 'pro')}</Fit> }))
  );
  const forms = FORMS.map((f, k) => {
    const d = DESIGNS[(k * 5 + 7) % DESIGNS.length];
    return { id: `form-${f.id}`, tab: 'templates', name: f.title, what: d.name, to: `/desk/templates?form=${f.id}&design=${d.id}`, tier: d.tier, words: `${f.title} ${f.line} ${f.group} form`, picture: <Fit onePage><FormPaper d={{ ...sampleForm(), ...wear(d), form: f.id }} company={c.name} /></Fit> };
  });
  const paperTools = new Set([...PAPERS.map((p) => p.tab), 'templates']);
  const others = USEFUL.filter((t) => !paperTools.has(slug(t.path))).map((t) => ({ id: t.path, tab: placeOf(t.path, t.group), name: t.name, what: t.get, to: '/' + t.path, words: `${t.name} ${t.line} ${t.get} ${(t.tabs ?? []).join(' ')}`, picture: <img src={`/tiles/${slug(t.path)}.jpg`} alt="" loading="lazy" style={{ background: (grounds as Record<string, string>)[slug(t.path)] }} /> }));
  return [...papers, ...forms, ...Object.values(PLACES).flatMap((l) => l.flatMap((id) => others.filter((o) => o.id === id))), ...others.filter((o) => !PLACES[o.tab])];
}
// "All" deals one from each tab in turn, so every page is a mix.
function dealt(items: Item[]) {
  const piles = TABS.map(([id]) => items.filter((i) => i.tab === id));
  const out: Item[] = [];
  for (let n = 0; out.length < items.length; n++) piles.forEach((p) => p[n] && out.push(p[n]));
  return out;
}

// The space there is for tiles, measured, and measured again when the window changes.
function useSpace() {
  const box = useRef<HTMLDivElement>(null);
  const [s, setS] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    if (!box.current) return;
    const see = () => box.current && setS({ w: box.current.clientWidth - 6, h: box.current.clientHeight - 6 });
    see();
    const o = new ResizeObserver(see);
    o.observe(box.current);
    return () => o.disconnect();
  }, []);
  return { box, ...s };
}

export default function FreeTools() {
  const { hash } = useLocation();
  const [query, setQuery] = useSearchParams();
  const [q, setQ] = useState('');
  const [newer, setNewer] = useState(false);
  const items = useMemo(everything, []);
  const show = query.get('show') ?? OLD[hash.slice(1)] ?? 'all';
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = useMemo(() => (words.length ? items.filter((i) => words.every((w) => i.words.toLowerCase().includes(w))) : show === 'all' ? dealt(items) : items.filter((i) => i.tab === show)), [items, show, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const { box, w, h } = useSpace();
  const { cols, high, per } = useMemo(() => fill(list.length, w, h), [list.length, w, h]);
  const pages = Math.max(1, Math.ceil(list.length / per));
  const page = Math.min(pages, Math.max(1, Number(query.get('page')) || 1));
  const tabs = useRef<HTMLDivElement>(null);
  const touch = useRef(0);
  const go = (n: number) => {
    const p = new URLSearchParams(query);
    p.set('page', String(Math.min(pages, Math.max(1, n))));
    setQuery(p, { replace: true });
  };
  const pick = (id: string) => {
    setQ('');
    setQuery(id === 'all' ? {} : { show: id });
  };
  useEffect(() => {
    const t = tabs.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (t && tabs.current) tabs.current.scrollTo({ left: t.offsetLeft - tabs.current.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' });
  }, [show]);
  useEffect(() => {
    if (LIVE) return;
    const t = setInterval(() => fetch('/progress.json', { cache: 'no-store' }).then((r) => r.json()).then((p) => setNewer(p.step !== progress.step)).catch(() => {}), 30_000);
    return () => clearInterval(t);
  }, []);
  const asking = show === 'ask' && !words.length;
  return (
    <div className="tw">
      <Helmet>
        <title>{`${USEFUL.length} free tools for safari offices | Safari Tech Lab`}</title>
        <link rel="canonical" href="https://safaritechlab.com/tools" />
      </Helmet>
      <header className="tw-head">
        <h1>
          Free tools <span>for your safari</span> <mark>office</mark>
        </h1>
        <label className="tw-find">
          <Icon icon="tabler:search" width={22} aria-hidden="true" />
          <input
            type="search"
            aria-label="Find a tool"
            value={q}
            placeholder="Find a tool or a look"
            onChange={(e) => {
              setQ(e.target.value);
              if (query.get('page')) go(1);
            }}
          />
        </label>
        <Link className="tw-mine" to="/my-papers">
          <Icon icon="tabler:folder-heart" width={22} aria-hidden="true" /> My papers
        </Link>
      </header>
      <div className="tw-tabs" ref={tabs} role="group" aria-label="What are you looking for?">
        {[['all', 'All'] as [string, string], ...TABS].map(([id, name]) => (
          <button key={id} type="button" aria-pressed={!words.length && show === id} onClick={() => pick(id)}>
            {name} <i>{id === 'all' ? items.length : items.filter((i) => i.tab === id).length}</i>
          </button>
        ))}
        <button type="button" aria-pressed={asking} onClick={() => pick('ask')}>
          Ask for one
        </button>
      </div>
      <div
        ref={box}
        className="tw-stage"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touch.current;
          if (!asking && Math.abs(dx) > 60) go(page + (dx < 0 ? 1 : -1));
        }}
      >
        {asking ? (
          <Asking w={w} h={h} />
        ) : (
          w > 0 && (
            <ul style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              {list.slice((page - 1) * per, page * per).map((i) => (
                <li key={i.id}>
                  <Link to={i.to}>
                    <div className="tw-shot" style={{ height: high }} aria-hidden="true">
                      {i.picture}
                      <span className={`tier ${i.tier ?? 'free'}`}>{i.tier === 'pro' ? 'Paid' : 'Free'}</span>
                    </div>
                    <b>{i.name}</b>
                    <span className="tw-what">{i.what}</span>
                    <span className="tw-hear">{i.tier === 'pro' ? 'Paid' : 'Free'}</span>
                  </Link>
                </li>
              ))}
              {!list.length && (
                <li className="tw-none">
                  We do not have that yet.{' '}
                  <button type="button" onClick={() => pick('ask')}>
                    Ask us for it
                  </button>
                </li>
              )}
            </ul>
          )
        )}
      </div>
      <footer className="tw-foot">
        <nav aria-label="Small print">
          <a href="https://safaritechlab.com/privacy">Privacy</a>
          <a href="https://safaritechlab.com/terms">Terms</a>
          <a href="/licenses">Licences</a>
        </nav>
        {!asking && pages > 1 && (
          <div className="tw-pages">
            <button type="button" aria-label="Page before" disabled={page === 1} onClick={() => go(page - 1)}>
              <Icon icon="tabler:chevron-left" width={24} />
            </button>
            <span aria-live="polite">
              {page} of {pages}
            </span>
            <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => go(page + 1)}>
              <Icon icon="tabler:chevron-right" width={24} />
            </button>
          </div>
        )}
        <p>
          {!LIVE && (newer ? <button type="button" onClick={() => location.reload()}>Something new is ready. Show it</button> : `Preview, step ${progress.step}`)}
          {LIVE && 'Your files stay on your device'}
        </p>
      </footer>
    </div>
  );
}

function Asking({ w, h }: { w: number; h: number }) {
  const { open, votes, mine, vote, extra } = useIdeas();
  const all = [...IDEAS, ...extra].sort((a, b) => (votes[b.id] || 0) - (votes[a.id] || 0));
  // As many as fit, sharing the height between them; the rest wait on the next page.
  const phone = w < 760;
  const cols = phone ? 1 : 2;
  const room = Math.max(47, h - (phone ? 272 : 60));
  const rows = Math.max(1, Math.floor(room / (phone ? 47 : 66)));
  const pages = Math.max(1, Math.ceil(all.length / (rows * cols)));
  const [at, setAt] = useState(0);
  const now = Math.min(at, pages - 1);
  const shown = all.slice(now * rows * cols, (now + 1) * rows * cols);
  const tall = Math.min(phone ? 60 : 150, Math.floor(room / Math.ceil(shown.length / cols)));
  const [title, setTitle] = useState('');
  const [pot, setPot] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'bad' | 'short'>('idle');
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) return setState('short');
    setState('sending');
    const ok = await fetch('/api/ideas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title, detail: '', website: pot }) })
      .then((r) => r.ok)
      .catch(() => false);
    setState(ok ? 'done' : 'bad');
    if (ok) setTitle('');
  };
  return (
    <div className="tw-ask">
      <form onSubmit={send} noValidate>
        <h2>What takes too long in your office?</h2>
        <label className="f">
          <span>I need a tool that</span>
          <input value={title} maxLength={120} onChange={(e) => (setTitle(e.target.value), setState('idle'))} placeholder="makes a balloon packing list" />
        </label>
        <input className="door-pot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={pot} onChange={(e) => setPot(e.target.value)} />
        <button className="press btn btn-yellow" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending' : 'Ask for this tool'}
        </button>
        <p role="status">{{ idle: 'We read every request. Please leave out names and numbers.', sending: '', done: 'Thank you. When it is ready, it appears here.', bad: 'That did not go through. Please try again in a minute.', short: 'Write a few words about what it should do.' }[state]}</p>
      </form>
      <section aria-label="Vote for the next one">
        <h2>
          Vote for the next one
          {pages > 1 && (
            <span className="tw-pages">
              <button type="button" aria-label="Ideas before" disabled={now === 0} onClick={() => setAt(now - 1)}>
                <Icon icon="tabler:chevron-left" width={22} />
              </button>
              {now + 1} of {pages}
              <button type="button" aria-label="More ideas" disabled={now === pages - 1} onClick={() => setAt(now + 1)}>
                <Icon icon="tabler:chevron-right" width={22} />
              </button>
            </span>
          )}
        </h2>
        <ul>
          {shown.map((i) => (
            <li key={i.id} style={{ height: tall }}>
              <span>
                <b>{i.title}</b>
                {i.line && <em>{i.line}</em>}
              </span>
              <button type="button" disabled={!open || mine.includes(i.id)} aria-label={`Vote for ${i.title}, ${votes[i.id] || 0} votes`} onClick={() => vote(i.id)}>
                <Icon icon={mine.includes(i.id) ? 'tabler:check' : 'tabler:arrow-big-up'} width={18} /> {votes[i.id] || 'Vote'}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
