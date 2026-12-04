// Save the Safari Tools usage summary where Project Billion reads data files.
// node scripts/pull-summary.mjs https://safari-tools.pages.dev ../project-billion/data/safari-tools.json [days]
import fs from 'node:fs';

const [base = 'https://safari-tools.pages.dev', out = 'safari-tools.json', days = '30'] = process.argv.slice(2);
const r = await fetch(`${base.replace(/\/$/, '')}/api/summary?days=${days}`);
const j = await r.json();
if (!j.ok) throw new Error(`summary not ready: ${j.error || r.status}`);
fs.writeFileSync(out, JSON.stringify({ source: `${base}/api/summary`, rule: 'aggregate counts only; no personal data', ...j }, null, 2) + '\n');
console.log(`saved ${out}`);
