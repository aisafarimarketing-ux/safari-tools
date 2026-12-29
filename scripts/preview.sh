#!/usr/bin/env bash
# Build, then put the result on the founder's preview link. Stops at the first failure, and proves the link shows this step.
set -euo pipefail
cd "$(dirname "$0")/.."
export GOGC=30 GOMAXPROCS=2 NODE_OPTIONS=--max-old-space-size=2500
npm run build > build.log 2>&1 || { tail -4 build.log; echo "BUILD FAILED, nothing uploaded"; exit 1; }
unset NODE_OPTIONS
test -s dist/tools.html -a -s dist/my-papers.html -a -s dist/tiles/poster.jpg
for try in 1 2 3; do
  npx wrangler pages deploy dist --project-name safari-tools --branch papers > deploy.log 2>&1 && break
  echo "upload $try failed"; [ $try = 3 ] && { tail -5 deploy.log; exit 1; }; sleep 5
done
want=$(node -p "require('./src/config/progress.json').step")
for i in $(seq 1 20); do
  got=$(curl -s "https://papers.safari-tools.pages.dev/progress.json?$RANDOM" | node -p "try{JSON.parse(require('fs').readFileSync(0,'utf8')).step}catch{0}")
  [ "$got" = "$want" ] && { echo "preview shows step $got"; exit 0; }; sleep 3
done
echo "uploaded, but the link still shows step $got"; exit 1
