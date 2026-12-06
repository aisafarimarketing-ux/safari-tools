// "Your details once": the operator's company profile, kept in this browser only and offered to every desk tool.
// Nothing here is sent anywhere. Clearing the browser's site data removes it.
export type Company = {
  name: string;
  person: string;
  title: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  address: string;
  style: string;
  logo: string; // a small data: URL, so the logo travels with the profile
};

// Six looks shared by every document the site makes. No green, by brand rule.
// White on each colour, and each colour on white, computed: serengeti 5.9:1, luxury 15.0, editorial 18.4,
// ocean 8.7, terracotta 6.0, modern 12.5. All pass 4.5:1 for body text.
export const STYLES = [
  { id: 'serengeti', name: 'Serengeti', accent: '#8a5a12', serif: false },
  { id: 'luxury', name: 'Luxury', accent: '#2a2622', serif: true },
  { id: 'editorial', name: 'Editorial', accent: '#141414', serif: true },
  { id: 'ocean', name: 'Ocean', accent: '#1f4e79', serif: false },
  { id: 'terracotta', name: 'Terracotta', accent: '#a8431f', serif: false },
  { id: 'modern', name: 'Modern', accent: '#2f3440', serif: false }
] as const;
export type Style = (typeof STYLES)[number];
export const styleOf = (id: string): Style => STYLES.find((s) => s.id === id) ?? STYLES[0];

const KEY = 'desk.company';
export const EMPTY: Company = { name: '', person: '', title: '', phone: '', whatsapp: '', email: '', website: '', address: '', style: 'serengeti', logo: '' };

export function company(): Company {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return EMPTY;
  }
}

export function saveCompany(c: Company) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
    // The card and signature tools keep their own drafts; give them the same details so they open filled in.
    const [first = '', ...rest] = c.person.trim().split(/\s+/);
    localStorage.setItem('desk.contact', JSON.stringify({ first, last: rest.join(' '), title: c.title, company: c.name, phone: c.phone, whatsapp: c.whatsapp, email: c.email, website: c.website }));
    localStorage.setItem('desk.signature', JSON.stringify({ name: c.person, title: c.title, company: c.name, phone: c.phone, whatsapp: c.whatsapp, email: c.email, website: c.website, logo: '', colour: styleOf(c.style).accent }));
  } catch {
    /* storage full or private mode: the kit still downloads, it just is not remembered */
  }
}

// The lines a document prints under the company name.
export const contactLines = (c: Company) => [c.address, [c.phone, c.email].filter(Boolean).join('  |  '), c.website].map((s) => s.trim()).filter(Boolean);
