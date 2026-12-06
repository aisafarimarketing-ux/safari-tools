// Post-build: one crawlable HTML file per tool (unique title, description, canonical),
// category pages, sitemap.xml and robots.txt. Run after `vite build`.
// Pages serves /pdf/merge-pdf from dist/pdf/merge-pdf.html (no trailing-slash redirect).
import fs from 'node:fs';
import path from 'node:path';

const SITE = (process.env.SITE_URL || 'https://safaritechlab.com').replace(/\/$/, '');
const root = path.resolve('.');
const dist = path.join(root, 'dist');
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const apps = JSON.parse(fs.readFileSync(path.join(root, 'src/config/stlApps.json'), 'utf8'));
const excluded = new Set(JSON.parse(fs.readFileSync(path.join(root, 'src/config/excludedTools.json'), 'utf8')));

const locale = {};
const tr = (key) => {
  const [ns, rest] = key.split(':');
  locale[ns] ??= JSON.parse(fs.readFileSync(path.join(root, 'public/locales/en', `${ns}.json`), 'utf8'));
  return rest.split('.').reduce((o, k) => o?.[k], locale[ns]) ?? '';
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name === 'meta.ts') out.push(p);
  }
  return out;
}

const tools = walk(path.join(root, 'src/pages/tools'))
  .map((f) => {
    const src = fs.readFileSync(f, 'utf8');
    const cat = src.match(/defineTool\(\s*'([^']+)'/)?.[1];
    const slug = src.match(/path:\s*'([^']+)'/)?.[1];
    const name = src.match(/name:\s*'([^']+)'/)?.[1];
    const desc = src.match(/description:\s*'([^']+)'/)?.[1];
    if (!cat || !slug || !name) return null;
    return { url: `/${cat}/${slug}`, cat, title: tr(name), description: tr(desc || name) };
  })
  .filter((t) => t && !excluded.has(t.url.slice(1)));

function page({ url, title, description, body }) {
  const canonical = SITE + (url === '/' ? '/' : url);
  const head =
    `<title>${esc(title)}</title>\n` +
    `<meta name="description" content="${esc(description)}" />\n` +
    `<link rel="canonical" href="${canonical}" />\n` +
    `<meta property="og:title" content="${esc(title)}" />\n` +
    `<meta property="og:description" content="${esc(description)}" />\n` +
    `<meta property="og:url" content="${canonical}" />\n` +
    `<meta property="og:type" content="website" />\n` +
    `<meta property="og:image" content="${SITE}/share-card.png" />`;
  return shell
    .replace(/<title>[\s\S]*?<\/title>/, head)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const appLinks = (cat) =>
  (apps.byCategory[cat] || apps.byCategory.default)
    .map((id) => apps.apps[id])
    .filter(Boolean)
    .map((a) => `<li><a href="${a.url}">${esc(a.name)}</a> - ${esc(a.line)}</li>`)
    .join('');

const write = (rel, html) => {
  const f = path.join(dist, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};

for (const t of tools) {
  const title = `${t.title} - free, in your browser | Safari Tech Lab`;
  const description = `${t.description} Free, no sign-up. Your files stay on your device.`.slice(0, 300);
  write(`${t.url.slice(1)}.html`, page({
    url: t.url, title, description,
    body: `<main><h1>${esc(t.title)}</h1><p>${esc(t.description)}</p><p>Files are processed in your browser and never uploaded.</p><h2>From Safari Tech Lab</h2><ul>${appLinks(t.cat)}</ul><p><a href="/">All free tools</a></p></main>`
  }));
}

const cats = [...new Set(tools.map((t) => t.cat))];
for (const c of cats) {
  const list = tools.filter((t) => t.cat === c);
  const name = c.replace(/-/g, ' ');
  write(`categories/${c}.html`, page({
    url: `/categories/${c}`,
    title: `Free ${name} tools | Safari Tech Lab`,
    description: `${list.length} free ${name} tools that run in your browser. No sign-up, no uploads.`,
    body: `<main><h1>Free ${esc(name)} tools</h1><ul>${list.map((t) => `<li><a href="${t.url}">${esc(t.title)}</a></li>`).join('')}</ul></main>`
  }));
}

// Desk jobs (src/lib/jobs.ts): one crawlable page per job, in an operator's words.
const jobsSrc = fs.readFileSync(path.join(root, 'src/lib/jobs.ts'), 'utf8');
const jobs = [...jobsSrc.matchAll(/id: '([^']+)',[^']*name: '([^']+)',[^']*line: '([^']+)'[\s\S]*?tools: \[([\s\S]*?)\]/g)].map((m) => ({
  id: m[1], name: m[2], line: m[3],
  tools: [...m[4].matchAll(/'([^']+)'/g)].map((x) => tools.find((t) => t.url === '/' + x[1])).filter(Boolean)
}));
for (const j of jobs) {
  write(`jobs/${j.id}.html`, page({
    url: `/jobs/${j.id}`,
    title: `${j.name}: free tools for safari operators | Safari Tech Lab`,
    description: `${j.line} ${j.tools.length} free tools that run in your browser. No sign-up, no uploads.`,
    body: `<main><h1>${esc(j.name)}</h1><p>${esc(j.line)}</p><ul>${j.tools.map((t) => `<li><a href="${t.url}">${esc(t.title)}</a> - ${esc(t.description)}</li>`).join('')}</ul></main>`
  }));
}

const homeTitle = 'Safari Tech Lab - free tools and apps for safari operators';
const homeDesc = `Safari Tech Lab apps for operators, camps and agents, plus ${tools.length} free tools for PDFs, photos, video and data. No sign-up. Files never leave your browser.`;
fs.writeFileSync(path.join(dist, 'index.html'), page({
  url: '/', title: homeTitle, description: homeDesc,
  body: `<main><h1>What is on your desk today?</h1><p>${esc(homeDesc)}</p><h2>Free tools, by the job</h2><ul>${jobs.map((j) => `<li><a href="/jobs/${j.id}">${esc(j.name)}</a> - ${esc(j.line)}</li>`).join('')}</ul><p><a href="/tools">All free tools</a></p><h2>Our apps</h2><ul>${Object.values(apps.apps).map((a) => `<li><a href="${a.url}">${esc(a.name)}</a> - ${esc(a.line)}</li>`).join('')}</ul></main>`
}));

write('tools.html', page({
  url: '/tools',
  title: `Free tools: ${tools.length} PDF, image, video and data tools | Safari Tech Lab`,
  description: `${tools.length} free tools that run in your browser. No sign-up, no uploads. PDFs, photos, video, CSV, JSON and text.`,
  body: `<main><h1>Free tools</h1>${cats.map((c) => `<h2><a href="/categories/${c}">${esc(c.replace(/-/g, ' '))}</a></h2><ul>${tools.filter((t) => t.cat === c).map((t) => `<li><a href="${t.url}">${esc(t.title)}</a> - ${esc(t.description)}</li>`).join('')}</ul>`).join('')}</main>`
}));

const urls = ['/', '/tools', ...jobs.map((j) => `/jobs/${j.id}`), ...cats.map((c) => `/categories/${c}`), ...tools.map((t) => t.url)];
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`seo: ${tools.length} tools, ${jobs.length} jobs, ${cats.length} categories, ${urls.length} sitemap urls, excluded ${excluded.size}`);
