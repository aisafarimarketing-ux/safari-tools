// Post-build: one crawlable HTML file per free tool (unique title, description, canonical), the tools page,
// sitemap.xml and robots.txt. Everything comes from src/config/useful.json. Run after `vite build`.
// Pages serves /pdf/merge-pdf from dist/pdf/merge-pdf.html (no trailing-slash redirect).
import fs from 'node:fs';
import path from 'node:path';

const SITE = (process.env.SITE_URL || 'https://safaritechlab.com').replace(/\/$/, '');
const dist = path.resolve('dist');
const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const { tools, groups } = JSON.parse(fs.readFileSync('src/config/useful.json', 'utf8'));
const { ideas } = JSON.parse(fs.readFileSync('src/config/ideas.json', 'utf8'));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function page({ url, title, description, body, index = true }) {
  const canonical = SITE + url;
  const head =
    `<title>${esc(title)}</title>\n` +
    `<meta name="description" content="${esc(description)}" />\n` +
    (index ? '' : `<meta name="robots" content="noindex" />\n`) +
    `<link rel="canonical" href="${canonical}" />\n` +
    `<meta property="og:title" content="${esc(title)}" />\n` +
    `<meta property="og:description" content="${esc(description)}" />\n` +
    `<meta property="og:url" content="${canonical}" />\n` +
    `<meta property="og:type" content="website" />\n` +
    `<meta property="og:image" content="${SITE}/share-card.png" />`;
  return shell.replace(/<title>[\s\S]*?<\/title>/, () => head).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}
const write = (rel, html) => {
  const f = path.join(dist, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};
const item = (t) => `<li><a href="/${t.path}">${esc(t.name)}</a>: ${esc(t.line)}</li>`;

for (const t of tools) {
  const group = groups.find((g) => g.id === t.group);
  const also = (t.tabs || []).slice(1).map((x) => x[1]);
  const app = t.offer?.to.startsWith('/products/') ? t.offer : null;
  const asks = t.door ? 'It asks for your company name, email and WhatsApp number once, before the first download.' : 'It asks for no details.';
  write(`${t.path}.html`, page({
    url: `/${t.path}`,
    title: `${t.name}, free | Safari Tech Lab`,
    description: `${t.line} Free. Your files stay on your device.`,
    body: `<main><h1>${esc(t.name)}</h1><p>${esc(t.line)}</p><p>You get: ${esc(t.get)}.${also.length ? ` Also here: ${esc(also.join(', ').toLowerCase())}.` : ''}</p><p>It is free and works in your browser, on a phone or a computer. Your files stay on your device. ${asks}</p>${app ? `<p>${esc(app.line)} <a href="${app.to}">${esc(app.button)}</a></p>` : ''}<h2>More to ${esc(group.name.toLowerCase())}</h2><ul>${tools.filter((x) => x.group === t.group && x !== t).map(item).join('')}</ul><p><a href="/tools">All free tools</a></p></main>`
  }));
}

const toolsLine = `${tools.length} free tools for safari operators, camps and agents: invoices, vouchers, itineraries, signatures, smaller PDFs and photos. Your files stay on your device.`;
write('tools.html', page({
  url: '/tools',
  title: `${tools.length} free tools for safari offices | Safari Tech Lab`,
  description: toolsLine,
  body: `<main><h1>Free tools for your safari office</h1><p>${esc(toolsLine)}</p>${groups.map((g) => `<h2>${esc(g.name)}</h2><ul>${tools.filter((t) => t.group === g.id).map(item).join('')}</ul>`).join('')}<h2>Vote for the next one</h2><ul>${ideas.map((i) => `<li>${esc(i.title)}: ${esc(i.line)}</li>`).join('')}</ul></main>`
}));
write('papers.html', page({
  url: '/papers',
  title: 'Invoice, quote and receipt designs for safari offices | Safari Tech Lab',
  description: 'Pick a paper, type on it, download the PDF. Designs for safari operators, camps and agents, with your own logo, signature and stamp.',
  body: '<main><h1>Pick a paper, make it yours</h1><p>Pick a design, type on it, download the PDF.</p><p><a href="/desk/invoice">Invoice, quote and receipt</a></p><p><a href="/tools">All free tools</a></p></main>'
}));
fs.copyFileSync('src/config/progress.json', path.join(dist, 'progress.json'));
write('my-papers.html', page({ url: '/my-papers', index: false, title: 'My papers | Safari Tech Lab free tools', description: 'The papers you kept, on this device only.', body: '<main><h1>My papers</h1><p>The papers you kept, on this device only.</p><p><a href="/papers">Make a paper</a></p></main>' }));
write('my-company.html', page({
  url: '/my-company', index: false,
  title: 'My company | Safari Tech Lab free tools',
  description: 'Your logo, signature, stamp and details, kept on your device and used on every paper.',
  body: '<main><h1>My company</h1><p>Your logo, signature, stamp and details, kept on your device and used on every paper.</p><p><a href="/tools">All free tools</a></p></main>'
}));
// The app's own front page is /tools. On the real domain "/" is the company site; edge/front.js knows this canonical as "no such page".
fs.writeFileSync(path.join(dist, 'index.html'), page({ url: '/', title: 'Free tools | Safari Tech Lab', description: toolsLine, body: '<main><h1>Free tools</h1><p><a href="/tools">All free tools</a></p></main>' }));

const urls = ['/tools', '/papers', ...tools.map((t) => `/${t.path}`)];
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') +
  `\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`seo: ${tools.length} tools, ${urls.length} sitemap urls`);
