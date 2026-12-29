#!/usr/bin/env bash
# Put the build that is on the preview link live, wait until the real address serves it, and prove its fonts and photos load there.
# Only after the founder says push. Undo: Cloudflare Pages, project safari-tools, roll back to the deployment before this one.
set -euo pipefail
cd "$(dirname "$0")/.."
want=$(grep -o 'assets/index-[^"]*\.js' dist/tools.html | head -1)
preview=$(curl -s "https://papers.safari-tools.pages.dev/tools?$RANDOM" | grep -o 'assets/index-[^"]*\.js' | head -1)
[ "$want" = "$preview" ] || { echo "dist is not what the preview shows: run scripts/preview.sh first"; exit 1; }
npx wrangler pages deploy dist --project-name safari-tools --branch main > deploy.log 2>&1 || { tail -5 deploy.log; exit 1; }
for i in $(seq 1 60); do
  got=$(curl -s "https://safaritechlab.com/tools?$RANDOM" | grep -o 'assets/index-[^"]*\.js' | head -1)
  [ "$got" = "$want" ] && break; sleep 5
done
[ "$got" = "$want" ] || { echo "uploaded, but the live address still serves $got"; exit 1; }
# Every program file, not only the first: Cloudflare hands them out over some seconds.
for try in $(seq 1 12); do
  missing=$(ls dist/assets | grep -E '\.(js|css)$' | xargs -P 16 -I{} curl -s -o /dev/null -w '%{http_code} {}
' "https://safaritechlab.com/assets/{}" | grep -vc '^200' || true)
  [ "$missing" = 0 ] && break; sleep 5
done
[ "$missing" = 0 ] || { echo "$missing program files are missing on the live address"; exit 1; }
for f in /paper-kit/fonts/dmserif-400.ttf /paper-kit/photos/plain.jpg /tiles/poster.jpg; do
  curl -sf -o /dev/null -w "%{content_type} $f\n" "https://safaritechlab.com$f" | grep -E "^(font|image)" || { echo "BROKEN LIVE: $f"; exit 1; }
done
echo "live"
