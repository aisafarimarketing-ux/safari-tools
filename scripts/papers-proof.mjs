// Does the PDF look like the screen? For each design: fill it, photograph the paper, download the PDF, and keep both side by side.
// node scripts/papers-proof.mjs <base url> <out dir>    then read <out>/pairs.png (made by scripts/papers-pairs.py)
import { chromium } from 'playwright';
import fs from 'node:fs';
const [, , BASE = 'http://127.0.0.1:5199', OUT = 'papers-proof-out'] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
const png = (f) => 'data:image/png;base64,' + fs.readFileSync('test-fixtures/' + f).toString('base64');
const long = Array.from({ length: 34 }, (_, i) => ({ text: `Service ${i + 1}, a line long enough to be read as a real one`, qty: 1, price: 100 + i }));
const doc = { kind: 'Invoice', number: '2027-014', date: '2027-01-05', due: '2027-01-19', currency: 'USD', from: 'Sample Safaris\nArusha, Tanzania\nhello@example.com', to: 'Anna Müller\nHamburg, Germany', lines: [{ text: 'Six nights, full board, two adults, with a description that needs a second line to fit', qty: 6, price: 640 }, { text: 'Park fees', qty: 2, price: 420.5 }], tax: 18, notes: 'Bank transfer, “Sample Bank” – please write the invoice number.', thanks: 'Asante, Anna', planOn: true, deposit: 30, balanceDue: '2027-03-01', qr: 'https://wa.me/255712000111' };
const b = await chromium.launch();
let bad = 0;
for (const [name, extra] of [...['plain', 'ledger', 'note', 'horizon', 'spine', 'ticket', 'headline', 'lodge'].map((d) => [d, {}]), ['ledger-long', { lines: long }], ['lodge-long', { lines: long }]]) {
  const design = name.split('-')[0];
  const c = await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 1.3, acceptDownloads: true });
  await c.addInitScript(([d, s, t]) => {
    localStorage.setItem('desk.pass', JSON.stringify({ email: 'proof@example.com', sent: true }));
    localStorage.setItem('desk.marks', JSON.stringify({ signature: s, stamp: t }));
    localStorage.setItem('desk.invoice', JSON.stringify(d));
  }, [{ ...doc, ...extra, design }, png('sample-signature.png'), png('sample-stamp.png')]);
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('page error', name, String(e).slice(0, 200)));
  await p.goto(`${BASE}/desk/invoice`, { waitUntil: 'networkidle', timeout: 120000 });
  if (design === 'horizon') await p.locator('.ed-side input[type=file]').first().setInputFiles('public/papers/plain.jpg');
  await p.getByText('Put my signature on it').click();
  await p.getByText('Put my stamp on it').click();
  await p.waitForTimeout(900);
  await p.locator('.ed-off .pp').evaluate((e) => (e.parentElement.style.cssText = 'position:absolute;left:0;top:0;z-index:99;width:794px'));
  await p.locator('.ed-off .pp').screenshot({ path: `${OUT}/${name}.png` });
  await p.locator('.ed-off .pp').evaluate((e) => (e.parentElement.style.cssText = ''));
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.getByRole('button', { name: 'Download PDF' }).click()]).catch(async () => [null, console.log(name, await p.locator('.desk-error').allInnerTexts())]);
  if (dl) await dl.saveAs(`${OUT}/${name}.pdf`);
  else bad++;
  console.log(dl ? 'ok  ' : 'FAIL', name, dl ? fs.statSync(`${OUT}/${name}.pdf`).size : '');
  await c.close();
}
await b.close();
process.exit(bad ? 1 : 0);
