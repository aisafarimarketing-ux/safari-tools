import { useState } from 'react';
import { Field } from '../ui';

// East Africa Time is UTC+3 all year (no summer time), so a typed time maps to one instant.
export const CITIES = [
  { name: 'London', zone: 'Europe/London' },
  { name: 'Frankfurt', zone: 'Europe/Berlin' },
  { name: 'New York', zone: 'America/New_York' },
  { name: 'Los Angeles', zone: 'America/Los_Angeles' },
  { name: 'Dubai', zone: 'Asia/Dubai' },
  { name: 'Mumbai', zone: 'Asia/Kolkata' },
  { name: 'Sydney', zone: 'Australia/Sydney' }
];

export const timeIn = (at: Date, zone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit'
  }).format(at);

const nowInEastAfrica = () =>
  new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 16);

export default function WorldClock() {
  const [when, setWhen] = useState(nowInEastAfrica);
  const at = new Date(`${when}:00+03:00`);
  const ok = !Number.isNaN(at.getTime());

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Time in Nairobi, Arusha, Kampala (East Africa)" wide>
            <input
              type="datetime-local"
              value={when}
              onChange={(e) => setWhen(e.target.value)}
            />
          </Field>
        </div>
        <div className="desk-actions">
          <button
            className="tactile desk-mini"
            onClick={() => setWhen(nowInEastAfrica())}
          >
            Now
          </button>
        </div>
        <p className="desk-note">
          Europe and America change their clocks twice a year. East Africa does
          not, so the gap moves by an hour.
        </p>
      </div>
      <div className="desk-out">
        <h2>For your guest it is</h2>
        {ok ? (
          <dl className="desk-rows">
            {CITIES.map((c) => (
              <div key={c.zone}>
                <dt>{c.name}</dt>
                <dd>{timeIn(at, c.zone)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="desk-note">Pick a date and time.</p>
        )}
      </div>
    </div>
  );
}
