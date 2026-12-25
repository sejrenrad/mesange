#!/bin/sh
# Lance le navigateur trouvé sur la machine (Chrome ou Chromium), sans fenêtre. Usage : sh tools/chrome.sh <options> <page>
for c in "$MESANGE_BROWSER" google-chrome chromium-browser chromium; do
  if [ -n "$c" ] && command -v "$c" >/dev/null 2>&1; then exec "$c" --headless=new --disable-gpu --no-sandbox --no-first-run --hide-scrollbars --mute-audio "$@"; fi
done
echo "Il faut Chrome ou Chromium." >&2; exit 1
