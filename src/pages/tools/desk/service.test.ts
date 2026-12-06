import { describe, expect, it } from 'vitest';
import {
  ageOn,
  convert,
  nights,
  quote,
  totals,
  vcard,
  whatsappLink
} from './service';

describe('desk sums', () => {
  it('quote: markup, margin and commission', () => {
    const a = quote(1000, 25, 'markup', 0, 2)!;
    expect(a.net).toBe(1250);
    expect(a.margin).toBeCloseTo(20);
    expect(a.perPerson).toBe(625);
    const b = quote(1000, 20, 'margin', 10, 4)!;
    expect(b.net).toBeCloseTo(1250);
    expect(b.gross).toBeCloseTo(1388.89, 2);
    expect(b.commission).toBeCloseTo(138.89, 2);
    expect(quote(1000, 100, 'margin', 0, 1)).toBeNull();
    expect(quote(1000, 10, 'markup', 100, 1)).toBeNull();
  });
  it('nights and ages', () => {
    expect(nights('2027-02-27', '2027-03-02')).toEqual({ nights: 3, days: 4 });
    expect(nights('2028-02-27', '2028-03-02')).toEqual({ nights: 4, days: 5 });
    expect(nights('2027-03-02', '2027-02-27')).toBeNull();
    expect(ageOn('2019-07-10', '2026-07-09')).toBe(6);
    expect(ageOn('2019-07-10', '2026-07-10')).toBe(7);
    expect(ageOn('2030-01-01', '2026-07-10')).toBeNull();
  });
  it('invoice totals', () => {
    expect(
      totals(
        [
          { text: 'a', qty: 2, price: 450 },
          { text: 'b', qty: 1, price: 100 }
        ],
        18
      )
    ).toEqual({ subtotal: 1000, tax: 180, total: 1180 });
  });
  it('contact card and WhatsApp link', () => {
    const v = vcard({
      first: 'Amina',
      last: 'Mollel; Jr',
      title: '',
      company: 'Twiga, Ltd',
      phone: '+255 712 000 111',
      whatsapp: '',
      email: '',
      website: ''
    });
    expect(v).toContain('N:Mollel\\; Jr;Amina;;;');
    expect(v).toContain('ORG:Twiga\\, Ltd');
    expect(v).toContain('TEL;TYPE=CELL:+255712000111');
    expect(v).not.toContain('TITLE');
    expect(whatsappLink('+255 712 000 111', 'Hello & karibu')).toBe(
      'https://wa.me/255712000111?text=Hello%20%26%20karibu'
    );
    expect(whatsappLink('', 'x')).toBe('');
  });
  it('currency', () => {
    const r = { KES: 130, TZS: 2600, EUR: 0.9 };
    expect(convert(100, 'USD', 'KES', r)!.value).toBe(13000);
    expect(convert(2600, 'TZS', 'USD', r)!.value).toBeCloseTo(1);
    expect(convert(90, 'EUR', 'TZS', r)!.value).toBeCloseTo(260000);
    expect(convert(100, 'USD', 'KES', r, 2)!.value).toBeCloseTo(12740);
    expect(convert(1, 'USD', 'XXX', r)).toBeNull();
  });
});
