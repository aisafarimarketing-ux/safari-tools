import { useCallback, useEffect, useState } from 'react';
import seed from '../config/ideas.json';

export type Idea = { id: string; kind: string; status: string; title: string; line?: string; to?: string; icon?: string };
type Board = { open: boolean; votes: Record<string, number>; extra: Idea[] };

export const IDEAS = seed.ideas as Idea[];
// The jobs operators do most, written as actions: the left menu on a computer, tiles on a phone.
export const ACTIONS = IDEAS.filter((i) => i.status === 'ready' && i.to);
export const ACTION_COLOURS = ['var(--yellow)', 'var(--coral)', 'var(--blue)', 'var(--lavender)', 'var(--rose)', 'var(--orange)'];
const VOTED = 'votedIdeas';
const voted = (): string[] => {
  try {
    return (localStorage.getItem(VOTED) || '').split(',').filter(Boolean);
  } catch {
    return [];
  }
};

// One request per page load, shared by every part of the home page that shows votes.
let once: Promise<Board | null> | null = null;
const load = () =>
  (once ??= fetch('/api/ideas')
    .then((r) => (r.headers.get('content-type')?.includes('json') ? (r.json() as Promise<Board>) : null))
    .catch(() => null));

export function useIdeas() {
  const [board, setBoard] = useState<Board>({ open: false, votes: {}, extra: [] });
  const [mine, setMine] = useState<string[]>(voted);
  useEffect(() => {
    let live = true;
    load().then((b) => live && b && setBoard({ open: b.open, votes: b.votes || {}, extra: (b.extra || []).map((x) => ({ ...x, status: 'next' })) }));
    return () => {
      live = false;
    };
  }, []);

  const vote = useCallback(
    (id: string) => {
      if (!board.open || mine.includes(id)) return;
      const next = [...mine, id];
      setMine(next);
      try {
        localStorage.setItem(VOTED, next.join(','));
      } catch {
        /* private mode: the vote still counts once */
      }
      // Shown at once; the count is saved in the background.
      setBoard((b) => ({ ...b, votes: { ...b.votes, [id]: (b.votes[id] || 0) + 1 } }));
      fetch('/api/ideas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ vote: id }) }).catch(() => {});
    },
    [board.open, mine]
  );

  return { ...board, mine, vote };
}
