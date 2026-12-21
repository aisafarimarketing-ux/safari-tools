import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { Item, asNumber, gridFromItems, xlsx } from './tables';
import { emailHtml, link, onColour } from './email';

// A small rate table the way a PDF stores it: a page-wide title, left-aligned names, right-aligned prices.
const cell = (str: string, x: number, y: number, right = false): Item => {
  const w = str.length * 5;
  return { str, x: right ? x - w : x, y, w, h: 10 };
};
const page: Item[] = [
  cell('Twiga Camp rates per person per night, valid June to October 2027', 50, 700),
  cell('Season', 50, 660), cell('Adult', 300, 660, true), cell('Child', 400, 660, true),
  cell('High', 50, 640), cell('1,250', 300, 640, true), cell('625', 400, 640, true),
  cell('Low', 50, 620), cell('980', 300, 620, true), cell('490', 400, 620, true),
  // two pieces of one cell, as PDFs often split words
  cell('Christ', 50, 600), cell('mas', 80, 600), cell('1,400', 300, 600, true), cell('700', 400, 600, true)
];

describe('PDF tables to Excel', () => {
  it('rebuilds rows and keeps right-aligned prices in their column', () => {
    const g = gridFromItems(page);
    expect(g.length).toBe(5);
    expect(g[1]).toEqual(['Season', 'Adult', 'Child']);
    expect(g[2]).toEqual(['High', '1,250', '625']);
    expect(g[3]).toEqual(['Low', '980', '490']);
    expect(g[4]).toEqual(['Christmas', '1,400', '700']);
    expect(g[0][0]).toContain('Twiga Camp rates');
    expect(gridFromItems([])).toEqual([]);
  });
  it('knows a number from a label', () => {
    expect(asNumber('1,250.50')).toBe(1250.5);
    expect(asNumber('$980')).toBe(980);
    expect(asNumber('01/06')).toBeNull();
    expect(asNumber('2 - 11 yrs')).toBeNull();
    expect(asNumber('1,25')).toBeNull();
  });
  it('writes a real xlsx with numbers as numbers and text escaped', async () => {
    const blob = await xlsx([{ name: 'Page 1', rows: [['Camp & lodge', '1,250'], ['', '<b>']] }]);
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    const sheet = await zip.file('xl/worksheets/sheet1.xml')!.async('string');
    expect(sheet).toContain('<c r="A1" t="inlineStr"><is><t xml:space="preserve">Camp &amp; lodge</t></is></c>');
    expect(sheet).toContain('<c r="B1"><v>1250</v></c>');
    expect(sheet).toContain('&lt;b&gt;');
    expect(Object.keys(zip.files)).toContain('xl/workbook.xml');
  });
});

describe('email designer', () => {
  const base = { company: 'Twiga <Safaris>', logo: '', accent: '#b53700', hero: '', headline: 'Hello', body: 'One\n\nTwo', button: 'Go', buttonLink: 'https://example.com/a?b=1&c=2', stories: [], footer: '' };
  it('escapes what the operator types and keeps only real links', () => {
    const html = emailHtml(base);
    expect(html).toContain('Twiga &lt;Safaris&gt;');
    expect(html).toContain('href="https://example.com/a?b=1&amp;c=2"');
    expect(html.match(/<p /g)!.length).toBe(2);
    expect(emailHtml({ ...base, buttonLink: 'javascript:alert(1)' })).not.toContain('javascript:');
    expect(link('data:text/html,x')).toBe('');
    expect(link('mailto:info@example.com')).toBe('mailto:info@example.com');
  });
  it('picks readable button text on any colour', () => {
    expect(onColour('#b53700')).toBe('#ffffff');
    expect(onColour('#fadd7c')).toBe('#111111');
    expect(onColour('nonsense')).toBe('#ffffff');
  });
});
