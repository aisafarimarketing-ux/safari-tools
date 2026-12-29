// Papers a person chose to keep. They live in this browser (IndexedDB, because photos are too big for localStorage)
// and are never sent to us. A backup file moves them to another computer.
export type Kept = { id: string; tool: string; name: string; who: string; at: string; doc: Record<string, unknown> };

const open = () =>
  new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('stl-papers', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('papers', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, no) => {
      const t = db.transaction('papers', mode);
      const r = f(t.objectStore('papers'));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally {
    db.close();
  }
}
export const keep = (k: Kept) => run('readwrite', (s) => s.put(k));
export const getKept = (id: string) => run<Kept | undefined>('readonly', (s) => s.get(id));
export const allKept = async () => (await run<Kept[]>('readonly', (s) => s.getAll())).sort((a, b) => b.at.localeCompare(a.at));
export const dropKept = (id: string) => run('readwrite', (s) => s.delete(id));
export const clearKept = () => run('readwrite', (s) => s.clear());

// "2027-014" becomes "2027-015"; a number with no digits at the end is left for the person to change.
export const nextNumber = (n: string) => n.replace(/(\d+)(?=\D*$)/, (d) => String(Number(d) + 1).padStart(d.length, '0'));

const isKept = (k: unknown): k is Kept => {
  const x = k as Kept;
  return !!x && typeof x.id === 'string' && /^[a-z-]{3,30}$/.test(x.tool) && typeof x.name === 'string' && typeof x.who === 'string' && typeof x.at === 'string' && !!x.doc && typeof x.doc === 'object';
};
export async function readBackup(text: string) {
  const list = (JSON.parse(text) as { papers?: unknown[] }).papers;
  if (!Array.isArray(list) || !list.every(isKept)) throw new Error('This is not a backup of your papers.');
  for (const k of list) await keep(k);
  return list.length;
}
