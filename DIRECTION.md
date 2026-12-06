# Safari Tech Lab site (repo safari-tools) - DIRECTION

Last updated: 2026-12-06

## What this is
The public front of safaritechlab.com: one box to type, speak or add a file, our apps, and free tools sorted by
what an operator is doing at the desk. It is a fork of iib0011/omni-tools (MIT) plus our own "Safari desk" tools.
Founder decision 2026-12-06: this site becomes safaritechlab.com itself (not tools.safaritechlab.com).
Today it runs only on staging: https://safari-tools.pages.dev.

## Ground rules
- Files never leave the browser. Server code is only `functions/api/*`: page and use counter (no cookies, no IPs),
  optional lead form, summary, `today` (rates + weather, cached 1 h) and `ideas` (votes and tool requests).
- Look (founder, 2026-12-05, "the jelly look stays"): sidebar, ink outlines, hard offset shadows, yellow card, mono
  labels, hover -2px / press +3px. Archivo + Albert Sans + IBM Plex Mono. Light only, no green. Smallest text 13px.
  Tokens: src/components/index.css.
- Sorted by job, not file type: `src/lib/jobs.ts` (six jobs, the words operators say, recent tools). Old categories
  stay under /tools for search engines.
- No sign-up, no billing, no paid AI. Paid/hosted services (inbox, blog, bulk email, social scheduler, rate sheet
  manager) are only items people can vote for until the founder lifts NO BILLING YET.
- A visitor's tool request is stored hidden (`requests.shown = 0`) and shown to others only after we approve it.
- Keep the MIT notice (LICENSE, NOTICE, /licenses.html, footer line).
- Data sources and their terms: Frankfurter v2 (rates, free for commercial use) and MET Norway (weather, CC BY 4.0,
  credit shown, called from our server with an identifying User-Agent). Open-Meteo's free tier is non-commercial: not used.

## Where we stand
- Branch `site/desk-home-2026-12-06`: new home (ask box: type / say / add a file; Today rail with rates, weather,
  clocks; "What should we build next?" votes and requests; our apps; free tools by job), /jobs/:id pages, and 12 new
  desk tools under /desk/*: zip, unzip, circle-or-square photo, contact QR (vCard), WhatsApp link, quote and margin,
  nights and child ages, guest time, photo for every social, invoice/proforma/receipt PDF, PDF page numbers, currency.
- 138 tools in the build (145 counting tools listed in two categories). remove-background stays excluded (AGPL + 80 MB).
- D1 `safari-tools` created 2026-12-06 and bound as `DB` (counts, leads without contacts, votes, requests).
- Turnstile is not set and `LEAD_FORWARD=off`: the lead form is still a dry run.
- Proof: `node scripts/desk-proof.mjs <url> <out>` (15 cases x desktop + Pixel 7, downloads checked),
  `python ~/.claude/skills/clean-sheet/fit_shots.py <url> <out> --root .home --scroll-ok`, `node scripts/contrast.mjs`,
  `npx vitest run` (706 tests). Set CHROME to an installed headless shell.
- Deploy staging: `npm run build` then `npx wrangler pages deploy dist --project-name safari-tools --branch main`.

## Next steps
1. Founder looks at staging and says go or lists changes.
2. Move safaritechlab.com to this site (needs founder go; it is live DNS). The apex is served by safari-hq on Railway
   today. Plan: Cloudflare route keeps these paths on Railway with the host kept: `/api/apps-signup`, `/api/enquiry`,
   `/api/book`, `/api/book/calendar`, `/api/claim/*`, `/api/site-health`, `/claim/*`, `/enquiry`, `/book`, `/apps`,
   `/products/*`, `/about`, `/solutions`, `/privacy`, `/_next/*`, `/apps-photos/*`, `/media/*`, `/papers/*`,
   `/vendor/gsap*`, `/og.png`. Everything else goes to Pages. hq.safaritechlab.com is untouched. Railway's
   `*.up.railway.app` host cannot be used as the origin (it is the private HQ host). safari-hq PR #12 is then only
   needed for /apps. Update `src/lib/incidents.ts:21` in safari-hq after the move.
3. Next tools by votes. Already asked for by the founder: email and newsletter designer (GrapesJS BSD-3 + MJML MIT),
   rate sheet PDF to Excel (door to SafariRate), park fees, brochure/magazine, sign a PDF, availability calendar.
4. Turnstile key, then `LEAD_FORWARD=on` (founder go), then Search Console sitemap.

## Open decisions
- Video and audio tools pull ffmpeg (32 MB) from unpkg on first use: keep, label "desktop", or drop.
- Compress PDF and Protect PDF use Ghostscript (AGPL): fine while this repo is public.
- Hosted services need a server; they will live in a separate project, not here. Licences checked 2026-12-06:
  Chatwoot MIT (outside enterprise/), Ghost MIT, listmonk AGPL-3.0, Postiz AGPL-3.0.
- The say-it button uses the browser's speech service (in Chrome the audio goes to Google). The page says so while
  listening. Drop the button if that is not acceptable.

## Recent work
- 2026-12-06: studied jellykit.org (559 tools) against ours; home re-sorted by desk job; 12 desk tools; Today rail;
  vote board; D1 created; brand on the site changed from "Safari Tools" to "Safari Tech Lab".
- 2026-12-05: jellykit look across the site; apps-first home; drop-anything hand-off; safari-hq PR #12 opened.
