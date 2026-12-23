#!/usr/bin/env bash
# Optional regeneration of checked-in responsive variants with libwebp.
set -eu
cd "$(dirname "$0")/.."
temp=$(mktemp -d)
trap 'rm -f "$temp/source.png"; rmdir "$temp"' EXIT
mkdir -p assets/plates assets/lessons
dwebp -quiet library/plates.webp -o "$temp/source.png"
index=0
for id in library data systems patterns ai filament pydd pydump; do
  x=$((index%3*512))
  y=$((index/3*342))
  for width in 240 512; do
    cwebp -quiet -m 6 -q 87 -crop "$x" "$y" 512 340 -resize "$width" 0 "$temp/source.png" -o "assets/plates/$id-$width.webp"
  done
  index=$((index+1))
done
for id in btree modules channels; do
  dwebp -quiet "library/$id.webp" -o "$temp/source.png"
  for width in 240 432 768; do
    cwebp -quiet -m 6 -q 84 -resize "$width" 0 "$temp/source.png" -o "assets/lessons/$id-$width.webp"
  done
done
