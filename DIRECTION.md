# Safari Tech Lab site (repo safari-tools) - DIRECTION

Last updated: 2026-12-06

## What this is
The public front of safaritechlab.com: one box to type, speak or add a file, our apps, and free tools sorted by
what an operator is doing at the desk. It is a fork of iib0011/omni-tools (MIT) plus our own "Safari desk" tools.
Founder decision 2026-12-06: this site becomes safaritechlab.com itself. Staging: https://safari-tools.pages.dev.

## Ground rules
- Files never leave the browser. Server code is only `functions/api/*`: page and use counter (no cookies, no IPs),
  optional lead form, summary, `today` (rates + weather, cached 1 h) and `ideas` (votes and tool requests).
- Look (founder, 2026-12-05, "the jelly look stays"): sidebar, ink outlines, hard offset shadows, yellow card, mono
  labels, hover -2px / press +3px. Archivo + Albert Sans + IBM Plex Mono. Light only, no green. Smallest text 13px.
- Sorted by job, not file type: `src/lib/jobs.ts` (six jobs, the words operators say, recent tools). New tools go
  in `src/pages/tools/desk/<slug>/` (meta.ts + index.tsx), a name in `public/locales/en/desk.json`, a job in
  jobs.ts, a case in `scripts/desk-proof.mjs`, then `node scripts/icons.mjs`.
- No sign-up, no billing, no paid AI. Hosted services are only vote items until the founder lifts NO BILLING YET.
- A visitor's tool request is stored hidden (`requests.shown = 0`) and shown to others only after we approve it.
- Document templates (`src/config/templates.json`): each written in our own words from at least 3 published
  documents, sources shown on the page, legal ones carry a "have a lawyer check" line. Never copy a source's text.
- Keep licence notices: LICENSE, NOTICE, /licenses.html (OmniTools MIT, StPageFlip MIT, Excalidraw MIT, data credits).

## Where we stand
- Branch `site/desk-home-2026-12-06` (PR to main): home with ask box, Today rail, vote board, /jobs/:id pages and
  37 desk tools under /desk/*. 152 tools in the build.
  - Quote: quote and margin, currency, invoice/quotation/proforma/receipt/purchase order/credit note, rate sheet PDF
    to Excel, raise or lower rates, nights and child ages.
  - Document: PDF page numbers, PDF stamp, zip, unzip. Photo: circle or square, remove location, social sizes.
  - People: contact QR, WhatsApp link, notes and stickies, sketch board (Excalidraw), voice note recorder.
  - Market: email and newsletter designer, brochure as a flip book (StPageFlip).
  - Guest: guest time, rooming list, guest voucher, forms and checklists (8 templates as Word/PDF/text),
    miles-pounds-Fahrenheit, guest Wi-Fi QR.
- Front door for the real domain: `edge/front.js` (Worker `safaritechlab-front`, route `safaritechlab.com/*`
  already attached). It serves this site and passes Safari HQ's public paths to Railway unchanged. Proven on its
  test address with `node edge/front.proof.mjs https://safaritechlab-front.aisafarimarketing.workers.dev`.
- D1 `safari-tools` bound as `DB`. Turnstile not set, `LEAD_FORWARD=off`: the lead form is still a dry run.
- Proof: `node scripts/desk-proof.mjs <url> <out>` (41 cases x desktop + Pixel 7), `fit_shots.py`,
  `node scripts/contrast.mjs`, `npx vitest run`, `node edge/front.check.mjs`. Set CHROME to a headless shell.
- Deploy staging: `npm run build` then `npx wrangler pages deploy dist --project-name safari-tools --branch main`.
  Deploy the front door: `npx wrangler deploy -c edge/wrangler.toml`.

- Home highlights (2026-12-06): "New, free and ready to use" (built tools from `src/config/ideas.json`, status ready),
  "We run it for you" (hosted services, status test: an "I want this" count plus a link to the sign-up page; none
  of them is running yet), and the rail's "What is still missing?" (status next + approved requests).
- Outside requests by design: Google Fonts when a font is picked in the poster maker (founder asked for all
  Google Fonts), cdn.jsdelivr.net for the card scanner's reading engine, unpkg for ffmpeg.

- Positioning (2026-12-06, from the founder's plan): sell "beautiful, ready business tools for safari", not a tool
  count. Home headline "What are we creating today?", then "Most useful" action tiles.
- "Your details once": `src/lib/company.ts` keeps the company profile and one of six looks (Serengeti, Luxury,
  Editorial, Ocean, Terracotta, Modern; no green) in the browser. The Free Safari Business Kit makes eight assets
  from it, and the voucher, rooming list, invoice, forms, review card, pickup sign and room cards open pre-filled.
  Every PDF goes through `pdfdoc.ts` (band, tint, heading font from the look); forms use `kit.ts textPdf`
  (title panel, write-in boxes, tick boxes).
- Forms library: 20 templates in three groups (`src/config/templates.json`). Eight of the twelve added later had no
  safari-specific source; each says so in its note on the page.
- NOT done, founder decision needed: Safari Studio's own text editor across the site. Studio is a private repo and
  this repo is public, so copying the editor here would publish Studio code.

## Next steps
1. THE SWITCH (one click, founder, Cloudflare dashboard, zone safaritechlab.com):
   a. SSL/TLS > Overview must say Full or Full (strict). If it says Flexible or Off, stop and tell Claude.
   b. DNS > Records > the `safaritechlab.com` (@) record > Edit > Proxy status ON (orange cloud) > Save.
   Then run `node edge/front.proof.mjs https://safaritechlab.com`. Roll back = switch the cloud back to grey.
   After the switch update safari-hq `src/lib/incidents.ts:21` (it monitors the apex) and merge PR #12 for /apps.
2. Voice to text (Whisper) and translation in the browser: both need a 40 to 150 MB model download per visitor
   (transformers.js, Apache-2.0; Whisper MIT). Build and prove on a fast line, or run them as a hosted service.
3. Park fee calculator: only from the authority's own tariff (see memory safari-authority-tariff-capture), never
   from a reprint. It is the planned Safari Park Fees app, not a quick tool.
4. Word and PowerPoint to PDF, business card scanner, packing list sender, review QR: by votes.
5. Turnstile key, then `LEAD_FORWARD=on` (founder go), then Search Console sitemap.

## Open decisions
- Hosted stack the founder named, licences checked 2026-12-06: Twenty CRM (AGPL-3.0, some files commercial),
  open-design (Apache-2.0), Chatwoot (MIT outside enterprise/), Ghost (MIT), listmonk (AGPL-3.0), Postiz (AGPL-3.0),
  LibreTranslate (AGPL-3.0), whisper.cpp (MIT). AGPL ones may be hosted and sold; changes to their code must be
  published. All need a server, so they live in a separate hosted project and wait on the billing decision.
- Video and audio tools pull ffmpeg (32 MB) from unpkg on first use: keep, label "desktop", or drop.
- Compress PDF and Protect PDF use Ghostscript (AGPL): fine while this repo is public.
- The say-it button uses the browser's speech service (in Chrome the audio goes to Google). The page says so.

## Recent work
- 2026-12-06 (later): front-door Worker built and proven; 14 more desk tools; templates researched from real
  documents; Excalidraw and StPageFlip added; rooming list fixed for phones.
- 2026-12-06: studied jellykit.org (559 tools) against ours; home re-sorted by desk job; first 12 desk tools;
  Today rail; vote board; D1 created; brand on the site changed to "Safari Tech Lab".
- 2026-12-05: jellykit look across the site; apps-first home; drop-anything hand-off; safari-hq PR #12 opened.
