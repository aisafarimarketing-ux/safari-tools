# Safari Tech Lab free tools (repo safari-tools) - DIRECTION

Last updated: 2026-12-29

## What this is
The free tools of safaritechlab.com (`/tools`, `/my-company` and each tool) and the front-door Worker for the whole
domain (`edge/front.js`). The home page and company pages live in the private repo safaritechlab-site.
A fork of iib0011/omni-tools (MIT) plus our own desk tools. This repo is PUBLIC: no Studio code, no client data.

## Ground rules
- `src/config/useful.json` is the one list: name, sentence, folder, "you get", door, tabs, offer, old addresses
  (`moved` = 301, `gone` = 410). Add or cut a tool there. `useful.test.ts` fails when the list and the code disagree.
- Files, logo, signature, stamp and bank details never leave the browser (`desk.*` in localStorage).
- One question, once: a tool with `door: true` asks company, email and WhatsApp at the first download (`lib/folder.ts`,
  `components/Door.tsx`). Messages need their own tick, never pre-ticked. If our server fails, the download still happens.
- `/api/company` stores those details in D1 `companies`: token to delete, 24 months at most, no way to read it from outside.
- Signature and stamp go on a paper only when the person ticks them. Own signature and own company's stamp only.
- The offer comes after the work is done (`Done` in Door.tsx). No billing yet: paid extras are votes, never a price.
- What needs a server is a vote (`src/config/ideas.json`). Requests are stored hidden (`requests.shown = 0`) until approved.
- Change what we collect = change /privacy and /terms in safaritechlab-site first.
- Look: the site's (cream, ink outline, hard shadow, yellow word, folder tabs). Light only, no green, no sparkle. Text 13px or more.
- Keep licence notices: LICENSE, NOTICE, /licenses.html.

## Where we stand (LIVE 2026-12-29)
- 49 tools, 103 things on `/tools`: one screen, tabs with totals, pictures, pages instead of scrolling (`src/pages/free-tools`).
  Tool pictures: `scripts/tool-pictures.mjs` makes `public/tiles/*.jpg` from the tools' own output.
- Papers (`src/papers/`): 8 looks (3 free, 5 paid) on 6 papers: invoice, voucher, itinerary, rooming list, 20 forms, pay card.
  One-screen editor, preview, print, share, picture, My papers (on the device). Paid looks can be tried, not downloaded, on the real domain.
- Digital card (`src/cards/card.ts`): download as a small website, or ask us to host it (a vote until hosting exists).
- Fonts and photos live in `/paper-kit/`. NEVER use `/papers/`, `/media/`, `/hq/`: on the real domain those belong to Safari HQ (edge/front.js).
- Branch `site/papers-2026-12-29` holds what is live; the pull request to main waits for the founder.

## Prove and put live
1. `npm run build` (low memory: `GOGC=30 GOMAXPROCS=3 NODE_OPTIONS=--max-old-space-size=2500`), `npx vitest run src/pages/tools/desk`.
2. `npx wrangler pages dev dist --port 8788`, `node scripts/desk-proof.mjs http://localhost:8788 desk-proof-out`, then
   `proof-kit/twenty_phones.py http://localhost:8788 <out> /tools ...`.
3. `bash scripts/preview.sh` = the founder's preview link. `node scripts/papers-proof.mjs <url> <out>` then `python scripts/papers-pairs.py <out>`.
   After going live, make a paper ON the live address and look at it: a page that opens (200) can still miss its fonts.
4. `npx wrangler pages deploy dist --project-name safari-tools --branch main` = LIVE. Front door: `node edge/front.check.mjs`,
   `npx wrangler deploy -c edge/wrangler.toml`.
Go back: `npx wrangler rollback d37f4406-6624-4aef-9cb3-4ba8f6debcd0 --name safaritechlab-front` and, in Cloudflare Pages,
roll back safari-tools to the deployment before 2026-12-29.
- Who joined: `node scripts/companies.mjs` (add `news` for those who said yes to messages). Private, never commit it.

## Next steps
1. Founder decides how paid looks are sold (advice: once per look). Then cards and signs, marketing and stamps get the looks.
2. Hosting for digital cards: one link, edited by the owner (model: the private zohar-digital-card project).
3. A lawyer reads /terms and /privacy (Kenya and Tanzania data rules).
4. Watch the votes; build the first hosted thing people ask for.
5. The offers marked "Tell us" open the enquiry form; give each app its own page when it exists.
