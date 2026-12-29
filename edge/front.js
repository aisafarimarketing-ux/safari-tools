// safaritechlab.com front door (Cloudflare Worker on the route safaritechlab.com/*).
// The new home, the free tools and their small APIs come from the Pages project. Everything Safari HQ's public
// site still owns (sign-up, enquiry, booking, claim links, /apps, /privacy and their assets) goes on to Railway
// exactly as before. hq.safaritechlab.com is not on this route and is untouched.
// Roll back: remove the route (or grey-cloud the apex DNS record) and the old site answers again.
// 2026-12-28: the public site (home, products, research, film, enquiry, privacy) is its own Worker,
// built from the private repo safaritechlab-site. The free tools stay where they were, at the same addresses.
// Roll back in one command: npx wrangler rollback bb455478-8ca9-46d9-98f3-a24e9827d91f --name safaritechlab-front
import useful from '../src/config/useful.json' with { type: 'json' };

const SITE = 'https://safaritechlab-site.aisafarimarketing.workers.dev'; // reached through the SITE service binding
const PAGES = 'https://safari-tools.pages.dev';
const APEX = 'https://safaritechlab.com';

// Source: safari-hq src/proxy.ts (PUBLIC_PREFIXES, publicApiAllowed) and its public/ folder, read 2026-12-06.
const HQ_PAGES = ['/claim', '/book'];
const SITE_EXACT = new Set(['/', '/about', '/solutions', '/research', '/film', '/enquiry', '/privacy', '/terms', '/credits', '/products', '/sitemap.xml', '/sitemap-site.xml',
  '/robots.txt', '/llms.txt', '/favicon.ico', '/256f33d56f3e691d48af40ba3f44a3b7.txt']);
// The old looks, retired: every old address leads to the page that replaced it.
const MOVED = { '/site': '/', '/home': '/', '/apps': '/products', '/contact': '/enquiry', '/sign-up': '/enquiry', '/booking': '/enquiry', '/desk': '/tools', '/index.html': '/' };
const HQ_PREFIXES = ['/_next/', '/apps-photos/', '/media/', '/papers/', '/hq/', '/.well-known/', '/api/claim/', '/api/book/', '/vendor/gsap'];
const HQ_EXACT = new Set([
  '/api/apps-signup', '/api/enquiry', '/api/book', '/api/site-health', '/api/health', '/api/site-event',
  '/sw.js', '/offline.html', '/og.png', '/brand-tokens.css', '/favicon-16.png', '/favicon-32.png',
  '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/icon.svg', '/apple-icon.png', '/opengraph-image.png',
  '/card-header.svg', '/lockup.svg', '/lockup-on-light.svg', '/lockup-plaque.svg', '/lockup-plaque-company.svg',
  '/lockup-plaque-on-light.svg', '/mark.svg', '/mark-company.svg', '/mark-mono.svg', '/mark-on-light.svg', '/seal.svg'
]);

// 2026-12-29: 161 tools became 48. A tool that was a repeat leads to the one that does its job; one that served nobody says it is gone.
const GONE = new Set(useful.gone.map((p) => '/' + p));
export const gone = (p) => GONE.has(p.replace(/\/+$/, ''));
export const toolMoved = (p) => {
  const q = p.replace(/\/+$/, '');
  if (useful.moved[q.slice(1)]) return '/' + useful.moved[q.slice(1)];
  return /^\/(jobs|categories|papers)$|^\/(jobs|categories)\//.test(q) ? '/tools' : null;
};

export const toHq = (p) => HQ_EXACT.has(p) || HQ_PREFIXES.some((x) => p.startsWith(x)) || HQ_PAGES.some((x) => p === x || p.startsWith(x + '/'));

export const toSite = (p) => SITE_EXACT.has(p) || p.startsWith('/stl/') || p.startsWith('/products/');
export const moved = (p) => {
  const q = p.length > 1 ? p.replace(/\/+$/, '') : p;
  if (MOVED[q]) return MOVED[q];
  if (q.startsWith('/site/')) return moved(q.slice(5)) || q.slice(5); // /site/about -> /about
  return q !== p && toSite(q) ? q : null;
};

// The tools are one app: its "Home" links would open the old home inside the page, so they load the real one instead.
const HOME_LINKS = `<script>addEventListener('click',(e)=>{const a=e.target.closest&&e.target.closest('a[href="/"]');if(a&&!e.metaKey&&!e.ctrlKey){e.preventDefault();e.stopImmediatePropagation();location.assign('/')}},true)</script>`;
// Each tool page carries its words in plain HTML for search engines. A visitor sees our bird instead, until the app has
// drawn the real page; if the app has not come after 12 seconds, the plain words show so the page is never empty.
const OPENING = `<style>.opening #root>main[data-plain]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.opening body::before{content:"";position:fixed;left:50%;top:44%;width:128px;height:100px;margin:-50px -64px;background:url(/stl/bird.svg) center/contain no-repeat;animation:opening 1.1s ease-in-out infinite alternate}@keyframes opening{from{transform:translateY(5px);opacity:.55}to{transform:translateY(-5px)}}@media(prefers-reduced-motion:reduce){.opening body::before{animation:none}}</style><script>{const h=document.documentElement,done=()=>h.classList.remove('opening');h.classList.add('opening');addEventListener('DOMContentLoaded',()=>{const m=document.querySelector('#root>main');if(!m)return done();const see=()=>{if(!m.isConnected&&document.querySelector('#root .brand,#root .ws')){done();o.disconnect()}},o=new MutationObserver(see);o.observe(document.querySelector('#root'),{childList:true,subtree:true})});setTimeout(done,12000)}</script>`;
const OLD_HOME = '<link rel="canonical" href="https://safaritechlab.com/" />';

// On the real route, a fetch to our own zone goes straight to the origin (Railway). On a test address
// (workers.dev) the same request is sent to the public site by name, so the router can be proven before the switch.
function hq(request, url) {
  if (url.hostname === 'safaritechlab.com') return fetch(request);
  return fetch(new Request(APEX + url.pathname + url.search, request));
}

async function notHere(env, status) {
  const page = await env.SITE.fetch(new Request(SITE + '/404')).catch(() => null);
  return new Response(page ? await page.text() : 'Not found', { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const to = request.method === 'GET' || request.method === 'HEAD' ? moved(url.pathname) : null;
    if (to) return Response.redirect(url.origin + to + url.search, 301);
    if (toSite(url.pathname)) {
      const r = await env.SITE.fetch(new Request(SITE + url.pathname + url.search, request), { redirect: 'manual' }).catch(() => null);
      if (r && r.status < 500) {
        const o = new Response(r.body, r);
        o.headers.delete('x-robots-tag');
        const l = o.headers.get('location');
        if (l) o.headers.set('location', l.replace(SITE, url.origin));
        return o;
      }
    }
    if (request.method === 'GET' || request.method === 'HEAD') {
      const tool = toolMoved(url.pathname);
      if (tool) return Response.redirect(url.origin + tool, 301);
      if (gone(url.pathname)) return notHere(env, 410);
    }
    if (toHq(url.pathname)) return hq(request, url);
    if (url.pathname === '/sitemap-tools.xml') {
      const x = await (await fetch(PAGES + '/sitemap.xml')).text();
      return new Response(x, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
    }

    let res;
    try {
      res = await fetch(new Request(PAGES + url.pathname + url.search, request), { redirect: 'manual' });
    } catch {
      res = null;
    }
    // If the new site is down, the old public site still answers rather than an error page.
    if (!res || res.status >= 500) return hq(request, url);

    // Pages answers an unknown path with the app's HTML. For a file-looking path that means "not ours":
    // let HQ try, so an HQ asset we did not list still loads.
    const fileLike = /\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith('.html');
    if (fileLike && request.method === 'GET' && (res.headers.get('content-type') || '').includes('text/html')) {
      const alt = await hq(request, url);
      if (alt.ok && !(alt.headers.get('content-type') || '').includes('text/html')) return alt;
    }

    const out = new Response(res.body, res);
    out.headers.delete('x-robots-tag'); // the staging address is "noindex"; the real domain is not
    const loc = out.headers.get('location');
    if (loc && loc.startsWith(PAGES)) out.headers.set('location', url.origin + loc.slice(PAGES.length));
    if (request.method === 'GET' && out.status === 200 && (out.headers.get('content-type') || '').includes('text/html')) {
      const page = await out.text();
      if (page.includes(OLD_HOME)) return notHere(env, 404); // an address nobody has: say so, instead of showing the app as if it existed
      out.headers.delete('content-length');
      out.headers.delete('etag');
      return new Response(page.replace('</head>', OPENING + HOME_LINKS + '</head>').replace('<div id="root"><main>', '<div id="root"><main data-plain>'), out);
    }
    return out;
  }
};
