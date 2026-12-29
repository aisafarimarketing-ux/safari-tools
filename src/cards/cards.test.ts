import { expect, it } from 'vitest';
import { THEMES, blankCard, links, vcf, webLink } from './card';

const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
it('every look can be read', () => {
  for (const { id, c } of THEMES) for (const [a, b] of [[c[1], c[0]], [c[2], c[0]], [c[4], c[3]]]) expect(ratio(a, b), id).toBeGreaterThanOrEqual(4.5);
});
it('only real links reach the card', () => {
  expect(webLink('javascript:alert(1)')).toBe('');
  expect(webLink('javascript:alert(1)', 'https://www.instagram.com/')).not.toMatch(/^javascript/);
  expect(webLink('zohar.com')).toBe('https://zohar.com/');
  expect(webLink('@my.safari', 'https://www.instagram.com/')).toBe('https://www.instagram.com/my.safari');
  expect(webLink('instagram.com/me', 'https://www.instagram.com/')).toBe('https://instagram.com/me');
  expect(links({ ...blankCard(), phone: '+255 712 000 111', email: 'nope' }).map((l) => l[0])).toEqual(['Call']);
});
it('writes a contact a phone can read', () => {
  const v = vcf({ ...blankCard(), name: 'Anna Maria Mueller', company: 'A, B; C', phone: '+255 712 000 111', whatsapp: '255712000111' });
  expect(v).toContain('N:Maria Mueller;Anna;;;');
  expect(v).toContain('ORG:A\\, B\\; C');
  expect(v.match(/^TEL/gm)).toHaveLength(1);
  expect(v.split('\r\n').every((l) => l.length <= 76)).toBe(true);
});
