import { describe, expect, it } from 'vitest';
import useful from '../../../config/useful.json';
import { everyTool, tools } from '../../../tools';
import { joinErrors } from '../../../lib/folder';
import { cell, clean } from './clean-list/clean';
import { inkAlpha } from './signature-stamp/draw';
import { MESSAGES, blanks, fill } from './whatsapp-messages/messages';

const paths = new Set(everyTool.map((t) => t.path));
describe('the free tools list', () => {
  it('offers 48 tools that all exist, tabs included', () => {
    expect(tools.length).toBe(48);
    for (const t of useful.tools) for (const p of [t.path, ...((t as { tabs?: string[][] }).tabs ?? []).map((x) => x[0])]) expect(paths.has(p), p).toBe(true);
  });
  it('leads every old address to a tool, or says it is gone, never both', () => {
    const kept = new Set(useful.tools.map((t) => t.path));
    for (const [from, to] of Object.entries(useful.moved)) {
      expect(kept.has(to.split('?')[0]), to).toBe(true);
      expect(kept.has(from) || useful.gone.includes(from), from).toBe(false);
    }
  });
});
it('cleans a contact list', () => {
  expect(clean('Amina <A@x.co>; a@x.co\nb@y.org', { only: 'emails', sort: true })).toEqual({ out: ['a@x.co', 'b@y.org'], repeats: 1 });
  expect(clean('+255 712 000 111, 0712', { only: 'phones', sort: false }).out).toEqual(['+255712000111']);
  expect([cell('=1+1'), cell('+255712000111')]).toEqual(['"\'=1+1"', '"+255712000111"']);
});
it('keeps ink and drops paper', () => {
  expect(inkAlpha(40, 240)).toBe(255);
  expect(inkAlpha(236, 240)).toBe(0);
});
it('fills a message and leaves what is missing visible', () => {
  expect(fill('Hi [guest], [amount]', { guest: 'Anna' })).toBe('Hi Anna, [amount]');
  for (const m of MESSAGES) expect(blanks(m.text).length + +/hope you|did you/.test(m.text), m.title).toBeGreaterThan(0);
});
it('asks for a real email and number', () => {
  const j = { company: 'Acacia', email: 'a@b.co', whatsapp: '+255 712 000 111', news: false, website: '', startedAt: 0 };
  expect(Object.values(joinErrors(j)).join('')).toBe('');
  const bad = joinErrors({ ...j, email: 'a@b', whatsapp: '123' });
  expect([!!bad.company, !!bad.email, !!bad.whatsapp]).toEqual([false, true, true]);
});
