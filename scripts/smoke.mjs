// Smoke test: run real tools on desktop + Pixel 7, screenshot, and list every external request.
// Usage: node scripts/smoke.mjs <baseUrl> <outDir>
import { chromium, devices } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:8788';
const OUT = process.argv[3] || 'smoke-out';
fs.mkdirSync(OUT, { recursive: true });
const fx = (f) => path.resolve('test-fixtures', f);

const CASES = [
  { name: 'home', url: '/' },
  { name: 'tools', url: '/tools' },
  { name: 'home-drop-pdf', url: '/', file: fx('sample.pdf'), click: /compress pdf/i, wait: 90e3 },
  { name: 'pdf-compress', url: '/pdf/compress-pdf', file: fx('sample.pdf'), wait: 90e3 },
  { name: 'pdf-to-png', url: '/pdf/pdf-to-png', file: fx('sample.pdf') },
  { name: 'image-compress', url: '/image-generic/compress', file: fx('sample.jpg') },
  { name: 'convert-webp', url: '/converters/convert-to-webp', file: fx('sample.jpg') },
  { name: 'video-compress', url: '/video/compress', file: fx('sample.mp4'), wait: 180e3 }
];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const PROFILES = { desktop: { viewport: { width: 1440, height: 900 } }, pixel7: devices['Pixel 7'] };
const external = new Map();
const results = [];
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});

for (const [pname, profile] of Object.entries(PROFILES)) {
  for (const c of CASES.filter((x) => !ONLY || ONLY.includes(x.name))) {
    const ctx = await browser.newContext({ ...profile, acceptDownloads: true });
    const page = await ctx.newPage();
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.hostname === '127.0.0.1' || u.protocol === 'blob:' || u.protocol === 'data:') return;
      const key = `${r.method()} ${u.hostname}${u.pathname.split('/').slice(0, 4).join('/')}`;
      const e = external.get(key) || { key, n: 0, maxBody: 0, pages: new Set() };
      e.n++;
      e.maxBody = Math.max(e.maxBody, (r.postDataBuffer() || Buffer.alloc(0)).length);
      e.pages.add(c.name);
      external.set(key, e);
    });
    const row = { profile: pname, case: c.name, ok: false, note: '' };
    try {
      await page.goto(BASE + c.url, { waitUntil: 'networkidle', timeout: 60e3 });
      await page.locator('.shell').waitFor({ timeout: 20e3 });
      await page.waitForTimeout(400);
      row.title = await page.title();
      if (c.file) {
        await page.locator('input[type=file]').first().setInputFiles(c.file);
        if (c.click) {
          await page.getByRole('button', { name: c.click }).first().click();
          await page.waitForURL((u) => u.pathname !== '/', { timeout: 15e3 });
        }
        const dl = page.getByRole('button', { name: /download/i }).first();
        await dl.waitFor({ state: 'visible', timeout: c.wait || 45e3 });
        await page.waitForFunction((el) => !el.disabled, await dl.elementHandle(), { timeout: c.wait || 45e3 });
        const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30e3 }), dl.click()]);
        row.download = `${d.suggestedFilename()} ${fs.statSync(await d.path()).size} B`;
        await page.getByText('Want more tools like this?').waitFor({ timeout: 5e3 });
        row.leadPanel = true;
      }
      row.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      row.ok = true;
    } catch (e) {
      row.note = String(e.message).split('\n')[0].slice(0, 160);
    }
    await page.screenshot({ path: path.join(OUT, `${pname}-${c.name}.png`), fullPage: !!process.env.FULL });
    results.push(row);
    console.log(JSON.stringify(row));
    await ctx.close();
  }
}
await browser.close();
const ext = [...external.values()].map((e) => ({ ...e, pages: [...e.pages] }));
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ results, external: ext }, null, 2));
console.log('EXTERNAL:\n' + ext.map((e) => `${e.key} x${e.n} maxBody=${e.maxBody} [${e.pages.join(',')}]`).join('\n'));
