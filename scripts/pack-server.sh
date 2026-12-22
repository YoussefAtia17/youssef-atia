#!/usr/bin/env bash
# Build the site for our own server (CT 101 on the Unosyn Proxmox host: Alpine Linux, x64, musl)
# and pack it as one file.
#   bash scripts/pack-server.sh [OUT.tgz]      (default: ./portfolio-standalone.tgz)
# "npm run deploy" does this and everything below with one button. By hand: copy it to ~/portfolio/ on the host and run there:
#   sudo bash ~/portfolio/redeploy-portfolio.sh 101
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-portfolio-standalone.tgz}; case "$OUT" in /*) ;; *) OUT="$PWD/$OUT" ;; esac
SITE_URL=https://youssef-atia.unosyn.com

# The Mac's image library (sharp) does not run on Linux: fetch the Linux build once, kept in a cache folder.
SHARP_VERSION=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("node_modules/sharp/package.json","utf8")).version)')
CACHE=${TMPDIR:-/tmp}/portfolio-sharp-linuxmusl-$SHARP_VERSION
if [ ! -d "$CACHE/node_modules/@img/sharp-linuxmusl-x64" ]; then
  rm -rf "$CACHE" && mkdir -p "$CACHE"
  (cd "$CACHE" && npm init -y >/dev/null && npm install --no-audit --no-fund --loglevel=error --os=linux --libc=musl --cpu=x64 "sharp@$SHARP_VERSION" >/dev/null)
fi

NEXT_PUBLIC_SITE_URL=$SITE_URL NEXT_TELEMETRY_DISABLED=1 npm run build

S=.next/standalone
rm -rf "$S"/node_modules/@img/sharp-darwin-* "$S"/node_modules/@img/sharp-libvips-darwin-*
mkdir -p "$S/node_modules/@img"
cp -R "$CACHE/node_modules/@img/sharp-linuxmusl-x64" "$CACHE/node_modules/@img/sharp-libvips-linuxmusl-x64" "$S/node_modules/@img/"
rm -rf "$S/public" && cp -R public "$S/"
rm -f "$S/public/palette-preview.html"
# Which build is live: the deploy dashboard (npm run deploy) compares this with the local code.
DIRTY=false; [ -z "$(git status --porcelain)" ] || DIRTY=true
printf '{"commit":"%s","dirty":%s,"builtAt":"%s"}\n' "$(git rev-parse --short HEAD)" "$DIRTY" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$S/public/version.json"
rm -rf "$S/.next/static" && mkdir -p "$S/.next" && cp -R .next/static "$S/.next/"
rm -rf "$S/.next/cache"
grep -q "$SITE_URL" "$S/.next/server/app/en.html" || { echo "!! site URL missing from the build"; exit 1; }
tar czf "$OUT" -C "$S" .
echo "packed $OUT ($(du -h "$OUT" | cut -f1)) for $SITE_URL"
