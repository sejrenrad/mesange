#!/bin/sh
# Assemble le site dans _site/ : la page de présentation (site/), l'appli (app/), les captures et quelques oiseaux.
# À lancer après tools/images.sh, build.sh et tools/screenshots.mjs.
set -e
cd "$(dirname "$0")/.."
D=android/res/drawable-nodpi
rm -rf _site && mkdir -p _site/birds _site/branches
cp -r site/. _site/
cp -r pwa _site/app
cp -r android/fonts _site/fonts
cp -r screenshots _site/screenshots
for b in $(grep -o 'data-b="[a-z_]*"' site/index.html | cut -d'"' -f2); do cp "$D/bird_$b.png" "_site/birds/$b.png"; done
for s in spring summer autumn winter; do cp "$D/branch_merisier_$s.png" "_site/branches/$s.png"; done
echo "_site/ prêt, $(du -sh _site | cut -f1)"
