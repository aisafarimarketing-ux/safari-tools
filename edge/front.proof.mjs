// Proof for the front door. Usage: node edge/front.proof.mjs <frontUrl> [outDir]
//   <frontUrl> = the worker's test address before the switch, or https://safaritechlab.com after it.
// 1. Every Safari HQ path answers through the front exactly as it does on Railway directly (status + type).
// 2. Every HQ page loads in a real browser with no failed request.
// 3. The new home, a tool and the small APIs answer, and the staging "noindex" header is gone.
// It never posts a form, so no lead, enquiry or booking is created.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const FRONT = (process.argv[2] || '').replace(/\/$/, '');
const OUT = process.argv[3] || 'front-proof-out';
const DIRECT = process.env.DIRECT || 'https://safaritechlab.com';
if (!FRONT) throw new Error('give the front URL');
fs.mkdirSync(OUT, { recursive: true });
let failed = 0;
const say = (ok, msg) => {
  failed += ok ? 0 : 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`);
};
const head = async (base, p, method = 'GET') => {
  const r = await fetch(base + p, { method, redirect: 'manual' });
  await r.arrayBuffer();
  return `${r.status} ${(r.headers.get('content-type') || '').split(';')[0]}${r.headers.get('location') ? ' -> ' + r.headers.get('location').replace(base, '') : ''}`;
};

const HQ_PATHS = ['/apps', '/about', '/solutions', '/enquiry', '/book', '/privacy', '/products', '/claim', '/site', '/api/site-health', '/api/health',
  '/api/apps-signup', '/api/enquiry', '/api/book', '/api/book/calendar', '/sw.js', '/offline.html', '/og.png', '/favicon.ico', '/brand-tokens.css',
  '/apps-photos/STL-01.webp', '/vendor/gsap-3.12.5.min.js', '/mark-on-light.svg'];
if (FRONT !== DIRECT)
  for (const p of HQ_PATHS) {
    const [a, b] = await Promise.all([head(FRONT, p), head(DIRECT, p)]);
    say(a === b, `${p}  front: ${a}${a === b ? '' : `  | direct: ${b}`}`);
  }
else for (const p of HQ_PATHS) say(!/^5|^404/.test(await head(FRONT, p)) || p === '/api/site-event' || p === '/api/book/calendar', `${p}  ${await head(FRONT, p)}`);

const NEW = [['/', 'text/html'], ['/tools', 'text/html'], ['/desk/currency', 'text/html'], ['/jobs/quote', 'text/html'], ['/api/today', 'application/json'],
  ['/api/ideas', 'application/json'], ['/sitemap.xml', 'application/xml'], ['/robots.txt', 'text/plain'], ['/vendor/gs-worker.wasm', 'application/wasm'], ['/favicon.svg', 'image/svg+xml']];
for (const [p, type] of NEW) {
  const r = await fetch(FRONT + p);
  const body = await r.text();
  const ok = r.status === 200 && (r.headers.get('content-type') || '').includes(type) && !r.headers.get('x-robots-tag');
  say(ok, `${p}  ${r.status} ${r.headers.get('content-type')} ${r.headers.get('x-robots-tag') ? 'NOINDEX' : ''}`);
  if (p === '/') say(/What are we creating/.test(body), '/ is the new home');
  if (p === '/api/today') say(/"TZS"/.test(body), '/api/today has rates');
}
const hit = await fetch(FRONT + '/api/hit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'view', path: '/' }) });
say(hit.status === 200, `POST /api/hit ${hit.status}`);

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const p of ['/', '/apps', '/about', '/enquiry', '/book', '/privacy', '/products', '/claim']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const bad = [];
  page.on('response', (r) => r.url().startsWith(FRONT) && r.status() >= 400 && bad.push(`${r.status()} ${r.url().slice(FRONT.length)}`));
  page.on('requestfailed', (r) => r.url().startsWith(FRONT) && bad.push(`failed ${r.url().slice(FRONT.length)}`));
  await page.goto(FRONT + p, { waitUntil: 'networkidle', timeout: 90e3 }).catch((e) => bad.push(String(e).slice(0, 80)));
  await page.screenshot({ path: path.join(OUT, `front${p.replace(/\//g, '-') || '-home'}.png`) });
  say(bad.length === 0, `browser ${p} ${bad.slice(0, 4).join(' | ')}`);
  await page.close();
}
await browser.close();
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
