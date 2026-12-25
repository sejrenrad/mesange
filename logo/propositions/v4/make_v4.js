// Icône v4 : plus lisible en petit. Trois propositions, comparées à l'icône actuelle.
// Usage : node make_v4.js && sh planche.sh   → proposition-<1..3>-{full,bg,fg,mask,mono}.svg et comparaison.png
// L'oiseau des propositions 2 et 3 est celui de l'appli (birdSVG dans ../../../agenda.html) ; la 1 est dessinée ici.
// Tout l'important tient dans le disque de rayon 156 autour de (256, 256), visible quel que soit le masque du lanceur.
//   fg / bg = icône adaptative Android · mask = PWA maskable · full = icône classique (agrandie) · mono = icône thématique d'Android 13
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'agenda.html'), 'utf8');
const ctx = {};
new Function('ctx', 'var hash=s=>0;' + src.slice(src.indexOf('const BIRDS'), src.indexOf('/* ================= state')).replace(/^(const|let) /gm, 'var ') + ';ctx.BIRDS=BIRDS;ctx.birdSVG=birdSVG;')(ctx);
const BIRD = ctx.BIRDS.find(b => b.id === 'mesange-bleue');
const BLUE = '#2C6787', NAVY = '#1F2B4D', CAP = '#3B82CF', GREEN = '#9DCB6B', YELLOW = '#F4CF35', WHITE = '#FFFFFF', LEAF = '#DDEBCB';
let seq = 0;
function bird(x, y, height, rot = 0) {
  const s = ctx.birdSVG(BIRD).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<rect[^>]*var\(--bird-edge[^>]*\/>/g, '').replace(/<mask[\s\S]*?<\/mask>/g, '')
    .replace(/id="b(\d+)/g, (m, n) => `id="p${seq}b${n}`).replace(/url\(#b(\d+)/g, (m, n) => `url(#p${seq}b${n}`);
  seq++; const k = height / 74;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(-56.5 -57)">${s}</g>`;
}
const ring = (x, y, w, h, c = NAVY) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${c}"/>`;

// 1 : la page est la tête de la mésange. Calotte bleue = en-tête du calendrier, joue blanche = page, bandeau de l'œil, ventre jaune.
const face = () => {
  const page = '<rect x="122" y="130" width="236" height="252" rx="58"/>';
  return `<clipPath id="face">${page}</clipPath><path d="M346 238L404 257Q413 261 404 266L346 288Z" fill="${NAVY}"/>`
    + `<g clip-path="url(#face)"><rect x="110" y="120" width="260" height="270" fill="${WHITE}"/><path d="M110 120H370V214C300 196 190 198 110 222Z" fill="${CAP}"/>`
    + `<path d="M110 256C180 238 290 234 370 246V276C290 266 190 270 110 290Z" fill="${NAVY}"/><path d="M110 336C190 326 290 330 370 318V392H110Z" fill="${NAVY}"/><path d="M110 356C190 346 290 350 370 338V392H110Z" fill="${YELLOW}"/></g>`
    + `<circle cx="290" cy="256" r="29" fill="${WHITE}"/><circle cx="293" cy="256" r="20" fill="${NAVY}"/><circle cx="300" cy="248" r="6.5" fill="${WHITE}"/>`
    + ring(192, 106, 24, 60) + ring(288, 106, 24, 60);
};
const faceMono = () => `<mask id="fm"><rect width="512" height="512" fill="#fff"/><path d="M110 222C190 198 300 196 370 214V246C290 234 180 238 110 256Z" fill="#000"/><path d="M110 290C190 270 290 266 370 276V318C290 330 190 326 110 336Z" fill="#000"/><circle cx="290" cy="256" r="26" fill="#000"/></mask><g mask="url(#fm)"><rect x="122" y="130" width="236" height="252" rx="58"/><path d="M346 238L404 257Q413 261 404 266L346 288Z"/></g><circle cx="293" cy="256" r="15"/>` + ring(192, 100, 24, 44, '#000') + ring(288, 100, 24, 44, '#000');

const V = {
  1: { nom: 'La page-mésange', bg: `<rect width="512" height="512" fill="${GREEN}"/>`, fg: face, mono: faceMono },
  // 2 : l'icône entière est une page de calendrier, l'oiseau est posé devant, en grand
  2: { nom: 'La mésange sur la page', bg: `<rect width="512" height="512" fill="#FBF6E8"/><rect width="512" height="176" fill="${BLUE}"/>`,
    fg: () => ring(196, 126, 24, 74, YELLOW) + ring(316, 126, 24, 74, YELLOW) + bird(252, 296, 226, -4) },
  // 3 : la composition actuelle, épurée : page droite, un seul jour en jaune, oiseau plus grand
  3: { nom: "L'actuelle, épurée", bg: `<rect width="512" height="512" fill="${GREEN}"/>`,
    fg: () => `<clipPath id="cal3"><rect x="132" y="126" width="196" height="196" rx="34"/></clipPath><g clip-path="url(#cal3)"><rect x="132" y="126" width="196" height="196" fill="${WHITE}"/><rect x="132" y="126" width="196" height="58" fill="${BLUE}"/></g><rect x="156" y="206" width="58" height="58" rx="15" fill="${YELLOW}"/>`
      + ring(184, 102, 22, 54) + ring(276, 102, 22, 54) + bird(274, 300, 214, -4) },
};
const wrap = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${b}</svg>`;
const grow = (k, s) => `<g transform="translate(256 256) scale(${k}) translate(-256 -256)">${s}</g>`;
for (const [n, v] of Object.entries(V)) {
  const fg = v.fg(), files = { full: grow(1.3, v.bg + fg), bg: v.bg, fg, mask: v.bg + fg, ...(v.mono ? { mono: v.mono() } : {}) };
  for (const [m, b] of Object.entries(files)) fs.writeFileSync(path.join(__dirname, `proposition-${n}-${m}.svg`), wrap(b));
}
fs.writeFileSync(path.join(__dirname, 'noms.txt'), Object.entries(V).map(([n, v]) => `${n} · ${v.nom}`).join('\n') + '\n');
