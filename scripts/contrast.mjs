// WCAG contrast for the brand pairs used on the site. node scripts/contrast.mjs
const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [['ink', '#2b2a27', 'ground', '#efebe2', 4.5], ['ink-2', '#4a463f', 'ground', '#efebe2', 4.5], ['ink-3', '#635e55', 'ground', '#efebe2', 4.5], ['ink-3', '#635e55', 'side', '#f8f5ee', 4.5], ['ink', '#2b2a27', 'yellow', '#fadd7c', 4.5], ['ink-2', '#4a463f', 'yellow', '#fadd7c', 4.5], ['ink', '#2b2a27', 'surface', '#fffdf8', 4.5], ['surface', '#fffdf8', 'ink', '#2b2a27', 4.5], ['ink', '#2b2a27', 'coral', '#fa9387', 4.5], ['ink', '#2b2a27', 'blue', '#8196f5', 4.5]];
let fail = 0;
for (const [a, ha, b, hb, min] of pairs) { const r = ratio(ha, hb); if (r < min) fail++; console.log(`${a} on ${b}: ${r.toFixed(2)}:1 ${r >= min ? 'pass' : 'FAIL'}`); }
process.exit(fail ? 1 : 0);
