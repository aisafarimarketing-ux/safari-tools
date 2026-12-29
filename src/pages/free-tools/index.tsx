import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Icon } from '@iconify/react';
import { GROUPS, USEFUL, Useful, joined } from '../../lib/folder';
import { company } from '../../lib/company';
import { IDEAS, useIdeas } from '../../lib/ideas';

const Row = ({ t }: { t: Useful }) => (
  <li style={{ ['--cat' as string]: GROUPS.find((g) => g.id === t.group)?.colour }}>
    <Link to={'/' + t.path}>
      <span className="ut-tile" aria-hidden="true">
        <Icon icon={t.icon} width={26} />
      </span>
      <span className="ft-words">
        <b>{t.name}</b>
        <span>{t.line}</span>
      </span>
      <span className="ft-get">{t.get}</span>
    </Link>
  </li>
);

function Votes() {
  const { open, votes, mine, vote, extra } = useIdeas();
  const all = [...IDEAS, ...extra].sort((a, b) => (votes[b.id] || 0) - (votes[a.id] || 0));
  return (
    <ul className="ft-votes">
      {all.map((i) => (
        <li key={i.id}>
          <span>
            <b>{i.title}</b>
            {i.line && <span>{i.line}</span>}
          </span>
          <button className="press btn" type="button" disabled={!open || mine.includes(i.id)} aria-label={`Vote for ${i.title}, ${votes[i.id] || 0} votes`} onClick={() => vote(i.id)}>
            <Icon icon={mine.includes(i.id) ? 'tabler:check' : 'tabler:arrow-big-up'} width={20} /> {votes[i.id] || 'Vote'}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Ask() {
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [pot, setPot] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'bad' | 'short'>('idle');
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) return setState('short');
    setState('sending');
    const ok = await fetch('/api/ideas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title, detail, website: pot }) })
      .then((r) => r.ok)
      .catch(() => false);
    setState(ok ? 'done' : 'bad');
  };
  if (state === 'done')
    return (
      <div className="ft-thanks" role="status">
        <h3>Thank you.</h3>
        <p>We read every request. When it is ready, it appears on this page.</p>
        <button
          className="press btn"
          type="button"
          onClick={() => {
            setTitle('');
            setDetail('');
            setState('idle');
          }}
        >
          Ask for another
        </button>
      </div>
    );
  return (
    <form className="ft-ask" onSubmit={send} noValidate>
      <label className="f">
        <span>I need a tool that</span>
        <input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="makes a packing list for a balloon trip" />
      </label>
      <label className="f">
        <span>Anything else we should know (optional)</span>
        <textarea value={detail} maxLength={500} onChange={(e) => setDetail(e.target.value)} />
      </label>
      <input className="door-pot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={pot} onChange={(e) => setPot(e.target.value)} />
      {state === 'short' && <p className="door-bad">Write a few words about what it should do.</p>}
      {state === 'bad' && <p className="door-bad">That did not go through. Please try again in a minute.</p>}
      <button className="press btn btn-yellow" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending' : 'Ask for this tool'}
      </button>
      <p className="ft-small">Please leave out names, phone numbers and emails. We only need the idea.</p>
    </form>
  );
}

export default function FreeTools() {
  const { hash } = useLocation();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(GROUPS[0].id);
  const mine = company();
  const known = joined() && !!mine.name;
  // A link such as /tools#fix-file opens that folder.
  useEffect(() => {
    if (GROUPS.some((g) => g.id === hash.slice(1))) setGroup(hash.slice(1));
  }, [hash]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = USEFUL.filter((t) => (words.length ? words.every((w) => `${t.name} ${t.line} ${t.get} ${t.path} ${(t.tabs ?? []).join(' ')}`.toLowerCase().includes(w)) : t.group === group));
  return (
    <div className="ft">
      <Helmet>
        <title>{`${USEFUL.length} free tools for safari offices | Safari Tech Lab`}</title>
        <link rel="canonical" href="https://safaritechlab.com/tools" />
      </Helmet>
      <header className="ft-head">
        <h1>
          Free tools for your safari <mark>office</mark>
        </h1>
        <Link to="/my-company" className="ft-mine">
          {mine.logo ? <img src={mine.logo} alt="" /> : <Icon icon="tabler:folder-heart" width={34} />}
          <span>
            <b>{known ? mine.name : 'My company'}</b>
            <span>{known ? 'Your logo, signature and stamp' : 'Add your logo, signature and stamp once. Every paper uses them.'}</span>
          </span>
        </Link>
        <p>Make the paper, fix the file, send it. {USEFUL.length} small tools, free, on a phone or a computer.</p>
        <label className="f ft-find">
          <span>What do you need to do?</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="invoice, smaller PDF" />
        </label>
      </header>
      <section aria-label="The tools" className="ft-folder">
        <div className="ft-tabs" role="group" aria-label="Choose a folder">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              style={{ ['--cat' as string]: g.colour }}
              aria-pressed={!words.length && group === g.id}
              onClick={() => {
                setGroup(g.id);
                setQ('');
              }}
            >
              <Icon icon={g.icon} width={24} aria-hidden="true" /> {g.name}
            </button>
          ))}
        </div>
        <ul className="ft-list" aria-live="polite">
          {hits.map((t) => (
            <Row key={t.path} t={t} />
          ))}
          {hits.length === 0 && (
            <li className="ft-none">
              We do not have that yet. <a href="#ask">Ask us for it</a>.
            </li>
          )}
        </ul>
      </section>
      <section className="ft-next">
        <div id="vote">
          <h2>Vote for the next one</h2>
          <p>These need a machine we pay for, so we build the ones people really want.</p>
          <Votes />
        </div>
        <div id="ask">
          <h2>Ask for a tool</h2>
          <p>What takes too long in your office? Tell us in your own words.</p>
          <Ask />
        </div>
      </section>
    </div>
  );
}
