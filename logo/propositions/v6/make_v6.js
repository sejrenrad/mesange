// Icône v6 : le calendrier de la version A (../v5), avec la mésange dans d'autres positions.
// Usage : node make_v6.js   → position-<1..5>-{full,bg,fg,mask}.svg   (planche : sh planche.sh)
const fs = require('fs'), path = require('path');
const { C, bird, calendar, sky, DEFS, wrap } = require('../v5/make_v5.js');

// mésange de face ; tête centrée sur (0, 0), rayon 62, corps jusqu'à y = 144
const FRONT = 'M0 -62C40 -62 64 -36 62 -4C61 14 57 24 53 34C65 52 70 74 66 96C60 128 32 142 0 142C-32 142 -60 128 -66 96C-70 74 -65 52 -53 34C-57 24 -61 14 -62 -4C-64 -36 -40 -62 0 -62Z';
let n = 0;
function front({ x, y, k = 1, rot = 0, wings = true, legs = true }) {
  const id = 'f' + n++, eye = e => `<circle cx="${e}" cy="-6" r="15" fill="${C.white}"/><circle cx="${e}" cy="-6" r="11" fill="${C.navy}"/><circle cx="${e + 4}" cy="-10" r="3.800" fill="${C.white}"/>`;
  const wing = `<path d="M50 40C76 54 88 92 74 128C56 120 44 84 44 54Z" fill="url(#gb)"/><path d="M50 66C58 70 70 70 77 66" stroke="${C.white}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><clipPath id="${id}"><path d="${FRONT}"/></clipPath>`
    + (legs ? `<path d="M-20 136V156M20 136V156M-34 158H-8M8 158H34" stroke="${C.leg}" stroke-width="10" stroke-linecap="round" fill="none"/>` : '')
    + `<g clip-path="url(#${id})"><rect x="-90" y="-80" width="180" height="240" fill="url(#gy)"/><path d="M-70 92C-50 128 50 128 70 92V150H-70Z" fill="${C.yellowD}" opacity=".55"/>`
    + `<path d="M-70 -70H70V24C40 48 -40 48 -70 24Z" fill="${C.white}"/><path d="M-70 -20C-40 -40 40 -40 70 -20V-70H-70Z" fill="${C.cap}"/>`
    + `<path d="M-68 -2C-40 -10 40 -10 68 -2" stroke="${C.navy}" stroke-width="14" fill="none"/><path d="M-68 14C-46 50 46 50 68 14" stroke="${C.navy}" stroke-width="17" fill="none"/><path d="M-13 12H13L19 46H-19Z" fill="${C.navy}"/></g>`
    + (wings ? wing + `<g transform="scale(-1 1)">${wing}</g>` : '')
    + eye(-31) + eye(31) + `<path d="M-11 0Q0 -7 11 0L3.500 18Q0 22 -3.500 18Z" fill="#53627F" stroke="${C.white}" stroke-width="3"/></g>`;
}
const toes = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})" stroke="${C.leg}" stroke-width="10" stroke-linecap="round"><path d="M-12 -6V10M0 -8V12M12 -6V10"/></g>`;

// calendrier-nichoir : le jour du jour devient le trou d'envol ; la mésange passe la tête, le bec dépasse
const nest = () => {
  const X = 4, Y = 27, R = 68;
  return `<circle cx="${X}" cy="${Y}" r="${R + 9}" fill="${C.yellow}"/><circle cx="${X}" cy="${Y}" r="${R - 3}" fill="#2C5E8C"/><clipPath id="hole"><path d="M${X - R + 3} ${Y}A${R - 3} ${R - 3} 0 0 0 ${X + R - 6} ${Y + 20}H160V-120H${X - R + 3}Z"/></clipPath>`
    + `<g clip-path="url(#hole)"><g transform="translate(${X + 16} ${Y + 4}) rotate(4) scale(.9) translate(-318 -238)">${bird({ depth: true, legs: false, folded: false })}</g></g>`;
};
// aile levée, pour le vol
const up = `<path d="M290 300C250 300 214 270 196 226C184 196 178 160 184 118C226 132 270 168 292 214C308 248 312 290 290 300Z" fill="url(#gb)"/><path d="M184 118C178 160 184 196 196 226C214 270 250 300 290 300C250 272 214 214 184 118Z" fill="${C.blueD}"/><path d="M232 252C250 236 272 226 296 224" stroke="${C.white}" stroke-width="11" stroke-linecap="round" fill="none"/>`;
const cal = o => calendar({ depth: true, ...o });
const V = {
  1: { nom: 'Perchée sur le calendrier', c: [256, 262], k: 1.04, fg: () => cal({ at: 'translate(250 346) rotate(-8) scale(.92)' }) + `<g transform="translate(250 258) rotate(-8) scale(.92) translate(-276 -389)">${bird({ depth: true })}</g>` },
  2: { nom: 'Coucou, derrière', c: [256, 252], k: 1.1, fg: () => `<clipPath id="up"><path d="M0 0H512V240H0Z"/></clipPath><g clip-path="url(#up)">${front({ x: 258, y: 142, k: 1.3, rot: -8, wings: false, legs: false })}</g>` + cal({ at: 'translate(256 300) rotate(-8) scale(1.06)', rings: false }) + toes(196, 206, -8) + toes(306, 190, -8) },
  3: { nom: 'Au nichoir', c: [258, 246], k: 1.22, fg: () => cal({ at: 'translate(252 262) rotate(-8) scale(1.12)', over: nest() }) },
  4: { nom: 'En vol', c: [254, 248], k: 1.16, fg: () => cal({ at: 'translate(226 216) rotate(-8) scale(1.02)' }) + `<g transform="translate(300 318) rotate(-16) scale(.8) translate(-272 -280)">${bird({ depth: true, legs: false, folded: false })}${up}</g>` },
  5: { nom: 'Accrochée au bord', c: [262, 254], k: 1.12, fg: () => cal({ at: 'translate(214 240) rotate(-8)' }) + `<g transform="translate(330 262) rotate(44) scale(-.92 .92) translate(-262 -290)">${bird({ depth: true })}</g>` },
};
const BG = sky('#A5D86A', '#6DB34C');
for (const [i, v] of Object.entries(V)) {
  const fg = v.fg(), grow = k => `<g transform="translate(256 256) scale(${k}) translate(${-v.c[0]} ${-v.c[1]})">${fg}</g>`;
  for (const [m, b] of Object.entries({ full: BG + grow(v.k), bg: BG, fg: grow(v.k * .74), mask: BG + grow(v.k * .74) })) fs.writeFileSync(path.join(__dirname, `position-${i}-${m}.svg`), wrap(b));
}
fs.writeFileSync(path.join(__dirname, 'noms.txt'), Object.entries(V).map(([i, v]) => `${i} ${i} · ${v.nom}`).join('\n') + '\n');
