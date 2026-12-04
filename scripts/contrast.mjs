// WCAG contrast for the brand pairs used on the site. node scripts/contrast.mjs
const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [['ink', '#191001', 'rice', '#fcf4e6', 4.5], ['inkSoft', '#3f3017', 'rice', '#fcf4e6', 4.5], ['inkSoft', '#3f3017', 'paper', '#f8e9d2', 4.5], ['inkSoft', '#3f3017', 'paperSoft', '#f2dec1', 4.5], ['ash', '#7b6c54', 'rice', '#fcf4e6', 4.5], ['white', '#ffffff', 'sunDeep', '#b53700', 4.5], ['sunDeep', '#b53700', 'rice', '#fcf4e6', 4.5], ['sunDeep', '#b53700', 'white', '#ffffff', 4.5], ['sunDeep', '#b53700', 'paper', '#f8e9d2', 4.5], ['ink', '#191001', 'gold', '#cc8800', 4.5], ['inkSoft', '#3f3017', 'white', '#ffffff', 4.5], ['line', '#bca481', 'rice', '#fcf4e6', 1]];
let fail = 0;
for (const [a, ha, b, hb, min] of pairs) { const r = ratio(ha, hb); if (r < min) fail++; console.log(`${a} on ${b}: ${r.toFixed(2)}:1 ${r >= min ? 'pass' : 'FAIL'}`); }
process.exit(fail ? 1 : 0);
