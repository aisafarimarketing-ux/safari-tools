// Proof for the home page and the Safari desk tools: drive each one like an operator would, on desktop and a Pixel 7,
// screenshot it, check the result on screen, catch downloads, and list console errors and outside requests.
// Usage: node scripts/desk-proof.mjs <baseUrl> <outDir>      (set CHROME to an installed browser if Playwright has none)
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:8788';
const OUT = process.argv[3] || 'desk-proof-out';
fs.mkdirSync(OUT, { recursive: true });
const fx = (f) => path.resolve('test-fixtures', f);
const label = (page, text) => page.locator('label.f', { hasText: text }).locator('input, select, textarea').first();

// Each case: open, act, then `see` must be on screen. `download` = a button whose click must hand over a file.
const CASES = [
  { name: 'home', url: '/', see: /What is on your desk/i, full: true },
  { name: 'home-ask-typed', url: '/', act: async (p) => p.locator('.ask-input').fill('make this pdf smaller for email'), see: /Compress PDF/i },
  { name: 'home-ask-file', url: '/', act: async (p) => p.locator('.ask input[type=file]').setInputFiles(fx('sample.jpg')), see: /Compress/i },
  { name: 'job-quote', url: '/jobs/quote', see: /Quote and margin/i, full: true },
  { name: 'quote-margin', url: '/desk/quote-margin', act: async (p) => { await label(p, 'Your total cost').fill('4800'); await label(p, 'Agent commission').fill('10'); }, see: /6,400\.00/ },
  { name: 'nights-ages', url: '/desk/nights-and-ages', act: async (p) => { await label(p, 'Arrival').fill('2027-07-08'); await label(p, 'Departure').fill('2027-07-14'); await label(p, 'Child 1').fill('2019-07-10'); }, see: /6 nights[\s\S]*7 years, turns 8/ },
  { name: 'world-clock', url: '/desk/world-clock', see: /New York/ },
  { name: 'contact-qr', url: '/desk/contact-qr', act: async (p) => { await label(p, 'First name').fill('Amina'); await label(p, 'Phone').fill('+255 712 000 111'); }, see: /Point a phone camera/, download: /Download QR/ },
  { name: 'whatsapp-link', url: '/desk/whatsapp-link', act: async (p) => label(p, 'Your WhatsApp number').fill('+254 712 000 111'), see: /wa\.me\/254712000111/ },
  { name: 'currency', url: '/desk/currency', see: /TZS/, wait: 4000 },
  { name: 'zip-files', url: '/desk/zip-files', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles([fx('sample.pdf'), fx('sample.jpg')]), see: /2 files/, download: /Download zip/ },
  { name: 'photo-shape', url: '/desk/photo-circle-square', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.jpg')), see: /fills a circle/, wait: 3000, download: /Download PNG/ },
  { name: 'social-sizes', url: '/desk/social-sizes', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.jpg')), see: /YouTube thumbnail/, download: /Download all six/ },
  { name: 'pdf-page-numbers', url: '/desk/pdf-page-numbers', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.pdf')), see: /sample\.pdf/, download: /Download numbered PDF/ },
  { name: 'invoice', url: '/desk/invoice', act: async (p) => { await p.getByLabel('Line 1 description').fill('6 nights, 2 adults, full board'); await p.getByLabel('Line 1 quantity').fill('2'); await p.getByLabel('Line 1 price').fill('2400'); await label(p, 'Tax %').fill('18'); }, see: /USD 5,664\.00/, download: /Download PDF/ }
];

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const PROFILES = { desktop: { viewport: { width: 1440, height: 900 } }, pixel7: devices['Pixel 7'] };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const outside = new Set();
let failed = 0;

for (const [pname, profile] of Object.entries(PROFILES)) {
  for (const c of CASES.filter((x) => !ONLY || ONLY.includes(x.name))) {
    const ctx = await browser.newContext({ ...profile, acceptDownloads: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('request', (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.add(new URL(r.url()).host));
    const notes = [];
    try {
      await page.goto(BASE + c.url, { waitUntil: 'networkidle', timeout: 90e3 });
      if (c.act) await c.act(page);
      await page.waitForTimeout(c.wait ?? 1200);
      const body = await page.locator('main.content').innerText();
      if (!c.see.test(body)) notes.push(`expected ${c.see} on screen`);
      if (c.download) {
        const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30e3 }), page.getByRole('button', { name: c.download }).click()]);
        const file = path.join(OUT, `${pname}-${c.name}-${dl.suggestedFilename()}`);
        await dl.saveAs(file);
        const bytes = fs.statSync(file).size;
        if (bytes < 200) notes.push(`download only ${bytes} bytes`);
        else notes.push(`file ${dl.suggestedFilename()} ${bytes} bytes`);
      }
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (sideways) notes.push('sideways scroll');
      await page.screenshot({ path: path.join(OUT, `${pname}-${c.name}.png`), fullPage: !!c.full });
    } catch (e) {
      notes.push('threw: ' + String(e).split('\n')[0].slice(0, 160));
    }
    const bad = notes.some((n) => !n.startsWith('file ')) || errors.length > 0;
    failed += bad ? 1 : 0;
    console.log(`${bad ? 'FAIL' : 'ok  '} ${pname} ${c.name} ${[...notes, ...errors].join(' | ')}`);
    await ctx.close();
  }
}
await browser.close();
console.log('outside hosts:', [...outside].join(', ') || 'none');
console.log(failed ? `${failed} FAILED` : 'all passed');
process.exit(failed ? 1 : 0);
