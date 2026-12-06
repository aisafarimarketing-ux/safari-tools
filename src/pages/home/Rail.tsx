import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { PremiumApps, StillMissing } from './Highlights';
import { useToday } from '../../lib/today';
import { num } from '../tools/desk/ui';
import { timeIn } from '../tools/desk/world-clock';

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

export default function Rail() {
  return (
    <aside className="rail">
      <div className="col-label col-premium">Premium</div>
      <PremiumApps />
      <TodayPanel />
      <StillMissing />
    </aside>
  );
}
