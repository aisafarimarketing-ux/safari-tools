import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { markToolUsed } from '../../../../lib/safari';
import { How, cell, clean } from './clean';

const ONLY = [['lines', 'Whole lines'], ['emails', 'Only emails'], ['phones', 'Only phone numbers']] as const;

export default function CleanList() {
  const [text, setText] = useState('');
  const [how, setHow] = useState<How>({ only: 'lines', sort: true });
  const [copied, setCopied] = useState(false);
  const { out, repeats } = useMemo(() => clean(text, how), [text, how]);
  const list = out.join('\n');
  return (
    <div className="desk">
      <div className="desk-actions">
        <div className="desk-seg" role="group" aria-label="Keep">
          {ONLY.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={how.only === id} onClick={() => setHow({ ...how, only: id })}>
              {label}
            </button>
          ))}
        </div>
        <label className="desk-check">
          <input type="checkbox" checked={how.sort} onChange={(e) => setHow({ ...how, sort: e.target.checked })} />
          <span>Put in order</span>
        </label>
      </div>
      <div className="desk-cols">
        <Field label="Paste your list">
          <textarea
            className="desk-paste"
            style={{ minHeight: 320 }}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCopied(false);
            }}
          />
        </Field>
        <Field label={`Clean list: ${out.length}${repeats ? `, ${repeats} ${repeats === 1 ? 'repeat' : 'repeats'} removed` : ''}`}>
          <textarea className="desk-paste" style={{ minHeight: 320 }} readOnly value={list} />
        </Field>
      </div>
      <div className="desk-actions">
        <button className="press btn btn-yellow" type="button" disabled={!out.length} onClick={() => save(new Blob(['﻿' + out.map(cell).join('\r\n')], { type: 'text/csv' }), 'clean-list.csv')}>
          <Icon icon="tabler:download" width={20} /> Download for Excel
        </button>
        <button
          className="tactile desk-mini"
          type="button"
          disabled={!out.length}
          onClick={() =>
            navigator.clipboard.writeText(list).then(
              () => {
                setCopied(true);
                markToolUsed();
              },
              () => setCopied(false)
            )
          }
        >
          <Icon icon={copied ? 'tabler:check' : 'tabler:copy'} width={18} /> {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="desk-note">Write only to people who agreed to hear from you.</p>
    </div>
  );
}
