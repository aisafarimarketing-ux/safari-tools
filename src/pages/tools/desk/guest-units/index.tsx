import { useState } from 'react';
import { Field, num } from '../ui';
import { UNITS } from '../extras';

export default function GuestUnits() {
  const [value, setValue] = useState('100');
  const v = Number(value);
  const ok = value.trim() !== '' && Number.isFinite(v);

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="A number" wide>
            <input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" />
          </Field>
        </div>
        <p className="desk-note">
          Type one number and read it every way: a drive in miles, a luggage limit in pounds, the midday heat in Fahrenheit.
        </p>
      </div>
      <div className="desk-out">
        <h2>{ok ? num(v, 0) : 'Type a number'}</h2>
        {ok && (
          <dl className="desk-rows">
            {UNITS.map((u) => (
              <div key={u.from + u.to}>
                <dt>
                  {u.from} to {u.to}
                </dt>
                <dd>
                  {num(u.go(v), 1)} {u.to}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
