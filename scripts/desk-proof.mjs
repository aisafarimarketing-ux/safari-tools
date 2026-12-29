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
  { name: 'tools', url: '/tools', see: /Free tools for your safari[\s\S]*Invoice[\s\S]*Vote for the next one[\s\S]*Ask for a tool/i, full: true },
  { name: 'tools-search', url: '/tools', act: async (p) => p.locator('input[type=search]').fill('smaller pdf'), see: /smaller/i },
  { name: 'tools-ask', url: '/tools', act: async (p) => { await label(p, 'I need a tool that').fill('makes a proof run request'); await p.getByRole('button', { name: 'Ask for this tool' }).click(); }, see: /Thank you\./ },
  // The one question: wrong answers are named, the right ones hand the file over, and it is not asked twice.
  { name: 'door', url: '/desk/signature-stamp?make=stamp', stranger: true, act: async (p) => {
      await label(p, 'Company name').fill('Sample Safaris'); await p.getByText('This is my own company').click(); await p.getByRole('button', { name: 'Save to My company' }).click();
      const d = p.locator('dialog.door'); await d.waitFor({ state: 'visible' });
      if (await d.locator('input[type=checkbox]').isChecked()) throw new Error('the messages box is ticked for them');
      await p.screenshot({ path: path.join(OUT, `door-${p.viewportSize().width}.png`) });
      await d.locator('input').nth(0).fill('Sample Safaris'); await d.locator('input').nth(1).fill('nope'); await d.getByRole('button', { name: 'Save and download' }).click(); await d.getByText('Add an email that works.').waitFor();
      await d.locator('input').nth(1).fill('proof@example.com'); await d.locator('input').nth(2).fill('+255 712 000 111'); await p.waitForTimeout(1600); await d.getByRole('button', { name: 'Save and download' }).click(); await d.waitFor({ state: 'hidden' });
    }, see: /Saved on this device[\s\S]*Done/, wait: 1500, download: 'Download PNG' },
  { name: 'my-company', url: '/my-company', marks: true, act: async (p) => label(p, 'Your name').fill('Amina Mollel'), see: /Saved on this device[\s\S]*Delete my details/, full: true },
  { name: 'my-company-delete', url: '/my-company', marks: true, act: async (p) => { await p.getByRole('button', { name: 'Delete my details' }).click(); await p.getByRole('button', { name: 'Yes, delete everything' }).click(); await p.waitForTimeout(600); if (await p.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('desk.')))) throw new Error('details are still in the browser'); }, see: /Deleted\./ },
  { name: 'signature', url: '/desk/signature-stamp', act: async (p) => { const b = await p.locator('.sg-pad').boundingBox(); await p.mouse.move(b.x + 40, b.y + 120); await p.mouse.down(); for (let i = 1; i < 14; i++) await p.mouse.move(b.x + 40 + i * 14, b.y + 120 + 40 * Math.sin(i)); await p.mouse.up(); await p.getByText('This is my own signature').click(); }, see: /This is my own signature/, download: 'Download PNG' },
  { name: 'sign-pdf', url: '/desk/sign-pdf', marks: true, act: async (p) => { await p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.pdf')); await p.locator('.sp-page canvas').waitFor(); await p.waitForTimeout(1500); await p.getByRole('button', { name: 'My signature' }).click(); await p.getByRole('button', { name: 'My stamp' }).click(); await p.getByRole('button', { name: 'Today' }).click(); }, see: /certified digital signature/, download: 'Download the signed copy', min: 2000, full: true },
  { name: 'itinerary', url: '/desk/itinerary', act: async (p) => { await label(p, 'Name of the trip').fill('Northern Tanzania, three days'); await label(p, 'First day').fill('2027-07-08'); for (const [i, a, b] of [[0, 'Arusha to Tarangire', 'Drive to the park after breakfast. Afternoon game drive.'], [1, 'Tarangire', 'A full day in the park \u2013 picnic lunch.'], [2, 'Tarangire to Arusha', 'Morning drive, then back to Arusha.']]) { await p.locator('.it-day').nth(i).locator('input').first().fill(a); await p.locator('.it-day').nth(i).locator('textarea').fill(b); } }, see: /Day 3/, download: 'Download the itinerary', min: 1500, full: true },
  { name: 'pay-card', url: '/desk/pay-card', marks: true, act: async (p) => { await label(p, 'Bank').fill('Sample Bank'); await label(p, 'Account number').fill('000 111 222'); await p.getByText('I read the numbers again').click(); await p.getByText('Put my stamp on it').click(); }, see: /common fraud/, download: 'Download the card', min: 1500 },
  { name: 'cut-out', url: '/desk/cut-out', act: async (p) => { await p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.jpg')); await p.locator('img.desk-preview').waitFor({ timeout: 90e3 }); }, see: /Works best/, download: 'Download PNG', min: 2000 },
  { name: 'whatsapp-messages', url: '/desk/whatsapp-messages', act: async (p) => { await label(p, 'Guest').fill('Anna'); await p.getByRole('button', { name: 'Copy: We got your request' }).click(); }, see: /Hello Anna[\s\S]*Copied/ },
  { name: 'clean-list', url: '/desk/clean-list', act: async (p) => { await p.getByRole('button', { name: 'Only emails' }).click(); await label(p, 'Paste your list').fill('Anna <a@example.com>\na@example.com; b@example.com'); }, see: /Clean list: 2, 1 repeat removed/, download: 'Download for Excel', min: 20 },
  { name: 'invoice-signed', url: '/desk/invoice', marks: true, act: async (p) => { await p.getByLabel('Line 1 description').fill('6 nights'); await p.getByLabel('Line 1 price').fill('4800'); await p.getByText('Put my signature on it').click(); await p.getByText('Put my stamp on it').click(); }, see: /4,800\.00/, download: 'Download PDF', min: 3000 },
  // "Most useful" is the left menu on a computer and tiles on a phone: either way the first action must be visible and open its tool.
  { name: 'quote-margin', url: '/desk/quote-margin', act: async (p) => { await label(p, 'Your total cost').fill('4800'); await label(p, 'Agent commission').fill('10'); }, see: /6,400\.00/ },
  { name: 'nights-ages', url: '/desk/nights-and-ages', act: async (p) => { await label(p, 'Arrival').fill('2027-07-08'); await label(p, 'Departure').fill('2027-07-14'); await label(p, 'Child 1').fill('2019-07-10'); }, see: /6 nights[\s\S]*7 years, turns 8/ },
  { name: 'world-clock', url: '/desk/world-clock', see: /New York/ },
  { name: 'contact-qr', url: '/desk/contact-qr', act: async (p) => { await label(p, 'First name').fill('Amina'); await label(p, 'Phone').fill('+255 712 000 111'); }, see: /Point a phone camera/, download: /Download QR/ },
  { name: 'whatsapp-link', url: '/desk/whatsapp-link', act: async (p) => label(p, 'Your WhatsApp number').fill('+254 712 000 111'), see: /wa\.me\/254712000111/ },
  { name: 'currency', url: '/desk/currency', see: /TZS/, wait: 4000 },
  { name: 'zip-files', url: '/desk/zip-files', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles([fx('sample.pdf'), fx('sample.jpg')]), see: /2 files/, download: /Download zip/ },
  { name: 'photo-shape', url: '/desk/social-sizes?do=photo-circle-square', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.jpg')), see: /fills a circle/, wait: 3000, download: /Download PNG/ },
  { name: 'social-sizes', url: '/desk/social-sizes', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.jpg')), see: /drag the photo to frame it/, wait: 2500, download: /Download all six/ },
  { name: 'pdf-page-numbers', url: '/desk/pdf-watermark?do=pdf-page-numbers', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.pdf')), see: /sample\.pdf/, download: /Download numbered PDF/ },
  { name: 'pdf-to-excel', url: '/desk/pdf-to-excel', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample-rates.pdf')), see: /Shoulder\s+980\s+490\s+250/, wait: 4000, download: /Download Excel file/ },
  { name: 'rooming-list', url: '/desk/rooming-list', act: async (p) => { await label(p, 'Camp or lodge').fill('Sample Camp'); await p.getByLabel('Room 1 guests').fill('Anna Mueller, Jonas Mueller'); }, see: /1 room, 2 guests/, download: /Download rooming list/ },
  { name: 'guest-voucher', url: '/desk/guest-voucher', act: async (p) => { await label(p, 'To: camp').fill('Sample Camp'); await label(p, 'Guest names').fill('Anna Mueller'); await label(p, 'Arrival').fill('2027-07-08'); await label(p, 'Departure').fill('2027-07-11'); await label(p, 'Please provide').fill('1 double tent, full board'); }, see: /3 nights/, download: /Download voucher/ },
  { name: 'flip-book', url: '/desk/flip-book', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample-brochure.pdf')), see: /4 pages/, wait: 6000, download: /Download flip book/ },
  { name: 'email-designer', url: '/desk/email-designer', act: async (p) => { await p.getByRole('button', { name: 'New rates' }).click(); await label(p, 'Company name').fill('Sample Safaris'); await label(p, 'Button link').fill('https://example.com/rates'); }, see: /Your email/, download: /Download \.html/ },
  { name: 'wifi-qr', url: '/desk/wifi-qr', act: async (p) => { await label(p, 'Wi-Fi name').fill('Sample Camp Guests'); await label(p, 'Wi-Fi password').fill('simba;2027'); }, see: /Print it for the rooms/, download: /Download QR/ },
  { name: 'guest-units', url: '/desk/guest-units', see: /62\.1 miles[\s\S]*220\.5 lb[\s\S]*212\.0 °F/ },
  { name: 'photo-location', url: '/desk/photo-location', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.jpg')), see: /1 photo with no location inside/, wait: 3000, download: /Download photo/ },
  { name: 'pdf-watermark', url: '/desk/pdf-watermark', act: async (p) => p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample.pdf')), see: /sample\.pdf/, download: /Download stamped PDF/ },
  { name: 'rates-change', url: '/desk/rates-change', act: async (p) => p.getByRole('button', { name: 'Try a sample' }).click(), see: /6 prices changed by \+8%[\s\S]*1,350/, download: /Download Excel file/ },
  { name: 'templates', url: '/desk/templates', act: async (p) => { await label(p, 'Your company name').fill('Sample Safaris'); await p.getByRole('button', { name: /Guest waiver/ }).click(); }, see: /lawyer in the operator/, download: /Download Word file/ },
  { name: 'email-signature', url: '/desk/email-signature', act: async (p) => { await label(p, 'Your name').fill('Amina Mollel'); await label(p, 'Company').fill('Sample Safaris'); await label(p, 'Phone').fill('+255 712 000 111'); }, see: /In Gmail: Settings/ },
  { name: 'review-qr', url: '/desk/review-qr', act: async (p) => { await label(p, 'Your review link').fill('https://example.com/review/sample-safaris'); await label(p, 'Company name').fill('Sample Safaris'); }, see: /Your card/, wait: 2500, download: /Download card/ },
  { name: 'card-scanner', url: '/desk/card-scanner', act: async (p) => { await p.locator('.desk-drop input[type=file]').setInputFiles(fx('sample-card.png')); await p.getByText('What was read').waitFor({ timeout: 120e3 }); }, see: /amina@samplesafaris\.com/, download: /Save as contact/, outside: true },
  { name: 'poster', url: '/desk/poster', act: async (p) => { await label(p, 'The words').fill('Sample Safaris: the herds are here'); await label(p, 'Font:').fill('Playfair Display'); await p.getByRole('button', { name: 'Playfair Display', exact: true }).click(); await p.locator('.poster input[type=file]').setInputFiles(fx('sample.jpg')); }, see: /Drag anything to move it/, wait: 4000, download: /Download picture/, min: 20000 },
  { name: 'business-kit', url: '/desk/business-kit', act: async (p) => { await label(p, 'Company name').fill('Sample Safaris'); await label(p, 'Your name').fill('Amina Mollel'); await label(p, 'Job title').fill('Reservations Manager'); await label(p, 'Phone').fill('+255 712 000 111'); await label(p, 'Email').fill('amina@samplesafaris.com'); await p.getByRole('button', { name: 'Ocean' }).click(); }, see: /Your kit: 8 ready pieces/, wait: 2500, download: /Download my kit/, min: 40000 },
  { name: 'kit-fills-voucher', url: '/desk/business-kit', act: async (p) => { await label(p, 'Company name').fill('Sample Safaris'); await label(p, 'Email').fill('amina@samplesafaris.com'); await p.waitForTimeout(400); await p.goto(BASE + '/desk/guest-voucher', { waitUntil: 'networkidle' }); const v = await label(p, 'Issued by').inputValue(); if (!/Sample Safaris/.test(v)) throw new Error('voucher was not pre-filled: ' + v); }, see: /Voucher/ },
  { name: 'pickup-sign', url: '/desk/pickup-sign', act: async (p) => label(p, 'Guest name on the sign').fill('Mueller Family'), see: /The sign/, wait: 2000, download: /Download to print/, min: 20000 },
  { name: 'deposit-balance', url: '/desk/deposit-balance', act: async (p) => { await label(p, 'Total price').fill('6400'); await label(p, 'Paid so far').fill('1000'); }, see: /5,400\.00[\s\S]*920\.00/ },
  { name: 'factsheet-qr', url: '/desk/factsheet-qr', act: async (p) => { await label(p, 'Link to the document').fill('https://example.com/sample-camp-fact-sheet.pdf'); await label(p, 'Camp or company name').fill('Sample Camp'); }, see: /Your card/, wait: 2500, download: /Download card/, min: 20000 },
  { name: 'room-card', url: '/desk/room-card', act: async (p) => { await p.getByRole('button', { name: 'Morning coffee' }).click(); await label(p, 'Camp name').fill('Sample Camp'); await p.getByRole('button', { name: 'Terracotta' }).click(); }, see: /It prints at A6/, wait: 2000, download: /Download to print/, min: 20000 },
  { name: 'invoice', url: '/desk/invoice', act: async (p) => { await p.getByLabel('Line 1 description').fill('6 nights, 2 adults, full board'); await p.getByLabel('Line 1 quantity').fill('2'); await p.getByLabel('Line 1 price').fill('2400'); await label(p, 'Tax %').fill('18'); }, see: /USD 5,664\.00/, download: /Download PDF/ }
];

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const PROFILES = { desktop: { viewport: { width: 1440, height: 900 } }, pixel7: devices['Pixel 7'] };
// A pretend microphone, so the voice recorder can be proven without a person.
const ARGS = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'];
// Every tool and every tab opens with its own name on it.
const useful = JSON.parse(fs.readFileSync('src/config/useful.json', 'utf8'));
for (const t of useful.tools) for (const [i, tab] of (t.tabs ?? [[t.path, '']]).entries()) CASES.push({ name: 'opens-' + tab[0].replace('/', '-'), url: `/${t.path}${i ? '?do=' + tab[0].split('/')[1] : ''}`, see: new RegExp(t.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), wait: 700 });
// Made by the signature and stamp tool itself.
const png = (f) => 'data:image/png;base64,' + fs.readFileSync(fx(f)).toString('base64');
const INK = { signature: png('sample-signature.png'), stamp: png('sample-stamp.png') };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ARGS } : { args: ARGS });
const outside = new Set();
let failed = 0;

for (const [pname, profile] of Object.entries(PROFILES)) {
  for (const c of CASES.filter((x) => !ONLY || ONLY.includes(x.name))) {
    const ctx = await browser.newContext({ ...profile, acceptDownloads: true, permissions: ['microphone'] });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE }).catch(() => {});
    await ctx.addInitScript(([stranger, ink]) => { if (self !== top || sessionStorage.seen) return; sessionStorage.seen = 1; if (!stranger) localStorage.setItem('desk.pass', JSON.stringify({ email: 'proof@example.com', whatsapp: '+255712000111', news: false, token: '', sent: true })); if (ink) { localStorage.setItem('desk.marks', JSON.stringify(ink)); localStorage.setItem('desk.company', JSON.stringify({ name: 'Sample Safaris', email: 'proof@example.com', phone: '+255 712 000 111', address: 'Arusha, Tanzania' })); } }, [!!c.stranger, c.marks ? INK : null]);
    const page = await ctx.newPage();
    const errors = [];
    // Chrome logs its own notice that the drawing library still uses the old "unload" event; that is not a fault of the page.
    page.on('console', (m) => m.type() === 'error' && !/unload is not allowed/.test(m.text()) && errors.push(m.text().slice(0, 160)));
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
    page.on('request', (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.add(new URL(r.url()).host));
    const notes = [];
    try {
      await page.goto(BASE + c.url, { waitUntil: 'networkidle', timeout: 90e3 });
      if (c.act) await c.act(page);
      await page.waitForTimeout(c.wait ?? 1200);
      const body = await page.locator('main#page').innerText();
      if (!c.see.test(body)) notes.push(`expected ${c.see} on screen`);
      if (c.download) {
        const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30e3 }), page.getByRole('button', { name: c.download }).click()]);
        const file = path.join(OUT, `${pname}-${c.name}-${dl.suggestedFilename()}`);
        await dl.saveAs(file);
        const bytes = fs.statSync(file).size;
        if (bytes < (c.min ?? 200)) notes.push(`download only ${bytes} bytes`);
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
