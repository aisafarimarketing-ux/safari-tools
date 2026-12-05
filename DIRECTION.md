# Safari Tools - DIRECTION

Last updated: 2026-12-06

## What this is
Free browser tools (PDF, image, video, data) under the Safari Tech Lab brand, used to win visitors and
optional leads for our apps. It is a fork of iib0011/omni-tools (MIT). We brand it and do not rebuild its tools.
Target domain is tools.safaritechlab.com. Today it runs only on staging at pages.dev.

## Ground rules
- Files never leave the browser. The only server code is `functions/api/*`: a page and use counter (path plus event,
  no cookies, no IPs), an optional lead form, and an aggregate summary.
- Look (founder, 2026-12-05): copy jellykit.site's look, feel and motion: sidebar of categories, ink outlines, hard
  offset shadows, yellow drop card, mono labels, hover lifts -2px and press sinks +3px (90/150/220 ms, cubic-bezier(.2,.8,.2,1)).
  Archivo + Albert Sans + IBM Plex Mono, self-hosted (their Inter is banned). Light only, no green. Tokens: src/components/index.css.
- No paid AI, no sign-up, no Docker or Railway. Free Cloudflare tier only.
- Keep the MIT notice (LICENSE, NOTICE, /licenses.html, footer line).
- Production DNS, the D1 database, the Turnstile key and lead forwarding all need the founder's go.

## Where we stand
- The home page shows our apps. The "Free tools" button opens /tools, the full directory. The old landing page
  (Hero + Categories) is gone, and category pages and tool pages use the same look. Ctrl+K searches tools. On
  phones there is a bottom tab bar. "Drop anything" sniffs the file type and opens the chosen tool with the file
  already loaded.
- 126 tools live on staging. remove-background is excluded because it uses AGPL img.ly code and an
  ~80 MB model from staticimgly.com.
- Every tool page is prerendered with its own title, description, canonical URL and crawlable text, and links to
  the right Safari Tech Lab apps. sitemap.xml has 141 URLs and robots.txt is in place. `*.pages.dev` sends
  `X-Robots-Tag: noindex`.
- Cloudflare limits: the largest file we serve is gs-worker.wasm at 13.3 MiB (self-hosted, fetched at build by
  `scripts/vendor.mjs` with a pinned hash). ffmpeg-core.wasm is 32.2 MiB, over the 25 MiB cap, so the 21 ffmpeg
  tools (video, audio, video-to-gif, and image resize and rotate) stream it from unpkg.com.
- External requests seen in tests: unpkg.com (ffmpeg core, video and audio only). Code paths not covered by the
  test also call cdn.jsdelivr.net (Tesseract OCR data for image-to-text), cdnjs.cloudflare.com (pdf.js worker for
  PDF Form Builder) and challenges.cloudflare.com (Turnstile, lead form only). Iconify icons are bundled.
  Every request is a GET with an empty body.
- Lead flow: a successful download or copy opens an optional panel. It posts to `/api/lead`, which checks
  Turnstile, then sends the lead to the live public `POST safaritechlab.com/api/apps-signup`. The lead lands in
  Card Desk under list "Safari Apps" as STL-13 Safari PDF or STL-14 Safari Convert, with status NEW, and Lead
  Keeper picks it up from Card Desk. D1 keeps only the source page, business category, consent and a qualified
  flag, with no name or contact. Forwarding is OFF (`LEAD_FORWARD=off`), so staging accepts leads as a dry run.
- Project Billion: `GET /api/summary?days=30` returns views, uses and leads by day and page, plus leads by category.
  `node scripts/pull-summary.mjs <url> <project-billion>/data/safari-tools.json` saves it as a file.

## Next steps
0. safaritechlab.com + /apps restyled to this look: safari-hq PR #12 (branch site/jelly-landing-2026-12-05, 3b52293),
   source project-billion/docs/stl-landing.src.html (a1df9a5), rebuild with `python tools/build-landing.py --site ../safari-hq-jelly`.
   NOT live. Needs founder go, then merge #12 and `railway up --service safari-hq` from a clean main worktree (HQ DIRECTION.md).
1. Founder go to create D1 `safari-tools`. Then run `npx wrangler d1 create safari-tools`, run
   `npx wrangler d1 execute safari-tools --remote --file schema.sql`, bind it as `DB` in the Pages project, and redeploy.
2. Founder go to create a Turnstile widget for `safari-tools.pages.dev` and `tools.safaritechlab.com`. The site
   key goes in the build as `VITE_TURNSTILE_SITE_KEY`. The secret is set with
   `npx wrangler pages secret put TURNSTILE_SECRET --project-name safari-tools`.
3. Founder go to switch on lead forwarding (`LEAD_FORWARD=on`) and add the custom domain tools.safaritechlab.com.
4. After the domain is live, the founder submits sitemap.xml to Search Console.

## Open decisions
- Video and audio tools depend on unpkg (32 MB on first use, heavy on phones). We can keep them, move them to
  a "desktop" label, or drop them.
- Compress PDF and Protect PDF use Ghostscript, which is AGPL. This is fine while the fork stays public; drop
  them if the source ever goes private.
- Jev is not called, because that is a paid API. Lead Keeper does the routing from Card Desk. The "qualified"
  flag (operator, camp, agent, supplier) is a plain rule.
- apps-signup rate-limits to 5 per minute per IP, and every lead forwarded from the Worker shares one IP bucket.
  That is fine at pilot volume.
- English only for now. The other locales were removed.
