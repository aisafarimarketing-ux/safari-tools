import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { IDEAS, useIdeas } from '../../lib/ideas';
import { homeApps } from '../../lib/safari';

const SIGN_UP = 'https://safaritechlab.com/apps';
const ICON: Record<string, string> = {
  'room-card': 'tabler:cards',
  'factsheet-qr': 'tabler:qrcode',
  'business-kit': 'tabler:briefcase-2',
  forms: 'tabler:clipboard-check',
  invoice: 'tabler:file-invoice',
  voucher: 'tabler:ticket',
  rooming: 'tabler:bed',
  poster: 'tabler:typography',
  email: 'tabler:mail-star',
  'pdf-excel': 'tabler:table-export',
  social: 'tabler:photo-share',
  'pickup-sign': 'tabler:plane-arrival',
  'flip-book': 'tabler:book-2',
  'packing-list': 'tabler:clipboard-check',
  'email-signature': 'tabler:signature',
  'review-qr': 'tabler:star',
  'card-scanner': 'tabler:scan',
  'rates-change': 'tabler:trending-up',
  availability: 'tabler:calendar',
  'rate-sheet-manager': 'tabler:table',
  'team-inbox': 'tabler:messages',
  'send-to-all': 'tabler:mail-forward',
  'social-scheduler': 'tabler:calendar-time',
  'photo-hosting': 'tabler:photo-up',
  'company-blog': 'tabler:news',
  crm: 'tabler:users-group',
  'password-vault': 'tabler:lock'
};
const COLOURS = ['var(--yellow)', 'var(--coral)', 'var(--blue)', 'var(--lavender)', 'var(--rose)', 'var(--orange)'];

// The jobs operators do most, written as actions. All built, all free.
export function ReadyNow() {
  const ready = IDEAS.filter((i) => i.status === 'ready' && i.to);
  return (
    <section className="home-sec only-narrow" aria-label="Most useful">
      <h2 className="h2">Most useful</h2>
      <div className="act-grid">
        {ready.map((i, n) => {
          const inner = (
            <>
              <span className="tile" style={{ ['--cat' as string]: COLOURS[n % COLOURS.length] }}>
                <Icon icon={i.icon ?? ICON[i.id] ?? 'tabler:tool'} width={20} />
              </span>
              <span className="act-name">{i.title}</span>
            </>
          );
          return i.to!.startsWith('/') ? (
            <Link key={i.id} to={i.to!} className="tactile act">
              {inner}
            </Link>
          ) : (
            <a key={i.id} href={i.to} target="_blank" rel="noopener noreferrer" className="tactile act">
              {inner}
            </a>
          );
        })}
      </div>
    </section>
  );
}

// The dark band: what is coming. Apps we are finishing (a link to put a name down) and services we will run
// (an "I want this" count). None of the services is open yet; the count tells us which to open first.
export function RunForYou() {
  const { open, votes, mine, vote } = useIdeas();
  const hosted = IDEAS.filter((i) => i.status === 'test');
  return (
    <section className="band-dark" aria-label="New premium apps coming">
      <div className="band-head">
        <h2>
          <span className="mark">Be the first!</span> New premium apps coming
        </h2>
        <p>The first operators test each one free. Tell us which you want.</p>
      </div>
      <div className="soon-grid">
        {homeApps.first.map((a) => (
          <a key={a.id} className="soon" href={a.url}>
            <span className="soon-text">
              <b>{a.name}</b>
              <span>{a.line.replace(' Coming first.', '')}</span>
            </span>
            <span className="soon-go" aria-hidden="true">
              <Icon icon="tabler:arrow-up-right" width={18} />
            </span>
          </a>
        ))}
        {hosted.map((i) => {
          const on = mine.includes(i.id);
          return (
            <div key={i.id} className="soon">
              <span className="soon-text">
                <b>{i.title}</b>
                {on ? (
                  <a className="soon-next" href={SIGN_UP}>
                    Counted. Put your name down <Icon icon="tabler:arrow-right" width={14} />
                  </a>
                ) : (
                  <span>{i.line}</span>
                )}
              </span>
              <button className={`soon-want${on ? ' on' : ''}`} disabled={!open || on} aria-pressed={on} aria-label={`I want ${i.title}`} onClick={() => vote(i.id)}>
                <Icon icon={on ? 'tabler:check' : 'tabler:hand-stop'} width={16} />
                {votes[i.id] || 0}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// Right rail: what nobody has built yet. Vote, or describe a missing tool.
export function StillMissing() {
  const { open, votes, extra, mine, vote } = useIdeas();
  const [text, setText] = useState('');
  const [trap, setTrap] = useState('');
  const [sent, setSent] = useState<'' | 'ok' | 'fail'>('');
  const list = [...IDEAS.filter((i) => i.status === 'next'), ...extra];

  const ask = async (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 4) return;
    const r = await fetch('/api/ideas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: text, website: trap }) }).catch(() => null);
    setSent(r?.ok ? 'ok' : 'fail');
    if (r?.ok) setText('');
  };

  return (
    <section className="rail-card press" aria-label="What is still missing">
      <div className="rail-head">
        <h2>What is still missing?</h2>
      </div>
      <ul className="idea-list">
        {list.map((i) => (
          <li key={i.id}>
            <span className="idea-text">
              <b>{i.title}</b>
            </span>
            <button className={`tactile idea-vote${mine.includes(i.id) ? ' on' : ''}`} disabled={!open} aria-pressed={mine.includes(i.id)} aria-label={`Vote for ${i.title}`} onClick={() => vote(i.id)}>
              <Icon icon="tabler:arrow-big-up" width={18} />
              {votes[i.id] || 0}
            </button>
          </li>
        ))}
      </ul>
      <form className="idea-form" onSubmit={ask}>
        <label htmlFor="idea-text">Missing a tool? Describe it.</label>
        <input id="idea-text" value={text} maxLength={120} disabled={!open} onChange={(e) => setText(e.target.value)} placeholder="A tool that…" />
        <input className="idea-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} />
        <button className="press btn btn-ink" disabled={!open || text.trim().length < 4}>
          Ask for it
        </button>
        {sent === 'ok' && <p className="rail-note">Thank you. We read every request, and the popular ones get built first.</p>}
        {sent === 'fail' && <p className="rail-note">That did not send. Please try again in a minute.</p>}
        {!open && <p className="rail-note">Voting opens on the live site.</p>}
        <p className="rail-credit">No name needed. Please leave out phone numbers and emails.</p>
      </form>
    </section>
  );
}

// Right rail, top: the products we sell. The title is the founder's own words.
export function PremiumApps() {
  return (
    <section id="apps" className="rail-card press" aria-label="Premium safari apps">
      <div className="rail-head">
        <h2>Premium safari apps</h2>
      </div>
      <p className="rail-note">By us, to help you beat the competition.</p>
      <ul className="premium">
        {homeApps.live.map((a) => (
          <li key={a.id}>
            <a href={a.url} target="_blank" rel="noopener noreferrer">
              <span className="tile" style={{ ['--cat' as string]: a.colour }}>
                <Icon icon={a.icon} width={16} />
              </span>
              <span className="premium-text">
                <b>{a.name}</b>
                <span>{a.line}</span>
              </span>
              <Icon icon="tabler:arrow-up-right" width={18} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
