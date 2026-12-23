// Génère oiseaux/planche.html : chaque oiseau sur fond clair, sur fond sombre (avec liseré) et zoom sur la tête.
// node tools/planche.js   puis rendu PNG via Chrome (voir fin du fichier).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'agenda.html'), 'utf8');
const a = src.indexOf('const BIRDS'), b = src.indexOf('/* ================= state');
eval('var hash=s=>0;' + src.slice(a, b).replace(/^(const|let) /gm, 'var '));
const zoom = x => birdSVG(x).replace('viewBox="-24 -10 150 110"', x.owl ? 'viewBox="12 -4 86 80"' : 'viewBox="50 0 86 70"');
const cards = BIRDS.map(x => `<figure>
  <div class="pane light">${birdSVG(x)}</div><div class="pane dark">${birdSVG(x)}</div><div class="pane dark zoom">${zoom(x)}</div>
  <figcaption><b>${x.name}</b><i>${x.latin} · ${rarLabel(x)}</i></figcaption></figure>`).join('');
fs.mkdirSync(path.join(root, 'oiseaux'), { recursive: true });
fs.writeFileSync(path.join(root, 'oiseaux', 'planche.html'), `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:24px;background:#E4EADD;font-family:"Nunito Sans",system-ui,sans-serif;color:#1C2A21}
h1{font:400 28px Georgia,serif;margin:0 0 4px}p{margin:0 0 18px;color:#55665A}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
figure{margin:0;background:#F9FBF5;border-radius:16px;padding:10px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
.pane{border-radius:12px;height:120px;display:flex}.pane svg{width:100%;height:100%}
.pane:not(.zoom) svg{transform:scaleX(-1)}
.light{background:#ECF0E6}
.dark{background:#111813;--bird-edge:rgb(255 255 255 / .28);--beak-edge:rgb(255 255 255 / .7)}
figcaption{grid-column:1/-1;display:flex;flex-direction:column;font-size:15px}figcaption i{color:#55665A;font-size:12.5px}
</style><h1>Les ${BIRDS.length} oiseaux</h1><p>Pour chaque oiseau : thème clair · thème sombre avec liseré · zoom sur la tête (sombre)</p><div class="grid">${cards}</div>`);
console.log(BIRDS.length + ' oiseaux');
// Rendu (159 oiseaux, 53 rangées) : chromium-browser --headless=new --hide-scrollbars --window-size=1500,10480 --screenshot=$PWD/oiseaux/planche.png file://$PWD/oiseaux/planche.html
