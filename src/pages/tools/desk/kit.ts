import QRCode from 'qrcode';
import JSZip from 'jszip';
import templates from '../../../config/templates.json';
import { Company, Style, contactLines, styleOf } from '../../../lib/company';
import { canvasBlob } from './ui';
import { vcard, whatsappLink } from './service';
import { signatureHtml } from './people';
import { isHeading } from './docx';
import { sheet } from './pdfdoc';

// One company profile in, a folder of ready business assets out. Each maker is small and reused by the page preview.
const img = (src: string) =>
  new Promise<HTMLImageElement | null>((done) => {
    if (!src) return done(null);
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = () => done(null);
    i.src = src;
  });
const contain = (ctx: CanvasRenderingContext2D, i: HTMLImageElement, x: number, y: number, w: number, h: number) => {
  const s = Math.min(w / i.naturalWidth, h / i.naturalHeight);
  ctx.drawImage(i, x, y, i.naturalWidth * s, i.naturalHeight * s);
  return i.naturalHeight * s;
};
const names = (c: Company) => {
  const [first = '', ...rest] = c.person.trim().split(/\s+/);
  return { first, last: rest.join(' ') };
};
export const cardText = (c: Company) => vcard({ ...names(c), title: c.title, company: c.name, phone: c.phone, whatsapp: c.whatsapp, email: c.email, website: c.website });

// The designed business card (1050 x 600, the 3.5 x 2 inch card at 300 dpi) with a scan-to-save code.
export async function drawCard(canvas: HTMLCanvasElement, c: Company) {
  const style = styleOf(c.style);
  const head = style.serif ? 'Georgia, "Times New Roman", serif' : 'Archivo, Arial, sans-serif';
  const body = '"Albert Sans", Arial, sans-serif';
  await Promise.all([document.fonts.load('800 40px Archivo'), document.fonts.load('500 30px "Albert Sans"')]).catch(() => null);
  canvas.width = 1050;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1050, 600);
  ctx.fillStyle = style.accent;
  ctx.fillRect(0, 0, 1050, 26);
  ctx.textBaseline = 'top';
  let y = 70;
  const logo = await img(c.logo);
  if (logo) y += contain(ctx, logo, 64, y, 300, 110) + 26;
  else {
    ctx.fillStyle = style.accent;
    ctx.font = `800 40px ${head}`;
    ctx.fillText(c.name.slice(0, 30), 64, y);
    y += 70;
  }
  ctx.fillStyle = '#111111';
  ctx.font = `800 52px ${head}`;
  ctx.fillText(c.person.slice(0, 26) || c.name.slice(0, 26), 64, y);
  y += 64;
  ctx.fillStyle = '#4a463f';
  ctx.font = `500 30px ${body}`;
  for (const line of [[c.title, logo ? c.name : ''].filter(Boolean).join(', '), c.phone, c.email, c.website].filter(Boolean).slice(0, 5)) {
    ctx.fillText(line.slice(0, 40), 64, y);
    y += 42;
  }
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, cardText(c), { width: 300, margin: 1, errorCorrectionLevel: 'M' });
  ctx.drawImage(qr, 686, 150, 300, 300);
  ctx.fillStyle = '#4a463f';
  ctx.font = `500 24px ${body}`;
  ctx.textAlign = 'center';
  ctx.fillText('Scan to save my contact', 836, 462);
  ctx.textAlign = 'left';
}

// A square picture for social profiles: the logo on the style colour, or the company's initials.
async function profilePicture(c: Company, style: Style) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext('2d')!;
  const logo = await img(c.logo);
  ctx.fillStyle = logo ? '#ffffff' : style.accent;
  ctx.fillRect(0, 0, 1080, 1080);
  if (logo) {
    const s = Math.min(760 / logo.naturalWidth, 760 / logo.naturalHeight);
    ctx.drawImage(logo, (1080 - logo.naturalWidth * s) / 2, (1080 - logo.naturalHeight * s) / 2, logo.naturalWidth * s, logo.naturalHeight * s);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 420px Archivo, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      c.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join(''),
      540,
      560
    );
  }
  return canvasBlob(canvas, 'image/png');
}

async function header(d: Awaited<ReturnType<typeof sheet>>, c: Company) {
  const h = await d.logo(c.logo || null, 170, 64);
  if (!h) d.text(c.name, d.L, 780, { head: true, size: 20, accent: true });
  contactLines(c).forEach((line, i) => d.text(line, d.R, 790 - i * 13, { size: 9, right: true, soft: true }));
  d.rule(726, 1.5);
  d.y = 696;
}

async function letterhead(c: Company) {
  const d = await sheet(styleOf(c.style));
  await header(d, c);
  d.rule(64);
  d.text([c.name, c.website].filter(Boolean).join('  |  '), d.L, 48, { size: 9, soft: true });
  return d.blob();
}

// Any of the plain-text templates as a designed PDF: tinted paper, a title panel, boxes to write in,
// tick boxes for checklists. "Label: ____" lines become fields, two to a row; "[ ] text" lines become tick boxes.
const FIELD = /^(.{2,70}?):\s*_{3,}\s*$/;
const CHECK = /^\[ \]\s*(.+)$/;
export async function textPdf(text: string, c: Company | null) {
  const d = await sheet(c ? styleOf(c.style) : undefined, true);
  if (c && (c.name || c.logo)) await header(d, c);
  const lines = text.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim());
  const colW = (d.R - d.L - 16) / 2;
  let col = 0; // 0 = next field starts a row, 1 = the left half of the row is taken
  const endRow = () => {
    if (col === 1) d.y -= 46;
    col = 0;
  };
  const room = (need: number) => {
    if (d.y - need < 56) {
      d.newPage();
      col = 0;
    }
  };
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) {
      endRow();
      d.y -= 6;
      return;
    }
    if (i === first) {
      d.box(d.L, d.y - 34, d.R - d.L, 50, 'panel');
      d.text(line.toUpperCase(), (d.L + d.R) / 2, d.y - 16, { head: true, accent: true, size: 17, centre: true });
      d.y -= 62;
      return;
    }
    const field = FIELD.exec(line);
    if (field) {
      const wide = d.width(field[1], 8.5) > colW - 4;
      if (wide) endRow();
      room(46);
      const x = d.L + (col === 1 ? colW + 16 : 0);
      d.text(field[1], x, d.y, { size: 8.5, soft: true });
      d.box(x, d.y - 28, wide ? d.R - d.L : colW, 22, 'field');
      if (wide || col === 1) {
        d.y -= 46;
        col = 0;
      } else col = 1;
      return;
    }
    endRow();
    const check = CHECK.exec(line);
    if (check) {
      const wrapped = d.wrap(check[1], d.R - d.L - 20);
      room(wrapped.length * 14 + 4);
      d.box(d.L, d.y - 2, 10, 10, 'check');
      wrapped.forEach((w, n) => d.text(w, d.L + 20, d.y - n * 14));
      d.y -= wrapped.length * 14 + 4;
      return;
    }
    const head = isHeading(line);
    const size = head ? 12 : 10.5;
    const o = { size, head, accent: head };
    const wrapped = d.wrap(head ? line.charAt(0) + line.slice(1).toLowerCase() : line, d.R - d.L, size, o);
    if (head) {
      d.y -= 8;
      room(60); // a heading never sits alone at the foot of a page
    }
    for (const w of wrapped) {
      room(size + 5);
      d.text(w, d.L, d.y, o);
      d.y -= size + 5;
    }
    if (head) d.y -= 4;
  });
  return d.blob();
}

function formText(id: string) {
  const t = templates.find((x) => x.id === id)!;
  const out = [t.title, ''];
  for (const s of t.sections) {
    out.push(s.heading.toUpperCase());
    if (s.intro) out.push(s.intro);
    for (const item of s.items) out.push(t.kind === 'checklist' ? `[ ] ${item}` : item);
    out.push('');
  }
  return out.join('\n').trimEnd();
}

export const KIT = [
  'Business card picture with a scan-to-save code',
  'Contact file (.vcf) and its QR code',
  'WhatsApp chat QR code',
  'Email signature',
  'Letterhead (PDF)',
  'Guest information form (PDF)',
  'Safari packing list for guests (PDF)',
  'Profile picture for social media'
];

export async function buildKit(c: Company): Promise<Blob> {
  const style = styleOf(c.style);
  const zip = new JSZip();
  const png = async (data: string) => (await fetch(data)).blob();
  const card = document.createElement('canvas');
  await drawCard(card, c);
  zip.file('business-card.png', await canvasBlob(card, 'image/png'));
  zip.file('contact.vcf', cardText(c));
  zip.file('contact-qr.png', await png(await QRCode.toDataURL(cardText(c), { width: 900, margin: 2 })));
  const wa = whatsappLink(c.whatsapp || c.phone, '');
  if (wa) zip.file('whatsapp-qr.png', await png(await QRCode.toDataURL(wa, { width: 900, margin: 2 })));
  zip.file(
    'email-signature.html',
    `<!doctype html><meta charset="utf-8"><title>Email signature</title><body style="margin:24px;font-family:Arial,sans-serif"><p style="color:#4a463f">Select the signature below, copy it, and paste it into your email settings.</p>${signatureHtml({ name: c.person || c.name, title: c.title, company: c.name, phone: c.phone, whatsapp: c.whatsapp, email: c.email, website: c.website, logo: '', colour: style.accent })}</body>`
  );
  zip.file('letterhead.pdf', await letterhead(c));
  const fill = (s: string) => (c.name.trim() ? s.replace(/\[company name\]/gi, c.name.trim()) : s);
  zip.file('guest-information-form.pdf', await textPdf(fill(formText('guest-information')), c));
  zip.file('packing-list-for-guests.pdf', await textPdf(fill(formText('packing-list')), c));
  zip.file('profile-picture.png', await profilePicture(c, style));
  zip.file(
    'READ-ME.txt',
    [
      `Business kit for ${c.name || 'your company'}`,
      '',
      'business-card.png        Print it, or send it on WhatsApp. The code saves you as a contact.',
      'contact.vcf              Open it on a phone to save the contact. contact-qr.png is the same as a code.',
      'whatsapp-qr.png          Guests scan it and a chat with you opens.',
      'email-signature.html     Open it, copy the signature, paste it into Gmail or Outlook settings.',
      'letterhead.pdf           Your headed paper.',
      'guest-information-form.pdf   Send it to guests before the trip.',
      'packing-list-for-guests.pdf  Fill the [blanks], then send it to guests.',
      'profile-picture.png      For WhatsApp Business, Instagram and Facebook.',
      '',
      'Made free at safaritechlab.com. Change anything there and download again.'
    ].join('\r\n')
  );
  return zip.generateAsync({ type: 'blob' });
}

// Shrink an uploaded logo so the whole profile stays small enough to keep in the browser.
export async function logoData(file: File): Promise<string> {
  const i = await img(URL.createObjectURL(file));
  if (!i) throw new Error('This file is not a picture the browser can open.');
  const s = Math.min(1, 600 / Math.max(i.naturalWidth, i.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(i.naturalWidth * s);
  canvas.height = Math.round(i.naturalHeight * s);
  canvas.getContext('2d')!.drawImage(i, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}
