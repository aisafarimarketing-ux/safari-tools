import { Env, json } from './_lib';

// GET /api/summary?days=30 -> aggregate numbers for Project Billion. No personal data in here.
export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.DB) return json({ ok: false, error: 'D1 not bound yet' }, 503);
  const days = Math.min(365, Math.max(1, Number(new URL(request.url).searchParams.get('days')) || 30));
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const totals = await env.DB.prepare('SELECT kind, SUM(n) AS n FROM counts WHERE day >= ?1 GROUP BY kind').bind(since).all();
  const daily = await env.DB.prepare('SELECT day, kind, SUM(n) AS n FROM counts WHERE day >= ?1 GROUP BY day, kind ORDER BY day').bind(since).all();
  const top = await env.DB.prepare(
    "SELECT path, SUM(CASE WHEN kind='view' THEN n ELSE 0 END) AS views, SUM(CASE WHEN kind='use' THEN n ELSE 0 END) AS uses, SUM(CASE WHEN kind='lead' THEN n ELSE 0 END) AS leads FROM counts WHERE day >= ?1 GROUP BY path ORDER BY uses DESC, views DESC LIMIT 25"
  ).bind(since).all();
  const leads = await env.DB.prepare(
    'SELECT category, COUNT(*) AS n, SUM(qualified) AS qualified, SUM(forwarded) AS forwarded FROM leads WHERE day >= ?1 GROUP BY category'
  ).bind(since).all();
  return json({ ok: true, as_of: new Date().toISOString(), days, totals: totals.results, daily: daily.results, top: top.results, leads: leads.results });
};
