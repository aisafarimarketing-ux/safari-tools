import QRCode from 'qrcode';
import { getIcon } from '@iconify/react';

// A digital business card: one small web page with a photo, contact buttons and "swipe to save".
// The preview and the download come from the same function, so they cannot differ.
export type CardDoc = {
  theme: string;
  name: string;
  role: string;
  company: string;
  phone: string;
  whatsapp: string;
  hello: string;
  email: string;
  website: string;
  address: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  address2: string; // the web address the card will live at, when the person knows it
  photo: string;
  logo: string;
};
// ground, words, soft words, accent (a fill), words on the accent, page behind the card. Contrast is checked in cards.test.ts.
export type Theme = { id: string; name: string; tier: 'free' | 'pro'; c: [string, string, string, string, string, string] };
export const THEMES: Theme[] = [
  { id: 'paper', name: 'Paper', tier: 'free', c: ['#fffdf7', '#191919', '#5c5347', '#191919', '#ffffff', '#ece4d3'] },
  { id: 'savanna', name: 'Savanna night', tier: 'pro', c: ['#241a12', '#fffdf6', '#cdbba2', '#f2ba5e', '#241a12', '#3a2a1c'] },
  { id: 'sand', name: 'Sand', tier: 'pro', c: ['#f1e6d0', '#2a2015', '#66563f', '#8a4312', '#ffffff', '#ddcba9'] },
  { id: 'terracotta', name: 'Terracotta', tier: 'pro', c: ['#93391d', '#fff8ef', '#ffe0cf', '#ffd98a', '#4a1a0b', '#6e2811'] },
  { id: 'lake', name: 'Lake', tier: 'pro', c: ['#173a5e', '#ffffff', '#c9dcf0', '#ffd27a', '#173a5e', '#0f2842'] },
  { id: 'dusk', name: 'Dusk', tier: 'pro', c: ['#4b2442', '#fff7fb', '#ecc9de', '#fbb584', '#3a1a33', '#341830'] }
];
export const themeOf = (id: string) => THEMES.find((t) => t.id === id) ?? THEMES[0];
export const SAMPLE_PHOTO = '/paper-kit/photos/guide.jpg';
export const blankCard = (): CardDoc => ({ theme: 'paper', name: '', role: '', company: '', phone: '', whatsapp: '', hello: '', email: '', website: '', address: '', linkedin: '', instagram: '', facebook: '', address2: '', photo: '', logo: '' });
export const sampleCard = (): CardDoc => ({ ...blankCard(), name: 'Your Name', role: 'Safari guide', company: 'Sample Safaris', phone: '+255 000 000 000', whatsapp: '+255 000 000 000', email: 'hello@example.com', website: 'example.com', address: 'Arusha, Tanzania', instagram: 'example', photo: SAMPLE_PHOTO });

const html = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const digits = (s: string) => s.replace(/\D/g, '');
// Only real web links get through: "javascript:" and friends become nothing.
export function webLink(v: string, home = ''): string {
  const s = v.trim();
  if (!s) return '';
  const full = /^https?:\/\//i.test(s) ? s : home && !/[./]/.test(s.replace(/^@/, '')) ? home + encodeURIComponent(s.replace(/^@/, '')) : home && !/\.[a-z]{2,}\//i.test(s) && !/^www\./i.test(s) ? home + encodeURIComponent(s.replace(/^@/, '')) : `https://${s}`;
  try {
    const u = new URL(full);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : '';
  } catch {
    return '';
  }
}
export const links = (d: CardDoc) =>
  [
    ['Call', 'tabler:phone', digits(d.phone).length > 5 ? `tel:+${digits(d.phone)}` : ''],
    ['WhatsApp', 'tabler:brand-whatsapp', digits(d.whatsapp).length > 5 ? `https://wa.me/${digits(d.whatsapp)}${d.hello.trim() ? `?text=${encodeURIComponent(d.hello.trim())}` : ''}` : ''],
    ['Email', 'tabler:mail', /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(d.email.trim()) ? `mailto:${d.email.trim()}` : ''],
    ['Website', 'tabler:world', webLink(d.website)],
    ['Directions', 'tabler:map-pin', d.address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.address.trim())}` : ''],
    ['LinkedIn', 'tabler:brand-linkedin', webLink(d.linkedin, 'https://www.linkedin.com/in/')],
    ['Instagram', 'tabler:brand-instagram', webLink(d.instagram, 'https://www.instagram.com/')],
    ['Facebook', 'tabler:brand-facebook', webLink(d.facebook, 'https://www.facebook.com/')]
  ].filter((x) => x[2]) as [string, string, string][];

const esc = (s: string) => s.trim().replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
const fold = (l: string) => l.replace(/(.{74})(?=.)/gu, '$1\r\n ');
export function vcf(d: CardDoc, photo = ''): string {
  const [first = '', ...rest] = d.name.trim().split(/\s+/);
  const l = Object.fromEntries(links(d).map(([k, , h]) => [k, h]));
  return (
    [
      'BEGIN:VCARD', 'VERSION:3.0', `N:${esc(rest.join(' '))};${esc(first)};;;`, `FN:${esc(d.name || d.company)}`,
      d.company.trim() && `ORG:${esc(d.company)}`, d.role.trim() && `TITLE:${esc(d.role)}`,
      l.Call && `TEL;TYPE=CELL,VOICE:+${digits(d.phone)}`,
      l.WhatsApp && digits(d.whatsapp) !== digits(d.phone) && `TEL;TYPE=CELL:+${digits(d.whatsapp)}`,
      l.Email && `EMAIL;TYPE=INTERNET,WORK:${d.email.trim()}`, l.Website && `URL:${l.Website}`,
      d.address.trim() && `ADR;TYPE=WORK:;;${esc(d.address)};;;;`,
      ...['LinkedIn', 'Instagram', 'Facebook'].map((k) => l[k] && `X-SOCIALPROFILE;TYPE=${k.toLowerCase()}:${l[k]}`),
      photo && `PHOTO;ENCODING=b;TYPE=JPEG:${photo.split(',')[1]}`, 'END:VCARD'
    ]
      .filter(Boolean)
      .map((x) => fold(x as string))
      .join('\r\n') + '\r\n'
  );
}

const icon = (name: string) => {
  const i = getIcon(name);
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${i?.body ?? ''}</svg>`;
};
let fonts: Promise<string> | null = null; // the letters travel inside the page, so it looks the same on any host
const letters = () =>
  (fonts ??= Promise.all(
    [['Card Serif', 400, 'dmserif-400'], ['Card Sans', 400, 'albert-400'], ['Card Sans', 700, 'albert-700']].map(async ([family, weight, file]) => {
      const b = await (await fetch(`/paper-kit/fonts/${file}.ttf`)).arrayBuffer();
      let s = '';
      new Uint8Array(b).forEach((x) => (s += String.fromCharCode(x)));
      return `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(data:font/ttf;base64,${btoa(s)})}`;
    })
  )
    .then((x) => x.join(''))
    .catch(() => ((fonts = null), '')));

type Files = { photo: string; share: string; vcf: string };
export async function cardHtml(d: CardDoc, files: Files): Promise<string> {
  const t = themeOf(d.theme);
  const [ground, ink, soft, accent, onAccent, page] = t.c;
  const name = html(d.name.trim() || d.company.trim() || 'Your Name');
  const live = webLink(d.address2);
  const base = live && !live.endsWith('/') ? live + '/' : live;
  // The code holds the contact itself, without the photo, so it works from paper and before the card is online.
  const qr = await QRCode.toDataURL(live || vcf({ ...d, address: '', linkedin: '', instagram: '', facebook: '' }), { width: 480, margin: 1, errorCorrectionLevel: 'L' });
  const line = [d.role, d.company].map((s) => s.trim()).filter(Boolean).join(', ');
  const tags = `<meta property="og:type" content="profile"><meta property="og:title" content="${name}"><meta property="og:description" content="${html(line)}"><meta name="description" content="${html(`${d.name.trim()}, ${line}`)}">${live ? `<link rel="canonical" href="${html(live)}"><meta property="og:url" content="${html(live)}">` : ''}<meta property="og:image" content="${html(base + files.share)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${name}${d.company.trim() && d.name.trim() ? `, ${html(d.company.trim())}` : ''}</title>${tags}<meta name="theme-color" content="${ground}">
<style>${await letters()}
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-text-size-adjust:100%}
body{min-height:100dvh;background:${page};color:${ink};font:400 17px/1.4 "Card Sans",system-ui,sans-serif;display:grid;place-items:center}
main{width:100%;max-width:480px;height:100dvh;min-height:600px;display:flex;flex-direction:column;background:${ground};overflow:hidden}
.photo{flex:1;min-height:180px;position:relative;border-bottom:4px solid ${accent}}.photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 28%}
.who{padding:18px 20px 0;text-align:center}h1{font:400 clamp(30px,9vw,42px)/1.04 "Card Serif",Georgia,serif;letter-spacing:-.01em;overflow-wrap:anywhere}
.role{margin-top:6px;font-weight:700}.firm{color:${soft}}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;padding:15px 14px 0}
nav a{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;border:1.5px solid ${soft};color:${ink};transition:transform .15s,background .15s,color .15s}
nav a:hover{background:${accent};color:${onAccent};border-color:${accent}}nav a:active{transform:scale(.94)}svg{width:24px;height:24px;display:block}
.end{display:grid;grid-template-columns:minmax(0,1fr) 104px;gap:14px;align-items:center;padding:16px 18px calc(18px + env(safe-area-inset-bottom))}
.swipe{position:relative;height:58px;border-radius:29px;border:1.5px solid ${soft};touch-action:pan-y;user-select:none;cursor:pointer}
.swipe b{position:absolute;inset:0 10px 0 58px;display:grid;place-items:center;font-size:16px;line-height:1.15;text-align:center}
.knob{position:absolute;left:4px;top:3.5px;width:48px;height:48px;border-radius:50%;background:${accent};color:${onAccent};display:grid;place-items:center;transition:left .3s cubic-bezier(.2,.8,.2,1)}
.drag .knob{transition:none}.share{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;height:48px;margin-top:8px;border:0;background:none;color:${ink};font:700 16px "Card Sans",system-ui,sans-serif;cursor:pointer}
.qr{display:block;width:104px;height:104px;padding:5px;background:#fff;border-radius:8px}
:focus-visible{outline:3px solid ${accent};outline-offset:3px}
.made{padding:0 0 12px;margin-top:-6px;text-align:center;font-size:13px}.made a{color:${soft}}
@media(max-width:350px),(max-height:600px){main{min-height:500px}.photo{min-height:130px}nav{gap:7px;padding-top:11px}nav a{width:42px;height:42px}.who{padding-top:12px}.end{grid-template-columns:minmax(0,1fr) 88px;padding-top:11px}.qr{width:88px;height:88px}.share{margin-top:2px}}
@media(min-width:520px){main{height:min(100dvh - 48px,860px);border-radius:26px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body><main>
<div class="photo"><img src="${files.photo}" alt="${name}"></div>
<div class="who"><h1>${name}</h1>${d.role.trim() ? `<p class="role">${html(d.role.trim())}</p>` : ''}${d.company.trim() && d.name.trim() ? `<p class="firm">${html(d.company.trim())}</p>` : ''}</div>
<nav aria-label="Contact">${links(d).map(([k, i, h]) => `<a href="${html(h)}" aria-label="${k}"${/^http/.test(h) ? ' target="_blank" rel="noopener"' : ''}>${icon(i)}</a>`).join('')}</nav>
<div class="end"><div><div class="swipe" id="swipe" role="button" tabindex="0" aria-label="Save my contact"><b id="say">Swipe to save</b><span class="knob" id="knob">${icon('tabler:arrow-right')}</span></div>
<button class="share" id="share" type="button">${icon('tabler:share')} Share this card</button></div><img class="qr" src="${qr}" alt="Code to scan"></div>
${t.tier === 'free' ? '<p class="made"><a href="https://safaritechlab.com/tools">Made free at safaritechlab.com</a></p>' : ''}
</main><script>
(()=>{const s=document.getElementById('swipe'),k=document.getElementById('knob'),t=document.getElementById('say'),h=document.getElementById('share');let x0=0,on=false,done=false;
const max=()=>s.clientWidth-k.offsetWidth-8;
const save=()=>{if(done)return;done=true;k.style.left=max()+4+'px';t.textContent='Opening your contacts';location.href=${JSON.stringify(files.vcf)};setTimeout(()=>{done=false;k.style.left='';t.textContent='Swipe to save'},2600)};
k.addEventListener('pointerdown',e=>{on=true;x0=e.clientX;s.classList.add('drag');k.setPointerCapture(e.pointerId)});
k.addEventListener('pointermove',e=>{if(!on)return;const x=Math.max(0,Math.min(max(),e.clientX-x0));k.style.left=4+x+'px';if(x>max()*.82){on=false;s.classList.remove('drag');save()}});
const up=()=>{if(!on)return;on=false;s.classList.remove('drag');k.style.left=''};k.addEventListener('pointerup',up);k.addEventListener('pointercancel',up);
s.addEventListener('click',save);s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();save()}});
h.addEventListener('click',async()=>{const u=location.href.split('#')[0];try{if(navigator.share)await navigator.share({title:document.title,url:u});else{await navigator.clipboard.writeText(u);h.lastChild.textContent=' Link copied'}}catch(e){}})})();
</script></body></html>`;
}

// A photo cut to a shape, as a JPEG small enough to open fast on a phone.
export async function shaped(src: string, w: number, h: number, focus = 0.28): Promise<string> {
  const i = new Image();
  i.src = src;
  await i.decode();
  const s = Math.max(w / i.naturalWidth, h / i.naturalHeight);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d')!.drawImage(i, (w - i.naturalWidth * s) / 2, (h - i.naturalHeight * s) * focus, i.naturalWidth * s, i.naturalHeight * s);
  return c.toDataURL('image/jpeg', 0.84);
}

const HOW = `YOUR DIGITAL CARD

What is in this folder
  index.html    the card itself
  photo.jpg     your photo
  share.jpg     the picture WhatsApp shows when you send the link
  contact.vcf   what a phone saves when someone swipes

Put it online yourself
  1. Send this whole folder to the person who looks after your website.
  2. Ask them to put it at an address such as yourwebsite.com/card/
  3. Open that address on your phone and swipe. Your contact should open.
  Any web host works. Nothing here needs a database, and nobody can switch it off but you.

Good to know
  Type the web address in the card maker before you download: the code and the WhatsApp picture then use it.
  Changed your number? Make the card again and replace the files. The address stays the same.
  Always share the address with the last slash, for example yourwebsite.com/card/

Rather not do this? We can host it for you: https://safaritechlab.com/enquiry
`;
export async function cardZip(d: CardDoc): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const photo = await shaped(d.photo || SAMPLE_PHOTO, 1080, 1180);
  const bytes = (u: string) => u.split(',')[1];
  const z = new JSZip();
  z.file('index.html', await cardHtml(d, { photo: 'photo.jpg', share: 'share.jpg', vcf: 'contact.vcf' }));
  z.file('photo.jpg', bytes(photo), { base64: true });
  z.file('share.jpg', bytes(await shaped(d.photo || SAMPLE_PHOTO, 1200, 630)), { base64: true });
  z.file('contact.vcf', vcf(d, await shaped(d.photo || SAMPLE_PHOTO, 240, 240, 0.2)));
  z.file('READ-ME-FIRST.txt', HOW.replace(/\n/g, '\r\n'));
  return z.generateAsync({ type: 'blob' });
}
