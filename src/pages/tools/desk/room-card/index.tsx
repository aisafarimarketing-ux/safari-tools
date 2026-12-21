import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { STYLES, company as saved, styleOf } from '../../../../lib/company';
import { Field, canvasBlob, save } from '../ui';
import { drawRoomCard } from '../qrcard';

// Starting words for the cards a camp leaves in a room or tent. Anything in [brackets] is for the camp to fill.
const CARDS = [
  { name: 'Towels', title: 'Our towels', text: 'Water is precious here.\nHang a towel up and we leave it for you to use again.\nLeave it on the floor and we bring a fresh one.' },
  { name: 'Morning coffee', title: 'Morning coffee', text: 'Tea and coffee come to your tent with your wake-up call.\nTell us tonight what you would like, and at what time.\n[How to tell us: at dinner, or on the card by the bed.]' },
  { name: 'After dark', title: 'After dark', text: 'Animals walk through camp at night.\nAfter [time], please wait for one of us to walk you to and from your tent.\n[How to call us: torch signal, whistle or radio.]' },
  { name: 'If you need us', title: 'If you need us', text: 'Reception: [number or radio channel]\nManager: [number]\nAt night: [how to call for help]\nWe are here at any hour.' },
  { name: 'Laundry', title: 'Laundry', text: 'Leave your laundry in the bag before [time].\nIt comes back [same day or next day], weather allowing.\n[What you do not wash, if anything.]' }
];

export default function RoomCard() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const profile = saved();
  const [title, setTitle] = useState(CARDS[0].title);
  const [text, setText] = useState(CARDS[0].text);
  const [company, setCompany] = useState(profile.name);
  const [style, setStyle] = useState(profile.style);

  useEffect(() => {
    if (canvas.current) drawRoomCard(canvas.current, { title, text, company, style: styleOf(style) }).catch(() => null);
  }, [title, text, company, style]);

  return (
    <div className="desk-cols">
      <div className="desk">
        <div className="desk-actions" role="group" aria-label="Start from">
          {CARDS.map((k) => (
            <button
              key={k.name}
              className="tactile desk-mini"
              onClick={() => {
                setTitle(k.title);
                setText(k.text);
              }}
            >
              {k.name}
            </button>
          ))}
        </div>
        <div className="desk-form">
          <Field label="Heading" wide>
            <input value={title} maxLength={30} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="The words: a new line for each sentence" wide>
            <textarea className="desk-tall" value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label="Camp name" wide>
            <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
          </Field>
        </div>
        <div className="kit-styles" role="group" aria-label="Look">
          {STYLES.map((s) => (
            <button key={s.id} className={`kit-style${style === s.id ? ' on' : ''}`} aria-pressed={style === s.id} onClick={() => setStyle(s.id)}>
              <span style={{ background: s.accent }} />
              {s.name}
            </button>
          ))}
        </div>
      </div>
      <div className="desk-out">
        <h2>The card</h2>
        <canvas ref={canvas} aria-label="Preview of the room card" className="desk-card" />
        <div className="desk-actions">
          <button className="press btn btn-ink" disabled={!title.trim()} onClick={async () => save(await canvasBlob(canvas.current!), `room-card-${title.trim().replace(/\s+/g, '-').toLowerCase()}.png`)}>
            <Icon icon="tabler:download" width={20} /> Download to print
          </button>
        </div>
        <p className="desk-note">It prints at A6, the size of a postcard. Print on thick paper.</p>
      </div>
    </div>
  );
}
