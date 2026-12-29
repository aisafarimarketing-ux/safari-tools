import { ReactNode } from 'react';
import all from '../config/templates.json';
import { Change, T } from './Paper';
import { Label, Look, Skin, blankLook, inDays, showDate } from './skin';
import { stayOf } from './guest';

/* ---- the rooming list a camp asks for ---- */
export type Room = { type: string; guests: string; pax: number; notes: string };
export type RoomingDoc = Look & { from: string; group: string; camp: string; arrive: string; depart: string; rooms: Room[] };
export const ROOM_TYPES = ['Double', 'Twin', 'Single', 'Triple', 'Family', 'Guide room'];
export const blankRoom = (): Room => ({ type: 'Double', guests: '', pax: 2, notes: '' });
export const blankRooming = (): RoomingDoc => ({ ...blankLook(), from: '', group: '', camp: '', arrive: '', depart: '', rooms: [blankRoom()] });
export const sampleRooming = (): RoomingDoc => ({
  ...blankRooming(), group: 'Mueller family', camp: 'Sample Camp\nReservations', arrive: inDays(60), depart: inDays(63),
  rooms: [{ type: 'Double', guests: 'Anna Mueller, Jonas Mueller', pax: 2, notes: 'No fish' }, { type: 'Twin', guests: 'Lena Mueller, Paul Mueller', pax: 2, notes: 'Paul is 9' }, { type: 'Guide room', guests: 'Safari guide', pax: 1, notes: '' }]
});
export const inUse = (r: Room) => !!(r.guests.trim() || r.notes.trim());
export function applyRooming(d: RoomingDoc, key: string, value: string): RoomingDoc {
  const m = /^room\.(\d+)\.(guests|notes|pax)$/.exec(key);
  if (!m) return { ...d, [key]: value };
  return { ...d, rooms: d.rooms.map((r, i) => (i === +m[1] ? { ...r, [m[2]]: m[2] === 'pax' ? Number(value.replace(/\D/g, '')) || 0 : value } : r)) };
}

export function RoomingPaper({ d, onChange }: { d: RoomingDoc; onChange?: Change }) {
  const typing = !!onChange;
  const used = d.rooms.filter(inUse);
  const n = stayOf(d.arrive, d.depart);
  const box = (name: string, v: ReactNode) => (
    <div>
      <Label>{name}</Label>
      <b>{v}</b>
    </div>
  );
  return (
    <Skin
      d={d}
      onChange={onChange}
      title="Rooming list"
      words="Rooming list"
      facts={[
        ['Booking', d.group || typing ? <T k="group" v={d.group} hint="Group name" /> : ''],
        ['Check-in', showDate(d.arrive)],
        ['Check-out', showDate(d.depart)]
      ]}
      from={['From', <T k="from" v={d.from} hint="Your company and contact" className="i-lines" />]}
      to={['To', <T k="camp" v={d.camp} hint="Camp or lodge" className="i-lines" />]}
      main={
        <>
          <div className="v-stay r-sum" data-keep>
            {box('Rooms', used.length || '-')}
            {box('Guests', used.reduce((s, r) => s + r.pax, 0) || '-')}
            {box('Nights', n || '-')}
          </div>
          <div className="r-table">
            <div className="r-row i-head">
              <span>Room</span>
              <span>Guests</span>
              <span>Pax</span>
              <span>Notes</span>
            </div>
            {d.rooms.map(
              (r, i) =>
                (typing || inUse(r)) && (
                  <div key={i} className="r-row" data-keep>
                    <span>
                      {i + 1}. {r.type}
                    </span>
                    <span>
                      <T k={`room.${i}.guests`} v={r.guests} hint="Guest names" className="i-lines" />
                    </span>
                    <span>
                      <T k={`room.${i}.pax`} v={r.pax ? String(r.pax) : ''} hint="0" />
                    </span>
                    <span>
                      <T k={`room.${i}.notes`} v={r.notes} hint="Diet, age, bed" className="i-lines" />
                    </span>
                  </div>
                )
            )}
          </div>
        </>
      }
      right={
        <div className="v-sign" data-keep>
          <span>Confirmed by the camp, name and date</span>
        </div>
      }
      stub={
        <>
          <Label>Guests</Label>
          <b>{used.reduce((s, r) => s + r.pax, 0) || '-'}</b>
        </>
      }
    />
  );
}

/* ---- the twenty office forms ----
   A form is plain text, so the same words make the PDF, the Word file and the text file.
   First line = title. CAPITALS = a heading. "Label: ____" = a box to write in; "Label: __Anna__" = that box, filled.
   "[ ] text" = a tick box. Everything else is a sentence. */
export type FormDoc = Look & { from: string; form: string; texts: Record<string, string> };
export const FORMS = all;
export const formOf = (id: string) => all.find((t) => t.id === id) ?? all[0];
export function originalText(id: string, company: string) {
  const t = formOf(id);
  const out = [t.title, ''];
  for (const s of t.sections) {
    out.push(s.heading.toUpperCase());
    if (s.intro) out.push(s.intro);
    for (const item of s.items) out.push(t.kind === 'checklist' ? `[ ] ${item}` : item);
    out.push('');
  }
  const text = out.join('\n').trimEnd();
  return company.trim() ? text.replace(/\[company name\]/gi, () => company.trim()) : text;
}
export const textOf = (d: FormDoc, company: string) => d.texts[d.form] ?? originalText(d.form, company);
export const isHeading = (line: string) => line.length > 2 && line.length < 70 && /[A-Z]/.test(line) && line === line.toUpperCase() && !/^\[/.test(line) && !/_{2,}/.test(line);

const TICK = /^\[ \]\s*/;
const FIELD = /^(.{2,140}?)([:?])\s*_{2,}(.*?)_*$/;
export type Bit = { n: number } & ({ kind: 'title' | 'head' | 'check' | 'words'; text: string } | { kind: 'field'; text: string; mark: string; value: string });
export function parseForm(text: string): Bit[] {
  let titled = false;
  return text.split('\n').flatMap((raw, n): Bit[] => {
    const line = raw.trim();
    if (!line) return [];
    if (!titled) {
      titled = true;
      return [{ n, kind: 'title', text: line }];
    }
    const f = FIELD.exec(line);
    // A line with two gaps ("from ____ to ____") stays a sentence, or its first gap would be lost.
    if (f && !/_{2,}/.test(f[1])) return [{ n, kind: 'field', text: f[1].replace(TICK, ''), mark: f[2], value: f[3] }];
    if (/^\[ \]/.test(line)) return [{ n, kind: 'check', text: line.replace(TICK, '') }];
    return [{ n, kind: isHeading(line) ? 'head' : 'words', text: line }];
  });
}
// Typing on the paper changes that one line of the text and nothing else.
export function typeForm(text: string, key: string, value: string) {
  const [kind, at] = key.split('.');
  const flat = value.replace(/[\r\n]+/g, ' ').replace(/_{2,}/g, kind === 'words' ? '$&' : '_');
  const lines = text.split('\n');
  const n = Number(at);
  if (!(n in lines)) return text;
  const f = FIELD.exec(lines[n].trim());
  if (kind === 'value' && f) lines[n] = `${f[1]}${f[2]} ${flat.trim() ? `__${flat}__` : '________'}`;
  else if (kind === 'label' && f) lines[n] = `${TICK.test(f[1]) ? '[ ] ' : ''}${flat}${f[2]} ${f[3] ? `__${f[3]}__` : '________'}`;
  else if (kind === 'check') lines[n] = `[ ] ${flat}`;
  else if (kind === 'head') lines[n] = flat.toUpperCase();
  else lines[n] = flat;
  return lines.join('\n');
}
// For Word and text files: a filled box is just its words.
export const plainForm = (text: string) => text.replace(/__([^_\n](?:[^\n]*?[^_\n])?)__/g, '$1');
export const openBlanks = (text: string) => (text.match(/\[(?! \])[^\]\n]{1,60}\]/g) ?? []).length;

// Headings start a part; short boxes stand two to a row; a heading never stands alone at the foot of a page.
type Row = Bit[];
export function rowsOf(bits: Bit[]): { head?: Bit; rows: Row[] }[] {
  const parts: { head?: Bit; rows: Row[] }[] = [];
  for (const b of bits) {
    if (b.kind === 'title') continue;
    if (b.kind === 'head' || !parts.length) parts.push({ head: b.kind === 'head' ? b : undefined, rows: [] });
    if (b.kind === 'head') continue;
    const rows = parts[parts.length - 1].rows;
    const last = rows[rows.length - 1];
    if (isShort(b) && last?.length === 1 && isShort(last[0])) last.push(b);
    else rows.push([b]);
  }
  return parts;
}
const isShort = (b: Bit) => b.kind === 'field' && b.text.length <= 42;

export const blankForm = (): FormDoc => ({ ...blankLook(), from: '', form: 'guest-registration', texts: {} });
export const sampleForm = blankForm;
const SPINE: Record<string, string> = { checklist: 'Checklist', terms: 'Terms' };

export function FormPaper({ d, company, onChange }: { d: FormDoc; company: string; onChange?: Change }) {
  const bits = parseForm(textOf(d, company));
  const title = bits.find((b) => b.kind === 'title');
  const one = (b: Bit) =>
    b.kind === 'field' ? (
      <div key={b.n} className={`f-field${/signature/i.test(b.text) ? ' f-tall' : ''}`}>
        <span className="f-label">
          <T k={`label.${b.n}`} v={b.text} hint="What to ask" />
          {b.mark === '?' && '?'}
        </span>
        <div className="f-box">
          <T k={`value.${b.n}`} v={b.value} hint=" " className="i-lines" />
        </div>
      </div>
    ) : b.kind === 'check' ? (
      <div key={b.n} className="f-check">
        <div className="f-tick" />
        <T k={`check.${b.n}`} v={b.text} hint="Something to check" className="i-lines" />
      </div>
    ) : (
      <T key={b.n} k={`words.${b.n}`} v={b.text} hint="A sentence" className="i-lines" />
    );
  return (
    <Skin
      d={d}
      onChange={onChange}
      title={title ? <T k={`title.${title.n}`} v={title.text} hint="Name of the form" /> : 'Form'}
      words={title?.text ?? 'Form'}
      word={SPINE[formOf(d.form).kind] ?? 'Form'}
      from={d.from || onChange ? ['From', <T k="from" v={d.from} hint="Your company and contact" className="i-lines" />] : undefined}
      stub={
        <>
          <Label>For our office</Label>
          <span className="f-label">Received by</span>
          <div className="f-box" />
          <span className="f-label">Date</span>
          <div className="f-box" />
        </>
      }
      main={
        <div className="f-form">
          {rowsOf(bits).map((p, i) => {
            const head = p.head && <T k={`head.${p.head.n}`} v={p.head.text.charAt(0) + p.head.text.slice(1).toLowerCase()} hint="Heading" className="f-head" />;
            const row = (r: Row) => <div className={r.length > 1 ? 'f-pair' : 'f-one'}>{r.map(one)}</div>;
            return (
              <div key={i} className="f-part">
                <div data-keep>
                  {head}
                  {p.rows[0] && row(p.rows[0])}
                </div>
                {p.rows.slice(1).map((r) => (
                  <div key={r[0].n} data-keep>
                    {row(r)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      }
    />
  );
}
