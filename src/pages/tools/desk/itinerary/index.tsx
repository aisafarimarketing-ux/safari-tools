import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Field } from '../ui';
import { Editor, myAddress, useDraft } from '../../../../papers/Editor';
import { TripPaper, applyTrip, blankDay, blankTrip, sampleTrip } from '../../../../papers/guest';

const fresh = () => ({ ...blankTrip(), from: myAddress() });

export default function Itinerary() {
  const { d, setD, put } = useDraft('desk.itinerary', fresh);
  const [day, setDay] = useState(0);
  const i = Math.min(day, d.days.length - 1);
  const x = d.days[i];
  const set = (k: 'title' | 'guests' | 'start' | 'included' | 'not' | 'from') => (e: { target: { value: string } }) => put({ [k]: e.target.value });
  const type = (k: string, v: string) => setD((o) => applyTrip(o, k, v));
  const ready = !!d.title.trim() && d.days.some((y) => y.place.trim() || y.plan.trim());
  const tabs = [
    {
      name: 'Trip',
      icon: 'tabler:map-2',
      body: (
        <div className="desk-form">
          <Field label="Name of the trip" wide>
            <input value={d.title} onChange={set('title')} placeholder="Northern Tanzania" maxLength={90} />
          </Field>
          <Field label="Guests">
            <input value={d.guests} onChange={set('guests')} placeholder="2 adults" />
          </Field>
          <Field label="First day">
            <input type="date" value={d.start} onChange={set('start')} />
          </Field>
          <Field label="Your company and contact" wide>
            <textarea value={d.from} onChange={set('from')} />
          </Field>
        </div>
      )
    },
    {
      name: 'Days',
      icon: 'tabler:calendar-event',
      body: (
        <>
          <div className="ed-daybar" role="group" aria-label="Which day?">
            {d.days.map((_, n) => (
              <button key={n} type="button" aria-pressed={n === i} aria-label={`Day ${n + 1}`} onClick={() => setDay(n)}>
                {n + 1}
              </button>
            ))}
            <button
              type="button"
              aria-label="Add a day"
              disabled={d.days.length >= 40}
              onClick={() => {
                put({ days: [...d.days.slice(0, i + 1), blankDay, ...d.days.slice(i + 1)] });
                setDay(i + 1);
              }}
            >
              <Icon icon="tabler:plus" width={18} />
            </button>
          </div>
          <div className="desk-form">
            <Field label={`Day ${i + 1}: place`} wide>
              <input value={x.place} onChange={(e) => type(`day.${i}.place`, e.target.value)} placeholder="Arusha to Tarangire" />
            </Field>
            <Field label="What happens" wide>
              <textarea value={x.plan} onChange={(e) => type(`day.${i}.plan`, e.target.value)} />
            </Field>
            <Field label="Night at" wide>
              <input value={x.sleep} onChange={(e) => type(`day.${i}.sleep`, e.target.value)} />
            </Field>
          </div>
          {d.days.length > 1 && (
            <button className="tactile desk-mini" type="button" onClick={() => put({ days: d.days.filter((_, n) => n !== i) })}>
              Remove day {i + 1}
            </button>
          )}
        </>
      )
    },
    {
      name: 'Included',
      icon: 'tabler:checklist',
      body: (
        <div className="desk-form">
          <Field label="Included: one per line" wide>
            <textarea value={d.included} onChange={set('included')} style={{ minHeight: 130 }} />
          </Field>
          <Field label="Not included: one per line" wide>
            <textarea value={d.not} onChange={set('not')} style={{ minHeight: 130 }} />
          </Field>
        </div>
      )
    }
  ];
  return <Editor d={d} put={put} onType={type} render={(p) => <TripPaper {...p} />} sample={sampleTrip} fresh={fresh} name={d.title || 'Itinerary'} who={d.guests} ready={ready} missing="Add a name for the trip and one day" tabs={tabs} />;
}
