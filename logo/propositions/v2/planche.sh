#!/bin/sh
# Régénère les SVG des 5 concepts (complet, fond, premier plan, maskable) et la planche comparaison.png
set -e
cd "$(dirname "$0")"
mkdir -p .tmp
python3 ../../make_logo.py .tmp/actuel.svg
python3 ../../make_logo.py .tmp/actuel-mask.svg mask:0.78
for n in 1 2 3 4 5; do
  for m in full bg fg mask; do python3 make_v2.py $n concept-$n-$m.svg $m; done
  cp concept-$n-full.svg concept-$n-mask.svg .tmp/
done
row() { printf '<div class="row"><b>%s</b><img class="big" src="%s"><span class="launch"><img src="%s"></span><img class="small" src="%s"><span class="launch s48"><img src="%s"></span></div>' "$1" "$2" "$3" "$2" "$3"; }
{
  printf '<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#E4EADD;font-family:system-ui;color:#1C2A21;width:880px}h1{font:400 26px Georgia,serif;margin:0 0 4px}p{margin:0 0 14px;color:#55665A}'
  printf '.hd,.row{display:grid;grid-template-columns:200px 220px 150px 110px 110px;align-items:center;gap:10px}.hd span{font-weight:700;font-size:13px;text-align:center}.row{background:#F9FBF5;border-radius:16px;padding:10px 12px;margin-bottom:10px}.row b{font-size:17px}'
  printf '.big{width:200px;height:200px;border-radius:22%%;justify-self:center}.small{width:48px;height:48px;border-radius:22%%;justify-self:center}'
  printf '.launch{width:96px;height:96px;border-radius:50%%;overflow:hidden;display:block;justify-self:center;position:relative}.launch img{position:absolute;width:144px;height:144px;left:-24px;top:-24px}.s48{width:48px;height:48px}.s48 img{width:72px;height:72px;left:-12px;top:-12px}</style>'
  printf '<h1>Icône v2 : 5 concepts</h1><p>Grand (carré arrondi) · lanceur Android rond 96 px · 48 px · rond 48 px</p>'
  printf '<div class="hd"><i></i><span>Grand</span><span>Lanceur rond 96 px</span><span>48 px</span><span>Rond 48 px</span></div>'
  row 'Actuelle' actuel.svg actuel-mask.svg
  i=1; for name in "1 · L’aile-page" "2 · Perchée sur le 1" "3 · Le jour entouré" "4 · La grille-oiseau" "5 · Le nid-agenda"; do row "$name" concept-$i-full.svg concept-$i-mask.svg; i=$((i+1)); done
} > .tmp/planche.html
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=930,1560 --screenshot="$PWD/comparaison.png" "file://$PWD/.tmp/planche.html" >/dev/null 2>&1
echo ok
