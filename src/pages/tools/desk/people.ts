import { link } from './email';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const digits = (s: string) => s.replace(/[^\d]/g, '');

export type Sig = { name: string; title: string; company: string; phone: string; whatsapp: string; email: string; website: string; logo: string; colour: string };

// An email signature as a small table with inline styles, the only layout Gmail and Outlook both keep.
export function signatureHtml(s: Sig): string {
  const colour = /^#[0-9a-f]{6}$/i.test(s.colour) ? s.colour : '#2b2a27';
  const font = "font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;";
  const line = (label: string, value: string, href: string) =>
    value.trim() ? `<div style="${font}font-size:13px;line-height:19px;color:#4a463f;">${label} ${href ? `<a href="${href}" style="color:#4a463f;text-decoration:none;">${esc(value.trim())}</a>` : esc(value.trim())}</div>` : '';
  const site = s.website.trim() ? link(/^https?:\/\//i.test(s.website.trim()) ? s.website : `https://${s.website.trim()}`) : '';
  const logo = link(s.logo) ? `<td style="padding:0 14px 0 0;vertical-align:top;"><img src="${link(s.logo)}" alt="${esc(s.company)}" height="56" style="display:block;border:0;height:56px;width:auto;"></td>` : '';
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${logo}<td style="padding:0 0 0 14px;border-left:3px solid ${colour};vertical-align:top;"><div style="${font}font-size:16px;line-height:22px;font-weight:bold;color:#111111;">${esc(s.name.trim())}</div>${
    s.title.trim() || s.company.trim() ? `<div style="${font}font-size:13px;line-height:19px;color:#4a463f;">${esc([s.title.trim(), s.company.trim()].filter(Boolean).join(', '))}</div>` : ''
  }<div style="height:6px;line-height:6px;font-size:6px;">&nbsp;</div>${line('Tel', s.phone, digits(s.phone) ? `tel:+${digits(s.phone)}` : '')}${line('WhatsApp', s.whatsapp, digits(s.whatsapp) ? `https://wa.me/${digits(s.whatsapp)}` : '')}${line('', s.email, link(`mailto:${s.email.trim()}`))}${line('', s.website.replace(/^https?:\/\//i, ''), site)}</td></tr></table>`;
}

export type Card = { first: string; last: string; title: string; company: string; phone: string; whatsapp: string; email: string; website: string };

// Sort the lines read off a business card into contact fields. It only guesses: the screen shows every field
// for the person to correct before saving.
// ponytail: plain rules (an @ is an email, the longest digit run is a phone, the first line of two or three
// capitalised words is the name). Logos, stacked layouts and non-Latin cards will need fixing by hand.
export function parseCard(text: string): Card {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 1);
  const email = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/)?.[0] ?? '';
  const phones = [...text.matchAll(/\+?\d[\d\s().-]{7,}\d/g)].map((m) => m[0].trim()).filter((p) => digits(p).length >= 9 && digits(p).length <= 15);
  // The email is taken out first, or its own domain would be read as the website.
  const website = text.replace(email, ' ').match(/\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|co\.[a-z]{2}|org|net|travel|africa|io|[a-z]{2})\b(?:\/\S*)?/i)?.[0] ?? '';
  const taken = (l: string) => /@|\d{4,}|www\.|https?:/i.test(l);
  const free = lines.filter((l) => !taken(l));
  const isCompany = (l: string) => /safaris?|tours?|travel|camps?|lodges?|expeditions?|adventures?|ltd|limited|co\.|company|hotel/i.test(l);
  const isTitle = (l: string) => /manager|director|consultant|reservations?|sales|guide|owner|founder|officer|executive|marketing|operations|agent/i.test(l);
  // A name is two or three capitalised words that are not the company or a job title.
  const nameLine = free.find((l) => /^[A-Z][a-zA-Z'’-]+( [A-Z][a-zA-Z'’.-]+){1,2}$/.test(l) && !isCompany(l) && !isTitle(l)) ?? '';
  const companyLine = free.find((l) => l !== nameLine && isCompany(l)) ?? '';
  const titleLine = free.find((l) => l !== nameLine && l !== companyLine && isTitle(l)) ?? '';
  const [first = '', ...rest] = nameLine.split(' ');
  return {
    first,
    last: rest.join(' '),
    title: titleLine,
    company: companyLine,
    phone: phones[0] ?? '',
    whatsapp: '',
    email,
    website
  };
}
