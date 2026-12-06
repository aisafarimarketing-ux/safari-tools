import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import seed from '../../config/ideas.json';
import { useToday } from '../../lib/today';
import { num } from '../tools/desk/ui';
import { timeIn } from '../tools/desk/world-clock';

type Idea = { id: string; kind: string; title: string };
const KIND: Record<string, string> = {
  tool: 'Free tool',
  hosted: 'We run it for you',
  asked: 'Asked by an operator'
};
const CLOCKS = [
  { name: 'Nairobi · Arusha', zone: 'Africa/Nairobi' },
  { name: 'London', zone: 'Europe/London' },
  { name: 'New York', zone: 'America/New_York' }
];

// What an operator checks first thing: money, sky, the guest's clock.
function TodayPanel() {
  const today = useToday();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30e3);
    return () => clearInterval(t);
  }, []);
  const r = today.data?.rates?.perUsd;
  const w = today.data?.weather ?? [];

  return (
    <section className="rail-card press" aria-label="Today">
      <div className="rail-head">
        <h2>Today</h2>
        <span className="mono">
          {now.toLocaleDateString('en-GB', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
          })}
        </span>
      </div>
      <dl className="rail-rows">
        {r && (
          <>
            <div>
              <dt>1 USD</dt>
              <dd>{num(r.TZS, 0)} TZS</dd>
            </div>
            <div>
              <dt>1 USD</dt>
              <dd>{num(r.KES)} KES</dd>
            </div>
            <div>
              <dt>1 EUR</dt>
              <dd>{num(1 / r.EUR, 3)} USD</dd>
            </div>
            <div>
              <dt>1 GBP</dt>
              <dd>{num(1 / r.GBP, 3)} USD</dd>
            </div>
          </>
        )}
        {w.map((x) => (
          <div key={x.place} className={x === w[0] ? 'rail-gap' : ''}>
            <dt>{x.place}</dt>
            <dd>
              {x.temp}° {x.sky}
            </dd>
          </div>
        ))}
        {CLOCKS.map((c, i) => (
          <div key={c.zone} className={i === 0 ? 'rail-gap' : ''}>
            <dt>{c.name}</dt>
            <dd>{timeIn(now, c.zone)}</dd>
          </div>
        ))}
      </dl>
      {today.state === 'off' && (
        <p className="rail-note">
          Rates and weather are not available right now.
        </p>
      )}
      {r && (
        <Link to="/desk/currency" className="rail-link">
          Convert an amount <Icon icon="tabler:arrow-right" width={16} />
        </Link>
      )}
      {(r || w.length > 0) && (
        <p className="rail-credit">
          Reference rates from <a href="https://frankfurter.dev">Frankfurter</a>
          . Weather data from <a href="https://www.met.no/en">MET Norway</a>.
        </p>
      )}
    </section>
  );
}

const VOTED = 'votedIdeas';
const voted = () =>
  (localStorage.getItem(VOTED) || '').split(',').filter(Boolean);

function IdeasPanel() {
  const [ideas, setIdeas] = useState<Idea[]>(seed.ideas);
  const [votes, setVotes] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<string[]>(voted);
  const [all, setAll] = useState(false);
  const [text, setText] = useState('');
  const [trap, setTrap] = useState('');
  const [sent, setSent] = useState<'' | 'ok' | 'fail'>('');

  useEffect(() => {
    fetch('/api/ideas')
      .then((r) =>
        r.headers.get('content-type')?.includes('json') ? r.json() : null
      )
      .then(
        (
          d: {
            open: boolean;
            votes: Record<string, number>;
            extra: Idea[];
          } | null
        ) => {
          if (!d) return;
          setOpen(d.open);
          setVotes(d.votes || {});
          setIdeas([...seed.ideas, ...(d.extra || [])]);
        }
      )
      .catch(() => {});
  }, []);

  const vote = (id: string) => {
    if (mine.includes(id) || !open) return;
    const next = [...mine, id];
    setMine(next);
    localStorage.setItem(VOTED, next.join(','));
    setVotes((v) => ({ ...v, [id]: (v[id] || 0) + 1 })); // shown at once; the count is saved in the background
    fetch('/api/ideas', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ vote: id })
    }).catch(() => {});
  };
  const ask = async (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 4) return;
    const r = await fetch('/api/ideas', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: text, website: trap })
    }).catch(() => null);
    setSent(r?.ok ? 'ok' : 'fail');
    if (r?.ok) setText('');
  };

  // Order is fixed when the list loads, so a row does not jump away under the finger after a vote.
  const [order, setOrder] = useState<string[]>([]);
  useEffect(() => {
    setOrder(
      [...ideas]
        .sort((a, b) => (votes[b.id] || 0) - (votes[a.id] || 0))
        .map((i) => i.id)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ideas, open]);
  const sorted = order
    .map((id) => ideas.find((i) => i.id === id)!)
    .filter(Boolean);
  const shown = all ? sorted : sorted.slice(0, 5);

  return (
    <section className="rail-card press" aria-label="What should we build next">
      <div className="rail-head">
        <h2>What should we build next?</h2>
      </div>
      <ul className="idea-list">
        {shown.map((i) => (
          <li key={i.id}>
            <span className="idea-text">
              <b>{i.title}</b>
              <span>{KIND[i.kind] ?? KIND.tool}</span>
            </span>
            <button
              className={`tactile idea-vote${mine.includes(i.id) ? ' on' : ''}`}
              disabled={!open}
              aria-pressed={mine.includes(i.id)}
              aria-label={`Vote for ${i.title}`}
              onClick={() => vote(i.id)}
            >
              <Icon icon="tabler:arrow-big-up" width={18} />
              {votes[i.id] || 0}
            </button>
          </li>
        ))}
      </ul>
      {sorted.length > 5 && (
        <button className="rail-link" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${sorted.length}`}
        </button>
      )}
      <form className="idea-form" onSubmit={ask}>
        <label htmlFor="idea-text">Missing a tool? Describe it.</label>
        <input
          id="idea-text"
          value={text}
          maxLength={120}
          disabled={!open}
          onChange={(e) => setText(e.target.value)}
          placeholder="A tool that…"
        />
        <input
          className="idea-trap"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={trap}
          onChange={(e) => setTrap(e.target.value)}
        />
        <button
          className="press btn btn-ink"
          disabled={!open || text.trim().length < 4}
        >
          Ask for it
        </button>
        {sent === 'ok' && (
          <p className="rail-note">
            Thank you. We read every request, and the popular ones get built
            first.
          </p>
        )}
        {sent === 'fail' && (
          <p className="rail-note">
            That did not send. Please try again in a minute.
          </p>
        )}
        {!open && <p className="rail-note">Voting opens on the live site.</p>}
        <p className="rail-credit">
          No name needed. Please leave out phone numbers and emails.
        </p>
      </form>
    </section>
  );
}

export default function Rail() {
  return (
    <aside className="rail">
      <TodayPanel />
      <IdeasPanel />
    </aside>
  );
}
