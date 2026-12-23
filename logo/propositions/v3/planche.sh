#!/bin/sh
# Régénère les SVG des 3 variantes et la planche comparaison.png (actuelle + variantes :
# grand en carré arrondi, lanceur Android rond 96 px, 48 px, rond 48 px)
set -e
cd "$(dirname "$0")"
node make_v3.js >/dev/null
mkdir -p .tmp
python3 ../../make_logo.py .tmp/actuel.svg
python3 ../../make_logo.py .tmp/actuel-mask.svg mask:0.78
cp variante-*-full.svg variante-*-mask.svg .tmp/
row() { printf '<div class="row"><b>%s</b><img class="big" src="%s"><span class="launch"><img src="%s"></span><img class="small" src="%s"><span class="launch s48"><img src="%s"></span></div>' "$1" "$2" "$3" "$2" "$3"; }
{
  printf '<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#E4EADD;font-family:system-ui;color:#1C2A21;width:900px}h1{font:400 26px Georgia,serif;margin:0 0 4px}p{margin:0 0 14px;color:#55665A}'
  printf '.hd,.row{display:grid;grid-template-columns:220px 220px 150px 110px 110px;align-items:center;gap:10px}.hd span{font-weight:700;font-size:13px;text-align:center}.row{background:#F9FBF5;border-radius:16px;padding:10px 12px;margin-bottom:10px}.row b{font-size:16px}'
  printf '.big{width:200px;height:200px;border-radius:22%%;justify-self:center}.small{width:48px;height:48px;border-radius:22%%;justify-self:center}'
  printf '.launch{width:96px;height:96px;border-radius:50%%;overflow:hidden;display:block;justify-self:center;position:relative}.launch img{position:absolute;width:144px;height:144px;left:-24px;top:-24px}.s48{width:48px;height:48px}.s48 img{width:72px;height:72px;left:-12px;top:-12px}</style>'
  printf '<h1>Icône v3 : mésange devant un calendrier</h1><p>Grand (carré arrondi) · lanceur Android rond 96 px · 48 px · rond 48 px</p>'
  printf '<div class="hd"><i></i><span>Grand</span><span>Lanceur rond 96 px</span><span>48 px</span><span>Rond 48 px</span></div>'
  row 'Actuelle' actuel.svg actuel-mask.svg
  while IFS= read -r line; do n=${line%% *}; row "$line" variante-$n-full.svg variante-$n-mask.svg; done < noms.txt
} > .tmp/planche.html
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=950,1290 --screenshot="$PWD/comparaison.png" "file://$PWD/.tmp/planche.html" >/dev/null 2>&1
# contrôle : premier plan + disque sûr (rayon 156) en pointillé, en grand
printf '<body style="margin:0;display:flex;gap:8px;background:#ddd">' > .tmp/check.html
for n in 1 2 3 4; do printf '<div style="position:relative;width:360px;height:360px"><img src="variante-%s-mask.svg" style="width:360px;height:360px"><svg viewBox="0 0 512 512" style="position:absolute;inset:0"><circle cx="256" cy="256" r="156" fill="none" stroke="#E33" stroke-width="2" stroke-dasharray="8 6"/></svg></div>' $n >> .tmp/check.html; done
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=1464,360 --screenshot="$PWD/.tmp/check.png" "file://$PWD/.tmp/check.html" >/dev/null 2>&1
echo ok
