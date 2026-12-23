#!/bin/sh
# render.sh <in.svg> <out.png> <taille> : rendu fidèle (clipPath) via Chrome headless
set -e
in=$(realpath "$1"); out=$(realpath -m "$2"); size=$3
tmp="$(dirname "$in")/.render.html"
printf '<html><body style="margin:0;background:transparent"><img src="%s" width="%s" height="%s"></body></html>' "$(basename "$in")" "$size" "$size" > "$tmp"
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --default-background-color=00000000 \
  --window-size="$size,$size" --screenshot="$out" "file://$tmp" >/dev/null 2>&1
rm -f "$tmp"
