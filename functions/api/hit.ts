import { Env, cleanPath, count, json } from './_lib';

// POST {kind: 'view'|'use', path} -> +1 on today's counter. Aggregate only.
export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const b = (await request.json().catch(() => ({}))) as { kind?: string; path?: string };
  const path = cleanPath(b.path);
  if (!path || (b.kind !== 'view' && b.kind !== 'use')) return json({ ok: false }, 400);
  await count(env, path, b.kind).catch(() => {});
  return json({ ok: true });
};
