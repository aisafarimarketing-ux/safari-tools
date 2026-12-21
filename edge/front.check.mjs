// node edge/front.check.mjs  - the routing table sends each path to the right home.
import assert from 'node:assert';
import { toHq } from './front.js';

const hq = ['/apps', '/privacy', '/claim/twiga-camp/welcome', '/claim/verify', '/api/apps-signup', '/api/book/calendar', '/api/claim/start',
  '/_next/static/chunks/a.js', '/apps-photos/STL-01.webp', '/vendor/gsap-3.12.5.min.js', '/sw.js', '/og.png', '/site', '/site/apps', '/.well-known/acme-challenge/x'];
const pages = ['/', '/tools', '/jobs/quote', '/desk/currency', '/pdf/merge-pdf', '/api/today', '/api/ideas', '/api/hit', '/api/lead', '/api/summary',
  '/vendor/gs-worker.wasm', '/site.webmanifest', '/sitemap.xml', '/robots.txt', '/favicon.svg', '/assets/index.js', '/appsx', '/bookkeeping', '/licenses'];
for (const p of hq) assert.equal(toHq(p), true, `${p} should go to Safari HQ`);
for (const p of pages) assert.equal(toHq(p), false, `${p} should go to the new site`);
console.log(`routing ok: ${hq.length} to HQ, ${pages.length} to the new site`);
