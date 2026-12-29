#!/usr/bin/env bash
# Makes assets/pluck.icns from assets/icon.svg.
set -euo pipefail
cd "$(dirname "$0")/.."
set="out/pluck.iconset"
mkdir -p "$set"
sips -s format png -z 1024 1024 assets/icon.svg --out out/icon.png >/dev/null
for n in 16 32 128 256 512; do
  sips -z $n $n out/icon.png --out "$set/icon_${n}x${n}.png" >/dev/null
  sips -z $((n * 2)) $((n * 2)) out/icon.png --out "$set/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns "$set" -o assets/pluck.icns
