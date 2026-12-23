#!/bin/sh
# Rend chaque oiseau de agenda.html en PNG (widgets et notifications Android), dans android/res/drawable-nodpi/ :
#   bird_<id>.png     l'oiseau, tourné vers la gauche
set -e
cd "$(dirname "$0")/.."
mkdir -p tools/.tmp android/res/drawable-nodpi
node -e '
const fs=require("fs");const src=fs.readFileSync("agenda.html","utf8");
const a=src.indexOf("const BIRDS"),b=src.indexOf("/* ================= state");
eval("var hash=s=>0;"+src.slice(a,b).replace(/^(const|let) /gm,"var "));
const W=240,H=176;
const one=(x,cls)=>`<div class="${cls}" style="width:${W}px;height:${H}px">${birdSVG(x).replace("<svg ",`<svg style="width:${W}px;height:${H}px;transform:scaleX(-1)" `)}</div>`;
const rows=BIRDS.map(x=>one(x,"")).join("");
fs.writeFileSync("tools/.tmp/birds.html",`<body style="margin:0;background:transparent;display:flex;flex-direction:column">${rows}</body>`);
fs.writeFileSync("tools/.tmp/birds.txt",BIRDS.map(x=>x.id).join("\n")+"\n");
'
N=$(wc -l < tools/.tmp/birds.txt)
chromium-browser --headless=new --disable-gpu --no-sandbox --hide-scrollbars --default-background-color=00000000 \
  --window-size=240,$((176*N)) --screenshot="$PWD/tools/.tmp/birds.png" "file://$PWD/tools/.tmp/birds.html" >/dev/null 2>&1
i=0
while read -r id; do
  name=$(echo "$id" | tr '-' '_')
  convert tools/.tmp/birds.png -crop 240x176+0+$((176*i)) +repage "android/res/drawable-nodpi/bird_$name.png"
  i=$((i+1))
done < tools/.tmp/birds.txt
rm -rf tools/.tmp
echo "$i oiseaux rendus"
