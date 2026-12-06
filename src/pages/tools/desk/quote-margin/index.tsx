import { useState } from 'react';
import { Field, num } from '../ui';
import { Pricing, quote } from '../service';

export default function QuoteMargin() {
  const [cost, setCost] = useState('');
  const [people, setPeople] = useState('2');
  const [mode, setMode] = useState<Pricing>('markup');
  const [percent, setPercent] = useState('20');
  const [commission, setCommission] = useState('0');
  const q = cost.trim()
    ? quote(+cost, +percent, mode, +commission, +people)
    : null;

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-form">
          <Field label="Your total cost for the trip">
            <input
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              inputMode="decimal"
              placeholder="4800"
            />
          </Field>
          <Field label="Travellers">
            <input
              value={people}
              onChange={(e) => setPeople(e.target.value)}
              inputMode="numeric"
            />
          </Field>
        </div>
        <div className="desk-seg" role="group" aria-label="How you price">
          <button
            aria-pressed={mode === 'markup'}
            onClick={() => setMode('markup')}
          >
            Markup on cost
          </button>
          <button
            aria-pressed={mode === 'margin'}
            onClick={() => setMode('margin')}
          >
            Margin on price
          </button>
        </div>
        <div className="desk-form">
          <Field label={mode === 'markup' ? 'Markup %' : 'Margin %'}>
            <input
              value={percent}
              onChange={(e) => setPercent(e.target.value)}
              inputMode="decimal"
            />
          </Field>
          <Field label="Agent commission %">
            <input
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
              inputMode="decimal"
            />
          </Field>
        </div>
        <p className="desk-note">
          Markup is added on top of your cost. Margin is the share of the price
          you keep. 25% markup is the same as 20% margin. Commission is taken
          off the price you quote.
        </p>
      </div>
      <div className="desk-out">
        <h2>Price to quote</h2>
        {q ? (
          <>
            <div className="desk-big">{num(q.gross)}</div>
            <dl className="desk-rows">
              <div>
                <dt>Per person</dt>
                <dd>{num(q.perPerson)}</dd>
              </div>
              <div>
                <dt>Agent commission</dt>
                <dd>{num(q.commission)}</dd>
              </div>
              <div>
                <dt>You receive</dt>
                <dd>{num(q.net)}</dd>
              </div>
              <div>
                <dt>Your profit</dt>
                <dd>{num(q.profit)}</dd>
              </div>
              <div>
                <dt>Margin / markup</dt>
                <dd>
                  {num(q.margin, 1)}% / {num(q.markup, 1)}%
                </dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="desk-note">
            {cost.trim()
              ? 'Check the numbers: margin and commission must be under 100%.'
              : 'Type your cost. The price appears here.'}
          </p>
        )}
      </div>
    </div>
  );
}
