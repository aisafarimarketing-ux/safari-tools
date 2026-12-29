// Every paper in every look: fill it, photograph it, download the PDF. Then the ways out: preview, picture, print, keep, reopen, use again.
// node scripts/papers-proof.mjs <base url> <out dir>    then: python scripts/papers-pairs.py <out dir>   (does each PDF match its paper?)
import { chromium } from 'playwright';
import fs from 'node:fs';
const [, , BASE = 'http://127.0.0.1:5199', OUT = 'papers-proof-out'] = process.argv;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const png = (f) => 'data:image/png;base64,' + fs.readFileSync('test-fixtures/' + f).toString('base64');
const long = (f) => Array.from({ length: 34 }, (_, i) => f(i));
const from = 'Sample Safaris\nArusha, Tanzania\nhello@example.com';
const PAPERS = {
  invoice: ['desk.invoice', { kind: 'Invoice', number: '2027-014', date: '2027-01-05', due: '2027-01-19', currency: 'USD', from, to: 'Anna Müller\nHamburg, Germany', lines: [{ text: 'Six nights, full board, two adults, with a description that needs a second line to fit', qty: 6, price: 640 }, { text: 'Park fees', qty: 2, price: 420.5 }], tax: 18, notes: 'Bank transfer, “Sample Bank” – please write the invoice number.', thanks: 'Asante, Anna', planOn: true, deposit: 30, balanceDue: '2027-03-01', qr: 'https://wa.me/255712000111' }],
  'guest-voucher': ['desk.voucher', { number: 'V-31', date: '2027-01-05', ref: 'SS-2214', from, to: 'Sample Camp\nReservations', guests: 'Anna Müller, Jonas Müller', pax: '2 adults', arrive: '2027-02-27', depart: '2027-03-02', services: 'One double tent, full board\nTwo game drives a day\nAirstrip transfers', notes: 'One guest does not eat fish.' }],
  itinerary: ['desk.itinerary', { title: 'Northern Tanzania and Zanzibar', guests: '2 adults', start: '2027-02-27', from, included: 'Vehicle and guide\nPark fees', not: 'Flights\nTips', thanks: 'See you soon', days: [{ place: 'Arusha to Tarangire', sleep: 'Sample Camp', plan: 'Drive to the park after breakfast. Afternoon game drive along the river.' }, { place: 'Tarangire', sleep: '', plan: 'A full day in the park.' }] }],
  'pay-card': ['desk.pay', { from, holder: 'Sample Safaris', bank: 'Sample Bank', account: '000 111 222', swift: 'SAMPLEXX', mobile: '000 000', mobileName: 'Sample Safaris', reference: 'Your invoice number', note: 'We pay our own bank’s charges.', qr: 'https://wa.me/255712000111' }],
  'rooming-list': ['desk.rooming', { from, group: 'Müller family', camp: 'Sample Camp\nReservations', arrive: '2027-02-27', depart: '2027-03-02', rooms: [{ type: 'Double', guests: 'Anna Müller, Jonas Müller', pax: 2, notes: 'No fish' }, { type: 'Family', guests: 'Lena Müller, Paul Müller, Greta Müller, and their aunt', pax: 4, notes: 'Paul is 9, needs a bed of his own' }] }],
  templates: ['desk.form', { from, form: 'guest-registration', texts: {} }]
};
const LOOKS = ['plain', 'ledger', 'note', 'horizon', 'spine', 'ticket', 'headline', 'lodge'];
const ONLY = process.env.ONLY?.split(',');
const jobs = Object.keys(PAPERS).flatMap((t) => LOOKS.map((l) => [t, l, {}]));
jobs.push(['invoice', 'ledger', { lines: long((i) => ({ text: `Service ${i + 1}, a line long enough to be read as a real one`, qty: 1, price: 100 + i })) }, '-long']);
jobs.push(['itinerary', 'lodge', { days: long((i) => ({ place: `Place ${i + 1}`, sleep: 'Sample Camp', plan: 'A morning drive, a slow lunch, and another drive until the sun is low.' })) }, '-long']);
jobs.push(['rooming-list', 'spine', { rooms: long((i) => ({ type: 'Twin', guests: `Guest ${i + 1}, Friend ${i + 1}`, pax: 2, notes: '' })) }, '-long']);
for (const f of JSON.parse(fs.readFileSync('src/config/templates.json', 'utf8'))) if (f.id !== 'guest-registration') jobs.push(['templates', LOOKS[f.id.length % 8], { form: f.id }, `-long-${f.id}`]);
const b = await chromium.launch();
let bad = 0;
const say = (ok, what) => (ok || bad++, console.log(ok ? 'ok  ' : 'FAIL', what));
const start = async (tool, draft) => {
  const c = await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1.3, acceptDownloads: true });
  await c.addInitScript(([key, d, s, t]) => {
    if (sessionStorage.seen) return;
    sessionStorage.seen = 1;
    localStorage.setItem('desk.pass', JSON.stringify({ email: 'proof@example.com', sent: true }));
    localStorage.setItem('desk.marks', JSON.stringify({ signature: s, stamp: t }));
    localStorage.setItem(key, JSON.stringify(d));
  }, [PAPERS[tool][0], draft, png('sample-signature.png'), png('sample-stamp.png')]);
  const p = await c.newPage();
  p.on('pageerror', (e) => say(false, `${tool} page error ${String(e).slice(0, 160)}`));
  await p.goto(`${BASE}/desk/${tool}`, { waitUntil: 'networkidle', timeout: 120000 });
  if (tool === 'pay-card') {
    await p.locator('.ws-rail button', { hasText: 'Bank' }).click();
    await p.getByText('I read the numbers again').click();
  }
  return { c, p };
};
for (const [tool, design, extra, tail = ''] of jobs.filter((j) => !ONLY || ONLY.includes(j[0]))) {
  const name = `${tool}-${design}${tail}`;
  const { c, p } = await start(tool, { ...PAPERS[tool][1], ...extra, design });
  await p.locator('.ws-rail button', { hasText: 'Finish' }).click();
  await p.getByText('Put my signature on it').click();
  await p.getByText('Put my stamp on it').click();
  await p.waitForTimeout(700);
  await p.locator('.ed-off').evaluate((e) => (e.style.cssText = 'position:absolute;left:0;top:0;z-index:99;width:794px'));
  await p.addStyleTag({ content: '.us-full,.ws{overflow:visible!important;height:auto!important}' }).then((s) => s.evaluate((e) => (e.id = 'shot')));
  await p.locator('.ed-off .pp').screenshot({ path: `${OUT}/${name}.png` });
  await p.evaluate(() => document.getElementById('shot').remove());
  await p.locator('.ed-off').evaluate((e) => (e.style.cssText = 'width:794px;min-height:1123px'));
  const dl = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.locator('.ws-main').click()]).then((r) => r[0], () => null);
  if (dl) await dl.saveAs(`${OUT}/${name}.pdf`);
  say(!!dl, `${name} ${dl ? fs.statSync(`${OUT}/${name}.pdf`).size : await p.locator('.ws-say').allInnerTexts()}`);
  await c.close();
}

// The ways out, once.
for (const f of ['fonts/dmserif-400.ttf', 'fonts/archivo-800.ttf', 'photos/plain.jpg', 'photos/guide.jpg']) {
  const r = await fetch(`${BASE}/paper-kit/${f}`);
  say(r.ok && /font|octet|image/.test(r.headers.get('content-type') ?? ''), `${f} loads from this address`);
}
const { c, p } = await start('invoice', { ...PAPERS.invoice[1], design: 'plain' });
await p.getByRole('button', { name: 'Preview' }).click();
say(await p.locator('.ws-look .ws-sheet').first().isVisible(), 'preview opens');
await p.screenshot({ path: `${OUT}/preview.jpg` });
await p.getByRole('button', { name: 'Close', exact: true }).click();
await p.evaluate(() => (HTMLIFrameElement.prototype.__p = 1));
await p.getByRole('button', { name: 'Print' }).click();
await p.getByText('Sent to print. Keep a copy?').waitFor({ timeout: 30000 });
say((await p.locator('iframe[src^="blob:"]').count()) === 1, 'print hands the PDF to the printer window');
await p.getByRole('button', { name: 'No, thank you' }).click();
await p.getByRole('button', { name: 'More' }).click();
const [pic] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Save as a picture' }).click()]);
await pic.saveAs(`${OUT}/picture.jpg`);
say(/\.png$/.test(pic.suggestedFilename()) && fs.statSync(`${OUT}/picture.jpg`).size > 20000, 'saves as a picture');
await p.getByRole('button', { name: 'Yes, keep it' }).click();
await p.getByText('Kept on this device').waitFor();
say(/open=/.test(p.url()), 'keeps a copy');
await p.goto(`${BASE}/my-papers`, { waitUntil: 'networkidle' });
say(await p.getByText('Invoice 2027-014').isVisible(), 'My papers lists it');
await p.screenshot({ path: `${OUT}/my-papers.jpg` });
await p.getByRole('button', { name: 'Use again' }).click();
await p.locator('.ed-off', { hasText: '2027-015' }).waitFor({ state: 'attached', timeout: 10000 });
say(/5,523\.58/.test(await p.locator('.ed-paper, .ws-paper').innerText()), 'use again: next number, same words and prices');
await p.goto(`${BASE}/my-papers`, { waitUntil: 'networkidle' });
await p.locator('.mp-list li').nth(1).waitFor({ timeout: 8000 }).catch(() => {});
say((await p.locator('.mp-list li').count()) === 2, 'the old one is untouched, the new one is beside it');
await p.getByRole('button', { name: /^Remove Invoice 2027-015/ }).click();
await p.getByRole('button', { name: 'Remove for good' }).click();
await p.waitForFunction(() => document.querySelectorAll('.mp-list li').length === 1, null, { timeout: 8000 }).catch(() => {});
say((await p.locator('.mp-list li').count()) === 1, 'removes one, only after asking');
await c.close();
await b.close();
console.log(bad ? `${bad} FAILED` : 'all passed');
process.exit(bad ? 1 : 0);
