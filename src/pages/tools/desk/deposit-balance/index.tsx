import { useState } from 'react';
import { Field, num } from '../ui';
import { depositSplit } from '../extras';

export default function DepositBalance() {
  const [total, setTotal] = useState('');
  const [percent, setPercent] = useState('30');
  const [paid, setPaid] = useState('0');
  const d = total.trim() ? depositSplit(+total, +percent, +paid || 0) : null;

  return (
    <div className="desk-cols">
      <div className="desk-form">
        <Field label="Total price of the trip" wide>
          <input value={total} onChange={(e) => setTotal(e.target.value)} inputMode="decimal" placeholder="6400" />
        </Field>
        <Field label="Deposit %">
          <input value={percent} onChange={(e) => setPercent(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Paid so far">
          <input value={paid} onChange={(e) => setPaid(e.target.value)} inputMode="decimal" />
        </Field>
      </div>
      <div className="desk-out">
        <h2>Still to pay</h2>
        {d ? (
          <>
            <div className="desk-big">{num(d.balance)}</div>
            <dl className="desk-rows">
              <div>
                <dt>Deposit ({num(+percent || 0, 0)}%)</dt>
                <dd>{num(d.deposit)}</dd>
              </div>
              <div>
                <dt>Deposit still missing</dt>
                <dd>{num(d.depositDue)}</dd>
              </div>
              <div>
                <dt>Paid so far</dt>
                <dd>{num(d.paid)}</dd>
              </div>
              <div>
                <dt>Balance after the deposit is in</dt>
                <dd>{num(d.afterDeposit)}</dd>
              </div>
            </dl>
            {d.over > 0 && <p className="desk-note">The guest has paid {num(d.over)} more than the total. Check the numbers or plan a refund.</p>}
          </>
        ) : (
          <p className="desk-note">{total.trim() ? 'Check the numbers: the total must be above zero and the deposit between 0 and 100%.' : 'Type the total price. The balance appears here.'}</p>
        )}
      </div>
    </div>
  );
}
