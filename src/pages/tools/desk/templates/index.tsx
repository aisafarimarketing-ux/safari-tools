import { useState } from 'react';
import { Icon } from '@iconify/react';
import all from '../../../../config/templates.json';
import { Field, save } from '../ui';
import { docx } from '../docx';
import { textPdf } from '../kit';
import { company as saved } from '../../../../lib/company';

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
  const [company, setCompany] = useState(() => saved().name);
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
      save(await textPdf(text, { ...saved(), name: company.trim() || saved().name }), file('pdf'));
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
        {[...new Set(all.map((x) => x.group))].map((g) => (
          <section key={g} className="desk-doc-group">
            <h2>{g}</h2>
            <ul className="desk-docs">
              {all
                .filter((x) => x.group === g)
                .map((x) => (
                  <li key={x.id}>
                    <button onClick={() => open(x)}>
                      <span className="desk-doc-name">{x.title}</span>
                      <span className="desk-doc-line">{x.line}</span>
                      <Icon icon="tabler:arrow-right" width={18} />
                    </button>
                  </li>
                ))}
            </ul>
          </section>
        ))}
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
