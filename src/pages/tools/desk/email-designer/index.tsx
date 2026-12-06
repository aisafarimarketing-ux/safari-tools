import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { Email, Story, emailHtml } from '../email';
import { markToolUsed } from '../../../../lib/safari';

const story = (): Story => ({ title: '', text: '', link: '', image: '' });
const base: Email = { company: '', logo: '', accent: '#b53700', hero: '', headline: '', body: '', button: '', buttonLink: '', stories: [], footer: '' };
// Seven emails operators really send through the year. Every fact is a [blank] for the operator to fill:
// nothing here claims a date, a price or a sighting.
const S = (title: string, text: string): Story => ({ ...story(), title, text });
const STARTS: { name: string; fill: Partial<Email> }[] = [
  {
    name: 'Season news',
    fill: {
      headline: 'News from the bush: [month]',
      body: 'Dear [first name],\n\nHere is what our guides and guests have been seeing in [area] over the last weeks, and where we still have space for [season].',
      button: 'See trips with space',
      stories: [
        S('What guests are seeing now', '[Two or three sentences from your guides: which area, which animals, what the weather is doing.]'),
        S('Space in the coming weeks', '[Camp or trip name], [dates], [room types still open]. Reply to this email to hold it.'),
        S('New with us', '[A new vehicle, a new guide, a new route or a camp you now work with.]')
      ],
      footer: '[Company name], [town, country]. [Phone]. You get this email because you asked for our news. Reply "stop" to leave the list.'
    }
  },
  {
    name: 'New rates',
    fill: {
      headline: 'Our rates for [season or year]',
      body: 'Dear partner,\n\nOur rates for [season or year] are ready. They apply to trips starting from [date].\n\nWhat changed: [one or two lines, for example park fees, new camps, child policy].\n\nBookings already confirmed keep the rate they were quoted.',
      button: 'Open the rate sheet',
      stories: [S('Need a quote?', 'Send us the dates, the number of guests and their ages. We answer within [number] working hours.')],
      footer: '[Company name], [town, country]. [Phone]. Trade partners only. Reply "stop" to leave the list.'
    }
  },
  {
    name: 'Fair thank-you',
    fill: {
      headline: 'Thank you for visiting us at [fair name]',
      body: 'Dear [first name],\n\nIt was good to meet you at our stand in [city]. As promised, here is who we are and how to reach the person you spoke to.',
      button: 'Send us an enquiry',
      stories: [
        S('Who we are', '[Three lines: where you operate, the kind of trips you run, how long you have been running them.]'),
        S('What we talked about', '[The trip, dates or idea you discussed at the stand.]'),
        S('Your contact', '[Name], [job title]. [Phone and WhatsApp]. [Email].')
      ],
      footer: '[Company name], [town, country]. You get this email because we met at [fair name]. Reply "stop" and we will not write again.'
    }
  },
  {
    name: 'Last-minute space',
    fill: {
      headline: 'Space has opened for [dates]',
      body: 'Dear [first name],\n\nA booking has moved, so we have space on these dates. It suits guests who can travel at short notice.',
      button: 'Ask about these dates',
      stories: [
        S('[Trip or camp name]', '[Dates]. [Number] nights. [Room type and number of rooms]. [What is included].'),
        S('How to hold it', 'Reply with the number of guests and their names. We hold the space for [number] hours without payment.')
      ],
      footer: '[Company name], [town, country]. [Phone]. Reply "stop" to leave the list.'
    }
  },
  {
    name: 'Festive season',
    fill: {
      headline: 'Christmas and New Year on safari',
      body: 'Dear [first name],\n\nThe festive weeks fill early. Here is what we still have for [year], and what the days look like.',
      button: 'See the festive trips',
      stories: [
        S('The trip', '[Route and number of nights]. [Camps or lodges]. [What is included].'),
        S('Good to know', '[Minimum stay, child policy, any festive dinner or supplement. Leave out what does not apply.]')
      ],
      footer: '[Company name], [town, country]. [Phone]. Reply "stop" to leave the list.'
    }
  },
  {
    name: 'Agent trip invite',
    fill: {
      headline: 'Come and see it for yourself: [dates]',
      body: 'Dear [first name],\n\nWe are hosting a small familiarisation trip for travel agents from [date] to [date]. We would like you to join us.',
      button: 'Reply to take a place',
      stories: [
        S('The plan', '[Day by day in a few lines: where you go and where you sleep.]'),
        S('What we cover and what you cover', 'We cover: [list]. You cover: [list, for example flights and visas].'),
        S('Places', '[Number] places. Please reply by [date].')
      ],
      footer: '[Company name], [town, country]. [Phone]. Sent to our trade partners. Reply "stop" to leave the list.'
    }
  },
  {
    name: 'After the trip',
    fill: {
      headline: 'Thank you for travelling with us',
      body: 'Dear [first name],\n\nWe hope you are home safely. [Guide name] and the whole team enjoyed having you with us.\n\nIf you have a few minutes, a short review helps other travellers find a small company like ours.',
      button: 'Leave a review',
      stories: [S('Your photos', 'We would love to see your favourite pictures. Reply to this email with one or two, and tell us if we may share them.')],
      footer: '[Company name], [town, country]. [Phone].'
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
