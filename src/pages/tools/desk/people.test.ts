import { describe, expect, it } from 'vitest';
import { parseCard, signatureHtml } from './people';

describe('people tools', () => {
  it('reads a business card into fields', () => {
    const c = parseCard('TWIGA SAFARIS LTD\nAmina Mollel\nReservations Manager\n+255 712 000 111\namina@twigasafaris.co.tz\nwww.twigasafaris.co.tz\nP.O. Box 123, Arusha');
    expect(c.first).toBe('Amina');
    expect(c.last).toBe('Mollel');
    expect(c.title).toBe('Reservations Manager');
    expect(c.company).toBe('TWIGA SAFARIS LTD');
    expect(c.phone).toBe('+255 712 000 111');
    expect(c.email).toBe('amina@twigasafaris.co.tz');
    expect(c.website).toBe('www.twigasafaris.co.tz');
    const empty = parseCard('');
    expect(empty.first + empty.email + empty.phone).toBe('');
  });
  it('builds a signature that escapes text and keeps only real links', () => {
    const html = signatureHtml({ name: 'Amina <Mollel>', title: 'Reservations', company: 'Twiga & Co', phone: '+255 712 000 111', whatsapp: '+255 712 000 111', email: 'amina@example.com', website: 'example.com', logo: 'javascript:alert(1)', colour: '#b53700' });
    expect(html).toContain('Amina &lt;Mollel&gt;');
    expect(html).toContain('Reservations, Twiga &amp; Co');
    expect(html).toContain('href="tel:+255712000111"');
    expect(html).toContain('href="https://wa.me/255712000111"');
    expect(html).toContain('href="mailto:amina@example.com"');
    expect(html).toContain('href="https://example.com"');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<img');
  });
});
