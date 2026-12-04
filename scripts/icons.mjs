// Bundle every Iconify icon the app names into src/config/icons.json, so browsers never call
// api.iconify.design / api.simplesvg.com. Re-run after adding a tool: node scripts/icons.mjs
import fs from 'node:fs';
import path from 'node:path';

const NOT_ICONS = /^(image|pdf|string|number|list|json|time|csv|video|audio|xml|converters|translation|png|gif|http|https|data|blob|mailto|image-generic)$/;
const names = new Set();
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx?|json)$/.test(e.name) && e.name !== 'icons.json')
      for (const m of fs.readFileSync(p, 'utf8').matchAll(/['"`]([a-z0-9]+(?:-[a-z0-9]+)*):([a-z0-9]+(?:-[a-z0-9]+)*)['"`]/g))
        if (!NOT_ICONS.test(m[1])) names.add(`${m[1]}:${m[2]}`);
  }
})('src');

const byPrefix = {};
for (const n of names) (byPrefix[n.split(':')[0]] ??= []).push(n.split(':')[1]);
const out = [];
for (const [prefix, icons] of Object.entries(byPrefix)) {
  const r = await fetch(`https://api.iconify.design/${prefix}.json?icons=${icons.join(',')}`);
  if (!r.ok) continue; // not an icon set (a stray "a:b" string)
  const j = await r.json();
  if (j.icons && Object.keys(j.icons).length) out.push(j);
}
fs.writeFileSync('src/config/icons.json', JSON.stringify(out));
console.log(`icons: ${out.reduce((s, c) => s + Object.keys(c.icons).length, 0)} in ${out.length} sets`);
