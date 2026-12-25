#!/bin/sh
# Fabrique toutes les images de l'appli à partir des dessins du code : icônes, oiseaux, branches et jardins des widgets.
# Rien de tout ça n'est dans le dépôt : GitHub les refait à chaque envoi. Il faut node, python3, Chrome ou Chromium, ImageMagick et pngquant.
cd "$(dirname "$0")/.."
pids=
for t in icons bird_pngs branch_pngs garden_pngs; do sh tools/$t.sh & pids="$pids $!"; done
ok=0; for p in $pids; do wait $p || ok=1; done
D=android/res/drawable-nodpi
n() { ls $D/$1_*.png 2>/dev/null | wc -l; }
node -e '
const s=require("fs").readFileSync("agenda.html","utf8"),c=s.slice(s.indexOf("const BIRDS"),s.indexOf("/* ================= state")).replace(/^(const|let) /gm,"var ");
const {b,t}=new Function("hash",c+";return {b:BIRDS.length,t:TREES.length}")(()=>0), [B,R,G]=process.argv.slice(1).map(Number);
console.log(`${B} oiseaux sur ${b}, ${R} branches sur ${t*4}, ${G} jardins sur 8`); process.exit(B===b&&R===t*4&&G===8?0:1)' "$(n bird)" "$(n branch)" "$(n garden)" || ok=1
exit $ok
