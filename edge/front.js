// safaritechlab.com front door (Cloudflare Worker on the route safaritechlab.com/*).
// The new home, the free tools and their small APIs come from the Pages project. Everything Safari HQ's public
// site still owns (sign-up, enquiry, booking, claim links, /apps, /privacy and their assets) goes on to Railway
// exactly as before. hq.safaritechlab.com is not on this route and is untouched.
// Roll back: remove the route (or grey-cloud the apex DNS record) and the old site answers again.
const PAGES = 'https://safari-tools.pages.dev';
const APEX = 'https://safaritechlab.com';

// Source: safari-hq src/proxy.ts (PUBLIC_PREFIXES, publicApiAllowed) and its public/ folder, read 2026-12-06.
const HQ_PAGES = ['/products', '/about', '/solutions', '/enquiry', '/privacy', '/claim', '/book', '/apps', '/site'];
const HQ_PREFIXES = ['/_next/', '/apps-photos/', '/media/', '/papers/', '/hq/', '/.well-known/', '/api/claim/', '/api/book/', '/vendor/gsap'];
const HQ_EXACT = new Set([
  '/api/apps-signup', '/api/enquiry', '/api/book', '/api/site-health', '/api/health', '/api/site-event',
  '/sw.js', '/offline.html', '/og.png', '/brand-tokens.css', '/favicon.ico', '/favicon-16.png', '/favicon-32.png',
  '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/icon.svg', '/apple-icon.png', '/opengraph-image.png',
  '/card-header.svg', '/lockup.svg', '/lockup-on-light.svg', '/lockup-plaque.svg', '/lockup-plaque-company.svg',
  '/lockup-plaque-on-light.svg', '/mark.svg', '/mark-company.svg', '/mark-mono.svg', '/mark-on-light.svg', '/seal.svg'
]);

export const toHq = (p) => HQ_EXACT.has(p) || HQ_PREFIXES.some((x) => p.startsWith(x)) || HQ_PAGES.some((x) => p === x || p.startsWith(x + '/'));

// On the real route, a fetch to our own zone goes straight to the origin (Railway). On a test address
// (workers.dev) the same request is sent to the public site by name, so the router can be proven before the switch.
function hq(request, url) {
  if (url.hostname === 'safaritechlab.com') return fetch(request);
  return fetch(new Request(APEX + url.pathname + url.search, request));
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (toHq(url.pathname)) return hq(request, url);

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
    return out;
  }
};
