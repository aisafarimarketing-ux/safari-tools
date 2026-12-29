import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { company, contactLines } from '../../lib/company';
import { Fit } from '../../papers/Paper';
import { DESIGNS, InvoicePaper, sampleInvoice } from '../../papers/invoice';
import progress from '../../config/progress.json';

const SHOW = { all: 'All', free: 'Free', pro: 'Paid' } as const;
const LIVE = location.hostname === 'safaritechlab.com';

// Every paper as it really looks, in the visitor's own name once they have given it. Click one and type on it.
export default function Papers() {
  const [show, setShow] = useState<keyof typeof SHOW>('all');
  const [newer, setNewer] = useState(false);
  const c = company();
  const from = c.name ? [c.name, ...contactLines(c)].join('\n') : '';
  // On the preview address only: notice when a newer build is up, and say so instead of reloading under someone's hands.
  useEffect(() => {
    if (LIVE) return;
    const see = () =>
      fetch('/progress.json', { cache: 'no-store' })
        .then((r) => r.json())
        .then((p) => setNewer(p.step !== progress.step))
        .catch(() => {});
    const t = setInterval(see, 30_000);
    return () => clearInterval(t);
  }, []);
  const list = DESIGNS.filter((d) => show === 'all' || d.tier === show);
  return (
    <div className="wall">
      <Helmet>
        <title>Papers for safari offices | Safari Tech Lab</title>
        <link rel="canonical" href="https://safaritechlab.com/papers" />
      </Helmet>
      <header className="ft-head">
        <h1>
          Pick a paper, make it <mark>yours</mark>
        </h1>
        <p>Click one and type on it. What you see is what downloads.</p>
      </header>
      {!LIVE && (
        <section className="ed-pro" aria-label="Progress">
          <p>
            <b>Preview for the founder, step {progress.step}.</b> {progress.now}
          </p>
          <p>Next: {progress.next.join(', ')}.</p>
          {newer && (
            <button className="press btn" type="button" onClick={() => location.reload()}>
              Something new is ready. Show it
            </button>
          )}
        </section>
      )}
      <div className="desk-seg" role="group" aria-label="Show">
        {(Object.keys(SHOW) as (keyof typeof SHOW)[]).map((k) => (
          <button key={k} type="button" aria-pressed={show === k} onClick={() => setShow(k)}>
            {SHOW[k]}
          </button>
        ))}
      </div>
      <section aria-label="Invoices, quotes and receipts">
        <h2 className="wall-h">Invoices, quotes and receipts</h2>
        <div className="wall-grid">
          {list.map((d) => (
            <Link key={d.id} to={`/desk/invoice?design=${d.id}`}>
              <div className="wall-shot" aria-hidden="true">
                <Fit onePage>
                  <InvoicePaper d={sampleInvoice(d, from, c.logo)} />
                </Fit>
              </div>
              <div className="wall-cap">
                <b>{d.name}</b>
                <span className={`tier ${d.tier}`}>{d.tier === 'pro' ? 'Paid' : 'Free'}</span>
                <span>{d.line}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
