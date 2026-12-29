// One picture for every tool on /tools, made from the tools' own real output where there is any.
// 1. npm run dev -- --port 5199   2. node scripts/desk-proof.mjs http://127.0.0.1:5199 desk-proof-out (makes the outputs)
// 3. node scripts/tool-pictures.mjs http://127.0.0.1:5199    writes public/tiles/<slug>.jpg (640 x 800)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const BASE = process.argv[2] || 'http://127.0.0.1:5199';
const OUT = 'public/tiles';
fs.mkdirSync(OUT, { recursive: true });
const useful = JSON.parse(fs.readFileSync('src/config/useful.json', 'utf8'));
const sets = JSON.parse(fs.readFileSync('src/config/icons.json', 'utf8'));
// A few drawings the site itself does not use are fetched once, here.
const extra = await (await fetch('https://api.iconify.design/tabler.json?icons=arrow-down,arrows-exchange,rotate,crop,sun,player-play,file-type-pdf')).json();
const tabler = { ...sets.find((s) => s.prefix === 'tabler').icons, ...extra.icons };
const icon = (n, size = 96, colour = '#191919') => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="color:${colour};flex:none">${(tabler[n] ?? (console.log('no icon', n), { body: '' })).body}</svg>`;
const data = (f) => `data:image/${/png$/.test(f) ? 'png' : 'jpeg'};base64,${fs.readFileSync(f).toString('base64')}`;
const photo = (n) => data(`public/paper-kit/photos/${n}.jpg`);
const made = (part) => {
  const f = fs.readdirSync('desk-proof-out').find((x) => x.startsWith('desktop-' + part) && /\.(png|jpe?g)$/.test(x) && x !== `desktop-${part}.png`);
  return f ? data(path.join('desk-proof-out', f)) : (console.log('no output for', part), '');
};
const P = (n) => data(`papers-proof2-out/${n}.png`);
const img = (src, css) => `<img src="${src}" style="position:absolute;${css}">`;
const sheet = (src, w, x, y, rot = 0) => `<div class="paper" style="width:${w}px;height:${Math.round(w * 1.414)}px;left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><img src="${src}" style="width:100%;display:block"></div>`;
const at = (x, y, body, css = '') => `<div style="position:absolute;left:${x}px;top:${y}px;${css}">${body}</div>`;
const chip = (t, bg = '#fff') => `<span class="chip" style="background:${bg}">${t}</span>`;
const round = (n, size = 150, bg = '#fadd7c') => `<div class="round" style="width:${size}px;height:${size}px;background:${bg}">${icon(n, size * 0.58)}</div>`;
const big = (t, size, css = '') => `<div style="font:900 ${size}px/0.95 Archivo;letter-spacing:-0.05em;white-space:nowrap;${css}">${t}</div>`;
const sign = data('test-fixtures/sample-signature.png');
const stamp = data('test-fixtures/sample-stamp.png');
const row = (a, b, on) => `<div class="row"${on ? ' style="font-weight:800"' : ''}><span>${a}</span><span>${b}</span></div>`;
const clock = (h, m, x, y, s, name) => at(x, y, `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><circle cx="50" cy="50" r="47" fill="#fffdf7" stroke="#191919" stroke-width="3.5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 9v7" stroke="#191919" stroke-width="2.6" transform="rotate(${i * 30} 50 50)"/>`).join('')}<path d="M50 50V27" stroke="#191919" stroke-width="5.5" stroke-linecap="round" transform="rotate(${h * 30 + m / 2} 50 50)"/><path d="M50 50V16" stroke="#b53700" stroke-width="3.6" stroke-linecap="round" transform="rotate(${m * 6} 50 50)"/><circle cx="50" cy="50" r="4" fill="#191919"/></svg><div style="text-align:center;font:800 34px Archivo;margin-top:8px">${name}</div>`);

const Y = '#fadd7c', C = '#fa9387', V = '#c9bcf5', B = '#8196f5', O = '#fab775', S = '#f6efe0';
const ART = {
  'signature-stamp': [Y, at(50, 120, `<div class="card" style="width:540px;height:560px"></div>`) + img(sign, 'left:100px;top:210px;width:350px') + img(stamp, 'left:270px;top:350px;width:280px;transform:rotate(-9deg)')],
  'quote-margin': [Y, at(56, 110, `<div class="card" style="width:528px;padding:44px 40px">${row('Your cost', '$4,800')}${row('Margin', '$1,200')}<div style="border-top:4px solid #191919;margin:18px 0 22px"></div><div style="font:700 28px 'Albert Sans'">You quote</div>${big('$6,000', 128)}</div>`)],
  'deposit-balance': [C, at(56, 120, `<div class="card" style="width:528px;padding:44px 40px">${big('30%', 190)}<div style="font:700 34px 'Albert Sans';margin:8px 0 30px">now, to confirm</div><div style="height:70px;border:4px solid #191919;border-radius:10px;overflow:hidden;background:#fffdf7"><div style="width:30%;height:100%;background:#fadd7c;border-right:4px solid #191919"></div></div><div style="font:700 34px 'Albert Sans';margin-top:26px;text-align:right">70% later</div></div>`)],
  currency: [O, at(60, 90, big('$', 330)) + at(290, 120, big('&euro;', 210)) + at(440, 230, big('&pound;', 210)) + at(265, 400, icon('arrow-down', 120)) + at(54, 540, `<div class="card" style="width:532px;padding:34px;text-align:center">${big('TSh KSh', 98)}</div>`)],
  'rates-change': [B, at(56, 150, `<div class="card" style="width:528px;height:500px"></div>`) + [120, 170, 235, 320].map((h, i) => at(104 + i * 112, 610 - h, '', `width:84px;height:${h}px;background:${i === 3 ? '#fadd7c' : '#8196f5'};border:4px solid #191919;border-radius:8px 8px 0 0`)).join('') + at(90, 190, icon('trending-up', 170))],
  'pdf-to-excel': [Y, sheet(P('invoice-ledger'), 330, 40, 80, -5) + at(250, 390, `<div class="card" style="width:350px;height:330px;padding:0;overflow:hidden">${Array.from({ length: 6 }, (_, r) => `<div style="display:grid;grid-template-columns:1.6fr 1fr 1fr;height:55px;border-bottom:2px solid #cfc9bf;background:${r ? '#fffdf7' : '#fadd7c'};font:700 22px/53px 'IBM Plex Mono'">${['Season High Low', 'Tent 640 480', 'Suite 820 610', 'Family 990 740', 'Child 320 240', 'Guide 90 90'][r].split(' ').map((c) => `<span style="padding-left:14px;border-right:2px solid #cfc9bf">${c}</span>`).join('')}</div>`).join('')}</div>`)],
  'world-clock': [C, clock(9, 0, 40, 100, 330, 'Arusha') + clock(1, 0, 290, 400, 300, 'New York')],
  'nights-and-ages': [V, Array.from({ length: 6 }, (_, i) => at(60 + (i % 3) * 185, 90 + Math.floor(i / 3) * 185, round('moon', 150, i === 5 ? Y : '#fffdf7'))).join('') + at(56, 490, `<div class="card" style="width:528px;padding:26px 36px">${big('6 nights', 104)}</div>`)],
  'guest-units': [O, at(50, 110, `<div class="card" style="width:540px;padding:34px 40px">${big('100 km', 118)}</div>`) + at(270, 335, icon('arrows-exchange', 110)) + at(50, 490, `<div class="card" style="width:540px;padding:34px 40px;background:#fadd7c">${big('62 miles', 100)}</div>`)],
  'room-card': [C, img(made('room-card'), 'left:110px;top:70px;width:420px;border:4px solid #191919;border-radius:8px;box-shadow:10px 10px 0 #191919;transform:rotate(-3deg)')],
  'pickup-sign': [B, img(made('pickup-sign'), 'left:30px;top:190px;width:580px;border:4px solid #191919;border-radius:8px;box-shadow:10px 10px 0 #191919;transform:rotate(-4deg)')],
  'wifi-qr': [V, at(80, 90, `<div class="card" style="width:480px;padding:36px;text-align:center"><div style="display:flex;justify-content:center;align-items:center;gap:18px;font:800 46px Archivo">${icon('wifi', 70)} Guest Wi-Fi</div><img src="${made('wifi-qr')}" style="width:400px;margin-top:16px"></div>`)],
  'review-qr': [Y, img(made('review-qr'), 'left:110px;top:70px;width:420px;border:4px solid #191919;border-radius:8px;box-shadow:10px 10px 0 #191919;transform:rotate(3deg)')],
  'factsheet-qr': [O, img(made('factsheet-qr'), 'left:110px;top:70px;width:420px;border:4px solid #191919;border-radius:8px;box-shadow:10px 10px 0 #191919;transform:rotate(-3deg)')],
  'contact-qr': [B, at(80, 90, `<div class="card" style="width:480px;padding:36px;text-align:center"><div style="font:800 46px Archivo">Save my number</div><img src="${made('contact-qr')}" style="width:400px;margin-top:16px"></div>`)],
  'business-kit': [V, sheet(P('invoice-headline'), 330, 30, 60, -7) + sheet(P('guest-voucher-headline'), 330, 260, 90, 5) + at(90, 440, `<div class="card" style="width:460px;height:270px;background:#191919;color:#fff;padding:40px">${big('Sample', 66)}${big('Safaris', 66)}<div style="font:500 26px 'Albert Sans';margin-top:34px">Arusha, Tanzania</div></div>`)],
  'digital-card': [Y, 'CARD'],
  poster: [C, at(70, 60, `<div class="card" style="width:500px;height:680px;padding:0;overflow:hidden;background:#fadd7c"><div style="padding:32px 32px 24px">${big('The herds', 86)}${big('are here', 86)}</div><img src="${photo('wildebeest')}" style="width:100%;height:432px;object-fit:cover;display:block"></div>`, 'transform:rotate(-2deg)')],
  'whatsapp-messages': [B, at(44, 110, `<div class="bubble">Your booking is confirmed. We look forward to welcoming you.</div>`) + at(120, 350, `<div class="bubble" style="background:#fadd7c">Your guide tomorrow is at the gate at 6:30.</div>`) + at(44, 560, `<div class="bubble">How was your safari?</div>`)],
  'email-signature': [O, at(40, 220, `<div class="card" style="width:560px;padding:34px;display:flex;gap:26px;align-items:center"><img src="${photo('guide')}" style="width:170px;height:170px;object-fit:cover;object-position:60% 20%;border-radius:50%;border:4px solid #191919"><div>${big('Your Name', 48)}<div style="font:700 27px 'Albert Sans';margin:12px 0 4px">Safari guide</div><div style="font:500 24px/1.45 'Albert Sans'">Sample Safaris<br>+255 000 000 000</div></div></div>`)],
  'social-sizes': [V, img(photo('elephants'), 'left:40px;top:80px;width:270px;height:480px;object-fit:cover;object-position:75% 50%;border:4px solid #191919;border-radius:10px') + img(photo('elephants'), 'left:340px;top:80px;width:260px;height:260px;object-fit:cover;object-position:60% 50%;border:4px solid #191919;border-radius:10px') + img(photo('elephants'), 'left:340px;top:370px;width:260px;height:190px;object-fit:cover;border:4px solid #191919;border-radius:10px') + img(photo('elephants'), 'left:40px;top:590px;width:560px;height:150px;object-fit:cover;border:4px solid #191919;border-radius:10px')],
  'email-designer': [Y, at(80, 60, `<div class="card" style="width:480px;height:680px;padding:0;overflow:hidden"><img src="${photo('dhow')}" style="width:100%;height:250px;object-fit:cover;display:block;border-bottom:4px solid #191919"><div style="padding:32px">${big('New season,', 60)}${big('new rates', 60)}<div class="lines"><i></i><i></i><i style="width:60%"></i></div><span class="chip" style="background:#191919;color:#fff;margin-top:28px;display:inline-block">See the rates</span></div></div>`)],
  'flip-book': [C, at(30, 210, `<div style="display:flex;filter:drop-shadow(10px 12px 0 #191919)"><div class="leaf" style="transform:skewY(5deg)"><img src="${photo('camp')}"></div><div class="leaf" style="transform:skewY(-5deg)"><div style="padding:34px 28px">${big('Our camps', 42)}<div class="lines"><i></i><i></i><i></i><i style="width:55%"></i></div></div></div></div>`)],
  'whatsapp-link': [Y, at(170, 60, `<div class="phone"><div style="height:100%;display:grid;place-items:center;align-content:center;gap:24px;background:#fffdf7">${icon('brand-whatsapp', 190)}<span class="chip" style="background:#fadd7c">Chat with us</span></div></div>`)],
  'card-scanner': [B, img(data('test-fixtures/sample-card.png'), 'left:70px;top:250px;width:500px;border:3px solid #191919;border-radius:8px;transform:rotate(-3deg)') + [[30, 190, '9px 0 0 9px'], [540, 190, '9px 9px 0 0'], [30, 560, '0 0 9px 9px'], [540, 560, '0 9px 9px 0']].map(([x, y, w]) => at(x, y, '', `width:70px;height:70px;border:solid #fadd7c;border-width:${w}`)).join('')],
  'sign-pdf': [V, sheet(P('invoice-note'), 420, 110, 60, -3) + at(250, 520, `<div class="card" style="width:330px;height:170px;padding:16px"><img src="${sign}" style="width:260px"></div>`)],
  'merge-pdf': [B, sheet(P('guest-voucher-ticket'), 300, 30, 130, -14) + sheet(P('itinerary-plain'), 300, 310, 130, 14) + sheet(P('invoice-headline'), 320, 160, 90) + at(245, 600, round('plus', 150))],
  'compress-pdf': [O, sheet(P('itinerary-headline'), 400, 40, 60, -3) + sheet(P('itinerary-headline'), 180, 410, 480, 4) + at(300, 580, icon('arrow-right', 100))],
  editor: [Y, sheet(P('templates-plain'), 440, 100, 60) + at(60, 330, `<div class="card" style="width:500px;padding:24px 28px;font:800 44px Archivo;display:flex;align-items:center;gap:10px">Anna Mueller<span style="width:5px;height:54px;background:#b53700"></span></div>`)],
  'split-pdf': [C, `<div style="position:absolute;inset:0;clip-path:polygon(0 0,100% 0,100% 44%,0 56%)">${sheet(P('itinerary-note'), 420, 95, 40, -2)}</div><div style="position:absolute;inset:0;transform:translate(26px,64px) rotate(3deg);clip-path:polygon(0 56%,100% 44%,100% 100%,0 100%)">${sheet(P('itinerary-note'), 420, 95, 40, -2)}</div>` + at(30, 360, round('cut', 140))],
  'pdf-watermark': [V, sheet(P('pay-card-ledger'), 440, 100, 70) + at(70, 330, `<div style="font:900 118px/1 Archivo;letter-spacing:-.02em;color:#b53700;border:10px solid #b53700;padding:12px 26px;border-radius:12px">DRAFT</div>`, 'transform:rotate(-16deg)')],
  'protect-pdf': [B, sheet(P('invoice-spine'), 420, 110, 60, 3) + at(210, 420, round('lock', 220))],
  'convert-to-pdf': [O, img(photo('beach'), 'left:40px;top:80px;width:330px;height:240px;object-fit:cover;border:12px solid #fff;outline:4px solid #191919;transform:rotate(-7deg)') + img(photo('road'), 'left:280px;top:210px;width:320px;height:240px;object-fit:cover;border:12px solid #fff;outline:4px solid #191919;transform:rotate(6deg)') + at(180, 470, `<div class="card" style="width:280px;height:270px;display:grid;place-items:center;align-content:center;padding:0">${icon('file-type-pdf', 210)}</div>`)],
  'image-to-text': [Y, at(60, 90, `<div class="card" style="width:520px;height:260px;background:#6d4c23;color:#fff8ef;display:grid;place-items:center;font:800 62px/1.05 Archivo;text-align:center">Gate opens<br>at 6 am</div>`, 'transform:rotate(-3deg)') + at(260, 385, icon('arrow-down', 110)) + at(60, 520, `<div class="card" style="width:520px;padding:32px;font:500 40px/1.3 'IBM Plex Mono'">Gate opens<br>at 6 am</div>`)],
  'zip-files': [V, sheet(P('invoice-plain'), 260, 60, 90, -9) + sheet(P('guest-voucher-lodge'), 260, 310, 80, 8) + at(120, 370, `<div class="card" style="width:400px;height:340px;background:#fadd7c;display:grid;place-items:center">${icon('file-zip', 240)}</div>`)],
  'clean-list': [B, at(60, 90, `<div class="card" style="width:520px;padding:38px;font:500 33px/1.95 'IBM Plex Mono'">anna@mail.com<br><s style="color:#8d8578">Anna@mail.com</s><br>ben@mail.com<br>chris@mail.com<br><s style="color:#8d8578">ben@mail.com</s><br>dora@mail.com</div>`) + at(430, 560, round('check', 160))],
  compress: [O, img(photo('savanna'), 'left:40px;top:90px;width:560px;height:390px;object-fit:cover;border:4px solid #191919;border-radius:10px') + img(photo('savanna'), 'left:390px;top:540px;width:210px;height:150px;object-fit:cover;border:4px solid #191919;border-radius:8px') + at(230, 550, icon('arrow-right', 130))],
  'cut-out': ['repeating-conic-gradient(#ffffff 0 25%,#ded6c4 0 50%) 50%/64px 64px', 'CUTOUT'],
  'convert-to-jpg': [C, img(photo('dhow'), 'left:60px;top:140px;width:520px;height:400px;object-fit:cover;border:4px solid #191919;border-radius:10px') + at(110, 580, chip('HEIC') + ' ' + icon('arrow-right', 60) + ' ' + chip('JPG', Y), 'display:flex;align-items:center;gap:20px')],
  'image-editor': [V, img(photo('camp'), 'left:40px;top:120px;width:560px;height:470px;object-fit:cover;border-radius:6px;opacity:.5') + `<div style="position:absolute;left:130px;top:190px;width:380px;height:320px;overflow:hidden;outline:6px solid #191919"><img src="${photo('camp')}" style="position:absolute;left:-90px;top:-70px;width:560px;height:470px;object-fit:cover"></div>` + [[118, 178], [498, 178], [118, 498], [498, 498]].map(([x, y]) => at(x, y, '', 'width:26px;height:26px;background:#fadd7c;border:4px solid #191919')).join('') + at(80, 640, ['crop', 'rotate', 'sun', 'typography'].map((n) => round(n, 100, '#fffdf7')).join(''), 'display:flex;gap:26px')],
  watermark: [Y, img(photo('elephants'), 'left:40px;top:120px;width:560px;height:480px;object-fit:cover;object-position:80% 50%;border:4px solid #191919;border-radius:10px') + img(stamp, 'left:420px;top:430px;width:170px;background:#fff;border-radius:50%;padding:8px')],
  'photo-location': [B, img(photo('road'), 'left:40px;top:130px;width:560px;height:470px;object-fit:cover;border:4px solid #191919;border-radius:10px') + at(210, 260, round('map-pin-off', 220))],
  'video-compress': [C, img(photo('wildebeest'), 'left:30px;top:130px;width:580px;height:380px;object-fit:cover;border:4px solid #191919;border-radius:10px') + at(230, 230, round('player-play', 180)) + at(230, 560, icon('arrow-down', 80) + icon('brand-whatsapp', 110), 'display:flex;align-items:center;gap:14px')]
};
const slug = (p) => (p === 'image-generic/editor' ? 'image-editor' : p === 'video/compress' ? 'video-compress' : p.split('/')[1]);
const CSS = `@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@700;800;900&family=Albert+Sans:wght@500;700&family=IBM+Plex+Mono:wght@500;700&display=swap');*{box-sizing:border-box;margin:0}body{width:640px;height:800px;overflow:hidden;position:relative;color:#191919;font-family:'Albert Sans'}svg{display:block}
.paper{position:absolute;overflow:hidden;border:4px solid #191919;border-radius:6px;background:#fff;box-shadow:9px 9px 0 #191919}.card{border:4px solid #191919;border-radius:14px;background:#fffdf7;box-shadow:10px 10px 0 #191919}.chip{padding:13px 26px;border:4px solid #191919;border-radius:10px;font:800 36px Archivo}.round{display:grid;place-items:center;border:4px solid #191919;border-radius:50%;box-shadow:6px 6px 0 #191919}
.row{display:flex;justify-content:space-between;font:700 34px/1.9 'Albert Sans'}.bubble{width:470px;padding:30px 34px;border:4px solid #191919;border-radius:30px 30px 30px 6px;background:#fffdf7;font:700 36px/1.3 'Albert Sans';box-shadow:8px 8px 0 #191919}.lines i{display:block;height:14px;margin-top:18px;border-radius:7px;background:#cfc6b4}.leaf{width:290px;height:390px;background:#fffdf7;border:4px solid #191919;overflow:hidden}.leaf img{width:100%;height:100%;object-fit:cover}.phone{width:310px;height:660px;padding:12px;border-radius:44px;background:#191919}.phone>*{border-radius:33px;overflow:hidden}`;
const b = await chromium.launch();
const only = process.env.ONLY?.split(',');
const p = await (await b.newContext({ viewport: { width: 640, height: 800 } })).newPage();
let n = 0;
for (const t of useful.tools.filter((x) => !['desk/invoice', 'desk/guest-voucher', 'desk/itinerary', 'desk/rooming-list', 'desk/templates', 'desk/pay-card'].includes(x.path))) {
  const s = slug(t.path);
  if (only && !only.includes(s)) continue;
  if (!ART[s]) {
    console.log('NO PICTURE for', t.path);
    process.exitCode = 1;
    continue;
  }
  let [ground, body] = ART[s];
  if (body === 'CARD') {
    const q = await (await b.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.4 })).newPage();
    await q.addInitScript((d) => localStorage.setItem('desk.digital-card', JSON.stringify(d)), { theme: 'savanna', name: 'Your Name', role: 'Safari guide', company: 'Sample Safaris', phone: '+255 000 000 000', whatsapp: '+255 000 000 001', email: 'hello@example.com', website: 'example.com', address: 'Arusha', instagram: 'example' });
    await q.goto(BASE + '/desk/digital-card', { waitUntil: 'networkidle' });
    await q.waitForTimeout(2500);
    body = img('data:image/png;base64,' + (await q.locator('.dc-phone').screenshot()).toString('base64'), 'left:150px;top:36px;height:728px;transform:rotate(3deg)');
    await q.context().close();
  }
  if (body === 'CUTOUT') {
    const q = await (await b.newContext({ viewport: { width: 1200, height: 900 }, acceptDownloads: true })).newPage();
    await q.goto((process.env.CUT || BASE) + '/desk/cut-out', { waitUntil: 'networkidle' });
    await q.locator('.desk-drop input[type=file]').setInputFiles('public/paper-kit/photos/guide.jpg');
    await q.locator('img.desk-preview').waitFor({ timeout: 90000 });
    const [d] = await Promise.all([q.waitForEvent('download'), q.getByRole('button', { name: 'Download PNG' }).click()]);
    await d.saveAs('desk-proof-out/guide-cut.png');
    body = img(data('desk-proof-out/guide-cut.png'), 'left:-30px;top:60px;width:700px');
    await q.context().close();
  }
  await p.setContent(`<style>${CSS}</style><body style="background:${ground}">${body}</body>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${OUT}/${s}.jpg`, type: 'jpeg', quality: 82 });
  n++;
}
await b.close();
// The ground of each picture, so a wide tile can carry on the same colour at its sides.
fs.writeFileSync('src/config/tiles.json', JSON.stringify(Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, v[0]])), null, 1) + '\n');
console.log(n, 'pictures');
