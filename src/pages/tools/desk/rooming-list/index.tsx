import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Field } from '../ui';
import { Editor, myAddress, useDraft } from '../../../../papers/Editor';
import { ROOM_TYPES, Room, RoomingPaper, applyRooming, blankRoom, blankRooming, inUse, sampleRooming } from '../../../../papers/office';
import { stayOf } from '../../../../papers/guest';

const fresh = () => ({ ...blankRooming(), from: myAddress() });

export default function RoomingList() {
  const { d, setD, put } = useDraft('desk.rooming', fresh);
  const [room, setRoom] = useState(0);
  const i = Math.min(room, d.rooms.length - 1);
  const r = d.rooms[i];
  const change = (patch: Partial<Room>) => put({ rooms: d.rooms.map((x, n) => (n === i ? { ...x, ...patch } : x)) });
  const backwards = !!d.arrive && !!d.depart && stayOf(d.arrive, d.depart) < 1;
  const nameless = d.rooms.findIndex((x) => inUse(x) && !x.guests.trim());
  const ready = d.rooms.some(inUse) && nameless < 0 && !backwards;
  const tabs = [
    {
      name: 'Booking',
      icon: 'tabler:users',
      body: (
        <div className="desk-form">
          <Field label="Booking or group name" wide>
            <input value={d.group} onChange={(e) => put({ group: e.target.value })} placeholder="Mueller family, July" />
          </Field>
          <Field label="Check-in">
            <input type="date" value={d.arrive} onChange={(e) => put({ arrive: e.target.value })} />
          </Field>
          <Field label="Check-out">
            <input type="date" value={d.depart} onChange={(e) => put({ depart: e.target.value })} />
          </Field>
          <Field label="To: camp or lodge" wide>
            <textarea value={d.camp} onChange={(e) => put({ camp: e.target.value })} />
          </Field>
          <Field label="From: your company" wide>
            <textarea value={d.from} onChange={(e) => put({ from: e.target.value })} />
          </Field>
        </div>
      )
    },
    {
      name: 'Rooms',
      icon: 'tabler:bed',
      body: (
        <>
          <div className="ed-daybar" role="group" aria-label="Which room?">
            {d.rooms.map((_, n) => (
              <button key={n} type="button" aria-pressed={n === i} aria-label={`Room ${n + 1}`} onClick={() => setRoom(n)}>
                {n + 1}
              </button>
            ))}
            <button
              type="button"
              aria-label="Add a room"
              disabled={d.rooms.length >= 60}
              onClick={() => {
                put({ rooms: [...d.rooms, { ...blankRoom(), type: r.type, pax: r.pax }] });
                setRoom(d.rooms.length);
              }}
            >
              <Icon icon="tabler:plus" width={18} />
            </button>
          </div>
          <div className="desk-form">
            <Field label={`Room ${i + 1}: type`}>
              <select value={r.type} onChange={(e) => change({ type: e.target.value, pax: e.target.value === 'Single' ? 1 : r.pax })}>
                {ROOM_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Number of people">
              <input value={r.pax || ''} onChange={(e) => change({ pax: Number(e.target.value.replace(/\D/g, '')) || 0 })} inputMode="numeric" />
            </Field>
            <Field label="Guest names" wide>
              <textarea value={r.guests} onChange={(e) => change({ guests: e.target.value })} placeholder="Anna Mueller, Jonas Mueller" />
            </Field>
            <Field label="Notes: diet, child age, bed" wide>
              <input value={r.notes} onChange={(e) => change({ notes: e.target.value })} />
            </Field>
          </div>
          {d.rooms.length > 1 && (
            <button className="tactile desk-mini" type="button" onClick={() => put({ rooms: d.rooms.filter((_, n) => n !== i) })}>
              Remove room {i + 1}
            </button>
          )}
        </>
      )
    }
  ];
  return (
    <Editor
      d={d}
      put={put}
      onType={(k, v) => setD((o) => applyRooming(o, k, v))}
      render={(p) => <RoomingPaper {...p} />}
      sample={sampleRooming}
      fresh={fresh}
      name={`Rooming list ${d.group}`.trim()}
      who={d.camp}
      ready={ready}
      missing={backwards ? 'The check-out must be after the check-in' : nameless >= 0 ? `Room ${nameless + 1} has no guest names` : 'Add the guests of one room'}
      tabs={tabs}
    />
  );
}
