import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { changeRates } from '../extras';
import { xlsx } from '../tables';
import { markToolUsed } from '../../../../lib/safari';

const SAMPLE = 'Season\tAdult\tChild\nHigh\t1,250\t625\nShoulder\t980\t490\nLow\t760\t380';

export default function RatesChange() {
  const [text, setText] = useState('');
  const [percent, setPercent] = useState('8');
  const [round, setRound] = useState(5);
  const [copied, setCopied] = useState(false);
  const rows = useMemo(() => changeRates(text, +percent || 0, round), [text, percent, round]);
  const changed = rows.flat().filter((c) => c.changed).length;
  const cols = Math.max(0, ...rows.map((r) => r.length));
  const plain = rows.map((r) => r.map((c) => c.out).join('\t')).join('\n');

  return (
    <div className="desk">
      <div className="desk-form">
        <Field label="Paste your rates: copy the cells in Excel and paste them here" wide>
          <textarea
            className="desk-paste"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCopied(false);
            }}
            placeholder={SAMPLE}
          />
        </Field>
        <Field label="Change by %: 8 raises, -5 lowers">
          <input value={percent} onChange={(e) => setPercent(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Round each price to">
          <select value={round} onChange={(e) => setRound(+e.target.value)}>
            <option value={0}>Do not round</option>
            <option value={1}>The nearest 1</option>
            <option value={5}>The nearest 5</option>
            <option value={10}>The nearest 10</option>
          </select>
        </Field>
      </div>
      <div className="desk-actions">
        <button className="tactile desk-mini" onClick={() => setText(SAMPLE)}>
          Try a sample
        </button>
      </div>
      {changed > 0 && (
        <div className="desk-out">
          <h2>
            {changed} {changed === 1 ? 'price' : 'prices'} changed by {+percent > 0 ? '+' : ''}
            {+percent || 0}%
          </h2>
          <div className="desk-scroll">
            <table className="desk-grid">
              <tbody>
                {rows.slice(0, 40).map((r, i) => (
                  <tr key={i}>
                    {Array.from({ length: cols }, (_, c) => (
                      <td key={c} className={r[c]?.changed ? 'hit' : ''}>
                        {r[c]?.out ?? ''}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="desk-note">Words, dates and years are left as they are. Check that a year such as 2027 did not sit in a cell on its own.</p>
          <div className="desk-actions">
            <button
              className="press btn btn-ink"
              onClick={async () => {
                await navigator.clipboard.writeText(plain);
                setCopied(true);
                markToolUsed();
              }}
            >
              <Icon icon={copied ? 'tabler:check' : 'tabler:copy'} width={20} /> {copied ? 'Copied. Paste into Excel' : 'Copy to paste into Excel'}
            </button>
            <button className="tactile desk-mini" onClick={async () => save(await xlsx([{ name: 'New rates', rows: rows.map((r) => r.map((c) => c.out)) }]), 'new-rates.xlsx')}>
              Download Excel file
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
