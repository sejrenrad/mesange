// Icône v5 : le concept actuel (page de calendrier penchée, mésange devant), entièrement redessiné et décliné en couleurs.
// Usage : node make_v5.js   → version-<a..f>-{full,bg,fg,mask}.svg   (planche : sh planche.sh)
// L'oiseau est dessiné ici, en formes simples, et non plus repris de l'appli : à 48 px, moins de détails se lisent mieux.
// Tout l'important tient dans le disque de rayon 156 autour de (256, 256), visible quel que soit le masque du lanceur.
const fs = require('fs'), path = require('path');
const C = { navy: '#17284A', blue: '#2F86D6', blueD: '#1E66B0', cap: '#2F86D6', yellow: '#FFD03B', yellowD: '#F2B41F', white: '#FFFFFF', cell: '#D5E3D6', beak: '#22304F', leg: '#3C4A66' };

// creux de la gorge : autour de (358, 281), entre le menton et la poitrine
const BODY = 'M373 238C376 258 368 267 360 278C353 288 364 300 363 318C360 346 314 380 246 368C212 361 188 345 176 322C204 306 232 280 250 246C254 206 284 178 320 178C350 178 370 202 373 238Z';
const WING = 'M301 292C290 262 254 258 226 282C204 302 178 322 146 338C176 354 236 360 272 344C300 332 310 314 301 292Z';
const TAIL = 'M206 306L122 340Q108 346 113 360L115 365Q120 377 134 374L226 352Z';

function bird({ depth = false, legs = true, folded = true } = {}) {
  const y = depth ? 'url(#gy)' : C.yellow, b = depth ? 'url(#gb)' : C.blue;
  return `<clipPath id="body"><path d="${BODY}"/></clipPath><clipPath id="wing"><path d="${WING}"/></clipPath>`
    + (legs ? `<path d="M260 362V391M296 358V387M248 393H276M284 389H312" stroke="${C.leg}" stroke-width="10" stroke-linecap="round" fill="none"/>` : '')
    + `<path d="${TAIL}" fill="${C.blueD}"/>`
    + `<g clip-path="url(#body)"><rect x="100" y="160" width="300" height="240" fill="${y}"/>`
    // dos, dans la même couleur que l'aile
    + `<path d="M140 345C214 330 290 300 306 262L262 200L230 200L140 320Z" fill="${C.blueD}"/>`
    // ventre : une seule ombre, nette
    + `<path d="M170 330C210 372 320 372 384 288V400H170Z" fill="${C.yellowD}" opacity=".55"/>`
    // tête : joue blanche, calotte bleue, collier et bandeau marine
    + `<path d="M240 160H400V250C364 292 292 292 248 236Z" fill="${C.white}"/>`
    + `<path d="M240 226C268 196 330 190 384 214V160H240Z" fill="${C.cap}"/>`
    + `<path d="M248 236C262 286 330 306 384 258" fill="none" stroke="${C.navy}" stroke-width="19"/>`
    + `<path d="M244 240C280 230 330 230 384 240" fill="none" stroke="${C.navy}" stroke-width="15"/></g>`
    + `<path d="M368 229Q372 226 377 229L402 241Q406 244 402 247L377 257Q370 259 367 254Z" fill="${C.beak}"/>`
    + `<circle cx="334" cy="235" r="15.5" fill="${C.white}"/><circle cx="335.500" cy="235" r="11" fill="${C.navy}"/><circle cx="339.500" cy="231" r="3.800" fill="${C.white}"/>`
    + (!folded ? '' : `<path d="${WING}" fill="${b}"/><g clip-path="url(#wing)"><path d="M140 346C200 338 262 336 306 306V370H140Z" fill="${C.blueD}"/><path d="M258 262C246 288 252 316 274 336" fill="none" stroke="${C.white}" stroke-width="11" stroke-linecap="round"/></g>`);
}
function calendar({ depth = false, head = ["#2A72A3", "#1D5A85"], ring = C.navy, cell = C.cell, shade = "#1E4A1E", at = "translate(222 204) rotate(-8)", over = "", rings = true } = {}) {
  const w = 208, h = 206, x = -w / 2, y = -h / 2, hh = 56, c = 40, g = 14, gx = -(3 * c + 2 * g) / 2, gy = y + hh + 21;
  let s = `<linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${head[0]}"/><stop offset="1" stop-color="${head[1]}"/></linearGradient><clipPath id="page"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="32"/></clipPath>`;
  if (depth) s += `<rect x="${x}" y="${y + 12}" width="${w}" height="${h}" rx="32" fill="${shade}" opacity=".28" filter="url(#soft)"/>`;
  s += `<g clip-path="url(#page)"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.white}"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${'url(#gh)'}"/></g>`;
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) s += `<rect x="${gx + i * (c + g)}" y="${gy + j * (c + g)}" width="${c}" height="${c}" rx="11" fill="${j === 0 && i === 1 ? C.yellow : cell}"/>`;
  if (rings) for (const r of [-46, 46]) s += `<rect x="${r - 9}" y="${y - 20}" width="18" height="50" rx="9" fill="${ring}"/>`;
  return `<g transform="${at}">${s}${over}</g>`;
}
const DEFS = `<defs><linearGradient id="gy" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="#FFD94F"/><stop offset="1" stop-color="#FBC02A"/></linearGradient>`
  + `<linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#469BE6"/><stop offset="1" stop-color="#2A7CCB"/></linearGradient>`
  + `<filter id="soft" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
const branch = `<path d="M104 392C170 380 300 402 408 376" stroke="#6B4A34" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M352 386C366 404 388 408 404 402C396 388 374 380 352 386Z" fill="#3F7F35"/>`;
const sky = (a, b) => `<linearGradient id="gbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect width="512" height="512" fill="url(#gbg)"/>`;
const scene = cal => () => calendar({ depth: true, ...cal }) + bird({ depth: true });
const V = {
  a: { nom: 'Vert (comme actuellement)', bg: sky('#A5D86A', '#6DB34C'), fg: scene({}) },
  b: { nom: 'Vert, sur la branche', bg: sky('#A5D86A', '#6DB34C'), fg: () => calendar({ depth: true }) + branch + `<g transform="translate(0 8)">${bird({ depth: true, legs: false })}</g>` },
  c: { nom: 'Corail', bg: sky('#FF9E7A', '#EE6C50'), fg: scene({ head: ['#25406F', '#17284A'], cell: '#F3DDD3', shade: '#7A2414', ring: '#FFD03B' }) },
  d: { nom: 'Ciel', bg: sky('#C9E9FA', '#84C6EC'), fg: scene({ head: ['#FF8A66', '#EE6C50'], cell: '#D9E6EF', shade: '#1B4A6B' }) },
  e: { nom: 'Crème', bg: sky('#FFF7E3', '#F8E3B4'), fg: scene({ head: ['#74BE52', '#549E3C'], cell: '#E3EAD9', shade: '#7A5A1E' }) },
  f: { nom: 'Vert sapin', bg: sky('#3C9A80', '#1F6B5C'), fg: scene({ head: ['#FF8A66', '#EE6C50'], cell: '#D5E5DE', shade: '#06302A', ring: '#FFD03B' }) },
};
const wrap = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${DEFS}${b}</svg>`;
const grow = (k, s) => `<g transform="translate(256 256) scale(${k}) translate(-259 -247)">${s}</g>`;   // (259, 247) : milieu du dessin
module.exports = { C, bird, calendar, sky, DEFS, wrap };   // repris par ../v6
if (require.main === module) {
for (const [n, v] of Object.entries(V)) {
  const fg = v.fg();
  for (const [m, b] of Object.entries({ full: v.bg + grow(1.2, fg), bg: v.bg, fg: grow(.86, fg), mask: v.bg + grow(.86, fg) })) fs.writeFileSync(path.join(__dirname, `version-${n}-${m}.svg`), wrap(b));
}
fs.writeFileSync(path.join(__dirname, 'noms.txt'), Object.entries(V).map(([n, v]) => `${n} ${n.toUpperCase()} · ${v.nom}`).join('\n') + '\n');
}
