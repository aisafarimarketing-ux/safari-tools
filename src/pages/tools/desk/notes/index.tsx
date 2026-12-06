import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { save } from '../ui';

type Note = { id: number; text: string; colour: string };
const KEY = 'desk.notes';
const COLOURS = ['var(--yellow)', 'var(--pink)', 'var(--lavender)', 'var(--orange)', 'var(--surface)'];
const load = (): Note[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

// Sticky notes kept in this browser only. Clearing the browser's site data removes them, so the page says
// to download what matters.
export default function Notes() {
  const [notes, setNotes] = useState<Note[]>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(notes));
    } catch {
      /* storage full or private mode: the notes stay on screen for this visit */
    }
  }, [notes]);

  const add = () => setNotes([{ id: Date.now(), text: '', colour: COLOURS[notes.length % COLOURS.length] }, ...notes]);
  const set = (id: number, text: string) => setNotes(notes.map((n) => (n.id === id ? { ...n, text } : n)));
  const written = notes.filter((n) => n.text.trim());

  return (
    <div className="desk">
      <div className="desk-actions">
        <button className="press btn btn-ink" onClick={add}>
          <Icon icon="tabler:plus" width={20} /> New note
        </button>
        {written.length > 0 && (
          <button className="tactile desk-mini" onClick={() => save(new Blob([written.map((n) => n.text.trim()).join('\n\n----------\n\n')], { type: 'text/plain' }), 'notes.txt')}>
            <Icon icon="tabler:download" width={18} /> Download all as text
          </button>
        )}
      </div>
      {notes.length === 0 ? (
        <p className="desk-note">No notes yet. Press “New note” and write: a call back, a camp to chase, a guest’s birthday.</p>
      ) : (
        <div className="desk-stickies">
          {notes.map((n, i) => (
            <div key={n.id} className="desk-sticky" style={{ background: n.colour }}>
              <textarea aria-label={`Note ${i + 1}`} value={n.text} onChange={(e) => set(n.id, e.target.value)} placeholder="Write here" />
              <button className="desk-x" aria-label={`Delete note ${i + 1}`} onClick={() => setNotes(notes.filter((x) => x.id !== n.id))}>
                <Icon icon="tabler:trash" width={18} />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="desk-note">Notes are saved in this browser on this computer only. Download the ones that matter.</p>
    </div>
  );
}
