import { Env, cleanPath, count, day, json } from './_lib';

// Same lists as Card Desk (safari-hq-apps src/lib/apps-signup.ts).
const ROLES = ['Tour operator', 'Camp or lodge', 'Travel agent', 'Supplier', 'Government or NGO', 'Shop or trader', 'Other'];
const QUALIFIED = new Set(['Tour operator', 'Camp or lodge', 'Travel agent', 'Supplier']);
const APPS = new Set(['STL-13', 'STL-14']);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s()-]{7,20}$/;
const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

async function turnstileOk(secret: string, token: string, ip: string | null) {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  const j = (await r.json().catch(() => ({}))) as { success?: boolean };
  return j.success === true;
}

// POST {name, company, contact, role, country, consent, path, app, startedAt, turnstile, website}
export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (clip(b.website, 10) || Date.now() - Number(b.startedAt || 0) < 2500) return json({ ok: true }); // bots
  const name = clip(b.name, 120), company = clip(b.company, 120), contact = clip(b.contact, 120);
  const role = ROLES.includes(clip(b.role, 40)) ? clip(b.role, 40) : '';
  const path = cleanPath(b.path);
  const app = APPS.has(clip(b.app, 10)) ? clip(b.app, 10) : 'STL-14';
  if (name.length < 2 || company.length < 2 || !role || !path || b.consent !== true)
    return json({ ok: false, error: 'Please fill in every field and tick the box.' }, 422);
  if (!EMAIL.test(contact) && !(PHONE.test(contact) && contact.replace(/\D/g, '').length >= 7))
    return json({ ok: false, error: 'Add an email or a WhatsApp number.' }, 422);

  const live = env.LEAD_FORWARD === 'on';
  if (live) {
    if (!env.TURNSTILE_SECRET) return json({ ok: false, error: 'Sign-up is not switched on yet.' }, 503);
    const ok = await turnstileOk(env.TURNSTILE_SECRET, clip(b.turnstile, 2048), request.headers.get('cf-connecting-ip'));
    if (!ok) return json({ ok: false, error: 'Please tick the check box above the button.' }, 403);
  }

  // Card Desk: the existing public sign-up (list 'Safari Apps', status NEW). Lead Keeper reads Card Desk.
  let forwarded = 0;
  if (live) {
    const r = await fetch(env.HQ_SIGNUP_URL || 'https://safaritechlab.com/api/apps-signup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ app, name, company, contact, role, country: clip(b.country, 60), consent: true, website: '', startedAt: Number(b.startedAt) })
    }).catch(() => null);
    if (!r || !r.ok) return json({ ok: false, error: 'That did not go through. Please try again in a minute.' }, 502);
    forwarded = 1;
  }

  // Lead event for Project Billion: source page, category, consent. No name or contact here.
  if (env.DB)
    await env.DB.prepare('INSERT INTO leads (at, day, path, category, app, consent, qualified, forwarded) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7)')
      .bind(new Date().toISOString(), day(), path, role, app, QUALIFIED.has(role) ? 1 : 0, forwarded)
      .run()
      .catch(() => {});
  await count(env, path, 'lead').catch(() => {});
  return json({ ok: true, dryRun: !live });
};
