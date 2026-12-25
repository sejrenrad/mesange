#!/bin/sh
# Construit pwa/index.html à partir de agenda.html (la même page que l'artifact).
set -e
cd "$(dirname "$0")"
# L'assemblage se fait en Python, pas avec « { printf; cat; } > fichier » : sur le dossier partagé (vboxsf),
# cat recopiait la page au début du fichier et écrasait l'en-tête (page sans <head>, avec des octets nuls à la fin).
python3 - <<'PY'
head = '\n'.join([
    '<!doctype html>', '<html lang="fr">', '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<meta name="theme-color" content="#2C6787">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-title" content="Mésange">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="icon" href="icon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="apple-touch-icon.png">',
    '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style>',
    '</head>', '<body>', ''])
page = open('agenda.html', encoding='utf-8').read()
out = head + page + '</body>\n</html>\n'
open('pwa/index.html', 'w', encoding='utf-8').write(out)
# relecture : le fichier écrit doit être exactement celui qu'on a assemblé
back = open('pwa/index.html', 'rb').read()
assert back == out.encode('utf-8') and b'\x00' not in back, 'pwa/index.html mal écrit'
PY
[ -f pwa/icon-512.png ] || sh tools/icons.sh
rm -rf pwa/sounds && cp -r sounds pwa/sounds
echo "pwa/index.html construit (+ sons)"
