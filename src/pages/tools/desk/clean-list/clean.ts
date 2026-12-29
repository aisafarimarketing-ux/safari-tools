// A messy paste in, one clean line each out. Emails are the same whatever their capitals; the first spelling of a line is kept.
export type How = { only: 'lines' | 'emails' | 'phones'; sort: boolean };
export function clean(text: string, how: How) {
  const found =
    how.only === 'emails'
      ? (text.match(/[^\s@,;:<>()"']+@[^\s@,;:<>()"']+\.[a-z]{2,}/gi) ?? []).map((s) => s.toLowerCase())
      : how.only === 'phones'
        ? (text.match(/\+?\d[\d ().-]{6,18}\d/g) ?? []).map((s) => s.replace(/[^\d+]/g, '')).filter((s) => s.replace('+', '').length >= 8)
        : text.split(/\r?\n/).map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const seen = new Set<string>();
  const out = found.filter((s) => {
    const k = s.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const repeats = found.length - out.length;
  if (how.sort) out.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
  return { out, repeats };
}
// A cell that starts with = + - @ can run as a formula in Excel, so it is written as text. A phone number keeps its plus.
export const cell = (s: string) => `"${(/^[=+\-@\t]/.test(s) && !/^\+?[\d ]+$/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
