import { useSyncExternalStore } from 'react';
import useful from '../config/useful.json';
import { company, saveCompany } from './company';
import { clearKept } from './kept';
import { hit } from './safari';

// The company folder. Logo, signature, stamp and details stay in this browser: they are never sent to us.
// Only what the join form shows (company, email, WhatsApp, and whether we may write) goes to our server, once.

export type Useful = {
  path: string;
  group: string;
  name: string;
  line: string;
  get: string;
  icon: string;
  door: boolean;
  keep?: string;
  offer?: { line: string; button: string; to: string };
  tabs?: [string, string][];
  full?: boolean; // a paper editor: it takes the whole screen, without our header and footer
};
export const USEFUL = useful.tools as unknown as Useful[];
export const GROUPS = useful.groups;
export const usefulAt = (path: string) => USEFUL.find((t) => t.path === path.replace(/^\//, ''));

type Marks = { signature: string; stamp: string };
type Pass = { email: string; whatsapp: string; news: boolean; token: string; sent: boolean };
const MARKS = 'desk.marks';
const PASS = 'desk.pass';
const TIMES = 'desk.times';

const read = <T>(key: string, empty: T): T => {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(key) || '{}') };
  } catch {
    return empty;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // private window or full: the paper still downloads, it is just not remembered
  }
};

export const marks = () => read<Marks>(MARKS, { signature: '', stamp: '' });
export const saveMark = (kind: keyof Marks, data: string) => write(MARKS, { ...marks(), [kind]: data });
export const pass = () => read<Pass>(PASS, { email: '', whatsapp: '', news: false, token: '', sent: false });

let known = false; // also true for this visit when the browser cannot remember
export const joined = () => known || !!pass().email;

export type Join = { company: string; email: string; whatsapp: string; news: boolean; website: string; startedAt: number };
export const joinErrors = (j: Join) => ({
  company: j.company.trim().length < 2 ? 'Add your company’s name.' : '',
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(j.email.trim()) ? '' : 'Add an email that works.',
  whatsapp: /^\+?[\d\s()-]{8,20}$/.test(j.whatsapp.trim()) && j.whatsapp.replace(/\D/g, '').length >= 8 ? '' : 'Add the number with its country code, such as +255 712 000 111.'
});

async function send(p: Pass, name: string, path: string, startedAt: number, website: string) {
  try {
    const r = await fetch('/api/company', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ company: name, email: p.email, whatsapp: p.whatsapp, news: p.news, path, startedAt, website }) });
    const j = (await r.json()) as { ok?: boolean; token?: string };
    if (j.ok && j.token) write(PASS, { ...p, token: j.token || '', sent: true });
  } catch {
    /* our server is away: the person still gets their paper, and we try again on their next visit */
  }
}

export function join(j: Join, path: string) {
  known = true;
  const c = company();
  saveCompany({ ...c, name: j.company.trim(), email: c.email || j.email.trim(), whatsapp: c.whatsapp || j.whatsapp.trim() });
  const p: Pass = { email: j.email.trim(), whatsapp: j.whatsapp.trim(), news: j.news, token: '', sent: false };
  write(PASS, p);
  void send(p, j.company.trim(), path, j.startedAt, j.website);
  hit('join');
}
export function retryJoin() {
  const p = pass();
  if (p.email && !p.sent) void send(p, company().name, '/tools', Date.now() - 60_000, '');
}

// Empties this browser, and asks our server to delete the details too. Says plainly if the second part did not work.
export async function leave(): Promise<boolean> {
  const p = pass();
  let ok = true;
  if (p.token)
    ok = await fetch('/api/company', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: p.email, token: p.token }) })
      .then((r) => r.ok)
      .catch(() => false);
  if (!ok) return false;
  known = false;
  await clearKept().catch(() => {});
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('desk.'))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* nothing was stored */
  }
  return true;
}

// How many times this browser made each kind of paper. Never leaves the browser.
export const madeTimes = (path: string) => read<Record<string, number>>(TIMES, {})[path] || 0;
export const countMade = (path: string) => write(TIMES, { ...read<Record<string, number>>(TIMES, {}), [path]: madeTimes(path) + 1 });

// One question, asked in one place: `throughDoor` runs the download now, or after the company has said who it is.
let waiting: (() => void) | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
export const useWaiting = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => waiting
  );
export function throughDoor(run: () => void, path = location.pathname) {
  if (!usefulAt(path)?.door || joined()) return run();
  waiting = run;
  hit('door');
  tell();
}
export function answerDoor(ok: boolean) {
  const run = waiting;
  waiting = null;
  tell();
  if (ok) run?.();
}
