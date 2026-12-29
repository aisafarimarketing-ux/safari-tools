import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Field, save } from '../ui';
import { docx } from '../docx';
import { company } from '../../../../lib/company';
import { Editor, myAddress, useDraft } from '../../../../papers/Editor';
import { FORMS, FormPaper, blankForm, formOf, isHeading, openBlanks, originalText, plainForm, sampleForm, textOf, typeForm } from '../../../../papers/office';

const GROUPS = [...new Set(FORMS.map((t) => t.group))];
const SHORT: Record<string, string> = { 'Guests and reservations': 'Guests', 'Camp and operations': 'Camp', 'Sales and office': 'Office' };

export default function Templates() {
  const name = company().name;
  const { d, setD, put } = useDraft('desk.form', () => ({ ...blankForm(), from: myAddress() }));
  // /desk/templates?form=guest-waiver opens that form.
  const asked = useSearchParams()[0].get('form');
  useEffect(() => {
    const f = FORMS.find((x) => x.id === asked);
    if (f) {
      put({ form: f.id });
      setGroup(f.group);
    }
  }, [asked, put]);
  const t = formOf(d.form);
  const text = textOf(d, name);
  const [group, setGroup] = useState(t.group);
  const [part, setPart] = useState(0);
  // Each form keeps its own changes, so looking at another one loses nothing.
  const write = (f: (now: string) => string) => setD((o) => ({ ...o, texts: { ...o.texts, [o.form]: f(textOf(o, name)) } }));

  // The words, cut at the headings: one part at a time fits the panel.
  const lines = text.split('\n');
  const starts = [0, ...lines.flatMap((l, n) => (n && isHeading(l.trim()) ? [n] : []))];
  const i = Math.min(part, starts.length - 1);
  const [from, to] = [starts[i], starts[i + 1] ?? lines.length];
  const blanks = openBlanks(text);
  const title = lines.find((l) => l.trim())?.trim() ?? '';
  const changed = d.form in d.texts;

  const tabs = [
    {
      name: 'Form',
      icon: 'tabler:clipboard-list',
      body: (
        <>
          <div className="desk-seg" role="group" aria-label="Kind of form">
            {GROUPS.map((g) => (
              <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>
                {SHORT[g] ?? g}
              </button>
            ))}
          </div>
          <div className="ed-forms">
            {FORMS.filter((x) => x.group === group).map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={x.id === d.form}
                title={x.line}
                onClick={() => {
                  put({ form: x.id });
                  setPart(0);
                }}
              >
                {x.title}
              </button>
            ))}
          </div>
          {t.caution && <p className="desk-note">{t.caution}</p>}
        </>
      )
    },
    {
      name: 'Words',
      icon: 'tabler:edit',
      body: (
        <>
          <div className="ed-daybar" role="group" aria-label="Which part?">
            {starts.map((_, n) => (
              <button key={n} type="button" aria-pressed={n === i} aria-label={n ? `Part ${n}` : 'Title'} onClick={() => setPart(n)}>
                {n || 'Top'}
              </button>
            ))}
          </div>
          <textarea
            className="ed-words"
            aria-label="The words of this part"
            spellCheck
            value={lines.slice(from, to).join('\n').replace(/\n$/, '')}
            onChange={(e) => write(() => [...lines.slice(0, from), ...e.target.value.split('\n'), ...(to < lines.length ? [''] : []), ...lines.slice(to)].join('\n'))}
          />
          <p className="desk-note">One thing per line. Four underscores make a box to write in, [ ] makes a tick box, CAPITALS make a heading.</p>
          <div className="desk-form">
            <Field label="Your company" wide>
              <textarea value={d.from} onChange={(e) => put({ from: e.target.value })} />
            </Field>
          </div>
        </>
      )
    },
    {
      name: 'Source',
      icon: 'tabler:book',
      body: (
        <>
          <p className="ed-source">
            Written in our own words after reading these published documents:{' '}
            {t.sources.map((s, n) => (
              <span key={s.url}>
                {n > 0 && ', '}
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.name}
                </a>
              </span>
            ))}
            . {t.note}
          </p>
          <button className="tactile desk-mini" type="button" disabled={!changed} onClick={() => setD((o) => ({ ...o, texts: without(o.texts, o.form) }))}>
            Put the original words back
          </button>
        </>
      )
    }
  ];
  const file = d.form;
  return (
    <Editor
      d={d}
      put={put}
      onType={(k, v) => (k === 'from' ? put({ from: v }) : write((now) => typeForm(now, k, v)))}
      render={(p) => <FormPaper {...p} company={name} />}
      sample={sampleForm}
      fresh={() => ({ ...d, texts: without(d.texts, d.form) })}
      name={title || t.title}
      who=""
      ready={!!title}
      missing="Give the form a name"
      note={blanks ? `${blanks} [${blanks === 1 ? 'blank' : 'blanks'}] still to fill` : ''}
      extras={[
        { name: 'Download for Word', run: async () => save(await docx(plainForm(text)), `${file}.docx`) },
        { name: 'Download as text', run: () => save(new Blob([plainForm(text)], { type: 'text/plain' }), `${file}.txt`) }
      ]}
      tabs={tabs}
      first={originalText(d.form, name) === text ? 'Form' : 'Words'}
    />
  );
}

const without = (texts: Record<string, string>, id: string) => Object.fromEntries(Object.entries(texts).filter(([k]) => k !== id));
