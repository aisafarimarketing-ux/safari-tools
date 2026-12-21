import { asNumber } from './tables';

// The text a phone camera understands as "join this Wi-Fi". Special characters in the name or
// password are escaped, or a password with a semicolon would cut the code short.
const wifiEsc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
export function wifiCode(name: string, password: string, open: boolean) {
  if (!name.trim() || (!open && !password)) return '';
  return open ? `WIFI:T:nopass;S:${wifiEsc(name.trim())};;` : `WIFI:T:WPA;S:${wifiEsc(name.trim())};P:${wifiEsc(password)};;`;
}

export const UNITS: { from: string; to: string; go: (v: number) => number }[] = [
  { from: 'km', to: 'miles', go: (v) => v * 0.621371 },
  { from: 'miles', to: 'km', go: (v) => v / 0.621371 },
  { from: 'kg', to: 'lb', go: (v) => v * 2.20462 },
  { from: 'lb', to: 'kg', go: (v) => v / 2.20462 },
  { from: '°C', to: '°F', go: (v) => (v * 9) / 5 + 32 },
  { from: '°F', to: '°C', go: (v) => ((v - 32) * 5) / 9 },
  { from: 'metres', to: 'feet', go: (v) => v * 3.28084 },
  { from: 'feet', to: 'metres', go: (v) => v / 3.28084 },
  { from: 'litres', to: 'US gallons', go: (v) => v * 0.264172 }
];

export type RateCell = { out: string; changed: boolean };

// Every cell that is a plain number moves by `percent` and is rounded to the nearest `round` (0 = keep cents).
// Words, dates and ranges ("2 - 11 yrs") pass through untouched. Cells are split on tabs, as Excel copies them;
// text typed with spaces is split on runs of spaces.
// ponytail: a year alone in a cell (2027) is a number too and will move. The screen says so. A header-row
// switch is the upgrade if operators trip on it.
export function changeRates(text: string, percent: number, round: number): RateCell[][] {
  const tabbed = text.includes('\t');
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) =>
      (tabbed ? line.split('\t') : line.trim().split(/\s+/)).map((raw) => {
        const cell = raw.trim();
        const n = asNumber(cell);
        if (n === null || !percent) return { out: cell, changed: false };
        let v = n * (1 + percent / 100);
        v = round > 0 ? Math.round(v / round) * round : Math.round(v * 100) / 100;
        const digits = round > 0 || Number.isInteger(v) ? 0 : 2;
        const body = cell.includes(',') || v >= 10000 ? v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : v.toFixed(digits);
        return { out: (cell.match(/^-?[$€£]\s?/)?.[0] ?? '') + body.replace(/^-/, ''), changed: true };
      })
    );
}

// Trip price -> deposit, what is still missing from it, and the balance. `over` is set when more than the total was paid.
export function depositSplit(total: number, percent: number, paid: number) {
  if (!(total > 0) || !(percent >= 0) || percent > 100 || !(paid >= 0)) return null;
  const cents = (n: number) => Math.round(n * 100) / 100;
  const deposit = cents((total * percent) / 100);
  return {
    deposit,
    paid: cents(paid),
    depositDue: cents(Math.max(0, deposit - paid)),
    balance: cents(Math.max(0, total - paid)),
    afterDeposit: cents(total - Math.max(deposit, Math.min(paid, total))),
    over: cents(Math.max(0, paid - total))
  };
}
