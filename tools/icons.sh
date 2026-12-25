#!/bin/sh
# Dessine l'icône (logo/propositions/v5, version A) et en tire toutes les tailles : site, appli web et Android.
set -e
cd "$(dirname "$0")/.."
V=logo/propositions/v5
node $V/make_v5.js
mkdir -p android/res/mipmap-xxxhdpi
cp $V/version-a-full.svg logo/logo.svg
cp $V/version-a-full.svg pwa/icon.svg
r() { sh logo/render.sh "$@"; }
r $V/version-a-full.svg pwa/icon-192.png 192
r $V/version-a-full.svg pwa/icon-512.png 512
r $V/version-a-full.svg pwa/apple-touch-icon.png 180
r $V/version-a-mask.svg pwa/icon-maskable-512.png 512
r $V/version-a-full.svg site/icon.png 512 22%
r $V/version-a-bg.svg android/res/mipmap-xxxhdpi/ic_bg.png 432
r $V/version-a-fg.svg android/res/mipmap-xxxhdpi/ic_fg.png 432
for f in pwa/icon-192.png pwa/icon-512.png pwa/apple-touch-icon.png pwa/icon-maskable-512.png site/icon.png android/res/mipmap-xxxhdpi/ic_bg.png android/res/mipmap-xxxhdpi/ic_fg.png; do test -s $f; done
echo "7 icônes rendues"
