// Icône « mésange devant un calendrier » — 3 variantes (v3).
// Usage : node make_v3.js            → écrit variante-<1..3>-{full,bg,fg,mask}.svg dans ce dossier
// La mésange est celle de l'appli : birdSVG(mesange-bleue) lue directement dans ../../../agenda.html.
// Composition pensée dans le disque sûr (centre 256,256, rayon ≈ 156 sur 512) :
//   fg = premier plan seul (icône adaptative) · bg = fond seul · mask = fond + premier plan (PWA maskable)
//   full = icône complète, premier plan agrandi (icônes classiques, carré arrondi)
const fs = require('fs'), path = require('path');
const HERE = __dirname, APP = path.join(HERE, '..', '..', '..', 'agenda.html');

const src = fs.readFileSync(APP, 'utf8');
const code = src.slice(src.indexOf('const BIRDS'), src.indexOf('/* ================= state'));
const ctx = {};
new Function('ctx', 'var hash=s=>0;' + code.replace(/^(const|let) /gm, 'var ') + ';ctx.BIRDS=BIRDS;ctx.birdSVG=birdSVG;')(ctx);
const BIRD = ctx.BIRDS.find(b => b.id === 'mesange-bleue');

// palette de l'appli
const BLUE = '#2C6787', NAVY = '#1F2B4D', CREAM = '#FBF6E8', CREAM2 = '#EFE5CC', GREEN = '#9DCB6B', GREEN2 = '#B5D98C', LEAF = '#CFE3B4', YELLOW = '#F4CF35', WHITE = '#FFFFFF';
// repère de l'oiseau dans son viewBox (-24 -10 150 110) : boîte ≈ x 3..110, y 20..94
const BOX = { cx: 56.5, cy: 57, h: 74 };

let seq = 0;
function bird(x, y, height, { flip = false, rot = 0 } = {}) {
  // chaque appel produit des id uniques ; on retire le liseré de thème sombre (inutile dans une icône)
  const s = ctx.birdSVG(BIRD).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
    .replace(/<rect[^>]*var\(--bird-edge[^>]*\/>/g, '').replace(/<mask[\s\S]*?<\/mask>/g, '')
    .replace(/id="b(\d+)/g, (m, n) => `id="v${seq}b${n}`).replace(/url\(#b(\d+)/g, (m, n) => `url(#v${seq}b${n}`);
  seq++;
  const k = height / BOX.h;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${flip ? -k : k} ${k}) translate(${-BOX.cx} ${-BOX.cy})">${s}</g>`;
}

// feuille de calendrier : reliure à anneaux, en-tête bleu, grille 3 × 2, jour du jour en jaune
function calendar(cx, cy, w, h, { rot = 0, page = CREAM, head = BLUE, cell = LEAF, today = 4, back = null } = {}) {
  const x = -w / 2, y = -h / 2, r = w * .13, hh = h * .26, id = `cal${seq++}`;
  const cw = w * .2, gap = w * .07, gx = -(3 * cw + 2 * gap) / 2, gy = y + hh + h * .12;
  let s = '';
  if (back) s += `<rect x="${x + 14}" y="${y + 14}" width="${w}" height="${h}" rx="${r}" fill="${back}"/>`;
  s += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${page}"/>`;
  s += `<g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${head}"/></g>`;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const n = j * 3 + i;
    s += `<rect x="${gx + i * (cw + gap)}" y="${gy + j * (cw + gap)}" width="${cw}" height="${cw}" rx="${cw * .28}" fill="${n === today ? YELLOW : cell}"/>`;
  }
  const rw = w * .085, rh = hh * .95;
  for (const rx of [x + w * .27, x + w * .73]) s += `<rect x="${rx - rw / 2}" y="${y - rh * .42}" width="${rw}" height="${rh}" rx="${rw / 2}" fill="${NAVY}"/>`;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">${s}</g>`;
}

const VARIANTS = {
  // 1 — fond vert, grand calendrier droit centré derrière, mésange de profil devant (tournée vers la droite)
  1: {
    name: 'Calendrier droit · fond vert',
    bg: `<rect width="512" height="512" fill="${GREEN}"/><circle cx="256" cy="256" r="182" fill="${GREEN2}"/>`,
    fg: () => calendar(250, 206, 206, 150, { today: 0 }) + bird(262, 284, 202),
  },
  // 2 — fond bleu mésange, calendrier incliné en haut à droite, mésange tournée vers la gauche
  2: {
    name: 'Calendrier incliné · fond bleu',
    bg: `<rect width="512" height="512" fill="${BLUE}"/><circle cx="256" cy="256" r="182" fill="#3A7FA3"/>`,
    fg: () => calendar(300, 192, 150, 140, { rot: 11, today: 2 }) + bird(248, 282, 204, { flip: true }),
  },
  // 3 — fond crème, page d'éphéméride (portrait) inclinée en haut à gauche avec ombre plate, mésange penchée en avant
  3: {
    name: 'Page inclinée · fond crème',
    bg: `<rect width="512" height="512" fill="${CREAM}"/><circle cx="256" cy="256" r="182" fill="#F3EBD6"/>`,
    fg: () => calendar(204, 190, 136, 150, { rot: -9, page: WHITE, back: CREAM2, today: 1 }) + bird(268, 284, 204, { rot: -5 }),
  },
  // 4 — composition de la 3 (page inclinée, mésange penchée) sur le fond vert de la 1
  4: {
    name: 'Page inclinée · fond vert · grand calendrier',
    bg: `<rect width="512" height="512" fill="${GREEN}"/><circle cx="256" cy="256" r="182" fill="${GREEN2}"/>`,
    // calendrier agrandi (≈ +25 %) et recentré pour rester dans le rond du lanceur
    // sans feuille d'ombre derrière : le vert touche directement le calendrier
    fg: () => calendar(222, 204, 172, 184, { rot: -8, page: WHITE, today: 1 }) + bird(270, 290, 204, { rot: -5 }),
  },
};

const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${body}</svg>`;
const grow = (k, s) => `<g transform="translate(256 256) scale(${k}) translate(-256 -256)">${s}</g>`;
for (const [n, v] of Object.entries(VARIANTS)) {
  const fg = v.fg();
  const out = { full: v.bg + grow(1.24, fg), bg: v.bg, fg, mask: v.bg + fg };
  for (const [m, body] of Object.entries(out)) fs.writeFileSync(path.join(HERE, `variante-${n}-${m}.svg`), wrap(body));
}
fs.writeFileSync(path.join(HERE, 'noms.txt'), Object.entries(VARIANTS).map(([n, v]) => `${n} · ${v.name}`).join('\n') + '\n');
console.log('ok');
