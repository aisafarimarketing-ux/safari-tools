import { ReactNode, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { company } from '../../lib/company';
import { Fit } from '../../papers/Paper';
import { myAddress } from '../../papers/Editor';
import { DESIGNS, Design } from '../../papers/skin';
import { InvoicePaper, sampleInvoice } from '../../papers/invoice';
import { PayPaper, TripPaper, VoucherPaper, samplePay, sampleTrip, sampleVoucher } from '../../papers/guest';
import { FormPaper, RoomingPaper, sampleForm, sampleRooming } from '../../papers/office';
import progress from '../../config/progress.json';

const LIVE = location.hostname === 'safaritechlab.com';
type Mine = { design: string; accent: string; logo: string; from: string };
const KINDS: { name: string; to: string; show: (m: Mine, pro: boolean) => ReactNode }[] = [
  { name: 'Invoices', to: '/desk/invoice', show: (m, pro) => <InvoicePaper d={{ ...sampleInvoice(), ...m }} pro={pro} /> },
  { name: 'Vouchers', to: '/desk/guest-voucher', show: (m) => <VoucherPaper d={{ ...sampleVoucher(), ...m }} /> },
  { name: 'Itineraries', to: '/desk/itinerary', show: (m) => <TripPaper d={{ ...sampleTrip(), ...m }} /> },
  { name: 'Rooming lists', to: '/desk/rooming-list', show: (m) => <RoomingPaper d={{ ...sampleRooming(), ...m }} /> },
  { name: 'Forms', to: '/desk/templates', show: (m) => <FormPaper d={{ ...sampleForm(), ...m }} company={company().name} /> },
  { name: 'Pay cards', to: '/desk/pay-card', show: (m, pro) => <PayPaper d={{ ...samplePay(), ...m }} pro={pro} /> }
];
const mineOf = (d: Design): Mine => ({ design: d.id, accent: d.accents[0], logo: company().logo, from: myAddress() || 'Sample Safaris\nArusha, Tanzania\nhello@example.com' });
const Shot = ({ k, d, children }: { k: (typeof KINDS)[number]; d: Design; children: ReactNode }) => (
  <Link to={`${k.to}?design=${d.id}`}>
    <div className="wall-shot" aria-hidden="true">
      <Fit onePage>{k.show(mineOf(d), d.tier === 'pro')}</Fit>
    </div>
    <div className="wall-cap">{children}</div>
  </Link>
);

// Every paper as it really looks, in the visitor's own name once they have given it. Click one and type on it.
export default function Papers() {
  const [query, setQuery] = useSearchParams();
  const [newer, setNewer] = useState(false);
  const set = DESIGNS.find((d) => d.id === query.get('set'));
  const kind = KINDS.find((k) => k.name === query.get('kind')) ?? KINDS[0];
  // On the preview address only: notice when a newer build is up, and say so instead of reloading under someone's hands.
  useEffect(() => {
    if (LIVE) return;
    const t = setInterval(
      () =>
        fetch('/progress.json', { cache: 'no-store' })
          .then((r) => r.json())
          .then((p) => setNewer(p.step !== progress.step))
          .catch(() => {}),
      30_000
    );
    return () => clearInterval(t);
  }, []);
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
        <p>
          Click one and type on it. What you see is what downloads. The ones you keep are in <Link to="/my-papers">My papers</Link>.
        </p>
      </header>
      {!LIVE && (
        <section className="ed-pro" aria-label="Progress">
          <p>
            <b>Preview for the founder, step {progress.step}.</b> {progress.now} Next: {progress.next.join(', ')}.
          </p>
          {newer && (
            <button className="press btn" type="button" onClick={() => location.reload()}>
              Something new is ready. Show it
            </button>
          )}
        </section>
      )}
      {set ? (
        <section>
          <button className="tactile desk-mini" type="button" onClick={() => setQuery({ kind: kind.name })}>
            All looks
          </button>
          <h2 className="wall-h">
            {set.name}, the whole set <span className={`tier ${set.tier}`}>{set.tier === 'pro' ? 'Paid' : 'Free'}</span>
          </h2>
          <div className="wall-grid">
            {KINDS.map((k) => (
              <Shot key={k.name} k={k} d={set}>
                <b>{k.name.replace(/ies$/, 'y').replace(/s$/, '')}</b>
              </Shot>
            ))}
          </div>
        </section>
      ) : (
        <section>
          <div className="desk-seg" role="group" aria-label="Which paper?">
            {KINDS.map((k) => (
              <button key={k.name} type="button" aria-pressed={k === kind} onClick={() => setQuery({ kind: k.name }, { replace: true })}>
                {k.name}
              </button>
            ))}
          </div>
          <div className="wall-grid">
            {DESIGNS.map((d) => (
              <div key={d.id}>
                <Shot k={kind} d={d}>
                  <b>{d.name}</b>
                  <span className={`tier ${d.tier}`}>{d.tier === 'pro' ? 'Paid' : 'Free'}</span>
                  <span>{d.line}</span>
                </Shot>
                <button className="wall-set" type="button" onClick={() => setQuery({ set: d.id, kind: kind.name })}>
                  See the whole set
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
