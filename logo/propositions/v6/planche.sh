#!/bin/sh
# Planche comparaison.png : version A et positions v6, en grand, dans le rond du lanceur, puis à 48 px.
set -e
cd "$(dirname "$0")"
node make_v6.js
mkdir -p .tmp
cp ../v5/version-a-full.svg ../v5/version-a-mask.svg position-*.svg .tmp/
card() { printf '<div class="c"><b>%s</b><div class="r"><img class="big" src="%s"><div class="s"><span class="l"><img src="%s"></span><span class="l m"><img src="%s"></span></div></div></div>' "$1" "$2" "$3" "$3"; }
{
  printf '<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#E9ECE6;font-family:system-ui;color:#1C2A21;width:1240px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}'
  printf '.c{background:#fff;border-radius:18px;padding:16px 18px}.c b{font-size:19px;display:block;margin-bottom:12px}.r{display:flex;gap:20px;align-items:center}.big{width:230px;border-radius:22%%}.s{display:grid;gap:18px;justify-items:center}'
  printf '.l{width:92px;height:92px;border-radius:50%%;overflow:hidden;position:relative;display:block}.l img{position:absolute;width:150%%;left:-25%%;top:-25%%}.m{width:48px;height:48px}</style>'
  card 'A · Devant (v5)' version-a-full.svg version-a-mask.svg
  while read -r n nom; do card "$nom" position-$n-full.svg position-$n-mask.svg; done < noms.txt
} > .tmp/planche.html
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1288,690 --screenshot="$PWD/comparaison.png" "file://$PWD/.tmp/planche.html" >/dev/null 2>&1
rm -rf .tmp
