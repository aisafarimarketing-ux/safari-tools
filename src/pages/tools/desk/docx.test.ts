import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import all from '../../../config/templates.json';
import { docx, docxBody, isHeading } from './docx';
import { asText } from './templates';

describe('document templates', () => {
  it('every template has what the page promises', () => {
    expect(all.length).toBe(20);
    for (const t of all) {
      expect(t.sources.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.sections.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.group, t.id).toBeTruthy();
      for (const s of t.sources) expect(s.url.startsWith('https://'), s.url).toBe(true);
    }
    for (const id of ['guest-waiver', 'booking-terms']) expect(all.find((t) => t.id === id)!.caution).toMatch(/lawyer/i);
  });
  it('turns a template into editable text with the company filled in', () => {
    const text = asText(all.find((t) => t.id === 'guest-waiver')!, 'Twiga Safaris');
    expect(text.split('\n')[0]).toBe('Guest waiver and risk form');
    expect(text).toContain('Company name: Twiga Safaris');
    expect(text).not.toMatch(/\[company name\]/i);
    expect(asText(all.find((t) => t.id === 'vehicle-check')!, '')).toContain('[ ] ');
  });
  it('writes a Word file with headings, tick boxes and safe text', async () => {
    expect(isHeading('WILD ANIMALS AND NATURE')).toBe(true);
    expect(isHeading('[ ] TYRES')).toBe(false);
    expect(isHeading('I know that roads are rough.')).toBe(false);
    const body = docxBody('Title\n\nSECTION ONE\n[ ] Check <tyres> & oil');
    expect(body).toContain('Section one');
    expect(body).toContain('\u2610 Check &lt;tyres&gt; &amp; oil');
    const zip = await JSZip.loadAsync(await (await docx('Title\nLine')).arrayBuffer());
    expect(Object.keys(zip.files)).toContain('word/document.xml');
  });
});
