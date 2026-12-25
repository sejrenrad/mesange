#!/bin/sh
# Planche comparaison.png : icône actuelle et propositions, en grand, dans le lanceur rond, puis à 48 et 24 px.
set -e
cd "$(dirname "$0")"
node make_v4.js
mkdir -p .tmp
cp ../v3/variante-4-full.svg ../v3/variante-4-mask.svg proposition-*.svg .tmp/
row() { printf '<div class="row"><b>%s</b><img class="big" src="%s"><span class="l"><img src="%s"></span><span class="l m"><img src="%s"></span><span class="l s"><img src="%s"></span><img class="t" src="%s"></div>' "$1" "$2" "$3" "$3" "$3" "$2"; }
{
  printf '<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#E4EADD;font-family:system-ui;color:#1C2A21;width:900px}h1{font:400 26px Georgia,serif;margin:0 0 14px}'
  printf '.row{display:grid;grid-template-columns:200px 240px 150px 110px 80px 60px;align-items:center;justify-items:center;background:#F9FBF5;border-radius:16px;padding:12px;margin-bottom:10px}.row b{font-size:17px;justify-self:start}'
  printf '.big{width:210px;border-radius:22%%}.t{width:24px;border-radius:22%%}.l{width:108px;height:108px;border-radius:50%%;overflow:hidden;position:relative}.l img{position:absolute;width:150%%;left:-25%%;top:-25%%}.m{width:72px;height:72px}.s{width:48px;height:48px}</style><h1>Icône v4 : actuelle et 3 propositions</h1>'
  row 'Actuelle' variante-4-full.svg variante-4-mask.svg
  while IFS= read -r line; do n=${line%% *}; row "$line" proposition-$n-full.svg proposition-$n-mask.svg; done < noms.txt
} > .tmp/planche.html
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=950,1070 --screenshot="$PWD/comparaison.png" "file://$PWD/.tmp/planche.html" >/dev/null 2>&1
rm -rf .tmp
