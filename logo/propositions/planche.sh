#!/bin/sh
# Régénère les SVG des propositions et la planche comparaison.png
# (actuel + A, B, C ; grand en carré arrondi, lanceur Android rond à 96 px, petit à 48 px)
set -e
cd "$(dirname "$0")"
K=0.78   # échelle du premier plan pour la zone sûre (icône adaptative / maskable)
mkdir -p .tmp
python3 ../make_logo.py .tmp/actuel.svg
python3 ../make_logo.py .tmp/actuel-mask.svg mask:$K
for p in a b c; do
  python3 make_icon.py $p proposition-$p.svg
  python3 make_icon.py $p proposition-$p-fg.svg fg:$K
  python3 make_icon.py $p proposition-$p-mask.svg mask:$K
  cp proposition-$p.svg proposition-$p-mask.svg .tmp/
done
row() { # $1 titre, $2 svg complet, $3 svg masque
  printf '<div class="row"><b>%s</b><img class="big" src="%s"><span class="launch"><img src="%s"></span><img class="small" src="%s"><span class="launch s48"><img src="%s"></span></div>' "$1" "$2" "$3" "$2" "$3"
}
{
  printf '<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#E4EADD;font-family:system-ui;color:#1C2A21;width:900px}h1{font:400 26px Georgia,serif;margin:0 0 4px}p{margin:0 0 16px;color:#55665A}'
  printf '.hd,.row{display:grid;grid-template-columns:200px 264px 150px 100px 100px;align-items:center;gap:10px}.hd span{font-weight:700;font-size:13px;text-align:center}.row{background:#F9FBF5;border-radius:16px;padding:12px;margin-bottom:12px}.row b{font-size:17px}'
  printf '.big{width:240px;height:240px;border-radius:22%%;justify-self:center}.small{width:48px;height:48px;border-radius:22%%;justify-self:center}'
  printf '.launch{width:96px;height:96px;border-radius:50%%;overflow:hidden;display:block;justify-self:center;position:relative}.launch img{position:absolute;width:144px;height:144px;left:-24px;top:-24px}.s48{width:48px;height:48px}.s48 img{width:72px;height:72px;left:-12px;top:-12px}</style>'
  printf '<h1>Icône : actuelle et 3 propositions</h1><p>Grand (carré arrondi) · lanceur Android (masque rond, 96 px) · petit (48 px) · lanceur rond (48 px)</p>'
  printf '<div class="hd"><i></i><span>Grand</span><span>Lanceur rond 96 px</span><span>48 px</span><span>Rond 48 px</span></div>'
  row 'Actuelle' actuel.svg actuel-mask.svg
  row 'A · Perchée sur la page' proposition-a.svg proposition-a-mask.svg
  row 'B · Éphéméride' proposition-b.svg proposition-b-mask.svg
  row 'C · Devant le calendrier' proposition-c.svg proposition-c-mask.svg
} > .tmp/planche.html
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --window-size=950,1330 --screenshot="$PWD/comparaison.png" "file://$PWD/.tmp/planche.html" >/dev/null 2>&1
echo ok
