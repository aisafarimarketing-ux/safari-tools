import { useState } from 'react';
import { Icon } from '@iconify/react';
import all from '../../../../config/templates.json';
import { Field, save } from '../ui';
import { docx, isHeading } from '../docx';
import { sheet } from '../pdfdoc';

type Template = (typeof all)[number];

// The template as plain text the operator can edit: title, then sections in capitals, tick boxes as "[ ]".
export function asText(t: Template, company: string) {
  const out = [t.title, ''];
  for (const s of t.sections) {
    out.push(s.heading.toUpperCase());
    if (s.intro) out.push(s.intro);
    for (const item of s.items) out.push(t.kind === 'checklist' ? `[ ] ${item}` : item);
    out.push('');
  }
  const text = out.join('\n').trimEnd();
  return company.trim() ? text.replace(/\[company name\]/gi, company.trim()) : text;
}

export default function Templates() {
  const [id, setId] = useState('');
  const [company, setCompany] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const t = all.find((x) => x.id === id);

  const open = (x: Template) => {
    setId(x.id);
    setText(asText(x, company));
    setError('');
    window.scrollTo({ top: 0 });
  };
  const file = (ext: string) => `${id}.${ext}`;

  const pdf = async () => {
    setError('');
    try {
      const d = await sheet();
      const lines = text.replace(/\r/g, '').split('\n');
      const first = lines.findIndex((l) => l.trim());
      lines.forEach((raw, i) => {
        const line = raw.trim();
        if (!line) {
          d.y -= 8;
          return;
        }
        const title = i === first;
        const head = !title && isHeading(line);
        const size = title ? 18 : head ? 12.5 : 10.5;
        const wrapped = d.wrap(head ? line.charAt(0) + line.slice(1).toLowerCase() : line, d.R - d.L, size, { b: title || head });
        if (head) d.y -= 10;
        for (const w of wrapped) {
          if (d.y < 60) d.newPage();
          d.text(w, d.L, d.y, { size, b: title || head });
          d.y -= size + 5;
        }
        if (title) d.y -= 8;
      });
      save(await d.blob(), file('pdf'));
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
  };

  if (!t)
    return (
      <div className="desk">
        <div className="desk-form">
          <Field label="Your company name (goes into the documents)" wide>
            <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
          </Field>
        </div>
        <ul className="desk-docs">
          {all.map((x) => (
            <li key={x.id}>
              <button onClick={() => open(x)}>
                <span className="desk-doc-name">{x.title}</span>
                <span className="desk-doc-line">{x.line}</span>
                <Icon icon="tabler:arrow-right" width={18} />
              </button>
            </li>
          ))}
        </ul>
        <p className="desk-note">Each one is a starting point written from real documents of its kind. Change it to fit how you work.</p>
      </div>
    );

  return (
    <div className="desk">
      <div className="desk-actions">
        <button className="tactile desk-mini" onClick={() => setId('')}>
          <Icon icon="tabler:arrow-left" width={18} /> All documents
        </button>
      </div>
      {t.caution && <p className="desk-caution">{t.caution}</p>}
      <div className="desk-form">
        <Field label={`${t.title}: edit anything, fill the [blanks]`} wide>
          <textarea className="desk-doc" value={text} onChange={(e) => setText(e.target.value)} spellCheck />
        </Field>
      </div>
      {error && <p className="desk-error">{error}</p>}
      <div className="desk-actions">
        <button className="press btn btn-ink" onClick={async () => save(await docx(text), file('docx'))}>
          <Icon icon="tabler:download" width={20} /> Download Word file
        </button>
        <button className="tactile desk-mini" onClick={pdf}>
          PDF
        </button>
        <button className="tactile desk-mini" onClick={() => save(new Blob([text], { type: 'text/plain' }), file('txt'))}>
          Text
        </button>
      </div>
      <p className="desk-note">
        Written in our own words after reading these published documents:{' '}
        {t.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ', '}
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.name}
            </a>
          </span>
        ))}
        . {t.note}
      </p>
    </div>
  );
}
