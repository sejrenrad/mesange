#!/bin/sh
# Rend la scène du widget « jardin » (gardenSVG dans agenda.html) pour chaque saison, de jour et de nuit :
# android/res/drawable-nodpi/garden_<saison>_<day|night>.png, 640×480.
set -e
cd "$(dirname "$0")/.."
T=tools/.tmp-garden; rm -rf $T; mkdir -p $T android/res/drawable-nodpi
node -e '
const fs=require("fs");const src=fs.readFileSync("agenda.html","utf8");
const a=src.indexOf("const BIRDS"),b=src.indexOf("/* ================= state");
eval("var hash=s=>0;"+src.slice(a,b).replace(/^(const|let) /gm,"var "));
const rows=[];for(const s of ["spring","summer","autumn","winter"])for(const n of [false,true])rows.push(`<div style="width:640px;height:480px">${gardenSVG(s,n).replace("<svg ","<svg width=\"640\" height=\"480\" ")}</div>`);
fs.writeFileSync(process.argv[1]+"/g.html",`<body style="margin:0">${rows.join("")}</body>`);' "$T"
timeout 60 chromium-browser --headless --disable-gpu --hide-scrollbars --window-size=640,3840 --screenshot="$PWD/$T/all.png" "file://$PWD/$T/g.html" 2>/dev/null
i=0
for s in spring summer autumn winter; do for n in day night; do
  convert "$T/all.png" -crop 640x480+0+$((i*480)) +repage "android/res/drawable-nodpi/garden_${s}_${n}.png"; i=$((i+1))
done; done
pngquant --force --ext .png --quality 70-95 android/res/drawable-nodpi/garden_*.png 2>/dev/null || true
rm -rf $T
echo "8 jardins rendus"
