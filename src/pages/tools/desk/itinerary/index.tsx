import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { sheet } from '../pdfdoc';
import { company, contactLines } from '../../../../lib/company';

type Day = { place: string; sleep: string; plan: string };
type Trip = { title: string; guests: string; start: string; included: string; not: string; days: Day[] };
const blank: Day = { place: '', sleep: '', plan: '' };
const EMPTY: Trip = { title: '', guests: '', start: '', included: '', not: '', days: [blank, blank, blank] };
const KEY = 'desk.itinerary';

const dateOf = (start: string, n: number) => {
  const d = new Date(start + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(',', '');
};

export default function Itinerary() {
  // The draft is kept on this device, so a closed tab does not lose the typing.
  const [t, setT] = useState<Trip>(() => {
    try {
      return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
      return EMPTY;
    }
  });
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(t));
    } catch {
      /* private window: the draft lasts as long as the tab */
    }
  }, [t]);
  const set = (k: 'title' | 'guests' | 'start' | 'included' | 'not') => (e: { target: { value: string } }) => setT({ ...t, [k]: e.target.value });
  const setDay = (i: number, patch: Partial<Day>) => setT({ ...t, days: t.days.map((d, n) => (n === i ? { ...d, ...patch } : d)) });
  const ready = t.title.trim() && t.days.some((d) => d.place.trim() || d.plan.trim());

  const make = async () => {
    setError('');
    try {
      const c = company();
      const d = await sheet();
      const h = await d.logo(c.logo || null, 170, 64);
      if (!h && c.name) d.text(c.name, d.L, 780, { head: true, size: 18, accent: true });
      contactLines(c).forEach((line, i) => d.text(line, d.R, 790 - i * 13, { size: 9, right: true, soft: true }));
      d.y = 700;
      const room = (need: number) => {
        if (d.y - need < 60) d.newPage();
      };
      for (const line of d.wrap(t.title, d.R - d.L, 26, { head: true })) {
        d.text(line, d.L, d.y, { head: true, size: 26, accent: true });
        d.y -= 31;
      }
      const under = [t.guests, t.start && `${dateOf(t.start, 0)} to ${dateOf(t.start, t.days.length - 1)}`, `${t.days.length} ${t.days.length === 1 ? 'day' : 'days'}`].filter(Boolean).join('  |  ');
      for (const line of d.wrap(under, d.R - d.L)) {
        d.text(line, d.L, d.y, { soft: true });
        d.y -= 16;
      }
      d.y -= 20;
      t.days.forEach((x, i) => {
        const plan = x.plan.trim() ? d.wrap(x.plan.trim(), d.R - d.L - 90) : [];
        room(64 + Math.min(plan.length, 3) * 15);
        d.rule(d.y + 18);
        d.text(`Day ${i + 1}`, d.L, d.y - 2, { head: true, size: 15, accent: true });
        if (t.start) d.text(dateOf(t.start, i).split(' ').slice(0, 3).join(' '), d.L, d.y - 18, { size: 9, soft: true });
        for (const line of d.wrap(x.place, d.R - d.L - 90, 13, { b: true })) {
          d.text(line, d.L + 90, d.y - 2, { b: true, size: 13 });
          d.y -= 18;
        }
        for (const line of plan) {
          room(16);
          d.text(line, d.L + 90, d.y);
          d.y -= 15;
        }
        if (x.sleep.trim()) {
          room(20);
          d.text(`Night: ${x.sleep.trim()}`, d.L + 90, d.y - 3, { soft: true });
          d.y -= 18;
        }
        d.y -= 24;
      });
      for (const [head, body] of [['Included', t.included], ['Not included', t.not]]) {
        if (!body.trim()) continue;
        room(60);
        d.text(head, d.L, d.y, { head: true, size: 14, accent: true });
        d.y -= 20;
        for (const line of d.wrap(body.trim(), d.R - d.L)) {
          room(16);
          d.text(line, d.L, d.y);
          d.y -= 15;
        }
        d.y -= 16;
      }
      save(await d.blob(), `${t.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50) || 'itinerary'}.pdf`);
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
  };

  return (
    <div className="desk">
      <div className="desk-form">
        <Field label="Name of the trip" wide>
          <input value={t.title} onChange={set('title')} placeholder="Northern Tanzania, seven days" />
        </Field>
        <Field label="Guests">
          <input value={t.guests} onChange={set('guests')} placeholder="2 adults, 1 child" />
        </Field>
        <Field label="First day">
          <input type="date" value={t.start} onChange={set('start')} />
        </Field>
      </div>
      <ol className="it-days">
        {t.days.map((x, i) => (
          <li key={i} className="it-day">
            <b>Day {i + 1}</b>
            <div>
              <Field label="Place">
                <input value={x.place} onChange={(e) => setDay(i, { place: e.target.value })} placeholder="Arusha to Tarangire" />
              </Field>
              <Field label="Night at">
                <input value={x.sleep} onChange={(e) => setDay(i, { sleep: e.target.value })} />
              </Field>
              <Field label="What happens" wide>
                <textarea value={x.plan} onChange={(e) => setDay(i, { plan: e.target.value })} />
              </Field>
            </div>
            {t.days.length > 1 && (
              <button className="desk-x" type="button" aria-label={`Remove day ${i + 1}`} onClick={() => setT({ ...t, days: t.days.filter((_, n) => n !== i) })}>
                <Icon icon="tabler:x" width={22} />
              </button>
            )}
          </li>
        ))}
      </ol>
      <div className="desk-actions">
        <button className="tactile desk-mini" type="button" disabled={t.days.length >= 40} onClick={() => setT({ ...t, days: [...t.days, blank] })}>
          <Icon icon="tabler:plus" width={18} /> Add a day
        </button>
      </div>
      <div className="desk-form">
        <Field label="Included">
          <textarea value={t.included} onChange={set('included')} />
        </Field>
        <Field label="Not included">
          <textarea value={t.not} onChange={set('not')} />
        </Field>
      </div>
      {error && <p className="desk-error">{error}</p>}
      <div className="desk-actions">
        <button className="press btn btn-yellow" type="button" disabled={!ready} onClick={make}>
          <Icon icon="tabler:download" width={20} /> Download the itinerary
        </button>
        <button className="tactile desk-mini" type="button" onClick={() => setT(EMPTY)}>
          Start a new one
        </button>
      </div>
      {!ready && <p className="desk-note">Add a name for the trip and at least one day.</p>}
    </div>
  );
}
