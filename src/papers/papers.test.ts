import { expect, it } from 'vitest';
import { apply, blankInvoice, planOf, toNumber } from './invoice';
import { applyTrip, blankTrip, dayDate, stayOf } from './guest';
import { FORMS, applyRooming, blankRooming, openBlanks, originalText, parseForm, plainForm, rowsOf, typeForm } from './office';
import { DESIGNS } from './skin';

const PAPER: Record<string, string> = { plain: '#f6f2e6', note: '#f1e9da', ticket: '#efeae0', headline: '#f4f1ea', lodge: '#faf5ea' };
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
it('every colour can be read on its paper, and white can be read on it', () => {
  for (const d of DESIGNS) for (const a of d.accents) for (const g of [PAPER[d.id] ?? '#ffffff', '#ffffff']) expect(ratio(a, g), `${d.id} ${a} on ${g}`).toBeGreaterThanOrEqual(4.5);
});
it('deposit and balance always add up to the total', () => {
  for (const [t, p] of [[6000, 30], [999.99, 33], [0.03, 50], [4801.35, 12.5]]) {
    const [a, b] = planOf(t, p);
    expect(Math.round((a + b) * 100) / 100).toBe(t);
  }
});
it('typing on the paper changes the right line', () => {
  const d = apply(apply(blankInvoice(), 'line.0.price', '1,250.50'), 'to', 'Anna');
  expect([d.lines[0].price, d.lines[0].qty, d.to]).toEqual([1250.5, 1, 'Anna']);
  expect(toNumber('abc')).toBe(0);
});
it('counts nights and dates the days', () => {
  expect(stayOf('2027-02-27', '2027-03-02')).toBe(3);
  expect(dayDate('2027-02-27', 2)).toBe('1 Mar 2027');
  const d = applyTrip(blankTrip(), 'day.1.place', 'Tarangire');
  expect([d.days[1].place, d.days[0].place]).toEqual(['Tarangire', '']);
});
it('turns every form into a paper without losing a line', () => {
  for (const f of FORMS) {
    const text = originalText(f.id, 'Sample Safaris');
    const lines = text.split('\n').filter((l) => l.trim());
    const bits = parseForm(text);
    expect(bits.length, f.id).toBe(lines.length);
    expect(rowsOf(bits).reduce((n, p) => n + (p.head ? 1 : 0) + p.rows.flat().length, 1), f.id).toBe(lines.length);
    // every "____" in the source is a box, never printed as underscores
    expect(bits.filter((b) => b.kind !== 'words' && /_{2,}/.test(b.text)).map((b) => b.text), f.id).toEqual([]);
  }
});
it('fills a box on the paper, and Word gets only the words', () => {
  const text = 'Form\n\nBOOKING\nGuest name: ________\nHelp needed? ________\n[ ] Passport';
  const a = typeForm(text, 'value.3', 'Anna');
  expect(a.split('\n')[3]).toBe('Guest name: __Anna__');
  expect(parseForm(a)[2]).toMatchObject({ kind: 'field', text: 'Guest name', value: 'Anna' });
  expect(plainForm(a)).toContain('Guest name: Anna\nHelp needed? ________\n[ ] Passport');
  expect(typeForm(a, 'value.3', '').split('\n')[3]).toBe('Guest name: ________');
  expect(typeForm(a, 'label.3', 'Full name').split('\n')[3]).toBe('Full name: __Anna__');
  expect(typeForm(a, 'value.99', 'x')).toBe(a);
});
it('counts blanks but not tick boxes', () => expect(openBlanks('[ ] Bring a hat\nPay [30] days before, to [bank]')).toBe(2));
it('changes one room only', () => {
  const d = applyRooming({ ...blankRooming(), rooms: [blankRooming().rooms[0], blankRooming().rooms[0]] }, 'room.1.pax', '3');
  expect(d.rooms.map((r) => r.pax)).toEqual([2, 3]);
});
it('keeps the tick of a checklist line that also has a box', () => {
  const text = 'Check\n[ ] Driver name: ________';
  expect(parseForm(text)[1]).toMatchObject({ kind: 'field', text: 'Driver name' });
  expect(typeForm(typeForm(text, 'value.1', 'Juma'), 'label.1', 'Driver')).toBe('Check\n[ ] Driver: __Juma__');
});
