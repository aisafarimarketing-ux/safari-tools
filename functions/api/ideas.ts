import { Env, day, json } from './_lib';
import seed from '../../src/config/ideas.json';

// "Ask for a tool" board. GET = vote counts + approved requests. POST {vote} = +1. POST {title, detail} = a new request.
// A new request is stored hidden (shown = 0): nothing a visitor types is shown to others until we approve it.
// No names, contacts, IPs or cookies are stored.
// ponytail: one vote per browser is kept in the browser only, so votes can be stuffed. Add Turnstile if that ever matters.
const SEED = new Set(seed.ideas.map((i) => i.id));
const DAILY_CAP = 200;

export const onRequestGet = async ({ env }: { env: Env }) => {
  if (!env.DB) return json({ open: false, votes: {}, extra: [] });
  try {
    const votes = (await env.DB.prepare('SELECT idea, n FROM votes').bind().all()).results;
    const extra = (await env.DB.prepare('SELECT id, title FROM requests WHERE shown = 1 ORDER BY id DESC LIMIT 30').bind().all()).results;
    return json({
      open: true,
      votes: Object.fromEntries(votes.map((v) => [v.idea, v.n])),
      extra: extra.map((r) => ({ id: `r${r.id}`, kind: 'asked', title: r.title }))
    });
  } catch {
    return json({ open: false, votes: {}, extra: [] });
  }
};

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.DB) return json({ ok: false, reason: 'not_open' }, 503);
  const b = (await request.json().catch(() => ({}))) as { vote?: unknown; title?: unknown; detail?: unknown; website?: unknown };

  if (typeof b.vote === 'string') {
    const id = b.vote;
    let known = SEED.has(id);
    if (!known && /^r\d{1,9}$/.test(id))
      known = (await env.DB.prepare('SELECT id FROM requests WHERE id = ?1 AND shown = 1').bind(+id.slice(1)).all()).results.length > 0;
    if (!known) return json({ ok: false }, 400);
    await env.DB.prepare('INSERT INTO votes (idea, n) VALUES (?1, 1) ON CONFLICT(idea) DO UPDATE SET n = n + 1').bind(id).run();
    return json({ ok: true });
  }

  const title = typeof b.title === 'string' ? b.title.trim().replace(/\s+/g, ' ') : '';
  const detail = typeof b.detail === 'string' ? b.detail.trim().slice(0, 500) : '';
  if (b.website) return json({ ok: true }); // honeypot field: a person never fills it
  if (title.length < 4 || title.length > 120) return json({ ok: false, reason: 'length' }, 400);
  const today = (await env.DB.prepare('SELECT COUNT(*) AS n FROM requests WHERE day = ?1').bind(day()).all()).results[0];
  if (Number(today?.n) >= DAILY_CAP) return json({ ok: false, reason: 'busy' }, 429);
  await env.DB.prepare('INSERT INTO requests (at, day, title, detail, shown) VALUES (?1, ?2, ?3, ?4, 0)')
    .bind(new Date().toISOString(), day(), title, detail)
    .run();
  return json({ ok: true });
};
