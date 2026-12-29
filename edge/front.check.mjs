// node edge/front.check.mjs  - the routing table sends each path to the right home.
import assert from 'node:assert';
import { toHq, toSite, moved, gone, toolMoved } from './front.js';

const hq = ['/claim/twiga-camp/welcome', '/claim/verify', '/api/apps-signup', '/api/book/calendar', '/api/claim/start',
  '/_next/static/chunks/a.js', '/apps-photos/STL-01.webp', '/vendor/gsap-3.12.5.min.js', '/sw.js', '/og.png', '/.well-known/acme-challenge/x'];
const pages = ['/tools', '/my-company', '/desk/currency', '/pdf/merge-pdf', '/api/today', '/api/ideas', '/api/hit', '/api/lead', '/api/summary',
  '/vendor/gs-worker.wasm', '/site.webmanifest', '/favicon.svg', '/assets/index.js', '/appsx', '/bookkeeping', '/licenses'];
for (const p of hq) assert.equal(toHq(p), true, `${p} should go to Safari HQ`);
for (const p of pages) assert.equal(toHq(p), false, `${p} should go to the new site`);
for (const p of ['/', '/products', '/products/safari-studio', '/research', '/film', '/enquiry', '/terms', '/stl/site.css', '/sitemap.xml', '/llms.txt']) assert.equal(toSite(p) && !moved(p), true, `${p} is on the new site`);
for (const p of [...hq, ...pages]) assert.equal(toSite(p), false, `${p} is not on the new site`);
for (const [a, b] of [['/site', '/'], ['/site/about', '/about'], ['/site/apps', '/products'], ['/apps', '/products'], ['/contact', '/enquiry'], ['/products/', '/products'], ['/desk', '/tools']]) assert.equal(moved(a), b, `${a} leads to ${b}`);
for (const p of ['/desk/currency', '/pdf/merge-pdf', '/claim/verify', '/tools']) assert.equal(moved(p), null, `${p} does not move`);
for (const [a, b] of [['/pdf/rotate-pdf', '/pdf/merge-pdf?do=rotate-pdf'], ['/list/find-unique', '/desk/clean-list'], ['/jobs/quote', '/tools'], ['/categories/pdf', '/tools']]) assert.equal(toolMoved(a), b, `${a} leads to ${b}`);
for (const p of ['/tools', '/desk/invoice', '/pdf/merge-pdf', '/my-company', '/api/company', '/assets/a.js']) assert.equal(toolMoved(p) || gone(p), false, `${p} stays`);
assert.equal(gone('/json/prettify') && gone('/desk/whiteboard/'), true, 'cut tools say they are gone');
console.log(`routing ok: ${hq.length} to HQ, ${pages.length} to the new site`);
