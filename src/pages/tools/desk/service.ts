// Money and date sums for the desk tools. Kept apart from the screens so they can be checked (service.test.ts).

export type Pricing = 'markup' | 'margin';

// cost -> the price you keep (net) -> the price quoted when an agent takes commission off the quoted price.
export function quote(
  cost: number,
  percent: number,
  mode: Pricing,
  commission: number,
  people: number
) {
  const p = percent / 100;
  const c = commission / 100;
  if (
    !(cost >= 0) ||
    !(p >= 0) ||
    !(c >= 0) ||
    c >= 1 ||
    (mode === 'margin' && p >= 1)
  )
    return null;
  const net = mode === 'markup' ? cost * (1 + p) : cost / (1 - p);
  const gross = net / (1 - c);
  const profit = net - cost;
  return {
    net,
    gross,
    commission: gross - net,
    profit,
    margin: net > 0 ? (profit / net) * 100 : 0,
    markup: cost > 0 ? (profit / cost) * 100 : 0,
    perPerson: people > 0 ? gross / people : gross
  };
}

const utc = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : NaN;
};

// Nights = departure minus arrival in whole days. Days on safari count both ends.
export function nights(arrive: string, depart: string) {
  const n = Math.round((utc(depart) - utc(arrive)) / 86400000);
  return Number.isFinite(n) && n >= 0 ? { nights: n, days: n + 1 } : null;
}

// Age in whole years on a given day (a child born 2019-07-10 is 6 on 2026-07-09 and 7 on 2026-07-10).
export function ageOn(born: string, on: string) {
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(born);
  const o = /^(\d{4})-(\d{2})-(\d{2})$/.exec(on);
  if (!b || !o || utc(born) > utc(on)) return null;
  const before = +o[2] < +b[2] || (+o[2] === +b[2] && +o[3] < +b[3]);
  return +o[1] - +b[1] - (before ? 1 : 0);
}

export type Line = { text: string; qty: number; price: number };
export function totals(lines: Line[], taxPercent: number) {
  const subtotal = lines.reduce((s, l) => s + (l.qty || 0) * (l.price || 0), 0);
  const tax = subtotal * ((taxPercent || 0) / 100);
  return { subtotal, tax, total: subtotal + tax };
}

// vCard 3.0. Values are escaped so a comma or new line in a name cannot break the card.
const esc = (s: string) =>
  s
    .trim()
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');
export const digits = (s: string) => s.replace(/[^\d]/g, '');
export function vcard(c: {
  first: string;
  last: string;
  title: string;
  company: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
}) {
  const tel = (s: string) => (s.trim().startsWith('+') ? '+' : '') + digits(s);
  const rows = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${esc(c.last)};${esc(c.first)};;;`,
    `FN:${esc(`${c.first} ${c.last}`)}`,
    c.company.trim() && `ORG:${esc(c.company)}`,
    c.title.trim() && `TITLE:${esc(c.title)}`,
    digits(c.phone) && `TEL;TYPE=CELL:${tel(c.phone)}`,
    digits(c.whatsapp) &&
      digits(c.whatsapp) !== digits(c.phone) &&
      `TEL;TYPE=WORK:${tel(c.whatsapp)}`,
    c.email.trim() && `EMAIL:${esc(c.email)}`,
    c.website.trim() && `URL:${esc(c.website)}`,
    digits(c.whatsapp) && `NOTE:WhatsApp https://wa.me/${digits(c.whatsapp)}`,
    'END:VCARD'
  ];
  return rows.filter(Boolean).join('\r\n');
}

export const whatsappLink = (phone: string, message: string) =>
  digits(phone)
    ? `https://wa.me/${digits(phone)}${
        message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ''
      }`
    : '';

// 1 unit of `from` in `to`, given rates quoted per 1 USD. `spread` is the operator's own margin in percent.
export function convert(
  amount: number,
  from: string,
  to: string,
  perUsd: Record<string, number>,
  spread = 0
) {
  const a = from === 'USD' ? 1 : perUsd[from];
  const b = to === 'USD' ? 1 : perUsd[to];
  if (!a || !b || !Number.isFinite(amount)) return null;
  const rate = (b / a) * (1 - spread / 100);
  return { rate, value: amount * rate };
}
