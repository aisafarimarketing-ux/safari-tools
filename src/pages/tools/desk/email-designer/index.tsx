import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { Email, Story, emailHtml } from '../email';
import { markToolUsed } from '../../../../lib/safari';

const story = (): Story => ({ title: '', text: '', link: '', image: '' });
const base: Email = { company: '', logo: '', accent: '#b53700', hero: '', headline: '', body: '', button: '', buttonLink: '', stories: [], footer: '' };
// Starting points an operator sends every year. The words are placeholders to write over.
const STARTS: { name: string; fill: Partial<Email> }[] = [
  {
    name: 'Season news',
    fill: {
      headline: 'The herds are on the move',
      body: 'A short note on what guests are seeing this month, and where we still have space.\n\nWrite two or three sentences here.',
      button: 'See the trips',
      stories: [
        { ...story(), title: 'Where the migration is now', text: 'One paragraph on the sightings this week.' },
        { ...story(), title: 'Two camps with space', text: 'Dates and room types that are still open.' }
      ]
    }
  },
  {
    name: 'New rates',
    fill: {
      headline: 'Our rates for next season',
      body: 'Our new rates are ready. The rate sheet is on the link below.\n\nSay here what changed and from which date.',
      button: 'Open the rate sheet',
      stories: []
    }
  },
  {
    name: 'Fair thank-you',
    fill: {
      headline: 'Thank you for visiting our stand',
      body: 'It was good to meet you at the fair. Here is what we talked about, and how to reach us.',
      button: 'Send us an enquiry',
      stories: [{ ...story(), title: 'What we offer', text: 'Three lines on your trips, your area and your style.' }]
    }
  }
];

export default function EmailDesigner() {
  const [m, setM] = useState<Email>(base);
  const [copied, setCopied] = useState(false);
  const set = (k: keyof Email) => (e: { target: { value: string } }) => {
    setCopied(false);
    setM({ ...m, [k]: e.target.value });
  };
  const setStory = (i: number, k: keyof Story, v: string) => setM({ ...m, stories: m.stories.map((s, n) => (n === i ? { ...s, [k]: v } : s)) });
  const html = useMemo(() => emailHtml(m), [m]);
  const ready = m.headline.trim().length > 0;

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-actions" role="group" aria-label="Start from">
          {STARTS.map((s) => (
            <button key={s.name} className="tactile desk-mini" onClick={() => setM({ ...m, ...s.fill })}>
              {s.name}
            </button>
          ))}
        </div>
        <div className="desk-form">
          <Field label="Company name">
            <input value={m.company} onChange={set('company')} autoComplete="organization" />
          </Field>
          <Field label="Your colour">
            <input type="color" value={m.accent} onChange={set('accent')} />
          </Field>
          <Field label="Logo: web address of the picture" wide>
            <input value={m.logo} onChange={set('logo')} inputMode="url" placeholder="https://yoursite.com/logo.png" />
          </Field>
          <Field label="Top picture: web address" wide>
            <input value={m.hero} onChange={set('hero')} inputMode="url" placeholder="https://yoursite.com/photos/lion.jpg" />
          </Field>
          <Field label="Headline" wide>
            <input value={m.headline} onChange={set('headline')} />
          </Field>
          <Field label="Message" wide>
            <textarea value={m.body} onChange={set('body')} />
          </Field>
          <Field label="Button words">
            <input value={m.button} onChange={set('button')} />
          </Field>
          <Field label="Button link">
            <input value={m.buttonLink} onChange={set('buttonLink')} inputMode="url" placeholder="https://" />
          </Field>
          {m.stories.map((s, i) => (
            <div key={i} className="f-wide desk-form desk-sub">
              <Field label={`Story ${i + 1} title`} wide>
                <input value={s.title} onChange={(e) => setStory(i, 'title', e.target.value)} />
              </Field>
              <Field label="Text" wide>
                <textarea value={s.text} onChange={(e) => setStory(i, 'text', e.target.value)} />
              </Field>
              <Field label="Picture: web address">
                <input value={s.image} onChange={(e) => setStory(i, 'image', e.target.value)} inputMode="url" />
              </Field>
              <Field label="Read more link">
                <input value={s.link} onChange={(e) => setStory(i, 'link', e.target.value)} inputMode="url" />
              </Field>
            </div>
          ))}
          <Field label="Footer: address, phone, how to stop these emails" wide>
            <textarea value={m.footer} onChange={set('footer')} />
          </Field>
        </div>
        <div className="desk-actions">
          {m.stories.length < 3 && (
            <button className="tactile desk-mini" onClick={() => setM({ ...m, stories: [...m.stories, story()] })}>
              <Icon icon="tabler:plus" width={18} /> Add a story
            </button>
          )}
          {m.stories.length > 0 && (
            <button className="tactile desk-mini" onClick={() => setM({ ...m, stories: m.stories.slice(0, -1) })}>
              Remove last story
            </button>
          )}
        </div>
        <p className="desk-note">
          Pictures must already be on the web, on your site for example. Mail apps throw away pictures packed inside an email.
        </p>
      </div>
      <div className="desk-out">
        <h2>Your email</h2>
        <iframe className="desk-mail" title="Preview of the email" sandbox="" srcDoc={html} />
        <div className="desk-actions">
          <button
            className="press btn btn-ink"
            disabled={!ready}
            onClick={async () => {
              await navigator.clipboard.writeText(html);
              setCopied(true);
              markToolUsed();
            }}
          >
            <Icon icon={copied ? 'tabler:check' : 'tabler:copy'} width={20} /> {copied ? 'Copied' : 'Copy the HTML'}
          </button>
          <button className="tactile desk-mini" disabled={!ready} onClick={() => save(new Blob([html], { type: 'text/html' }), 'email.html')}>
            Download .html
          </button>
        </div>
        <p className="desk-note">Paste it into your email tool where it says “HTML” or “code”. Send yourself a test first.</p>
      </div>
    </div>
  );
}
