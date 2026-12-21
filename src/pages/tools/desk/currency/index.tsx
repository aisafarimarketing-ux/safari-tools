import { useState } from 'react';
import { Field, num } from '../ui';
import { convert } from '../service';
import { useToday } from '../../../../lib/today';

const CODES = ['USD', 'EUR', 'GBP', 'KES', 'TZS', 'UGX', 'RWF', 'ZAR'];

export default function Currency() {
  const today = useToday();
  const [amount, setAmount] = useState('100');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('TZS');
  const [spread, setSpread] = useState('0');
  const rates = today.data?.rates;
  const out = rates
    ? convert(+amount, from, to, rates.perUsd, +spread || 0)
    : null;

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Amount" wide>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
            />
          </Field>
          <Field label="From">
            <select value={from} onChange={(e) => setFrom(e.target.value)}>
              {CODES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="To">
            <select value={to} onChange={(e) => setTo(e.target.value)}>
              {CODES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Your margin on the rate %" wide>
            <input
              value={spread}
              onChange={(e) => setSpread(e.target.value)}
              inputMode="decimal"
            />
          </Field>
        </div>
        <p className="desk-note">
          This is a daily reference rate, not your bank’s rate. Add your own
          margin to cover what the bank or bureau takes.
        </p>
      </div>
      <div className="desk-out">
        <h2>
          {num(+amount || 0)} {from} is
        </h2>
        {out ? (
          <>
            <div className="desk-big">
              {num(out.value)} {to}
            </div>
            <dl className="desk-rows">
              <div>
                <dt>
                  1 {from} in {to}
                </dt>
                <dd>{num(out.rate, out.rate < 1 ? 5 : 2)}</dd>
              </div>
              <div>
                <dt>Rate dated</dt>
                <dd>{rates!.date}</dd>
              </div>
            </dl>
            <p className="desk-note">
              Rates from <a href="https://frankfurter.dev">Frankfurter</a>.
            </p>
          </>
        ) : (
          <p className="desk-note">
            {today.state === 'loading'
              ? 'Getting today’s rates.'
              : 'Today’s rates are not available right now. Try again in a few minutes.'}
          </p>
        )}
      </div>
    </div>
  );
}
