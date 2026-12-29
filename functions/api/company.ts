import { Env, cleanPath, count, day, json } from './_lib';

// Who uses the tools that carry a company's name. Four things and nothing else: company, email, WhatsApp, and whether we may
// write to them. Files, logos, signatures and stamps never come here. The person can delete the row with the token they got.
// Table: scripts/companies.sql. Read it with: node scripts/companies.mjs
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DAILY_CAP = 400;
const MONTHS_KEPT = 24;
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, n) : '');
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (clip(b.website, 10) || Date.now() - Number(b.startedAt || 0) < 1500) return json({ ok: true, token: '' }); // a robot, not a person
  const company = clip(b.company, 120);
  const email = clip(b.email, 160).toLowerCase();
  const whatsapp = clip(b.whatsapp, 24).replace(/[^\d+]/g, '');
  if (company.length < 2 || !EMAIL.test(email) || whatsapp.replace(/\D/g, '').length < 8) return json({ ok: false }, 422);
  if (!env.DB) return json({ ok: false }, 503);
  const now = new Date().toISOString();
  const news = b.news === true ? 1 : 0;
  const path = cleanPath(b.path) || '/tools';
  const today = (await env.DB.prepare('SELECT COUNT(*) AS n FROM companies WHERE day = ?1').bind(day()).all()).results[0];
  if (Number(today?.n) >= DAILY_CAP) return json({ ok: false }, 429);
  const token = crypto.randomUUID() + crypto.randomUUID();
  // A second visit from the same address and email adds a row rather than changing the first: nobody can overwrite another company.
  await env.DB.prepare('INSERT INTO companies (at, day, company, email, whatsapp, news, news_at, path, token) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)')
    .bind(now, day(), company, email, whatsapp, news, news ? now : null, path, await hash(token))
    .run();
  const old = new Date();
  old.setMonth(old.getMonth() - MONTHS_KEPT);
  await env.DB.prepare('DELETE FROM companies WHERE at < ?1').bind(old.toISOString()).run().catch(() => {});
  await count(env, path, 'joined').catch(() => {});
  return json({ ok: true, token });
};

export const onRequestDelete = async ({ request, env }: { request: Request; env: Env }) => {
  const b = (await request.json().catch(() => ({}))) as { email?: unknown; token?: unknown };
  const token = clip(b.token, 80);
  if (!env.DB) return json({ ok: false }, 503);
  if (token.length < 40) return json({ ok: false }, 400);
  await env.DB.prepare('DELETE FROM companies WHERE email = ?1 AND token = ?2').bind(clip(b.email, 160).toLowerCase(), await hash(token)).run();
  return json({ ok: true });
};
