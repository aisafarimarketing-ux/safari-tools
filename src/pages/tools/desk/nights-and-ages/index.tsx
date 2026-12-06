import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Field } from '../ui';
import { ageOn, nights } from '../service';

export default function NightsAndAges() {
  const [arrive, setArrive] = useState('');
  const [depart, setDepart] = useState('');
  const [kids, setKids] = useState<string[]>(['']);
  const stay = arrive && depart ? nights(arrive, depart) : null;

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Arrival">
            <input
              type="date"
              value={arrive}
              onChange={(e) => setArrive(e.target.value)}
            />
          </Field>
          <Field label="Departure">
            <input
              type="date"
              value={depart}
              onChange={(e) => setDepart(e.target.value)}
            />
          </Field>
          {kids.map((k, i) => (
            <Field key={i} label={`Child ${i + 1} date of birth`}>
              <input
                type="date"
                value={k}
                onChange={(e) =>
                  setKids(kids.map((v, n) => (n === i ? e.target.value : v)))
                }
              />
            </Field>
          ))}
        </div>
        <div className="desk-actions">
          <button
            className="tactile desk-mini"
            onClick={() => setKids([...kids, ''])}
          >
            <Icon icon="tabler:plus" width={18} /> Add a child
          </button>
        </div>
      </div>
      <div className="desk-out">
        <h2>The stay</h2>
        {stay ? (
          <>
            <div className="desk-big">
              {stay.nights} {stay.nights === 1 ? 'night' : 'nights'}
            </div>
            <dl className="desk-rows">
              <div>
                <dt>Days, counting both ends</dt>
                <dd>{stay.days}</dd>
              </div>
              {kids.map((k, i) => {
                if (!k) return null;
                const a = ageOn(k, arrive);
                const b = ageOn(k, depart);
                return (
                  <div key={i}>
                    <dt>Child {i + 1} on arrival</dt>
                    <dd>
                      {a === null
                        ? 'not born yet'
                        : `${a} ${a === 1 ? 'year' : 'years'}${
                            b !== null && b !== a
                              ? `, turns ${b} during the trip`
                              : ''
                          }`}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="desk-note">
              Most camps price a child by age on the day of arrival. Check each
              camp’s own rule.
            </p>
          </>
        ) : (
          <p className="desk-note">
            {arrive && depart
              ? 'Departure is before arrival.'
              : 'Pick both dates. The nights appear here.'}
          </p>
        )}
      </div>
    </div>
  );
}
