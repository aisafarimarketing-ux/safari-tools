import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Field, save } from '../ui';
import { nights } from '../service';
import { sheet } from '../pdfdoc';
import { company as saved } from '../../../../lib/company';

type Room = { type: string; guests: string; pax: number; notes: string };
const TYPES = ['Double', 'Twin', 'Single', 'Triple', 'Family', 'Guide room'];
const blank = (): Room => ({ type: 'Double', guests: '', pax: 2, notes: '' });

export default function RoomingList() {
  const [company, setCompany] = useState(() => saved().name);
  const [group, setGroup] = useState('');
  const [camp, setCamp] = useState('');
  const [arrive, setArrive] = useState('');
  const [depart, setDepart] = useState('');
  const [rooms, setRooms] = useState<Room[]>([blank()]);
  const [error, setError] = useState('');
  const set = (i: number, patch: Partial<Room>) => setRooms(rooms.map((r, n) => (n === i ? { ...r, ...patch } : r)));
  const used = rooms.filter((r) => r.guests.trim());
  const pax = used.reduce((s, r) => s + (r.pax || 0), 0);
  const stay = arrive && depart ? nights(arrive, depart) : null;

  const make = async () => {
    setError('');
    try {
      const d = await sheet();
      const head = () => {
        d.text('Room', d.L, d.y, { b: true });
        d.text('Guests', 150, d.y, { b: true });
        d.text('Pax', 360, d.y, { b: true, right: true });
        d.text('Notes', 380, d.y, { b: true });
        d.rule(d.y - 8);
        d.y -= 26;
      };
      d.text('ROOMING LIST', d.R, d.y, { head: true, accent: true, size: 20, right: true });
      d.text(company, d.L, d.y, { b: true, size: 13 });
      d.y -= 40;
      const facts: [string, string][] = [
        ['Booking', group],
        ['Camp or lodge', camp],
        ['Check-in', arrive],
        ['Check-out', depart + (stay ? `  (${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'})` : '')],
        ['Rooms / guests', `${used.length} / ${pax}`]
      ];
      for (const [k, v] of facts) {
        d.text(k.toUpperCase(), d.L, d.y, { b: true, size: 9, soft: true });
        d.text(v || '-', 150, d.y);
        d.y -= 18;
      }
      d.y -= 14;
      d.rule(d.y + 16, 1.5);
      head();
      used.forEach((r, i) => {
        const names = d.wrap(r.guests, 190);
        const notes = d.wrap(r.notes, 165);
        const height = Math.max(names.length, notes.length, 1) * 14 + 10;
        if (d.y - height < 60) {
          d.newPage();
          head();
        }
        d.text(`${i + 1}. ${r.type}`, d.L, d.y);
        names.forEach((s, n) => d.text(s, 150, d.y - n * 14));
        d.text(String(r.pax || ''), 360, d.y, { right: true });
        notes.forEach((s, n) => d.text(s, 380, d.y - n * 14));
        d.y -= height;
      });
      save(await d.blob(), `rooming-list-${(group || camp || 'booking').trim().replace(/\s+/g, '-').toLowerCase()}.pdf`);
    } catch (e) {
      setError((e as Error).message || 'The PDF could not be made.');
    }
  };

  return (
    <div className="desk">
      <div className="desk-form">
        <Field label="Your company">
          <input value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
        </Field>
        <Field label="Booking or group name">
          <input value={group} onChange={(e) => setGroup(e.target.value)} placeholder="Mueller family, July" />
        </Field>
        <Field label="Camp or lodge" wide>
          <input value={camp} onChange={(e) => setCamp(e.target.value)} />
        </Field>
        <Field label="Check-in">
          <input type="date" value={arrive} onChange={(e) => setArrive(e.target.value)} />
        </Field>
        <Field label="Check-out">
          <input type="date" value={depart} onChange={(e) => setDepart(e.target.value)} />
        </Field>
      </div>

      <div className="desk-scroll">
        <table className="desk-table desk-rooms">
          <thead>
            <tr>
              <th className="mid">Room</th>
              <th>Guest names</th>
              <th className="narrow">Pax</th>
              <th>Notes: diet, child age, bed</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rooms.map((r, i) => (
              <tr key={i}>
                <td className="mid">
                  <select aria-label={`Room ${i + 1} type`} value={r.type} onChange={(e) => set(i, { type: e.target.value, pax: e.target.value === 'Single' ? 1 : r.pax })}>
                    {TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <input aria-label={`Room ${i + 1} guests`} value={r.guests} onChange={(e) => set(i, { guests: e.target.value })} placeholder="Anna Mueller, Jonas Mueller" />
                </td>
                <td className="narrow">
                  <input aria-label={`Room ${i + 1} pax`} value={r.pax || ''} onChange={(e) => set(i, { pax: Math.floor(+e.target.value) || 0 })} inputMode="numeric" placeholder="Pax" />
                </td>
                <td>
                  <input aria-label={`Room ${i + 1} notes`} value={r.notes} onChange={(e) => set(i, { notes: e.target.value })} placeholder="Notes: diet, child age, bed" />
                </td>
                <td>
                  {rooms.length > 1 && (
                    <button className="desk-x" aria-label={`Remove room ${i + 1}`} onClick={() => setRooms(rooms.filter((_, n) => n !== i))}>
                      <Icon icon="tabler:x" width={20} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="desk-actions">
        <button className="tactile desk-mini" onClick={() => setRooms([...rooms, blank()])}>
          <Icon icon="tabler:plus" width={18} /> Add a room
        </button>
      </div>

      <div className="desk-out">
        <h2>
          {used.length} {used.length === 1 ? 'room' : 'rooms'}, {pax} {pax === 1 ? 'guest' : 'guests'}
          {stay ? `, ${stay.nights} ${stay.nights === 1 ? 'night' : 'nights'}` : ''}
        </h2>
        {error && <p className="desk-error">{error}</p>}
        <div className="desk-actions">
          <button className="press btn btn-ink" disabled={used.length === 0} onClick={make}>
            <Icon icon="tabler:download" width={20} /> Download rooming list
          </button>
        </div>
      </div>
    </div>
  );
}
