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

## Where we stand
- LIVE 2026-12-29: 161 tools became 48 in five folders (42 kept, 26 merged as tabs, 93 cut), 6 new: signature and stamp,
  sign a PDF, itinerary, remove a background (U-2-Net small in the browser), WhatsApp messages, how to pay us card.
- Branch `site/useful-48-2026-12-29` holds what is live. The pull request to main waits for the founder.

## Prove and put live
1. `npm run build` (low memory: `GOGC=30 GOMAXPROCS=3 NODE_OPTIONS=--max-old-space-size=2500`), `npx vitest run src/pages/tools/desk`.
2. `npx wrangler pages dev dist --port 8788`, `node scripts/desk-proof.mjs http://localhost:8788 desk-proof-out`, then
   `proof-kit/twenty_phones.py http://localhost:8788 <out> /tools ...`.
3. `npx wrangler pages deploy dist --project-name safari-tools --branch main` = LIVE. Front door: `node edge/front.check.mjs`,
   `npx wrangler deploy -c edge/wrangler.toml`.
Go back: `npx wrangler rollback d37f4406-6624-4aef-9cb3-4ba8f6debcd0 --name safaritechlab-front` and, in Cloudflare Pages,
roll back safari-tools to the deployment before 2026-12-29.
- Who joined: `node scripts/companies.mjs` (add `news` for those who said yes to messages). Private, never commit it.

## Next steps
1. A lawyer reads /terms and /privacy (Kenya and Tanzania data rules).
2. Watch the votes; build the first hosted thing people ask for.
3. The offers marked "Tell us" open the enquiry form; give each app its own page when it exists.
